// "Last station" · deterministic stereo sound score.
// Both the browser and offline capture use the same sample generator.
// No compressed samples or media downloads.
import {SECONDS} from './timeline.js';
export const HZ=44100, HORIZON=46.29, AFTERGLOW=48.17;
function compose(SECONDS,HZ,HORIZON,AFTERGLOW){
 const TAU=Math.PI*2;
 const {sin,cos,exp,pow,sqrt,floor}=Math;
 function ramp(a,b,v){
   const x=Math.max(0,Math.min(1,(v-a)/(b-a)));
   return x*x*(3-2*x);
 }
 function seed(n){return (a=0,b=1)=>{
   n=(n+0x6D2B79F5)|0;
   let t=Math.imul(n^n>>>15,1|n);
   t=t+Math.imul(t^t>>>7,61|t)^t;
   return a+(b-a)*((t^t>>>14)>>>0)/4294967296;
 };}
 const rng=seed(978131);
 const noise=()=>rng(-1.,1.);
 const frames=floor(HZ*SECONDS),L=new Float32Array(frames),R=new Float32Array(frames);
 const inv=1/HZ,rad=TAU/HZ;
 const bed=floor(HZ*HORIZON);
 const echoA=new Float32Array(9601),echoB=new Float32Array(13553);
 function voice(offset,duration,pan,amplitude,timbre){
   let start=floor(offset*HZ),end=Math.min(frames,start+floor(duration*HZ));
   let l=amplitude*sqrt(.5-pan*.49),r=amplitude*sqrt(.5+pan*.49);
   for(let i=Math.max(0,start);i<end;i++){
     const v=timbre((i-start)*inv,i-start);
     L[i]+=v*l;R[i]+=v*r;
   }
 }
 // Rain on awnings. A pair of independently evolving filtered beds and a tuned rumble.
 for(let ear=0;ear<2;ear++){
   let dst=ear?R:L,prev=0,high=0,mid=0,deep=0;
   for(let i=0;i<bed;i++){
     let x=i*inv,n=noise();
     prev+=.286*(n-prev);high+=.7*(n-high);mid+=.014*(prev-mid);deep+=.0028*(mid-deep);
     const rain=(1-ramp(10.,16.6,x))*(.87+.054*sin(2.6*x+ear)+.064*cos(.94*x));
     const storm=ramp(9.,22.,x)*(1.-ramp(35.,45.1,x));
     dst[i]+=(.032*(high-prev)+.040*prev+.092*mid)*rain;
     dst[i]+=(.105*mid+.63*deep)*storm+deep*(.21+.36*ramp(31.,46.,x));
   }
 }
 // Sub pressure and phased fifths. Stretch every instantaneous frequency on approach.
 let p=0,q=0,w=0,grind=0;
 for(let i=0;i<bed;i++){
   let s=i*inv,city=1-ramp(9.,17.,s),rise=ramp(1.,39.,s),stretch=1.-.49*ramp(38.,46.3,s);
   p+=rad*(34.61+rise*7.48+.55*sin(s*.36))*stretch;
   q+=rad*(51.91+.29*sin(.42*s)+10.47*rise)*stretch;
   w+=rad*(91.67+1.28*sin(s*.67)+34.24*rise)*stretch;
   grind+=.012*(noise()-grind);
   const pulse=.72+.2*cos(s*1.53)+.055*sin(s*3.);
   let bass=(sin(p)+.22*sin(2.*p+.14*sin(q))+.11*sin(3.*p))*(.017+.158*rise+.058*ramp(38.,45.,s));
   bass+=sin(q+grind*.6)*(.019+.057*rise);
   let vibrato=sin(w+1.36*sin(.32*s)+.38*sin(.032*q));
   let whine=city*(.017*sin(.43*w)+.009*sin(3.13*w)+.007*vibrato);
   let pressure=(.022+.028*rise)*pulse*(.58*vibrato+.62*sin(.5*w));
   L[i]+=bass+pressure+whine;
   R[i]+=bass+pressure*.79+whine*.65+.009*city*sin(1.78*w+.35);
 }
 // Near drops, distinct from the continuous high-frequency bed.
 for(let j=0;j<1370;j++){
   let onset=rng(0,14.67),f=rng(490,3440),decay=rng(51,173),v=rng(.016,.108);
   voice(onset,.105,rng(-1,1),v*(1.-ramp(9.,14.75,onset)),s=>{
     const env=exp(-s*decay);
     return env*ramp(0.,.0017,s)*(.55*sin(TAU*f*s*(1.-.23*env))+noise()*.21);
   });
 }
 // Syllabic, intentionally unintelligible platform announcements:
 // four mutually beating harmonics inside two moving formant bands.
 function radio(offset,base,pan){
   for(let j=0;j<9;j++){
     let h=rng(.089,.214),pitch=base*rng(.84,1.18),f=rng(530.,754.),g=rng(980.,1710.);
     let start=offset+j*.201+(j>=4?.27:0.);
     voice(start,h,pan,.022,s=>{
       let ph=TAU*pitch*s*(1.-.065*s/h);
       let vowel=sin(f*TAU*s+.56*sin(ph))*.28+sin(g*TAU*s+.51*cos(ph))*.22;
       return (sin(ph)*.46+vowel+sin(ph*2.)*.21+noise()*.121)*sin(Math.PI*s/h);
     });
   }
 }
 radio(1.74,178,-.59);radio(7.68,204,.41);
 for(const [peak,side,freq] of [[1.68,-1,155],[4.44,.94,128],[6.87,-.81,112],[8.87,.93,141],[11.15,-.72,172],[15.61,.91,118]]){
   let wh=0,z=0;
   const len=2.42;
   voice(Math.max(0,peak-len),len*2.,side,.148,s=>{
      let d=s-len;
      wh+=rad*freq*(1.-.245*Math.tanh(d*4.));
      z+=.09*(noise()-z);
      let whoosh=1/(1.+sq(d*2.4));
      return whoosh*(.46*sin(wh)+.2*cos(wh*1.53)+1.47*z+.127*cos(wh*3.19));
   });
 }
 function sq(x){return x*x;}
 // Window failure: multi-cluster inharmonic impacts with asymmetric decay.
 for(const [when,total] of [[11.24,42],[12.83,49],[14.12,107],[15.50,63],[16.38,60],[18.41,100],[20.8,84],[23.2,68],[25.13,95],[28.3,60],[33.85,31],[38.9,24],[41.78,18]]){
   for(let n=0;n<total;n++){
     const a=when+.94*pow(rng(),2.),f=rng(890.,6880.)*(1.-.67*ramp(28.,45.,a));
     const pan=rng(-1.,1.),d=rng(18.,96.),shift=rng(.85,1.23);
     voice(a,.21,pan,rng(.004,.048),s=>{
       const p=s*TAU*f;
       return (sin(p)*.38+.47*sin(p*shift)+.22*sin(1.41*p)+.22*noise())*exp(-d*s)*(1.-exp(-s*1500.));
     });
   }
 }
 // Bowed beams under shear: drifting resonances and abrupt stick-slip.
 for(let j=0;j<41;j++){
   let when=rng(9.7,41.45),f=rng(121.,612.),d=rng(1.42,5.07),a=0.,smooth=0.;
   voice(when,d,rng(-.93,.93),rng(.013,.036),s=>{
     const u=s/d;
     a+=rad*f*(1.-u*.19+.14*sin(u*7.))*(1.-ramp(37.,46.8,s+when)*.64);
     smooth+=.19*(noise()-smooth);
     const slip=.43+.57*Math.abs(sin(a*.019+5.*smooth));
     return sin(Math.PI*u)*slip*(.54*sin(a+smooth)+.28*sin(a*1.428)+.16*sin(a*2.253)+.42*smooth);
   });
 }
 // Low orchestral undertow. Different beating rates provide movement without a loop.
 for(const [when,len,root,level] of [[1.,10.,69.296,.017],[6.2,12.7,103.826,.023],[10.,13.,82.407,.035],[16.,13.,92.498,.038],[21.,15.,69.296,.049],[26.,13.,82.406,.042],[31.,15.1,61.735,.041],[36.,10.4,123.471,.049]]){
   for(let r of [1,1.004,1.5,2.003]){
     let angle=rng(0,TAU);
     voice(when,len,rng(-.79,.79),level/r,s=>{
       let u=s/len;
       angle+=rad*root*r*(1.-.63*ramp(37.,46.35,when+s))*(1.+.003*sin(2.*s));
       return sin(Math.PI*u)*(.78*sin(angle)+.22*sin(2.*angle+.42)+.074*sin(3.*angle));
     });
   }
 }
 // Structural hits paired with the lift and infall.
 for(let [at,gain] of [[.24,.17],[10.77,.26],[12.28,.36],[15.11,.31],[18.37,.42],[21.70,.37],[24.17,.53],[29.16,.45],[33.71,.38],[38.03,.52],[42.67,.36],[45.82,.56]]){
   let decay=0.,air=0.;
   voice(at,3.07,0,gain,s=>{
     let u=TAU*(34.*s+3.42*(1.-exp(-s*21.)));
     decay+=.036*(noise()-decay);air+=.34*(noise()-air);
     let snap=.75*air*exp(-37.*s)+.64*decay*exp(-3.1*s);
     return (sin(u)*.81*exp(-s*1.6)+.41*sin(u*1.52)*exp(-s*3.2)+snap)*(1.-exp(-s*420.));
   });
 }
 // Diffuse cross echoes stop at the horizon, including all tails.
 let loL=0.,loR=0.;
 for(let i=0;i<bed;i++){
    const a=i%echoA.length,b=i%echoB.length,x=echoA[a],y=echoB[b];
    echoA[a]=.155*R[i]+.51*y;echoB[b]=.19*L[i]-.48*x;
    const gate=ramp(0.,.29,i*inv)*(1.-ramp(HORIZON-.038,HORIZON,i*inv));
    const cutoff=.42+.34*ramp(10.,17.,i*inv)-.58*ramp(37.,45.,i*inv);
    loL+=cutoff*(L[i]+x-loL);loR+=cutoff*(R[i]+y-loR);
    L[i]=Math.tanh(loL*1.32)*.93*gate;
    R[i]=Math.tanh(loR*1.32)*.93*gate;
 }
 L.fill(0,bed);R.fill(0,bed);
 voice(AFTERGLOW,4.65,0,.055,s=>sin(TAU*1174.66*s)*ramp(0,.58,s)*(1.-ramp(1.12,4.65,s)));
 return [L,R];
}
export function mixdown(){return compose(SECONDS,HZ,HORIZON,AFTERGLOW);}
export function soundtrack(){
 let ctx,buffer,source,channels,zero=0,pending;
 function prepare(){
  if(pending)return pending;
  pending=new Promise(resolve=>{
    const code='const mix=('+compose.toString()+');const b=mix('+[SECONDS,HZ,HORIZON,AFTERGLOW].join(',')+');self.postMessage(b,[b[0].buffer,b[1].buffer]);';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    let job;
    function finish(samples){job?.terminate();URL.revokeObjectURL(url);channels=samples;resolve();}
    try{
      job=new Worker(url);
      job.onmessage=e=>finish(e.data);
      job.onerror=e=>{e.preventDefault();finish(mixdown());};
    }catch{finish(mixdown());}
  });
  return pending;
 }
 function start(){
  if(!window.AudioContext)return;
  if(!ctx)ctx=new AudioContext({sampleRate:HZ,latencyHint:'playback'});
  ctx.resume();
  if(source){try{source.stop();source.disconnect();}catch{}}
  if(!buffer){
    if(!channels)channels=mixdown();
    buffer=ctx.createBuffer(2,channels[0].length,HZ);
    channels.forEach((samples,idx)=>buffer.copyToChannel(samples,idx));
    channels=null;
  }
  source=ctx.createBufferSource();source.buffer=buffer;
  source.connect(ctx.destination);zero=ctx.currentTime;
  source.start(zero);
 }
 return {start,prepare,pause(){return ctx?.suspend()},resume(){return ctx?.resume()},
  time(){return ctx?.state==='running'?ctx.currentTime-zero:null},
  state(){return ctx?.state||'silent'}};
}
