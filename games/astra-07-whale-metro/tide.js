import * as T from 'three';
import {Batch,TAU,grid,surf,shader,common,surfaceVary} from './kit.js';
import {seed} from './motion.js';
// Flocking in local schooling cells. Evaluate the kinematic state of neighbours
// at the shutter time, not at the last rendered frame: seeking never changes the flock.
const swimV=common+surfaceVary+`
attribute vec3 ink;
attribute vec4 response,school,individual,neighbourA,neighbourB;
varying float flash,alpha;
vec3 drift(vec4 k,float a){
 return k.xyz+vec3(.15*sin(a+k.y*3.),.101*sin(a*1.1+k.z*.69),.108*cos(a*.76+k.w)); 
}
vec3 alignAt(vec4 k,float a){
 return vec3(.14*cos(a+3.*k.y),.111*cos(a*1.1+.69*k.z),-.081*sin(a*.76+k.w));
}
void main(){
 float category=response.w;
 float age=t-20.;
 float a=1.43*age+school.z*.753;
 vec3 q=drift(individual,a);
 vec3 da=drift(neighbourA,a)-q,db=drift(neighbourB,a)-q;
 vec3 separation=-da/(.016+dot(da,da))-db/(.016+dot(db,db));
 vec3 cohesion=(da+db)*.5;
 vec3 alignment=.5*(alignAt(neighbourA,a)+alignAt(neighbourB,a));
 vec3 correction=.092*cohesion+.0191*separation+.52*alignment;
 vec3 pos=school.xyz+q+.24*correction;
 float phase=individual.w*38.+school.z;
 float orientation=sign(school.w);
 float s=abs(school.w)*individual.w;
 vec3 dir=vec3(.05*sin(a+q.z),.125*sin(a*.62+q.z*.87),orientation);
 if(category>1.5){
   float dt=t-43.;
   pos=school.xyz+q*5.4;
   pos.y+=3.9*sin(a*.58+q.z*.8)+2.*sin(q.z*1.7);
   pos.z+=nose+dt*4.2;
   pos.x+=4.1*sin(dt*.48+pos.z*.06);
   dir=vec3(.43*cos(dt*.48+pos.z*.06),.39*cos(a*.58+q.z*.8),1.);
   alpha=smoothstep(36.,39.3,t);
 }else{
   pos.z+=orientation*age*(.93+.067*school.y);
   pos.y+=.279*sin(1.03*age+q.z*.58+school.z*.5);
   pos.x+=sin(.57*pos.z+.76*age)*.184;
   alpha=smoothstep(13.2,17.71,t)*(1.-smoothstep(29.51,33.3,t));
 }
 dir=normalize(dir+correction+alignAt(individual,a)*.72);
 vec3 across=normalize(cross(vec3(0.,1.,0.),dir));
 vec3 up=cross(dir,across);
 mat3 basis=mat3(across,up,dir);
 vec3 p=position;
 p.x+=sin(t*12.8+phase+p.z*7.)*(.38-p.z)*.084;
 p.y+=sin(t*3.2+phase)*.019;
 P=pos+basis*p*s*alpha;N=basis*normal;
 C=ink;M=response;st=uv;
 flash=.68+.32*cos(phase*2.+3.1*t);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const swimF=common+surfaceVary+`
