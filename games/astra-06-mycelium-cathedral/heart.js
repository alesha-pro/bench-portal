import {V,PI,TAU,ALTAR,generator,lerp} from './timeline.js';
import {BONE,GILT,NERVE,SILVER,ARTERY,CARAPACE} from './loom.js';
import {CatmullRomCurve3} from './lib/three.js';
export const HEART=V(0,10.16,ALTAR);
const {cos,sin,abs,sqrt,floor,ceil,min,max}=Math;
const toWorld=(x,y,z)=>V(x+HEART.x,y+HEART.y,z+HEART.z);
const vessels=[
 // Ascending aorta, its three principal branches and aortic arch.
 [[-.48,.66,.19,.433],[-.38,1.45,.1,.414],[-.47,2.03,.04,.406],[-.22,2.43,-.04,.382],[.26,2.55,-.21,.353],[.752,2.48,-.46,.349],[1.057,1.978,-.65,.337],[1.083,1.132,-.52,.342]],
 [[-.317,2.36,-.051,.18],[-.491,2.79,-.015,.163],[-.556,3.28,-.246,.151]],
 [[.118,2.38,-.192,.164],[.151,2.82,-.308,.14],[.282,3.37,-.479,.116]],
 [[.568,2.36,-.378,.129],[.729,2.88,-.456,.12],[.82,3.22,-.602,.1]],
 // Pulmonary trunk curves in front of the aorta.
 [[-.27,.32,.788,.439],[.11,1,.678,.447],[.365,1.597,.559,.395],[.786,1.871,.33,.361],[1.387,2.023,.156,.306],[1.906,2.163,-.1,.24]],
 [[.486,1.612,.365,.326],[.536,1.914,-.24,.286],[.037,1.882,-.876,.247],[-1.13,1.732,-.94,.23]],
 [[-1.081,.628,.17,.362],[-1.176,1.441,.064,.336],[-1.106,2.231,-.149,.279],[-1.219,2.735,-.27,.23]],
 [[1.118,.832,-.178,.349],[1.52,1.184,-.318,.293],[1.917,1.424,-.324,.235]],
 [[1.039,.904,-.319,.283],[1.46,1.516,-.536,.224],[1.884,1.731,-.679,.208]],
 [[-1.019,.852,-.176,.363],[-1.382,1.248,-.3,.242],[-1.916,1.412,-.39,.214]]
];
function weld(a,b,k){
 const d=max(k-abs(a-b),0);
 return min(a,b)-d*d/(4*k);
}
// The organ is modeled as one implicit object. A surface-net vertex is the mean
// of its cell's zero crossings; the central difference gradient gives smooth
// normals even where the pulmonary trunk and the ventricular wall merge.
function surface(L){
 const fine=L.detail>.84,h=fine?.059:.081;
 const nx=ceil(4.9/h),ny=ceil(6.71/h),nz=ceil(4.3/h),slab=nx*ny;
 const x0=-2.45,y0=-2.946,z0=-2.15;
 const field=new Float32Array(slab*nz);
 const point=(x,y,z)=>toWorld(x0+x*h,y0+y*h,z0+z*h);
 const ball=(x,y,z,a,b,c)=> (sqrt(x*x/(a*a)+y*y/(b*b)+z*z/(c*c))-1)*min(a,b,c);
 for(let k=0,m=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,m++) {
  const x=x0+h*i,y=y0+h*j,z=z0+h*k;
  const u=x+.34*y,v=y-.34*x;
  const taper=1+.109*min(y,0);
  let d=ball((u-.068)/taper,v+.51,z+.007,1.61,2.107,1.272);
  d=weld(d,ball((u-.397)/taper,v+.853,z+.011,1.13,1.821,1.246),.25);
  d=weld(d,ball(u+.623,v+.252,z-.284,1.126,1.27,1.115),.143);
  d=weld(d,ball(x+1.197,y-.674,z+.003,.683,.928,.938),.26);
  d=weld(d,ball(x-1.038,y-.714,z+.124,.756,.862,.882),.21);
  d=weld(d,ball(x-.931,y-1.081,z-.635,.673,.41,.486),.142);
  d=weld(d,ball(x+.854,y-1.105,z-.704,.718,.401,.49),.148);
  d+=.0121*sin(6.93*x+2.6*z)*sin(5.8*y-2.7*x)*cos(z*5.46);
  field[m]=d;
 }
 for(const artery of vessels) {
  const curve=new CatmullRomCurve3(artery.map(v=>V(...v)),false,'catmullrom',.426);
  const count=3*(artery.length-1);
  for(let q=0;q<count;q++){
   const a=curve.getPoint(q/count),b=curve.getPoint((q+1)/count);
   const r=lerp(artery[floor(q/3)][3],artery[floor(q/3)+1][3],(q%3+.5)/3);
   const start=a.clone().min(b).addScalar(-r-.38),end=a.clone().max(b).addScalar(r+.38);
   const axis=b.clone().sub(a),d2=axis.lengthSq();
   for(let k=max(0,floor((start.z-z0)/h));k<min(nz,ceil((end.z-z0)/h));k++)
    for(let j=max(0,floor((start.y-y0)/h));j<min(ny,ceil((end.y-y0)/h));j++)
     for(let i=max(0,floor((start.x-x0)/h));i<min(nx,ceil((end.x-x0)/h));i++){
      const x=x0+i*h-a.x,y=y0+j*h-a.y,z=z0+k*h-a.z;
      const u=min(1,max(0,(x*axis.x+y*axis.y+z*axis.z)/d2));
      const d=sqrt((x-axis.x*u)**2+(y-axis.y*u)**2+(z-axis.z*u)**2)-r;
      const m=k*slab+j*nx+i;
      field[m]=weld(field[m],d,.112);
     }
  }
 }
 const b=L.batch(SILVER),indices=new Int32Array(field.length),delta=[1,nx,slab];
 const cube=[0,1,nx,1+nx,slab,slab+1,slab+nx,slab+1+nx],edges=[];
 for(let j=0;j<8;j++)for(let l=0;l<3;l++)if(!(j&(1<<l)))edges.push([j,j+(1<<l)]);
 const n=V(0,0,0);
 for(let k=1;k<nz-2;k++)for(let j=1;j<ny-2;j++)for(let i=1;i<nx-2;i++){
  const m=k*slab+j*nx+i;
  let mask=0;
  for(let q=0;q<8;q++)if(field[m+cube[q]]<0)mask|=1<<q;
  if(mask===0||mask===255)continue;
  let x=0,y=0,z=0,num=0;
  for(const [q,r] of edges){
   const a=field[m+cube[q]],c=field[m+cube[r]];
   if((a<0)===(c<0))continue;
   const v=a/(a-c);
   x+=lerp(q&1,r&1,v);y+=lerp((q>>1)&1,(r>>1)&1,v);z+=lerp(q>>2,r>>2,v);num++;
  }
  x/=num;y/=num;z/=num;
  n.set(0,0,0);
  for(let q=0;q<8;q++){
   const w=(q&1?x:1-x)*(q&2?y:1-y)*(q&4?z:1-z),v=m+cube[q];
   n.x+=(field[v+1]-field[v-1])*w;
   n.y+=(field[v+nx]-field[v-nx])*w;
   n.z+=(field[v+slab]-field[v-slab])*w;
  }
  n.normalize();
  indices[m]=b.n;
  b.vertex(point(i+x,j+y,k+z),n,HEART,19.71,SILVER,1,0,x,y);
  for(let d=0;d<3;d++){
   if((field[m]<0)===(field[m+delta[d]]<0))continue;
   const q=delta[(d+1)%3],r=delta[(d+2)%3];
   const A=indices[m],B=indices[m-q],C=indices[m-r],D=indices[m-q-r];
   if(field[m]<0)b.quad(A,B,C,D);else b.quad(A,C,B,D);
  }
 }
 // Surface-conforming groove and coronary vessels.
 return (x,y)=>{
  const fx=(x-x0)/h,fy=(y-y0)/h,i=floor(fx),j=floor(fy),u=fx-i,v=fy-j;
  let prev=1;
  for(let k=nz-2;k>10;k--){
   const m=k*slab+j*nx+i;
   const f=lerp(lerp(field[m],field[m+1],u),lerp(field[m+nx],field[m+nx+1],u),v);
   if(f<0)return z0+(k+f/(f-prev))*h;
   prev=f;
  }
  return 0;
 };
}
function sutures(L,zFor){
 const r=generator(43203);
 function route(points,w,branch=0,style=0){
  const path=new CatmullRomCurve3(points.map(([x,y])=>V(x,y,0)),false,'catmullrom',.41);
  const follow=t=>{const a=path.getPoint(t);return toWorld(a.x,a.y,zFor(a.x,a.y)+.012)};
  L.tube(follow,t=>w*(1-.95*t**1.31),20.3,21.75,ARTERY,w>.06?9:6,Math.round(11*points.length),style);
  if(branch>0)for(let j=1;j<=branch;j++){
   const t=(j+r()*.67)/(branch+1);
   const a=path.getPoint(t),s=j%2===1?-1:1;
   const x=a.x+s*(.227+r()*.35),y=a.y-.13-.36*r();
   route([[a.x,a.y],[lerp(a.x,x,.43),a.y-.084],[x+.032,y+.073],[x,y]],w*(1-.83*t)*.424,0,1-style);
  }
 }
 route([[-.16,1.12],[-.22,.742],[-.036,.485],[.22,.281],[.471,-.12],[.589,-.572],[.65,-.958],[.837,-1.411],[.788,-1.76],[.89,-2.258]],.088,11,0);
 route([[-.12,.732],[-.55,.62],[-.991,.313],[-1.382,.101],[-1.602,-.032]],.094,4,1);
 route([[-.113,.69],[.392,.572],[.792,.531],[1.118,.395],[1.553,.067]],.063,4,1);
 route([[-.947,.293],[-.806,-.072],[-.756,-.47],[-.517,-.94],[-.27,-1.324],[.2,-1.792]],.051,4,0);
 route([[.24,.537],[.356,.197],[.537,-.084],[.678,-.552],[.781,-.99],[.914,-1.479]],.032,0,1);
}
export function heart(L) {
 L.bay('ventricles');
 sutures(L,surface(L));
 L.flush();
 L.bay('chords');
 const roots=[vessels[1][2],vessels[2][2],vessels[3][2],vessels[4].at(-1),vessels[6].at(-1),
   vessels[7].at(-1),vessels[8].at(-1),vessels[9].at(-1)];
 const rand=generator(77816);
 roots.forEach((arr,i)=>{
  const [x,y,z,r]=arr,s=x>0?1:-1;
  const target=V(s*(2.3+5.17*rand()),17.4+7.62*rand(),ALTAR-3+7*rand());
  const p=toWorld(x,y-.06,z);
  const q=toWorld(x+s*(i<=2?.47:1.07),y+1.126,z-.36);
  const curve=new CatmullRomCurve3([p,q,V(target.x*.761,target.y-2.8,target.z-.25),target],false,'catmullrom',.58);
  L.tube(u=>curve.getPoint(u),u=>r*(1-.54*u+.091*sin(u*TAU*6)),20.22,22.14,BONE,9,28,i,.093);
  for(let j=0;j<4;j++){
   const phase=rand()*TAU;
   L.tube(u=>{
    const v=curve.getPoint(u),angle=j*PI*.5+8*u,spd=r*(1.092+1.81*sin(PI*u)**2*(.54+.37*sin(phase+u*5.31)));
    return v.add(V(cos(angle)*spd,0,sin(angle)*spd));
   },u=>r*(.24-.15*u),20.21,22.26,j===1?GILT:NERVE,6,26,j);
  }
 });
 for(const s of [-1,1])for(let i=0;i<9;i++){
  const p=toWorld(s*(1.06+i*.052),.854-.17*i,-.561);
  const end=toWorld(s*(6.88+rand()*3.38),6.5+rand()*4.4,rand()*4.4-2.2);
  const low=toWorld(s*(2.63+rand()),-.88-i*.289,-1.45);
  const hip=toWorld(s*4.51,-.31-rand(),-1.45);
  L.tube([p,low,hip,end],t=>(.041+.029*cos(17*t))*(1-.41*t),20.61,22.01,i%3===1?NERVE:GILT,6,23,i);
 }
 L.flush();
}
