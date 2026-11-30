import { createRenderer } from "./renderer.js";

const $ = (id) => document.getElementById(id);
const canvas = $("sky");
const clamp = (x,min,max) => Math.max(min,Math.min(x,max));
const presets = {
  edge:    {spin:.65,  rate:1,   inclination:82, field:15.1, azimuth:0},
  extreme: {spin:.998, rate:.78, inclination:84.5, field:13.9,  azimuth:.85},
  top:     {spin:.91,  rate:.82, inclination:18, field:21.6, azimuth:-.7},
  static:  {spin:0,    rate:1.2, inclination:66, field:15.9, azimuth:1.85},
};
const state = {
  ...presets.edge, time:0, flareAge:-1, shifted:true, grid:false, ring:false,
  width:1, height:1, quality:1, moving:false,
};
let target = {...presets.edge};
let selectedPreset="edge", driftingX=0, driftingY=0;
let fps=0, lastUi=0, render=null, raf=0, previous=0, frameStart=0, frames=0;
let latest={peakG:1, steps:0, ruler:60};
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const compact = matchMedia("(max-width:600px)");
$("telemetry").open = !compact.matches;
compact.addEventListener("change",() => { $("telemetry").open = !compact.matches; });

function orbitalRadii() {
  const a=state.spin;
  const z1=1+Math.cbrt(1-a*a)*(Math.cbrt(1+a)+Math.cbrt(1-a));
  const z2=Math.sqrt(3*a*a+z1*z1);
  state.isco=3+z2-Math.sqrt(Math.max(0,(3-z1)*(3+z1+2*z2)));
  state.prograde=2*(1+Math.cos(2/3*Math.acos(-a)));
  state.retrograde=2*(1+Math.cos(2/3*Math.acos(a)));
}
function refreshControls() {
  for (const key of ["spin","rate","inclination"]) {
    const input=$(key);
    input.value=target[key];
    const pct=100*(target[key]-Number(input.min))/(Number(input.max)-Number(input.min));
    input.style.setProperty("--fill",pct+"%");
  }
  $("o-spin").textContent=target.spin.toFixed(3);
  $("o-rate").textContent=target.rate.toFixed(2)+"×";
  $("o-inclination").textContent=Math.round(target.inclination)+"°";
  document.querySelectorAll("[data-preset]").forEach(button => {
    button.setAttribute("aria-pressed",button.dataset.preset===selectedPreset);
  });
}
function updateTelemetry() {
  $("t-spin").textContent=state.spin.toFixed(3);
  $("t-isco").textContent=state.isco.toFixed(2);
  $("t-photon").textContent=state.prograde.toFixed(2)+" / "+state.retrograde.toFixed(2);
  $("t-shift").textContent=latest.peakG.toFixed(2);
  $("t-temp").textContent=(Math.pow(state.rate,.25)*Math.pow(4/state.isco,.75)).toFixed(2);
  $("t-steps").textContent=latest.steps ? "≈"+(latest.steps/1e6).toFixed(1)+" M" : "0 · cached";
  $("t-fps").textContent=fps ? fps.toFixed(1) : "...";
  $("ruler").style.width=Math.round(latest.ruler)+"px";
}
function custom() {
  selectedPreset="";
  refreshControls();
}
function stopDrift() { driftingX=0; driftingY=0; }
document.querySelectorAll("[data-preset]").forEach(button => {
  button.addEventListener("click",() => {
    stopDrift();
    selectedPreset=button.dataset.preset;
    target={...presets[selectedPreset]};
    refreshControls();
  });
});
for (const key of ["spin","rate","inclination"]) {
  $(key).addEventListener("input",(event) => {
    stopDrift();
    target[key]=Number(event.target.value);
    custom();
  });
}
for (const key of ["relativistic","newtonian"]) {
  $(key).addEventListener("click",() => {
    state.shifted=key==="relativistic";
    $("relativistic").setAttribute("aria-pressed",state.shifted);
    $("newtonian").setAttribute("aria-pressed",!state.shifted);
    sound.update();
  });
}
for (const key of ["grid","ring"]) {
  $(key).addEventListener("click",() => {
    state[key]=!state[key];
    $(key).setAttribute("aria-checked",state[key]);
  });
}
$("flare").addEventListener("click",() => {
  state.flareAge=0;
  $("flare").lastElementChild.textContent="Relaunch flare";
  sound.flare();
});

