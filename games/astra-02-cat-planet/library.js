import * as T from 'three';
import {V,seeds,cos,sin,exp,min,max,PI,TAU,clamp} from './shapes.js';

// A periodic density brick. Each voxel belongs to an individual curved fibre,
// not an independent noise test. Mips integrate the subpixel cuticle pattern.
function pile(){
 const rng=seeds(2333511),d=128,h=32,voxels=new Uint8Array(d*d*h);
 for(let i=0;i<9400;i++){
  const x=d*rng(),y=d*rng(),r=.42+1.2*rng(),a=rng()*TAU,len=.32+.68*rng(),phase=rng()*TAU;
  for(let k=0;k<h*len;k++){
   const t=k/(h*len),ox=x+3.26*t*cos(a)+1.8*t*t,oy=y+2.49*t*sin(a)+.68*sin(phase+t*4);
   const ix=Math.floor(ox),iy=Math.floor(oy);
   for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++){
    const xx=ix+j-ox,yy=iy+l-oy,f=clamp(1-(xx*xx+yy*yy)/(r*(1.1-t*.68)));
    const q=((k*d+((iy+l)&127))*d+((ix+j)&127));
    voxels[q]=max(voxels[q],f*255)
   }
  }
 }
 const map=new T.Data3DTexture(voxels,d,d,h);
 map.format=T.RedFormat;map.wrapS=map.wrapT=T.RepeatWrapping;map.wrapR=T.ClampToEdgeWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}
// A low-resolution radiance dome convolved over roughness via the native r187 PMREM generator.
function studio(renderer){
 const w=384,h=192,raw=new Uint16Array(w*h*4),k1=V(-.52,.53,.53).normalize(),k2=V(.82,.5,-.19).normalize();
 const k3=V(-.61,.36,-.54).normalize(),f=T.DataUtils.toHalfFloat;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=TAU*((i+.5)/w-.5),b=PI*((j+.5)/h-.5);
  const v=V(cos(a)*cos(b),sin(b),sin(a)*cos(b));
  const u=exp(11*(v.dot(k1)-1)),blue=exp(31*(v.dot(k3)-1)),orange=exp(64*(v.dot(k2)-1));
  const rim=(.6+.41*v.y)*(.75+.23*v.z);
  const index=(j*w+i)*4;
  raw[index]=f(.044*rim+.282*u+1.8*blue+9.8*orange);
  raw[index+1]=f(.058*rim+.305*u+2.36*blue+4.23*orange);
  raw[index+2]=f(.171*rim+.451*u+6.29*blue+1.38*orange);
  raw[index+3]=f(1);
 }
 const source=new T.DataTexture(raw,w,h,T.RGBAFormat,T.HalfFloatType);
 source.mapping=T.EquirectangularReflectionMapping;source.needsUpdate=true;
 const baker=new T.PMREMGenerator(renderer);const result=baker.fromEquirectangular(source);
 baker.dispose();source.dispose();return result.texture;
}
export async function assets(renderer,quality){
 const loader=new T.TextureLoader(),maps={};
 const jobs=['face','mantle','brush','soft','vapor','grains','iris','spiral','dust'].map(async k=>{
  const tex=await loader.loadAsync('./maps/'+k+'.webp');
  tex.name=k;tex.wrapS=T.RepeatWrapping;tex.wrapT=['iris','dust','spiral'].includes(k)?T.ClampToEdgeWrapping:T.RepeatWrapping;
  if(!['vapor','grains'].includes(k))tex.colorSpace=T.SRGBColorSpace;
  if(['face','mantle','brush'].includes(k))tex.anisotropy=quality==='ultra'?8:quality==='high'?4:2;
  maps[k]=tex;
 });
 maps.pile=pile();maps.env=studio(renderer);
 await Promise.all(jobs);return maps;
}
export function softShadows(renderer,scene,quality){
 const size=quality==='ultra'?2048:quality==='low'?768:1280;
 const rt=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)});
 const cam=new T.OrthographicCamera(-4.6,4.6,4.6,-4.6,.35,18.5);
 cam.position.set(-5.48,6.96,4.92);cam.lookAt(0,0,.31);cam.updateMatrixWorld();
 const sm=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const simple=new T.MeshDepthMaterial({side:T.DoubleSide});
 const uniforms={shadowMatrix:{value:sm},shadowMapSun:{value:rt.depthTexture}};
 let baked=false;
 return {uniforms,bake(){
  if(baked)return;cam.layers.set(1);
  scene.overrideMaterial=simple;renderer.setRenderTarget(rt);renderer.clear();
  renderer.render(scene,cam);renderer.setRenderTarget(null);scene.overrideMaterial=null;baked=true;
 }}
}
