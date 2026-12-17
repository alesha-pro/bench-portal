import {T, U, V, filmTime, group, SECS, clamp, ease} from './common.js';
import {setLens} from './camera.js';
import {surfaceTextures} from './artwork.js';
import {environment,lens} from './lens.js';
import {desk} from './desk.js';
import {archive} from './archive.js';
import {murmuration} from './murmuration.js';
import {air,flyingBooks} from './air.js';
import {Score} from './score.js';

const params=new URLSearchParams(location.search);
const quality=['low','ultra'].includes(params.get('quality'))?params.get('quality'):'high';
const fixed=params.has('t')||params.get('capture')==='1';
const canvas=document.querySelector('canvas'),stage=document.querySelector('main'),panel=document.querySelector('#panel'),start=document.querySelector('#start-btn'),hud=document.querySelector('#hud');
if(fixed)panel.hidden=true;

async function run(){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false,preserveDrawingBuffer:fixed});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.info.autoReset=false;
 const context=renderer.getContext();
 if(!context.getExtension('EXT_color_buffer_float'))throw new Error('Требуется WebGL2 с поддержкой HDR.');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,16/9,.003,90);
 const earlier=camera.clone();
 scene.background=new T.Color(.012,.006,.003);scene.environment=environment(renderer,quality).texture;scene.environmentIntensity=.58;
 scene.fog=new T.FogExp2(new T.Color(.009,.004,.003),.074);
 const post=lens(renderer,quality);
 const outer=group(scene),inner=group(scene),flock=group(scene);
 const textures=surfaceTextures();
 const folio=desk(outer,quality,textures,post.inputs);
 const library=archive(inner,textures,quality);
 const dust=air(scene),books=flyingBooks(inner,textures);
 const swarm=murmuration(flock,renderer,library.faces,quality);
 library.faces.length=0;
 const score=new Score();
 const preparation=fixed?null:score.prepare().catch(e=>console.warn('Web Audio:',String(e)));
 let mode=fixed?'still':'ready',time=0,fps=0,scale=1,errorBudget=0,lastStamp=0,started=0;
 let nextFrame=0,actors=0;
 const samples=[];
 const size=()=>{
   const rect=stage.getBoundingClientRect();
   const dpr=fixed?1:Math.min(2,window.devicePixelRatio||1);
   const limit=fixed?4096:quality==='ultra'?2560:quality==='high'?1920:1280;
   const w=Math.round(Math.min(rect.width*dpr,limit)*scale),h=Math.round(w*9/16);
   renderer.setSize(w,h,false);post.resize(w,h);
 };
 function paint(t){
   time=clamp(t,0,SECS);filmTime.value=time;
   const fast=scale<.82;
   renderer.info.reset();
   let state=setLens(camera,time,false);
   const nesting=time>=42.75&&time<=47.34;
   library.tick(time,camera,post.viewport);
   books(time,camera);dust(time,post.viewport.y,time>=16.5);
   actors=swarm(time,fast);
   const amt=ease(14.7,18.2,time);
   scene.background.setRGB(.005+.004*amt,.002+.026*amt,.003+.038*amt);
   scene.fog.color.copy(scene.background);scene.fog.density=.048+.73*ease(12.9,16.85,time)+2.776*ease(16.87,18.32,time);
   if(nesting){
     outer.visible=false;
     renderer.setRenderTarget(post.portal);renderer.render(scene,camera);
     renderer.setRenderTarget(null);
   }
   if(time>=42.75){inner.visible=false;state=setLens(camera,time,true);dust(time,post.viewport.y,false);scene.background.setRGB(.005,.002,.003);scene.fog.color.copy(scene.background);scene.fog.density=.048}
   folio(time,camera);
   setLens(earlier,Math.max(0,time-.0104),time>=42.75);
   post.render(scene,camera,state,time,fast,earlier);
   if(!hud.hidden)hud.textContent='t  '+time.toFixed(2)+' / '+SECS+'\nFPS  '+fps.toFixed(1)+'\n'+canvas.width+' × '+canvas.height+'  '+quality+'\n'+renderer.info.render.calls+' draws\n'+renderer.info.render.triangles.toLocaleString('ru')+' tris';
 }
 function loop(now){
   if(mode!=='playing')return;
   const dt=Math.max(.001,(now-lastStamp)*.001);lastStamp=now;
   samples.push(now);
   while(samples.length>2&&now-samples[0]>937)samples.shift();
   fps=samples.length>1?(samples.length-1)*1000/Math.max(.1,now-samples[0]):0;
   if(dt>.028)errorBudget+=1;else errorBudget=Math.max(0,errorBudget-1);
   if(errorBudget>11&&scale>.576&&!fixed){
     scale=Math.max(.57,scale*.78);errorBudget=0;size();
   }
   paint(score.time??(now-started)*.001);
   if(time>=SECS){mode='end';score.stop();panel.hidden=false;start.textContent='Повторить';return;}
   nextFrame=requestAnimationFrame(loop);
 }
 function play(t=0){
   cancelAnimationFrame(nextFrame);
   mode='playing';panel.hidden=true;score.start(t);fps=0;samples.length=0;
   time=t;
   started=performance.now()-1000*t;lastStamp=performance.now()-16;
   nextFrame=requestAnimationFrame(loop);
 }
 function pause(){
   if(mode==='playing'){cancelAnimationFrame(nextFrame);mode='paused';score.pause()}
   else if(mode==='paused')play(time);
   else if(mode!=='still')play();
 }
 start.addEventListener('click',()=>play());
 canvas.addEventListener('click',()=>{if(!fixed)pause()});
 window.addEventListener('keydown',e=>{
   if(e.repeat)return;
   if(e.code==='KeyR')play();
   if(e.code==='Space'){e.preventDefault();pause()}
   if(e.code==='KeyH'){hud.hidden=!hud.hidden;paint(time)}
 });
 window.addEventListener('resize',()=>{size();paint(time)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()});
 await post.ready;
 size();
 paint(fixed?Number(params.get('t')||0):7.21);
 context.flush();
 stage.classList.add('rendered');
 window.renderScore=()=>score.export();
 window.renderFrame=async(n,fps=30)=>{
   cancelAnimationFrame(nextFrame);score.pause();mode='still';panel.hidden=true;
   paint(n/fps);context.finish();return time;
 };
 window.advanceTime=ms=>{panel.hidden=true;paint(time+ms*.001)};
 window.render_game_to_text=()=>JSON.stringify({mode,time,quality,fps,size:[canvas.width,canvas.height],counters:renderer.info.render,room:inner.visible,book:outer.visible,swarm:flock.visible,actors,capacity:524288,audio:score.mode||'off',coordinateSystem:'Y up; table XZ; reader at positive Z',eye:camera.position.toArray()});
 await preparation;
 window.frameReady=true;
 start.disabled=false;start.textContent='Старт';
}
try{
 await Promise.all([document.fonts.load('24px Folio','Библиотека'),document.fonts.load('24px Folio','Garamond')]);
 await run();
}catch(error){
 console.error(error);window.fail=String(error);
 panel.hidden=false;start.textContent='Повторить';start.disabled=false;
 document.querySelector('#help').textContent='Не удалось запустить WebGL2. Обновите страницу или включите аппаратное ускорение.';
 start.onclick=()=>location.reload();
}
