export const fluid = Object.freeze({
  density: 1210,
  gravity: 9.81,
  permeability: 2.9,
});
export const mmPerUnit = 16;
export const rippleK = 275;
const mu0 = 4 * Math.PI * 1e-7;
const mu = fluid.permeability;
const magneticCoefficient =
  (mu - 1) ** 2 / (mu0 * mu * (mu + 1) * fluid.density);
const tau = 2 * Math.PI;

export function critical(tension) {
  const capillary = (tension * 0.001) / fluid.density;
  const k = Math.sqrt(fluid.gravity / capillary);
  const field =
    1000 *
    Math.sqrt((2 * Math.sqrt(fluid.gravity * capillary)) / magneticCoefficient);
  return { k, field };
}

// Deep layer, linear permeability (Reimann et al., Phys. Rev. E 68, 036220).
// Induction is entered in mT and tension in mN/m.
export function dispersion(k, induction, tension) {
  return (
    fluid.gravity * k +
    ((tension * 0.001) / fluid.density) * k ** 3 -
    magneticCoefficient * (induction * 0.001 * k) ** 2
  );
}

export const presets = [
  {
    id: "lattice",
    title: "Hexagonal lattice",
    name: "Hexagonal Spike Lattice",
    field: 20,
    frequency: 0,
  },
  {
    id: "swipe",
    title: "Magnet swipe",
    name: "Movable Magnet Swipe",
    field: 22,
    frequency: 0,
  },
  {
    id: "faraday",
    title: "Faraday waves",
    name: "AC Parametric Faraday Waves",
    field: 13,
    frequency: 12,
  },
  {
    id: "drop",
    title: "Hysteresis drop",
    name: "Demagnetize Hysteresis Drop",
    field: 0,
    frequency: 0,
  },
];

export function equilibrium(field, threshold, active) {
  const ratio = field / threshold;
  const unstable = active ? ratio > 0.9 : ratio > 1;
  if (!unstable) return { active: false, height: 0 };
  // A subcritical branch coexists with the flat state over the return interval.
  const excess = Math.sqrt(Math.max(0, ratio ** 2 - 0.9 ** 2));
  return { active: true, height: 17 * Math.tanh(0.96 * excess) };
}

export function createState() {
  return {
    field: 20,
    command: 20,
    tension: 28,
    viscosity: 18,
    frequency: 0,
    active: true,
    height: equilibrium(20, critical(28).field, true).height,
    time: 0,
    phase: 0,
    ringPhase: 0,
    ring: 0.1,
    peak: 0,
    induction: 20,
    wave: 0,
  };
}

export function choosePreset(state, preset) {
  state.command = preset.field;
  state.frequency = preset.frequency;
  if (preset.id === "drop") {
    state.field = presets[0].field;
    state.active = true;
    state.height = equilibrium(
      state.field,
      critical(state.tension).field,
      true,
    ).height;
    state.ring = 0;
  }
}

// Find the high k branch resonant with half the drive frequency.
export function resonantK(frequency, bias, tension) {
  const target = (Math.PI * frequency) ** 2;
  const capillary = (tension * 0.001) / fluid.density,
    magnetic = magneticCoefficient * (bias * 0.001) ** 2;
  const discriminant = magnetic ** 2 - 3 * capillary * fluid.gravity;
  const localMinimum =
    discriminant > 0
      ? (magnetic + Math.sqrt(discriminant)) / (3 * capillary)
      : 0;
  let lo =
    localMinimum && dispersion(localMinimum, bias, tension) < target
      ? localMinimum
      : 0;
  // At this bound the capillary term exceeds both the magnetic term and the target.
  let hi = Math.max(
    1,
    (2 * magnetic) / capillary,
    Math.cbrt((2 * target) / capillary),
  );
  for (let i = 0; i < 21; i += 1) {
    const k = (lo + hi) * 0.5;
    if (dispersion(k, bias, tension) < target) lo = k;
    else hi = k;
  }
  return (lo + hi) * 0.5;
}

export function advance(s, dt) {
  s.time += dt;
  s.phase = (s.phase + tau * s.frequency * dt) % (2 * tau);
  const change = (s.command - s.field) * -Math.expm1(-dt / 0.21);
  s.field += change;
  const driven = s.frequency > 0;
  const bias = s.field * (driven ? 0.74 : 1);
  s.induction = driven ? bias + s.field * 0.26 * Math.cos(s.phase) : s.field;
  const threshold = critical(s.tension);
  const next = equilibrium(bias, threshold.field, s.active);
  s.active = next.active;
  const previous = s.height;
  const growth = Math.sqrt(
    Math.max(0, -dispersion(threshold.k, bias, s.tension)),
  );
  const relaxation = next.height > s.height ? 0.1 + 1 / (5 + growth) : 0.25;
  const response = relaxation * (0.52 + s.viscosity / 28);
  s.height += (next.height - s.height) * -Math.expm1(-dt / response);
  const damping = 2 * ((s.viscosity * 0.001) / fluid.density) * rippleK ** 2;
  const rippleOmega = Math.sqrt(
    Math.max(0, dispersion(rippleK, bias, s.tension) - damping * damping),
  );
  s.ringPhase = (s.ringPhase + rippleOmega * dt) % tau;
  s.ring =
    s.ring * Math.exp(-dt * damping) +
    Math.max(0, previous - s.height) * 0.42 +
    Math.abs(change) * 0.025;
  s.wave = driven
    ? (5.4 * (bias / threshold.field) * Math.sin(0.5 * s.phase)) /
      (0.7 + s.viscosity / 55)
    : 0;
  s.peak = s.height + Math.abs(s.wave) + s.ring;
  return s;
}
