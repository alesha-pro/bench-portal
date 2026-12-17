import * as T from 'three'
import {SMAAPass} from './lib/SMAAPass.js'
import {U,V,one,material,plane,pose} from './core.js'
const full=`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`
const blur=`
varying vec2 st;
uniform sampler2D image;
uniform vec2 stride;
uniform float cutoff;
vec3 bright(vec2 q){
  vec3 c=texture2D(image,q).rgb;
  return min(c,vec3(9.))*mix(1.,smoothstep(.29,1.42,max(c.r,max(c.g,c.b))),cutoff);
}
void main(){
  vec2 a=stride,b=vec2(a.x,-a.y);
  vec3 c=bright(st)*4.+bright(st+a)+bright(st-a)+bright(st+b)+bright(st-b);
  gl_FragColor=vec4(c*.125,1.);
}
`
const optics=`
uniform vec3 eye;
uniform mat4 camWorld,prevVP;
uniform vec2 bounds,slopes,starUV;
uniform sampler2D depth;
uniform float detail;
float viewZ(vec2 xy){
 float d=texture2D(depth,xy).r;
 return bounds.x*bounds.y/(bounds.y-d*(bounds.y-bounds.x));
}
vec3 eyeRay(vec2 uv){return mat3(camWorld)*vec3((uv*2.-1.)*slopes,-1.);}
`
const volume=optics+`
varying vec2 st;
float pattern(vec3 p){
 vec2 a=vec2(.891*p.x-.449*p.z,p.y);
 vec2 b=vec2(.398*p.x+.743*p.z,.4*p.y-.832*p.x);
 return .49*texture2D(nv,a+.041).b+.36*texture2D(nv,b*2.32+.523).b+.15*texture2D(nv,a*5.45).a;
}
float cone(vec3 center,vec3 dir,float sceneZ,float j){
 vec3 o=eye-center;
 vec3 origin=o+vec3(0.,3.5,0.);
 float closest=-dot(dir,origin);
 float disc=6.8*6.8-dot(origin,origin)+closest*closest;
 if(disc<0.)return 0.;
 float enter=max(0.,closest-sqrt(disc)),exit=min(sceneZ,closest+sqrt(disc));
 float dx=(exit-enter)/15.;
 if(dx<=0.)return 0.;
 float y=0.;
 for(int i=0;i<15;i++){
   vec3 q=o+dir*(enter+(float(i)+j)*dx);
   float radius=.37-.597*q.y;
   float rim=1.-smoothstep(.28,1.14,length(q.xz)/max(radius,.01));
   float swirl=texture2D(nv,q.xz*.059+vec2(time*.012,q.y*.041)).b;
   y+=rim*smoothstep(.03,.27,-q.y)*(.47+.68*swirl)*dx/(1.+q.y*q.y*.094);
 }
 return y;
}
void main(){
 vec3 rd=eyeRay(st);
 float sceneZ=viewZ(st)*length(rd);
 rd=normalize(rd);
 float jitter=texelFetch(nv,ivec2(gl_FragCoord.xy)%256,0).r;
 vec3 color=vec3(0.);float trans=1.;
 if(time<16.){
   float scatter=cone(vec3(.25,6.25,8.2),rd,sceneZ,jitter)*.174+
      cone(vec3(-7.5,6.,-18.),rd,sceneZ,jitter)*.088;
   color+=vec3(1.,.48,.151)*scatter;
 }
 if(time>15.1){
   vec3 origin=eye-vec3(0.,R,0.);
   float segment=min(sceneZ,14820.);
   float t0=0.;
   if(space>0.){
     float a=(W+430.-eye.x)/rd.x,b=(-W-430.-eye.x)/rd.x;
     t0=max(0.,min(a,b));segment=min(segment,max(a,b));
   }
   float total=max(0.,segment-t0);
   const int steps=17;
   float dx=total/float(steps);
   for(int i=0;i<steps;i++){
     float rayT=t0+(float(i)+.367+.266*jitter)*dx;
     vec3 p=origin+rd*rayT;
     float r=length(p.yz);
     float slab=1.-smoothstep(W-159.,W+276.,abs(p.x));
     float height=R-r;
     float tube=exp(-sq(r/831.));
     float weather=exp(-max(0.,height)*.00198)*smoothstep(-60.,120.,height);
     if(slab*(weather+tube)>.003){
       float t=pattern(p*.000167+vec3(time*.00057,0.,0.));
       float noise=smoothstep(.337,.81,t);
       float cirrus=texture2D(nv,p.xz*vec2(.00012,.000082)+vec2(time*.0005,.2)).a;
       float veil=weather*(.00091*noise*noise+.000047)*(.86-.22*space);
       veil+=weather*.00261*smoothstep(.41,.84,cirrus)*smoothstep(.31,.75,noise)*farUp;
       float cap=tube*(.00213*noise*noise+.00012);
       float density=(cap+veil)*slab*rise;
       vec3 fog=mix(vec3(.038,.07,.132),vec3(.097,.066,.054),noise);
       vec3 city=mix(fog,vec3(.145,.057,.018),space*.71);
       vec3 glow=vec3(.031,.057,.088)+vec3(.514,.132,.028)*exp(-r/346.);
       vec3 scattering=mix(city,glow,sat(tube*2.74));
       float a=1.-exp(-dx*density);
       color+=trans*a*scattering;
       trans*=1.-a;
     }
   }
 }
 gl_FragColor=vec4(color,1.-trans);
}
`
const grade=optics+`
varying vec2 st;
uniform sampler2D film,bright,wide,smoke;
vec3 aces(vec3 a){return clamp((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14),0.,1.);}
// Screen-space ambient occlusion from the linear depth of paired taps.
float ambient(vec2 uv,float z,float jitter){
 if(z>115.)return 1.;
 float s=clamp(1./z,.002,.081)*.54;
 vec2 r=vec2(cos(jitter),sin(jitter));
 float sum=0.;
 mat2 disc=mat2(-.7374,.67549,-.67549,-.7374);
 for(int i=0;i<9;i++){
   float frac=(float(i)+.7)/9.;
   vec2 a=r*vec2(.5625,1.)*s*frac;
   float h=z-viewZ(uv+a);
   sum+=smoothstep(.015,.17,h)*(1.-smoothstep(.27,1.34,h));
   r=disc*r;
 }
 return 1.-sum*(.099-.056*smoothstep(60.,117.,z));
}
vec3 cameraBlur(vec3 col,float z,vec3 world,float jitter){
 float coc=clamp(abs(1.-focusDist/z),.0,3.)*(.93-.61*rise);
 if(z>bounds.y*.988)coc=.0;
 vec4 last=prevVP*vec4(world,1.);
 vec2 velocity=clamp((st-last.xy/last.w*.5-.5)*resolution,vec2(-11.),vec2(11.));
 if(dot(velocity,velocity)+coc*coc<.49)return col;
 vec3 c=col+col;
 vec2 dr=vec2(cos(jitter),sin(jitter));
 mat2 disc=mat2(-.7374,.67549,-.67549,-.7374);
 for(int i=0;i<6;i++){
    float f=(float(i)+.5)/6.;
    vec2 lens=(velocity*(f-.5)+dr*coc)/resolution;
    c+=texture2D(film,st+lens).rgb;
    dr=disc*dr;
 }
 return c*.125;
}
void main(){
 vec2 q=st-.5;
 float z=viewZ(st);
 vec3 world=eye+eyeRay(st)*z;
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
 vec3 c=texture2D(film,st).rgb;
 if(detail>.5)c=cameraBlur(c,z,world,jitter);
 vec2 fringe=q*dot(q,q)*.0036;
 c.rb=mix(c.rb,vec2(texture2D(film,st+fringe).r,texture2D(film,st-fringe).b),.37);
 c*=ambient(st,z,jitter);
 vec3 soft=texture2D(bright,st).rgb;
 vec3 spread=texture2D(wide,st).rgb;
 vec2 off=vec2(1.66)/resolution;
 vec4 airLayer=texture2D(smoke,st)*.4;
 airLayer+=.15*(texture2D(smoke,st+off)+texture2D(smoke,st-off)+texture2D(smoke,st+vec2(off.x,-off.y))+texture2D(smoke,st+vec2(-off.x,off.y)));
 c=c*(1.-airLayer.a)+airLayer.rgb;
 c+=soft*.245+spread*.303;
 vec3 anamorph=vec3(0.);
 for(int i=1;i<5;i++){
   vec2 offset=vec2(.015*float(i),0.);
   anamorph+=(texture2D(bright,st+offset).rgb+texture2D(bright,st-offset).rgb)/float(i);
 }
 c+=anamorph*.011;
 if(space>0.&&starUV.x>.0&&starUV.x<1.&&starUV.y>.0&&starUV.y<1.){
   vec2 sun=(st-starUV)*vec2(1.778,1.);
   float mask=step(bounds.y*.98,viewZ(starUV));
   c+=vec3(.39,.043,.011)*exp(-abs(sun.x)*4.12)*(exp(-abs(sun.y)*344.)+.26*exp(-abs(sun.y)*112.))*mask;
 }
 float vig=1.-.94*dot(q,q);
 c=max(c-vec3(.0028,.0034,.0041),vec3(0.));
 c=mix(c,c*vec3(1.126,.99,.886),1.-space);
 c=aces(c*vig);
 c=mix(12.92*c,1.055*pow(c,vec3(.41666667))-.055,step(vec3(.0031308),c));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*30.)*17.2,vec2(.06711056,.00583715))))-.5;
 c+=grain*.014;
 c*=1.-smoothstep(51.,54.,time);
 gl_FragColor=vec4(c,1.);
}
`
function target(depth=false){
 const result=new T.WebGLRenderTarget(16,16,{depthBuffer:depth,type:T.HalfFloatType})
 if(depth)result.depthTexture=new T.DepthTexture(16,16,T.UnsignedIntType)
 return result
}
export class Lens{
  constructor(renderer){
    this.renderer=renderer;this.main=target(true);this.aa=target();this.smaa=new SMAAPass()
    this.screen=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
    this.targets=[target(),target(),target(),target()]
    this.mist=target();this.previous=new T.PerspectiveCamera(48,16/9,.1,14400)
    this.cameraData={
      eye:one(V()),bounds:one(new T.Vector2()),slopes:one(new T.Vector2()),camWorld:one(new T.Matrix4()),
      prevVP:one(new T.Matrix4()),depth:one(this.main.depthTexture),detail:one(1),starUV:one(new T.Vector2())
    }
    const a={depthWrite:false,depthTest:false}
    this.blur=material(full,blur,a,{image:one(null),stride:one(new T.Vector2()),cutoff:one(0)})
    this.volume=material(full,volume,a,this.cameraData)
    this.grade=material(full,grade,a,{film:one(null),bright:one(this.targets[1].texture),wide:one(this.targets[3].texture),smoke:one(this.mist.texture),...this.cameraData})
    this.quad=plane(this.screen,this.grade)
  }
  resize(w,h,q){
    let a=q===2?1.4:1
    this.q=q
    this.renderer.setSize(w,h,false)
    w=Math.round(w*a);h=Math.round(h*a);U.resolution.value.set(w,h)
    this.main.setSize(w,h);this.aa.setSize(w,h);this.smaa.setSize(w,h)
    this.mist.setSize(Math.ceil(w/3),Math.ceil(h/3))
    this.targets.forEach((rt,i)=>{let k=[3,4,8,15][i];rt.setSize(Math.ceil(w/k),Math.ceil(h/k))})
  }
  render(scene,camera){
    const r=this.renderer
    const cd=this.cameraData
    cd.eye.value.copy(camera.position);cd.bounds.value.set(camera.near,camera.far)
    cd.camWorld.value.copy(camera.matrixWorld)
    const fy=Math.tan(camera.fov*Math.PI/360)
    cd.slopes.value.set(fy*16/9,fy);cd.detail.value=this.q
    const dir=U.sunDir.value.clone().transformDirection(camera.matrixWorldInverse)
    if(dir.z<-.001)cd.starUV.value.set(.5-.5*dir.x/(dir.z*fy*16/9),.5-.5*dir.y/(dir.z*fy))
    else cd.starUV.value.set(-3,-3)
    pose(this.previous,Math.max(0,U.time.value-1/75))
    cd.prevVP.value.multiplyMatrices(this.previous.projectionMatrix,this.previous.matrixWorldInverse)
    r.setRenderTarget(this.main);r.render(scene,camera)
    let source=this.main
    if(this.q>0){this.smaa.render(r,this.aa,this.main);source=this.aa}
    this.grade.uniforms.film.value=source.texture
    this.quad.material=this.blur
    const un=this.blur.uniforms
    this.targets.forEach((rt,i)=>{
      un.image.value=source.texture;un.cutoff.value=i===0?1:0
      un.stride.value.set(.85/rt.width,.85/rt.height)
      r.setRenderTarget(rt);r.render(this.screen,this.camera);source=rt
    })
    this.quad.material=this.volume;r.setRenderTarget(this.mist);r.render(this.screen,this.camera)
    this.quad.material=this.grade;r.setRenderTarget(null);r.render(this.screen,this.camera)
  }
}
