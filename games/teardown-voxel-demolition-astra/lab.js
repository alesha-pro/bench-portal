import {makeSpecimen,specimens} from './specimens.js';
import {LabView} from './render.js';
import {Effects} from './dynamics.js';
import {LabAudio} from './sound.js';
import {icon,schematic,toolIcon} from './icons.js';
import {names} from './engine.js';

const $=id=>document.getElementById(id);
const descriptions=[
  ['Breach Charge','Radial blast','Click a voxel to carve a crater and scatter the surrounding blocks.'],
  ['Plasma Cutter Beam','Precision slice','Click a support to cut a horizontal channel through the structure.'],
  ['Thermal Torch','Fire propagation','Click timber, crates or fuel to ignite them. Fire travels through touching flammable voxels.']
];
let active=0,tool=0,grid,initialCount=0,undoStack=[],timer=0,messageTimer;
const canvas=$('scene'),audio=new LabAudio();
let view,fx;
const fmt=new Intl.NumberFormat('en-US');
function notify(s){$('message').textContent=s;clearTimeout(messageTimer);if(s)messageTimer=setTimeout(()=>$('message').textContent='',2200);}
function setButton(el,key,label){el.replaceChildren();el.insertAdjacentHTML('afterbegin',icon(key));if(label)el.append(label);}
function updateStats(){
  for(const [key,n] of Object.entries({intact:grid.live.size,debris:fx.debris,burning:grid.burning.size,collapsed:grid.collapsed})){
    const label=fmt.format(n);if($(key).textContent!==label)$(key).textContent=label;
  }
  const integrity=Math.round(grid.live.size/initialCount*100)+'%';
  $('percent').textContent=integrity;$('meterFill').style.width=integrity;
  $('undo').disabled=!undoStack.length;
}
function selectTool(i){
  tool=i;Array.from($('tools').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  $('toolNote').textContent=descriptions[i][2];
}
function selectScene(i){
  active=i;undoStack=[];timer=0;fx.clear();grid=makeSpecimen(i);initialCount=grid.live.size;
  view.setGrid(grid,specimens[i],i);
  $('title').textContent=specimens[i].name;$('detail').textContent=specimens[i].detail;
  $('fig').textContent='FIG. '+String(i+1).padStart(2,'0');
  Array.from($('specimens').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  updateStats();notify('');
}
function save(){if(undoStack.length>=12)undoStack.shift();undoStack.push(grid.snapshot());}
function restore(){if(!undoStack.length)return;fx.clear();grid.restore(undoStack.pop());view.setGrid(grid,specimens[active],active,true);timer=0;updateStats();notify('Previous structure restored');}
function rebuild(){
  if(grid.live.size!==initialCount||grid.burning.size){save();grid=makeSpecimen(active);}
  fx.clear();view.setGrid(grid,specimens[active],active,true);timer=0;updateStats();notify('Specimen rebuilt');
}
function applyDamage(removed,impact,impulse){
  if(!removed.length)return;
  const clusters=grid.detach(), changed=removed.slice();
  for(const cluster of clusters){
    fx.cluster(cluster,impact,impulse);for(const r of cluster)changed.push(r);
  }
  view.change(changed);
}
function use(id){
  if(id<0){notify('Aim at a voxel on the specimen');return;}
  const pos=grid.pos(id),dir=view.ray.ray.direction;
  if(tool===2){
    const previous=grid.snapshot();
    if(!grid.ignite(id)){notify(grid.burning.has(id)?'Already burning':'Choose wood, vegetation or fuel');return;}
    if(undoStack.length>=12)undoStack.shift();undoStack.push(previous);
    fx.burst(pos,2,dir);
  }else{
    save();
    const removed=tool===0?grid.blast(pos):grid.slice(pos,dir.x,dir.z);
    fx.scatter(removed,pos,tool===0);fx.burst(pos,tool,dir);applyDamage(removed,pos,tool===0?13:2.4);
  }
  audio.tool(tool);notify('');updateStats();
}
function buildInterface(){
  for(const [el,key] of [['libraryIcon','library'],['rackIcon','rack'],['controlIcon','controls'],['gestureIcon','pointer']])$(el).innerHTML=icon(key);
  for(const [el,key,label] of [['audio','soundOff','Sound off'],['undo','undo','Undo'],['reset','reset','Rebuild'],['in','plus'],['out','minus'],['home','home']])setButton($(el),key,label);
  specimens.forEach((s,i)=>{
    const b=document.createElement('button');b.className='specimen';b.innerHTML=schematic(i);b.append(s.short);
    b.title=s.name+' · '+s.detail;b.addEventListener('click',()=>{if(i!==active)selectScene(i);});
    $('specimens').append(b);
  });
  descriptions.forEach(([name,sub],i)=>{
    const b=document.createElement('button');b.className='tool';
    b.innerHTML='<span class="tool-thumb">'+toolIcon(i)+'</span><span><span class="tool-name">'+name+'</span><span class="tool-sub">'+sub+'</span></span><kbd>'+(i+1)+'</kbd>';
    b.addEventListener('click',()=>selectTool(i));$('tools').append(b);
  });
  selectTool(0);
}
function bind(){
  $('undo').onclick=restore;$('reset').onclick=rebuild;
  $('audio').onclick=async()=>{try{const on=await audio.toggle();setButton($('audio'),on?'soundOn':'soundOff',on?'Sound on':'Sound off');$('audio').setAttribute('aria-pressed',String(on));}catch{notify('Audio unavailable');}};
  $('in').onclick=()=>view.zoomBy(1.18);$('out').onclick=()=>view.zoomBy(1/1.18);$('home').onclick=()=>view.resetCamera();
  const pointers=new Map();let start=null,moved=false,pinch=0;
  const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.button!==2)return;
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){start={x:e.clientX,y:e.clientY};moved=e.button===2;}
    else{moved=true;pinch=distance();}
    $('aim').hidden=true;
  });
  canvas.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);
    if(old){
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size>1){const n=distance();if(pinch>0)view.zoomBy(n/pinch);pinch=n;return;}
      if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)moved=true;
      if(moved)view.orbit(e.clientX-old.x,e.clientY-old.y);
    }else if(e.pointerType==='mouse'){
      const r=canvas.getBoundingClientRect(),id=view.hit(e.clientX,e.clientY);const aim=$('aim');aim.hidden=id<0;
      if(id>=0)aim.dataset.kind=names[grid.cells[id]].replace(/([a-z])([A-Z])/g,'$1 $2');
      aim.style.left=(e.clientX-r.left)+'px';aim.style.top=(e.clientY-r.top)+'px';
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    if(!moved&&pointers.size===0)use(view.hit(e.clientX,e.clientY));
    if(!pointers.size)start=null;
  });
  canvas.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
  canvas.addEventListener('pointercancel',e=>{moved=true;pointers.delete(e.pointerId);});
  canvas.addEventListener('pointerleave',()=>$('aim').hidden=true);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{e.preventDefault();view.zoomBy(Math.exp(-e.deltaY*.0014));},{passive:false});
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(['1','2','3'].includes(e.key))selectTool(Number(e.key)-1);
    if(e.key.toLowerCase()==='z')restore();
    if(document.activeElement!==canvas)return;
    const keys={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,8],ArrowDown:[0,-8]};
    if(keys[e.key]){e.preventDefault();view.orbit(...keys[e.key]);}
    if(e.key==='Enter'){e.preventDefault();const r=canvas.getBoundingClientRect();use(view.hit(r.left+r.width/2,r.top+r.height/2));}
    if(e.key==='+'||e.key==='=')view.zoomBy(1.15);
    if(e.key==='-')view.zoomBy(1/1.15);
  });
  if(matchMedia('(pointer: coarse)').matches)$('gestureText').textContent='Tap to deploy · Drag to orbit';
}
buildInterface();
try{
  view=new LabView(canvas);fx=new Effects(view,audio);selectScene(0);bind();
  let previous=performance.now(),elapsed=0,hudTime=0;
  const frame=now=>{
    const dt=Math.max(0,Math.min(.05,(now-previous)/1000));previous=now;elapsed+=dt;timer+=dt;hudTime+=dt;
    if(timer>=.17){timer=0;if(grid.burning.size){
      applyDamage(grid.fireStep());
      for(const id of grid.burning.keys())view.fixed.refresh(id);
    }}
    fx.update(dt,elapsed);view.render(elapsed);
    if(hudTime>.12){updateStats();hudTime=0;}
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}catch(error){
  $('message').textContent='The 3D viewport needs WebGL 2. Enable hardware acceleration and reload.';
  console.error(error);
}
