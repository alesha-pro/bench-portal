import * as T from 'three'
export const PI=Math.PI, TAU=Math.PI*2, RAD=PI/180, R=4700, W=1424, DURATION=54
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const pos=(x,h,z)=>V(x,R-(R-h)*Math.cos(z/R),(R-h)*Math.sin(z/R))
export const at=(x,r,a)=>V(x,R-r*Math.cos(a),r*Math.sin(a))
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const mix=(a,b,f)=>a+(b-a)*f
export function smooth(a,b,t){let k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
export function dice(s=1992){
  return (a=0,b=1)=>{
    s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return a+(b-a)*((t^t>>>14)>>>0)/4294967296
  }
}
export function noiseTexture(){
  let n=256, data=new Uint8Array(n*n*4), rand=dice(543)
  for(let i=0;i<n*n;i++){data[i*4]=rand(0,256);data[i*4+1]=rand(0,256)}
  function smoothNoise(x,y,w){
    let ix=Math.floor(x),iy=Math.floor(y),u=smooth(0,1,x-ix),v=smooth(0,1,y-iy)
    let f=(i,j)=>data[4*((i%w)+(j%w)*n)]
    return mix(mix(f(ix,iy),f(ix+1,iy),u),mix(f(ix,iy+1),f(ix+1,iy+1),u),v)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let i=4*(x+y*n),a=0
    for(let h=1;h<=32;h*=2)a+=smoothNoise(x/h,y/h,n/h)*Math.pow(h,.56)/17
    data[i+2]=clamp(a,0,255);data[i+3]=smoothNoise(x/8,y/8,n/8)
  }
  let t=new T.DataTexture(data,n,n,T.RGBAFormat)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.generateMipmaps=true;t.needsUpdate=true;return t
}
// Camera poses are in the tangent-space frame of block 12. Angle interpolants
// are unwrapped; scalar Hermite tangents are limited at extrema to avoid overshoot.
const keys=[
// t, x, y, z, heading, elevation, roll, vertical fov, focal plane
 [0, -4.9,1.54,19.4,-1.25,11, -1.5,48,10],
 [2, -4.7,1.57,17.7,-1.85,10, -1.0,49,12],
 [5, -3.95,1.62,12.85,-8,7, 1,51,15],
 [8, -1,1.77,6.1,5,6.4, 1.3,52,24],
 [10, 2.5,1.86,.5,21,6.5, -.2,51,27],
 [12, 7.3,3.5,-5.5,32,5.8, -2.8,49,28],
 [14, 13.4,8.3,-16.4,15,-4, -3,49,43],
 [16, 18.8,18.8,-39,3,-10.5, .1,48,61],
 [18, 20.5,34,-70,-2,-13, 1.9,49,100],
 [20, 20,57,-107,-1,-11, .6,51,175],
 [22, 18,99,-169,1,-5, -2.7,53,380],
 [24, 5,191,-279,-1,.2, -5.6,55,620],
 [26, -10,369,-483,-9,12, -8,60,1200],
 [28, 6,718,-740,-16,28, -10,59,2200],
 [30, 14,1230,-1010,-22,56, -14,54,3100],
 [31.4, -39,1680,-1160,-47,75, -14,53,4190],
 [32.25, -105,1958,-1226,-77,78, -13,55,3980],
 [34, -98,2550,-1320,-116,62, -9,62,3700],
 [36, 312,3220,-1190,-127,47, -4,65,2530],
 [38, 1190,3760,-1034,-118,30, 1,65,2030],
 [39, 1660,3855,-1003,-116,23, 5,65,2360],
 [40, 2440,3810,-1240,-116,20, 10,64,3430],
 [41, 3460,3530,-1810,-116,18, 14,63,4000],
 [43, 5890,3180,-4080,-126,13, 20,60,7100],
 [46, 7930,2590,-7990,-139,12, 24,55,11790],
 [49, 9550,2170,-11200,-145,10.5, 26,49,15200],
 [52, 10780,1910,-13250,-147,9.3, 29,47,17470],
 [54, 11480,1720,-14150,-148,9,30,46,18800]
]
function channel(t,i){
  let index=0
  while(index<keys.length-2&&keys[index+1][0]<t)index++
  const a=keys[index],b=keys[index+1],h=b[0]-a[0],s=clamp((t-a[0])/h)
  function slope(j){
    const k=keys[j],p=keys[j-1],q=keys[j+1]
    let prev=p&&(k[i]-p[i])/(k[0]-p[0]),next=q&&(q[i]-k[i])/(q[0]-k[0])
    if(!p)return next
    if(!q)return prev
    if(prev*next<=0)return 0
    return 2*prev*next/(prev+next)
  }
  return mix(a[i],b[i],s*s*(3-2*s)) + s*(1-s)*h*((1-s)*slope(index)-s*slope(index+1))
}
export function pose(camera,t){
  const f=i=>channel(t,i), breath=1-.94*smooth(12,30,t)
  let p=V(f(1),f(2)+breath*(.014*Math.sin(t*2.2)+.007*Math.sin(t*5.81)),f(3))
  let yaw=RAD*(f(4)+breath*(.076*Math.sin(t*2.71)+.03*Math.cos(t*4.96))),
    pitch=RAD*(f(5)+breath*(.067*Math.cos(t*2.12)+.054*Math.cos(t*3.41))),
    roll=RAD*(f(6)+breath*.18*Math.sin(t*1.1))
  let rot=spin(t),turn=new T.Quaternion().setFromAxisAngle(V(1),rot)
  p.y-=R;p.applyQuaternion(turn);p.y+=R
  camera.position.copy(p)
  camera.quaternion.setFromEuler(new T.Euler(pitch,-yaw,roll,'YXZ')).premultiply(turn)
  camera.fov=f(7)
  camera.near=.11+smooth(12,19,t)*.7+smooth(19,28,t)*4+smooth(41,44,t)*13
  camera.far=600+smooth(12.5,20,t)*13300+smooth(32,48,t)*24000
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  return f(8)
}
export const spin=t=>.025*Math.max(0,t-39)*smooth(39,43,t)
export const SUN=V(-.246,.052,.967).normalize()
export const one=value=>({value})
export const U={
  time:one(0),rise:one(0),farUp:one(0),space:one(0),spin:one(0),
  sunDir:one(SUN.clone()),resolution:one(new T.Vector2(1280,720)),
  nv:one(noiseTexture()),extinction:one(0),fogLight:one(V()),focusDist:one(1),
  skyProbe:one(null),lampMap:one(null),moonMap:one(null),
  lampVP:one(new T.Matrix4()),moonVP:one(new T.Matrix4())
}
export function updateScene(t,camera){
  U.focusDist.value=pose(camera,t)
  U.time.value=t;U.rise.value=smooth(11.8,22.5,t);U.farUp.value=smooth(21.5,33,t);U.space.value=smooth(37.8,39.7,t)
  U.spin.value=spin(t);U.sunDir.value.copy(SUN).applyAxisAngle(V(1),spin(t))
  U.extinction.value=(.014*(1-smooth(11.5,17.8,t))+.0026*(1-smooth(14.2,21.7,t))+.000271*(1-smooth(18,30,t))+.000071)*(1-U.space.value)
  U.fogLight.value.set(.043,.095,.154).lerp(V(.032,.065,.101),U.rise.value).lerp(V(.027,.043,.065),U.farUp.value)
}
export const glsl=`
const float R=${R}.0;
const float W=${W}.0;
const float TWO_PI=6.28318530718;
const vec3 sodium=vec3(1.,.428,.132);
uniform float time,rise,farUp,space,spin,extinction,focusDist;
uniform vec3 sunDir,fogLight;
uniform vec2 resolution;
uniform sampler2D nv;
uniform samplerCube skyProbe;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float hash(float p){
  p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);
}
float rand2(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
vec3 bend(vec3 p){
  float a=p.z/R;return vec3(p.x,R-(R-p.y)*cos(a),(R-p.y)*sin(a));
}
vec3 turn(vec3 n,float z){
 float a=z/R;return vec3(n.x,n.y*cos(a)+n.z*sin(a),n.z*cos(a)-n.y*sin(a));
}
float fogAmount(float d){
 return exp(-d*extinction);
}
vec3 air(vec3 col,float d){
 return mix(fogLight,col,fogAmount(d));
}
`
export function material(vs,fs,params={},extra={}){
  return new T.ShaderMaterial({vertexShader:glsl+vs,fragmentShader:glsl+fs,uniforms:{...U,...extra},...params})
}
export function mesh(group,g,m,order=0){
 let o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;group.add(o);return o
}
export function cloud(group,g,m,order=0){
 let o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=order;group.add(o);return o
}
export function buf(values,n=3){return new T.Float32BufferAttribute(values,n)}
export function inst(values,n=3){return new T.InstancedBufferAttribute(new Float32Array(values),n)}
export function plane(group,mat){return mesh(group,new T.PlaneGeometry(2,2),mat)}
export function canvasTexture(n,h,paint,wrap=true){
  let x=document.createElement('canvas');x.width=n;x.height=h;paint(x.getContext('2d'),n,h)
  let map=new T.CanvasTexture(x)
  if(wrap)map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
const shapes={
 box:new T.BoxGeometry(), rod:new T.CylinderGeometry(1,1,1,8),pipe:new T.CylinderGeometry(1,1,1,16),
 oval:new T.SphereGeometry(1,12,8),dome:new T.SphereGeometry(1,14,6,0,TAU,0,PI/2),
 point:new T.CylinderGeometry(.042,1,1,12),twig:new T.CylinderGeometry(.45,1,1,5),
 cone:new T.CylinderGeometry(.53,1,1,10)
}
const up=V(0,1),qTmp=new T.Quaternion(),qTmp2=new T.Quaternion(),mTmp=new T.Matrix4()
const tint=new T.Color()
export const rot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
export const between=(a,b)=>a.clone().add(b).multiplyScalar(.5)
// Matrix-column batches share static unit geometry. Mode >0 is radiance,
// -1 is exposed metal, -2 glass, -3 snow, -4 bark, -5 enamel.
export class Batch{
  constructor(){this.sets={};this.origin=V();this.orientation=new T.Quaternion()}
  frame(p=V(),q=new T.Quaternion()){this.origin=p;this.orientation=q;return this}
  item(type,p,s,col,mode=0,q=null){
    const batch=this.sets[type]??={m:[],c:[]}
    const pt=p.clone().applyQuaternion(this.orientation).add(this.origin)
    qTmp.copy(this.orientation)
    if(q)qTmp.multiply(q)
    mTmp.compose(pt,qTmp,s)
    batch.m.push(...mTmp.elements)
    if(Array.isArray(col))batch.c.push(...col,mode)
    else{tint.set(col);batch.c.push(tint.r,tint.g,tint.b,mode)}
  }
  box(x,y,z,w,h,d,col,mode=0,q=null){this.item('box',V(x,y,z),V(w,h,d),col,mode,q)}
  oval(x,y,z,w,h,d,col,mode=0,q=null,kind='oval'){this.item(kind,V(x,y,z),V(w,h,d),col,mode,q)}
  rod(a,b,r,col,mode=0,shape='rod'){
    const dir=b.clone().sub(a),l=dir.length()
    if(l<.0001)return
    qTmp2.setFromUnitVectors(up,dir.normalize())
    this.item(shape,between(a,b),V(r,l,r),col,mode,qTmp2)
  }
  post(x,y,z,r,h,col,mode=0,kind='rod'){this.item(kind,V(x,y,z),V(r,h,r),col,mode)}
  beam(a,b,w,d,col,mode=0){
    let dir=b.clone().sub(a),l=dir.length()
    if(l<.0001)return
    qTmp2.setFromUnitVectors(up,dir.normalize())
    this.item('box',between(a,b),V(w,l,d),col,mode,qTmp2)
  }
  finish(group,mat,order=0,shadow=false){
    for(let k in this.sets){
      const a=this.sets[k],g=shapes[k].clone(),count=a.c.length/4
      g.setAttribute('paint',inst(a.c,4))
      let o=new T.InstancedMesh(g,mat,count)
      o.frustumCulled=false;o.instanceMatrix.array.set(a.m)
      if(shadow)o.layers.enable(1)
      o.renderOrder=order;group.add(o)
    }
    this.sets={}
    return group
  }
}
export const batchVS=`
attribute vec4 paint;
flat varying vec4 vPaint; varying vec3 vP,vN,vPos;
void main(){
 vec3 p=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 if(paint.w==-6.)p.z+=.087*sin(5.3*p.x+1.84*time+p.y);
 vPos=p;
 mat3 m=mat3(modelMatrix)*mat3(instanceMatrix);
 vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
 #ifdef ORBIT
 vP=p;vN=n;
 #else
 vP=bend(p);vN=turn(n,p.z);
 #endif
 vPaint=paint;
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}
`
export const lampGL=`
const vec3 lamp=vec3(.25,6.25,8.2);
uniform sampler2D lampMap,moonMap;
uniform mat4 lampVP,moonVP;
// Blocker search and a penumbra that grows with blocker-receiver separation.
float penumbra(sampler2D depthMap,vec4 clip, float bias, float aperture){
 vec3 q=clip.xyz/clip.w*.5+.5;
 if(clip.w<=0.||min(min(q.x,q.y),q.z)<.002||max(max(q.x,q.y),q.z)>.998)return 1.;
 float depth=q.z-bias;
 vec2 px=vec2(1.)/vec2(textureSize(depthMap,0));
 vec2 dr=vec2(1.,0.);
 float blockers=0.,count=0.;
 mat2 spinDisc=mat2(-.7374,.67549,-.67549,-.7374);
 for(int i=0;i<5;i++){
    float z=texture2D(depthMap,q.xy+dr*px*3.).r;
    if(z<depth){blockers+=z;count+=1.;}
    dr=spinDisc*dr;
 }
 if(count==0.)return 1.;
 float size=clamp((depth-blockers/count)*aperture,.92,7.5);
 float shadow=0.;
 for(int i=0;i<9;i++){
    float z=texture2D(depthMap,q.xy+dr*px*size*sqrt((float(i)+.5)/9.)).r;
    shadow+=step(depth,z);dr=spinDisc*dr;
 }
 return shadow/9.;
}
vec3 irradiance(vec3 n){return textureLod(skyProbe,n,5.).rgb;}
vec3 reflection(vec3 n,vec3 v,float rough){
 return textureLod(skyProbe,reflect(-v,n),rough*5.).rgb;
}
vec3 brdf(vec3 n,vec3 v,vec3 l,vec3 f0,float rough){
 vec3 h=normalize(v+l);
 float nl=sat(dot(n,l)),nv=sat(dot(n,v));
 float a2=sq(rough*rough);
 float D=a2/(3.141593*sq(sq(sat(dot(n,h)))*(a2-1.)+1.));
 float k=sq(rough+1.)*.125;
 float G=.25/(mix(nl,1.,k)*mix(nv,1.,k));
 vec3 F=f0+(1.-f0)*pow(1.-sat(dot(h,v)),5.);
 return F*(D*G*nl);
}
vec3 pool(vec3 p,vec3 n,vec3 c,vec3 color,float power){
 vec3 l=c-p;float d2=dot(l,l);float ndl=sat(dot(n,normalize(l)));
 float beam=smoothstep(.16,.82,normalize(l).y);
 return (ndl+.09)*color*(.11+.89*beam)*power/(d2+1.2);
}
vec3 localLight(vec3 p, vec3 n){
 float occ=1.;
 if(distance(p,lamp)<19.5)occ=.13+.87*penumbra(lampMap,lampVP*vec4(p+.029*n,1.),.00026,405.);
 vec3 foot=vec3(13.,7.,mod(p.z+11.25,22.5)-11.25);
 vec3 av=pool(vec3(p.xy,foot.z),n,vec3(16.,9.17,0.),sodium,31.)+
   pool(vec3(p.xy,foot.z),n,vec3(22.,9.17,0.),sodium,31.);
 return pool(p,n,lamp,sodium,44.)*occ+
 pool(p,n,vec3(-7.5,6.,-18.),vec3(1.,.5,.14),29.)+
 pool(p,n,vec3(10.,4.2,-14.),vec3(1.,.26,.11),22.)+
 pool(p,n,vec3(-14.,3.,3.),vec3(1.,.54,.26),15.)+av;
}
vec3 overhead(vec3 p,vec3 n){
 float direct=sat(dot(n,normalize(vec3(.45,.72,-.64))));
 if(direct>.001)direct*=penumbra(moonMap,moonVP*vec4(p+n*.042,1.),.00032,109.);
 vec3 key=vec3(.12,.196,.29)*(.13+.61*direct);
 return key+.41*irradiance(n)+vec3(.014,.027,.041)*(.45+.55*n.y);
}
`
export const batchFS=lampGL+`
flat varying vec4 vPaint; varying vec3 vP,vN,vPos;
void main(){
  vec3 n=normalize(vN);
  vec3 col=vPaint.rgb;float mode=vPaint.a;
  vec3 c=col*mode;
  if(mode<=0.){
    vec2 uv=vPos.xy+vPos.zy*.87+vPos.xz;
    vec4 tex=texture2D(nv,uv*.0371);
    float f=tex.b*1.3+.21*texture2D(nv,uv*.331).g;
    if(mode==-4.)f=texture2D(nv,uv*vec2(.29,.008)).r;
    vec3 v=normalize(cameraPosition-vP);
    float r=mode==-1.?.38:mode==-2.?.16:mode==-5.?.29:.81;
    vec3 albedo=col*(.49+.76*f);
    if(mode==-3.)albedo=col*(.78+.35*f);
    vec3 light=overhead(vPos,n)+localLight(vPos,n);
    c=albedo*light;
    if(r<.45){
      vec3 F=mode==-1.?mix(col,vec3(1.),.13):vec3(.043);
      float grazing=pow(1.-sat(dot(n,v)),4.);
      c+=reflection(n,v,r)*mix(F,vec3(.9),grazing)*(.58+tex.b);
      vec3 a=lamp-vPos;
      c+=min(vec3(3.),brdf(n,v,normalize(a),F,r)*34.*sodium/(1.+dot(a,a)));
      c+=brdf(n,v,normalize(vec3(.45,.72,-.64)),F,r)*vec3(.11,.165,.21);
    }
    if(mode==-2.)c*=vec3(.83,1.,1.09);
    if(mode==-3.)c+=.043*vec3(.34,.65,.97)*sat(dot(n,normalize(v+vec3(.18,.21,.1))));
    c*=.42+.58*smoothstep(.0,.66,vPos.y);
  }
  gl_FragColor=vec4(air(c,length(vP-cameraPosition)),1.);
}
`

export function lightRig(renderer,scene){
 // Static sky and silhouettes integrated into a roughness-filtered cube.
 const probe=new T.Scene()
 const sky=material(`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,`
 varying vec3 dir;
 void main(){
   vec3 d=normalize(dir);
   vec3 c=mix(vec3(.087,.116,.14),vec3(.069,.146,.25),.5+.5*d.y);
   float sky=1.-smoothstep(.1,.24,d.y);
   vec2 u=vec2(atan(d.z,d.x)/6.28318+.5,d.y)*vec2(76.,19.);
   vec2 win=abs(fract(u)-.5);
   float lit=step(.73,rand2(floor(u)))*step(max(win.x,win.y),.24);
   c=mix(c,vec3(.014,.03,.056)+lit*sodium*1.15,sky*smoothstep(-.51,-.3,d.y));
   c+=vec3(.53,.76,1.)*pow(sat(dot(d,normalize(vec3(.45,.72,-.64)))),36.);
   c+=sodium*7.*pow(sat(dot(d,normalize(vec3(.37,.62,.71)))),118.);
   gl_FragColor=vec4(c,1.);
 }
 `,{side:T.BackSide})
 mesh(probe,new T.BoxGeometry(20,20,20),sky)
 const pmrem=new T.PMREMGenerator(renderer)
 U.skyProbe.value=pmrem.fromScene(probe,0,.08,60,{size:64}).texture
 pmrem.dispose()
 const caster=material(`
 void main(){
   vec3 p=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,`void main(){gl_FragColor=vec4(1.);}`,{side:T.DoubleSide})
 function shadow(cam,eye,target,map,matrix,size){
   cam.position.copy(eye);cam.layers.set(1);cam.up.set(.001,.012,-1)
   cam.lookAt(target);cam.updateMatrixWorld()
   const rt=new T.WebGLRenderTarget(size,size)
   rt.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
   rt.depthTexture.magFilter=rt.depthTexture.minFilter=T.NearestFilter
   matrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   scene.overrideMaterial=caster;renderer.setRenderTarget(rt);renderer.render(scene,cam)
   scene.overrideMaterial=null;renderer.setRenderTarget(null)
   map.value=rt.depthTexture
 }
 shadow(new T.OrthographicCamera(-35,35,35,-35,.1,144),V(34,54,-50),V(0,0,-2),U.moonMap,U.moonVP,1536)
 shadow(new T.PerspectiveCamera(132,1,.25,24),V(.25,6.09,8.2),V(.25,0,8.2),U.lampMap,U.lampVP,1024)
 caster.dispose()
}
