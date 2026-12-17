import * as T from 'three';
import {duration,clamp,pose} from './core.js';
import {world} from './world.js';
import {prepare} from './score.js';
const $=s=>document.querySelector(s),gate=$('#gate'),start=$('#start-btn'),debug=$('#debug'),film=$('#film');
const args=new URLSearchParams(location.search),capture=args.get('capture')==='1',still=args.has('t'),q=args.get('quality')||'high';
const quality=q==='low'?0:q==='ultra'?2:1, camera=new T.PerspectiveCamera(45,16/9,.001,17);
let scale=1,playing=false,mode=still?'still':capture?'capture':'cover',t=still?clamp(+args.get('t'),0,duration):0,now=0,last=0,fps=0,frames=0,audio=null;
gate.hidden=capture||still;
if(!film.getContext('webgl2',{preserveDrawingBuffer:capture||still,powerPreference:'high-performance',antialias:false,alpha:false})){
 $('#hint').textContent='Для просмотра нужен WebGL 2';start.hidden=true;gate.hidden=false;
 throw new Error('This film requires WebGL 2');
}
const music=still||capture?null:prepare();
const renderer=new T.WebGLRenderer({canvas:film,antialias:false,preserveDrawingBuffer:capture||still,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;
const scene=world(renderer,camera,quality);
await scene.ready;
function resize(){
 let h=Math.round(Math.min(quality===2?2160:quality===0?720:1080,film.clientHeight*Math.min(devicePixelRatio,2))*scale);
 let w=Math.round(h*16/9);renderer.setSize(w,h,false);scene.resize?.(w,h,scale);
}
function draw(s){
 t=clamp(s,0,duration);let lens=pose(camera,t);
 renderer.info.reset();scene.render(t,lens);
 debug.value=t.toFixed(2)+' s   '+Math.round(fps)+' FPS   '+q+' '+film.width+'×'+film.height+'   '+renderer.info.render.calls+' draws   '+renderer.info.render.triangles+' tris';
}
window.render_game_to_text=()=>JSON.stringify({mode,time:t,duration,quality:q,scale,fps,hidden:debug.hidden,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,camera:camera.position.toArray(),textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries,audio:audio?.current()??null});
window.renderFrame=async(n,fps=30)=>{draw(n/fps);if(capture)renderer.getContext().finish();return true};
window.advanceTime=function(ms){draw(t+ms/1000);now=performance.now()-t*1000;if(playing&&t<duration)audio?.play(t)};
let token=0;
function loop(sign){
 if(!playing||token!==sign)return;
 let a=performance.now();frames++;
 if(a-last>700){fps=frames*1000/(a-last);frames=0;last=a;
   if(fps<34&&scale>.62&&t>1.5){scale=Math.max(.6,scale*.83);resize()}
 }
 draw(audio?.current()??(a-now)/1000);
 if(t<duration)requestAnimationFrame(()=>loop(sign));
 else {playing=false;audio?.stop();mode='end';gate.hidden=false;gate.classList.add('end');start.textContent='Повторить';document.body.classList.remove('running')}
}
function play(from=0){
 try{audio?.play(from)}catch(e){audio=null;$('#hint').textContent='00:54 · БЕЗ ЗВУКА'}
 token++;playing=true;mode='play';gate.hidden=true;frames=0;last=performance.now();now=last-from*1000;
 document.body.classList.add('running');loop(token);
}
function toggle(){
 if(playing){playing=false;audio?.stop();mode='pause';token++;document.body.classList.remove('running')}
 else play(mode==='pause'?t:0)
}
start.onclick=()=>play();
film.onclick=()=>{if(mode==='pause'||playing)toggle()};
window.onkeydown=e=>{
 if(e.repeat||!window.appReady)return;
 if(e.code==='KeyH')debug.hidden=!debug.hidden;
 if(e.code==='KeyR')play();
 if(e.code==='Space'){e.preventDefault();toggle()}
};
window.onresize=()=>{resize();draw(t)};
resize();draw(t);
if(music)audio=await music;
start.disabled=false;start.textContent='Старт';window.appReady=true;
