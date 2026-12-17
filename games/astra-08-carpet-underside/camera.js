import * as T from 'three';
import {SMAAPass} from './lib/postprocessing/SMAAPass.js';
import {FullScreenQuad} from './lib/postprocessing/Pass.js';
import {pose,v,rng,clamp,smooth} from './core.js';

const screen=`varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const gather=`
varying vec2 st;
uniform sampler2D viewTex;
uniform vec2 viewport;
void main(){
 vec3 col=vec3(0.);
 for(int k=0;k<4;k++){
  vec2 u=(vec2(k%2,k/2)-.5)*2./viewport;
  vec3 a=texture2D(viewTex,st+u).rgb;
  float bright=max(a.r,max(a.g,a.b));
  col+=a*smoothstep(.95,2.68,bright)*.25;
 }
 gl_FragColor=vec4(min(col,vec3(12.)),1.);
}`;
const blur=`
varying vec2 st;
uniform sampler2D softTex;
uniform vec2 axis;
void main(){
 vec3 glow=texture2D(softTex,st).rgb*.145;
 for(int i=0;i<6;i++){
   float k=float(i)+.84;
   glow+=.144*exp(-.076*k*k)*(texture2D(softTex,st+axis*k).rgb+texture2D(softTex,st-axis*k).rgb);
 }
 gl_FragColor=vec4(glow,1.);
}`;
const develop=`
varying vec2 st;
uniform vec3 eye;
uniform float opening, nearClip,farClip,focus,aperture,clockTime,flight,iris,dusk;
uniform sampler2D raw, depths, glow, fogMap, inverted, constellation;
uniform vec2 viewport;
uniform mat4 inverseCamera, lastCamera;
const vec2 aspect=vec2(1.77777778,1.);
const float tau=6.283185;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float linearDepth(float d){return nearClip*farClip/(farClip+(nearClip-farClip)*d);}
float gate(float x,float a,float b,float soft){
 return smoothstep(a-soft,a+soft,x)*(1.-smoothstep(b-soft,b+soft,x));
}
float beam(vec3 p){
 vec2 wp=p.yz+vec2(.235,.464)*(p.x+3.12);
 float x=wp.y+.06*wp.x-.36;
 float c=gate(x,.0,1.21,.096)+gate(x,1.31,2.37,.096);
 return c*gate(wp.x,-1.05,.96,.13)*(1.-.67*gate(wp.x,.376,.475,.065))*(.79+.20*sin(wp.y*13.5+sin(wp.x*2.4)));
}
vec3 atmosphere(vec3 c,vec3 point,float z,float g){
 vec3 rd=normalize(point-eye);
 float micro=1.-smoothstep(2.7,4.3,clockTime);
 float room=1.-flight;
 vec3 fog=vec3(.62,.315,.128);
 if(room>.001){
   float f=0.;
   for(int i=0;i<8;i++){
     vec3 p=mix(eye,point,(float(i)+.44+.12*g)*.125);
     f+=beam(p)*exp(-max(.0,p.y+.34)*.58);
   }
   float mist=(1.-exp(-.012*z))*(.12+.123*f);
   c=mix(c,fog,mist*room);
   c+=room*vec3(.24,.113,.036)*smoothstep(.08,1.4,z)*exp(-length(st-vec2(-.05,.74))*4.);
   float beams=0.;
   for(int i=0;i<4;i++){
    vec3 path=mix(eye,point,(float(i)+.438+.124*g)*.25);
    vec2 shade=path.yz+vec2(.235,.464)*(path.x+3.12);
    float comb=.67+.31*sin(33.*shade.y)+.13*sin(52.*shade.y+27.*shade.x);
    beams+=pow(gate(shade.x+.25*shade.y,.44,.79,.18)*comb,2.)*exp(-.56*(path.x+3.1));
   }
   c+=vec3(1.42,.612,.15)*beams*.127*room*smoothstep(2.3,4.3,z);
 }
 if(micro>.0){
  float lens=smoothstep(.043,.185,z);
  c=mix(c,vec3(1.15,.37,.112),micro*.36*lens);
 }
 if(flight>.0&&iris<1.){
  vec3 sun=normalize(vec3(-1.,.162,.298));
  float ang=length(rd-sun);
  float haze=exp(-max(-.04,point.z-.05)*6.);
  float cloud=texture2D(fogMap,rd.yz*vec2(.4,1.1)+.047).r;
  cloud+=.5*texture2D(fogMap,rd.yz*vec2(1.6,5.5)+.047).r;
  float f=1.-smoothstep(.048,.656,rd.z);
  vec3 sky=mix(vec3(.071,.093,.174),vec3(.94,.276,.072),f);
  sky+=f*vec3(.22,.124,.077)*smoothstep(.37,1.16,cloud);
  vec3 sunset=vec3(1.46,.58,.153);
  float halo=exp(-ang*11.5)*2.77+.179*exp(-ang*2.47);
  float streak=exp(-abs(rd.z-sun.z)*143.)*exp(-5.*ang);
  float disk=(1.-smoothstep(.035,.0385,ang))*19.;
  vec2 mirrorUV=vec2(.5-.71*rd.y,.998-1.154*rd.z);
  vec3 memory=texture2D(inverted,mirrorUV).rgb;
  float ghost=smoothstep(.298,.65,rd.z)*smoothstep(.014,.124,mirrorUV.y)*dusk;
  ghost*=smoothstep(0.,.132,min(mirrorUV.x,1.-mirrorUV.x));
  sky=mix(sky,sky*.51+memory*vec3(.38,.32,.43),.48*ghost);
  vec2 glintUV=(eye.yz+rd.yz*max(0.,(-1.93-eye.x)/min(-.07,rd.x))-vec2(-1.14,1.384))/vec2(1.46,.946)+.5;
  vec4 lamp=texture2D(constellation,clamp(glintUV,.001,.999));
  sky+=lamp.a*lamp.rgb*1.9*dusk;
  vec3 air=sky+sunset*halo;
  float heightfog=1.-exp(-(.11+.19*haze)*max(.0,z-.073));
  float skyMask=smoothstep(1.31,1.98,z)*smoothstep(-.184,.06,rd.z);
  skyMask=max(skyMask,smoothstep(1.35,2.13,z)*smoothstep(.44,.89,point.z));
  skyMask=max(skyMask,step(8.,z));
  float optical=mix(heightfog,1.,skyMask)*flight*(1.-iris);
  vec3 farSky=mix(vec3(.19,.14,.174)+halo*.38*sunset,air,skyMask);
  farSky+=sunset*skyMask*(disk+streak*.59);
  c=mix(c,farSky,optical);
  c+=dusk*sunset*exp(-ang*5.)*smoothstep(.08,.41,z)*.071;
 }
 return c;
}
void main(){
 float t=clockTime;
 vec2 p=st-.5,u=p*aspect;
 float r=length(u);
 float grain=hash(gl_FragCoord.xy);
 float pull=smoothstep(47.2,52.15,t);
 float theta=(.026*iris+.107*pull)*exp(-4.15*r)*sin(t*2.-r*13.);
 vec2 uv=.5+mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*u/aspect;
 uv+=p*(.027*pull+.004*iris)*sin(43.*r-t*6.8)*(1.-smoothstep(.22,.82,r));
 float dep=texture2D(depths,uv).x;
 float z=linearDepth(dep);
 vec4 world=inverseCamera*vec4(uv*2.-1.,dep*2.-1.,1.);
 world/=world.w;
 vec4 last=lastCamera*world;
 vec2 velocity=clamp(uv-(last.xy/last.w*.5+.5),vec2(-.016),vec2(.016));
 velocity+=pull*(u+.51*vec2(-u.y,u.x))*.022*sat(focus/z);
 float wheel=6.283185*(.554+.376*grain);
 vec2 k=vec2(cos(wheel),sin(wheel));
 const mat2 golden=mat2(-.73737,-.67549,.67549,-.73737);
 vec3 center=texture2D(raw,uv).rgb;
 vec3 sum=center;
 float occ=0.,samples=1.;
 float coc=aperture*min(2.4,abs(1.-focus/z))*.009;
 float radius=clamp(.011*focus/z,.002,.029);
 for(int i=0;i<LENS;i++){
   float q=(float(i)+.64)/float(LENS);
   vec2 d=k*sqrt(q)/aspect;
   vec2 duv=uv+coc*d+velocity*(q-.5);
   vec3 b=texture2D(raw,duv).rgb;
   float w=.91+.09*min(2.6,max(b.r,max(b.g,b.b)));
   sum+=w*b;samples+=w;
   if(i<7){
    float zz=linearDepth(texture2D(depths,uv+d*radius).x);
    float dz=(z-zz)/max(.001,z);
    occ+=smoothstep(.006,.027,dz)*(1.-smoothstep(.031,.16,dz));
   }
   k=golden*k;
 }
 vec3 c=sum/samples;
 vec2 chroma=p*r*r*(.0023+.0036*pull);
 c.r+=.24*(texture2D(raw,uv+chroma).r-center.r);
 c.b+=.23*(texture2D(raw,uv-chroma).b-center.b);
 c*=1.-.084*occ;
 c=atmosphere(c,world.xyz,z,grain);
 vec3 bloom=texture2D(glow,uv).rgb;
 c+=bloom*(.205+.19*iris+.065*flight);
 vec3 anam=vec3(0.);
 for(int j=-3;j<=3;j++){anam+=texture2D(glow,uv+vec2(float(j)*.028,0.)).rgb;}
 c+=anam*vec3(.009,.007,.005);
 c*=1.054-.44*smoothstep(.145,1.04,r);
 c*=mix(.647,.896,flight)*(1.-.147*iris);
 c*=mix(vec3(.967,1.,1.091),vec3(.931,.93,1.12),iris);
 c=max(c,vec3(.0));
 c+=vec3(.0035,.0067,.0141)*exp(-5.3*c);
 gl_FragColor=vec4(c,1.);
}`;
const print=`
varying vec2 st;
uniform float clockTime;
uniform sampler2D positive;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){
 const float a=2.51,b=.03,c=2.43,d=.59,e=.14;
 return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.);
}
vec3 srgb(vec3 v){return mix(v*12.92,1.055*pow(max(v,.00001),vec3(.416667))-.055,step(vec3(.0031308),v));}
void main(){
 float t=clockTime;
 vec3 col=texture2D(positive,st).rgb;
 col=srgb(aces(col));
 col=col*1.057-.044;
 float g=hash(gl_FragCoord.xy+fract(t*4.237)*29.43);
 col+=(g-.5)*.016+(hash(gl_FragCoord.yx)-.5)*.00392;
 col*=1.-smoothstep(52.24,52.86,t);
 gl_FragColor=vec4(col,1.);
}`;

export function makeLens(renderer,cam,u,q){
 const quad=new FullScreenQuad(null),aa=q>0?new SMAAPass():null;
 const ready=aa?Promise.all([aa._areaTexture.image.decode(),aa._searchTexture.image.decode()]):Promise.resolve();
 const target=(depthBuffer=false)=>new T.WebGLRenderTarget(16,9,{type:T.HalfFloatType,depthBuffer});
 const base=target(true),clean=target(),out=target(),a=target(),b=target();
 base.depthTexture=new T.DepthTexture(16,9,T.UnsignedIntType);
 const n=64,noise=new Uint8Array(n*n),rand=rng(14);
 for(let i=0;i<n*n;i++)noise[i]=rand()*255;
 const tex=new T.DataTexture(noise,n,n,T.RedFormat);tex.minFilter=tex.magFilter=T.LinearFilter;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
 const prev=new T.PerspectiveCamera(45,16/9,.001,17);
 let back=null;
 const U={...u,viewTex:{value:base.texture},glow:{value:a.texture},softTex:{value:null},axis:{value:new T.Vector2()},
 raw:{value:base.texture},depths:{value:base.depthTexture},fogMap:{value:tex},positive:{value:aa?out.texture:clean.texture},
 eye:{value:cam.position},nearClip:{value:.001},farClip:{value:17},focus:{value:1},aperture:{value:1},inverseCamera:{value:new T.Matrix4()},lastCamera:{value:new T.Matrix4()}};
 const shader=(fragmentShader)=>new T.ShaderMaterial({uniforms:U,vertexShader:screen,fragmentShader,depthWrite:false,depthTest:false});
 const extract=shader(gather),spread=shader(blur),grade=shader('#define LENS '+[6,11,18][q]+'\n'+develop),finish=shader(print);
 const draw=(target,mat)=>{renderer.setRenderTarget(target);quad.material=mat;quad.render(renderer)};
 function resize(w,h,scale){
  const ss=q===2&&scale===1?1.42:1;
  w=Math.round(w*ss);h=Math.round(h*ss);
  [base,out,clean].forEach(t=>t.setSize(w,h));aa?.setSize(w,h);
  [a,b].forEach(t=>t.setSize(Math.floor(w/5),Math.floor(h/5)));
  if(back)back.dispose();
  back=new T.FramebufferTexture(w,h);back.type=T.HalfFloatType;back.magFilter=back.minFilter=T.LinearFilter;
  u.back.value=back;u.viewport.value.set(w,h);
 }
 function render(scene,glass,t,lens){
  renderer.setRenderTarget(base);renderer.render(scene,cam);
  if(t>47&&t<52.86){
    renderer.copyFramebufferToTexture(back);renderer.autoClear=false;renderer.render(glass,cam);renderer.autoClear=true;
  }
  draw(a,extract);U.axis.value.set(1.48/a.width,0);U.softTex.value=a.texture;draw(b,spread);
  U.axis.value.set(0,1.3/a.height);U.softTex.value=b.texture;draw(a,spread);
  U.nearClip.value=cam.near;U.farClip.value=cam.far;
  U.focus.value=lens.focus;U.aperture.value=lens.aperture;
  U.inverseCamera.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
  pose(prev,Math.max(0,t-1/100));
  U.lastCamera.value.multiplyMatrices(prev.projectionMatrix,prev.matrixWorldInverse);
  draw(clean,grade);
  if(aa)aa.render(renderer,out,clean);
  draw(null,finish);
 }
 return {resize,ready,render}
}
