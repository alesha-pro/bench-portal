import * as T from 'three';
import {V,ss,clamp} from './shapes.js';
import {cameraAt,DURATION} from './camera.js';
import {shaderSet} from './shader.js';
import {postprocess} from './finish.js';
import {cat} from './cat.js';
import {groom} from './fur.js';
import {atmosphereFX} from './air.js';
import {soundPlayer} from './score.js';
const params=new URLSearchParams(location.search),fixed=params.has('t'),capture=params.get('capture')==='1';
const quality=['low','high','ultra'].includes(params.get('quality'))?params.get('quality'):'high';
const $=s=>document.querySelector(s),entry=$('#entry'),play=$('#play'),hud=$('output'),canvas=$('#film');
const sound=soundPlayer();
const audioReady=capture||fixed?null:sound.warm();
const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',preserveDrawingBuffer:fixed||capture,alpha:false,antialias:false});
renderer.info.autoReset=false;
const camera=new T.PerspectiveCamera(44,16/9,.004,90),scene=new T.Scene(),shader=await shaderSet(renderer,scene,quality);
const actor=cat(scene,shader,quality),post=await postprocess(renderer,scene,camera,quality,shader);
const hair=groom(actor,shader,quality);
const airFX=atmosphereFX(scene,shader,quality);
shader.shadow.bake();
let time=0,mode=capture?'capture':fixed?'still':'title',stamp=0,fps=0,scale=1;
let mark=0,frames=0,previous=0,request=0;
function size(){
 const width=Math.min(innerWidth,innerHeight*16/9)*Math.min(2,devicePixelRatio),limit=quality==='low'?1280:quality==='high'?1920:3840;
 const x=Math.max(1,Math.round(Math.min(width,limit)*scale/16));
 renderer.setSize(x*16,x*9,false);post.size(x*16,x*9)
}
function draw(t){
 time=clamp(t,0,DURATION);renderer.info.reset();
 const view=cameraAt(camera,time);actor.update(time);hair.update(time,camera,canvas.height);shader.u.air.value=view.air;shader.u.now.value=time;
 shader.u.sun.value.set(1,.092-.268*ss(2,15,time),-.036+.055*ss(5,14,time)).normalize();
 shader.u.widthPx.value=2*Math.tan(camera.fov*Math.PI/360)/canvas.height;
 airFX.update(time,canvas.height,view.focus);
 post.draw(time,view.focus,1-ss(51.85,DURATION,time));
 if(!hud.hidden)hud.textContent=time.toFixed(2)+' s  '+fps.toFixed(1)+' FPS   '+quality+'   '+canvas.width+'×'+canvas.height+'\n'+renderer.info.render.calls+' calls   '+renderer.info.render.triangles+' triangles';
}
function loop(ms){
 if(mode!=='play')return;
 const t=sound.time()??(performance.now()-stamp)/1000;
 if(previous)fps=fps*.89+110/Math.max(2,ms-previous);
 previous=ms;
 if(!capture&&!fixed&&++frames>=5&&ms-mark>1400){
   const rate=1000*frames/(ms-mark);
   const k=rate<22?.7:rate<40?.872:rate>57?1.069:1;
   let next=clamp(scale*k,.44,1);
   if(Math.abs(next-scale)>.016){scale=next;size()}
   mark=ms;frames=0;
 }
 draw(t);
 if(t>=DURATION){mode='end';sound.halt();entry.classList.remove('dawn');entry.hidden=false;play.querySelector('span').textContent='Повторить';return}
 request=requestAnimationFrame(loop);
}
function playFrom(t=0){
 cancelAnimationFrame(request);
 if(t!==time)draw(t);
 frameReset();
 entry.hidden=true;sound.play(t);stamp=mark-t*1000;mode='play';request=requestAnimationFrame(loop);
}
function frameReset(){mark=performance.now();frames=previous=0}
function toggle(){
 if(mode==='play'){cancelAnimationFrame(request);mode='pause';sound.halt()}
 else playFrom(mode==='pause'?time:0);
}
play.addEventListener('click',()=>playFrom(0));
canvas.addEventListener('click',()=>{if(mode==='play'||mode==='pause')toggle()});
addEventListener('keydown',e=>{
 if(e.repeat||!window.appReady)return;
 if(e.code==='KeyR')playFrom(0);
 if(e.code==='KeyH'){hud.hidden=!hud.hidden;draw(time)}
 if(e.code==='Space'){e.preventDefault();toggle()}
});
addEventListener('resize',()=>{size();draw(time)});
window.renderFrame=async(n,fps=30)=>{draw(n/fps);return time};
window.advanceTime=ms=>draw(time+ms*.001);
window.render_game_to_text=()=>JSON.stringify({mode,time,fps,quality,size:[canvas.width,canvas.height],position:camera.position.toArray(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
size();draw(fixed?Number(params.get('t')):0);
if(!fixed&&!capture)await Promise.all([audioReady,post.warm()]);
play.disabled=false;window.appReady=true;