varying float flash,alpha;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;
 float view=sat(abs(dot(n,V)));
 float spec=sq(1.-view);
 float silver=sat(.53-.38*n.y)*(.39+.72*flash);
 float sparkle=pow(sat(dot(n,normalize(vec3(-.6,.57,-.19)+V))),13.);
 vec3 c=C*(.108+.53*silver+.34*spec);
 c+=vec3(.26,.78,.9)*(.76*sparkle+.11*spec)*flash;
 if(M.x<.12)c=C;
 if(M.w>.5&&M.w<1.5)c*=.42+.47*flash;
 if(M.w>1.5)c*=.635;
 else c=mix(c,vec3(.011,.106,.111),smoothstep(1.96,9.1,length(cameraPosition-P))*.83);
 gl_FragColor=vec4(c,1.);
}`;
function shape(detail){
  const B=new Batch(),silver=surf(0xcce7e4,.26,.68,0,detail);
  const mesh=(points,ix,style)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(ix);g.computeVertexNormals();B.append(g,style);
  };
  if(detail===0){
    const back=surf(0x708e9c,.23,.6);
    B.append(grid(9,10,(u,v)=>{
      const a=u*TAU,r=(Math.sin(v*Math.PI)**.77)*(.59+v*.67)+.03;
      return [.084*r*Math.cos(a),.132*r*Math.sin(a)+.011*(1.-v),.744*v-.353];
    }),silver);
    B.append(grid(8,6,(u,v)=>{
      const a=(.055+.39*u)*TAU,r=Math.sin((.15+v*.8)*Math.PI)**.77*(.611+v*.61);
      return [.088*r*Math.cos(a),.139*r*Math.sin(a)+.012*(1.-v),.743*(.15+v*.8)-.353];
    }),back);
    mesh([0,.038,-.206,0,.198,-.121,0,.08,.12],[0,1,2],back);
    for(const s of [-1,1]){
      B.ellipsoid(s*.047,.038,.265,.017,.023,.028,surf(0x102129,.09,.45),null,6);
      mesh([s*.063,.006,.043,s*.155,-.114,-.114,s*.079,-.011,-.068],[0,1,2],back);
    }
  }else{
    mesh([0,.005,.435,0,.13,.156,0,-.128,.109,0,0,-.34,.072,0,.051,-.072,0,.051],
      [0,4,1,0,2,4,4,2,3,4,3,1,0,1,5,0,5,2,5,1,3,5,3,2],silver);
  }
  mesh([0,0,-.254,0,.147,-.521,0,0,-.45,0,-.142,-.514],[0,1,2,0,2,3],surf(0x93c3c7,.32,.33,0,detail));
  return B.geometry();
}
function shoal(U,scene,detail,cells,num){
  const geom=shape(detail),g=new T.InstancedBufferGeometry();
  g.setIndex(geom.index);
  for(const key in geom.attributes)g.setAttribute(key,geom.attributes[key]);
  const school=[],individual=[],l=[],r=[],rand=seed(381+detail);
  const signed=()=>rand()*2-1;
  for(let j=0;j<cells;j++){
    const s=j%2===0?1:-1;
    const x=detail===0?s*(2.24+rand()*.93):detail===1?s*(3.82+rand()*1.93):s*(22+rand()*18.3);
    const y=detail===0?1.35+signed()*.35:detail===1?1.34+signed()*1.57:signed()*19.9;
    const z=detail===0?-10.33+Math.floor(j/2)*2.27-8.6:detail===1?-19.+signed()*24.3:12.+rand()*191.;
    const k=(j%5===3?-1:1)*(detail===0?.329:detail===1?.144:.812);
    const init=[];
    for(let a=0;a<num;a++){
      const depth=signed(),w=Math.sqrt(1-depth*depth);
      const offset=[signed()*(detail===0?.24:.56)*w,signed()*(detail===0?.32:.43)*w,depth*(detail===0?1.54:2.53),.62+rand()*.66];
      init.push(offset);
    }
    init.sort((a,b)=>a[2]-b[2]);
    for(let a=0;a<num;a++){
      school.push(x,y,z,k);individual.push(...init[a]);
      l.push(...init[(a+num-1)%num]);r.push(...init[(a+1)%num]);
    }
  }
  for(const [key,a] of [['school',school],['individual',individual],['neighbourA',l],['neighbourB',r]])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(a),4));
  g.instanceCount=num*cells;
  const ob=new T.Mesh(g,shader(U,swimV,swimF));
  ob.frustumCulled=false;scene.add(ob);return ob;
}
const bellV=common+surfaceVary+`
attribute vec3 ink;attribute vec4 response;
uniform vec4 origin;
void main(){
 C=ink;M=response;st=uv;
 vec3 p=position;
 float a=1.92*t+origin.x*1.2;
 float tail=max(-p.y,0.);
 p.xz*=1.+.088*sin(a);
 p.y*=1.-.144*sin(a);
 p.z+=tail*(.17*sin(a+tail*1.62+position.z*3.36)+.33);
 p.x+=sin(a*.54+tail*2.1)*tail*.104;
 p.xz*=smoothstep(14.,17.8,t);
 P=origin.xyz+origin.w*p;
 P.y+=.094*sin(a*.63)+.061*(t-20.);
 P.z+=.36*(t-20.)+.13*cos(a*.41);
 N=normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const bellF=common+surfaceVary+`
void main(){
 vec3 v=normalize(cameraPosition-P);
 float f=pow(sat(1.-abs(dot(normalize(N),v))),2.2);
 float arch=pow(sat(sin(75.398*st.x+.51*sin(st.y*9.))),9.);
 float edge=smoothstep(.85,1.,st.y);
 vec3 c=C+vec3(.49,.65,.85)*(f+arch*.93);
 float a=.29+.64*f+.28*arch+edge*.59;
 if(M.w>.5){c=C*(1.1+.34*cos(t*3.+P.y*3.));a=M.z;}
 float gate=smoothstep(14.,17.8,t)*(1.-smoothstep(23.1,26.,t));
 gl_FragColor=vec4(c*.812,sat(a)*gate);
}`;
function medusas(U,scene){
  const B=new Batch(),rand=seed(92);
  B.append(grid(72,17,(u,v)=>{
    const a=u*TAU,r=Math.sin(v*1.782)*(.91+.041*Math.sin(12*a)*v);
    return [r*Math.cos(a),.73*Math.cos(v*1.78)+.062*Math.sin(12*a)*v**5,r*Math.sin(a)];
  }),surf(0x8ddfff,.27,.1));
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    B.ellipsoid(.31*Math.sin(a),.051,.31*Math.cos(a),.238,.18,.249,surf(0xf7adcc,.36,.17,.31,1),null,9);
  }
  for(let i=0;i<32;i++){
    const a=i*TAU/32,R=i%5===0?.36:.83;
    const dy=.82+rand()*1.77,points=[];
    for(let j=0;j<14;j++){
      const h=j/13,y=-.073-dy*h,x=R*Math.cos(a)+Math.sin(h*6.41+a*4.)*.151*h;
      const z=R*Math.sin(a)+Math.cos(h*7.38+a)*.232*h;
      points.push([x,y,z]);
    }
    B.tube(points,i%5===0?.046:.012,surf(i%5===0?0xffcddf:0xa2fff7,.32,0,.29+rand()*.34,1),15,4);
  }
  const geo=B.geometry(),group=new T.Group();
  const placing=[[2.175,1.396,-10.314,.216],[2.68,1.67,-11.593,.162],[3.1,1.36,-8.31,.181],
    [-2.63,1.351,-8.412,.279],[-2.234,1.404,-13.146,.221],[2.31,1.541,-14.373,.251],[3.365,1.67,-5.712,.317]];
  for(const a of placing){
    const mat=shader({...U,origin:{value:new T.Vector4(...a)}},bellV,bellF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
    const bell=new T.Mesh(geo,mat);bell.frustumCulled=false;bell.renderOrder=4;group.add(bell);
  }
  scene.add(group);return group;
}
const fleckV=common+`
attribute vec4 state;uniform vec2 size;
varying vec3 color;varying float wt;
void main(){
 vec3 p=position;
 float type=state.w;
 float diameter=state.x;
 float phase=state.y;
 if(type<.5){
   p+=.083*vec3(sin(phase+t*.76),sin(t*.43+phase),cos(t*.53+phase));
   color=mix(vec3(.78,.67,.41),vec3(.24,.67,.69),water)*flicker*.27*state.z;
 }else if(type<1.5){
   p.y+=.21*sin(.81*t+phase);
   p.z=mod(p.z+t*(.68+state.z*1.11),48.)-45.;
   color=vec3(.57,1.36,1.21)*(.58+.42*cos(phase+t*1.93))*water*state.z;
 }else{
   float progress=fract(t*state.z+phase);
   p.z+=nose+progress*26.;
   p.y-=progress*progress*65.;
   p.x+=sin(phase+t*.86)*progress*4.;
   color=vec3(.37,.76,1.)*(1.-progress)*.171;
 }
 vec4 p4=viewMatrix*vec4(p,1.);
 gl_PointSize=clamp(size.y*diameter/max(.3,-p4.z),.72,8.);
 wt=smoothstep(.08,.56,-p4.z);
 if(type<.5)wt*=1.-smoothstep(4.,8.,-p4.z);
 gl_Position=projectionMatrix*p4;
}`;
const fleckF=`
varying vec3 color;varying float wt;
void main(){
 vec2 d=gl_PointCoord-.5;
 float f=max(0.,1.-4.*dot(d,d));
 gl_FragColor=vec4(color,f*f*wt);
}`;
function specks(U,scene,kind,num){
  const r=seed(567+kind),p=[],state=[];
  for(let i=0;i<num;i++){
    const s=i%2===0?1:-1;
    if(kind===0)p.push((r()-.5)*2.61,r()*2.25,-19+r()*21);
    if(kind===1)p.push(s*(1.61+r()*4.012),-.481+r()*4.45,r()*48);
    if(kind===2){
      const z=r()*94;
      p.push(s*(10.+13.*Math.sin(z*.026)+6.4*r()),-1.68+5.11*r(),z);
    }
    state.push([.004,.013,.426][kind]*(.26+r()**3),r()*57.,kind===2?.26+r()*.31:r(),kind);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('state',new T.Float32BufferAttribute(state,4));
  const ob=new T.Points(g,shader(U,fleckV,fleckF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  ob.frustumCulled=false;ob.renderOrder=kind===0?20:3;scene.add(ob);return ob;
}
const fallV=common+surfaceVary+`
attribute vec3 ink;attribute vec4 response;
void main(){
 st=uv;
 vec3 p=position;
 p.z+=nose+uv.y*uv.y*10.+.36*sin(uv.y*6.43-t*1.06);
 p.x+=uv.y*.54*sin(p.z+.51*t);
 P=p;C=ink;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const fallF=common+surfaceVary+`
void main(){
 vec2 q=vec2(st.x*1.548+P.z*.14,P.y*.047+t*.51);
 float ribbon=pow(n2(q*vec2(1.7,.36)),1.73);
 float flecks=n2(q*2.69);
 float density=.29*ribbon+.18*ribbon*flecks+.042;
 float air=smoothstep(0.,.24,st.y)+.31;
 float fade=smoothstep(0.,.09,st.x)*(1.-smoothstep(.82,1.,st.x))*(1.-smoothstep(.19,.97,st.y));
 gl_FragColor=vec4(C*(.69+ribbon*1.58),fade*air*density);
}`;
function waterfalls(U,scene){
  const B=new Batch(),r=seed(1706);
  for(const s of [-1,1])for(let j=0;j<19;j++){
    const z=4.+r()*51.;
    const width=.61+r()**2*3.28;
    const height=17.68+r()**2*55.49;
    const x=s*(8.41+15.42*(1.-Math.exp(-z*.071)));
    B.append(grid(7,21,(u,f)=>{
      const z0=z+(u-.5)*width*(.89+.84*f);
      const y0=Math.min(-1.41+z*.057,1.36)-1.4*Math.sin(u*4.39)*.25;
      return [x+s*(.173+3.71*(1.-Math.exp(-f*7.9))),y0-height*f,z0+f**2*8.];
    }),surf(0x94c8e9));
  }
  const ob=B.mesh(shader(U,fallV,fallF,{blending:T.AdditiveBlending,transparent:true,depthWrite:false,forceSinglePass:true}),scene);
  ob.frustumCulled=false;ob.renderOrder=4;return ob;
}
export function makeTide(U,scene){
  const dust=specks(U,scene,0,6000),silt=specks(U,scene,1,15300),spray=specks(U,scene,2,28500);
  const bells=medusas(U,scene),falls=waterfalls(U,scene);
  const fish=shoal(U,scene,0,18,12),far=shoal(U,scene,1,128,160),wake=shoal(U,scene,2,36,136);
  function update({t}){
    dust.visible=t<32.8;
    fish.visible=far.visible=silt.visible=t>13.2&&t<33.3;
    bells.visible=t>14&&t<26;
    falls.visible=spray.visible=wake.visible=t>36.;
  }
  return {update};
}
