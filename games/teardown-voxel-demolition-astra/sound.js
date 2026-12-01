export class LabAudio {
  constructor(){this.enabled=false;this.lastClink=0;}
  async toggle(){
    if(!this.ctx){
      this.ctx=new AudioContext();
      this.gain=this.ctx.createGain();this.gain.gain.value=.33;this.gain.connect(this.ctx.destination);
      this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);
      const data=this.noise.getChannelData(0);
      for(let i=0;i<data.length;i+=1)data[i]=Math.random()*2-1;
    }
    if(this.ctx.state==='suspended')await this.ctx.resume();
    this.enabled=!this.enabled;this.gain.gain.setTargetAtTime(this.enabled?.33:0,this.ctx.currentTime,.008);
    if(this.enabled)this.tone('sine',430,630,.08,.12);
    return this.enabled;
  }
  envelope(duration,volume){
    const t=this.ctx.currentTime,g=this.ctx.createGain();
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.007);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);g.connect(this.gain);return g;
  }
  tone(type,from,to,duration,volume){
    if(!this.enabled)return;
    const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.envelope(duration,volume);
    o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
    o.connect(g);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration);
  }
  hiss(type,frequency,duration,volume){
    if(!this.enabled)return;
    const t=this.ctx.currentTime,n=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.envelope(duration,volume);
    n.buffer=this.noise;f.type=type;f.frequency.value=frequency;n.connect(f);f.connect(g);
    n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};n.start(t,Math.random()*.22);n.stop(t+duration);
  }
  tool(which){
    if(which===0){this.tone('sine',133,29,.53,1.0);this.hiss('lowpass',1700,.57,.85);}
    if(which===1){this.tone('sawtooth',310,81,.27,.18);this.tone('sine',1180,460,.19,.13);}
    if(which===2)this.hiss('highpass',1250,.32,.29);
  }
  clink(){
    if(!this.enabled||this.ctx.currentTime-this.lastClink<.07)return;
    this.lastClink=this.ctx.currentTime;
    this.tone('triangle',160+Math.random()*340,84,.075,.16);this.hiss('bandpass',1500,.05,.13);
  }
  crackle(){this.hiss('highpass',1800,.04+Math.random()*.06,.18);}
}
