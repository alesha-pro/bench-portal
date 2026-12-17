import * as T from './vendor/three.module.js';
import {base,U,seed} from './timeline.js';
import {fall,neons} from './matter.js';
function seeds(n,rand){
 const a=new Float32Array(n*3);
 for(let i=0;i<a.length;i++)a[i]=rand();
 return new T.BufferAttribute(a,3);
}
function create(scene,data,vertexShader,fragmentShader,uniforms,blend=T.AdditiveBlending,mesh=T.Points){
 const mat=new T.ShaderMaterial({uniforms,vertexShader:base+vertexShader,fragmentShader:base+fragmentShader,depthWrite:false,transparent:true,blending:blend,side:T.DoubleSide});
 const item=new mesh(data,mat);
 item.frustumCulled=false;item.renderOrder=112;
 scene.add(item);return item;
}
const rainVertex=`
varying vec4 light;
varying float blur,sort;
void main(){
  float id=fract(position.x*942.67+position.z*11.24);
  bool up=id>.81;
  vec3 start=vec3((position.x-.5)*17.,position.y*16.,-67.+position.z*122.);
  float clock=(10.-t)*(10.-t)*.46-26.;
  start.y=mod(start.y+clock*(1.+.2*position.z),16.);
  start.x+=.038*start.y;
  if(up){
    float seed=fract(id*505.);
    start.x*=.42;
    start.z=position.z*67.-20.;
    start.y=mod(4.*position.y+t*(.72+seed*.64)+max(0.,t-8.)*.6,4.);
    if(position.z>.93){
      start.z=41.+4.7*position.y;
      start.x=(position.x-.59)*4.;
      start.y=mod(pow(max(0.,t+position.y*1.47),1.55)*.23,3.);
    }
  }
  vec4 eye=viewMatrix*vec4(start,1.);
  gl_Position=projectionMatrix*eye;
  float z=max(.1,-eye.z),sz=(up?.033:.92)/pix.y/z;
  sort=float(up);blur=smoothstep(1.5,4.2,z);
  gl_PointSize=up?clamp(sz*mix(.18,.81,fract(id*628.)),1.26,20.):clamp(sz*.23,2.,36.);
  light.rgb=mix(vec3(1.,.135,.29),vec3(.21,.83,1.),smoothstep(-4.,2.,start.x));
  light.rgb=mix(light.rgb,vec3(.75,.9,1.),id*.49);
  light.a=(1.-smoothstep(15.,38.,z))*(1.-smoothstep(12.,17.,t))*smoothstep(.23,1.,z);
  light.a*=up?.47:.24*abs(10.-t)*.1;
}`;
const rainFragment=`
varying vec4 light;
varying float blur,sort;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=length(p);
 if(r>1.)discard;
 float a=0.;
 if(sort>.5){
    a=.095+.28*exp(-abs(r-.67)*11.)+1.56*exp(-length(p+vec2(.26,.35))*5.1);
 }else{
    a=(1.-abs(p.y))*exp(-abs(p.x+.044*p.y)*13.);
 }
 gl_FragColor=vec4(light.rgb,a*light.a*mix(.45,1.,blur));
}`;
const steamVertex=`
attribute vec4 vent;
varying vec2 st;
varying float id;
void main(){
 id=vent.w;
 vec3 p=vent.xyz;
 p.x+=sin(1.3*t+vent.w)*.43;
 st=uv;
 float layer=fract(vent.w*6.734);
 vec4 eye=viewMatrix*vec4(p,1.);
 eye.xy+=position.xy*vec2(2.48+layer*2.,4.5+layer*2.4);
 gl_Position=projectionMatrix*eye;
}`;
const steamFragment=`
varying vec2 st;
varying float id;
void main(){
 vec2 p=st-.5;
 p.x+=.14*sin(5.*p.y+.8*t+id*5.);
 vec2 sampleP=p*vec2(4.,5.)+vec2(id*5.,-.74*t);
 float n=fb(sampleP+2.8*noise4(sampleP+vec2(0.,-.15*t)).xz);
 float r=length(p*vec2(1.43,1.));
 float a=(1.-smoothstep(.06,.54,r))*smoothstep(.29,.80,n);
 vec3 col=mix(vec3(.58,.25,.48),vec3(.25,.64,.77),step(.42,id));
 gl_FragColor=vec4(col,a*.205);
}`;

