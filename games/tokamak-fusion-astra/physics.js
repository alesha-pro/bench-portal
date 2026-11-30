// Zero dimensional D-T power balance. Engineering inputs use T, MA, MW and 10^20 per cubic metre.
export const baseline = Object.freeze({
  field: 5.3,
  current: 15,
  heating: 24,
  density: 1,
  shaped: true,
});
const R = 6.2;
const a = 2;
const dtEnergy = 17.6e6 * 1.602176634e-19;
const heatCapacity = (3 * 1.602176634e-16 * 1e20) / 1e6;

export function limits(inputs) {
  const kappa = inputs.shaped ? 1.7 : 1.35;
  const q95 =
    (3.05 * (inputs.field / 5.3) * (15 / inputs.current) * (1 + kappa ** 2)) /
    (1 + 1.7 ** 2);
  const greenwald = (inputs.density * Math.PI * a * a) / inputs.current;
  return { kappa, q95, greenwald };
}

export class Pulse {
  constructor() {
    this.reset();
  }

  reset() {
    this.inputs = { ...baseline };
    this.age = 0;
    this.phase = "running";
    this.reason = "";
    this.high = false;
    this.elm = 0;
    this.elmClock = 0;
    this.quenchAge = 0;
    this.temperature = 2;
    this.warmup = [];
    for (let i = 0; i < 600; i++) {
      this.advance(0.05);
      if (i % 8 === 0)
        this.warmup.push([this.fusion, this.gain, this.core, this.q95]);
    }
    this.age = 0;
  }

  trigger(reason = "Operator trigger") {
    if (this.phase !== "running") return;
    this.phase = "thermal";
    this.reason = reason;
    this.quenchAge = 0;
    this.initialTemp = this.temperature;
    this.initialCurrent = this.inputs.current;
    this.initialLoad = this.load;
    this.high = false;
    this.elm = 0;
    this.regime = "DISRUPTION";
  }

  advance(dt) {
    const p = this.inputs;
    Object.assign(this, limits(p));
    if (this.phase === "shutdown") return;
    this.age += dt;
    if (this.phase === "running") {
      if (this.q95 < 2) this.trigger("Low safety factor");
      else if (this.greenwald > 1) this.trigger("Greenwald limit");
    }

    this.current = p.current;
    this.powerIn = p.heating + 1.8 * (p.current / 15) ** 2;
    const volume = (840 * this.kappa) / 1.7;
    const thermalMass = heatCapacity * volume * p.density;
    if (this.phase === "running") {
      const threshold = 42 * p.density ** 0.72 * (p.field / 5.3) ** 0.8;
      const drive =
        this.powerIn + 0.2 * this.fusionAt(this.temperature, volume);
      this.high = this.high ? drive > threshold * 0.7 : drive >= threshold;
      // IPB98(y,2), with regime-dependent enhancement and total absorbed heating in MW.
      this.tau =
        0.0562 *
        p.current ** 0.93 *
        p.field ** 0.15 *
        (10 * p.density) ** 0.41 *
        Math.max(2, drive) ** -0.69 *
        R ** 1.97 *
        2.5 ** 0.19 *
        this.kappa ** 0.78 *
        (a / R) ** 0.58 *
        (this.high ? 1.035 : 0.55);
      this.elmClock = this.high ? this.elmClock + dt : 0;
      this.elm = Math.max(0, this.elm - dt * 2);
      if (this.elmClock > 5.8) {
        this.elmClock = 0;
        this.elm = 1;
        this.temperature *= 0.984;
      }
      const equilibrium = (drive * this.tau) / thermalMass;
      this.temperature +=
        (equilibrium - this.temperature) * (1 - Math.exp(-dt / this.tau));
      this.regime = this.high
        ? this.elm > 0.24
          ? "ELM"
          : "H-MODE"
        : p.heating < 2
          ? "OHMIC"
          : "L-MODE";
      this.load =
        ((thermalMass * this.temperature) / this.tau) * 0.069 + 7 * this.elm;
    } else {
      this.quenchAge += dt;
      const t = this.quenchAge;
      this.phase = t < 0.85 ? "thermal" : t < 4.2 ? "current" : "shutdown";
      this.temperature = this.initialTemp * Math.exp(-t * 5);
      this.current =
        this.initialCurrent * Math.exp(-Math.max(0, t - 0.65) * 1.65);
      this.load = this.initialLoad * Math.exp(-t) + 28 * Math.exp(-t * 2.4);
      this.tau = Math.max(0.001, 0.12 * Math.exp(-t));
      this.regime = this.phase === "shutdown" ? "SHUTDOWN" : "DISRUPTION";
      this.powerIn = 0;
      if (this.phase === "shutdown")
        this.temperature = this.current = this.load = this.tau = 0;
    }

    this.fusion = this.fusionAt(this.temperature, volume);
    this.gain = this.powerIn > 0 ? this.fusion / this.powerIn : 0;
    this.core = this.temperature * 1.6;
    this.triple = (p.density * this.temperature * this.tau) / 10; // 10^21 keV s per cubic metre
    const pressure = 2 * p.density * 1e20 * this.temperature * 1.602176634e-16;
    this.betaN =
      this.current > 0.01
        ? (100 * 2 * Math.PI * 4e-7 * pressure * a) / (p.field * this.current)
        : 0;
  }

  fusionAt(temp, volume) {
    if (temp < 0.03) return 0;
    const reactivity =
      1.02e-22 *
      (temp / 10) ** (-2 / 3) *
      Math.exp(19.94 * (10 ** (-1 / 3) - temp ** (-1 / 3)));
    return (
      ((this.inputs.density * 0.5e20) ** 2 * reactivity * volume * dtEnergy) /
      1e6
    );
  }
}
