// One timebase for the player and the film. All the source material, including
// the two room responses, is synthesised here. No audio files or network calls.
import {SECS, TAU, clamp, seed} from './common.js';
const rate=44100;
const hz=midi=>440*Math.pow(2,(midi-69)/12);
const channels=2;

async function score(){
 const engine=new OfflineAudioContext(channels,rate*SECS,rate);
 // Build only a half-second of new events at once. Keeping every short source
 // connected for all 54 seconds would traverse thousands of silent filter
 // chains in each 128-frame Web Audio block.
 const step=.5,agenda=Array.from({length:Math.ceil(SECS/step)},()=>[]);
 // A 20 ms look-ahead avoids clipping attacks straddling a quantum boundary.
 const at=(t,fn)=>agenda[Math.max(0,Math.floor((t-.02)/step))]?.push(fn);
 async function perform(){
   if(!engine.suspend){
     for(const frame of agenda)for(const fn of frame)fn();
     return engine.startRendering();
   }
   const execute=i=>{
     for(const fn of agenda[i])fn();
     agenda[i].length=0;
   };
   execute(0);
   const ticks=agenda.slice(1).map((frame,index)=>engine.suspend((index+1)*step).then(()=>{
     execute(index+1);
     return engine.resume();
   }));
   const result=await Promise.all([engine.startRendering(),...ticks]);
   return result[0];
 }
 const rand=seed(231764983);
 const between=(a,b)=>a+(b-a)*rand();
 const white=()=>1.38*(rand()+rand()-1);
 const mono=engine.createBuffer(1,rate*9,rate);
 const samples=mono.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=white();

 function gain(output,level){
   const g=engine.createGain();g.gain.value=level;
   if(output)g.connect(output);return g;
 }
 function eq(type,f,q){
   const b=engine.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;
 }
 const out=eq('highpass',27,-1);out.connect(engine.destination);
 function reflection(seconds,predelay,absorption){
   const imp=engine.createBuffer(2,Math.ceil(rate*seconds),rate);
   for(let c=0;c<2;c++){
     const curve=imp.getChannelData(c);
     let smooth=0,energy=0;
     for(let i=Math.floor(predelay*rate);i<curve.length;i++){
       const k=i/curve.length,t=i/rate-predelay;
       const inv=(1.-k)*absorption+.056;
       smooth+=(white()-smooth)*inv;
       const a=smooth*Math.exp(-k*6.4)*Math.min(1,t*28.);
       curve[i]=a;energy+=a*a;
     }
     for(let i=0;i<curve.length;i++)curve[i]*=.92/Math.sqrt(energy);
     for(let j=0;j<13;j++){
       const time=predelay+.003+j*seconds*.008+rand()*.0078;
       curve[Math.floor(time*rate)]+=(rand()>.5?1:-1)*.306*Math.exp(-.195*j);
     }
   }
   const reverb=engine.createConvolver();
   reverb.normalize=false;reverb.buffer=imp;
   const high=eq('highpass',132,-3),low=eq('lowpass',6124,-3);
   high.connect(reverb);reverb.connect(low);low.connect(out);
   return high;
 }
 const chamber=reflection(.69,.009,.78),hall=reflection(4.613,.064,.46);
 function bus(space,wet,dry=1){
   const b=gain(null,1);
   b.connect(gain(out,dry));b.connect(gain(space,wet));
   return b;
 }
 const desk=bus(chamber,.32),house=bus(hall,.67),vault=bus(hall,.86,.55),far=bus(hall,.87,.263);
 function drift(param,start,span,v){
   if(typeof v==='number'){param.value=v;return}
   param.setValueCurveAtTime(Float32Array.from(v),start,span);
 }
 function stamp(input,where,time,length,volume,pan,shape){
   const env=gain(null,0),pos=engine.createStereoPanner();
   drift(pos.pan,time,length,pan);
   if(typeof shape==='number'){
     const peak=time+Math.min(length*.48,shape);
     env.gain.setValueAtTime(0,time);
     env.gain.linearRampToValueAtTime(volume,peak);
     env.gain.exponentialRampToValueAtTime(.001*volume,time+length*.986);
     env.gain.linearRampToValueAtTime(0,time+length);
   }else{
     const arr=Float32Array.from(shape,f=>volume*f);
     env.gain.setValueCurveAtTime(arr,time,length);
   }
   input.connect(env);env.connect(pos);pos.connect(where);
   if(engine.suspend)at(time+length+step+.035,()=>pos.disconnect());
 }
 const arch=[0,.024,.149,.43,.78,.944,1,.861,.66,.31,.112,.037,0];
 const brush=[0,.24,.88,1,.4,.149,.085,.19,.29,.153,0];
 const suck=[0,.013,.024,.074,.137,.226,.493,.692,1,.41,.061,0];
 function air(where,time,length,vol,pan,f,q=.68,shape=arch,type='bandpass'){
   const offset=rand()*8.9;
   at(time,()=>{
     const src=engine.createBufferSource();src.buffer=mono;src.loop=true;
     const filter=eq(type,500,q);drift(filter.frequency,time,length,f);
     src.connect(filter);stamp(filter,where,time,length,vol,pan,shape);
     src.start(time,offset,length);
   });
 }
 function note(where,time,dur,h,volume,pan,shape=.008,spec=null,tune=0){
   at(time,()=>{
     const src=engine.createOscillator();
     if(spec)src.setPeriodicWave(spec);
     drift(src.frequency,time,dur,h);drift(src.detune,time,dur,tune);
     stamp(src,where,time,dur,volume,pan,shape);
     src.start(time);src.stop(time+dur);
   });
 }
 function bronze(where,t,key,vol,pan,dur=3.02,scale=1){
   const f=hz(key)*scale;
   const modes=[[1,1,1],[2.005,.429,.69],[2.746,.345,.37],[4.13,.182,.26],[5.39,.085,.23],[7.33,.041,.125]];
   for(const [h,peak,tail] of modes){
     note(where,t+between(0,.002),dur*tail,f*h,vol*peak,pan,.0023);
   }
   air(where,t,.029,vol*.78,pan,4720,.6,.0007);
 }
 function body(where,t,v,f=53,d=2.3,pan=.001){
   note(where,t,d,[3.8*f,1.46*f,1.038*f,f,.95*f,.911*f,.88*f,.864*f],v,pan,.012);
   note(where,t+.003,d*.58,[5.7*f,2.1*f,1.62*f,1.59*f],.48*v,pan,.002);
   air(where,t,d*.62,v*2.543,pan,[610,186,131,73],1.14,.011);
 }
 function leaf(where,t,d,v,pan=0){
   air(where,t,d,.53*v,pan,[841,1944,3921,2631,1510,895],.872,brush);
   air(where,t+.013,d*.78,.78*v,pan,[401,601,519,320,296],.716,brush);
   for(let i=0;i<5;i++){
     air(where,t+d*between(.05,.62),d*between(.028,.171),v*between(.09,.31),pan,between(2250,5400),1.1,.002);
   }
 }

 // The wick lies at the left of the table. Two families of dry, irregular
 // little transients break up the bed of air.
 for(const [start,length] of [[0,15.93],[45.96,6.58]]){
   const envelope=start===0?[0,1,.82,.714,.68,.59,.4,.118,0]:[0,.24,.76,.9,.8,1,.86,.53,0];
   air(desk,start,length,.032,-.644,3140,1.17,envelope);
   air(desk,start,length,.129,.541,193,.91,envelope);
   air(desk,start,length,.18,-.516,111,.887,envelope);
   for(let t=start+.074;t<start+length-.51;t+=.042+.3*rand()**2){
     const a=between(.007,.085),p=between(-.81,-.37);
     air(desk,t,between(.012,.062),a,p,between(890,6240),.88,.00063);
     if(rand()>.784)air(desk,t+.007,between(.048,.178),a*1.07,p,between(532,911),1.23,.001);
   }
 }
 // A metal type detaches with an audible tack, then rings sympathetically.
 note(desk,0,4.1,73.416,.051,-.117,[0,.47,.862,1,.95,.71,.611,.402,.291,.18,.053,0]);
 air(desk,.033,.55,.074,.026,[472,927,1767],.45,brush);
 for(const [t,k] of [[.139,.33],[.308,.289],[.525,.7],[.637,1]]){
   air(desk,t,.121,.21*k,.139,926,1.4,.0013);
   note(desk,t,.245,[863,414,335],.036*k,.087,.0028);
 }
 leaf(desk,.49,.68,.194,.187);
 bronze(house,.648,86,.082,.128,3.97);
 bronze(far,1.172,81,.076,-.22,4.71);
 for(const [t,p] of [[2.37,-.18],[3.55,.41],[4.264,-.54],[5.81,.47],[7.916,-.5],[9.634,.23],[12.44,-.09]]){
   leaf(desk,t,between(.434,.783),.128,p);
 }

 // The flock has an audible rotating mass and a much faster layer of
 // individual strokes. Both resolve into the measured spacing of the steps.
 for(let i=0;i<9;i++){
   const p=i%2===0?1:-1,lev=1-Math.abs(i-5)*.116;
   const t=2.59+i*1.684;
   air(house,t,3.89,.24*lev,[-p*.75,0,p*.87],[360,618,874,447,247],.95,arch);
   air(house,t+.66,3.25,.115*lev,[-p*.63,p*.81],[1714,4118,1281],1.25,arch);
 }
 for(let t=3.176;t<18.33;){
   const k=Math.max(.19,Math.sin((t-3.16)/15.219*Math.PI));
   const pan=.68*Math.sin(t*2.08)+between(-.27,.27);
   air(house,t,between(.029,.216),between(.027,.113)*k,pan,between(1311,6318),1.316,brush);
   if(rand()>.712){
     const key=[86,88,89,93,96,98,101,105][Math.floor(rand()*8)];
     const f=hz(key)*between(.986,1.021),a=between(.003,.021);
     note(house,t,between(.451,1.441),f,a,pan,.002);
     note(house,t,.19,f*2.728,a*.49,pan,.001);
   }
   t+=between(.014,.067)/k;
 }
 for(const [t,key,amt,pan] of [[3.93,77,.031,.56],[5.28,81,.041,-.47],[7.5,76,.058,.22],[10.116,74,.062,-.39],[12.304,69,.076,.21],[15.85,65,.095,-.33],[18.89,69,.077,.58]]){
   bronze(house,t,key,amt,pan,4.8);
 }
 for(let i=0;i<45;i++){
   const t=11.83+i*.176+.0043*i*i;
   const p=Math.sin(i*.73)*.65,v=i%5===0?1:.323;
   air(house,t,.286,.17*v,p,[1297,513,420],.883,.0027);
   note(house,t,.428,between(144,252),.065*v,p,.003);
   note(house,t,.291,between(754,1126),.02*v,p,.002);
 }
 body(house,12.171,.227,45.6,3.04);
 body(house,15.942,.184,48.17,2.861);
 body(house,18.237,.262,39.8,3.26);

 // Breath-shaped formants on small, independently drifting ensembles. Vowels
 // cross at each chord. No text-to-speech engine, samples or streamed music.
 const vowels=[[341,827,2443],[507,919,2431],[743,1221,2570],[454,1583,2481]];
 function chordWave(f,vowel){
   const n=Math.min(76,1+Math.floor(5250/f));
   const re=new Float32Array(n),im=new Float32Array(n);
   const [a,b,c]=vowels[vowel];
   for(let h=1;h<n;h++){
     const x=f*h;
     const form=(center,width)=>Math.exp(-.5*((x-center)/width)**2);
     const s=(.843*form(a,.17*a)+.469*form(b,.159*b)+.135*form(c,199)+.121/(h*h)+.009)/(1+.039*h);
     const phase=TAU*rand();
     im[h]=Math.sin(phase)*s;re[h]=Math.cos(phase)*s;
   }
   return engine.createPeriodicWave(re,im);
 }
 function choir(t,d,notes,power,color){
   const root=hz(notes[0]);
   const bed=[0,.44,.78,.957,.968,.998,1,.926,.923,.791,.66,.416,.191,.063,0];
   note(house,t,d,root,.138*power,0,bed);
   note(house,t+.07,d,root*2.006,.086*power,-.12,arch);
   note(house,t+.243,d,root*2.985,.038*power,.21,arch);
   for(let i=1;i<notes.length;i++){
     const f=hz(notes[i]),harm=chordWave(f,color);
     for(let j=0;j<3;j++){
       const detune=(j-1)*6.1+between(-1.796,1.796),phase=rand()*TAU,speed=between(4.29,5.51);
       const v=Array.from({length:Math.ceil(d*30)},(_,k)=>detune+6.4*Math.sin(k/30*TAU*speed+phase)+3.15*Math.cos(phase*4.11+k*.121));
       const sh=bed.map(a=>a*between(.782,1.053));
       const p=clamp((i/(notes.length-1)-.5)*.95+(j-1)*.39,-.962,.962);
       const spatial=i===notes.length-1?house:vault;
       note(spatial,t+between(0,.268),d*.99,f,power*(i===1?.057:.046),p,sh,harm,v);
     }
   }
 }
 for(const chord of [
   [1.73,7.98,[26,45,50,57],.287,0],
   [6.02,8.47,[26,45,53,57,64],.457,0],
   [10.51,8.81,[22,41,50,57,60],.609,1],
   [15.29,8.94,[26,45,53,57,64],.89,2],
   [20.36,8.33,[24,43,48,55,64],.773,1],
   [24.87,7.61,[22,41,50,57,65],.89,2],
   [29.11,7.48,[29,41,48,57,64],.871,0],
   [33.35,7.145,[24,43,50,55,65],.906,1],
   [37.473,6.98,[26,45,50,57,64,69],1.229,2],
   [41.81,5.97,[26,45,53,57,62],.612,0]
 ])choir(...chord);

 // Unvoiced phonetic gestures: a band-limited breath excites the oral
 // resonances, with much shorter fricatives and stops floating past the ear.
 // A sound texture rather than literal, recorded dialogue.
 const mouth={
   a:[781,1260,2440],e:[519,2010,2630],i:[291,2310,2880],o:[517,901,2430],
   u:[339,786,2050],l:[406,1220,2210],n:[261,1670,2350],r:[421,1270,1560],
   m:[293,911,2040],v:[314,1190,3550],b:[441,1020,2110]
 };
 function whisper(time,sequence,pan,vol){
   const rate=between(.867,1.16),pitch=between(.88,1.16);
   air(far,time,.55,.051*vol,pan,500,.9,arch);
   for(const symbol of sequence){
     const vowel='aeiou'.includes(symbol);
     const span=between(.855,1.21)*(vowel?.205:.103)*rate;
     const f=mouth[symbol];
     if(f){
       for(let j=0;j<3;j++){
         const a=f[j]*pitch;
         const amt=[.317,.188,.081][j]*(vowel?1:.51);
         air(house,time,span*1.83,amt*vol,pan,[a*.81,a,a*1.063,a*.79],j===0?4.83:7.4,[0,.41,.87,1,.746,.31,0]);
       }
     }else if(symbol!==' '){
       const fric=symbol==='s'?6470:symbol==='h'?2570:3610;
       air(house,time,span*1.43,.101*vol,pan,[fric*.72,fric,fric*.864],1.632,brush);
     }
     time+=span;
   }
 }
 whisper(18.764,'una letra',-.762,.91);
 whisper(21.86,'odna bukva',.64,.841);
 whisper(25.534,'lumen',-.83,1);
 whisper(28.042,'one buk',.792,.812);
 whisper(30.023,'un livr',-.517,.861);
 whisper(32.706,'una letra',.718,.91);
 whisper(35.513,'odna bukva',-.817,.954);
 whisper(38.087,'lumen',.789,.713);
 whisper(43.518,'slovo',-.241,.724);
 for(const [t,pan] of [[19.4,1],[21.06,-1],[22.92,1],[24.49,-1],[26.56,1],[27.04,-1],[29.935,-1],[31.915,1],[34.42,-1],[36.89,1],[38.22,1],[39.98,-1],[40.64,1]]){
   leaf(house,t-.61,.484,.093,-.651*pan);
   leaf(house,t-.145,.447,.162,.37*pan);
   air(house,t-.497,1.21,.21,[-pan*.871,pan*.823],[462,981,156],.632,arch);
 }
 for(const [t,p,d] of [[14.16,1,6.4],[22.47,-1,6.95],[26.3,1,5.62],[30.13,-1,5.24],[34.2,1,7.73],[38.68,-1,5.5]]){
   air(house,t,d,.337,[-p*.74,0,p*.83],[74,147,287,135,94],1.38,arch);
   air(vault,t,d*.94,.143,[p*.864,-p*.49],[553,1341,410],1.113,arch);
 }
 for(const [t,key,p] of [[23.75,65,-.35],[27.54,69,.5],[31.121,72,-.583],[35.821,77,.211],[39.14,76,-.36]]){
   bronze(vault,t,key,.1,p,5.01);
 }
 body(house,25.944,.128,43.11,3.079);
 body(house,32.012,.117,48,2.647);
 body(house,37.421,.161,43.65,3.07);
 // Collapse: a wide rising gust, the last bells funnel back to the centre.
 air(far,38.72,5.53,.67,[-.622,0,.53,0],[133,182,315,717,2355],.92,suck);
 air(house,41.594,4.459,.391,[.531,0,-.412,0],[2145,681,427,178,109],1.26,arch);
 body(house,42.913,.209,41.963,3.26);
 for(const [t,key,p,v] of [[41.86,81,-.64,.073],[43.246,77,.443,.062],[44.333,76,-.297,.055],[45.748,74,.092,.05],[47.142,86,0,.038]]){
   bronze(house,t,key,v,p,3.87);
 }
 leaf(desk,46.84,.571,.161,.183);
 air(desk,47.18,.756,.064,0,[1302,762,373],.59,brush);
 note(desk,47.71,4.127,55,.047,0,arch);
 leaf(desk,49.513,.78,.078,.36);

 // Leather, air displacement, compressed paper, a wood resonance then silence.
 air(desk,50.37,1.717,.172,[-.612,-.31,0],[239,318,256,418,709],1.14,arch);
 for(let j=0;j<17;j++){
   const t=50.56+.058*j+rand()*.031;
   const f=between(112,192);
   note(desk,t,between(.057,.123),[f,f*1.3,f*.93],between(.009,.034),-.329,.006);
   air(desk,t,.098,.071,-.392,[971,574,449],1.57,.006);
 }
 leaf(desk,50.764,.974,.124,-.57);
 air(desk,51.483,.788,.381,[-.69,-.22,.331],[187,281,493,791,1220],.6,suck);
 air(desk,51.731,.553,.336,[-.414,.192],[644,1161,3402],.89,suck);
 const hit=52.181;
 air(desk,hit-.014,.139,.641,.143,[4390,2280,1187],.49,.0013);
 air(desk,hit,.246,1.086,.086,[971,743,375,226],.644,.001);
 air(desk,hit+.013,.322,.693,.194,[210,116,89],.623,.0023);
 note(desk,hit,.183,[377,222,158,132],.364,.119,.002);
 note(desk,hit+.014,.284,[176,125,103,92,89],.264,.02,.003);
 note(desk,hit+.021,.647,[91,64,55,51,45],.521,-.061,.004);
 note(desk,hit+.024,.504,[59,48,38.4],.279,0,.011);
 leaf(desk,hit+.052,.389,.117,.351);
 air(desk,hit+.043,.719,.098,[-.319,.59],[871,1436,661],1.31,brush);
 const render=await perform();
 // Same soft saturation and headroom on Web Audio output and the PCM export.
 for(let c=0;c<2;c++){
   const track=render.getChannelData(c);
   for(let i=0;i<track.length;i++){
     const fade=clamp((53.261-i/rate)*3.9);
     track[i]=.879*fade*Math.tanh(1.643*track[i]);
   }
 }
 return render;
}

