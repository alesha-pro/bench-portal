import * as T from './vendor/three.module.js';
import {ASPECT,SECONDS,clamp,shot,U,well} from './timeline.js';
import {target,optics} from './optics.js';
import {noiseMap,signage,ringCity,rooms} from './maps.js';
import {build,sky} from './city.js';
import {wet} from './street.js';
import {soundtrack} from './sound.js';
import {motion} from './streams.js';
import {sun} from './shadows.js';
import {transit} from './transit.js';
import {streets} from './falling.js';
import {eddies} from './eddies.js';
const $=id=>document.getElementById(id);
const args=new URLSearchParams(location.search),capture=args.get('capture')==='1',still=args.has('t');
const quality=['low','high','ultra'].includes(args.get('quality'))?args.get('quality'):'high';
const ui=$('cover'),screen=$('film'),button=$('start'),label=$('label'),debug=$('debug');
if(still||capture)ui.hidden=true;
async function init(){
 const sound=soundtrack(),scoreReady=(!capture&&!still)?sound.prepare():Promise.resolve();
 const renderer=new T.WebGLRenderer({canvas:screen,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:capture||still});
 renderer.autoClear=true;renderer.info.autoReset=false;
 renderer.setClearColor(0x000000,1);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,ASPECT,.088,2100);
 const mirrorCam=cam.clone(),lastCam=cam.clone(),frame=target(1,1,true),mirror=target(1,1,true);
 const u=U({t:0,phase:0,well,radius:.1,rotation:0,tilt:0,lensFocus:35,wellDist:300,hole:new T.Vector2(.5,.7),pix:new T.Vector2(1/1280,1/720),
   lightM:new T.Matrix4(),occluders:null,invVP:new T.Matrix4(),prevVP:new T.Matrix4(),eyeWorld:cam.position,
   noiseTex:noiseMap(),roomAtlas:rooms(),adsV:signage(true),adsH:signage(false),skyline:ringCity(),envLight:null,mirror:mirror.texture,budget:quality==='low'?.55:1});
 const ibl=sky(scene,u,renderer);
 const {parts,towers}=build(scene,u),ground=wet(scene,u);
 const blockerMap=sun(renderer,parts,u);
 const setMotion=motion(scene,u,towers);
 const traffic=transit(scene,u),grid=streets(scene,u),lift=eddies(scene,u);
 const post=optics(renderer,u,frame,cam);
 await post.ready;
 let w,h,auto=1;
 function resize(){
   const ratio=Math.min(2,devicePixelRatio||1);
   const limit=quality==='low'?1280:quality==='ultra'?3840:2304;
   w=Math.max(16,Math.round(Math.min(limit,screen.clientWidth*ratio)*auto/16)*16);
   h=Math.round(w/ASPECT);
   renderer.setSize(w,h,false);
   const ss=quality==='ultra'?1.33:1;
   const a=Math.round(w*ss),b=Math.round(h*ss);
   u.pix.value.set(1/a,1/b);
   frame.setSize(a,b);post.resize(a,b);
   const refl=quality==='low'?.46:.69;
   mirror.setSize(Math.round(a*refl),Math.round(b*refl));
 }
 resize();
 let time=+args.get('t')||0,fps=0,mode=capture?'capture':still?'still':'cover';
 function render(t){
   time=clamp(t,0,SECONDS);
   renderer.info.reset();
   shot(Math.max(0.,time-1/68),lastCam,u);
   u.prevVP.value.multiplyMatrices(lastCam.projectionMatrix,lastCam.matrixWorldInverse);
   shot(time,cam,u);
   u.invVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
   setMotion(time);traffic(time);grid(time);lift(time);
   const street=time<18.5;
   for(const [n,part] of Object.entries(parts))part.visible=street||['block','far','drum','taper','panel'].includes(n);
   parts.far.visible=time>11.4||u.budget.value>.7;
   if(time<46.8){
     if(street){
       mirrorCam.copy(cam);
       mirrorCam.position.y=-cam.position.y;mirrorCam.rotation.x*=-1;mirrorCam.rotation.z*=-1;mirrorCam.updateMatrixWorld(true);
       const mini=u.budget.value<.7;
       if(mini){parts.block.visible=parts.drum.visible=parts.taper.visible=false;}
       ground.visible=false;renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam);
       if(mini){parts.block.visible=parts.drum.visible=parts.taper.visible=true;}
     }
     ground.visible=street;
     renderer.setRenderTarget(frame);renderer.render(scene,cam);
   }
   post.render();
   if(!debug.hidden)debug.textContent=time.toFixed(2)+' / '+SECONDS+' s     '+fps.toFixed(1)+' FPS\n'+w+' × '+h+'    '+renderer.info.render.calls+' draws    '+renderer.info.render.triangles+' triangles';
 }
 let raf=0,epoch=0,report=0,num=0;
 const now=()=>performance.now()*.001;
 function tick(){
   if(mode!=='playing')return;
   let current=now(),next=sound.time()??(current-epoch);num++;
   if(current-report>1.15){
     fps=num/(current-report); report=current; num=0;
     if(fps<33 && auto>.62 && current-epoch>2 && !capture){
       auto=Math.max(.62,auto*.81);resize();u.budget.value=.55;
     }
   }
   render(next);
   if(time>=SECONDS){
     mode='end';document.body.classList.remove('playing');ui.classList.add('ended');ui.hidden=false;label.textContent='Повторить';return;
   }
   raf=requestAnimationFrame(tick);
 }
 function start(){
   cancelAnimationFrame(raf);
   sound.start();mode='playing';ui.hidden=true;ui.classList.remove('ended');document.body.classList.add('playing');
   time=0;epoch=report=now();num=0;
   tick();
 }
 function pause(){
   if(mode==='playing'){cancelAnimationFrame(raf);mode='paused';sound.pause();document.body.classList.remove('playing');}
   else if(mode==='paused'){mode='playing';sound.resume();document.body.classList.add('playing');epoch=now()-time;report=now();num=0;tick();}
   else if(mode==='cover'||mode==='end')start();
 }
 button.onclick=start;
 screen.addEventListener('click',()=>{if(mode==='playing'||mode==='paused')pause();});
 window.addEventListener('keydown',e=>{
   if(e.repeat)return;
   if(e.code==='KeyH'){debug.hidden=!debug.hidden;if(mode!=='playing')render(time);}
   else if(e.code==='KeyR')start();
   else if(e.code==='Space'){e.preventDefault();pause();}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause();});
 window.addEventListener('resize',()=>{resize();if(mode!=='playing')render(time);});
 window.renderFrame=async(n,fps=30)=>{
   if(mode==='playing')pause();mode='capture';ui.hidden=true;render(n/fps);
   renderer.getContext().finish();
 };
 window.advanceTime=ms=>window.renderFrame(time+ms/1000,1);
 window.render_game_to_text=()=>JSON.stringify({mode,time,audio:sound.state(),quality,fps,width:w,height:h,draw:renderer.info.render,hero:towers.length,hole:u.hole.value,position:cam.position});
 window.simulateInput=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}));
 if(!capture)render(still?time:0);
 await scoreReady;
 label.textContent='Старт';button.disabled=false;
 window.ready=true;
}
try{await document.fonts.load('700 42px Meridian');await init();}
catch(e){console.error(e);ui.hidden=false;$('error').hidden=false;$('error').textContent='Не удалось запустить сцену. Нужен WebGL 2 с аппаратным ускорением.';window.launchError=String(e);}
