import * as T from './lib/three.js';
import {SMAAPass} from './lib/smaa.js';
import {growVertex} from './materials.js';
import {positionCamera} from './timeline.js';

export const screenVertex=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const target=(w,h,depth=false,mips=false)=>new T.WebGLRenderTarget(w,h,{
 type:T.HalfFloatType,depthBuffer:depth,
 generateMipmaps:mips,minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter,
 depthTexture:depth?new T.DepthTexture(w,h,T.UnsignedIntType):null
});
export function screenPass(uniforms,fragmentShader){
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  vertexShader:screenVertex,fragmentShader,uniforms,depthTest:false,depthWrite:false
 }));
 mesh.frustumCulled=false;
 return mesh;
}
export class KeyLight {
 constructor(U,quality){
  const n=quality==='ultra'?3072:quality==='low'?1024:2048;
  this.map=new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType)});
  this.cam=new T.OrthographicCamera(-44,44,45,-43,10,159);
  const center=new T.Vector3(0,9.8,-22.27);
  this.cam.position.copy(center).add(new T.Vector3(-.797,.682,.394).normalize().multiplyScalar(76));
  this.cam.lookAt(center);this.cam.updateMatrixWorld();
  U.uLightMat.value.multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse);
  U.uShadow.value=this.map.depthTexture;U.uTexel.value.set(1/n,1/n);
  this.material=new T.ShaderMaterial({uniforms:U,vertexShader:growVertex,
    fragmentShader:'varying vec4 vData;void main(){if(vData.x<-.002)discard;gl_FragColor=vec4(1.);}',
    side:T.DoubleSide,colorWrite:false});
  this.time=-1;
 }
 cast(renderer,scene,U,L,t){
  if(t<4.55){U.uDark.value=0;return}
  U.uDark.value=Math.min(1,(t-4.55)*1.54);
  const stage=Math.min(24.4,t);
  if(this.time===stage)return;
  const prev=U.uTime.value;
  this.time=stage;U.uTime.value=stage;
  L.show(stage,true);
  scene.overrideMaterial=this.material;
  renderer.setRenderTarget(this.map);
  renderer.render(scene,this.cam);
  scene.overrideMaterial=null;
  U.uTime.value=prev;
 }
}
const optics=`
varying vec2 vUv;
uniform sampler2D uBeauty,uAir,uBloom,uBone,uCell;
uniform highp sampler2D uZ;
uniform float uInside,uTime,uBeat;
uniform vec2 uPixel,uFocus;
uniform mat4 uWorld,uShutter;
uniform vec3 uEye;
float sq(float x){return x*x;}
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float bell(float x){return exp(-x*x);}
float sat(float x){return clamp(x,0.,1.);}
float linearZ(float d){return .035*225./(225.-d*(225.-.035));}
vec3 worldAt(vec2 p,float depth){
 vec4 wp=uWorld*vec4(2.*p-1.,2.*depth-1.,1.);
 return wp.xyz/wp.w;
}
`;
// Stratified extinction in the rising ground mist. In the nave the sharpest
// light columns are integrated in closed form as finite Gaussian cylinders.
const haze=optics+`
vec3 column(vec3 D,float endT,vec3 origin,vec3 axis,vec3 pigment,float width){
 float len=length(axis);
 vec3 A=axis/len;
 vec3 diff=uEye-origin;
 float proj=dot(A,D),u=dot(diff,A),v=dot(diff,D);
 float slope=max(.008,1.-proj*proj);
 float t=(proj*u-v)/slope;
 float s=proj*t+u;
 vec3 p=diff+t*D-s*A;
 float fall=smoothstep(-1.4,1.6,s)*(1.-smoothstep(len-2.,len+.56,s));
 fall*=smoothstep(.11,.93,t)*(1.-smoothstep(endT-1.17,endT+.51,t));
 fall*=1.-smoothstep(15.,41.,t);
 float open=width*(.61+.49*s/len);
 float radial=dot(p,p)/max(.024,sq(open));
 if(radial>11.||fall<.001)return vec3(0.);
 float glow=exp(-radial);
 float narrow=exp(-radial*3.6);
 float slats=pow(.5+.5*cos(p.z*24.+p.x*6.+p.y*3.),3.);
 float dust=texture2D(uBone,(p.xy+vec2(.14*s,.05*t))*.14+uTime*.003).b;
 float g=(.035*exp(-radial*.22)+glow*(.456+.33*dust)+narrow*(.351+.326*slats));
 return pigment*fall*g*inversesqrt(slope);
}
void main(){
 float z=texture2D(uZ,vUv).r;
 vec3 wp=worldAt(vUv,z);
 vec3 ray=wp-uEye;
 float d=length(ray);
 vec3 D=normalize(ray);
 float seed=noise(gl_FragCoord.xy);
 float outWind=smoothstep(1.84,5.6,uTime)*(1.-uInside);
 vec3 air=vec3(0.);
 if(outWind>.0005){
  vec2 uv=D.xy*.39+D.zz*vec2(.314,-.258)+vec2(.005,-.002)*uTime;
  float vapour=texture2D(uBone,uv).b;
  float fibre=texture2D(uBone,uv*3.03).b;
  float cloud=(.18+.68*vapour+.33*fibre);
  float scatter=1.-exp(-d*.019);
  vec3 lit=normalize(vec3(-6.7,15.,-13.)-uEye);
  float wide=pow(max(.001,dot(lit,D)),5.);
  float edge=pow(max(.001,dot(lit,D)),17.);
  float close=1.-smoothstep(1.,32.,d);
  vec3 zenith=vec3(.004,.024,.031)*wide+vec3(.019,.066,.084)*edge;
  zenith=mix(zenith,vec3(.004,.047,.026),close*.83);
  air+=outWind*scatter*zenith*cloud*cloud;
  float ground=0.,reach=min(d,86.);
  for(int i=0;i<9;i++){
    float dst=reach*(float(i)+.31+.38*seed)/9.;
    vec3 p=uEye+D*dst;
    float density=texture2D(uBone,p.xz*.031+uTime*.006).b;
    ground+=bell((p.y-.213)*.761)*density*density*bell(length(p.xz*vec2(.029,.018)));
  }
  air+=vec3(.0027,.0098,.0093)*(reach/9.)*ground*outWind;
 }
 if(uInside>.001){
  vec3 beam=vec3(0.);
  for(int i=0;i<6;i++){
    float z0=-3.2-float(i)*6.4;
    float cold=mod(float(i),2.);
    vec3 left=mix(vec3(.053,.221,1.),vec3(.51,.067,.109),cold);
    vec3 right=mix(vec3(1.,.466,.126),vec3(.037,.389,1.),cold);
    beam+=column(D,d,vec3(5.38,18.6,z0),vec3(-8.6,-18.7,4.65),right,.701);
    beam+=column(D,d,vec3(5.38,18.6,z0-1.45),vec3(-8.6,-18.7,4.65),right*.44,.342);
    beam+=column(D,d,vec3(-5.38,18.8,z0-.43),vec3(6.48,-18.91,-3.29),left,.756);
    beam+=column(D,d,vec3(-9.71,9.1,z0+1.1),vec3(7.4,-9.2,-.95),left*.55,.553);
  }
  float approach=smoothstep(36.,41.3,uTime);
  air+=beam*uInside*.093*(1.-.844*approach);
  float halo=pow(sat(dot(normalize(vec3(0.,10.16,-45.)-uEye),D)),7.);
  air+=vec3(.013,.038,.091)*halo*(1.-exp(-d*.052))*uInside*(.48+.721*approach);
  float well=bell((D.x-.021)*3.291)*bell((D.y-.213)*1.58);
  air+=vec3(.052,.038,.018)*well*smoothstep(3.,26.,d)*uInside;
 }
 gl_FragColor=vec4(air,1.);
}
`;
const glints=optics+`
void main(){
 vec3 color=vec3(0.);
 for(int j=0;j<4;j++){
  vec2 p=vUv+uPixel*vec2(j%2==0?-1.:1.,j<2?-1.:1.);
  vec3 c=texture2D(uBeauty,p).rgb;
  float lum=dot(c,vec3(.25,.636,.114));
  float bright=.44*max(c.r,max(c.g,c.b))+.56*lum;
  float knee=smoothstep(.29,1.33,bright);
  color+=c*knee;
 }
 gl_FragColor=vec4(color*.25,1.);
}`;
const finish=optics+`
vec3 film(vec3 x){
 x=max(x,vec3(0.));
 return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
vec3 encode(vec3 x){
 return mix(x*12.92,1.055*pow(x,vec3(.4166667))-.055,step(.0031308,x));
}
float occlusion(float d) {
 float worldR=clamp(.075*d,.036,.91);
 float px=clamp(worldR/(d*uPixel.y),1.2,21.);
 vec2 a=vec2(.173,.982);
 float ao=0.;
 for(int i=0;i<9;i++) {
  vec2 uv=vUv+(px*(.19+.097*float(i)))*uPixel*a;
  float closer=(d-linearZ(texture2D(uZ,uv).x))/worldR;
  ao+=smoothstep(.026,.237,closer)*(1.-smoothstep(.5,1.69,closer));
  a=mat2(-.73737,.67549,-.67549,-.73737)*a;
 }
 return clamp(1.-ao*.117,.172,1.);
}
vec3 glass(float depth,float d,vec3 raw){
 float coc=min(9.,abs(1.-uFocus.x/d)*uFocus.y*.00346/uPixel.y);
 vec4 prev=uShutter*vec4(vUv*2.-1.,depth*2.-1.,1.);
 vec2 velocity=.5*prev.xy/prev.w+.5-vUv;
 float len=length(velocity);
 velocity*=min(1.,.026/(len+.00001));
 if(coc<.61&&len<uPixel.y*.36)return raw;
 vec3 color=raw;
 vec2 a=vec2(.98,-.163);
 float weight=1.;
 for(int i=0;i<10;i++){
  float f=(float(i)+.5)*.1;
  vec2 uv=vUv+coc*sqrt(f)*a*uPixel+(fract(f*3.87)-.5)*velocity;
  vec3 c=texture2D(uBeauty,uv).rgb;
  float peak=.85+.451*smoothstep(.212,1.85,dot(c,vec3(.333)));
  color+=peak*c;weight+=peak;
  a=mat2(-.73737,.67549,-.67549,-.73737)*a;
 }
 return color/weight;
}
vec3 bloom(vec2 uv,float level){
 vec2 k=uPixel*1.931*exp2(level);
 vec3 r=textureLod(uBloom,uv+k,level).rgb+textureLod(uBloom,uv-k,level).rgb;
 k.x*=-1.;
 return (r+textureLod(uBloom,uv+k,level).rgb+textureLod(uBloom,uv-k,level).rgb)*.25;
}
void main(){
 vec2 q=vUv-.5;
 float r=dot(q,q),grain=noise(gl_FragCoord.xy+floor(uTime*48.))-.5;
 float depth=texture2D(uZ,vUv).x;
 float d=linearZ(depth);
 vec3 raw=texture2D(uBeauty,vUv).rgb;
 vec3 col=glass(depth,d,raw);
 if(depth<.99997)col*=occlusion(d);
 vec2 shift=q*r*.0051;
 col.rb+=.46*(vec2(texture2D(uBeauty,vUv-shift).r,texture2D(uBeauty,vUv+shift).b)-raw.rb);
 vec3 rays=texture2D(uAir,vUv).rgb;
 col+=rays;
 vec3 halo=bloom(vUv,.55)*.22+bloom(vUv,1.73)*.28+bloom(vUv,3.46)*.39+bloom(vUv,4.9)*.322;
 vec3 streak=vec3(0.);
 for(int i=0;i<7;i++){
  float s=float(i)-3.;
  streak+=textureLod(uBloom,vUv+vec2(.0131*s,0.),1.467+.24*abs(s)).rgb/(1.+abs(s));
 }
 col+=halo*mix(.37,.743,smoothstep(2.16,3.8,uTime))+vec3(.72,.86,1.)*.026*streak;
 col*=1.-smoothstep(.052,.504,r)*.716;
 float exposure=mix(.79,.917,uInside);
 col=film(col*exposure);
 float luma=dot(col,vec3(.211,.714,.075));
 col=mix(vec3(luma),col,.947);
 col=encode(max(vec3(0.),col))+grain*.021;
 col*=1.-smoothstep(53.191,53.399,uTime);
 gl_FragColor=vec4(col,1.);
}`;
export class Lens {
 constructor(renderer,U,quality){
  this.renderer=renderer;this.U=U;this.beauty=target(8,8,true,false);
  this.level=quality;this.air=target(8,8);this.bloom=target(8,8,false,true);
  this.negative=new T.WebGLRenderTarget(8,8,{depthBuffer:false});
  U.uBeauty={value:this.beauty.texture};
  U.uAir={value:this.air.texture};U.uBloom={value:this.bloom.texture};
  U.uZ={value:this.beauty.depthTexture};
  U.uEye={value:new T.Vector3()};U.uWorld={value:new T.Matrix4()};U.uShutter={value:new T.Matrix4()};
  U.uFocus={value:new T.Vector2()};
  this.atmosphere=screenPass(U,haze);
  this.highlights=screenPass(U,glints);
  this.finish=screenPass(U,finish);
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
  this.prev=new T.PerspectiveCamera(40,16/9,.035,225);
  this.smaa=new SMAAPass();this.smaa.renderToScreen=true;
  this.loading=Promise.all([this.smaa._areaTexture.image.decode(),this.smaa._searchTexture.image.decode()]);
 }
 resize(w,h){
  this.beauty.setSize(w,h);
  const shrink=this.level==='ultra'?2:this.level==='low'?5:3;
  this.air.setSize(Math.ceil(w/shrink),Math.ceil(h/shrink));
  this.bloom.setSize(Math.ceil(w/4),Math.ceil(h/4));
  this.negative.setSize(w,h);
  this.smaa.setSize(w,h);
 }
 expose(camera,focus,t){
  const U=this.U;
  U.uFocus.value.set(...focus);
  U.uEye.value.copy(camera.position);
  U.uWorld.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
  positionCamera(this.prev,Math.max(0,t-.0131));
  U.uShutter.value.multiplyMatrices(this.prev.projectionMatrix,this.prev.matrixWorldInverse).multiply(U.uWorld.value);
  this.renderer.setRenderTarget(this.air);
  this.renderer.render(this.atmosphere,this.cam);
  this.renderer.setRenderTarget(this.bloom);
  this.renderer.render(this.highlights,this.cam);
  this.renderer.setRenderTarget(this.negative);
  this.renderer.render(this.finish,this.cam);
  this.smaa.render(this.renderer,null,this.negative);
 }
}
