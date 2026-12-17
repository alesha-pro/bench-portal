/**
 * IZ NANKA / magnet tape simulation.
 * No audio files or LAN dependencies. Sample index is the conductor; Web Audio
 * plays this stereo score directly and the export tool uses the same function.
 */
const sr=44100,duration=54,N=sr*duration,tau=2*Math.PI,midi=n=>440*2**((n-69)/12);
const s=Math.sin,c=Math.cos,f=Math.floor,exp=Math.exp;
const clamp=x=>Math.max(0,Math.min(x,1));
function smooth(a,b,x){
 const u=clamp((x-a)/(b-a));return u*u*(3-2*u)
}
function random(n){
 return ()=>{n=Math.imul(n,1664525)+1013904223|0;return (n>>>0)/4294967296}
}
export async function soundtrack(yieldPoint=async()=>{}){
 const rand=random(41158);
 const left=new Float32Array(N),right=new Float32Array(N),space=new Float32Array(N),echo=new Float32Array(N);
 let i=0,t=0;
 const mix=(t,x,p=0,send=.25,repeat=.0)=>{
  left[t]+=x*(.706-.48*p);right[t]+=x*(.706+.48*p);space[t]+=x*send;echo[t]+=x*repeat;
 };
 const render=(at,dur,gen)=>{
  let b=Math.max(0,f(at*sr)),e=Math.min(N,f((at+dur)*sr));
  for(let k=b;k<e;k++)gen(k,(k-b)/sr,k/sr);
 };
 // Channel one, a valve set and a small voice from a distant band.
 let lp=0,low=0,vib=0,hiss=0;
 render(0,18,(k,x)=>{
  let h=rand()*2-1;
  lp+=.079*(h-lp);low+=.008*(lp-low);hiss+=.275*(h-hiss);
  const amount=.73+.64*smooth(2.6,9.4,x)-1.37*smooth(11.6,17.95,x);
  let buzz=s(tau*50*x+.16*s(tau*.22*x))+.31*s(tau*100*x-.33*s(x*3));
  let air=amount*(.011*buzz+.023*(hiss+.34*h)+.042*(lp-low));
  if(rand()>.99983)air+=(rand()-.42)*.19*amount;
  mix(k,air,-.47,.23);
 });
 const tune=[66,69,74,73,71,69,66,64,62,66,69,68,69,71,69,66,64,62,61,64,66,69,71,73,74,76,73,69,71,66,64,62];
 for(let j=0;j<tune.length;j++){
  let sec=1.1+.433*j+(j%3===1?.037:0),hz=midi(tune[j]),phase=0;
  render(sec,.64,(k,x,t)=>{
   phase+=tau*hz*(1+.0045*s(tau*4.83*t)+.0024*c(.731*t))/sr;
   let breath=smooth(0,.067,x)*(1-smooth(.245,.63,x))*(.45+.55*smooth(1,7,t))*(1-smooth(11.85,14.56,t));
   let v=.63*s(phase+.22*s(2*phase))+.29*s(2*phase+.61)+.082*s(3*phase+.55*s(phase))+.045*s(4*phase);
   mix(k,.053*v*breath,-.58,.26);
  })
  if(j%3===0){
   let key=midi([50,45,47,45,43,47,45][(j/3)%7]);
   render(sec,1.37,(k,x,t)=>{
    let a=smooth(0,.106,x)*(1-smooth(.656,1.37,x))*(1-smooth(11,14.12,t));
    mix(k,.019*a*(s(tau*x*key)+.58*s(tau*x*key*1.5)), -.56,.35)
   })
  }
 }
 await yieldPoint();
 // The bowed B string and its first two sympathetic harmonics naturally beat.
 const center=midi(38);
 for(let layer=0;layer<6;layer++){
  const ratios=[.5,1,1.004,1.5,2.001,3.995],gain=[.142,.115,.074,.077,.043,.014];
  let phase=rand()*tau;
  const hz=center*ratios[layer];
  render(3.28+layer*.72,49,(k,x,t)=>{
   const pulse=smooth(11,23,t),rush=smooth(36,52.39,t);
   let wow=.0012*s(.774*t+layer*3)+.0008*s(3*x);
   phase+=tau*hz*(1+wow+.047*rush*rush)/sr;
   let a=smooth(0,6.54,x)*(.73+.29*pulse+.33*rush-.19*smooth(26.,37.,t));
   a*=.91+.103*s(t*.731+layer*1.37)+.06*s(t*1.174);
   const flutter=s(t*.151)*.44+.26+.61*rush;
   let w=s(phase+flutter*s(phase*2.001))+.173*s(phase*2.001+.132*s(phase));
   mix(k,w*gain[layer]*a,layer<2?0:(layer%2?.64:-.64),.2)
  });
  if(!(layer%2))await yieldPoint();
 }
 // Karplus-Strong string. A short, slanting bridge produces the jawari buzz.
 function tanpura(at,note,dur,vol,pan,bend=.007,echo=.22){
  let freq=midi(note),lag=Math.max(12,Math.round(sr/freq));
  const buffer=Float32Array.from({length:lag},()=>rand()*2-1);
  for(let j=0;j<lag;j++){
   let q=j/lag;
   buffer[j]=.55*buffer[j]+.26*s(tau*q)+.19*s(2*tau*q+.095)+.21*s(3*tau*q+.16)
  }
  let ptr=0,prev=0,phase=0,ring=0,last=0;
  render(at,dur,(k,x,t)=>{
   let z=buffer[ptr],fing=.205+.088*c(t*1.439);
   let y=z*(1-fing)+prev*fing;
   let excitation=.29*exp(-21*x);
   buffer[ptr]=(.9927-excitation*.005)*y+.012*excitation*(rand()-.5);
   prev=z;ptr=(ptr+1)%lag;
   phase+=tau*freq*(1+bend*exp(-8.2*x)+.0023*s(tau*5.3*x)*(1-exp(-4*x)))/sr;
   let harmonic=.33*s(phase+.831*s(2*phase)*exp(-2.1*x))+.24*s(2.001*phase)+.077*s(4.016*phase);
   ring+=.102*(Math.max(y-.069,0.)-ring);
   let muted=.17*(y-last)+.36*ring;last=y;
   const env=smooth(0,.0052,x)*exp(-1.76*x/dur)*(1.-smooth(.63*dur,dur,x));
   mix(k,(.74*y+harmonic+muted)*env*vol,pan,.57,echo)
  });
 }
 const opening=[[5.81,50],[8.16,57],[9.381,62],[10.72,63],[11.78,57],[12.26,50],[13.43,54],[14.31,55],[15.37,57],[16.21,62],[16.621,63],[17.67,69],[18.39,66],[19.17,62],[20.01,57],[21.45,58],[21.82,57],[22.47,54],[23.21,50]];
 for(let j=0;j<opening.length;j++){
  let [at,note]=opening[j];tanpura(at,note,2.77,.105+.057*smooth(6,16,at),.47*s(j*2.205),j%4===0?.028:.009);
 }
 const mode=[50,57,62,63,66,62,57,55,57,58,62,69,67,66,63,62];
 for(let j=0;j<48;j++){
  let note=mode[j%mode.length],at=23.92+j*.3125+(j%2?.046:0);
  tanpura(at,note,j%4===0?2.36:1.47,j%4===0?.202:.102+.04*rand(),.51*s(j*1.47),.009,.169);
  if(j%8===0)tanpura(at+.052,note-12,2.79,.153,-.21,.006,.154)
 }
 await yieldPoint();
 // Felt low drum, pair of wood blocks, brass before the camera passes each arch.
 function thump(at,weight,soft=false){
  let power=soft?.56:.83;
  render(at,1.53,(k,x)=>{
   const a=smooth(0,soft?.011:.0025,x);
   let phase=tau*((soft?47:39)*x+power*(1.-exp(-43*x)));
   const room=.13*s(phase*1.64+.073)*exp(-7.7*x);
   let a1=(.753*s(phase)*exp(-5.4*x)+room+.083*(rand()-.5)*exp(-66*x));
   mix(k,weight*a*a1,.0,.138)
  })
 }
 for(const at of [12.64,16.83,19.46,21.52,23.91,31.55,37.77,40.12,47.5])thump(at,.284);
 for(let j=0;j<50;j++){
  let at=18.94+j*.625;
  if(j<8&&j%2)continue;
  let g=(.071+.079*smooth(18,26,at))*(1-.66*smooth(34,39,at)+smooth(43,50,at));
  thump(at,g*(j%4===0?1.55:1),true);
  if(j%4===1||j%4===2)thump(at+.426,g*.71,true);
  for(let d=0;d<=1;d++){
   let start=at+.329+d*.114;
   render(start,.224,(k,x)=>{
    let f=tau*(d?383:287)*(x+.00084*(1.-exp(-112*x)));
    let sample=.43*s(f)+.38*s(1.78*f)+.37*(rand()-.5);
    mix(k,sample*exp(-23*x)*g*(d?.145:.29),d?-.36:.46,.43,.237)
   })
  }
 }
 function sweep(at,dur,volume,pan,cutoff){
  let lp=0,lp2=0,hp=0,phase=0;
  render(at-dur*.73,dur,(k,x)=>{
   let p=x/dur;
   let a=smooth(0,.68,p)*(1-smooth(.689,1,p));
   let cut=.011+.171*a*cutoff;
   lp+=cut*(rand()*2-1-lp);lp2+=cut*(lp-lp2);hp+=.004*(lp2-hp);
   phase+=tau*(152+116*(1-p))/sr;
   mix(k,volume*(lp2-hp+.064*s(phase))*a,pan*(p*2-1),.38)
  })
 }
 for(let [at,dur,vol] of [[1.86,2.43,.12],[4.08,3.32,.24],[12.723,3.4,.271],[17.172,4.26,.22],[22.78,2.43,.316],[26.91,1.11,.467],[30.67,1.1,.453],[34.23,1.89,.42],[37.66,3.57,.24],[41.22,3.15,.272],[48.79,1.56,.267],[49.42,1.22,.232],[51.21,1.61,.273],[52.53,2.74,.644]])sweep(at,dur,vol,(rand()>.5?1:-1)*.87,1.17);
 await yieldPoint();
 // Eight folding transpositions form the inverse sound perspective inside the vortex.
 for(let j=0;j<8;j++){
  let phase=rand()*tau;
  render(36.01,16.76,(k,x,t)=>{
   let q=x/16.76,oct=(j+q*1.72+3.36*q*q)%8;
   let f=center*.5*2**oct;
   let env=exp(-.37*(oct-3)**2)*smooth(0,.23,q)*smooth(0,.42,oct)*(1-smooth(6.63,7.95,oct));
   phase+=tau*(f+.0007*f*s(x*3.94))/sr;
   let p=.69*s(t*.761+q*q*13+j);
   let w=s(phase+.88*s(.5*phase)*q*q)+.078*s(phase*3.003);
   mix(k,env*.123*(.23+.77*q)*w,p,.54,.23)
  })
 }
 for(let j=0;j<29;j++){
  let at=38.963+.609*j-.00613*j*j;
  let notes=[62,69,74,75,78,79,81,78,74,69,67,66,63,62,57,54];
  tanpura(at,notes[j%notes.length],2.29,.101+.027*rand(),Math.sin(j*.581)*.67,.02,.23)
 }
 function prismatic(at,pitch,pan,amp){
  const hz=midi(pitch);
  render(at,1.81,(k,x)=>{
   let p=tau*hz*x*(1.-.009*x),a=smooth(0,.0015,x);
   let shimmer=.37*s(p)+.219*s(1.008*p)+.29*exp(-7*x)*s(p*2.77)+.11*exp(-12*x)*s(4.23*p);
   mix(k,amp*a*shimmer*exp(-3.63*x),pan,.72,.39)
  })
 }
 for(let i=0;i<9;i++){
  prismatic(48.52+i*.318,[83,86,82,78,81,74,75,69,74][i],.89*s(i*2.19+.4),.129+rand()*.068);
 }
 await yieldPoint();
 // Two cross-fed delay heads and four damped reverberant paths.
 for(let j=0;j<2;j++){
  const channel=j?left:right,other=j?right:left,D=Math.round((j?.3113:.46813)*sr);
  const tape=new Float32Array(D);let a=0;
  for(let k=0;k<N;k++){
   let m=k%D;
   a+=.21*(tape[m]-a);tape[m]=echo[k]+.284*a;
   channel[k]+=a*.69;other[k]+=a*.149
  }
 }
 const delays=[1453,1633,2147,2671],buffers=delays.map(d=>new Float32Array(d)),damp=[0,0,0,0];
 for(let k=0;k<N;k++){
  const input=space[k]*.268;
  const d0=k%1453,d1=k%1633,d2=k%2147,d3=k%2671;
  const a=damp[0]+=.43*(buffers[0][d0]-damp[0]);
  const b=damp[1]+=.37*(buffers[1][d1]-damp[1]);
  const c=damp[2]+=.315*(buffers[2][d2]-damp[2]);
  const d=damp[3]+=.34*(buffers[3][d3]-damp[3]);
  const r=.398+.041*smooth(sr*13,sr*41,k);
  buffers[0][d0]=input+(a+b+c+d)*r;
  buffers[1][d1]=input+(a-b+c-d)*r;
  buffers[2][d2]=input+(a+b-c-d)*r;
  buffers[3][d3]=input+(a-b-c+d)*r;
  left[k]+=(a-c+d)*.84;right[k]+=(b+c-d)*.88;
 }
 for(let k=f(52.47*sr);k<N;k++){
  const stop=1.-smooth(52.514,52.612,k/sr);
  left[k]*=stop;right[k]*=stop
 }
 // The clock is intentionally outside the effect returns. This is the only object
 // that survives the flash; two dry impacts remain once even the room has gone.
 for(let j=0;j<108;j++){
  let tick=.135+j*.5;
  if(tick>51.1&&tick<53.03)continue;
  const pitch=j%2?812:1128;
  const amp=tick>53?.248:.193*(1-.915*smooth(10.8,22,tick));
  for(const [lag,mul] of [[0,1],[.0098,.28],[.054,.13],[.102,.046]]){
   let lp=0;
   render(tick+lag,.19,(k,x)=>{
    const hit=rand()*2-1;
    lp+=.28*(hit-lp);
    const p=tau*pitch*x;
    const a=(.28*(hit-lp)+.45*s(p)+.23*s(p*2.736))*exp(-156*x);
    const b=.129*s(p*.33)*exp(-37*x)+.125*s(p*1.34)*exp(-56*x);
    mix(k,amp*mul*(a+b),tick>53?-.21:-.54,0)
   })
  }
 }
 // DC blocker and soft limiter with inter-channel gain matched sample for sample.
 for(const data of [left,right]){
  let low=.0;
  for(let k=0;k<N;k++){
   low+=.0016*(data[k]-low);
   const v=(data[k]-low)*1.82;
   data[k]=.96*v/Math.sqrt(1.+v*v)
  }
 }
 return {left,right,sr,duration}
}
export function transport(samples){
 let context=null,source=null,audio=null,cue=0,time=0;
 function stop(){
  if(source){source.stop();source.disconnect();source=null}
 }
 function play(offset){
  stop();if(!context){
   context=new AudioContext({latencyHint:'playback',sampleRate:samples.sr});
   audio=context.createBuffer(2,samples.left.length,samples.sr);
   audio.copyToChannel(samples.left,0);audio.copyToChannel(samples.right,1);
  }
  context.resume().catch(()=>{});
  source=context.createBufferSource();source.buffer=audio;source.connect(context.destination);
  cue=context.currentTime;time=offset;source.start(cue,offset)
 }
 return {stop,play,current:()=>context&&source&&context.state==='running'?context.currentTime-cue+time:null};
}
// Synthesis has a separate clock and cannot stall the render loop. If a hosting
// sandbox blocks module workers the same DSP runs in short cooperative slices.
export async function prepare(){
 let worker=null,url=null;
 try{
  const address=JSON.stringify(new URL('./score.js',import.meta.url).href);
  const body='import {soundtrack} from '+address+'; soundtrack().then(p=>self.postMessage(p,[p.left.buffer,p.right.buffer]))';
  url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}));
  const data=await new Promise((resolve,reject)=>{
   worker=new Worker(url,{type:'module'});
   worker.onmessage=event=>resolve(event.data);
   worker.onerror=e=>{e.preventDefault();reject(e)};
  });
  return transport(data)
 }catch{
  return transport(await soundtrack(()=>new Promise(done=>setTimeout(done,0))))
 }finally{worker?.terminate();if(url)URL.revokeObjectURL(url)}
}
