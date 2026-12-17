import * as T from 'three';
import {TAU,sin,cos,PI,V,grid,seeds,mix,clamp,ss} from './shapes.js';
import {timeGL} from './light.js';
const ribbonV=timeGL+`
attribute vec3 previous,following;
varying vec4 dye;
varying vec2 uv0;
uniform float widthPx,physical,thread,key;
void main(){
 float f=uv.x,s=uv.y;
 vec3 p=position;
 float tweak=.012*sin(now*6.23+13.4*key)+.0042*sin(now*14.8+28.*key);
 p.y+=f*f*tweak;
 vec4 center=modelMatrix*vec4(p,1.);
 vec3 v=normalize(cameraPosition-center.xyz);
 vec3 axis=normalize(mat3(modelMatrix)*(following-previous));
 vec3 crosswise=normalize(cross(axis,v));
 vec4 q=viewMatrix*center;
 float size=physical*mix(1.-.93*f,1.,thread);
 float radius=max(size,widthPx*max(0.,-q.z)*.88);
 vec3 w=center.xyz+crosswise*radius*s;
 float spread=clamp(size/radius,.236,1.);
 float edge=(.094+.906*ss(1.,.57,f))*ss(-.012,.086,f);
 float distance=length(w-hearth);
 vec3 shade=vec3(.362,.287,.231)+vec3(1.27,.721,.328)/(.579+distance*distance);
 if(thread>.5)shade=vec3(.221,.654,.667)*(.74+.21*cos(f*278.));
 dye=vec4(shade,(.286+.79*spread)*edge*(.597+key*.56));
 if(thread<.5)dye.a*=ss(17.,22.,now);
 uv0=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const ribbonF=`varying vec4 dye;varying vec2 uv0;
void main(){gl_FragColor=vec4(dye.rgb,dye.a*(1.-smoothstep(.181,1.,abs(uv0.y))));}`;
export function thread(parent,shader,points,key,radius=.004,orbital=false,steps=34){
 const curve=new T.CatmullRomCurve3(points),g=new T.BufferGeometry(),ind=[],coords=[],prev=[],next=[],uv=[];
 const line=curve.getPoints(steps);
 for(let i=0;i<=steps;i++){
  const j=i*2;
  for(let s of [-1,1]){
   coords.push(...line[i].toArray());prev.push(...line[Math.max(0,i-1)].toArray());next.push(...line[Math.min(i+1,steps)].toArray());
   uv.push(i/steps,s)
  }
  if(i)ind.push(j-2,j-1,j,j,j-1,j+1);
 }
 g.setIndex(ind);
 for(const [name,attr,size] of [['position',coords,3],['previous',prev,3],['following',next,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(attr,size));
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...shader.u,thread:{value:orbital?1:0},physical:{value:radius},key:{value:key}},vertexShader:ribbonV,fragmentShader:ribbonF,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
 m.renderOrder=14;parent.add(m);return m;
}
export function yarn(moon,shader,scene){
 const rng=seeds(87934),group=new T.Group();scene.add(group);
 const shades=[0x24636a,0x3e9391,0x52aaaa,0x3f8289,0x76bdb1,0x2e818b,0x438b89,0x377f8b];
 for(let band=0;band<8;band++){
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(rng()*PI,rng()*PI,rng()*PI));
  const loops=band<5?19:12;
  const g=grid(loops*48,5,(u,v)=>{
   const a=u*TAU*loops,r=.383+band*.0074+.003*sin(u*TAU*9.34);
   const y=band<5?.846*(u-.5):.56*(u-.5);
   const c=sqrt(1-y*y);
   let x=cos(a)*c,z=sin(a)*c;
   const fiber=.0123,base=V(x,y,z).multiplyScalar(r+fiber*cos(v*TAU));
   base.addScaledVector(V(-cos(a)*y,c,-sin(a)*y),fiber*sin(v*TAU));
   return base.applyQuaternion(rotation)
  },true);
  const strand=new T.Mesh(g,shader.mat(9,shades[band]));group.add(strand)
 }
 moon.scale.setScalar(.862);
 const orbitPath=[V(0,0,0),V(-.292,.133,-.34),V(-.84,-.021,-.81),V(-1.35,-.462,-1.31),V(-1.33,-1.066,-1.64),V(-.35,-1.789,-1.913),V(1.82,-2.384,-2.361),V(5.637,-3.176,-2.716),V(8.868,-3.552,-1.941),V(10.711,-3.314,-.87),V(11.41,-2.71,.171),V(11.214,-2.026,.741),V(10.448,-1.584,.77)];
 const orbit=thread(scene,shader,orbitPath,.58,.012,true,196);
 return t=>{
  group.position.copy(moon.position);group.rotation.set(.28*sin(.113*t),.17*t,.41);
  group.visible=orbit.visible=t>20.1&&t<43.;
  orbit.position.copy(moon.position);orbit.rotation.x=.13*sin(.093*t);
 };
}
const {sqrt}=Math;
