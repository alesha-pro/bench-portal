import * as T from '../vendor/three.js';
import {DUR,ASPECT,path} from './path.js';
import {stage,images} from './gl.js';
import {cosmos} from './cosmos.js';
import {eye} from './eye.js';
import {world} from './world.js';
import {weather} from './weather.js';
import {post} from './post.js';
import {soundtrack} from './audio.js';

const canvas=document.getElementById('film'),hud=document.getElementById('hud'),btn=document.getElementById('start');
const args=new URL(location).searchParams, capture=args.get('capture')==='1',
  fixed=args.has('t')||capture, quality=['low','high','ultra'].includes(args.get('quality'))?args.get('quality'):'high';
async function init(){
  const score=fixed?null:soundtrack();
  const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:fixed,powerPreference:'high-performance',alpha:false,antialias:false});
  const s=stage(renderer,quality);
  Object.assign(s.U,await images({collagen:'collagen.webp',tissue:'tissue.jpg',spiral:'spiral.webp',weather:'weather.jpg',vortices:'vortices.jpg',walnut:'walnut.jpg'}));
  let scale=quality==='low'?.72:1;
  if(fixed)scale=1;
  let sec=Number(args.get('t'))||0,fps=0,paused=true,started=false,t0=0,frame=0,last=0,raf=0;
  const space=cosmos(s),lens=eye(s),town=world(s),storm=weather(s),finish=await post(s);
  function resize(){
    const css=canvas.getBoundingClientRect(),dpr=fixed?1:Math.min(devicePixelRatio,2);
    const width=Math.round(Math.min(fixed||quality==='ultra'?4096:1920,css.width*dpr*scale)),height=Math.round(width/ASPECT);
    renderer.setSize(width,height,false);
    s.quality=scale<.6?'low':quality;
    const ss=s.quality==='ultra'?1.45:1;
    s.resize(Math.round(width*ss),Math.round(height*ss));
  }
  function show(t){
    const p=path(t);sec=p.t;s.set(p);
    const {a,b,w,h}=s;
    let src;
    if(sec<26||sec>33){
      space(p,a,b);src=a;
      if(p.e<9){lens(p,h,a);src=h}
    }
    if(sec>24&&sec<46){
      town(p,w,sec>33?h:null);
      if(sec>=31.3)src=h;
    }
    if(sec>22.8&&sec<31.3){storm(p,b,a,sec>24?h:null);src=b}
    finish(p,src);
    if(!hud.hidden)hud.textContent=sec.toFixed(2)+' s   '+fps.toFixed(1)+' fps   '+canvas.width+' × '+canvas.height+'   '+s.quality;
  }
  function loop(now){
    if(paused)return;
    if(++frame>=20||(frame>=2&&now-last>651)){
      fps=1000*frame/(now-last);frame=0;last=now;
      if(!fixed&&fps<35&&scale>.46){scale=Math.max(.45,scale*(fps<16?.61:.79));resize()}
    }
    show(score?.clock()??Math.max(0,now-t0)*.001);
    raf=requestAnimationFrame(loop);
  }
  function play(reset=false){
    if(!window.ready)return;
    cancelAnimationFrame(raf);
    if(reset)sec=0;
    started=true;btn.blur();btn.tabIndex=-1;document.documentElement.classList.add('playing');
    score?.play(sec);
    t0=performance.now()-sec*1000;last=performance.now();frame=0;
    paused=false;raf=requestAnimationFrame(loop);
  }
  function freeze(){paused=true;cancelAnimationFrame(raf);score?.stop()}
  function toggle(){if(paused)play();else freeze()}
  if(!fixed){
    renderer.setSize(320,180,false);s.resize(320,180);
    for(const tick of [8.25,19.5,28.66,41.3])show(tick);
    sec=0;
    await score.ready;
  }
  resize();
  btn.addEventListener('click',()=>play(true));
  canvas.addEventListener('click',()=>{if(started)toggle()});
  window.addEventListener('keydown',e=>{
    if(e.repeat)return;
    if(e.code==='KeyH'){hud.hidden=!hud.hidden;show(sec)}
    if(e.code==='KeyR')play(true);
    if(e.code==='Space'){e.preventDefault();toggle()}
  });
  window.addEventListener('resize',()=>{resize();show(sec)});
  window.renderFrame=async(n,f=30)=>{
    if(!Number.isFinite(n)||!Number.isFinite(f)||f<=0)throw TypeError('Нужно конечное число кадров и положительная частота');
    if(!paused)freeze();
    show(n/f);renderer.getContext().finish();
  };
  window.advanceTime=dt=>window.renderFrame(sec+dt*.001,1);
  window.render_game_to_text=()=>JSON.stringify({mode:!started&&!fixed?'poster':paused?'still':'running',time:sec,loop:DUR,fps,quality:s.quality,width:canvas.width,height:canvas.height,audio:score?.state()??'silent'});
  show(sec);
  document.documentElement.classList.add('ready');
  btn.disabled=false;btn.querySelector('span').textContent='Старт';
  window.ready=true;
}
init().catch(err=>{console.error(err);const msg=document.getElementById('alert');msg.hidden=false;msg.textContent='Не удалось открыть сцену. Нужен браузер с WebGL 2.';window.failure=String(err)});
