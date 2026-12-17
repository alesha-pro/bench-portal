import {DURATION,ease,clamp} from './motion.js';

// One Web Audio graph for real-time playback and offline film export.
// Times are relative to the first sample. No audio files are loaded.
export const SAMPLE_RATE=48000;
const TAU=2*Math.PI,SR=SAMPLE_RATE;
let printing,railCache;
export const soundtrack=()=>printing??=renderMix();
function compose(ctx,origin=0,destination=ctx.destination,warmOnly=false){
  let cursor=71087;
  const random=()=>(cursor=(Math.imul(cursor,1664525)+1013904223)>>>0)/4294967296;
  const signed=()=>random()*2-1;
  const buffer=(len,n=1)=>ctx.createBuffer(n,Math.round(len*SR),SR);
  const gain=(amount,dest)=>{
    const g=ctx.createGain();g.gain.value=amount;g.connect(dest);return g;
  };
  const ramp=(param,points,start=0)=>{
    for(let i=0;i<points.length;i++){
      const [s,v]=points[i];
      if(i===0)param.setValueAtTime(v,origin+start+s);
      else param.linearRampToValueAtTime(v,origin+start+s);
    }
  };
  const pan=(amount,dest)=>{
    const p=ctx.createStereoPanner();p.pan.value=amount;p.connect(dest);return p;
  };
  const filter=(kind,freq,Q,dest)=>{
    const f=ctx.createBiquadFilter();f.type=kind;f.Q.value=Q;
    if(Array.isArray(freq))ramp(f.frequency,freq);else f.frequency.value=freq;
    f.connect(dest);return f;
  };
  const echo=(target,time,level,feedback,dest,panValue)=>{
    const delay=ctx.createDelay(2);delay.delayTime.value=time;
    target.connect(delay);delay.connect(gain(level,pan(panValue,dest)));
    if(feedback)delay.connect(gain(feedback,delay));
  };
  const play=(b,sec,dest,level=1,offset=0,len=b.duration-offset,rate=1)=>{
    const src=ctx.createBufferSource();src.buffer=b;src.playbackRate.value=rate;
    src.connect(gain(level,dest));src.start(origin+sec,offset,len);return src;
  };
  const osc=(wave,freq,env,when,dest,mod)=>{
    const o=ctx.createOscillator(),g=gain(0,dest);
    if(typeof wave==='string')o.type=wave;else o.setPeriodicWave(wave);
    if(Array.isArray(freq))ramp(o.frequency,freq,when);
    else o.frequency.value=freq;
    if(mod){
      const vibrato=ctx.createOscillator();
      vibrato.frequency.value=mod[0];
      vibrato.connect(gain(mod[1],o.frequency));
      vibrato.start(origin+when);vibrato.stop(origin+when+env.at(-1)[0]);
    }
    o.connect(g);ramp(g.gain,env,when);
    o.start(origin+when);o.stop(origin+when+env.at(-1)[0]+.006);return o;
  };
  const noise=(seconds,channels=1)=>{
    const b=buffer(seconds,channels);
    for(let j=0;j<channels;j++){
      const arr=b.getChannelData(j);
      for(let i=0;i<arr.length;i++)arr[i]=signed();
    }
    return b;
  };
  const air=noise(6.51,2);
  const bed=(points,filterType,freq,Q,dest,panValue=0)=>{
    const g=gain(0,filter(filterType,freq,Q,pan(panValue,dest)));
    ramp(g.gain,points);
    const src=ctx.createBufferSource();src.buffer=air;src.loop=true;
    src.playbackRate.value=.88+random()*.236;src.connect(g);
    src.start(origin+points[0][0],random()*5.3);src.stop(origin+points.at(-1)[0]);
  };
  const atrium=ctx.createDynamicsCompressor();
  atrium.threshold.value=-12;atrium.knee.value=12;atrium.ratio.value=3.2;
  atrium.attack.value=.011;atrium.release.value=.33;
  atrium.connect(destination);
  const master=filter('highpass',25,-.16,atrium);
  const room=ctx.createConvolver(),ir=noise(2.92,2);
  for(let channel=0;channel<2;channel++){
    const arr=ir.getChannelData(channel);
    let low=0;
    for(let i=0;i<arr.length;i++){
      const t=i/SR;
      low+=.289*(arr[i]-low);
      arr[i]=low*ease(.015,.074,t)*Math.exp(-2.05*t)*(1-ease(2.35,2.92,t));
    }
  }
  room.buffer=ir;room.connect(gain(.8,master));
  const rail=filter('lowpass',[[0,7400],[10.82,6800],[13.2,1700],[15.68,494],[19.6,178],[25.,186],[31.,516],[34.,89]],-.5,master);
  const carriage=gain(1,rail);
  const tide=gain(1,master),ocean=filter('lowpass',2960,-.18,tide);
  const wind=gain(1,master),music=gain(1,master);
  carriage.connect(gain(.086,room));
  tide.connect(gain(.34,room));music.connect(gain(.53,room));
  echo(carriage,.078,.159,.22,rail,-.46);echo(carriage,.123,.102,.22,rail,.64);
  echo(tide,.497,.18,.34,master,.71);echo(tide,.783,.13,.27,master,-.57);
  const harmonic=pattern=>ctx.createPeriodicWave(Float32Array.from(pattern,()=>0),Float32Array.from(pattern));

  // Rail joints: each impact drives a bank of inharmonic, damped resonances.
  if(!railCache){
  const trucks=buffer(34,2),sides=[trucks.getChannelData(0),trucks.getChannelData(1)];
  for(let j=0;j<2;j++){
    const arr=trucks.getChannelData(j);
    let phase=0,pink=0,dark=0,body=0;
    for(let i=0;i<arr.length;i++){
      const t=i/SR,flutter=.72+.25*Math.sin(t*8.53+.13*Math.sin(t*2.21))+.12*Math.sin(t*13.2);
      const sub=signed();pink+=.174*(sub-pink);dark+=.018*(pink-dark);body+=.006*(dark-body);
      phase+=TAU*(51.26+j*.13+.631*Math.sin(.68*t)+.29*Math.cos(4.*t))/SR;
      const rattle=(.19*(pink-dark)+.72*dark+.58*body)*flutter;
      const hum=.052*Math.sin(phase)+.033*Math.sin(2.01*phase)+.019*Math.sin(4.065*phase);
      const flick=1-.92*ease(.74,.87,t)*(1-ease(1.37,1.58,t));
      const tunnel=1-.52*ease(12.4,18.1,t)+.22*ease(25.3,29.8,t);
      arr[i]=(rattle*(.58+.42*flick)+hum*flick)*tunnel*(1-ease(30.78,33.92,t));
    }
  }
  const joint=(at,force,side)=>{
    const modes=[[61,.139,.19],[123,.097,.122],[178,.058,.104],[388,.079,.055],[678,.161,.019],[1228,.05,.021]];
    const pitch=.951+.098*random(),n=Math.floor(.434*SR);
    let low=0;
    for(let i=0;i<n;i++){
      const t=i/SR;
      low+=.31*(signed()-low);
      let x=(.316*low+.11*signed())*Math.exp(-t*58);
      for(const [hz,tau,amp] of modes)x+=amp*Math.sin(TAU*hz*t*pitch)*Math.exp(-t/tau);
      x*=force*ease(0,.0013,t)*(1-ease(.31,.434,t));
      for(let j=0;j<2;j++){
        const p=Math.round(at*SR)+i+(side===j?0:63);
        if(p<trucks.length)sides[j][p]+=x*(side===j?1:.65);
      }
    }
  };
  for(let t=.052,k=0;t<32.9;t+=.832+.009*Math.sin(k*2.741),k++){
    const v=(.48+random()*.27)*(1.-.56*ease(10.,19.,t))*(1-ease(30.,33.,t));
    joint(t,v,k&1);joint(t+.117+.006*random(),.77*v,k&1);
    if(k%4===2)joint(t+.418,.41*v,1-(k&1));
  }
  railCache={trucks,cursor};
  }else cursor=railCache.cursor;
  if(warmOnly)return;
  play(railCache.trucks,0,carriage);
  bed([[0,.18],[3,.21],[7.5,.14],[12,.22],[16.,0]],'bandpass',1520,.82,carriage,.21);
  bed([[0,.31],[4.6,.32],[11.,.19],[22.,.04],[31.,.087],[33.,0]],'lowpass',165,-.2,carriage);
  for(let i=0;i<15;i++){
    const t=.14+i*.726;
    bed([[t,0],[t+.083,.076],[t+.226,0]],'bandpass',[[t,1198],[t+.16,486]],.8,carriage,i%2?-.43:.49);
  }
  const electric=harmonic([0,1,.42,.061,.076,.046,.016]);
  osc(electric,100,[[0,.023],[.414,.022],[.44,0],[.503,0],[.561,.021],[.72,.021],[.832,0],[1.429,0],[1.584,.023],[1.68,0],[1.825,.021],[10.5,.019],[15.,0]],0,carriage);
  for(const at of [.429,.786,1.543,1.693,1.797]){
    play(air,at,filter('bandpass',2219,1.31,carriage),.41,random()*3,.013);
    osc('sine',[[0,812],[.052,312]],[[0,0],[.001,.073],[.018,.016],[.062,0]],at,carriage);
  }
  osc('sine',[[0,94],[.27,52],[.96,39],[1.51,28]],[[0,0],[.27,.37],[.6,.236],[1.49,0]],.53,master);
  bed([[.31,0],[.821,.3],[1.1,.076],[1.74,0]],'bandpass',[[.31,1459],[.83,314],[1.53,93]],.6,master,-.27);

  // A PA chime followed by vowel formants through a narrow, rattling speaker.
  // The announcement has breath, consonants and cadence, but no actual words.
  const pa=filter('bandpass',1120,.89,pan(-.19,carriage));pa.connect(gain(.28,room));
  echo(pa,.09,.23,.24,carriage,.51);
  for(const [t,hz] of [[4.39,659.25],[4.76,493.88]]){
    for(const [k,level] of [[1,.078],[2.024,.026],[2.927,.013]])
      osc('sine',hz*k,[[0,0],[.011,level],[.149,level*.46],[.48,level*.12],[1.22,0]],t,pa);
  }
  const call=buffer(5.36),message=call.getChannelData(0);
  const vowels=[[510,1720,2620],[370,2140,2960],[661,1010,2470],[492,892,2199],[709,1230,2534],[293,820,2250]];
  const syllables=[[.063,.215,1,1.12],[.257,.192,0,.81],[.461,.249,4,.96],[.696,.26,3,.81],[.985,.116,5,.65],
    [1.213,.316,1,.98],[1.481,.237,2,1.16],[1.691,.346,5,.71],[2.282,.176,4,.84],[2.461,.295,0,1.07],
    [2.75,.182,2,.66],[2.937,.25,1,.95],[3.219,.16,0,.64],[3.595,.318,2,.99],[3.913,.175,3,.76],
    [4.087,.23,0,.86],[4.286,.355,2,1.07],[4.661,.321,5,.79]];
  for(const [at,len,index,accent] of syllables){
    const [a,b,c]=vowels[index],pitch=105+accent*27+signed()*8;
    let cycle=0;
    for(let i=0;i<len*SR;i++){
      const t=i/SR,x=t/len;
      const f0=pitch+13*Math.sin(3.841*x)+.73*signed();
      cycle+=1/SR;
      if(cycle>=1/f0)cycle-=1/f0;
      const vowel=.897*Math.sin(TAU*a*cycle)*Math.exp(-246*cycle)
        +.682*Math.sin(TAU*b*cycle)*Math.exp(-327*cycle)
        +.271*Math.sin(TAU*c*cycle)*Math.exp(-491*cycle);
      const consonant=(1-ease(.031,.29,x))*.49*signed();
      const vowelEnvelope=ease(0,.21,x)*(1-ease(.52,1,x));
      message[Math.round(at*SR)+i]+=.31*accent*(vowel*vowelEnvelope+consonant+.016*signed())*ease(0,.008,x);
    }
  }
  bed([[5.302,0],[5.36,.061],[10.56,.045],[10.68,0]],'bandpass',2508,.9,pa);
  play(call,5.43,pa);

  // Bubbles are short rising resonators, scattered to either side of the glass.
  const bubbles=buffer(19.6,2),left=bubbles.getChannelData(0),right=bubbles.getChannelData(1);
  for(let i=0;i<493;i++){
    const at=random()*19.28,f=192+random()**2*2060,p=.04+random()*.92;
    const len=.021+random()**2*.17,vol=(.019+random()**2*.094)*(1-Math.min(f/3676,.52));
    const a=ease(0,2.6,at)*(1-ease(15.1,19.1,at))*(.57+.37*Math.cos(at*2.76));
    for(let j=0;j<len*SR;j++){
      const x=j/SR/len,idx=Math.floor(at*SR)+j;
      const value=a*vol*Math.sin(TAU*f*j/SR*(1+.269*x))*Math.exp(-4*x)*ease(0,.051,x)*(1-ease(.6,1,x));
      left[idx]+=value*Math.sqrt(p);right[idx]+=value*Math.sqrt(1-p);
    }
  }
  play(bubbles,12.28,ocean);
  bed([[10.6,0],[14.2,.26],[17.3,.64],[23.7,.42],[29.2,.93],[32.79,0]],'lowpass',
    [[10.6,96],[17.92,236],[22.4,121],[26.3,184],[29.04,366],[32.7,85]],-.25,tide);
  bed([[11.32,0],[13.72,.16],[17.7,.22],[21.42,.092],[28.53,.19],[32.22,0]],'bandpass',
    [[11.31,1201],[14.7,492],[21.34,297],[28.,887],[32.43,147]],1.1,tide,.3);
  const whale=harmonic([0,1,.436,.322,.19,.089,.101,.045,.03,.021,.03]);
  function song(start,contour,level,position){
    const end=contour.at(-1)[0],roomTone=pan(position,ocean);
    const s=filter('lowpass',contour.map(([t,hz])=>[t+start,hz*5.6+239]),.82,roomTone);
    const env=[[0,0],[end*.106,level*.29],[end*.29,level],[end*.56,level*.74],[end*.759,level*.86],[end*.914,level*.24],[end,0]];
    osc(whale,contour,env,start,s,[.94+random()*.39,2.5]);
    osc('sine',contour.map(([t,f])=>[t,f*.502]),env.map(([t,v])=>[t,v*.46]),start+.054,s,[1.7,.9]);
    osc('sine',contour.map(([t,f])=>[t,f*2.015]),env.map(([t,v])=>[t,v*.21]),start+.11,pan(position*-.72,ocean),[3.39,3.61]);
  }
  song(12.41,[[0,137],[.682,167],[1.22,198],[2.06,182],[3.21,143],[3.914,141],[4.63,117]],.076,.39);
  song(17.23,[[0,191],[.831,229],[1.92,277],[2.65,284],[3.869,249],[4.48,187],[5.2,142]],.123,-.27);
  song(20.69,[[0,114],[.543,112],[1.109,121],[2.11,98],[3.98,82],[5.43,76]],.141,.31);
  song(24.11,[[0,153],[1.42,128],[2.64,151],[4.1,166],[4.79,126]],.08,-.31);
  song(39.72,[[0,187],[.864,218],[1.61,202],[2.72,149],[4.27,129]],.069,.48);
  song(43.27,[[0,71],[1.02,85],[1.6,111],[2.61,129],[3.29,123],[4.05,139],[5.66,105],[6.707,69],[7.94,58]],.275,-.22);
  // The hollow chest beats lose their edge as the jaws approach.
  for(let t=16.92;t<31;t+=1.527){
    for(const [dt,amp] of [[0,.116],[.242,.067]]){
      osc('sine',[[0,85],[.13,49],[.5,34]],[[0,0],[.052,amp],[.181,.33*amp],[.45,0]],t+dt,tide);
    }
  }

  // Negative space before the opening, then a close wind rush moving left to right.
  bed([[26.4,0],[29.,.14],[30.1,.18],[32.61,.34],[33.04,0]],'bandpass',
    [[26.4,84],[28.92,153],[30.6,243],[32.79,1163]],1.1,tide);
  bed([[32.92,0],[33.7,.12],[34.34,.43],[35.18,.39],[36.67,.12],[38.74,.056],[46.,.11],[51.3,0]],'lowpass',
    [[32.9,92],[34.38,1554],[36.5,487],[40.5,176],[46,327],[51.3,154]],-.43,wind);
  bed([[33.57,0],[34.72,.181],[36.3,.059],[38.8,.146],[41.2,.081],[48.48,.053],[51.1,0]],'bandpass',
    [[33.37,277],[34.96,1731],[36.42,754],[38.26,968],[40.8,569],[47.44,387],[51.,722]],.47,wind,-.36);
  bed([[33.98,0],[35.69,.076],[36.93,.036],[38.82,.092],[40.14,.053],[45.2,0]],'bandpass',3623,1.14,wind,.6);
  for(const [at,amp] of [[34.099,.432],[37.524,.208],[41.694,.121]]){
    osc('sine',[[0,93],[.164,47],[.65,39],[2.4,31]],[[0,0],[.041,amp],[.19,amp*.8],[.494,amp*.48],[1.519,amp*.073],[2.43,0]],at,master);
    bed([[at,0],[at+.022,.61*amp],[at+.434,.29*amp],[at+2.2,0]],'bandpass',[[at,1251],[at+.151,286],[at+.42,114]],.89,wind);
  }

  // Original modal progression. Each string desk has its own vibrato,
  // bow onset, small tuning offset and seat in the stereo field.
  const strings=harmonic([0,1,.67,.41,.28,.278,.139,.186,.109,.085,.117,.063,.054,.041,.061,.046,.034,.029,.023,.02]);
  const brass=harmonic([0,1,.78,.82,.58,.374,.227,.134,.087,.056,.033,.012]);
  const pads=harmonic([0,1,.31,.168,.089,.053,.016,.01]);
  const frequency=n=>440*2**((n-69)/12);
  const desk=(waveform,at,len,notes,level,spread,count,attack,release,lp)=>{
    const f=filter('lowpass',lp,-.18,music);
    for(let j=0;j<notes.length;j++){
      const hz=frequency(notes[j]);
      for(let i=0;i<count;i++){
        const near=j/(notes.length-1||1),seat=(near-.5)*spread+signed()*.228;
        const t=at+random()*.145;
        const strength=level*(.81+random()*.32)/Math.sqrt(count);
        const pitch=hz*(1+signed()*.0054);
        const env=[[0,0],[attack*.27,.25*strength],[attack,.95*strength],
          [Math.max(attack+.01,len*.51),strength*(.67+.28*random())],[len-release,strength*.74],[len,0]];
        const contour=[[0,pitch*.982],[attack*.41,pitch],[len*.67,pitch*1.0016],[len,pitch*.997]];
        osc(waveform,contour,env,t,pan(clamp(seat,-.99,.99),f),[3.75+random()*2.13,hz*(.0018+.0019*random())]);
      }
    }
  };
  desk(pads,10.36,10.14,[38,45,57,64],.037,1.12,2,3.32,2.38,886);
  desk(strings,17.38,9.51,[41,48,55,62],.046,1.19,3,2.97,2.74,1014);
  desk(pads,22.53,8.84,[36,43,50,57,60],.052,1.02,2,2.82,2.63,879);
  desk(strings,26.73,6.28,[33,45,52,59,64,69],.067,1.18,3,2.31,1.06,1898);
  desk(brass,28.94,4.18,[33,40,52,59],.074,1.01,2,1.97,.62,1142);
  desk(strings,33.18,5.93,[38,45,50,57,62,65,69,76],.081,1.32,3,1.21,1.5,2913);
  desk(brass,33.89,4.86,[26,38,45,53,57,64],.119,.973,2,.52,1.56,1612);
  desk(strings,37.14,5.83,[34,41,50,53,60,65,69,77],.071,1.25,3,.874,1.61,2802);
  desk(brass,37.35,5.13,[22,34,41,50,53,60],.093,.89,2,.594,1.39,1267);
  desk(strings,41.24,5.68,[36,43,52,55,62,64,67,74],.063,1.27,3,.79,1.76,2493);
  desk(brass,41.57,4.91,[24,36,43,52,55],.071,.68,2,.827,1.539,1322);
  desk(strings,45.12,6.23,[38,45,50,57,62,64,69,76],.053,1.24,3,1.29,2.16,1783);
  desk(pads,45.34,6.12,[26,38,45,50,54,61,69],.072,.966,2,.868,2.45,1053);
  for(const [i,n] of [74,76,81,77,74,72,69,67,72,76,79,81,76,74].entries()){
    const t=34.21+i*1.023;
    const chord=pan(.65*signed(),music);
    for(const [h,l] of [[1,.036],[2.009,.012],[3.021,.007]]){
      osc('sine',frequency(n)*h,[[0,0],[.038,l],[.303,l*.61],[.869,l*.31],[2.66,0]],t,chord);
    }
  }

}
async function renderMix(){
  const ctx=new OfflineAudioContext(2,SR*DURATION,SR);
  compose(ctx);
  const pcm=await ctx.startRendering();
  let peak=0;
  for(let c=0;c<2;c++){
    const samples=pcm.getChannelData(c);
    for(let i=0;i<samples.length;i++){
      const t=i/SR;
      samples[i]*=ease(0,.063,t)*(1-ease(49.21,51.85,t));
      peak=Math.max(peak,Math.abs(samples[i]));
    }
  }
  if(!Number.isFinite(peak)||peak<.0001)throw Error('Audio synthesis failed');
  const trim=.858/peak;
  for(let c=0;c<2;c++){
    const samples=pcm.getChannelData(c);
    for(let i=0;i<samples.length;i++)samples[i]*=trim;
  }
  return pcm;
}

