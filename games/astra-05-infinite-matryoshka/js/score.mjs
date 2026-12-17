// All sound sources are generated here. The WebAudio worker and the film
// exporter call the same synthesiser, with identical sample times and seed.
export const RATE=48000, DURATION=52, SAMPLES=RATE*DURATION;
const tau=2*Math.PI, {sin,cos,exp,sqrt,floor,pow,abs}=Math;
const clamp=x=>x<=0?0:x>=1?1:x;
const smooth=x=>x*x*(3-2*x);
const up=(t,a,b)=>smooth(clamp((t-a)/(b-a)));
const bed=(t,a,b,c,d)=>up(t,a,b)*up(t,d,c);
const gauss=x=>exp(-x*x);
const note=(f,t,p=0)=>sin(tau*f*t+p);

// The phase integral is proportional to the instantaneous frequency.
// After 52 seconds each voice occupies exactly its neighbour's old phase,
// three octaves above itself. The outer voices have zero gain *and* slope.
export function shepard(t){
  const x=t/DURATION,glide=3*x,rate=3*Math.LN2/DURATION;
  let k=tau*146.83238*exp((glide-6)*Math.LN2)/rate;
  let mid=0,side=0;
  for(let j=-6;j<=3;j++,k*=2){
    const octave=glide+j;
    if(abs(octave)>=3)continue;
    const w=.5+.5*cos(Math.PI*octave/3);
    const voice=sin(k+.047*sin(k*3)+.043*sin(tau*x*4+octave))*w*w;
    mid+=voice;
    side+=voice*.21*sin(octave*2.1+tau*x*2);
  }
  return [mid,side];
}

