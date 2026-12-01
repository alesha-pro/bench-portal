export function makeOrgan() {
  let context,
    volume,
    enabled = false;
  function build() {
    context = new AudioContext();
    volume = context.createGain();
    volume.gain.value = 0;
    volume.connect(context.destination);
    const reverb = context.createConvolver();
    const samples = Math.ceil(context.sampleRate * 2.8);
    const impulse = context.createBuffer(2, samples, context.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < samples; i++)
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / samples, 3.6);
    }
    reverb.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = 0.42;
    reverb.connect(wet).connect(volume);
    const real = new Float32Array(10),
      imag = new Float32Array([
        0, 1, 0.31, 0.18, 0.12, 0.03, 0.05, 0.016, 0.022, 0.008,
      ]);
    const organ = context.createPeriodicWave(real, imag);
    for (const [i, note] of [38, 45, 53, 57, 64, 69].entries()) {
      const pitch = 440 * 2 ** ((note - 69) / 12);
      const pipe = context.createOscillator();
      pipe.setPeriodicWave(organ);
      pipe.frequency.value = pitch;
      const rank = context.createGain();
      rank.gain.value = 0.065 / (1 + i * 0.24);
      const pan = context.createStereoPanner();
      pan.pan.value = ((i % 3) - 1) * 0.37;
      pipe.connect(rank).connect(pan);
      pan.connect(volume);
      pan.connect(reverb);
      pipe.start();
      const shimmer = context.createOscillator(),
        level = context.createGain();
      shimmer.frequency.value = pitch * 2.002;
      level.gain.value = 0.009;
      const breath = context.createOscillator(),
        depth = context.createGain();
      breath.frequency.value = 0.095 + 0.014 * i;
      depth.gain.value = 0.006;
      breath.connect(depth).connect(level.gain);
      shimmer.connect(level).connect(reverb);
      shimmer.start();
      breath.start();
    }
  }
  return async function setSound(on) {
    if (!context && !on) return false;
    if (!context) build();
    enabled = on;
    if (on) await context.resume();
    if (on !== enabled) return enabled;
    volume.gain.setTargetAtTime(on ? 0.34 : 0, context.currentTime, 0.1);
    if (!on)
      setTimeout(() => {
        if (!enabled) context.suspend();
      }, 600);
    return enabled;
  };
}