// Only the relatively expensive, deterministic impacts need to be prepared
// before pressing Start. The synths, delay lines, filters, reverb and dynamics
// run in the live AudioContext, not in the visual animation loop.
export function prepareSound(){
  if(!railCache)compose(new OfflineAudioContext(2,128,SR),0,undefined,true);
}
export function liveTrack(muted){
  const ctx=new AudioContext({sampleRate:SR,latencyHint:'interactive'});
  let origin=0;
  const master=ctx.createGain(),volume=ctx.createGain();
  master.connect(volume);volume.connect(ctx.destination);
  volume.gain.value=muted?0:1;
  // Measured gain to match the offline print (-1.2 dBTP in the stereo WAV).
  const trim=1.0179435;
  const ready=(async()=>{
    // Acquire playback permission synchronously under the user's gesture.
    // Hold the audio clock while scheduling the large graph on slow devices.
    await ctx.resume();
    await ctx.suspend();
    origin=ctx.currentTime+.034;
    const curve=Float32Array.from({length:64},(_,i)=>trim*ease(0.,63.,i));
    master.gain.setValueCurveAtTime(curve,origin,.063);
    master.gain.setValueCurveAtTime(curve.slice().reverse(),origin+49.21,2.64);
    compose(ctx,origin,master);
    await ctx.resume();
  })();
  return {
    ready,
    setMuted(flag){volume.gain.setTargetAtTime(flag?0:1,ctx.currentTime,.012);},
    clock(){return Math.max(0,ctx.currentTime-origin);},
    pause(){return ctx.suspend();},
    resume(){return ctx.resume();},
    close(){if(ctx.state!=='closed')return ctx.close();},
    state(){return ctx.state;}
  };
}
