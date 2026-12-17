import {DURATION,TAU,dice} from './core.js'

// The same Web Audio graph is scheduled on a live and an offline context.
// Envelopes are in shot seconds. Nothing in the mix depends on render speed.
const RATE=48000
function score(ctx,start,output){
 const rng=dice(12041961)
 const master=ctx.createGain(),inside=ctx.createGain()
 master.gain.value=1.31;master.connect(output);inside.connect(master)
 const tones=[]
 const node=(kind,opts)=>Object.assign(ctx[kind](),opts)
 function shape(param,values,t0=0,scale=1){
    param.setValueAtTime(values[0][1]*scale,start+t0+values[0][0])
    for(let i=1;i<values.length;i++)param.linearRampToValueAtTime(values[i][1]*scale,start+t0+values[i][0])
    return param
 }
 shape(inside.gain,[[0,0],[.19,1],[36.47,.94],[38.41,1.11],[38.54,0],[54,0]])
 function connect(source,t0,env,pan=0,volume=1,out=inside,filter=null){
    let a=ctx.createGain(),p=ctx.createStereoPanner()
    if(typeof pan==='number')p.pan.value=pan;else shape(p.pan,pan,t0)
    shape(a.gain,env,t0,volume)
    if(filter){source.connect(filter);filter.connect(a)}
    else source.connect(a)
    a.connect(p);p.connect(out)
    source.start(start+t0);source.stop(start+t0+env.at(-1)[0]+.015)
    tones.push(source);return source
 }
 function osc(f,t0,env,volume,pan=0,out=inside,type='sine'){
   let o=node('createOscillator',{type})
   if(typeof f==='number')o.frequency.value=f;else shape(o.frequency,f,t0)
   return connect(o,t0,env,pan,volume,out)
 }
 let white=ctx.createBuffer(1,RATE*11,RATE),data=white.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=rng(-1,1)
 function noise(t0,env,volume,f,Q,type='bandpass',pan=0,rate=1){
   let n=node('createBufferSource',{buffer:white,loop:true}),filter=node('createBiquadFilter',{type})
   n.loopStart=rng(.034,.389);n.loopEnd=rng(8.1,10.97);n.playbackRate.value=rate
   filter.Q.value=Q
   if(typeof f==='number')filter.frequency.value=f;else shape(filter.frequency,f,t0)
   return connect(n,t0,env,pan,volume,inside,filter)
 }
 // Wind between the panel blocks and a sodium ballast by the lamp.
 for(let k of [-1,1]){
   let env=[[0,.44],[2,.74],[5,.47],[8,.7],[11,.38],[16,.62],[20,.97],[25,.56],[28,.82],[34,.37],[38.55,.48],[38.62,0]]
   noise(0,env,.53,[[0,145],[7,254],[13,140],[22,342],[32,108],[38.55,172]],1.25,'bandpass',k*.79,.78+k*.113)
   noise(0,env,.111,[[0,476],[8,721],[13,473],[20,869],[26,1362],[38.55,352]],1.94,'bandpass',k*.92,1.1+k*.19)
 }
 osc(100.06,0,[[0,0],[1,.63],[4,1],[7,0]],.023,.45)
 osc(200.19,0,[[0,.32],[2,.45],[5,1],[7.4,0]],.008,.46)
 // Heel compression, a granular release and the higher creak on top.
 let t=.38,i=0
 while(t<11.72){
   let s=i++%2?-.27:.27,v=rng(.66,1)
   let env=[[0,0],[.013,.84],[.046,.42],[.071,1],[.138,.31],[.24,0]]
   noise(t,env,.48*v,rng(261,429),.65,'lowpass',s,rng(1,2))
   noise(t+.038,env,.143*v,[[0,930],[.108,1720],[.227,802]],1.6,'bandpass',s,rng(.7,1.19))
   noise(t+.105,[[0,0],[.019,.74],[.06,.19],[.079,.48],[.131,0]],.09*v,3900,1.87,'bandpass',s,rng(.65,1.23))
   osc([[0,108],[.065,65],[.16,54]],t,[[0,0],[.017,.75],[.14,0]],.033*v,s)
   t+=rng(.674,.943)
 }
 // Distant bell, unequal steel partials and a Doppler shift across the avenue.
 for(let t of [5.18,5.64,12.48,12.91]){
   for(let [f,a] of [[555,.94],[873,.56],[1420,.223],[2061,.117]]){
      osc(f+rng(-1,1),t,[[0,0],[.009,1],[.11,.41],[.57,.12],[1.63,0]],(t<7?.031:.053)*a,t<7?.48:-.21)
   }
 }
 const rail=[[0,0],[3,.32],[5,.84],[7,1],[9,.49],[12,0]]
 noise(7.42,rail,.47,174,1.23,'lowpass',[[0,.43],[5,-.07],[12,-.53]],1.6)
 osc([[0,129],[5,182],[8,165],[12,116]],7.42,rail,.023,0,inside,'triangle')
 for(let t=10.01;t<18.6;t+=.724){
   let vol=.39-.06*Math.abs(t-14)
   for(let k of [0,.093])noise(t+k,[[0,0],[.008,1],[.063,.31],[.136,0]],vol,rng(272,484),1.74,'bandpass',-.13,2.13)
 }
 for(let t=12;t<18.7;t+=.524){
   noise(t,[[0,0],[.006,1],[.02,.16],[.038,.6],[.066,0]],.043,3682,.65,'highpass',-.13,2.7)
 }
 // The rotational undertone comes into focus as the courtyard falls away.
 const rise=[[0,0],[3,.12],[9,.34],[15,.61],[22,.82],[26,.98],[27.55,1],[27.74,0]]
 for(let [f,a,p] of [[41.2,.134,0],[55,.106,-.18],[82.4,.087,.27],[110.21,.048,-.41],[164.81,.024,.43]]){
   osc([[0,.82*f],[9,.92*f],[17,.97*f],[24,f],[27.6,f*1.013]],10.9,rise,a,p)
 }
 for(let s of [-1,1]){
   noise(19.34,[[0,0],[3,.45],[10,.72],[13,.26],[18,.61],[19,.86],[19.23,0]],.14,[[0,360],[8,1490],[13,435],[19,2220]],3.87,'bandpass',s*.61,s*.12+.9)
   osc(219.71+s*.53,24.8,[[0,0],[3.1,.31],[6,.17],[10,.52],[13.89,0]],.038,s*.76)
 }
 noise(37.53,[[0,0],[.35,.16],[.93,.94],[1.02,0]],.48,[[0,340],[.42,580],[.94,1970]],.65,'bandpass',0,1.4)
 osc([[0,87],[.19,44],[.38,32]],38.134,[[0,0],[.043,.96],[.31,.47],[.45,0]],.18)
 // The hull cuts all of the above at 38.54. Hold genuine digital silence,
 // then let a single detuned open chord and its upper partials decay.
 for(let [f,vol] of [[41.203,.138],[82.407,.104],[123.47,.097],[164.814,.067],[185,.042],[246.942,.038],[369.99,.021]]){
   for(let s of [-1,1]){
     const delay=rng(0,.27)+(f>164?.22:0),startNote=40.69+delay
     const env=[[0,0],[.35,.31],[1.3,1],[2.7,.8],[5,.52],[8.01,.34],[10.45,.23],[12.17,.061],[53.87-startNote,0]]
     osc(f*(1.+s*.0017),startNote,env,vol*.69,s*.65,master)
     osc(f*(1.998+s*.0012),startNote,env,vol*.105,s*.84,master)
   }
 }
 return ()=>{for(let item of tones)try{item.stop()}catch{}master.disconnect()}
}
export class Soundtrack{
 async play(){
   if(!window.AudioContext)return
   if(!this.ctx)this.ctx=new AudioContext({latencyHint:'playback'})
   const ctx=this.ctx
   await ctx.resume()
   this.clear?.()
   this.start=ctx.currentTime+.044
   this.clear=score(ctx,this.start,ctx.destination)
 }
 seconds(){
   return this.ctx?.state==='running'&&this.start!==undefined?Math.max(0,this.ctx.currentTime-this.start):null
 }
 freeze(){return this.ctx?.suspend()}
 thaw(){return this.ctx?.resume()}
}
export async function mixdown(){
 const ctx=new OfflineAudioContext(2,RATE*DURATION,RATE)
 score(ctx,0,ctx.destination)
 const buf=await ctx.startRendering()
 const L=buf.getChannelData(0),R=buf.getChannelData(1)
 const samples=new Int16Array(L.length*2)
 for(let i=0;i<L.length;i++){
   samples[i*2]=Math.round(32767*Math.max(-1,Math.min(1,L[i])))
   samples[i*2+1]=Math.round(32767*Math.max(-1,Math.min(1,R[i])))
 }
 return samples.buffer
}
