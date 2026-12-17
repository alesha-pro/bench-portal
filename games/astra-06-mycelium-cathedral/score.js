import {LENGTH,HIT,BEAT} from './timeline.js';

// The same fixed, sample-accurate performance runs in a browser worker and in
// the offline WAV writer. No decoded sound assets, random phase or network I/O.
export function synthesize(rate,duration,period,finalHit) {
 const n=Math.round(rate*duration),dt=1/rate,TAU=2*Math.PI;
 const L=new Float32Array(n),R=new Float32Array(n);
 const {sin,cos,pow,min,max,abs,exp,floor,sqrt,tanh}=Math;
 let state=0x4b63ab4d;
 function rand(){state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296}
 function smooth(a,b,x){const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
 const env=(x,length,a,d)=>smooth(0,a,x)*smooth(0,d,length-x);
 const pan=l=>sqrt((1-l)*.5);
 const sample=t=>max(0,min(n,Math.round(t*rate)));
 const bipolar=()=>rand()*2-1;

 // A rank of subtly detuned stopped pipes, with independent wind pressures.
 function pipe(f,start,end,attack,release,level,spread,colour=0) {
  const begin=sample(start),stop=sample(end);
  const ll=pan(spread),rr=pan(-spread),w=TAU*f*dt;
  let p=rand()*TAU,h=rand()*TAU,wave=rand()*TAU,wind=0;
  const unison=1+bipolar()*.00236;
  const even=.12+.24*colour,third=.36-.231*colour,fifth=.033+colour*.059;
  for(let i=begin;i<stop;i++){
   const t=(i-begin)*dt;
   const amp=level*env(t,end-start,attack,release);
   if((i&31)===0)wind=wind*.96+.04*bipolar();
   const a=.897+.073*sin(wave+t*1.64)+.083*wind;
   p+=w*(1+.00079*sin(wave+4.76*t)+.0006*wind);
   h+=w*unison;
   const s=sin(p),c=cos(p),s2=2*s*c,s3=s*(3-4*s*s),s5=s*(5+s*s*(-20+16*s*s));
   const signal=a*amp*(s+even*s2+third*s3+fifth*s5+.036*s2*(4*c*c-2));
   const neighbour=.211*amp*sin(h);
   L[i]+=ll*signal+rr*neighbour;R[i]+=rr*signal+ll*neighbour;
  }
 }
 const D=73.41619,minor=174.614115;
 // Levels arrive when the feeder system, arcade, windows and rose take hold.
 pipe(D/2,2.11,29.81,5.38,3.94,.088,-.08,.17);
 pipe(D,4.83,24.42,5.23,3.61,.081,-.36,.4);
 pipe(110,8.23,27.1,4.94,4.01,.061,.32,.04);
 pipe(D*2,11.81,26.41,4.51,4.35,.04,.57,.34);
 pipe(minor,14.41,31.21,3.81,5.91,.051,-.46,.67);
 pipe(220.3,16.48,27.65,4.12,4.44,.037,.19,.17);
 pipe(261.626,18.03,28.6,4.63,4.92,.026,-.49,.53);
 pipe(293.66,19.47,28.35,3.24,3.86,.034,.14,.74);
 pipe(329.63,20.44,25.75,2.03,3.27,.024,.45,.08);
 pipe(440,21.76,28.5,2.2,3.92,.016,-.46,.6);
 pipe(D/2,25.72,44.46,2.16,5.12,.081,-.03,.54);
 pipe(65.407,28.56,34.51,2.19,2.611,.073,.11,.09);
 pipe(98.018,29.32,42.52,3.26,3.47,.047,.48,.35);
 pipe(146.835,30.16,42.65,3.31,5.04,.057,-.41,.67);
 pipe(196.14,32.12,39.2,3.81,3.25,.031,.14,.28);
 pipe(261.51,32.39,42.91,4.319,4.324,.023,-.432,.41);
 pipe(246.937,36.83,44.09,3.542,3.69,.019,.331,.78);
 pipe(55,37.51,53.416,5.03,3.14,.055,.2,.067);
 pipe(D*1.5,41.21,53.34,6.15,1.64,.047,-.27,.4);
 pipe(164.716,44.83,53.24,6.724,1.19,.024,.49,.81);
 pipe(155.563,47.16,53.23,5.68,.821,.021,-.31,.441);
 pipe(554.34,49.19,53.31,3.62,.37,.022,.347,.73);
 pipe(587.53,50.34,53.311,2.65,.22,.016,-.63,.5);

 // Noise filtered twice produces a soft breath in the space between impulses.
 function wind(start,end,level,attack,release,slow,fast,location,texture=0) {
  const begin=sample(start),stop=sample(end);
  let lo=0,hi=0,mid=0,side=0;
  const p=pan(location),q=pan(-location);
  const a=1-exp(-TAU*slow*dt),b=1-exp(-TAU*fast*dt);
  for(let i=begin;i<stop;i++){
   const t=(i-begin)*dt,amp=level*env(t,end-start,attack,release);
   const x=bipolar(),y=bipolar();
   lo+=a*(x-lo);hi+=b*(x-hi);
   mid+=a*(y-mid);side+=b*(y-side);
   const s=amp*(1.-.29*texture+.29*texture*sin(t*9.61))*(hi-lo);
   const v=amp*.477*(side-mid);
   L[i]+=s*p+v*q;R[i]+=s*q-v*p;
  }
 }
 wind(1.513,2.882,.131,.38,.944,87,1172,-.09,1);
 wind(2.281,14.73,.219,3.339,5.43,24,183,-.14,.48);
 wind(6.121,21.491,.17,6.4,3.612,163,635,.33,.497);
 wind(12.83,21.33,.316,4.64,3.8,32,132,-.27,.7);
 wind(16.43,25.367,.147,6.14,2.3,174,902,.46,.26);
 wind(25.49,31.332,.401,3.638,2.11,26,284,.05,.24);
 wind(28.24,31.781,.153,1.537,1.8,521,2647,-.52,.28);
 for(let j=0;j<6;j++){
  const t=29.71+j*3.97;
  wind(t,t+2,.153,.925,1.06,53,401,-.37,.286);
  wind(t+2.11,t+3.773,.278,.631,1.17,37,193,.29,.34);
 }
 wind(47.12,53.286,.169,5.02,.431,182,994,-.24,.8);

 // Resonant, falling-pressure impacts. These have a different pitch trajectory
 // from the body of the pipe rank, so even the lowest cracks stay legible.
 function thud(at,amplitude,hz,drop,tau,length,location,snap=.23) {
  const begin=sample(at),end=sample(at+length);
  const ll=pan(location),rr=pan(-location);
  let low=0,band=0;
  for(let i=begin;i<end;i++){
   const t=(i-begin)*dt;
   const phase=TAU*(hz*t+drop*tau*(1-exp(-t/tau)));
   const amp=amplitude*(1-exp(-t*1191))*exp(-t*5.9/length);
   const s=bipolar();low+=.084*(s-low);band+=.38*(s-band);
   const crack=snap*(band-low)*exp(-t*129);
   const y=amp*(.82*sin(phase)+.19*sin(phase*2.025)+crack);
   L[i]+=ll*y;R[i]+=rr*y;
  }
 }
 function crack(at,amp,len,hz,location,wet=0){
  const from=sample(at),stop=sample(at+len),panL=pan(location),panR=pan(-location);
  let slow=0,fast=0,s=0;
  const k=.044+rand()*.174;
  for(let i=from;i<stop;i++){
   const t=(i-from)*dt,u=t/len,noise=bipolar();
   fast+=k*(noise-fast);slow+=.014*(noise-slow);
   s+=TAU*hz*dt*(1+wet*1.518*u);
   const envelope=amp*exp(-u*5.11)*min(1,t*3309);
   const tone=.443*sin(s)+.19*sin(1.963*s)+.043*sin(4.037*s);
   const v=envelope*(tone*(.36+.369*abs(wet))+1.32*(fast-slow)+.126*noise*exp(-u*34.));
   L[i]+=v*panL;R[i]+=v*panR;
  }
 }
 thud(1.833,.291,57,233,.031,.554,-.1,.92);
 thud(1.906,.517,33,98,.063,1.743,.04,.42);
 for(let i=0;i<58;i++)crack(1.827+.72*rand()**3,.053+rand()*.167,.037+.213*rand(),184+rand()*2114,bipolar()*.71,bipolar()*.81);
 for(let i=0;i<276;i++) {
  const start=2.31+rand()*18.54,location=bipolar()*.881;
  const viscosity=rand();
  const scale=.31+.69*smooth(2,7,start)*smooth(21,18,start);
  const len=.029+.28*rand()**2,f=134+rand()**2*1657;
  const gain=(.033+.17*rand()**2)*scale;
  crack(start,gain,len,f,location,viscosity*.93);
  if(rand()<.49)crack(start+.013+rand()*.037,.588*gain,len*.59,f*1.17,location,-.456);
 }
 for(const at of [5.36,6.72,7.92,9.4,10.99,12.58,14.33,15.86,17.65,18.66,20.57,21.88]){
  const loc=.58*bipolar();
  thud(at,.181+.147*rand(),34+rand()*42,68,.057,.852+rand()*.47,loc,.817);
  for(let k=0;k<12;k++)crack(at+.389*rand()**1.3,.063+.152*rand(),.077+rand()*.143,84+rand()*449,loc,.464*bipolar());
 }
 thud(22.887,.277,36.71,22,.187,1.86,.02,.276);
 thud(29.883,.347,28,63,.182,2.16,-.13,.036);
 for(let i=20;i>0;i--){
  const at=finalHit-period*i;
  const pressure=.087+.473*smooth(30,45,at)+.043*sin(i*2.1);
  thud(at,pressure,37.72,62,.034,.683,-.11,.079);
  thud(at+period*.187,pressure*.627,51,44,.026,.512,.061,.068);
  crack(at+.005,pressure*.124,.219,117,.164,-.172);
  wind(at-.016,at+.219,.231*pressure,.034,.2,196,983,.09,.44);
 }
 thud(finalHit,.912,32,91,.039,.817,0,.821);
 thud(finalHit+.014,.384,65,68,.047,.478,.09,.5);
 crack(finalHit+.008,.53,.153,157,.18,-.264);

 // Eight mutually coupled acoustic paths. A Householder reflection preserves
 // energy; low-pass losses and feedback set the decay of the growing nave.
 const periods=[.0439,.0561,.0673,.0789,.0846,.1018,.1192,.1421];
 const banks=periods.map(v=>new Float32Array(Math.floor(v*rate)|1));
 const ptr=new Int32Array(8),tap=new Float32Array(8);
 let dcL=0,dcR=0;
 for(let i=0;i<n;i++){
  const time=i*dt;
  const space=smooth(1.7,25.,time);
  const feedback=.642+.162*space;
  const dryL=L[i],dryR=R[i];
  let sum=0;
  for(let j=0;j<8;j++){
   const y=banks[j][ptr[j]];
   tap[j]+=.413*(y-tap[j]);sum+=tap[j];
  }
  for(let j=0;j<8;j++){
   const impulse=(j&1?dryL:dryR)*(j===1||j===6?-1:1);
   banks[j][ptr[j]]=.326*impulse+feedback*(tap[j]-.25*sum);
   ptr[j]++;if(ptr[j]>=banks[j].length)ptr[j]=0;
  }
  const wet=.146+.377*space;
  const a=dryL+wet*(tap[0]+tap[2]-tap[4]+tap[6]);
  const b=dryR+wet*(tap[1]+tap[3]-tap[5]+tap[7]);
  dcL+=.001614*(a-dcL);dcR+=.001614*(b-dcR);
  const master=.9*(1-smooth(finalHit+.116,finalHit+.213,time));
  L[i]=tanh(1.947*(a-dcL))*master;R[i]=tanh(1.947*(b-dcR))*master;
 }
 return [L,R];
}

// The first click creates the AudioContext. Seeking and pausing restart a buffer
// source at exactly the same sample offset; the audio clock drives the rail.
export class Organ {
 constructor(){
  this.rate=48000;this.audio=null;this.source=null;this.pcm=null;
  this.ready=new Promise(resolve=>{
   const params=[this.rate,LENGTH,BEAT,HIT];
   const fallback=()=>{this.pcm=synthesize(...params);resolve()};
   try{
    const src='const synthesize='+synthesize.toString()+';onmessage=e=>{const [l,r]=synthesize(...e.data);postMessage([l,r],[l.buffer,r.buffer]);}';
    const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    const worker=new Worker(u);
    worker.onmessage=e=>{this.pcm=e.data;worker.terminate();URL.revokeObjectURL(u);resolve()};
    worker.onerror=e=>{e.preventDefault();worker.terminate();URL.revokeObjectURL(u);fallback()};
    worker.postMessage(params);
   }catch{fallback()}
  });
 }
 stop(){
  if(this.source){this.source.stop();this.source.disconnect();this.source=null}
 }
 play(at) {
  if(!this.pcm&&!this.buffer)return;
  this.stop();
  try{
   if(!this.audio)this.audio=new AudioContext({latencyHint:'playback'});
   const ac=this.audio;
   if(ac.state==='suspended')ac.resume().catch(()=>{});
   if(!this.buffer) {
    this.buffer=ac.createBuffer(2,this.pcm[0].length,this.rate);
    this.pcm.forEach((ch,i)=>this.buffer.copyToChannel(ch,i));
    this.pcm=null;
   }
   const src=ac.createBufferSource();src.buffer=this.buffer;src.connect(ac.destination);
   this.start=ac.currentTime-at+.024;
   src.start(this.start+at,at);
   this.source=src;
  } catch(e){console.warn('WebAudio:',e.message)}
 }
 time(fallback){return this.source&&this.audio.state==='running'?Math.max(0,this.audio.currentTime-this.start):fallback}
}
