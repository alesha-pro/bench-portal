import * as T from './lib/three.js';
import {V,LENGTH,positionCamera,smooth,pulse} from './timeline.js';
import {Loom,seed,mycelium} from './loom.js';
import {cathedral} from './cathedra.js';
import {heart,HEART} from './heart.js';
import {materials,uniforms,floorMesh,dust} from './materials.js';
import {Lens,target,KeyLight} from './lens.js';
import {Organ} from './score.js';

const q=new URLSearchParams(location.search);
const quality=['low','high','ultra'].includes(q.get('quality'))?q.get('quality'):'high';
const capture=q.has('capture'),still=q.has('t'),fixed=capture||still;
const canvas=document.querySelector('canvas'),gate=document.querySelector('main'),button=document.querySelector('button');
const debug=document.querySelector('output');
if(fixed)gate.hidden=true;
const score=fixed?null:new Organ();
const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:fixed,powerPreference:'high-performance'});
renderer.autoClear=true;renderer.info.autoReset=false;renderer.setClearColor(0,1);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,16/9,.035,225),reflectedCam=cam.clone();
const U=uniforms(renderer),mats=materials(U),L=new Loom(scene,mats,quality==='low'?.678:1);
seed(L);mycelium(L);cathedral(L);heart(L);
const plane=floorMesh(U),motes=dust(U);scene.add(plane,motes);
const lens=new Lens(renderer,U,quality),mirror=target(8,8,true);
const key=new KeyLight(U,quality);
const env=new T.WebGLCubeRenderTarget(quality==='ultra'?512:256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const cube=new T.CubeCamera(.12,165,env);
cube.position.copy(HEART);scene.add(cube);U.uHall.value=env.texture;
const west=target(896,896,true,true),westEye=new T.PerspectiveCamera(44,1,.12,211);
westEye.position.set(0,8.4,52);westEye.lookAt(0,16.9,0);U.uWest.value=west.texture;
U.uReflection.value=mirror.texture;
let hallTime=-1,westReady=false,clock=0,mode=still?'still':capture?'capture':'poster';
let tic=0,last=0,avg=60,scale=quality==='ultra'?1.54:quality==='low'?.68:1;
let width=0,height=0,raf=0,interval=0,slow=0;
function resize(){
 const css=Math.min(innerWidth,innerHeight*16/9),ratio=Math.min(1.6,window.devicePixelRatio||1);
 const W=Number(q.get('width'))||Math.min(css*ratio,quality==='ultra'?2880:1920);
 width=Math.max(160,Math.round(W*scale/16)*16);height=width/16*9;
 renderer.setSize(width,height,false);
 lens.resize(width,height);
 const share=quality==='low'||scale<.7?.251:.456;
 mirror.setSize(Math.ceil(width*share),Math.ceil(height*share));
 U.uPixel.value.set(1/width,1/height);
}
resize();
function date(t){
 U.uTime.value=t;U.uInside.value=smooth(27.65,31.2,t);
 U.uMaturity.value=smooth(18.7,23.6,t);
 U.uBeat.value=pulse(t);
 L.show(t);
}
function probe(t){
 date(t);motes.visible=false;plane.visible=false;
 for(const m of L.items)if(m.userData.kind==='heart')m.visible=false;
 cube.update(renderer,scene);
 hallTime=t;
}
function westProbe(){
 date(24.6);motes.visible=false;plane.visible=false;
 for(const m of L.items)if(m.userData.kind==='heart')m.visible=false;
 renderer.setRenderTarget(west);renderer.render(scene,westEye);
 westReady=true;
}
const forward=V(0,0,0);
function draw(t){
 renderer.info.reset();
 clock=Math.min(LENGTH,Math.max(0,t));
 motes.visible=false;plane.visible=false;
 const liveCube=clock>=36.5&&quality==='ultra'&&(fixed||scale>1.);
 if(clock>=19.7&&hallTime!==39.8&&!liveCube){
  key.cast(renderer,scene,U,L,24.4);
  probe(39.8);
 }
 key.cast(renderer,scene,U,L,clock);
 if(liveCube)probe(clock);
 if(clock>=50.36&&!westReady)westProbe();
 date(clock);
 const focus=positionCamera(cam,clock);
 motes.visible=false;plane.visible=false;
 if(clock>2.02&&clock<49.45){
  reflectedCam.copy(cam);
  reflectedCam.position.y=-cam.position.y-.05;
  cam.getWorldDirection(forward);forward.y*=-1;
  reflectedCam.lookAt(forward.add(reflectedCam.position));
  reflectedCam.rotateZ(-cam.rotation.z);
  renderer.setRenderTarget(mirror);renderer.render(scene,reflectedCam);
  plane.visible=true;
 }
 motes.visible=true;
 motes.geometry.setDrawRange(0,clock<2.01?3800:scale<.5?39600:quality==='low'||scale<.73?78000:212000);
 renderer.setRenderTarget(lens.beauty);renderer.render(scene,cam);
 lens.expose(cam,focus,clock);
 if(!debug.hidden)debug.textContent=clock.toFixed(2)+' с  ·  '+avg.toFixed(1)+' FPS  ·  '+width+'×'+height+'  ·  '+Math.round(renderer.info.render.triangles/1e3)+'k';
}
function tick(now) {
 if(mode!=='run')return;
 const delta=now-last;last=now;
 if(delta>0)avg=avg*.882+.118*1000/delta;
 // Reduce backing resolution in measured steps, never time-stretch the score.
 if(!fixed&&delta>0){
  slow+=delta>24?delta:Math.max(-slow,-delta*1.61);
  if(now-interval>1350&&slow>766&&scale>.443){
   scale=Math.max(.438,scale*(delta>69?.687:.837));
   interval=now;slow=0;resize();
  }
 }
 const wallTime=(now-tic)/1000;
 draw(score?score.time(wallTime):wallTime);
 if(clock>=LENGTH){
  score?.stop();mode='finished';gate.hidden=false;gate.classList.add('again');
  button.querySelector('span').textContent='Повтор';
  document.body.classList.remove('playing');return;
 }
 raf=requestAnimationFrame(tick);
}
function start(t=0){
 if(button.disabled)return;
 cancelAnimationFrame(raf);mode='run';gate.hidden=true;
 document.body.classList.add('playing');
 score?.play(t);
 last=performance.now();tic=last-t*1000;
 interval=last;slow=0;
 raf=requestAnimationFrame(tick);
}
function toggle(){
 if(mode==='run'){mode='pause';cancelAnimationFrame(raf);score?.stop();document.body.classList.remove('playing')}
 else start(mode==='pause'?clock:0);
}
button.addEventListener('click',()=>start());
canvas.addEventListener('pointerup',()=>{if(mode==='run'||mode==='pause')toggle()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!fixed&&mode==='run')toggle()});
addEventListener('resize',()=>{resize();draw(clock)});
addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.code==='KeyH'){debug.hidden=!debug.hidden;draw(clock)}
 if(e.code==='KeyR')start();
 if(e.code==='Space'){e.preventDefault();toggle()}
});
window.render_game_to_text=()=>JSON.stringify({mode,t:clock,fps:avg,quality,width,height,scale,audio:score?.audio?.state||'idle',sound:Boolean(score?.source),triangles:renderer.info.render.triangles,geometry:L.total,calls:renderer.info.render.calls,eye:cam.position.toArray()});
window.renderFrame=async(n,fps=30)=>{
 if(fps<=0)throw new RangeError('fps');
 cancelAnimationFrame(raf);score?.stop();mode='capture';gate.hidden=true;
 draw(n/fps);renderer.getContext().finish();
 return clock;
};
window.advanceTime=async ms=>window.renderFrame(clock+ms/1000,1);
await lens.loading;
if(!fixed){
 const warmup=renderer.extensions.has('KHR_parallel_shader_compile')
   ?renderer.compileAsync(scene,cam)
   :renderer.compile(scene,cam);
 await Promise.all([score.ready,warmup]);
 draw(0);
}else if(still)draw(Number(q.get('t')));
button.disabled=false;document.documentElement.dataset.ready='true';
button.querySelector('span').textContent='Старт';
window.ready=true;
