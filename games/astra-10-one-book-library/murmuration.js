import {T, V,S,H,FRONT,U,mesh,filmTime,seed,glyph,pageY,newCanvas,tex,TAU,PI,clamp} from './common.js';
import {letters} from './artwork.js';

const width=1024, height=512, population=width*height;
const compute=`
 uniform highp sampler2D homeMap;
 uniform highp sampler2D destinationMap;
 uniform float clock;
 layout(location=0) out vec4 positionState;
 layout(location=1) out vec4 velocityState;
 float hash(float n){return fract(sin(n*.1633+11.747)*8314.17);}
 vec4 field(float t,vec4 src,vec4 tgt,vec4 R,float groupId,float id){
    float a=t-src.w;
    float height=R.r;
    float s=height*(1.-exp(-max(0.,a)*.713));
    float wave=s*7.29-.863*t+groupId*.31;
    float feather=sin(wave*2.479+4.1*R.g);
    float blade=(.24+.46*sin(s*7.532+2.71)*sin(s*7.532+2.71))*(.16+.99*R.w);
    float xsection=(R.z-.5)*blade+.019*feather;
    float e=smoothstep(10.78,15.66,t);
    float angle=wave+groupId*.96+xsection*1.27;
    float rad=(.28+1.682*pow(s,.756)+.215*sin(t*.872+3.1*s)+xsection)*mix(1.,.69,e);
    float spin=smoothstep(2.9,6.2,t);
    float y=.449+.021*cos(angle)+s*(2.583+.239*cos(.79*t))+.79*xsection+.176*sin(3.*wave+.88);
    vec3 arc=vec3(sin(angle)*rad+.228*cos(4.6*s+t*.73),y,.49*rad*cos(angle)+.34*sin(t*.7+s*2.3));
    arc.z-=.438*max(0.,t-12.35);
    arc.x+=groupId*.086;
    float curl=sin(5.2*arc.z+1.39*t+2.*xsection)*cos(3.6*arc.y+t);
    arc+=vec3(curl,sin(3.7*arc.x-t),-cos(3.2*arc.y+t))*(.037+.054*R.w);
    vec3 initial=src.xyz+vec3(.013*sin(a*8.+R.y),.017+.18*max(0.,a),.043*cos(R.w*14.+a*7.));
    vec3 pos=mix(initial,arc,smoothstep(0.,1.77+R.w,a));
    float distToSite=length(tgt.xyz-arc);
    float timeToGo=clamp(1.56+.38*distToSite,1.96,4.02);
    float land=smoothstep(tgt.w-timeToGo,tgt.w+.171,t);
    pos=mix(pos,tgt.xyz,land);
    pos+=sin(land*3.141593)*vec3(.245*curl,.117+.139*sin(angle),.238*cos(angle));
    return vec4(pos,land);
 }
 void main(){
   ivec2 cell=ivec2(gl_FragCoord.xy);
   vec4 origin=texelFetch(homeMap,cell,0),target=texelFetch(destinationMap,cell,0);
   float id=float(cell.x+cell.y*1024);
   float a=clock-origin.w;
   if(a<0.){positionState=vec4(origin.xyz,0.);velocityState=vec4(0.);return;}
   vec4 R=vec4(hash(id),hash(id+75.),hash(id+162.),hash(id-47.));
   float groupId=(R.g<.63?0.:(R.g<.91?1.:-1.));
   vec4 state=field(clock,origin,target,R,groupId,id);
   vec4 prev=field(clock-.017,origin,target,R,groupId,id);
   float size=(.043+.116*pow(R.w,2.46))*(.824+.38*R.g);
   if(id>=4096.)size*=.288;
   if(id>=24576.)size*=.206;
   size*=mix(1.,id<4096.?.31:1.63,state.w);
   size*=smoothstep(0.,.603,a);
   size*=1.-smoothstep(target.w+.067,target.w+.92,clock);
   if(id>=24576.)size*=smoothstep(11.074,13.113,clock)*(1.-smoothstep(5.215,7.4,target.w-clock));
   positionState=vec4(state.xyz,size);
   velocityState=vec4((state.xyz-prev.xyz)/.017,state.w);
 }
`;
const vs=`
 uniform highp sampler2D positions;
 uniform highp sampler2D velocities;
 uniform float uT;
 attribute vec4 axis;
 varying vec3 vWorld,vNormal;
 varying vec4 params;
 varying vec2 vUv;
 #ifdef SIGNED_VOLUME
  varying vec3 vOrigin,vSurface,vRight,vBack;
  vec3 turn(vec3 p,mat2 z,mat2 x,mat2 y){
    p.xy=z*p.xy;p.yz=x*p.yz;p.xz=y*p.xz;
    return p;
  }
 #endif
 mat2 rot(float r){float a=sin(r),b=cos(r);return mat2(b,a,-a,b);}
 void main(){
   int particle=int(axis.w);
   ivec2 cell=ivec2(particle%1024,particle/1024);
   vec4 loc=texelFetch(positions,cell,0);
   if(loc.w<.00012){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec4 mot=texelFetch(velocities,cell,0);
   vec3 dir=normalize(axis.xyz+vec3(.0001));
   float seed=fract(axis.w*.6180339887);
   vec3 p=position,n=normal;
   float travel=1.-mot.w;
   vec3 up=abs(dir.y)>.952?vec3(0.,0.,1.):vec3(0.,1.,0.);
   vec3 right=normalize(cross(up,dir));
   mat3 orient=mat3(right,cross(dir,right),dir);
   float roll=(uT*(.613+.785*seed)+seed*135.)*travel;
   mat2 rz=rot(roll);
   mat2 rx=rot((sin(roll*.57)*.827+mot.y*.307)*travel);
   mat2 ry=rot((cos(roll*.631)*.973+mot.x*.461)*travel);
   #ifdef SIGNED_VOLUME
     // Keep the box orthonormal throughout docking so the SDF's local step
     // size stays valid, even while flying type rotates onto a wall.
     vec3 nz=turn(vec3(0.,0.,1.),rz,rx,ry);
     vec3 ny=turn(vec3(0.,1.,0.),rz,rx,ry);
     vBack=normalize(mix(nz,orient[2],mot.w)+vec3(.000001));
     vRight=normalize(cross(mix(ny,orient[1],mot.w),vBack)+vec3(.000001));
     mat3 frame=mat3(vRight,cross(vBack,vRight),vBack);
     vOrigin=transpose(frame)*(cameraPosition-loc.xyz)/loc.w;
     vSurface=p;
     p=frame*p;n=frame*n;
   #else
     p.xy=rz*p.xy;p.yz=rx*p.yz;p.xz=ry*p.xz;
     n.xy=rz*n.xy;n.yz=rx*n.yz;n.xz=ry*n.xz;
     p=mix(p,orient*p,mot.w);n=mix(n,orient*n,mot.w);
   #endif
   vWorld=p*loc.w+loc.xyz;
   vec4 mv=modelViewMatrix*vec4(vWorld,1.);
   if(-mv.z<max(.045,loc.w*2.1)){gl_Position=vec4(2.,2.,2.,1.);return;}
   vNormal=n;
   params=vec4(seed,mot.w,abs(normal.z),loc.w);
   vUv=uv;
   gl_Position=projectionMatrix*mv;
 }
`;
const fs=`
 uniform sampler2D glyphAtlas;
 uniform float uT;
 varying vec3 vWorld,vNormal;
 varying vec4 params;
 varying vec2 vUv;
 #ifdef SIGNED_VOLUME
  varying vec3 vOrigin,vSurface,vRight,vBack;
  uniform mat4 projectionMatrix;
  vec3 typeVolume(vec2 tile,inout vec3 point,inout float edge){
    const float unit=1.11/128.;
    vec3 q=vSurface;
    vec3 ray=normalize(vSurface-vOrigin);
    vec3 sampleData=vec3(0.);
    bool hit=false;
    float stroke=.5,cap=.5;
    for(int i=0;i<18;i++){
      if(any(greaterThan(abs(q),vec3(.556,.556,.081))))break;
      vec2 tc=(tile+clamp(q.xy/1.11+.5,.004,.996))/7.;
      sampleData=textureLod(glyphAtlas,tc,0.).rgb;
      stroke=(sampleData.r*255.-127.5)*unit/7.35;
      cap=abs(q.z)-.073;
      float distanceToType=max(stroke,cap);
      if(distanceToType<.0016){hit=true;break;}
      q+=ray*max(.00142,distanceToType*.884);
    }
    if(!hit)discard;
    // Packed gradient is in the plane of the face. The blend near its
    // intersection with the cap gives the ink a small polished bevel.
    vec2 slope=normalize(sampleData.gb*2.-1.+vec2(.0001));
    edge=smoothstep(-.009,.005,stroke-cap);
    vec3 localNormal=normalize(mix(vec3(0.,0.,sign(q.z)),vec3(slope,0.),edge));
    mat3 frame=mat3(vRight,cross(vBack,vRight),vBack);
    point+=frame*(q-vSurface)*params.w;
    vec4 clip=projectionMatrix*viewMatrix*vec4(point,1.);
    gl_FragDepth=clip.z/clip.w*.5+.5;
    return normalize(frame*localNormal);
  }
 #endif
 void main(){
   float seed=params.x;
   #ifdef VELLUM_LOD
    float g=floor(seed*49.);
    float af=texture2D(glyphAtlas,(vUv+vec2(mod(g,7.),floor(g/7.)))/7.).a;
    if(af<.326)discard;
   #endif
   vec3 point=vWorld;
   float edge=1.-params.z;
   #ifdef SIGNED_VOLUME
     float symbol=floor(seed*49.);
     vec3 n=typeVolume(vec2(mod(symbol,7.),floor(symbol/7.)),point,edge);
   #else
     vec3 n=normalize(vNormal);
   #endif
   vec3 v=normalize(cameraPosition-point);
   vec3 l=normalize(vec3(-2.63,1.936,-1.027)-point);
   vec3 r=normalize(vec3(.68,1.,-.48));
   float nl=dot(n,l);
   float glint=pow(max(0.,dot(n,normalize(l+v))),35.);
   float rim=pow(1.-abs(dot(n,v)),2.25);
   float warm=step(.738,seed);
   vec3 color=mix(vec3(.029,.012,.006),vec3(.316,.116,.029),warm)*(.46+max(0.,nl)*.54);
   color+=vec3(.82,.38,.079)*(rim*.206+glint*4.8+edge*.348);
   color+=vec3(.167,.47,.731)*max(0.,dot(r,n))*.147;
   color+=vec3(1.237,.49,.084)*(smoothstep(.787,.996,seed)*(.493+.44*sin(uT*2.21+seed*375.))+.003);
   #if defined(VELLUM_LOD) || defined(SIGNED_VOLUME)
     color*=.462;
   #endif
   color*=1.-.54*params.y;
   gl_FragColor=vec4(color,1.);
 }
`;
function distanceAtlas(c){
 const w=c.canvas.width,h=c.canvas.height;
 const image=c.getImageData(0,0,w,h),pixels=image.data;
 // Two chamfer transforms, one inside each outline and one outside. Storage
 // contains signed distance and an outward XY normal, all in linear space.
 const inside=new Float32Array(w*h),outside=new Float32Array(w*h);
 for(let i=0;i<w*h;i++){
   const ink=pixels[i*4+3]>=128;
   inside[i]=ink?0:112;outside[i]=ink?112:0;
 }
 for(const d of [inside,outside]){
   for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){
     const i=y*w+x;
     d[i]=Math.min(d[i],d[i-1]+1,d[i-w-1]+Math.SQRT2,d[i-w]+1,d[i-w+1]+Math.SQRT2);
   }
   for(let y=h-2;y>=0;y--)for(let x=w-2;x>0;x--){
     const i=y*w+x;
     d[i]=Math.min(d[i],d[i+1]+1,d[i+w-1]+Math.SQRT2,d[i+w]+1,d[i+w+1]+Math.SQRT2);
   }
 }
 for(let i=0;i<w*h;i++){
   const a=pixels[i*4+3]/255;
   const d=inside[i]-outside[i];
   inside[i]=(a>0&&a<1)?.5-a:d-Math.sign(d)*.5;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,p=i*4;
   const dx=inside[Math.min(w*h-1,i+1)]-inside[Math.max(0,i-1)];
   const dy=inside[Math.max(0,i-w)]-inside[Math.min(w*h-1,i+w)];
   const q=127/Math.max(.001,Math.sqrt(dx*dx+dy*dy));
   pixels[p]=127.5+inside[i]*7.35;
   pixels[p+1]=127.5+dx*q;pixels[p+2]=127.5+dy*q;pixels[p+3]=255;
 }
 c.putImageData(image,0,0);
}
function bakeAtlas(volume){
 const c=newCanvas(896);c.font='102px Folio';c.textAlign='center';c.fillStyle='#fff';
 for(let j=0;j<49;j++)c.fillText(letters[j],(j%7)*128+64,896-128*Math.floor(j/7)-30);
 if(volume)distanceAtlas(c);
 return tex(c,false,false,1);
}
function homes(faces){
 const rng=seed(837435),map=new Float32Array(population*4),src=new Float32Array(population*4),axis=new Float32Array(population*4);
 const weighted=[],cdf=[];let area=0;
 for(const f of faces){
   if(Math.abs(f.matrix.elements[13])>16||f.matrix.elements[14]<-60)continue;
   area+=Math.pow(f.area,.728)*(f.matrix.elements[14]>4?3:1);weighted.push(f);cdf.push(area);
 }
 const p=V(),n=V();
 for(let id=0;id<population;id++){
   const u=area*rng();let a=0,b=cdf.length-1;
   while(a<b){const mid=(a+b)>>1;if(cdf[mid]<=u)a=mid+1;else b=mid}
   const obj=weighted[a],M=obj.matrix.elements,{w,h,d}=obj;
   const value=rng()*(w*d+w*h+d*h),sgn=rng()<.5?1:-1;
   const cell=id<4096?.157:.078;
   const sample=len=>{const size=Math.max(1,Math.round(len/cell));return (Math.floor(rng()*size)+.5)/size-.5};
   p.set(sample(w),sample(h),sample(d));
   let offset;
   if(value<w*h){p.z=sgn*.5;offset=8}
   else if(value<w*h+w*d){p.y=sgn*.5;offset=4}
   else{p.x=sgn*.5;offset=0}
   n.set(M[offset],M[offset+1],M[offset+2]).normalize().multiplyScalar(sgn);
   p.applyMatrix4(obj.matrix).addScaledVector(n,.013);
   const birth=obj.birth+(rng()-.5)*.341;
   const index=id*4;
   map[index]=p.x*S;map[index+1]=H+p.y*S;map[index+2]=(p.z-FRONT)*S;map[index+3]=birth;
   const x=(rng()>.5?1:-1)*(.31+1.72*rng()),z=-1.009+Math.floor(rng()*22)*.103;
   src[index]=x;src[index+1]=pageY(x,z);src[index+2]=z;
   src[index+3]=Math.min(birth-3.14,2.863+Math.pow(rng(),.551)*7.62+(id>4096?1:0));
   axis[index]=n.x;axis[index+1]=n.y;axis[index+2]=n.z;axis[index+3]=id;
 }
 const data=buffer=>{
   const m=new T.DataTexture(buffer,width,height,T.RGBAFormat,T.FloatType);m.needsUpdate=true;return m;
 };
 return {origins:data(src),targets:data(map),axis};
}
export function murmuration(owner,renderer,faces,quality){
 const initial=homes(faces);
 const state=new T.WebGLRenderTarget(width,height,{count:2,type:T.HalfFloatType,depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter});
 const mat=new T.ShaderMaterial({
   uniforms:{homeMap:U(initial.origins),destinationMap:U(initial.targets),clock:filmTime},
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:compute,glslVersion:T.GLSL3,depthWrite:false,depthTest:false
 });
 const sim=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const quad=mesh(sim,new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;
 const volume=quality==='ultra';
 const uniforms={positions:U(state.textures[0]),velocities:U(state.textures[1]),uT:filmTime,glyphAtlas:U(bakeAtlas(volume))};
 const solid=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs});
 const lod=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:volume?T.FrontSide:T.DoubleSide,defines:volume?{SIGNED_VOLUME:1}:{VELLUM_LOD:1}});
 const solids=[];
 function instances(geometry,material,start,count){
   const inst=new T.InstancedBufferGeometry();inst.index=geometry.index;inst.attributes={...geometry.attributes};
   inst.setAttribute('axis',new T.InstancedBufferAttribute(initial.axis.subarray(start*4,(start+count)*4),4));
   inst.instanceCount=count;
   const m=mesh(owner,inst,material);m.frustumCulled=false;return m;
 }
 const cast='АЖВКФМЛШЭТРБXGEQYUNSRWAKHCLTDIOP';
 for(let j=0;j<32;j++)solids.push(instances(glyph(cast[j],.152),solid,j*128,128));
 const proxy=volume?new T.BoxGeometry(1.11,1.11,.16):new T.PlaneGeometry(1.11,1.11);
 const small=instances(proxy,lod,4096,population-4096);
 return function update(t,fast){
   owner.visible=t>2.84&&t<28.32;
   if(!owner.visible)return 0;
   const hi=quality!=='low'&&!fast;
   for(const [index,o] of solids.entries())o.geometry.instanceCount=hi?128:47;
   const total=hi?(t>11.05?population:24576):8192;
   small.geometry.instanceCount=total-4096;
   state.scissorTest=true;state.scissor.set(0,0,width,Math.ceil(total/width));
   renderer.setRenderTarget(state);renderer.render(sim,camera);renderer.setRenderTarget(null);
   // Submitted instances, not a count of visible pixels or active particles.
   return small.geometry.instanceCount+solids.length*(hi?128:47);
 };
}