const pointers=new Map();
let previousPinch=0, lastDrag=0;
function distance() {
  const [a,b]=pointers.values();
  return Math.hypot(a.x-b.x,a.y-b.y);
}
canvas.addEventListener("pointerdown",event => {
  if (event.pointerType==="mouse" && event.button!==0) return;
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  stopDrift();
  if (pointers.size===2) previousPinch=distance();
  lastDrag=performance.now();
});
canvas.addEventListener("pointermove",event => {
  const prev=pointers.get(event.pointerId);
  if (!prev) return;
  const dx=event.clientX-prev.x, dy=event.clientY-prev.y;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if (pointers.size===2) {
    const d=distance();
    if(d>1 && previousPinch>1) target.field=clamp(target.field*previousPinch/d,7,22);
    previousPinch=d;
  } else {
    target.azimuth-=dx*.006;
    target.inclination=clamp(target.inclination+dy*.19,2,89);
    driftingX=clamp(-dx*.006,-.08,.08);
    driftingY=clamp(dy*.19,-2,2);
  }
  lastDrag=performance.now();
  custom();
});
function release(event) {
  pointers.delete(event.pointerId);
  if (pointers.size || performance.now()-lastDrag>85 || reducedMotion.matches) stopDrift();
}
canvas.addEventListener("pointerup",release);
canvas.addEventListener("pointercancel",release);
canvas.addEventListener("lostpointercapture",event => {
  if (pointers.has(event.pointerId)) release(event);
});
canvas.addEventListener("wheel",event => {
  event.preventDefault();
  target.field=clamp(target.field*Math.exp(clamp(event.deltaY,-100,100)*.0018),7,22);
  custom();
},{passive:false});
canvas.addEventListener("keydown",event => {
  switch(event.key){
    case "ArrowLeft": target.azimuth-=.10; break;
    case "ArrowRight": target.azimuth+=.10; break;
    case "ArrowUp": target.inclination=clamp(target.inclination-3,2,89); break;
    case "ArrowDown": target.inclination=clamp(target.inclination+3,2,89); break;
    case "+": case "=": target.field=clamp(target.field*.92,7,22); break;
    case "-": target.field=clamp(target.field*1.08,7,22); break;
    default:return;
  }
  event.preventDefault();
  custom();
});
const viewport=$("viewport");
function leaveImmersive() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else {
    viewport.classList.remove("immersive");
    $("fullscreen").focus();
  }
}
$("fullscreen").addEventListener("click",async () => {
  viewport.classList.add("immersive");
  if (document.fullscreenEnabled) {
    try { await viewport.requestFullscreen(); }
    catch { /* Keep the viewport expanded inside this window. */ }
  }
  $("exit-view").focus();
});
$("exit-view").addEventListener("click",leaveImmersive);
document.addEventListener("fullscreenchange",() => {
  if (!document.fullscreenElement && viewport.classList.contains("immersive")) leaveImmersive();
});
document.addEventListener("keydown",event => {
  if (event.key==="Escape" && viewport.classList.contains("immersive")) leaveImmersive();
});

