import * as T from "./vendor/three.js";
import {rand,noiseTex,cue,A,V,uniforms} from "./core.js";
import {kitchen} from "./kitchen.js";
import {sea} from "./sea.js";
import {post} from "./lens.js";
import {Score,mixdown} from "./sound.js";
import {penumbra} from "./illumination.js";

const params=new URLSearchParams(location.search),capture=params.has('capture'),still=params.has('t');
const quality=({low:0,high:1,ultra:2})[params.get('quality')]??1;
const film=document.querySelector("#film"),curtain=document.querySelector("#curtain"),button=document.querySelector('#start'),debug=document.querySelector('#debug');
const renderer=new T.WebGLRenderer({canvas:film,antialias:false,preserveDrawingBuffer:still||capture,powerPreference:"high-performance",alpha:false});
renderer.info.autoReset=false;
renderer.setPixelRatio(1);
penumbra(renderer);
function skyIBL(){
  const w=512,h=256,rgba=new Float32Array(w*h*4);
  for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j+=4){
    const a=x/w,b=y/h;
    const cold=a>.11&&a<.27&&b>.49&&b<.76?2.05:0;
    const gold=a>.62&&a<.69&&b>.59&&b<.82?5.25:0;
    const lamp=a>.83&&a<.85&&b>.54&&b<.565?11.:0;
    rgba[j]=b*.24+cold*.31+gold+lamp;rgba[j+1]=b*.32+cold*.76+gold*.46+lamp*.66;rgba[j+2]=b*.43+cold+gold*.17+lamp*.31;rgba[j+3]=1;
  }
  const tex=new T.DataTexture(rgba,w,h,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
  const p=new T.PMREMGenerator(renderer);const map=p.fromEquirectangular(tex).texture;
  p.dispose();tex.dispose();return map
}
const shared=uniforms({t:0,flash:0,arc:0,sub:0,inner:0,prism:0,noiseMap:noiseTex()});
const env=skyIBL(),inside=sea(renderer,shared,quality,env),outside=kitchen(renderer,shared,quality,env,inside),lens=post(renderer,shared,quality);
const sound=new Score();
let level=quality,mode=capture?'capture':still?'still':'poster',time=0,start=0,last=0,fps=0,slow=0,frameId=0,epoch=0;
function fit(){
  const ratio=Math.min(devicePixelRatio,level===2?2:1.5);
  let w=Math.floor(film.clientWidth*ratio/16)*16;
  w=Math.max(144,Math.min(level===2?2560:level===1?1920:1280,w));
  if(!capture&&!still&&level===0)w=Math.min(w,832);
  let h=Math.round(w/A);
  renderer.setSize(w,h,false);
  const boost=level===2?1.4:1;
  w=Math.round(w*boost);h=Math.round(h*boost);
  inside.resize(w,h,level);outside.resize(w,h,level);lens.resize(w,h,level)
}
function draw(t,poster=false){
  renderer.info.reset();time=Math.min(55,Math.max(0,t));
  const info=cue(time);
  for(const [key,val]of Object.entries(info))if(shared[key])shared[key].value=val;
  const a=inside.draw(info);
  const layer=info.inner>=1?a:outside.draw(info,poster);
  lens.draw(layer,info);
  if(!debug.hidden)debug.textContent=`${time.toFixed(2)} / 55.00 s   ${fps.toFixed(1)} FPS\n${film.width} × ${film.height}   ${['low','high','ultra'][level]}\n${renderer.info.render.calls} calls   ${renderer.info.render.triangles} △`;
}
function tick(now){
  if(mode!=='play')return;
  const sec=Math.max(0,(now-start)*.001);
  const delta=Math.max(1/240,(now-last)*.001);last=now;
  if(sec>.019||fps)fps=fps?1/(.82/fps+.18*delta):1/delta;
  if(fps<32&&sec>1.25&&level>0&&!capture&&!still){
    if(++slow>=(fps<12?5:18)){level--;fit();slow=0}
  }else slow=0;
  draw(sec);
  if(sec>=55){mode='end';sound.stop();button.querySelector('span').textContent='Повторить';curtain.className='end';return}
  frameId=requestAnimationFrame(tick);
}
async function play(restart=true){
  const token=++epoch;
  cancelAnimationFrame(frameId);sound.stop();
  try{await sound.prime();const buffer=await mixdown();if(token!==epoch)return;sound.play(buffer,restart?0:time)}
  catch(err){console.warn("Аудиоустройство недоступно",err)}
  curtain.className='hide';mode='play';
  if(restart){time=0;slow=0;}fps=0;
  last=performance.now();start=last-time*1000;frameId=requestAnimationFrame(tick)
}
function pause(){
  if(mode==='play'){cancelAnimationFrame(frameId);sound.stop();mode='pause'}
  else if(mode==='pause')play(false)
}
button.onclick=()=>play();
film.onclick=()=>pause();
window.addEventListener('keydown',e=>{
  if(e.repeat)return;
  if(e.code==='KeyH'){debug.hidden=!debug.hidden;draw(time,mode==='poster')}
  if(e.code==='KeyR')play();
  if(e.code==='Space'){e.preventDefault();if(mode==='poster'||mode==='end')play();else pause()}
});
window.addEventListener("resize",()=>{fit();draw(time,mode==='poster')});
window.render_game_to_text=()=>JSON.stringify({mode,time,quality:level,phase:time<16.6||time>47?"table":time>36&&time<45?"deep":"wave",duration:55,fps});
window.advanceTime=ms=>{draw(time+ms/1000)};
await lens.ready;
if(!capture&&!still)mixdown().catch(()=>{});
if(capture)window.audioMaster=mixdown;
fit();
if(still||capture)curtain.className='hide';
if(!capture||still)draw(still?Number(params.get('t')):.27,!still);
window.renderFrame=async (n,fps=30)=>{draw(n/fps);renderer.getContext().finish()};
button.disabled=false;window.appReady=true;
