// Momenta and energies use GeV with c = 1. Positions use metres and times use ns.
export const C = 0.299792458;
export const TAU = 2 * Math.PI;
export const END_TIME = 25;
export const AXIAL_SCALE = 1.42;
export const detector = {
  solenoid: { r: 1.42, z: 2.76 * AXIAL_SCALE },
  ecal: { r: 1.56, z: 2.91 * AXIAL_SCALE },
  hcal: { r: 2.14, z: 3.14 * AXIAL_SCALE },
  muon: { r: 4.16, z: 3.84 * AXIAL_SCALE },
};
export const species = {
  electron: { color: "#72f7dc", mass: 0.000511 },
  muon: { color: "#dd9aff", mass: 0.10566 },
  hadron: { color: "#ffad66", mass: 0.13957 },
  photon: { color: "#ffe992", mass: 0 },
  neutrino: { color: "#64caff", mass: 0 },
};
export const channels = {
  higgs: {
    title: "Higgs boson",
    reaction: "H → ZZ* → 4ℓ",
    metric: "m₄ℓ",
    label: "Four-lepton mass",
  },
  top: {
    title: "Top pair",
    reaction: "tt̄ → W⁺b W⁻b̄",
    metric: "mⱼⱼ",
    label: "Hadronic W dijet mass",
  },
  dijet: {
    title: "QCD dijet",
    reaction: "pp → 2 jets",
    metric: "mⱼⱼ",
    label: "Dijet mass",
  },
  lead: {
    title: "Lead ions",
    reaction: "Pb + Pb → QGP",
    metric: "Nch",
    label: "Charged multiplicity",
  },
};
export function seeded(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function isotropic(rng) {
  const cos = 2 * rng() - 1;
  const sin = Math.sqrt(1 - cos * cos);
  const phi = TAU * rng();
  return [sin * Math.cos(phi), sin * Math.sin(phi), cos];
}
const rest = (mass) => ({ e: mass, px: 0, py: 0, pz: 0 });
export function sum4(vectors) {
  return vectors.reduce(
    (a, p) => ({
      e: a.e + p.e,
      px: a.px + p.px,
      py: a.py + p.py,
      pz: a.pz + p.pz,
    }),
    rest(0),
  );
}
export function mass4(p) {
  return Math.sqrt(
    Math.max(0, p.e * p.e - p.px * p.px - p.py * p.py - p.pz * p.pz),
  );
}
// Isotropic two-body phase space followed by a Lorentz boost to the lab.
function decay(parent, m1, m2, rng) {
  const m = mass4(parent);
  const k =
    Math.sqrt(
      Math.max(0, (m * m - (m1 + m2) ** 2) * (m * m - (m1 - m2) ** 2)),
    ) /
    (2 * m);
  const n = isotropic(rng);
  return [m1, m2].map((daughter, i) => {
    const momentum = i ? -k : k;
    const [x, y, z] = n.map((v) => v * momentum);
    const energy = Math.hypot(momentum, daughter);
    const dot = x * parent.px + y * parent.py + z * parent.pz;
    const factor = (energy + dot / (parent.e + m)) / m;
    return {
      px: x + factor * parent.px,
      py: y + factor * parent.py,
      pz: z + factor * parent.pz,
      e: (parent.e * energy + dot) / m,
    };
  });
}
const particle = (vector, kind, q) => ({ ...vector, kind, q });
function fragment(jet, depth, rng, group, particles) {
  if (depth === 1) {
    const kind = rng() < 0.24 ? "photon" : "hadron";
    const m = species[kind].mass;
    decay(jet, m, m, rng).forEach((p, i) => {
      particles.push({
        ...particle(p, kind, kind === "photon" ? 0 : i ? -1 : 1),
        group,
      });
    });
    return;
  }
  const m = mass4(jet);
  for (const part of decay(
    jet,
    m * (0.35 + rng() * 0.11),
    m * (0.35 + rng() * 0.11),
    rng,
  ))
    fragment(part, depth - 1, rng, group, particles);
}
function softPairs(particles, count, rng, flow = false) {
  const plane = rng() * TAU;
  for (let i = 0; i < count; i++) {
    const direction = isotropic(rng);
    if (flow) {
      const phi = Math.atan2(direction[1], direction[0]);
      const shifted = phi - 0.13 * Math.sin(2 * (phi - plane));
      const transverse = Math.hypot(direction[0], direction[1]);
      direction[0] = transverse * Math.cos(shifted);
      direction[1] = transverse * Math.sin(shifted);
    }
    const k = 0.13 - (flow ? 0.72 : 0.91) * Math.log(1 - rng());
    const kind = flow && rng() < 0.12 ? "photon" : "hadron";
    for (const sign of [-1, 1]) {
      const [px, py, pz] = direction.map((x) => x * k * sign);
      particles.push(
        particle(
          { px, py, pz, e: Math.hypot(k, species[kind].mass) },
          kind,
          kind === "photon" ? 0 : sign,
        ),
      );
    }
  }
}
export function generateEvent(channel, seed) {
  const rng = seeded(seed);
  const particles = [];
  let candidates = [];
  if (channel === "higgs") {
    const flavors = [
      ["muon", "muon"],
      ["muon", "electron"],
      ["electron", "muon"],
      ["electron", "electron"],
    ];
    const pair = flavors[Math.floor(4 * seeded(seed ^ 0x9e3779b9)())];
    const [z, virtual] = decay(rest(125), 90 + rng() * 2, 13 + rng() * 17, rng);
    [z, virtual].forEach((parent, i) => {
      const kind = pair[i];
      for (const [j, v] of decay(
        parent,
        species[kind].mass,
        species[kind].mass,
        rng,
      ).entries())
        particles.push(particle(v, kind, j ? 1 : -1));
    });
    candidates = particles.slice();
    softPairs(particles, 7, rng);
  } else if (channel === "top") {
    decay(rest(360 + rng() * 100), 172.5, 172.5, rng).forEach((top, i) => {
      const [w, b] = decay(top, 80.38, 9, rng);
      fragment(b, 3, rng, "b" + i, particles);
      if (i === 0) {
        const [l, nu] = decay(w, species.muon.mass, 0, rng);
        particles.push(particle(l, "muon", 1), particle(nu, "neutrino", 0));
      } else {
        decay(w, 6, 7, rng).forEach((jet, j) =>
          fragment(jet, 3, rng, "W" + j, particles),
        );
      }
    });
    candidates = particles.filter((p) => p.group?.startsWith("W"));
  } else if (channel === "dijet") {
    const pair = decay(
      rest(90 + 230 * rng()),
      8 + 12 * rng(),
      8 + 12 * rng(),
      rng,
    );
    pair.forEach((jet, j) => fragment(jet, 4, rng, "jet" + j, particles));
    candidates = particles.slice();
  } else if (channel === "lead") {
    softPairs(particles, 48 + Math.floor(29 * rng()), rng, true);
  } else {
    throw new Error("Unknown collision channel");
  }
  const visible = particles.filter((p) => p.kind !== "neutrino");
  const sum = sum4(visible);
  const mass = candidates.length ? mass4(sum4(candidates)) : null;
  // A Gaussian momentum response gives the reconstructed peak a finite width.
  const measured = candidates.map((p) => {
    const sigma = p.kind === "electron" || p.kind === "muon" ? 0.014 : 0.075;
    const g = Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(TAU * rng());
    const response = 1 + sigma * g;
    const px = p.px * response,
      py = p.py * response,
      pz = p.pz * response;
    return { px, py, pz, e: Math.hypot(px, py, pz, species[p.kind].mass) };
  });
  const recoMass = measured.length ? mass4(sum4(measured)) : null;
  return {
    channel,
    particles,
    visible,
    mass,
    recoMass,
    multiplicity: visible.filter((p) => p.q).length,
    met: { x: -sum.px, y: -sum.py, pt: Math.hypot(sum.px, sum.py) },
  };
}
export function helix(p, field, t) {
  const omega = (-p.q * C * C * field) / p.e;
  const phase = omega * t;
  const a = Math.abs(phase) < 1e-7 ? t : Math.sin(phase) / omega;
  const b =
    Math.abs(phase) < 1e-7 ? (t * phase) / 2 : (1 - Math.cos(phase)) / omega;
  return {
    x: (C * (a * p.px - b * p.py)) / p.e,
    y: (C * (b * p.px + a * p.py)) / p.e,
    z: (C * t * p.pz) / p.e,
  };
}
function firstExit(p, field, envelope) {
  const pt = Math.hypot(p.px, p.py);
  const k = Math.abs(p.q * C * field);
  const radius = k ? pt / k : Infinity;
  const radialTime = k
    ? envelope.r <= 2 * radius
      ? (2 * p.e * Math.asin(envelope.r / (2 * radius))) / (k * C)
      : Infinity
    : (envelope.r * p.e) / (C * pt);
  const axialTime = (envelope.z * p.e) / (C * Math.abs(p.pz));
  return Math.min(radialTime, axialTime);
}
function makePath(p, field) {
  const leave = firstExit(p, field, detector.solenoid);
  if (leave >= END_TIME) return (t) => helix(p, field, t);
  const origin = helix(p, field, leave);
  const phase = (-p.q * C * C * field * leave) / p.e;
  const vx = (C * (p.px * Math.cos(phase) - p.py * Math.sin(phase))) / p.e;
  const vy = (C * (p.py * Math.cos(phase) + p.px * Math.sin(phase))) / p.e;
  return (t) =>
    t <= leave
      ? helix(p, field, t)
      : {
          x: origin.x + vx * (t - leave),
          y: origin.y + vy * (t - leave),
          z: (C * p.pz * t) / p.e,
        };
}
function arrival(at, envelope) {
  const outside = (t) => {
    const p = at(t);
    return (
      p.x * p.x + p.y * p.y >= envelope.r ** 2 || Math.abs(p.z) >= envelope.z
    );
  };
  if (!outside(END_TIME)) return Infinity;
  let lo = 0,
    hi = END_TIME;
  for (let i = 0; i < 27; i++) {
    const mid = (lo + hi) / 2;
    if (outside(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}
export function trace(p, field) {
  const at = makePath(p, field);
  const layer =
    p.kind === "muon" ? "muon" : p.kind === "hadron" ? "hcal" : "ecal";
  const shell = detector[layer];
  let hitTime = arrival(at, shell);
  const pos = at(Math.min(END_TIME, hitTime));
  const endcap = Math.abs(pos.z) >= shell.z - 0.00001;
  // Particles passing through the endcap beam aperture escape along the beam.
  const missed = endcap && Math.hypot(pos.x, pos.y) < 0.19;
  if (missed) hitTime = Infinity;
  const end = Math.min(hitTime, END_TIME);
  const steps = Math.max(12, Math.ceil(end * 3));
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (end * i) / steps;
    return { ...at(t), t };
  });
  const hit =
    layer !== "muon" && Number.isFinite(hitTime)
      ? { ...pos, time: hitTime, energy: p.e, layer, endcap }
      : null;
  const deposits = [];
  if (layer !== "ecal") {
    for (const name of layer === "muon" ? ["ecal", "hcal"] : ["ecal"]) {
      const envelope = detector[name],
        t = arrival(at, envelope);
      if (t > end) continue;
      const point = at(t),
        cap = Math.abs(point.z) >= envelope.z - 0.00001;
      if (cap && Math.hypot(point.x, point.y) < 0.19) continue;
      const energy =
        name === "ecal"
          ? Math.min(p.e * 0.045, 0.38)
          : Math.min(p.e * 0.045, 0.62);
      deposits.push({ ...point, time: t, energy, layer: name, endcap: cap });
      if (hit) hit.energy -= energy;
    }
  }
  if (hit) deposits.push(hit);
  return { p, points, end, hit, deposits };
}