const orbitStart=`
uniform sampler2D cores;
uniform float coreCount;
vec4 sampleTower(float n,float y){return texture(cores,vec2((mod(n,coreCount)+.5)/coreCount,y));}
vec3 feed(vec3 start,vec4 home,float a,float id){
 vec3 p=turn(start,a,home);
 vec3 d=vec3((id-.5)*14.,cos(id*91.)*6.,sin(id*315.)*12.);
 p+=d*sin(PI*a);
 p.y+=4.*sin(home.w*TAU+id*8.+4.*a)*sin(PI*a);
 return p;
}
`;
const swarmVertex=fall+orbitStart+`
varying vec4 colour;
uniform float energy;
void main(){
  float n=mod(float(gl_VertexID),coreCount);
  vec4 tower=sampleTower(n,.1667);
  vec4 size=sampleTower(n,.5);
  vec3 x=position;
  float id=fract(x.y*173.1+x.z*7.37);
  vec3 origin=vec3(tower.x+(x.x-.5)*size.x,tower.z*(.18+x.y*.82),tower.y+(x.z-.5)*size.y);
  if(id>.5)origin.x=tower.x+size.x*sign(x.x-.5)*.5;
  else origin.z=tower.y+size.y*.5;
  float a=progress(origin,tower,phase+1.8+id*3.4);
  if(a<.003||a>.998){
    gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;colour=vec4(0.);return;
  }
  vec3 p=feed(origin,tower,a,id);
  vec4 eye=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  float dist=max(1.,-eye.z);
  vec3 neon=sampleTower(n,.83333).rgb;
  neon=mix(neon,vec3(1.,.53,.17),smoothstep(.44,1.,a)*.69);
  gl_PointSize=clamp((.066+id*id*.16)/(pix.y*dist),.85,4.5);
  float m=smoothstep(.005,.11,a)*(1.-smoothstep(.54,.96,a));
  m*=1.-smoothstep(18.,400.,dist);
  m*=.19+.81*pow(id,7.);
  colour=vec4(neon*(.64+1.54*id)*energy,m*.39*smoothstep(13.,23.,phase));
}`;
const swarmFragment=`
varying vec4 colour;
void main(){
 float a=1.-length(gl_PointCoord*2.-1.);
 gl_FragColor=vec4(colour.rgb,colour.w*max(.0,a));
}`;

const ribbonVertex=fall+orbitStart+`
attribute vec4 start;
varying vec4 colour;
void main(){
 vec4 tower=sampleTower(start.x,.1667),size=sampleTower(start.x,.5);
 vec3 origin=vec3(tower.x+(start.z-.5)*size.x,tower.z*(.42+start.y*.61),tower.y+(start.w-.5)*size.y);
 float t0=progress(origin,tower,phase+1.5+start.z*3.3);
 float f=position.x;
 float life=smoothstep(.05,.43,t0)*(1.-smoothstep(.73,1.,t0));
 float a=mix(max(.0,t0-.37),t0,f);
 vec3 p=feed(origin,tower,a,start.w);
 vec4 eye=viewMatrix*vec4(p,1.);
 vec3 d=mat3(viewMatrix)*(feed(origin,tower,a+.004,start.w)-p);
 vec2 normal=normalize(vec2(d.y,-d.x)+vec2(.000001));
 eye.xy+=normal*position.y*(.032+.118*start.z)*sin(PI*f);
 gl_Position=projectionMatrix*eye;
 vec3 col=sampleTower(start.x,.83333).rgb;
 colour=vec4(mix(col,vec3(1.,.41,.071),a*.42)*1.42,life*pow(max(.0,sin(PI*f)),.62)*.29);
}`;
const ribbonFragment=`varying vec4 colour;void main(){gl_FragColor=colour;}`;
export function motion(scene,u,towers){
 const rand=seed(199);
 const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',seeds(17600,rand));
 const rain=create(scene,rainGeo,rainVertex,rainFragment,u);
 const steamGeo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),vents=[];
 for(let i=0;i<17;i++){
   let side=i%2===0?1:-1;
   vents.push(side*rand(2.41,4.4),rand(.67,1.56),35-i*4.+rand(-1,1),side>0?rand(.48,1.):rand(.01,.40));
 }
 steamGeo.setAttribute('vent',new T.InstancedBufferAttribute(new Float32Array(vents),4));steamGeo.instanceCount=vents.length/4;
 const steam=create(scene,steamGeo,steamVertex,steamFragment,u,T.AdditiveBlending,T.Mesh);
 const count=towers.length;
 let data=new Float32Array(count*12);
 towers.forEach(([x,z,h,s,w,d,c],i)=>{
    data.set([x,z,h,s],i*4);data.set([w,d,0,0],(count+i)*4);data.set([...neons[c],0],(count*2+i)*4);
 });
 const info=new T.DataTexture(data,count,3,T.RGBAFormat,T.FloatType);info.needsUpdate=true;
 const fogUniforms={...u,...U({cores:info,coreCount:count,energy:1})};
 const swarmGeo=new T.BufferGeometry();
 const MAX=1048576;
 swarmGeo.setAttribute('position',seeds(MAX,rand));
 const swarm=create(scene,swarmGeo,swarmVertex,swarmFragment,fogUniforms);
 const thread=new T.InstancedBufferGeometry(),pairs=[],idx=[];
 for(let k=0;k<=24;k++){
   pairs.push(k/24,-1,0,k/24,1,0);const n=2*k;
   if(k)idx.push(n-2,n-1,n,n-1,n,n+1);
 }
 thread.setAttribute('position',new T.Float32BufferAttribute(pairs,3));thread.setIndex(idx);
 const num=1550;
 const ribbonData=new Float32Array(num*4);
 for(let i=0;i<num;i++)ribbonData.set([i%count,rand(),rand(),rand()],i*4);
 thread.instanceCount=num;thread.setAttribute('start',new T.InstancedBufferAttribute(ribbonData,4));
 const ribbon=create(scene,thread,ribbonVertex,ribbonFragment,fogUniforms,T.AdditiveBlending,T.Mesh);
 return t=>{
   rain.visible=t<16.9;steam.visible=t<15.75;
   swarm.visible=t>12.3&&t<40.1;ribbon.visible=t>14&&t<40;
   let full=u.budget.value>.7;
   swarmGeo.setDrawRange(0,full?MAX:MAX*.125);
   fogUniforms.energy.value=full?1:2.75;
 };
}
