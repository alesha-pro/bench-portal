import * as T from 'three';
import {timeline,dolly} from './motion.js';
import {roughNoise,pmrem} from './kit.js';
import {makeCar} from './car.js';
import {makeThroat} from './throat.js';
import {makeWhale} from './humpback.js';
import {makeSky} from './sky.js';
import {makeTrain} from './line.js';
import {makeTide} from './tide.js';
import {makeFinish} from './finish.js';

export async function build(canvas,quality,recording){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,preserveDrawingBuffer:recording,powerPreference:'high-performance'});
  renderer.info.autoReset=false;
  renderer.setClearColor(0x020609);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,16/9,.02,4000);
  const U={};
  for(const k of ['t','eye','flicker','water','jaw','lead','scroll','nose'])U[k]={value:0};
  U.grainMap={value:roughNoise()};U.studio={value:pmrem(renderer)};
  const refl=[0,1].map(()=>new T.WebGLRenderTarget(160,90,{type:T.HalfFloatType}));
  U.leftGlass={value:refl[0].texture};U.rightGlass={value:refl[1].texture};
  const floorGlass=new T.WebGLRenderTarget(160,90,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
  U.floorGlass={value:floorGlass.texture};
  U.floorVisible={value:0};
  const car=makeCar(U,scene),throat=makeThroat(U,scene),whale=makeWhale(U,scene);
  const shade=new T.WebGLRenderTarget(768,4096,{depthTexture:new T.DepthTexture(768,4096,T.UnsignedIntType)});
  const topCam=new T.OrthographicCamera(-1.58,1.58,9.6,-9.6,.01,2.46);
  topCam.position.set(0,2.19,-7.65);topCam.up.set(0,0,-1);topCam.lookAt(0,0,-7.65);topCam.updateMatrixWorld();
  const shadowMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});
  const objects=[];
  car.layer.traverse(o=>{if(o.isMesh){objects.push([o,o.material]);o.material=shadowMaterial;}});
  renderer.setRenderTarget(shade);renderer.render(car.layer,topCam);
  objects.forEach(([o,m])=>o.material=m);renderer.setRenderTarget(null);
  U.shade={value:shade.depthTexture};U.shadeUV={value:new T.Matrix4().multiplyMatrices(topCam.projectionMatrix,topCam.matrixWorldInverse)};
  const sky=makeSky(U,scene,quality),train=makeTrain(U,scene),tide=makeTide(U,scene);
  const finish=makeFinish(U,renderer,scene,cam,quality);
  await finish.ready;
  const reflectCam=cam.clone();
  function reflect(s){
    reflectCam.copy(cam);
    if(s===2){
      U.floorGlass.value=null;
      reflectCam.position.y=-cam.position.y;
      reflectCam.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z,'YXZ');
    }else{
      reflectCam.position.x=2*s*1.397-cam.position.x;
      reflectCam.rotation.set(cam.rotation.x,-cam.rotation.y,-cam.rotation.z,'YXZ');
    }
    reflectCam.updateMatrixWorld();
    U.mirror.value=s;
    renderer.setRenderTarget(s===2?floorGlass:refl[s===1?1:0]);renderer.render(car.layer,reflectCam);
    U.mirror.value=0;U.floorGlass.value=floorGlass.texture;
  }
  function render(t){
    renderer.info.reset();
    const state=timeline(t);
    for(const k in state)U[k==='open'?'jaw':k].value=state[k];
    const focal=dolly(cam,t);
    for(const s of [car,throat,whale,sky,train,tide])s.update(state);
    U.floorVisible.value=car.windows.visible&&Math.abs(cam.rotation.y)<.98?1:0;
    if(car.windows.visible){
      if(cam.rotation.y>-.73)reflect(-1);
      reflect(1);
      if(U.floorVisible.value)reflect(2);
    }
    sky.render(renderer,cam);
    finish.draw(t,focal);
  }
  function resize(w,h,scale=1){
    renderer.setSize(w,h,false);
    const mult=quality==='ultra'?1.5:1;
    w=Math.round(w*mult*scale);h=Math.round(h*mult*scale);
    finish.resize(w,h,quality!=='low'&&scale>.59);
    for(const rt of refl)rt.setSize(Math.round(w*.446),Math.round(h*.446));
    floorGlass.setSize(Math.round(w*.31),Math.round(h*.31));
    sky.resize(w,h);
  }
  return {render,resize,renderer};
}
