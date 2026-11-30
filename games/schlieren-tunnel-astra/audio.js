export class TunnelSound {
  async toggle() {
    if (!this.context) {
      const ctx = (this.context = new AudioContext());
      const air = ctx.createBuffer(
          1,
          Math.floor(ctx.sampleRate * 2),
          ctx.sampleRate,
        ),
        samples = air.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < samples.length; i++) {
        const white = Math.random() * 2 - 1;
        brown = (brown + 0.066 * white) / 1.066;
        samples[i] = 0.65 * white + 1.6 * brown;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = air;
      noise.loop = true;
      this.rumble = ctx.createBiquadFilter();
      this.rumble.type = "lowpass";
      this.hiss = ctx.createBiquadFilter();
      this.hiss.type = "bandpass";
      this.hiss.Q.value = 0.68;
      this.hissLevel = ctx.createGain();
      this.output = ctx.createGain();
      this.output.gain.value = 0;
      noise.connect(this.rumble).connect(this.output);
      noise.connect(this.hiss).connect(this.hissLevel).connect(this.output);
      this.output.connect(ctx.destination);
      noise.start();
    }
    await this.context.resume();
    this.enabled = !this.enabled;
    return this.enabled;
  }
  update(mach, turbulence, running) {
    if (!this.context) return;
    const t = this.context.currentTime;
    this.output.gain.setTargetAtTime(
      this.enabled && running ? 0.18 : 0,
      t,
      0.048,
    );
    this.rumble.frequency.setTargetAtTime(75 + 45 * mach, t, 0.1);
    this.hiss.frequency.setTargetAtTime(
      850 + mach * 420 + turbulence * 1600,
      t,
      0.09,
    );
    this.hissLevel.gain.setTargetAtTime(
      0.015 + Math.max(0, mach - 0.85) * 0.05 + Math.min(0.35, turbulence),
      t,
      0.1,
    );
  }
}
