import {makeFilm} from './film.js'
import {END} from './track.js'
import {installScore,SAMPLE_RATE} from './score.js'

const params=new URLSearchParams(location.search)
const capture=params.get('capture')==='1',still=params.has('t')
const quality=({low:0,high:1,ultra:2})[params.get('quality')]??1
const $=x=>document.getElementById(x)
const slate=$('slate'),start=$('start'),meter=$('meter'),stage=$('stage'),cover=$('cover')
slate.hidden=cover.hidden=capture||still
const now=()=>performance.now()*.001
let movie,t=0,running=false,epoch=0,avg=0,ac=null,scale=1,prior=0,raf,slow=0
let generation=0
function pause(){
  if(!running)return
  running=false
  cancelAnimationFrame(raf)
  if(ac&&ac.state==='running')ac.suspend()
}
function scaleToViewport(){
  let w=Math.min(innerWidth,innerHeight*16/9)*Math.min(2,window.devicePixelRatio||1)
  if(!capture&&!still)w=Math.min(w,[1120,1920,2560][quality])
  if(quality===2&&!capture)w=Math.min(3840,w*1.35)
  w=Math.max(256,Math.round(w*scale))
  movie.resize(w,w*9/16)
}
function tick(){
  const clock=now()
  if(!running)return
  t=Math.min(END,ac?.state==='running'?ac.currentTime:clock-epoch)
  const elapsed=prior?clock-prior:0;prior=clock;avg=avg===0?elapsed:.91*avg+.09*elapsed
  if(t>.18&&avg>1/32&&scale>.48){
    if(++slow>=(avg>.092?4:18)){scale*=.79;scaleToViewport();slow=0}
  }else slow=0
  movie.draw(t)
  meter.value=t.toFixed(2)+' / '+END+' s    '+(avg?(1/avg).toFixed(1):'...')+' fps    '+movie.width()+' px'
  if(t>=END){
    running=false;start.querySelector('span').textContent='Повторить';slate.hidden=false
    if(ac)ac.close();ac=null;return
  }
  raf=requestAnimationFrame(tick)
}
async function play(reset=false){
  if(!movie)return
  const id=++generation
  if(running){running=false;cancelAnimationFrame(raf)}
  if(reset||t>=END)t=0
  slate.hidden=cover.hidden=true
  if(!ac||reset||ac.state==='closed'){
    if(ac&&ac.state!=='closed')ac.close()
    try{
      ac=new AudioContext({sampleRate:SAMPLE_RATE,latencyHint:'playback'})
      const wake=ac.resume()
      installScore(ac)
      await wake
      t=0
    }catch(e){
      if(ac)ac.close();ac=null
      console.warn('Видео без звука:',e.message)
    }
  }else if(ac.state!=='running')await ac.resume()
  if(id!==generation)return
  epoch=now()-t;prior=0;avg=0;running=true
  tick()
}
start.addEventListener('click',()=>play(!ac||t>=END))
addEventListener('keydown',e=>{
  if(e.repeat||!movie)return
  if(e.code==='KeyR')play(true)
  if(e.code==='KeyH')meter.hidden=!meter.hidden
  if(e.code==='Space'){
    e.preventDefault()
    if(running){
      pause()
      start.querySelector('span').textContent='Продолжить';slate.hidden=false
    }
    else play(t>=END)
  }
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&running){
    pause()
    start.querySelector('span').textContent='Продолжить';slate.hidden=false
  }
})
addEventListener('resize',()=>{if(movie){scaleToViewport();if(!running)movie.draw(t)}})
async function init(){
  movie=await makeFilm(stage,quality)
  scaleToViewport()
  window.renderFrame=async(n,fps=30)=>{
    pause();slate.hidden=cover.hidden=true;meter.hidden=true
    t=Math.min(END,Math.max(0,Number(n)/fps))
    movie.draw(t)
    const gl=movie.renderer.getContext()
    gl.finish()
    return t
  }
  if(still){t=Math.max(0,Math.min(END,Number(params.get('t'))||0));movie.draw(t)}
  else if(!capture){movie.draw(23.65);start.disabled=false;start.querySelector('span').textContent='Старт'}
  window.appReady=true
}
init().catch(error=>{
  console.error(error)
  slate.hidden=false;start.hidden=true;$('error').hidden=false
  $('error').textContent=error.message||'Для воспроизведения требуется WebGL2.'
})
