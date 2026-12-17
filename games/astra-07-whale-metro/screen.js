import {build} from './world.js';
import {DURATION,clamp} from './motion.js';
import {prepareSound,liveTrack} from './audio.js';
const params=new URLSearchParams(location.search);
const capture=params.get('capture')==='1',still=params.has('t'),fixed=still||capture;
const quality=['ultra','high','low'].includes(params.get('quality'))?params.get('quality'):'high';
const element=name=>document.getElementById(name);
const canvas=element('film'),go=element('start'),label=element('action-label');
const overlay=element('intro'),debug=element('debug'),volume=element('sound'),notice=element('warning');
overlay.hidden=fixed;
let mode=fixed?'frame':'menu',fps=0,seconds=0,referenceTime=0,last=0,meanStep=0,request=0,scale=1,count=0;
let muted=false,soundOK=true,track=null,world=null,ticket=0;
function warning(message){
  notice.hidden=false;notice.textContent=message;
}
function updateVolume(){
  const text=muted?'Включить звук':'Выключить звук';
  volume.setAttribute('aria-pressed',String(!muted));
  volume.setAttribute('aria-label',text);volume.title=text;
  track?.setMuted(muted);
}
volume.onclick=()=>{muted=!muted;updateVolume();};
function dimensions(){
  const width=Math.min(innerWidth,innerHeight*16/9);
  const w=Math.min(fixed?3840:quality==='low'?1080:1920,Math.round(width*Math.min(devicePixelRatio,2)));
  world.resize(w,Math.round(w*9/16),scale);
}
function paint(t){
  seconds=clamp(t,0,DURATION);
  world.render(seconds);
  if(!debug.hidden){
    const info=world.renderer.info.render;
    debug.textContent=seconds.toFixed(2)+' / '+DURATION+' с  ·  '+fps.toFixed(1)+' fps  ·  '+canvas.width+' × '+canvas.height+
      '\n'+info.calls+' draws  ·  '+Math.round(info.triangles/1000)+'k tri  ·  '+Math.round(100*scale)+'%';
  }
}
function tick(now){
  if(mode!=='playing')return;
  const t=track?track.clock():(now-referenceTime)/1000;
  if(last&&now>last+1){
    // Average frame intervals rather than rates, and don't count the first
    // partial RAF interval following a click toward the visible FPS.
    meanStep=meanStep===0?now-last:.85*meanStep+.15*(now-last);
    fps=1000/meanStep;
    count++;
    if((count>5&&fps<19||count>39&&fps<38)&&scale>.406){
      scale=Math.max(.405,scale*(fps<19?.64:.81));dimensions();count=0;
    }
  }
  last=now;
  paint(t);
  if(t<DURATION){request=requestAnimationFrame(tick);return;}
  mode='ended';track?.close();track=null;
  label.textContent='Повторить';overlay.classList.add('ended');overlay.hidden=false;
}
async function play(resume=false){
  if(fixed||go.disabled||!world)return;
  const auth=++ticket;
  cancelAnimationFrame(request);
  const from=resume?seconds:0;
  mode='starting';
  if(!overlay.hidden)label.textContent='Запуск';
  if(!resume&&track){track.close();track=null;}
  try{
    if(soundOK){
      if(track)await track.resume();
      else {track=liveTrack(muted);await track.ready;}
    }
  }catch{
    if(auth!==ticket)return;
    track?.close();track=null;soundOK=false;
    volume.hidden=true;
  }
  if(auth!==ticket)return;
  fps=0;count=0;meanStep=0;last=0;
  overlay.hidden=true;overlay.classList.remove('ended');mode='playing';
  referenceTime=performance.now()-from*1000;
  request=requestAnimationFrame(tick);
}
function pause(){
  if(mode!=='playing')return;
  mode='paused';cancelAnimationFrame(request);track?.pause();
}
function toggle(){
  if(mode==='playing')pause();
  else if(mode!=='starting')play(mode==='paused');
}
function wire(){
  go.onclick=()=>{if(mode!=='starting')play(false);};
  canvas.onclick=()=>{if(!fixed)toggle();};
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='KeyH'){debug.hidden=!debug.hidden;paint(seconds);}
    if(fixed)return;
    if(e.code==='KeyR')play();
    if(e.code==='KeyM'&&!volume.hidden)volume.click();
    if(e.code==='Space'){
      if(e.target===volume&&!overlay.hidden)return;
      e.preventDefault();toggle();
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!fixed)pause();});
  addEventListener('resize',()=>{dimensions();paint(seconds);});
  window.renderFrame=async (n,fps=30)=>{
    if(!Number.isFinite(n)||!Number.isFinite(fps)||fps<=0)throw new TypeError('Invalid frame or frame rate');
    paint(n/fps);
    if(fixed)world.renderer.getContext().finish();
  };
  window.render_game_to_text=()=>JSON.stringify({
    phase:mode,seconds,duration:DURATION,quality,scale,frame:[canvas.width,canvas.height],fps,
    muted,audio:track?.state()||'off',sampleTime:track?.clock()||0
  });
  window.advanceTime=async ms=>paint(seconds+ms/1000);
}
async function start(){
  await document.fonts.ready;
  world=await build(canvas,quality,fixed);
  dimensions();wire();
  paint(still?Number(params.get('t'))||0:0);
  if(!fixed){
    try{prepareSound();}
    catch{soundOK=false;volume.hidden=true;}
  }
  label.textContent='Старт';go.disabled=false;
  window.sceneReady=true;
}
start().catch(error=>{
  window.sceneError=error.message;
  overlay.hidden=false;
  go.hidden=true;volume.hidden=true;
  warning('Для показа нужен WebGL 2. Откройте фильм в браузере с аппаратным ускорением.');
  console.error(error);
});
