export class ReactorSound {
  async toggle() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    if (!this.context) {
      this.context = new Audio();
      const a = this.context;
      this.master = a.createGain();
      this.master.gain.value = 0;
      this.master.connect(a.destination);
      this.hum = a.createOscillator();
      this.hum.type = "sine";
      this.hum.frequency.value = 49;
      this.hum.connect(this.master);
      this.hum.start();
      this.buzz = a.createOscillator();
      this.buzz.type = "triangle";
      const sub = a.createGain();
      sub.gain.value = 0.2;
      this.buzz.connect(sub).connect(this.master);
      this.buzz.start();
      const buf = a.createBuffer(
          1,
          Math.ceil(a.sampleRate * 0.55),
          a.sampleRate,
        ),
        data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    if (this.context.state === "suspended") await this.context.resume();
    this.enabled = !this.enabled && this.context.state === "running";
    this.master.gain.setTargetAtTime(
      this.enabled ? 0.045 : 0,
      this.context.currentTime,
      0.07,
    );
    return this.enabled;
  }
  burst(quench) {
    const a = this.context,
      t = a.currentTime;
    const n = a.createBufferSource();
    n.buffer = this.noise;
    const filter = a.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = quench ? 360 : 2600;
    const gain = a.createGain();
    gain.gain.setValueAtTime(quench ? 1.8 : 0.6, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (quench ? 0.52 : 0.14));
    n.connect(filter).connect(gain).connect(this.master);
    n.start();
    n.onended = () => {
      n.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    if (quench) {
      const o = a.createOscillator(),
        g = a.createGain();
      o.frequency.setValueAtTime(95, t);
      o.frequency.exponentialRampToValueAtTime(28, t + 0.55);
      g.gain.setValueAtTime(2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
      o.connect(g).connect(this.master);
      o.start();
      o.stop(t + 0.7);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    }
  }
  update(p, paused) {
    if (!this.enabled || this.context.state !== "running") return;
    const t = this.context.currentTime;
    this.hum.frequency.setTargetAtTime(
      38 + p.current * 1.2 + p.core * 0.29,
      t,
      0.08,
    );
    this.buzz.frequency.setTargetAtTime(78 + p.inputs.field * 7, t, 0.09);
    this.master.gain.setTargetAtTime(
      paused || p.phase === "shutdown" ? 0 : 0.045,
      t,
      0.07,
    );
    if (
      !paused &&
      ((p.phase === "thermal" && this.phase !== "thermal") ||
        (p.elm > 0.5 && !(this.elm > 0.5)))
    )
      this.burst(p.phase === "thermal");
    this.phase = p.phase;
    this.elm = p.elm;
  }
}
