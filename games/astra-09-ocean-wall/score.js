// WebAudio cue sheet. Every sound, including the IR and calls, is synthesised
// locally. Playback and offline export use the very same Web Audio graph.
import { END,seed } from './track.js'
export const SAMPLE_RATE=48000
export async function buildScore(){
  const c=new OfflineAudioContext(2,END*SAMPLE_RATE,SAMPLE_RATE)
  installScore(c)
  return c.startRendering()
}
export function installScore(c){
  const sr=c.sampleRate
  const rnd=seed(46821641)
  const gain=(db=1)=>{const g=c.createGain();g.gain.value=db;return g}
  const curve=(param,points,exp=false)=>{
    param.setValueAtTime(points[0][1],points[0][0])
    for(let j=1;j<points.length;j++){
      const [t,v]=points[j]
      if(exp)param.exponentialRampToValueAtTime(Math.max(.00001,v),t)
      else param.linearRampToValueAtTime(v,t)
    }
    return param
  }
  const filter=(type,hz,q=.71)=>{
    const f=c.createBiquadFilter()
    f.type=type;f.frequency.value=hz;f.Q.value=q;return f
  }
  const pan=x=>{const p=c.createStereoPanner();p.pan.value=x;return p}
  const sea=gain(),air=gain(),abyss=gain(),echo=gain(),master=gain(),glassBus=gain()
  const compression=c.createDynamicsCompressor()
  compression.threshold.value=-14;compression.knee.value=11
  compression.ratio.value=2.8;compression.attack.value=.009;compression.release.value=.283
  const trim=gain(.89)
  master.connect(compression).connect(trim).connect(c.destination)
  const hush=filter('lowpass',15600)
  curve(hush.frequency,[[0,15200],[11.3,13900],[13.3,5900],[18.6,6500],[22.9,4800],[26.8,3100],[34,3300],[37.2,2700],[41.2,1060],[44,850],[46.9,460],[47.89,1650],[48.12,1200],[48.51,190]],true)
  const hp=filter('highpass',22,.61)
  hush.connect(hp).connect(master)
  for(const bus of [sea,air,abyss])bus.connect(hush)
  curve(sea.gain,[[0,.15],[.35,1.],[10.8,.95],[12.32,.287],[13.32,.12],[17,.53],[20.27,1.],[26,.72],[33.6,.41],[38.5,.75],[44.2,.24],[47.8,.15],[48.21,0]])
  curve(air.gain,[[0,.15],[.31,.86],[4,.94],[9.7,1],[12.96,.075],[20.35,.48],[26.4,.37],[31.5,.07],[37.2,.21],[40.6,.07],[42.1,0]])
  curve(abyss.gain,[[0,.007],[.4,.28],[4.5,.33],[10.3,.42],[13.1,.73],[19.81,1.],[25,.88],[31,.7],[38.5,.87],[43.4,.83],[47.65,.93],[48.04,1.],[48.38,.0]])
  // Late, low-passed reflections in the water column.
  const chamber=c.createConvolver(),ir=c.createBuffer(2,Math.floor(sr*3.18),sr)
  for(let ch=0;ch<2;ch++){
    const x=ir.getChannelData(ch)
    let z=0
    for(let i=0;i<x.length;i++){
      const t=i/sr
      z+=.14*(rnd()*2-1-z)
      x[i]=z*(1-Math.exp(-t*28.))*Math.exp(-1.71*t)
    }
  }
  chamber.buffer=ir
  const late=gain(.62)
  echo.connect(chamber).connect(filter('lowpass',1620,.66)).connect(late).connect(hush)
  curve(late.gain,[[0,.44],[13,.58],[19,.87],[28,1.02],[39,.92],[47.8,.71],[48.28,0.]])
  const white=c.createBuffer(1,Math.floor(sr*9.72),sr)
  const samples=white.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=(rnd()-.5)*2.
  const send=(last,bus,az,reverb)=>{
    const loc=pan(az);last.connect(loc).connect(bus)
    if(reverb>0)loc.connect(gain(reverb)).connect(echo)
  }
  function wash(bus,from,to,band,env,az,q=.72,reverb=0,fMin=45){
    const noise=c.createBufferSource()
    noise.buffer=white;noise.loop=true
    noise.playbackRate.value=.83+.28*rnd()
    const cut=filter('highpass',fMin),sift=filter('lowpass',band[0][1],q)
    const level=gain()
    curve(sift.frequency,band,true)
    curve(level.gain,env)
    noise.connect(cut).connect(sift).connect(level)
    send(level,bus,az,reverb)
    noise.start(from,rnd()*8.9)
    noise.stop(to+.009)
  }
  function voice(bus,tones,level,az,sendAmount=.23,type='sine',vibrato=null){
    const osc=c.createOscillator(),amp=gain()
    const from=tones[0][0],to=level[level.length-1][0]
    osc.type=type
    curve(osc.frequency,tones,true);curve(amp.gain,level)
    if(vibrato){
      const lfo=c.createOscillator(),depth=gain(vibrato[1])
      lfo.frequency.value=vibrato[0]
      lfo.connect(depth).connect(osc.frequency)
      lfo.start(from);lfo.stop(to)
    }
    osc.connect(amp);send(amp,bus,az,sendAmount)
    osc.start(from);osc.stop(to+.007)
  }
  // Two uncorrelated breakers. The forward edge hisses, the retreat is darker.
  for(const side of [-1,1]){
    const az=.74*side
    wash(air,0,42.1,[[0,1350],[3,2150],[7.28,930],[9.4,1540],[12,790],[20,910],[29,840],[39,1440],[42,618]],
      [[0,.11],[3.4,.185],[5,.112],[7.9,.16],[11,.2],[13,.07],[19,.22],[25,.16],[34,.11],[39.1,.24],[42.1,0]],az,.84,.2,118)
    wash(sea,0,47.99,[[0,213],[5,315],[9,217],[13.1,120],[17.6,166],[20.1,362],[24.3,207],[29,234],[37,282],[45,181],[47.99,106]],
      [[0,.123],[1.9,.29],[3.7,.182],[5.1,.33],[7.15,.25],[9.58,.45],[12.66,.21],[16.8,.42],[20.96,.64],[25.3,.48],[31.8,.46],[37,.66],[40.2,.55],[44.8,.29],[47.99,0]],az*.89,.7,.38,28)
    for(const [t,d,s] of [[0,2.78,.26],[2.6,4.2,.21],[6.87,4.56,.255],[10.97,2.93,.17],[16.2,5.34,.19],[19.96,5.31,.131],[24.17,4.06,.12],[36.23,5.97,.156]]){
      const a=t+rnd()*.235,b=a+d
      wash(sea,a,b,[[a,1310],[a+d*.18,3710],[a+d*.39,2450],[b,450]],
        [[a,0],[a+d*.112,.32*s],[a+d*.21,s],[a+d*.42,.74*s],[a+d*.63,.41*s],[a+d*.86,.32*s],[b,0]],az,.74,.33,342)
    }
  }
  // A small, unnatural lift on the first splash and a few detached droplets.
  wash(sea,0,3.42,[[0,1000],[1.42,4900],[2.02,5800],[3.42,1250]],[[0,0],[.035,.19],[.21,.08],[.83,.17],[1.71,.28],[2.04,.153],[3.42,0]],.17,.8,.18,778)
  for(let i=0;i<46;i++){
    const a=.04+2.21*rnd(),hz=650+2520*rnd(),d=.027+.091*rnd(),g=.003+rnd()*.014
    voice(sea,[[a,hz*.7],[a+d*.138,hz],[a+d,hz*1.37]],[[a,0],[a+.003,g],[a+d*.44,g*.18],[a+d,0]],rnd()*1.82-.91,.31)
  }
  // A receding gull cry. Two unsteady harmonics and their short, diffuse echo.
  for(const [a,hz,d,lev,az] of [[2.74,940,.82,.026,-.54],[3.91,1020,.49,.013,-.32],[6.87,1183,1.15,.021,.55],[8.32,1104,.48,.012,.71],[10.39,985,.66,.013,-.22]]){
    for(const mult of [1.,2.016,2.953]){
      const f=hz*mult,g=lev/(mult**1.74)
      voice(air,[[a,f*.83],[a+d*.15,f*1.17],[a+d*.24,f*1.15],[a+d*.61,f*.98],[a+d*.78,f*.867],[a+d,f*.741]],
        [[a,0],[a+d*.07,g*.49],[a+d*.19,g],[a+d*.59,.71*g],[a+d*.74,.84*g],[a+d,0]],az,.81,'sine',[16.5+mult*1.48,12.7*mult])
    }
  }
  // The sub-octaves rise before the visible horizon moves. Slight beating
  // prevents the drones from locking into an organ-like static chord.
  for(const [hz,d,g,az] of [[36.71,.14,.18,0],[54.99,-.17,.107,-.09],[73.416,.44,.061,.31],[73.41,-.26,.041,-.5],[110.1,.43,.028,.23],[146.82,-.91,.017,-.48],[219.86,1.08,.009,.53]]){
    voice(abyss,[[0,hz*.984],[9.17,hz*.997],[15.24,hz+d*.28],[20.14,hz+d],[24.29,hz*.995+d],[31.38,hz+d*.27],[37.91,hz*1.012+d],[43.9,hz+d],[48.33,hz*.815+d]],
      [[0,0],[1.63,g*.24],[5.73,g*.31],[10.61,g*.39],[12.77,g*.65],[16.8,g*.74],[19.62,g],[24.8,g*.63],[28.1,g*.78],[33.2,g*.27],[37.4,g*.61],[39.82,g*.93],[43.17,g*.52],[46.64,g*.76],[48.09,g],[48.33,0]],az,.18,'sine',[.19+.17*rnd(),hz*.002])
  }
  wash(abyss,9.5,48.2,[[9.5,87],[14.2,116],[19.65,178],[25.46,96],[35.62,125],[38.79,170],[46.7,113],[48.2,84]],[[9.5,0],[14,.71],[18.3,.94],[21.9,1.53],[24.4,.96],[32,.57],[37.5,1.12],[42.2,.72],[47.42,1.18],[48.2,0]],.06,1.22,.21,26)
  for(const [a,d,g] of [[12.36,3.44,.21],[19.67,4.01,.34],[26.72,2.92,.148],[38.57,3.67,.231],[46.51,1.74,.24]]){
    voice(abyss,[[a,92.1],[a+.129,52.8],[a+.66,36.8],[a+d,28.7]],[[a,0],[a+.056,g],[a+.218,g*.68],[a+.96,g*.36],[a+d,0]],0,.51)
    wash(abyss,a,a+d,[[a,220],[a+.18,437],[a+d,91]],[[a,0],[a+.064,.76*g],[a+.58,1.47*g],[a+d,0]],0,.83,.51,66)
  }
  // Whale phrases. The low voice and its shifting partials have separate
  // dynamics. The responses are intentionally staggered across the stereo field.
  for(const [a,hz,d,lev,az,turn] of [[15.21,75,6.4,.056,-.34,0],[18.84,112,5.23,.068,.47,1],[22.1,158,6.72,.076,-.47,0],[26.2,94.6,7.13,.102,.19,1],[29.71,196,5.46,.044,-.28,0],[32.85,84,5.3,.076,.61,1],[37.2,134,4.73,.043,-.31,0],[41.3,87,5.11,.057,-.17,1]]){
    const glide=turn?[.76,.93,1.23,1.08,.82,.71]:[1.13,1.07,.87,.81,.94,1.39]
    for(const ratio of [1,2.005,3.014,4.045,5.061]){
      const voiceHz=hz*ratio,level=lev/(ratio===1?1:ratio**1.31)
      const spin=.13*(ratio-1.)
      const times=[0,.19,.48,.71,.89,1.]
      const pitch=times.map((k,id)=>[a+d*k,voiceHz*glide[id]*(1+.003*spin*Math.sin(id*2.5))])
      const dynamics=[[a,0],[a+d*.13,level*.41],[a+d*.39,level],[a+d*.47,level*(.72+.18*Math.cos(ratio))],[a+d*.64,level*.85],[a+d*.78,level*.58],[a+d*.93,level*.12],[a+d,0]]
      voice(abyss,pitch,dynamics,az,.78,'sine',[2.87+.56*rnd(),voiceHz*.0058])
    }
  }
  for(const [a,d,amp] of [[28.13,3.7,.094],[33.63,2.86,.077],[39.46,4.51,.122],[46.39,1.83,.32]]){
    wash(abyss,a,a+d,[[a,232],[a+.65*d,1630],[a+d,610]],[[a,0],[a+.37*d,amp*.77],[a+.83*d,amp],[a+d,0]],-.21,.91,.57,102)
  }
  for(let i=0;i<136;i++){
    const a=46.96+1.212*Math.sqrt(rnd()),hz=261.+rnd()**2*1460,d=.04+.123*rnd(),g=.002+rnd()**1.6*.028
    voice(abyss,[[a,hz],[a+d*.37,hz*1.67],[a+d,hz*1.25]],[[a,0],[a+.004,g],[a+d*.41,g*.31],[a+d,0]],rnd()*1.84-.92,.15)
  }
  // Silence, then a single glass fundamental. Very short upper modes die away.
  glassBus.connect(master)
  for(const [f,d,amp,az] of [[587.33,5.08,.073,0],[586.91,4.28,.023,.38],[1589.35,2.2,.012,-.22],[2680.22,.91,.006,.21],[3654.78,.58,.002,-.17]]){
    const a=48.855
    voice(glassBus,[[a,f*1.0019],[a+.24,f*1.0001],[a+d,f]],[[a,0],[a+.017,amp],[a+.035*d,.85*amp],[a+.17*d,.53*amp],[a+.38*d,.24*amp],[a+.62*d,.104*amp],[a+.86*d,.02*amp],[a+d,0]],az,0)
  }
  return trim
}
