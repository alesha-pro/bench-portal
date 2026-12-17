import {rand,strikes,mix,S,tau} from "./core.js";

// The browser player and the movie print use the very same 48 kHz stereo render.
// No samples, media decoders, network requests or wall-clock dependent modulation.
let master;
export async function mixdown(){
  if(!master)master=synthesize();
  return master;
}
async function synthesize(){
  const hz=48000,duration=55;
  const ctx=new OfflineAudioContext(2,duration*hz,hz);
  const r=rand(34378);
  const node=(type,dst)=>{let n=ctx[type]();n.connect(dst);return n};
  const gain=(dst,g=1)=>{const n=node("createGain",dst);n.gain.value=g;return n};
  function curve(param,marks){
    for(let i=0;i<marks.length;i+=2){
      if(i===0)param.setValueAtTime(marks[i+1],marks[i]);
      else param.linearRampToValueAtTime(marks[i+1],marks[i]);
    }
  }
  function resonator(dst,kind,cutoff,q=.57){
    const f=node("createBiquadFilter",dst);f.type=kind;f.frequency.value=cutoff;f.Q.value=q;return f;
  }
  const stereo=()=>{const s=ctx.createBuffer(2,hz*9,hz);
    for(let ch=0;ch<2;ch++){const a=s.getChannelData(ch);for(let j=0;j<a.length;j++)a[j]=r()*2.-1.}return s};
  const texture=stereo();
  function wind(dst,kind,f,q,marks,rate=1){
    let g=gain(dst,0),filter=resonator(g,kind,f,q),n=node("createBufferSource",filter);
    n.buffer=texture;n.loop=true;n.playbackRate.value=rate;
    curve(g.gain,marks);n.start(marks[0],r()*8);n.stop(Math.min(55,marks[marks.length-2]+.012));return filter
  }
  function tone(dst,start,seconds,f0,f1,volume,attack=.009,pan=0,type="sine"){
    let p=node("createStereoPanner",dst);p.pan.value=pan;
    const e=gain(p,0),o=node("createOscillator",e);o.type=type;
    o.frequency.setValueAtTime(f0,start);
    o.frequency.exponentialRampToValueAtTime(f1,start+seconds);
    e.gain.setValueAtTime(0,start);
    e.gain.linearRampToValueAtTime(volume,start+attack);
    e.gain.exponentialRampToValueAtTime(.000015,start+seconds);
    o.start(start);o.stop(start+seconds+.004);
  }
  const comp=node("createDynamicsCompressor",ctx.destination);comp.threshold.value=-12;comp.knee.value=13;comp.ratio.value=3.3;comp.attack.value=.009;comp.release.value=.23;
  const out=gain(comp,.9);curve(out.gain,[0,.41,.32,.95,53.74,.94,54.92,.64,55,0]);
  const galley=gain(out),storm=gain(out),abyss=gain(out);
  curve(galley.gain,[0,1,11.7,1,15.4,.7,16.6,0,47.54,0,49.31,1,53.4,1,54.89,.5]);
  curve(storm.gain,[0,.056,11,.062,14,.18,15.65,.39,16.66,.98,34.92,1,35.88,.87,36.32,.019,44.72,.023,45.27,.89,46.54,.92,47.84,.29,49.25,.083,53.77,.051,54.47,0]);
  curve(abyss.gain,[0,0,35.65,0,36.29,1,44.16,1,45.13,0,55,0]);
  // Compressor motor, a distant pair of mains harmonics and an escapement.
  for(const [freq,g]of [[49.94,.017],[99.8,.009],[151.1,.0036],[199.6,.0031],[300.4,.0014]]){
    const o=node("createOscillator",gain(galley,g));o.frequency.value=freq;o.start(0)
  }
  wind(galley,"bandpass",163,.72,[0,.082,14,.084,17,0,46,0,49,.086,55,.064]);
  wind(galley,"bandpass",1045,.91,[0,.009,14,.009,17,0,46,0,49,.012,55,.009]);
  for(let i=0;i<55;i++){
    const t=i+.14,even=i%2===0;
    if(i>16&&i<48)continue;
    tone(galley,t,.061,even?1673:1395,1100,.037,.0007,-.44);
    tone(galley,t+.023,.045,even?2359:1921,1830,.017,.0006,-.46);
    wind(galley,"bandpass",even?3655:2901,1.6,[t,0,t+.002,.173,t+.015,.023,t+.039,0]);
  }
  const swell=[0,1,3.7,.84,8,1,12,.86,15,1.12,17,.91,19,.63,20.3,1.06,21.7,.71,23.68,.85,25.13,1.39,27.8,.59,29.6,.84,30.89,1.19,31.64,.84,33.6,1.12,34.16,.8,35.84,1.59,36.21,.97,43,.68,44.95,1.46,45.73,.87,47.67,1.27,51,.73,55,.61];
  const amplitudes=(a,k)=>a.map((v,i)=>i%2?v*k:v);
  wind(storm,"lowpass",146,.79,amplitudes(swell,1.17),.867);
  wind(storm,"bandpass",473,.56,amplitudes(swell,.36),1.042);
  wind(storm,"bandpass",2300,1.2,amplitudes(swell,.089),.82);
  wind(storm,"highpass",5564,.68,amplitudes(swell,.035),1.33);
  const howl=wind(storm,"bandpass",492,7.2,amplitudes(swell,.142),1.12);
  curve(howl.frequency,[0,366,12,424,17,695,19,501,25,713,27,530,30,417,33,570,36,799,42,240,45,468,47,665,51,324,55,294]);
  // Distant thunder crosses the wall earlier than the broad room reflections.
  for(let i=0;i<strikes.length;i++){
    const t=strikes[i]+.074+.174*r(),outside=t<16.4||t>47.6,below=t>36.25&&t<44.83;
    const route=outside?galley:below?abyss:storm,power=(outside?.52:below?.21:1.)*(.69+.38*r());
    const tail=Math.min(54.97,t+1.96);
    wind(route,"lowpass",outside?109:203,.93,[t,0,t+.052,2.7*power,t+.26,.74*power,t+.48,1.31*power,tail,0],.51+r()*.4);
    wind(route,"bandpass",outside?225:413,.72,[t,0,t+.016,.47*power,t+.159,.17*power,t+.69,0],1.11);
    tone(route,t+.017,1.34,68+r()*19,27,power*.192,.034,r()*.39-.2);
    if(!outside&&!below)wind(storm,"highpass",1931,.61,[t,0,t+.006,.149,t+.038,.048,t+.139,.018,t+.303,0])
  }
  for(let i=0;i<54;i++){
    let t=16.4+i*.36+r()*.27;
    wind(storm,"bandpass",800+r()*1800,.47,[t,0,t+.10,.076,t+.46,0],.76+r()*.82)
  }
  for(const t of [15.79,47.33]){
    tone(out,t,.87,293,58,.084,.344);
    tone(out,t+.082,.67,571,224,.036,.205);
    wind(out,"bandpass",1840,.36,[t-.38,0,t+.21,.123,t+.85,0])
  }
  for(const t of [35.92,44.79]){
    tone(out,t,.975,122,26,.252,.103);
    wind(out,"lowpass",346,1.73,[t,0,t+.102,1.77,t+.39,.33,t+.98,0]);
    for(let j=0;j<30;j++){let f=317+r()*1034;tone(out,t+r()*.66,.045+r()*.082,f,f*1.23,.005+r()*.018,.005,r()-.5)}
  }
  wind(abyss,"lowpass",93,.78,[35,0,36.32,.58,38,.34,40,.28,42,.52,44,.44,46,0],.52);
  for(const [pitch,gainScale,delay]of [[1,1,0],[1.496,.49,.094],[2,.28,.067],[2.019,.16,.39],[3.01,.148,.293],[4.986,.083,.43]]){
    const pan=node("createStereoPanner",abyss);curve(pan.pan,[37,.52,39,.371,41,-.078,43,-.51]);
    const volume=gain(pan,0),o=node("createOscillator",volume);
    curve(o.frequency,amplitudes([37,39,37.69,42,38.17,48,39.52,65.53,40.22,64.83,40.89,58.37,42,49.62,43.75,33.8,45,32.82],pitch));
    curve(volume.gain,amplitudes([36.72,0,37.37+delay,.012,39.78+delay,.08,40.31+delay,.124,41.64+delay,.057,42.71+delay,.028,44.52,0],gainScale));
    o.start(36.72);o.stop(45);
  }
  for(let i=0;i<32;i++){let t=36.4+r()*8,f=327+r()*1118;tone(abyss,t,.13,f,1.14*f,.004+r()*.014,.009,r()-.5)}
  for(const t of [53.06,53.25]){
    const scale=t>53.2?1:.58;
    for(const [f,v]of [[877,.059],[1408,.091],[2325,.04],[3467,.019],[4513,.013]])tone(out,t,.87,f,f*.992,v*scale,.0013,.17);
  }
  wind(out,"bandpass",751,1.24,[54.06,0,54.29,.17,54.35,.052,54.48,.28,54.69,.15,54.91,0]);
  for(const [t,f]of [[54.29,261],[54.46,175],[54.59,339],[54.72,281]])tone(out,t,.159,f,f*.57,.056,.037,.16);
  return ctx.startRendering()
}
export class Score{
  constructor(){this.ctx=null;this.source=null}
  prime(){
    this.ctx??=new AudioContext({latencyHint:"interactive"});
    return this.ctx.resume()
  }
  play(buffer,offset){
    this.stop();const s=this.ctx.createBufferSource();s.buffer=buffer;
    s.connect(this.ctx.destination);s.start(0,offset);this.source=s;
  }
  stop(){if(this.source){try{this.source.stop()}catch{}this.source.disconnect();this.source=null}}
}
