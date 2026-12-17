import * as T from 'three';
import {V,ss,sin,cos,mix,seeds,clamp,dorsum,hearth,TAU} from './shapes.js';
import {timeGL} from './light.js';
const pollenV=timeGL+`
attribute vec3 data;
varying vec4 col;
varying float blur;
uniform float pxHeight;
uniform float focusAt;
void main(){
 float key=data.x,g=data.y;
 bool dust=data.z>.5;
 vec3 p=position;
 if(dust){
  float a=.013*now*(.32+g);
  p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
  p.y+=.02*sin(now*.583+31.*key);
 }else{
  p.x-=now*.009;p.y+=now*.018+.027*sin(1.17*now+23.*key);p.z+=.013*sin(1.42*now+17.*g)+.048*pulse();
 }
 vec4 viewP=viewMatrix*vec4(p,1.);
 float z=-viewP.z;
 float lens=clamp(abs(focusAt-z)/max(z,.01),0.,3.);
 gl_Position=projectionMatrix*viewP;
 float planar=dust?.0016:.00062;
 float size=planar*pxHeight/max(.001,z);
 size=clamp(.52+size*(.61+1.1*key),.771,8.);
 blur=lens*.88;
 float radius=size+(dust?.78:2.72)*blur*(.31+.69*key);
 gl_PointSize=min(26.,radius);
 float alpha=ss(.028,.082,z)*ss(2.23,.82,z);
 float glitter=.42+.58*sq(sin(73.*key+now*(.86+g)));
 if(dust){
  alpha=ss(18.7,24.,now)*ss(44.,39.,now)*(.042+.322*sq(key));
  col=vec4(mix(vec3(.387,.644,1.282),vec3(1.497,.613,.153),step(.37,g)),alpha*glitter);
 }else{
  vec3 h=normalize(p-cameraPosition);
  vec3 warm=mix(vec3(.91,.517,.161),vec3(4.23,2.19,.634),pow(max(0.,dot(h,sun)),7.));
  col=vec4(warm,alpha*glitter*ss(19.,14.,now)*(.083+.54*sq(g)));
 }
 col.a*=min(1.,2.*size/radius);
}`;
const pollenF=`
varying vec4 col;
varying float blur;
void main(){
 float r=length(gl_PointCoord*2.-1.);
 float b=mix(exp(-r*r*3.28),(.29+.48*smoothstep(.4,.91,r))*(1.-smoothstep(.73,1.,r)),clamp(blur*.78,0.,1.));
 gl_FragColor=vec4(col.rgb,b*col.a);
}`;
const birdV=timeGL+`
attribute vec4 flight;
attribute vec3 base;
varying vec4 color;
void main(){
 float phase=flight.x,t0=flight.y,life=flight.z;
 float dt=now-t0,k=dt/life;
 float side=sign(flight.w);
 float s=abs(flight.w);
 vec3 p=base+vec3(dt*.102,side*dt*.124,.018*sin(1.54*dt+phase)+dt*.0032);
 p.z+=.046*pulse();
 float a=sin(dt*(7.9+2.3*s)+phase)*.78+.07;
 float wave=sin(dt*(8.7+2.3*s)+phase-1.08)*.47;
 float w=abs(position.x);
 vec3 local=vec3(.71*position.x+position.y*.46,.394*position.x-position.y*.87,position.z+w*a+w*w*wave);
 p+=vec3(local.x,local.y*side,local.z)*.029*s;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 float alpha=ss(-.017,.146,k)*ss(1.,.71,k);
 float dist=distance(p,cameraPosition);
 color=vec4(mix(vec3(.005,.003,.012),vec3(.216,.118,.091),ss(.45,1.61,dist)),.94*alpha);
}`;
const birdF=`varying vec4 color;void main(){gl_FragColor=color;}`;
const coronaV=timeGL+`varying vec2 uv0;
void main(){
 uv0=uv*2.-1.;vec4 p=viewMatrix*vec4(hearth,1.);p.xy+=position.xy*3.64;
 gl_Position=projectionMatrix*p;
}`;
const coronaF=timeGL+`varying vec2 uv0;uniform sampler2D vapor;
void main(){
 float r=length(uv0)*4.213;
 float angle=atan(uv0.y,uv0.x);
 vec2 wheel=vec2(cos(angle),sin(angle))*.381;
 float n1=texture2D(vapor,wheel+vec2(.012*now,r*.13)).g;
 float n2=texture2D(vapor,wheel*3.31+vec2(-.017*now,r*.088)).r;
 float n3=texture2D(vapor,wheel*7.92+vec2(.024*now,r*.097)).b;
 float glow=exp(-abs(r-.992)*4.1)*(.36+n1+.469*n2);
 float strands=ss(.493,.838,n1*.64+n2*.23+n3*.23);
 float flame=exp(-abs(r-1.)*7.2)*(1.+4.34*strands+1.47*n3);
 float halo=ss(4.,1.01,r)*.31/(.47+r*r);
 float alpha=flame*.638+glow*.449+halo*(1.+strands*1.09);
 vec3 amber=mix(vec3(1.,.463,.093),vec3(1.,.292,.062),ss(1.03,1.67,r));
 gl_FragColor=vec4(amber,alpha*ss(16.,23.,now)*ss(44.,43.,now));
}`;
const cirrusV=timeGL+`
attribute vec4 anchor;
attribute vec4 spec;
varying vec3 U;
varying vec2 Q;
void main(){
 vec3 w=anchor.xyz;
 w=breathing(w);
 w.x+=.015*(now-29.)+.026*sin(spec.x+now*.248);
 w.y+=.013*cos(spec.x*2.+now*.39);
 vec4 p=viewMatrix*vec4(w,1.);
 float a=spec.y+.034*sin(now*.361+spec.x);
 vec2 q=position.xy*vec2(anchor.w,anchor.w*spec.z);
 p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
 Q=uv*2.-1.;U=vec3(uv,spec.x);
 U.z=spec.x;
 gl_Position=projectionMatrix*p;
}`;
const cirrusF=timeGL+`
varying vec3 U;varying vec2 Q;uniform sampler2D vapor;
void main(){
 vec2 q=U.xy*vec2(.502,.19)+U.z;
 float f=texture2D(vapor,q+vec2(now*.00086,.011)).g;
 float middle=texture2D(vapor,q*3.18-vec2(now*.0026,f*.071)).r;
 float detail=texture2D(vapor,q*9.13+U.z).b;
 float k=f*.57+.327*middle+.155*detail;
 float feather=ss(1.,.28,dot(Q,Q));
 float puff=ss(.452,.736,k+.053-abs(Q.y)*.11);
 float a=ss(17.8,22.,now)*ss(44.,39.2,now);
 vec3 c=mix(vec3(.482,.628,.934),vec3(1.96,1.216,.642),ss(.381,.744,middle)*ss(-.91,.49,Q.y));
 gl_FragColor=vec4(c,a*feather*puff*.144);
}`;
export function atmosphereFX(scene,shader,quality){
 const rng=seeds(110317),height={value:720},focusAt={value:.5};
 const uniforms={...shader.u,pxHeight:height,focusAt};
 function make(g,vertexShader,fragmentShader,additive=false,points=false){
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,blending:additive?T.AdditiveBlending:T.NormalBlending});
  const obj=points?new T.Points(g,mat):new T.Mesh(g,mat);
  obj.frustumCulled=false;obj.renderOrder=additive?18:15;scene.add(obj);return obj;
 }
 const g=new T.BufferGeometry(),p=[],d=[];
 for(let i=0;i<5140;i++){
  if(i<3630)p.push(-2.51+rng()*4.33,.518+rng()*2.593,1.148+rng()*.884);
  else p.push(-6.8+13.61*rng(),-4.92+9.84*rng(),-2.54+rng()*6.98);
  d.push(rng(),rng(),i<3630?0:1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('data',new T.Float32BufferAttribute(d,3));
 const motes=make(g,pollenV,pollenF,true,true);
 const b=new T.InstancedBufferGeometry();
 const keys=[],xyz=[],vertices=[],index=[];
 for(const sign of [-1,1]){
  for(const [x,y,z,width] of [[0,0,0,.19],[.23,.01,.121,.147],[.515,.166,.126,.078],[.792,.309,.137,.022],[1.,.56,.202,.001]]){
   const n=vertices.length/3;
   vertices.push(x*sign,y-width,z,x*sign,y+width,z);
   if(x>0)index.push(n-2,n-1,n,n-1,n,n+1)
  }
 }
 vertices.push(0,-.384,.007,-.108,.306,0,.111,.306,0);
 index.push(20,21,22);b.setIndex(index);b.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 for(const [birth,life,x,y,z,count,dir] of [[-1,6.6,-1.23,2.306,1.609,11,-1],[1.1,6.83,-.473,1.584,1.633,9,1],[6.21,7.37,.111,2.586,1.595,15,-1],[10.14,5.75,.84,1.526,1.575,7,1]]){
  for(let j=0;j<count;j++){
   const v=(j/count-.5);
   xyz.push(x+v*.348+rng()*.089,y+dir*(.62*v+.054*rng()),z-.052+.133*Math.abs(v)+.103*rng());
   keys.push(rng()*TAU,birth+.46*rng(),life,dir*(.51+.43*rng()))
  }
 }
 b.setAttribute('flight',new T.InstancedBufferAttribute(new Float32Array(keys),4));b.setAttribute('base',new T.InstancedBufferAttribute(new Float32Array(xyz),3));
 b.instanceCount=keys.length/4;
 const birds=make(b,birdV,birdF);
 const ca=make(new T.PlaneGeometry(1,1),coronaV,coronaF,true);
 const clouds=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),anchor=[],props=[];
 for(let i=0;i<57;i++){
  const u=.177+.628*rng(),a=-.364+1.64*rng();
  const v=dorsum(u,a);
  anchor.push(v.x,v.y+.013*rng(),v.z+.12+.307*rng(),.446+1.72*rng());
  props.push(rng()*11.4,.841-u*1.633,.116+.232*rng(),rng());
 }
 clouds.setAttribute('anchor',new T.InstancedBufferAttribute(new Float32Array(anchor),4));clouds.setAttribute('spec',new T.InstancedBufferAttribute(new Float32Array(props),4));
 clouds.instanceCount=anchor.length/4;
 const mist=make(clouds,cirrusV,cirrusF);
 return {update(t,h,f){
  height.value=h;focusAt.value=f;
  motes.visible=t<44.2;birds.visible=t<16.3;
  ca.visible=t>17.91&&t<44.;mist.visible=t>17.2&&t<44.;
 }}
}
