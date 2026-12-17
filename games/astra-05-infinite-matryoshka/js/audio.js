// Render the score in a worker while the materials load. No audio output
// is opened until the user explicitly clicks Start or presses a play key.
export function soundtrack(){
  let audio=null,buffer=null,channels=null,voice=null,anchor=0;
  const scoreURL=new URL('./score.mjs',import.meta.url);
  const ready=new Promise((resolve,reject)=>{
    const worker=new Worker(scoreURL,{type:'module'});
    worker.onmessage=e=>{channels=e.data;worker.terminate();resolve()};
    worker.onerror=e=>{e.preventDefault();worker.terminate();reject(e.message)};
  }).catch(async()=>{
    const {synthesize}=await import('./score.mjs');
    channels=synthesize();
  });
  function stop(){
    if(!voice)return;
    const {source,fade}=voice;
    voice=null;
    const now=audio.currentTime;
    fade.gain.cancelScheduledValues(now);
    fade.gain.setTargetAtTime(0,now,.0041);
    source.stop(now+.031);
  }
  function play(seconds){
    stop();
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      audio??=new Audio({latencyHint:'interactive'});
      if(audio.state!=='running')audio.resume().catch(()=>{});
      if(!buffer){
        buffer=audio.createBuffer(2,channels[0].length,48000);
        buffer.copyToChannel(channels[0],0);buffer.copyToChannel(channels[1],1);
        channels=null;
      }
      const source=audio.createBufferSource(),fade=audio.createGain();
      source.buffer=buffer;source.loop=true;
      source.loopStart=0;source.loopEnd=buffer.duration;
      source.connect(fade);fade.connect(audio.destination);
      source.addEventListener('ended',()=>{source.disconnect();fade.disconnect()},{once:true});
      const now=audio.currentTime;
      fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(1,now+.021);
      anchor=now-seconds;source.start(now,seconds);
      voice={source,fade};
    }catch(error){
      console.warn('Воспроизведение без звука:',error.message);
    }
  }
  return {
    ready,play,stop,
    clock:()=>voice&&audio.state==='running'?audio.currentTime-anchor:null,
    state:()=>voice?audio.state:'silent'
  };
}
