import * as T from 'three';
import {V,hearth,ss} from './shapes.js';
import {cameraAt} from './camera.js';
import {SMAAPass} from './lib/postprocessing/SMAAPass.js';
import {fogPass} from './fog-pass.js';
const vs=`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position,1.);}`;
const base=`
varying vec2 uv0;
uniform sampler2D hdr;
uniform sampler2D depthTex;
uniform vec2 pix;
uniform vec2 planes;
uniform vec3 source;
uniform float nearAir,focus,fade,now;
float sat(float x){return clamp(x,0.,1.);}
float zed(float v){return planes.x*planes.y/(planes.y-v*(planes.y-planes.x));}
float depth(vec2 uv){return zed(texture2D(depthTex,uv).r);}
float luma(vec3 c){return dot(c,vec3(.271,.633,.096));}
float random(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const features=base+`
void main(){
 vec3 c=texture2D(hdr,uv0).rgb;
 if(any(isnan(c))||any(isinf(c)))c=vec3(0.);
 float hot=luma(c);
 c*=sat((hot-.602)/(hot+.149));
 float z=depth(uv0);
 float ao=0.;
 if(z<40.&&nearAir<.992){
  float extent=mix(.026,.095,smoothstep(.24,7.,z));
  vec2 delta=vec2(.00312,.00125);
  const mat2 a=mat2(-.73737,.67549,-.67549,-.73737);
  for(int i=0;i<5;i++){
   vec2 off=delta*vec2(.5625,1.);
   vec2 v=vec2(depth(uv0+off),depth(uv0-off));
   vec2 d=(vec2(z)-v)/z;
   vec2 w=clamp(d*682.-.236,0.,1.)*(1.-smoothstep(vec2(extent*.44),vec2(extent),abs(d)));
   ao+=(w.x+w.y)*clamp((d.x+d.y)*250.,0.,1.);
   delta=a*delta*1.613;
  }
 }
 gl_FragColor=vec4(c,clamp(1.-.073*ao*(1.-nearAir),.548,1.));
}`;
const blur=base+`
uniform sampler2D readTex;
uniform vec2 dir;
void main(){
 vec3 c=texture2D(readTex,uv0).rgb*.227027;
 c+=.316216*(texture2D(readTex,uv0+dir*1.384615).rgb+texture2D(readTex,uv0-dir*1.384615).rgb);
 c+=.07027*(texture2D(readTex,uv0+dir*3.230769).rgb+texture2D(readTex,uv0-dir*3.230769).rgb);
 gl_FragColor=vec4(c,1.);
}`;
const rays=base+`
uniform sampler2D low;
void main(){
 vec2 d=source.xy-uv0;
 vec2 p=uv0+d*.022*random(gl_FragCoord.xy);
 vec3 c=vec3(0.);
 float w=1.;
 for(int i=0;i<21;i++){
  c+=w*min(texture2D(low,p).rgb,vec3(1.8));
  w*=.947;p+=d*.0368;
 }
 float f=length(d*vec2(1.777,1.));
 gl_FragColor=vec4(c*.0183*source.z*(1.-smoothstep(.28,1.2,f)),1.);
}`;
const final=base+`
uniform mat4 timeWarp;
uniform sampler2D ao;
uniform sampler2D small;
uniform sampler2D bloom;
uniform sampler2D halo;
uniform sampler2D veil;
vec3 lens(vec2 uv,float d,float z){
 vec4 prev=timeWarp*vec4(uv*2.-1.,d*2.-1.,1.);
 vec2 move=clamp(.5*prev.xy/prev.w+.5-uv,vec2(-.023),vec2(.023));
 float defocus=clamp(abs(focus-z)/max(z,.0001)-.086,0.,2.);
 float radius=defocus*mix(.0023,.0048,nearAir)*mix(1.,.132,step(42.,z));
 vec2 px=vec2(.5625,1.);
 vec2 stepN=vec2(radius,0.);
 mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
 vec3 c=texture2D(hdr,uv).rgb;
 if(radius+length(move)>.0003){
  float wt=1.;
  for(int i=0;i<DOF_STEPS;i++){
   float t=(float(i)+.5)/float(DOF_STEPS);
   vec2 q=uv+px*stepN*sqrt(t)+(t-.5)*move;
   float z1=depth(q);
   float w=1.-.82*smoothstep(.013,.17,(z-z1)/z);
   if(z<focus)w=1.;
   c+=w*texture2D(hdr,q).rgb;
   wt+=w;stepN=turn*stepN;
  }
  c/=wt;
 }
 return c;
}
vec3 aces(vec3 linear){
 // ACES-fit working-space shoulder with a restrained toe.
 vec3 x=max(vec3(0.),linear);
 vec3 y=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 return sat(1.)*clamp(y,0.,1.);
}
void main(){
 vec2 uv=uv0,q=uv-.5;
 float d=texture2D(depthTex,uv).r;
 vec3 c=lens(uv,d,zed(d));
 vec4 mist=texture2D(veil,uv);
 c=c*(1.-mist.a)+mist.rgb;
 float r2=dot(q,q)*2.;
 vec2 split=q*r2*.00204;
 c.r=mix(c.r,texture2D(hdr,uv+split).r,.24);
 c.b=mix(c.b,texture2D(hdr,uv-split).b,.24);
 vec4 bright=texture2D(ao,uv);
 c*=bright.a;
 vec3 b=texture2D(bloom,uv).rgb;
 c+=.137*texture2D(small,uv).rgb+.239*b+texture2D(halo,uv).rgb*mix(.54,1.,nearAir);
 if(source.z>0.){
  vec2 axis=(q+.5-source.xy)*vec2(1.7777,1.);
  float streak=exp(-abs(axis.y)*279.-abs(axis.x)*5.2)+.28*exp(-abs(axis.y)*57.-abs(axis.x)*5.);
  c+=source.z*vec3(.461,.156,.044)*streak;
  c+=source.z*vec3(.078,.083,.192)*exp(-dot(axis,axis)*4.2)*.29;
 }
 c*=mix(.859,.813,nearAir)*(1.-.452*r2*r2-.181*r2);
 float linearLum=luma(c);
 c+=vec3(.00121,.00153,.00375)*max(0.,1.-linearLum*5.4);
 c=aces(c);
 c=mix(vec3(luma(c)),c,.958);
 c=mix(c*12.92,1.055*pow(max(vec3(.0),c),vec3(.4166667))-.055,step(vec3(.0031308),c));
 float n=random(gl_FragCoord.xy+vec2(55.371,31.71)*floor(now*30.));
 float g=random(gl_FragCoord.yx+vec2(-41.13,334.18)*floor(now*30.));
 c+=(n+g-1.)*(.014+.017*luma(c));
 gl_FragColor=vec4(clamp(c,0.,1.)*fade,1.);
}`;
const pair=(size=1)=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
export async function postprocess(renderer,scene,camera,quality,shader){
 const hdr=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)}),aa=pair();
 const ao=pair(),m0=pair(),m1=pair(),m2=pair(),m3=pair(),halo=pair(),veil=pair();
 const antialias=quality==='low'?null:new SMAAPass();
 if(antialias)await Promise.all([antialias._areaTexture.image.decode(),antialias._searchTexture.image.decode()]);
 const previous=camera.clone(),warp=new T.Matrix4(),vp=new T.Matrix4(),point=V();
 const sun=shader.u.sun.value;
 const common={pix:{value:new T.Vector2()},planes:{value:new T.Vector2()},timeWarp:{value:warp},source:{value:point},now:shader.u.now,
   nearAir:shader.u.air,focus:{value:1},fade:{value:1},hdr:{value:hdr.texture},depthTex:{value:hdr.depthTexture},
   ao:{value:ao.texture},small:{value:m1.texture},bloom:{value:m3.texture},halo:{value:halo.texture},low:{value:ao.texture},
   inverseVP:{value:vp},sensor:{value:camera.position},solarDirection:shader.u.sun,vapor:shader.u.vapor,veil:{value:veil.texture},
   readTex:{value:null},dir:{value:new T.Vector2()}};
 const pass=fragmentShader=>new T.ShaderMaterial({uniforms:common,vertexShader:vs,fragmentShader,depthTest:false,depthWrite:false,defines:{DOF_STEPS:quality==='low'?5:quality==='ultra'?14:8,VOLUME_TAPS:quality==='low'?17:quality==='ultra'?38:27}});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),pass(features)),screen=new T.Camera();
 quad.frustumCulled=false;
 const extraction=quad.material,gauss=pass(blur),shafts=pass(rays),composite=pass(final),atmos=pass(base+fogPass);
 function run(mat,dest){quad.material=mat;renderer.setRenderTarget(dest);renderer.render(quad,screen)}
 function smooth(src,dst,x,y){common.readTex.value=src.texture;common.dir.value.set(x/src.width,y/src.height);run(gauss,dst)}
 return {async warm(){
   const dst=renderer.getRenderTarget();
   renderer.setRenderTarget(hdr);
   const done=renderer.compileAsync(scene,camera);
   renderer.setRenderTarget(dst);
   await done;
  },size(w,h){
   const k=quality==='ultra'?1.5:1;w=Math.round(w*k);h=Math.round(h*k);
   hdr.setSize(w,h);aa.setSize(w,h);antialias?.setSize(w,h);
   common.pix.value.set(1/w,1/h);
   ao.setSize(w>>1,h>>1);
   veil.setSize(Math.floor(w/3),Math.floor(h/3));
   for(const rt of [m0,m1,halo])rt.setSize(w>>2,h>>2);
   for(const rt of [m2,m3])rt.setSize(w>>4,h>>4);
  },draw(t,focus,fade){
   cameraAt(previous,Math.max(0,t-1/61));
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert();
   warp.multiplyMatrices(previous.projectionMatrix,previous.matrixWorldInverse).multiply(vp);
   const sky=shader.u.air.value;
   if(t<19.4)point.copy(camera.position).addScaledVector(sun,10).project(camera);
   else point.copy(hearth).project(camera);
   const gate=point.z<1&&point.z>-1?1:0;
   point.set(.5*point.x+.5,.5*point.y+.5,gate*(t<19.4?sky*ss(19.,16.,t):ss(20.2,24.9,t)*ss(44.,42.7,t)));
   common.planes.value.set(camera.near,camera.far);common.focus.value=focus;common.fade.value=fade;
   renderer.setRenderTarget(hdr);renderer.render(scene,camera);
   if(antialias)antialias.render(renderer,aa,hdr);
   common.hdr.value=antialias?aa.texture:hdr.texture;
   run(extraction,ao);
   smooth(ao,m0,1.31,0);smooth(m0,m1,0,.82);smooth(m1,m2,4.8,0);smooth(m2,m3,0,1.04);
   run(shafts,halo);run(atmos,veil);run(composite,null);
  }};
}
