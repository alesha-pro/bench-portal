export function labAudio() {
  let context,
    master,
    hum,
    overtone,
    hiss,
    muted = true;
  function initialize() {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    const tone = context.createGain();
    tone.gain.value = 0.085;
    tone.connect(master);
    hum = context.createOscillator();
    hum.type = "sine";
    hum.frequency.value = 61;
    hum.connect(tone);
    hum.start();
    const overtoneGain = context.createGain();
    overtoneGain.gain.value = 0.015;
    overtoneGain.connect(master);
    overtone = context.createOscillator();
    overtone.type = "triangle";
    overtone.connect(overtoneGain);
    overtone.start();
    const samples = context.createBuffer(
        1,
        context.sampleRate * 2,
        context.sampleRate,
      ),
      data = samples.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = context.createBufferSource();
    noise.buffer = samples;
    noise.loop = true;
    const band = context.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3400;
    band.Q.value = 0.72;
    hiss = context.createGain();
    hiss.gain.value = 0.011;
    noise.connect(band).connect(hiss).connect(master);
    noise.start();
  }
  return {
    async toggle() {
      if (!context) initialize();
      if (context.state === "suspended") await context.resume();
      muted = !muted;
      master.gain.setTargetAtTime(muted ? 0 : 0.64, context.currentTime, 0.035);
      return !muted;
    },
    update(speed, gap, pour, pinned) {
      if (!context || muted) return;
      const t = context.currentTime,
        f = (pinned ? 54 : 36) + speed * 9 + Math.min(gap, 2) * 4;
      hum.frequency.setTargetAtTime(f, t, 0.12);
      overtone.frequency.setTargetAtTime(f * 2.012, t, 0.09);
      hiss.gain.setTargetAtTime(0.015 + pour * 0.24, t, 0.08);
    },
    clack() {
      if (!context || muted) return;
      const now = context.currentTime;
      for (const [i, f] of [284, 745, 1319, 2137].entries()) {
        const o = context.createOscillator(),
          g = context.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.76, now + 0.09);
        g.gain.setValueAtTime(0.15 / (1 + i * 0.5), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18 + i * 0.035);
        o.connect(g).connect(master);
        o.start(now);
        o.stop(now + 0.32);
        o.onended = () => {
          g.disconnect();
          o.disconnect();
        };
      }
    },
  };
}
