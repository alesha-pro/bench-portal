import * as T from 'three';
import {SMAAPass} from './vendor/postprocessing/SMAAPass.js';
import {common,shader} from './kit.js';
import {dolly,ease} from './motion.js';
const passV=`
varying vec2 tex;
void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const brightF=`
uniform sampler2D film;
varying vec2 tex;
void main(){
 vec3 c=textureLod(film,tex,2.).rgb;
 // A single out-of-range HDR fragment must not poison the bloom mip chain.
 if(any(isnan(c))||any(isinf(c)))c=vec3(0.);
 float peak=max(c.r,max(c.g,c.b));
 gl_FragColor=vec4(c*smoothstep(.51,1.3,peak),1.);
}`;
const develop=common+`
uniform sampler2D film,bloom,depths;
uniform vec2 size;
uniform float focal,fade,zNear,zFar;
uniform mat4 worldFromClip,oldClip;
varying vec2 tex;
float depth(float d){return zNear*zFar/(zFar*(1.-d)+d*zNear);}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
float occlude(float z){
 float u=0.;
 float s=(.036+z*.016);
 vec2 rad=min(.05,s/z)*vec2(.5625,1.);
 vec2 axis=vec2(.4,.08);
 for(int i=0;i<8;i++){
   float dz=z-depth(texture2D(depths,tex+axis*rad).r);
   u+=smoothstep(s*.074,s*.36,dz)*(1.-smoothstep(s*.49,s*2.7,dz));
   axis=mat2(-.814,.73,-.73,-.814)*axis;
 }
 return 1.-u*.078;
}
void main(){
 vec2 edge=tex-.5;
 float r2=dot(edge,edge);
 float dz=texture2D(depths,tex).r; float z=depth(dz);
 float coc=clamp(3.*abs(1.-focal/max(.15,z))*min(1.,2./focal),0.,6.);
 float blur=smoothstep(.55,3.6,coc);
 vec4 p=worldFromClip*vec4(tex*2.-1.,dz*2.-1.,1.);
 p/=p.w;
 vec3 visiblePoint=p.xyz;
 if(t<35.65 && abs(p.x)>1.53) p.z-=.198*(1.-eye)*(1.-.82*water*(1.-smoothstep(25.,28.,t)));
 vec4 q=oldClip*p;
 vec2 velocity=clamp(.5+.5*q.xy/q.w-tex,vec2(-.073),vec2(.073));
 vec3 c=texture2D(film,tex).rgb;
 if(any(isnan(c))||any(isinf(c)))c=vec3(.006,.012,.018);
 if(blur>0. || dot(velocity*size,velocity*size)>.95){
   vec3 a=c;vec2 dir=vec2(1.,0.);
   for(int i=0;i<7;i++){
     float k=float(i)/6.-.5;
     dir=mat2(-.736,.676,-.676,-.736)*dir;
     vec2 coord=tex+velocity*k+dir*coc*blur/size*.67;
     vec3 tap=textureLod(film,coord,blur*.96).rgb;
     a+=(any(isnan(tap))||any(isinf(tap)))?c:tap;
   }
   c=a*.125;
 }
 if(z<32.)c*=occlude(z);
 float gate=smoothstep(26.5,31.,t)*(1.-smoothstep(34.75,35.8,t));
 if(gate>0.){
    vec2 sun=vec2(.5,.48+.112*sin((t-30.)*.67));
    vec2 radius=(tex-sun)*vec2(1.778,1.);
    float r=length(radius);
    float shaft=.49+.51*n2(vec2((radius.x+.297)/(abs(radius.y)+.81),.06*t));
    float haze=(1.-exp(-.044*z))*exp(-5.*r);
    float disc=exp(-6.*r);
    float vig=exp(-sq((t-33.27)*.62));
    c+=(vec3(.18,.42,.578)*haze*shaft+vec3(.78,.91,1.21)*disc*vig*(1.-exp(-.12*z)))*gate;
 }
 if(t>35.62){
   float depthFog=smoothstep(35.62,37.82,t)*(1.-smoothstep(1104.,1736.,z));
   float heightFog=1.-exp(-smoothstep(6.,115.,-visiblePoint.y)*.014*z);
   c=mix(c,vec3(.078,.166,.281),heightFog*depthFog*.74*(1.-smoothstep(164.,228.,-visiblePoint.y)));
 }
 vec3 bloom1=textureLod(bloom,tex,1.).rgb;
 vec3 bloom2=textureLod(bloom,tex,3.1).rgb;
 vec3 bloom3=textureLod(bloom,tex,4.5).rgb;
 c+=bloom1*.113+bloom2*.152+bloom3*.096;
 vec3 flare=vec3(0.);
 for(int i=-5;i<=5;i++)flare+=textureLod(bloom,tex+vec2(float(i)*.019,0.),1.84).rgb;
 c+=vec3(.0015,.0023,.0039)*flare;
 vec2 ca=edge*r2*.0031;
 c.r+=.35*(texture2D(film,tex+ca).r-texture2D(film,tex).r);
 c.b+=.35*(texture2D(film,tex-ca).b-texture2D(film,tex).b);
 c=max(vec3(0.),c);
 c=mix(vec3(dot(c,vec3(.24,.69,.07))),c,1.096);
 c*=.867-.954*r2;
 c=aces(c);
 c=1.055*pow(max(c,vec3(.002)),vec3(1./2.4))-.055;
 c+=vec3(.001,.008,.014)*(1.-c);
 float grain=hash12(gl_FragCoord.xy+vec2(floor(t*31.7),floor(t*29.1)))-.5;
 c+=grain*.023;
 gl_FragColor=vec4(max(c,vec3(0.))*fade,1.);
}`;
export function makeFinish(U,renderer,main,cam,quality){
  const hdr=new T.WebGLRenderTarget(32,18,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,depthTexture:new T.DepthTexture(32,18,T.UnsignedIntType)});
  const glow=new T.WebGLRenderTarget(8,5,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:false});
  const aa=new T.WebGLRenderTarget(32,18,{depthBuffer:false});
  const smaa=new SMAAPass();smaa.renderToScreen=true;
  U.film={value:hdr.texture};U.depths={value:hdr.depthTexture};U.bloom={value:glow.texture};
  U.focal={value:2};U.fade={value:1};U.zNear={value:0};U.zFar={value:0};
  U.worldFromClip={value:new T.Matrix4()};U.oldClip={value:new T.Matrix4()};
  U.size={value:new T.Vector2(32,18)};
  const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const precalc=shader(U,passV,brightF,{depthTest:false,depthWrite:false});
  const final=shader(U,passV,develop,{depthTest:false,depthWrite:false});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),final);screen.add(quad);
  const oldCam=cam.clone();
  let antialias=true;
  function resize(w,h,useAA){
    U.size.value.set(w,h);hdr.setSize(w,h);glow.setSize(Math.ceil(w/4),Math.ceil(h/4));
    antialias=useAA;
    if(antialias){aa.setSize(w,h);smaa.setSize(w,h);}
  }
  function draw(t,focus){
    U.focal.value=focus;U.fade.value=1.-ease(49.54,51.93,t);
    U.zNear.value=cam.near;U.zFar.value=cam.far;
    dolly(oldCam,Math.max(0,t-1/60));
    U.oldClip.value.multiplyMatrices(oldCam.projectionMatrix,oldCam.matrixWorldInverse);
    U.worldFromClip.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
    renderer.setRenderTarget(hdr);renderer.render(main,cam);
    quad.material=precalc;renderer.setRenderTarget(glow);renderer.render(screen,ortho);
    quad.material=final;renderer.setRenderTarget(antialias?aa:null);renderer.render(screen,ortho);
    if(antialias)smaa.render(renderer,null,aa);
    renderer.setRenderTarget(null);
  }
  return {resize,draw,ready:Promise.all([smaa._areaTexture.image.decode(),smaa._searchTexture.image.decode()])};
}
