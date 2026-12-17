// Procedural stereo score. Identical PCM is used by Web Audio and the frame exporter.
const tau=2*Math.PI,{sin,cos,exp,min,max,sqrt}=Math;
const smooth=(a,b,t)=>{let k=max(0,min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
const bell=(d,w)=>exp(-d*d/(w*w));
export function soundtrack(sr=44100){
 const count=Math.floor(sr*54),L=new Float32Array(count),R=new Float32Array(count);
 let seed=0x39a72367;
 const noise=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)*4.656612873077393e-10-1};
 let windL=0,windR=0,mist=0,mist2=0,rumble=0,forest=0,hum=0,cloud=0,sub=0,back=0;
 let low=0,phase=.73,amp=0,vibrato=0,fibre=0;
 for(let i=0;i<count;i++){
  const t=i/sr,dt=1/sr,p=t*tau/6-.82;
  const sine=sin(p),pressure=.206+.794*Math.abs(cos(p)),rise=smooth(12,25,t),land=1-smooth(12,23,t),eye=smooth(38,49,t);
  const a=noise(),b=noise(),c=noise();
  rumble+=.0074*(c-rumble);forest+=.093*(a-forest);windL+=.036*(a-windL);windR+=.043*(b-windR);
  mist+=.0069*(a-mist);mist2+=.0072*(b-mist2);sub+=.0029*(c-sub);back+=.0013*(c-back);cloud+=.027*(c-cloud);
  amp+=.00173*(a-amp);vibrato+=.00061*(b-vibrato);fibre+=.136*(b-fibre);
  const wind=land*(.141+.083*sine+.049*sin(p*2.28)+.162*bell(t-1.15,.91)+.071*bell(t-10.3,1.84));
  const inhalation=(.192+.217*pressure)*(1-.46*rise+.253*eye);
  const broad=wind*(forest-windL)*.239;
  const breath=inhalation*(1.57*(rumble-back)+.389*(cloud-rumble))+.477*(sub-back);
  const rumbleNote=.071*pressure*(.64+.5*rise)*(sin(36.71*tau*t+.31*sine)+.46*sin(73.42*tau*t+.74*sine));
  let sum=breath+rumbleNote;
  // A periodic glottal source, imperfectly locked upper partials and breath noise.
  const speed=24.64+1.76*sine+.54*sin(t*4.31)+.19*sin(t*13.21)+26*vibrato;
  phase+=speed*dt*tau;
  const ph=phase+.044*sin(phase*.351)+amp*.88;
  const carrier=sin(ph)+.52*sin(ph*2+.28)+.336*sin(ph*3+.84)+.183*sin(ph*5+1.16)+.11*sin(ph*6+.89);
  const burr=Math.pow(.5+.5*sin(ph+.42),4);
  const grille=sin(ph*4.031+1.54*sin(ph*.21))*.216+sin(ph*7+.21*t)*.083;
  const purr=(.005+.058*smooth(9,33,t)+.074*eye)*(.41+.69*pressure)*(.996+1.81*amp);
  sum+=(carrier+grille+burr*(fibre*1.01+cloud*2.37))*purr;
  const vast=rise*(1-smooth(44.1,52.1,t));
  const swell=bell(t-23.18,3.91)+.42*bell(t-45.9,1.75);
  const pad=(.011+.036*vast+.028*swell);
  const drift=sin(t*.7284)*.329;
  const string=pad*(sin(73.42*tau*t+drift)+.55*sin(110*tau*t-.53*sine)+.36*sin(146.81*tau*t+.48*drift));
  const upper=(sin(220.092*tau*t+.174*sine)+sin(277.21*tau*t+.45*drift)*.46)*(.011*vast+.019*swell);
  const floor=sin(tau*32.707*t+.53*drift)*.133*(bell(t-24.24,1.46)+.49*bell(t-46.4,1.92));
  sum+=string+floor;
  const flyby=(.137*bell(t-15.7,2.52)+.113*bell(t-42.37,1.12))*(cloud+3.1*(sub-back));
  const wide=windL*.78+mist*.37,depth=windR*.78+mist2*.47;
  L[i]=sum+wind*wide+broad+flyby*.85+upper+.051*vast*mist;
  R[i]=sum+wind*depth-broad*.64+flyby+upper*.78+.051*vast*mist2+.013*vast*sin(110.271*tau*t+.34);
 }
 for(let bird=0;bird<21;bird++){
  const start=.64+bird*.681+noise()*.43,pan=.53+.39*noise(),base=1517+582*noise();
  const vol=.025*(.73+.43*noise())*(1-smooth(9.9,14.4,start));
  const chirps=2+Math.floor((1+noise())*1.8);
  let s=start;
  for(let ch=0;ch<chirps;ch++){
   let angle=0;const len=.106+.046*noise(),f=base*(1+.11*noise()),pitch=.28+.31*noise();
   for(let i=Math.floor(s*sr);i<Math.floor((s+len)*sr);i++){
    const k=(i/sr-s)/len;
    angle+=tau/sr*f*(.846+.272*sin(k*3.45)+pitch*k+.024*sin(k*24));
    const call=vol*sin(Math.PI*k)**2*(sin(angle)+.164*sin(2.012*angle));
    L[i]+=call*pan;R[i]+=call*(1-pan);
    L[i+Math.floor(.243*sr)]+=call*.166*(1-pan);R[i+Math.floor(.317*sr)]+=call*.2*pan;
   }
   s+=len+.083+.057*noise();
  }
 }
 for(const [start,pitch,gain,decay,pan] of [[13.53,220,.026,3.2,.61],[18.28,293.66,.019,4,.36],[22.74,440,.022,3.6,.79],[25.88,369.99,.016,6.1,.36],[32.07,277.18,.022,5.5,.26],[37.14,330,.018,3.6,.62],[44.93,587.33,.018,3.7,.66],[46.44,880,.013,2.12,.33],[47.79,1108.73,.01,1.4,.52]]){
  for(let i=Math.floor(sr*start);i<count&&i<(start+decay*3.2)*sr;i++){
   let t=i/sr-start,a=t*tau*pitch,k=(1-exp(-t*6.16))*exp(-t/decay);
   const x=gain*k*(sin(a+.09*sin(t*1.07))+.62*sin(a*1.00172)+.147*sin(a*2.017-.46*t)+.081*sin(a*3.91));
   L[i]+=x*pan;R[i]+=x*(1-pan);
  }
 }
 // Cross-channel early reflections and a slow soft-knee tail.
 const delayL=Math.floor(sr*.3291),delayR=Math.floor(sr*.4761);
 let peak=0;
 for(let i=0;i<count;i++){
  const t=i/sr,fade=smooth(0,.337,t)*smooth(54,51.99,t);
  if(i>=delayL)L[i]+=.104*R[i-delayL];
  if(i>=delayR)R[i]+=.127*L[i-delayR];
  L[i]=Math.tanh(L[i]*1.449)*fade;R[i]=Math.tanh(R[i]*1.449)*fade;
  peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
 }
 const scale=.862/Math.max(.47,peak);
 for(let i=0;i<count;i++){L[i]*=scale;R[i]*=scale}
 return {L,R,sr};
}
export function soundPlayer(){
 let ctx=null,buf=null,voice=null,zero=0,offline=null;
 function prepare(){if(!offline&&!buf)offline=soundtrack()}
 function warm(){
  return new Promise(resolve=>{
   try{
    const worker=new Worker(new URL('./score-worker.js',import.meta.url),{type:'module'});
    worker.onmessage=e=>{offline=e.data;worker.terminate();resolve()};
    worker.onerror=e=>{e.preventDefault();worker.terminate();prepare();resolve()};
   }catch{prepare();resolve()}
  })
 }
 function halt(){if(voice){voice.stop();voice.disconnect();voice=null}}
 function play(t=0){
  if(!window.AudioContext)return;
  ctx||=new AudioContext({latencyHint:'playback'});
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  if(!buf){prepare();buf=ctx.createBuffer(2,offline.L.length,offline.sr);buf.copyToChannel(offline.L,0);buf.copyToChannel(offline.R,1);offline=null}
  halt();voice=ctx.createBufferSource();voice.buffer=buf;voice.connect(ctx.destination);zero=ctx.currentTime-t;voice.start(0,t);
 }
 return {prepare,play,halt,warm,time:()=>ctx?.state==='running'?ctx.currentTime-zero:null};
}