function wav(buffer){
 const bytes=buffer.length*4;
 const file=new ArrayBuffer(44+bytes),v=new DataView(file);
 const tag=(i,s)=>[...s].forEach((ch,j)=>v.setUint8(i+j,ch.charCodeAt(0)));
 const u32=(i,x)=>v.setUint32(i,x,true),u16=(i,x)=>v.setUint16(i,x,true);
 tag(0,'RIFF');u32(4,36+bytes);tag(8,'WAVE');tag(12,'fmt ');u32(16,16);
 u16(20,1);u16(22,2);u32(24,buffer.sampleRate);u32(28,4*buffer.sampleRate);
 u16(32,4);u16(34,16);tag(36,'data');u32(40,bytes);
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
 for(let i=0;i<buffer.length;i++){
   v.setInt16(44+4*i,Math.round(left[i]*32767),true);
   v.setInt16(46+4*i,Math.round(right[i]*32767),true);
 }
 return new Blob([file],{type:'audio/wav'});
}
async function playerMix(){
 // The local Opus file is a build cache of this exact graph. Decoding it
 // avoids a long offline DSP pass on a phone at the first paint. The synth is
 // always available: ?synth=1, an unsupported codec, or an absent cache.
 if(new URLSearchParams(location.search).get('synth')!=='1'){
   try{
     const asset=await fetch(new URL('./art/score.ogg',import.meta.url));
     if(asset.ok){
       const decoder=new OfflineAudioContext(2,1,rate);
       const pcm=await decoder.decodeAudioData(await asset.arrayBuffer());
       if(Math.abs(pcm.duration-SECS)<.025&&pcm.numberOfChannels===2)return {pcm,mode:'cache'};
     }
   }catch{}
 }
 return {pcm:await score(),mode:'synthesis'};
}
export class Score{
 prepare(){return this.job||=playerMix().then(({pcm,mode})=>{this.mode=mode;return this.buffer=pcm})}
 async export(){return wav(await score())}
 start(offset=0){
   this.pause();
   if(!window.AudioContext)return;
   const ctx=this.ctx||=new AudioContext({latencyHint:'interactive'});
   ctx.resume().catch(()=>{});
   const version=this.version,requested=performance.now();
   const play=(buffer,from)=>{
     if(this.version!==version||from>=SECS)return;
     const voice=ctx.createBufferSource();voice.buffer=buffer;
     const level=ctx.createGain();voice.connect(level);level.connect(ctx.destination);
     const now=ctx.currentTime;
     level.gain.setValueAtTime(0,now);level.gain.linearRampToValueAtTime(1,now+.012);
     voice.start(now,from);
     this.zero=now-from;this.voice=voice;this.level=level;
     voice.onended=()=>{voice.disconnect();level.disconnect()};
   };
   if(this.buffer)play(this.buffer,offset);
   else this.prepare().then(b=>play(b,offset+(performance.now()-requested)*.001)).catch(()=>{});
 }
 get time(){return this.voice&&this.ctx.state==='running'?this.ctx.currentTime-this.zero:null}
 pause(){
   this.version=1+(this.version||0);
   if(!this.voice)return;
   const t=this.ctx.currentTime,vol=this.level.gain;
   vol.cancelScheduledValues(t);vol.setValueAtTime(vol.value,t);vol.linearRampToValueAtTime(0,t+.012);
   this.voice.stop(t+.015);this.voice=null;
 }
 stop(){this.pause()}
}
