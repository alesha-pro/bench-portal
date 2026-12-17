import * as T from './vendor/three.module.js';
import {seed,base} from './timeline.js';
import {fall} from './matter.js';

// The foreground veil is already in front of the lens. Compose it in
// linear HDR after tracing, before antialiasing, glow and tonemapping.
const fragmentVertex=`
attribute vec4 spawn,dims;
varying vec3 worldpos,face;
varying vec4 info;
varying vec2 st;
void main(){
 float a=spawn.w,mass=dims.w;
 float clock=phase-38.;
 vec3 p=spawn.xyz-well;
 p.xy=rot(-clock*(.084+.063*a))*p.xy;
 p.y+=.08*p.z;
 p.z-=clock*(4.+3.*a);
 p+=well;
 float dist=length(cameraPosition-p);
 float alive=smoothstep(34.5,38.4,t)*(1.-smoothstep(43.6,45.6,t));
 alive*=smoothstep(2.,6.5,dist)*(1.-smoothstep(49.,92.,dist));
 vec3 local=position*dims.xyz*alive;
 local.xy=rot(3.42*a+clock*.74)*local.xy;
 local.xz=rot(11.7*mass+clock*.58)*local.xz;
 local.yz=rot(7.*mass+2.51*a+clock*.76)*local.yz;
 worldpos=p+local;
 face=normal;st=uv;
 info=vec4(a,mass,alive,dist);
 gl_Position=projectionMatrix*viewMatrix*vec4(worldpos,1.);
}`;
const fragmentPixel=`
varying vec3 worldpos,face;
varying vec4 info;
varying vec2 st;
void main(){
 vec3 N=normalize(cross(dFdx(worldpos),dFdy(worldpos)));
 vec3 V=normalize(cameraPosition-worldpos);
 vec3 repr=reflect(-V,N);
 float edge=pow(1.-abs(dot(N,V)),2.);
 vec3 baseC=pal(info.x);
 float red=smoothstep(37.,43.,t);
 baseC=mix(baseC,vec3(1.,.068,.014),red);
 vec3 dir=normalize(well-worldpos);
 float ang=dot(repr,dir);
 float glint=pow(max(0.,ang),7.);
 vec3 col=vec3(.002,.0024,.005)+baseC*(.025+.21*edge+glint*1.18);
 vec2 rim=min(st,1.-st);
 if(abs(face.z)>.4){
    vec2 coords=st*vec2(7.,16.);
    vec2 windows=abs(fract(coords)-.5);
    float mask=(1.-smoothstep(.31,.39,windows.x))*(1.-smoothstep(.17,.31,windows.y));
    col+=baseC*mask*step(.74,hash(floor(coords)+info.y*21.))*.72*step(.76,info.y);
 }
 col+=vec3(.82,.29,.08)*smoothstep(.52,.8,ang)*1.77;
 col+=baseC*(1.-smoothstep(.013,.054,min(rim.x,rim.y)))*(.33+.72*info.y);
 col*=info.z;
 gl_FragColor=vec4(col,1.);
}`;
const moteVertex=`
varying vec4 light;
void main(){
 float id=fract(position.x*7.197+position.z*.05);
 vec3 p=position*vec3(146.,84.,121.)-vec3(73.,13.,-24.);
 p.xy=rot((phase-38.)*.11)*p.xy;
 p.z-=(phase-38.)*4.;
 p.y+=.18*p.z;
 vec4 eye=viewMatrix*vec4(p+well,1.);
 float z=-eye.z;
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp((.04+.08*id)*.58/pix.y/max(1.,z),1.,6.);
 float bright=smoothstep(1.,6.,z)*(1.-smoothstep(12.,70.,z))*smoothstep(34.,39.,t)*(1.-smoothstep(44.,46.,t));
 light=vec4(mix(pal(id),vec3(1.,.056,.012),smoothstep(37.,43.,t)),bright*(.17+id*.43));
}`;
const motePixel=`
varying vec4 light;
void main(){vec2 p=gl_PointCoord*2.-1.;gl_FragColor=vec4(light.rgb,light.a*max(0.,1.-dot(p,p)));}`;

export function falling(u){
 const scene=new T.Scene(),rand=seed(8726);
 const debris=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1,1,1)),coords=[],dims=[];
 for(let i=0;i<790;i++){
   const big=i<37;
   const z=rand(-253,-155);
   let x=rand(-44.,49.),y=rand(137.,186.);
   if(big){
    x=rand(6.,31.)*(i%2===0?-1:1);y=rand(142.,184.);
   }
   const s=big?rand(.71,2.08):rand(.049,.38);
   coords.push(x,y,z,rand());
   dims.push(s,s*rand(.45,2.29),s*rand(.12,.52),big?rand(.76,1.):rand(0,.75));
 }
 debris.setAttribute('spawn',new T.InstancedBufferAttribute(new Float32Array(coords),4));
 debris.setAttribute('dims',new T.InstancedBufferAttribute(new Float32Array(dims),4));
 debris.instanceCount=coords.length/4;
 const chunks=new T.Mesh(debris,new T.ShaderMaterial({uniforms:u,vertexShader:base+fragmentVertex,fragmentShader:base+fragmentPixel}));
 chunks.frustumCulled=false;
 const dust=new T.BufferGeometry(),p=new Float32Array(4800*3);
 for(let j=0;j<p.length;j++)p[j]=rand();
 dust.setAttribute('position',new T.BufferAttribute(p,3));
 const particles=new T.Points(dust,new T.ShaderMaterial({uniforms:u,vertexShader:base+moteVertex,fragmentShader:base+motePixel,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 particles.frustumCulled=false;scene.add(chunks,particles);return scene;
}

const gridVertex=fall+`
varying vec2 xz;
varying float draw;
void main(){
 vec3 p=vec3(position.x,-.24,position.y-365.);
 xz=p.xz;
 float a=smoothstep(19.,37.,phase)*(.77+.15*sin(length(xz)*.023));
 vec3 v=p-well;
 v.xz=rot(2.1*a*(1.-.36*clamp(length(v.xz)/400.,0.,1.)))*v.xz;
 v.xy=rot(.19*a)*v.xy;
 p=well+v*(1.-a);
 draw=smoothstep(12.,17.,t)*(1.-smoothstep(29.,35.,t));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const gridPixel=`
varying vec2 xz;
varying float draw;
void main(){
 vec2 p=xz*.03125;
 vec2 grid=abs(fract(p)-.5),roads=1.-smoothstep(vec2(.024),vec2(.071),grid);
 float a=max(roads.x,roads.y);
 float id=hash(floor(p));
 float stops=step(.91,hash(floor((xz+t*.42)*.36)));
 vec3 c=vec3(.007,.015,.023);
 vec2 fast=fract((xz+t*vec2(16.,-17.))*.11);
 float lane=dot(roads,step(vec2(.81),fast.yx));
 c+=mix(vec3(1.,.26,.081),vec3(.014,.41,1.),step(.5,id))*(lane*.14+a*.065);
 c+=vec3(.044,.066,.11)*stops;
 gl_FragColor=vec4(c*draw,1.);
}`;
export function streets(scene,u){
 const m=new T.Mesh(new T.PlaneGeometry(1330,996,97,97),new T.ShaderMaterial({
  vertexShader:base+gridVertex,fragmentShader:base+gridPixel,uniforms:u,side:T.DoubleSide}));
 m.frustumCulled=false;m.renderOrder=7;scene.add(m);
 return t=>{m.visible=t>12.&&t<35.};
}