function createSound() {
  let context, master, bass, reed, shimmer, filter, enabled=false;
  function update() {
    if (!context) return;
    const now=context.currentTime;
    bass.frequency.setTargetAtTime(30+state.spin*12,now,.14);
    reed.frequency.setTargetAtTime(45+state.spin*18,now,.14);
    shimmer.frequency.setTargetAtTime(126+state.spin*91,now,.25);
    filter.frequency.setTargetAtTime(state.shifted ? 320+state.rate*85 : 245,now,.2);
  }
  function oscillator(type,freq,level,node) {
    const source=context.createOscillator(), gain=context.createGain();
    source.type=type; source.frequency.value=freq; gain.gain.value=level;
    source.connect(gain).connect(node); source.start();
    return source;
  }
  async function toggle() {
    if (!context) {
      const Audio=window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context=new Audio();
      master=context.createGain(); master.gain.value=0; master.connect(context.destination);
      filter=context.createBiquadFilter(); filter.type="lowpass"; filter.connect(master);
      bass=oscillator("sine",36,.55,filter);
      reed=oscillator("sine",54,.16,filter);
      shimmer=oscillator("triangle",153,.095,filter);
      oscillator("sine",.19,3.2,shimmer.frequency);
      oscillator("sine",.37,.8,reed.frequency);
    }
    enabled=!enabled;
    if (enabled) await context.resume();
    update();
    master.gain.setTargetAtTime(enabled ? .16 : 0,context.currentTime,.12);
    $("sound").setAttribute("aria-pressed",enabled);
    $("sound").setAttribute("aria-label",enabled ? "Mute sound" : "Enable sound");
    $("sound").lastElementChild.textContent=enabled ? "Sound on" : "Sound off";
  }
  function flare() {
    if (!enabled) return;
    const t=context.currentTime, gain=context.createGain(), tone=context.createOscillator();
    tone.type="sine"; tone.frequency.setValueAtTime(145,t); tone.frequency.exponentialRampToValueAtTime(45,t+2.1);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.33,t+.18);
    gain.gain.exponentialRampToValueAtTime(.0001,t+2.2);
    tone.connect(gain).connect(master);tone.start(t);tone.stop(t+2.3);
    tone.onended=()=>{tone.disconnect();gain.disconnect();};
  }
  return {toggle,update,flare};
}
const sound=createSound();
$("sound").addEventListener("click",sound.toggle);

new ResizeObserver(([entry])=>{
  state.width=entry.contentRect.width;
  state.height=entry.contentRect.height;
}).observe(canvas);

function frame(now) {
  if (!render || document.hidden) return;
  const dt=previous ? Math.min(.08,(now-previous)/1000) : 1/60;
  previous=now;
  if (!pointers.size && (Math.abs(driftingX)>.001 || Math.abs(driftingY)>.025)) {
    const damping=Math.exp(-8*dt);
    target.azimuth+=driftingX*dt*60;
    target.inclination=clamp(target.inclination+driftingY*dt*60,2,89);
    driftingX*=damping; driftingY*=damping;
    refreshControls();
  }
  const ease=reducedMotion.matches ? 1 : 1-Math.exp(-12*dt);
  state.moving=false;
  for (const key of ["spin","rate","inclination","azimuth","field"]) {
    const diff=target[key]-state[key];
    const tolerance=key==="inclination" ? .045 : .001;
    if (Math.abs(diff)<=tolerance) state[key]=target[key];
    else {
      state[key]+=diff*ease;
      if (key==="spin" || key==="inclination" || key==="field") state.moving=true;
    }
  }
  orbitalRadii();
  if (!reducedMotion.matches) state.time+=dt;
  if (state.flareAge>=0) {
    state.flareAge+=dt;
    if (state.flareAge>=10) {
      state.flareAge=-1;
      $("flare").lastElementChild.textContent="Launch flare";
    }
  }
  latest=render(state);
  if (!frameStart) frameStart=now;
  else frames++;
  const span=now-frameStart;
  if (span>=1000) {
    fps=frames*1000/span;
    if (fps<57 && state.quality>.55) state.quality=Math.max(.55,state.quality-.09);
    else if (fps>=59.5 && state.quality<1 && !state.moving && now-lastQualityDrop>3800) {
      state.quality=Math.min(1,state.quality+.025);
      lastQualityDrop=now;
    }
    if (fps<57) lastQualityDrop=now;
    frames=0; frameStart=now;
  }
  if (now-lastUi>=250) {
    updateTelemetry();
    sound.update();
    lastUi=now;
  }
  raf=requestAnimationFrame(frame);
}
let lastQualityDrop=0;
function resume() {
  cancelAnimationFrame(raf);
  frames=0; frameStart=0; previous=0;
  if (!document.hidden && render) raf=requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange",resume);
async function start() {
  try {
    render=await createRenderer(canvas);
    $("notice").hidden=true;
    resume();
  } catch(error) {
    $("notice").textContent=error.message;
    $("notice").hidden=false;
  }
}
canvas.addEventListener("webglcontextlost",event => {
  event.preventDefault();
  cancelAnimationFrame(raf); render=null;
  $("notice").textContent="Waiting for the graphics context to recover.";
  $("notice").hidden=false;
});
canvas.addEventListener("webglcontextrestored",start);
refreshControls();
start();
