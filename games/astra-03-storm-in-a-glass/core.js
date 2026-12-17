import * as T from "./vendor/three.js";
export const tau=Math.PI*2, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), A=16/9;
export const mix=(a,b,k)=>a+(b-a)*k, sat=x=>Math.max(0,Math.min(x,1)), S=(a,b,t)=>{const x=sat((t-a)/(b-a));return x*x*(3-2*x)};
export const rand=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
export const uniforms=values=>Object.fromEntries(Object.entries(values).map(([k,v])=>[k,{value:v}]));
export function path(t,keys){
  const n=keys.length-1;
  let j=0;while(j<n-1&&keys[j+1][0]<t) j++;
  const a=keys[j],b=keys[j+1],c=keys[Math.max(j-1,0)],d=keys[Math.min(j+2,n)],dt=b[0]-a[0],u=sat((t-a[0])/dt);
  return a.map((v,i)=>{
    const k=(b[i]-a[i])/dt;
    function tangent(f,h){return f*h>0 ? 2*f*h/(f+h):0}
    const m=tangent(k,(a[i]-c[i])/(a[0]-c[0]||1)),o=tangent(k,(d[i]-b[i])/(d[0]-b[0]||1));
    return mix(v,b[i],u*u*(3-2*u))+u*(1-u)*((1-u)*m-u*o)*dt;
  }).slice(1);
}
export const strikes=[.25,.71,1.02,4.65,7.4,7.74,10.82,13.63,15.95,16.27,18.91,20.25,20.55,24.85,25.14,27.6,30.26,30.61,33.53,34.15,36.48,39.23,41.38,43.4,45.45,46.2,47.63,49.01,51.16,52.86,53.51];
export function cue(t){
  let flash=.0,arc=.0,idx=0;
  for(let i=0;i<strikes.length;i++){
    const f=t-strikes[i],amp=i%4===2?.56:i%5===0?1.33:1;
    if(f>=-.04&&f<1.5){
      flash+=amp*S(-.04,0,f)*Math.exp(-Math.max(0,f)*4.8)*(.84+.16*Math.cos(f*56));
      if(f<.42){arc=amp*S(-.023,.003,f)*(1-S(.07,.39,f))*(.78+.22*Math.cos(f*47));idx=i}
    }
  }
  const inner=S(14.1,16.6,t)*(1-S(47.0,49.05,t)),sub=S(36.19,36.67,t)*(1-S(44.56,44.98,t)),lift=S(53.20,54.95,t),prism=S(15.61,16.04,t)*(1-S(16.04,16.59,t))+S(47.1,47.56,t)*(1-S(47.56,47.98,t));
  return {t,flash,arc,idx,inner,sub,lift,prism,fade:1-S(53.95,54.98,t)};
}
export function mesh(g,m,parent,x=0,y=0,z=0){
  const o=new T.Mesh(g,m); o.position.set(x,y,z);parent.add(o);return o;
}
export const pbr=(color,roughness=.55,metalness=.15,x={})=>new T.MeshStandardMaterial({color,roughness,metalness,...x});
export const lit=(color,k=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(k)});
export function box(parent,m,x,y,z,w,h,d,r=0){
  return mesh(r>0?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,parent,x,y,z);
}
export function pole(p,m,x,y,z,r,h,top=r,n=14){return mesh(new T.CylinderGeometry(top,r,h,n),m,p,x,y,z)}
export function wire(p,m,a,b,r=.03,r2=r,seg=8){
  const v=V(...b).sub(V(...a)),s=V(...a).addScaledVector(v,.5),obj=pole(p,m,s.x,s.y,s.z,r,v.length(),r2,seg);
  obj.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return obj
}
export function orb(p,m,x,y,z,a,b=a,c=a,n=20){const o=mesh(new T.SphereGeometry(1,n,Math.ceil(n*.667)),m,p,x,y,z);o.scale.set(a,b,c);return o}
export function ring(p,m,x,y,z,r,b=0.02,n=48){const o=mesh(new T.TorusGeometry(r,b,8,n),m,p,x,y,z);o.rotation.x=Math.PI/2;return o}
export function lathe(p,m,x,y,z,prof,n=64){return mesh(new T.LatheGeometry(prof.map(a=>new T.Vector2(...a)),n),m,p,x,y,z)}
export function group(p,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
export function batch(p,cast=true,receive=true){
  const parts=new Map();p.updateMatrixWorld(true);
  const inv=p.matrixWorld.clone().invert();
  p.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return;
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    if(!parts.has(o.material))parts.set(o.material,[]);
    parts.get(o.material).push(g)
  });
  p.clear();
  for(const [m,geos]of parts){
    const g=T.mergeGeometries(geos),o=mesh(g,m,p);o.castShadow=cast&&!m.transparent;o.receiveShadow=receive;
    geos.forEach(a=>a.dispose())
  }
  return p;
}
export function canvasTex(w,h,paint,srgb=false,repeat=true){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  paint(c.getContext("2d"),w,h);
  const t=new T.CanvasTexture(c);
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
  return t;
}
export function target(w,h,depth=false){
  const r=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:depth,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  if(depth)r.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
  return r
}
export const qVS=`varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function pass(frag,u={},props={}){
  const m=new T.ShaderMaterial({vertexShader:qVS,fragmentShader:frag,uniforms:u,depthTest:false,depthWrite:false,...props});
  const o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.frustumCulled=false;
  o.renderOrder=-10000;return o
}
export const common=`
uniform float t,flash,arc,inner,sub,prism;
uniform sampler2D noiseMap;
float sat(float a){return clamp(a,0.,1.);}
float hash(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 p){return texture2D(noiseMap,p).r;}
float sq(float x){return x*x;}
const float pi=3.14159265;
`;
export function noiseTex(size=512){
  const random=rand(9205),bytes=new Uint8Array(size*size*4),grid=Float32Array.from({length:size*size},()=>random());
  const at=(x,y)=>grid[(x&(size-1))+size*(y&(size-1))];
  function perlin(x,y,oct){
    const ix=x>>oct,iy=y>>oct,fx=(x/(1<<oct))-ix,fy=(y/(1<<oct))-iy;
    return mix(mix(at(ix,iy),at(ix+1,iy),S(0,1,fx)),mix(at(ix,iy+1),at(ix+1,iy+1),S(0,1,fx)),S(0,1,fy))
  }
  for(let y=0,j=0;y<size;y++)for(let x=0;x<size;x++,j+=4){
    const a=perlin(x,y,6),b=perlin(x,y,5),c=perlin(x,y,4),d=perlin(x,y,3),e=perlin(x,y,2),f=perlin(x,y,1),g=at(x,y);
    bytes[j]=255*(a*.463+b*.24+c*.14+d*.08+e*.045+f*.022+g*.01);
    bytes[j+1]=255*(.36*c+.24*d+.18*e+.15*f+.07*g);
    bytes[j+2]=255*(.43*e+.34*f+.23*g);
    bytes[j+3]=255*g;
  }
  const tex=new T.DataTexture(bytes,size,size);tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex
}