// Eight decorrelated, low-pass combs. Reading the last few seconds first
// makes the reverberator periodic even if a reflection straddles the cut.
function roomTone(bus,out,delays){
  for(let k=0;k<delays.length;k++){
    const n=delays[k],ring=new Float32Array(n);
    let index=0,lo=0;
    const feedback=pow(.001,n/(2.9*RATE));
    for(let i=-4*RATE;i<SAMPLES;i++){
      const u=i>=0?i:i+SAMPLES;
      const value=ring[index];
      lo+=.329*(value-lo);
      ring[index]=bus[u]+lo*feedback;
      index++;if(index===n)index=0;
      if(i>=0)out[i]+=.076*lo;
    }
  }
}
function airFilter(){
  let fog=0,rumble=0,sea=0,air=0;
  return (x,deep,wind,street,weather)=>{
    fog+=.0042*(x-fog);rumble+=.017*(x-rumble);
    sea+=.087*(x-sea);air+=.54*(x-air);
    return deep*(rumble-fog)+wind*(sea-rumble)+street*(air-sea)+weather*(x-air);
  };
}
export function synthesize(){
  const left=new Float32Array(SAMPLES),right=new Float32Array(SAMPLES);
  const bus=new Float32Array(SAMPLES);
  let seed=0x86e0b35;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const white=()=>rand()*2-1;
  const airA=airFilter(),airB=airFilter();
  for(let i=0;i<SAMPLES;i++){
    const t=i/RATE,o=tau*t/DURATION;
    const pulse=up(t,7,2.35)+up(t,46.1,51.3);
    const flight=bed(t,3.4,8.6,14.4,20.71);
    const sun=bed(t,13.2,17.3,19.45,23.71);
    const cloud=bed(t,20.32,24.56,26.7,29.48);
    const wet=bed(t,23.58,25.97,28.39,29.86)+bed(t,30.66,31.72,36.89,38.21)*.74;
    const city=bed(t,29.29,31.1,34.88,37.94);
    const study=bed(t,35.4,38.49,44.28,48.11);
    const pixel=bed(t,42.13,46.04,48.31,51.23);
    const wave=gauss((t-7.83)*.94)+gauss((t-16.84)*.771)+gauss((t-30.17)*1.19);
    const windUp=.82+.09*sin(1.81*t)+.089*sin(4.17*t);
    const breath=pulse*up(Math.min(t,DURATION-t),0,.61)*(.54+.46*sin(2.14*t+.33));
    const [tone,path]=shepard(t);
    const amp=.019+.011*flight+.014*sun+.011*pixel+.009*wave-.006*study;
    let mid=tone*amp,side=path*amp;
    // A low pedal and unsynchronised harmonics, detuned by fractions of a Hz.
    if(flight+sun>0){
      const gain=.37*flight+.27*sun;
      mid+=gain*(.093*note(36.708,t)+.038*note(73.34,t,.5*sin(t*.71))+.027*note(110.098,t));
      mid+=flight*(.012*note(164.807,t)+.007*note(220.36,t)*sin(t*.563));
      side+=gain*.015*note(147.21,t)*sin(.761*t);
      const chorus=note(293.666,t,.38*sin(1.04*t))+.61*note(440.04,t,.51)+.31*note(659.164,t);
      mid+=sun*.014*chorus;side+=sun*.004*note(439.721,t,.44);
    }
    if(wave>0)mid+=.048*wave*note(42.19,t,.4*sin(t*1.3));
    if(city>0){
      // Traffic travelling in opposite directions; slight Doppler shift.
      const pass=gauss((t-31.84)*1.06),rail=gauss((t-33.28)*.87);
      mid+=city*(.016*note(55.4,t)+.009*note(110.85,t,.7*sin(t*3.3)));
      mid+=.024*pass*sin(tau*(119*t-9*(t-31.86)**2));
      mid+=.015*rail*sin(tau*(147*t-8*(t-33.32)**2));
      side+=.006*pass*note(91.2,t)*sin(5.09*t);
    }
    if(study+pixel>0){
      mid+=study*(.011*note(50,t)+.008*note(100,t,.08*sin(13.21*t))+.002*note(201.3,t));
      mid+=pixel*(.004*note(440,t)+.0028*note(879.86,t,.8*sin(t*3.1))+.0018*note(1320.71,t));
      side+=pixel*.0017*note(761.9,t);
    }
    let deep=.212*flight+.15*sun+.52*cloud+.32*city+.076*study+.16*breath+.33*wave;
    const wind=(.137*cloud+.037*city+.013*study+.033*breath+.076*wave)*windUp;
    const street=(.062*wet+.014*city+.016*cloud+.004*study)*windUp;
    const weather=.027*wet+.003*study;
    const a=airA(white(),deep,wind,street,weather);
    const b=airB(white(),deep,wind,street,weather);
    left[i]=mid+side+.84*a+.16*b;
    right[i]=mid-side+.84*b+.16*a;
    bus[i]=mid*(.12+.38*flight+.26*sun+.22*wave);
  }
  // Source-local attack envelopes are silent at t=0. Events can be scheduled
  // on either side of frame zero, with circular tails rather than hard gates.
  function spot(start,length,pan,send,render){
    const a=Math.round(start*RATE),n=Math.round(length*RATE);
    const gL=sqrt(1-pan),gR=sqrt(1+pan);
    for(let j=0;j<n;j++){
      const p=(a+j+SAMPLES)%SAMPLES;
      const x=render(j/RATE)*clamp((n-j)/Math.min(.015*RATE,n*.17));
      left[p]+=x*gL;right[p]+=x*gR;bus[p]+=x*send;
    }
  }
  for(let i=-7;i<=7;i++){
    const t=.397+i*.923+.039*sin(1.744*i)+.015*sin(i*3.137);
    for(const k of [0,1]){
      const f=k?59:43,weight=k?.108:.156;
      const loud=weight*up(abs(t),6.83,3.47);
      let noise=0;
      spot(t+k*(.192+.017*sin(i)),.42,-.058,.19,u=>{
        noise+=.024*(white()-noise);
        const beat=tau*(u*f+(k?.437:.659)*(1-exp(-61*u)));
        return loud*(1-exp(-191*u))*exp(-(k?31:19)*u)*(sin(beat)+.37*sin(2.09*beat)+1.42*noise);
      });
    }
  }
  function bell(t,f,gain,pan,fall=1.12){
    spot(t,4.18,pan,1.13,u=>{
      const env=gain*(1-exp(-61*u))*exp(-fall*u);
      return env*(note(f,u)+.36*note(f*2.003,u)+.18*note(f*3.014,u)*exp(-.74*u));
    });
  }
  bell(5.41,440,.009,-.42);bell(7.693,293.666,.019,.33,.814);
  bell(10.118,587.33,.012,.51);bell(12.84,659.25,.011,-.51);
  bell(15.732,880,.008,.37);bell(17.42,146.832,.034,-.09,.71);
  bell(19.55,220,.016,.25,.84);bell(20.74,329.63,.009,-.52);
  // Thunder follows the flash. Staggered lowpass bursts and a dry crack.
  for(const [t,g] of [[25.198,.141],[25.43,.092],[25.97,.042]]){
    let lo=0,bp=0;
    spot(t,2.7,.07,.68,u=>{
      const x=white();lo+=.016*(x-lo);bp+=.152*(x-bp);
      const rumble=4.21*lo+.78*bp*exp(-11*u)+.31*x*exp(-39*u);
      return g*up(u,0,.014)*exp(-2.84*u)*(rumble+.57*note(37,u,1.36*sin(34*u)));
    });
  }
  // Individual taps in stereo rather than a loop of recorded rain.
  for(let i=0;i<2171;i++){
    const t=24.88+13.01*rand(),g=.0023+.018*pow(rand(),3);
    const w=bed(t,24.88,26.61,28.88,29.97)+bed(t,31.13,34.4,37.48,37.89);
    if(w<.01)continue;
    const f=817+2981*rand(),s=95+198*rand();
    spot(t,.061,white()*.91,.29,u=>w*g*exp(-s*u)*(note(f,u+tanhDrop(u))+.41*white())*up(u,0,.00081));
  }
  function tanhDrop(u){return .00042*(1-exp(-450*u))}
  for(const [t,f,g,pan]of [[26.132,2311,.019,-.45],[27.76,1120,.027,.29],[28.483,726,.038,-.26],[29.549,378,.057,.03],[29.78,201,.051,-.27],[36.773,1172,.027,-.41],[37.018,907,.021,.23]]){
    spot(t,.59,pan,1.275,u=>g*(1-exp(-335*u))*exp(-18*u)*note(f,u+.0093*exp(-58*u)));
  }
  bell(29.64,110,.026,.21,.97);
  // Distant pair of motor horns drifting past the bridge.
  for(const [t,f,pan]of [[31.058,308,-.49],[33.318,362,.57]]){
    spot(t,1.26,pan,.91,u=>{
      const q=u-.056*u*u;
      return .0089*bed(u,0,.118,.31,.922)*(note(f,q)+.56*note(f*1.259,q)+.31*note(f*2,q));
    });
  }
  for(let i=37;i<48;i++){
    const g=.028*bed(i,36.24,38.3,44.6,47.65);
    const f=i%2?1271:1013;
    spot(i+.158,.105,.48,.39,u=>g*up(u,0,.00048)*exp(-112*u)*(white()+.83*note(f,u)+.36*note(f*2.13,u)));
    spot(i+.173,.098,.47,.17,u=>g*.46*up(u,0,.00047)*exp(-141*u)*(.77*white()+note(f*1.41,u)));
  }
  bell(38.07,220,.009,-.23,1.87);bell(43.97,440,.009,.48,1.32);bell(46.418,293.666,.011,-.38,1.41);
  roomTone(bus,left,[1553,1867,1933,2357]);
  roomTone(bus,right,[1597,1789,1973,2411]);
  // Smooth saturation to preserve the chest and thunder transients. One
  // mastering gain for both channels, without a limiter pumping at the seam.
  let energy=0,max=0;
  for(let i=0;i<SAMPLES;i++){
    const a=left[i],b=right[i];energy+=a*a+b*b;
    max=Math.max(max,abs(a),abs(b));
  }
  const gain=Math.min(.168/sqrt(energy/(2*SAMPLES)),1.68/max);
  for(let i=0;i<SAMPLES;i++){
    left[i]=.875*Math.tanh(left[i]*gain);
    right[i]=.875*Math.tanh(right[i]*gain);
  }
  return [left,right];
}

if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  const channels=synthesize();
  self.postMessage(channels,channels.map(c=>c.buffer));
}
