export function turbineSound() {
  let ctx, gain, fan, motor, whine, whineGain, air, water, waterGain;
  let enabled = false,
    suspendTimer;
  function graph() {
    ctx = new AudioContext();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    function tone(type, f, level) {
      const oscillator = ctx.createOscillator(),
        levelNode = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = f;
      levelNode.gain.value = level;
      oscillator.connect(levelNode).connect(gain);
      oscillator.start();
      return [oscillator, levelNode];
    }
    [fan] = tone("sine", 68, 0.11);
    [motor] = tone("triangle", 99, 0.022);
    [whine, whineGain] = tone("sine", 900, 0.002);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < data.length; i += 1) {
      brown = (brown + (Math.random() * 2 - 1) * 0.05) / 1.044;
      data[i] = brown;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    air = ctx.createBiquadFilter();
    air.type = "lowpass";
    air.frequency.value = 540;
    noise.connect(air).connect(gain);
    noise.start();
    // A seamless series of decaying, upward chirping liquid pops.
    const bubbleBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const liquid = bubbleBuffer.getChannelData(0);
    for (let j = 0; j < 35; j += 1) {
      const start = Math.floor(Math.random() * liquid.length);
      const f = 330 + Math.random() * 430;
      for (let k = 0; k < ctx.sampleRate * 0.082; k += 1) {
        const t = k / ctx.sampleRate,
          a = Math.min(1, t / 0.004) * Math.exp(-t * 62);
        liquid[(start + k) % liquid.length] +=
          0.19 * a * Math.sin(2 * Math.PI * (f * t + f * 3.2 * t * t));
      }
    }
    water = ctx.createBufferSource();
    water.buffer = bubbleBuffer;
    water.loop = true;
    waterGain = ctx.createGain();
    waterGain.gain.value = 0.14;
    water.connect(waterGain).connect(gain);
    water.start();
  }
  return {
    async toggle() {
      if (!ctx) graph();
      const next = !enabled;
      clearTimeout(suspendTimer);
      if (next) await ctx.resume();
      enabled = next;
      gain.gain.setTargetAtTime(next ? 0.45 : 0, ctx.currentTime, 0.08);
      if (!next) suspendTimer = setTimeout(() => ctx.suspend().catch(() => {}), 450);
      return next;
    },
    update(load, rpm, flow) {
      if (!ctx || !enabled) return;
      const t = ctx.currentTime;
      fan.frequency.setTargetAtTime(28 + rpm * 0.052, t, 0.12);
      motor.frequency.setTargetAtTime(55 + rpm * 0.073, t, 0.17);
      air.frequency.setTargetAtTime(430 + load * 1000, t, 0.2);
      whine.frequency.setTargetAtTime(780 + load * 880, t, 0.32);
      whineGain.gain.setTargetAtTime(0.001 + load * 0.013, t, 0.21);
      water.playbackRate.setTargetAtTime(0.72 + flow * 0.2, t, 0.25);
      waterGain.gain.setTargetAtTime(0.13 + flow * 0.037, t, 0.3);
    },
    visibility(visible) {
      if (!ctx || !enabled) return;
      if (visible) ctx.resume().catch(() => {});
      else ctx.suspend().catch(() => {});
    },
  };
}
