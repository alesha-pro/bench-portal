import * as T from 'three'
import {DURATION,clamp,updateScene,lightRig} from './core.js'
import {Lens} from './lens.js'
import {city} from './city.js'
import {court} from './court.js'
import {orbit} from './orbit.js'
import {Soundtrack} from './sound.js'
const args=new URLSearchParams(location.search)
const frameMode=args.has('t')||args.has('capture')
const $=id=>document.getElementById(id)
const shot=$('shot'),overlay=$('curtain'),button=$('run'),info=$('debug')
let q=({low:0,high:1,ultra:2}[args.get('quality')]??1)
let canvasScale=1,playing=false,cursor=0,anchor=0,fps=0,last=0,ndrops=0
const renderer=new T.WebGLRenderer({canvas:shot,alpha:false,preserveDrawingBuffer:frameMode,antialias:false,powerPreference:'high-performance'})
if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('HDR rendering requires EXT_color_buffer_float')
renderer.info.autoReset=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,16/9,.1,13000)
const lens=new Lens(renderer)
const layers=[city(scene),court(scene),orbit(scene)]
lightRig(renderer,scene)
const mix=new Soundtrack()
function size(){
 const max=q===2?2560:q===1?1920:1280
 let w=Math.min(max,Math.round(shot.clientWidth*Math.min(2,devicePixelRatio))*canvasScale)
 w=Math.max(144,Math.round(w/16)*16)
 lens.resize(w,w*9/16,q)
}
function draw(t){
 cursor=clamp(t,0,DURATION)
 renderer.info.reset();updateScene(cursor,camera)
 layers.forEach(f=>f(cursor,q))
 lens.render(scene,camera)
 if(!info.hidden)info.textContent=window.render_game_to_text()
}
let playToken=0
async function replay(){
 const token=++playToken
 playing=false;overlay.classList.add('off');button.blur();button.tabIndex=-1
 try{await mix.play()}catch(e){console.warn('Звук отключён',e.message)}
 if(token!==playToken)return
 anchor=performance.now();last=anchor;fps=0;draw(0);playing=true
}
function pause(){
 if(!overlay.classList.contains('off'))return
 if(playing){playing=false;mix.freeze()}
 else{anchor=performance.now()-1000*cursor;last=performance.now();mix.thaw();playing=true}
 if(!info.hidden)info.textContent=window.render_game_to_text()
}
function step(){
 requestAnimationFrame(step)
 if(!playing)return
 let now=performance.now(),delta=now-last
 if(delta>4){fps=fps===0?1000/delta:(fps*.86+.14*1000/delta);last=now}
 draw(mix.seconds()??(now-anchor)*.001)
 if(cursor>=DURATION){
   playing=false;overlay.classList.remove('off');button.tabIndex=0;$('label').textContent='Повторить'
   if(!info.hidden)info.textContent=window.render_game_to_text()
 }
 if(!frameMode&&cursor>1.1&&fps<39&&(q>0||canvasScale>.45)&&++ndrops>21){
   if(q>0)q--;else canvasScale=Math.max(.45,canvasScale*.79)
   ndrops=0;size()
 }
}
window.renderFrame=async(n,fps=30)=>{playing=false;draw(n/fps)}
window.advanceTime=async ms=>{playing=false;draw(cursor+ms*.001)}
window.render_game_to_text=()=>[
 `${cursor.toFixed(2)} с   ${fps.toFixed(0)} FPS   ${playing?'Ход':'Стоп'}`,
 `${['low','high','ultra'][q]}   ${shot.width}×${shot.height}`,
 `${renderer.info.render.calls} выз.   ${renderer.info.render.triangles} тр.`,
 `${renderer.info.render.points} частиц  ${renderer.info.memory.textures} текстур`
].join('\n')
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='KeyH'){info.hidden=!info.hidden;draw(cursor)}
 if(frameMode)return
 if(e.code==='KeyR'){e.preventDefault();replay()}
 if(e.code==='Space'){e.preventDefault();if(!overlay.classList.contains('off'))replay();else pause()}
})
shot.addEventListener('click',pause)
button.addEventListener('click',replay)
window.addEventListener('resize',()=>{size();draw(cursor)})
size()
await Promise.all([lens.smaa._areaTexture.image.decode(),lens.smaa._searchTexture.image.decode()]).catch(()=>{})
draw(Number(args.get('t'))||0)
shot.classList.remove('warming')
button.disabled=false;$('label').textContent='Старт'
window.appReady=true
if(!frameMode)requestAnimationFrame(step)
