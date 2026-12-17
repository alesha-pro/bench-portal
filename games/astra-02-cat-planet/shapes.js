import * as T from 'three';

export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const {sin,cos,PI,sqrt,atan2,abs,exp,min,max,pow}=Math;
export const TAU=PI*2, clamp=(f,a=0,b=1)=>min(b,max(a,f)), mix=(a,b,w)=>a+w*(b-a);
export const ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export const bell=(x,y=0)=>exp(-x*x-y*y);
export function seeds(s=27){return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)*2.3283064365386963e-10}}
export function track(keys,t){
 let i=0; while(i+2<keys.length&&keys[i+1][0]<t)i++;
 const a=keys[max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[min(i+2,keys.length-1)],l=c[0]-b[0],q=clamp((t-b[0])/l);
 return b.slice(1).map((v,j)=>{j++;const left=(c[j]-a[j])/(c[0]-a[0]),right=(d[j]-b[j])/(d[0]-b[0]);return mix(v,c[j],q*q*(3-2*q))+l*q*(1-q)*((1-q)*left-q*right)});
}
// Coordinate convention: +Z above the curled animal, +Y toward its arched spine.
export const hearth=V(-.32,-.30,1.08);
export const skull=V(1.84,-.018,1.11), tilt=new T.Quaternion().setFromEuler(new T.Euler(.175,-.228,-.408,'ZYX'));
export const faceWorld=(p)=>p.clone().applyQuaternion(tilt).add(skull);
export const breath=t=>sin(t*TAU/6-.82)+.13*sin(t*TAU/3-.57);
export function breathOffset(x,y,z,t){
 const gate=ss(-4,-1.5,x)*(1-ss(1.2,3.5,x));
 return .053*gate*(.25+.75*ss(-1,1.1,y))*ss(-2,1.15,z)*breath(t);
}
const back=[
 [0,-1.05,-1.38,.12,.006,.006],[.06,-1.71,-1.1,.05,.95,1.02],[.14,-2.21,-.51,-.06,1.46,1.51],
 [.23,-2.42,.45,-.14,1.59,1.63],[.32,-2.04,1.26,-.21,1.47,1.62],[.41,-1.31,1.74,-.29,1.36,1.57],
 [.51,-.28,1.98,-.34,1.29,1.56],[.61,.69,1.88,-.37,1.33,1.53],[.72,1.58,1.54,-.37,1.41,1.5],
 [.83,2.12,.70,-.33,1.36,1.36],[.92,2.07,-.33,-.22,1.03,1.19],[1,1.74,-1.15,-.19,.01,.01]];
const cauda=[
 [0,-2.84,.03,.13,.02,.02],[.08,-3.24,-.73,.33,.46,.49],[.18,-2.94,-1.60,.76,.57,.60],
 [.31,-2.01,-2.23,.99,.61,.62],[.44,-.85,-2.53,1.09,.64,.66],[.58,.45,-2.44,1.21,.62,.65],
 [.70,1.62,-2.03,1.57,.57,.61],[.8,2.18,-1.46,2.09,.48,.51],[.87,2.077,-1.148,2.423,.4,.42],
 [.94,1.648,-.995,2.565,.345,.342],[.979,1.363,-.949,2.585,.268,.26],[.995,1.204,-.928,2.592,.137,.136],[1,1.164,-.92,2.594,.003,.003]];
export function ridge(u,w){
 const y=w+.23*sin(18.0*u)+.068*sin(39*u);
 const terrain=.022*sin(u*69+y*5)*cos(y*9-21*u)+.018*sin(39*u-15*y+.5*sin(29*u))+.012*cos(81*u+19*y)+.007*sin(y*42+122*u)+.004*sin(y*80-273*u);
 const crags=.107*bell(7.6*(w-.318-.089*sin(40*u)))+.084*bell((w+.19-.063*cos(52*u))*6.2)
      +.069*bell((w-.104)*9,(u-.406)*47)+.055*bell((u-.516)*35,(w-.014)*6.32)
      +.049*bell((u-.628)*45,(w-.12)*6);
 return (.048*bell(3.4*w-.24*sin(21*u))+.53*(1.-cos(w))+crags+terrain*.81)*ss(.146,.314,u)*(1-ss(.676,.884,u))*bell(w*1.57);
}
export function radial(curve,u,w,f=0){
 const [x,y,z,a,b]=track(curve,u),n=track(curve,u+.0002),p=track(curve,u-.0002);
 const tangent=V(n[0]-p[0],n[1]-p[1],n[2]-p[2]).normalize();
 const left=V(-tangent.y,tangent.x,0).normalize(),up=f===1?V().crossVectors(tangent,left):V(0,0,1);
 const h=f===0?ridge(u,w):.02*cos(u*33+2*w);
 return V(x,y,z).addScaledVector(left,(a+h)*sin(w)).addScaledVector(up,(b+h)*cos(w));
}
export const dorsum=(u,w)=>radial(back,u,w);
export const tailPoint=(u,w)=>radial(cauda,u,w,1);
export function grid(n,m,f,flip=false){
 const arr=new Float32Array((n+1)*(m+1)*3),uv=new Float32Array((n+1)*(m+1)*2),ind=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const k=i+j*(n+1),u=i/n,v=j/m,pt=f(u,v);
  pt.toArray(arr,3*k);uv[k*2]=u;uv[k*2+1]=v;
  if(i<n&&j<m){const b=k+1,c=k+n+1,d=c+1;if(flip)ind.push(k,c,b,b,c,d);else ind.push(k,b,c,b,d,c)}
 }
 const g=new T.BufferGeometry();g.userData.grid=[n,m];g.setIndex(ind);g.setAttribute('position',new T.BufferAttribute(arr,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function skinBody(){return grid(240,124,(u,v)=>dorsum(u,(v-.5)*TAU))}
export function skinTail(){return grid(128,52,(u,v)=>tailPoint(u,(v-.5)*TAU))}
const bump=(a,b)=>sqrt(max(0,1-a*a-b*b));
const smax=(a,b,k)=>max(a,b)+max(k-abs(a-b),0)**2/(4*k);
function scope(x,y,a,b,zc,c){
 const q=1-(x/a)**2-(y/b)**2;
 return zc+c*(q<0?q*4:sqrt(q));
}
export const headWidth=y=>1.445*(1+.06*bell((y+.24)/.4)-.17*ss(.5,1.28,-y)-.034*ss(.27,1.25,y));
export const opticX=.556,opticY=.105;
export function profile(x,y){
 x=abs(x); const xn=x/headWidth(y),yn=y/1.286,base=1.137*bump(xn,yn);
 let z=base;
 // The sculpt is a chain of smooth maxima of ellipsoidal distance profiles.
 z=smax(z,scope(x-.82,y+.25,.62,.59,.43,.52),.22);
 z=smax(z,scope(x,y+.78,.49,.41,.87,.31),.105);
 z=smax(z,scope(x-.295,y+.498,.443,.385,.864,.568),.094);
 z=smax(z,scope(x,y+.213,.259,.509,.96,.463),.084);
 z+=.088*bell((x-.52)/.48,(y-.414)/.234)-.095*bell((x-.55)/.36,(y-.094)/.239);
 z+=.053*bell(x/.175,(y+.12)/.39);
 return mix(base,z,ss(.08,.4,base));
}
export const eyePos=V(-opticX,opticY,profile(-opticX,opticY));
export function headPoint(u,v){
 const a=(u-.5)*TAU,b=(v-.5)*PI,y=sin(b)*1.286,x=headWidth(y)*sin(a)*cos(b);
 return V(x,y,cos(a)>=0?profile(x,y):cos(a)*cos(b)*1.084)
}
export function skinHead(){return grid(256,130,headPoint)}
export function earPoint(s,u,v){
 const a=(u-.5)*TAU,w=sin(a),k=cos(a),h=v;
 const width=.723*pow(max(.00001,1-h),.616)*(.95+.205*sin(h*PI))*(.64+.36*ss(.008,.262,h));
 const x=s*(.801+.587*h)+w*width;
 const y=.454+1.64*h+.141*s*w*(1-h)-.045*sin(h*4.3);
 const d=(.465*(1-h)+.018)*k;
 const z=.153+(.303+.235*(s<0?1:0))*ss(.02,.654,h)+d-.263*ss(0,.71,k)*pow(1-w*w,1.4)*sin(PI*h)+.085*sin(PI*h);
 return V(x,y,z)
}
export function skinEar(s){return grid(96,52,(u,v)=>earPoint(s,u,v))}
export function skinNose(){
 return grid(80,48,(u,v)=>{
  const y=sin(PI*(v-.5)),x=sin((u-.5)*TAU)*sqrt(1-y*y),z=cos((u-.5)*TAU)*sqrt(1-y*y);
  return V(x*(.214+.083*y),-.37+.125*y+.025*x*x-.011*bell(x*6)*ss(.25,1,y),1.406+.119*z-.023*y)
 })
}
export function oval(radius,kind){
 return grid(64,40,(u,v)=>{
  const a=(u-.5)*TAU,b=(v-.5)*PI,x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
  const h=1+.026*sin(3*a+2*b)*cos(3*b);
  return V(radius[0]*x*h,radius[1]*y*h,radius[2]*z*h);
 })
}
export function pathTube(points,rad=.01,segments=28){
 const path=new T.CatmullRomCurve3(points.map(p=>Array.isArray(p)?V(...p):p)),frames=path.computeFrenetFrames(segments,false);
 return grid(segments,6,(u,v)=>{
  let i=Math.round(segments*u),r=typeof rad==='function'?rad(u):rad;
  return path.getPointAt(u).addScaledVector(frames.normals[i],r*cos(TAU*v)).addScaledVector(frames.binormals[i],r*sin(TAU*v))
 },true);
}
