export const workloads = {
  idle: { label: "Idle Coolant", load: 0.14, night: 0 },
  prefill: { label: "Q4_K Prefill Burst", load: 0.66, night: 0 },
  sass: { label: "SM86 SASS Max Load", load: 0.94, night: 0 },
  night: { label: "Night Ambient", load: 0.055, night: 1 },
};

export const coolants = {
  cyan: { label: "Cryo Cyan", color: 0x56eee7, returnColor: 0xfebd70 },
  amber: { label: "Plasma Amber", color: 0xff9c34, returnColor: 0xffb45c },
  emerald: { label: "Emerald Bio", color: 0x69ff96, returnColor: 0xb4ec81 },
};

const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));

// Intersect the pump head curve H = H0*s² - k*Q² with the loop pressure drop R*Q².
export function solveLoop(load, boost = 0, resistance = 0.78) {
  const demand = clamp(load, 0, 1);
  const pump = 0.36 + 0.55 * demand + 0.18 * clamp(boost, 0, 1);
  const flow = pump * Math.sqrt(8.6 / (0.49 + Math.max(0.05, resistance)));
  const heat = 28 + 310 * demand;
  const temperature = 23 + heat * (0.047 + 0.058 / flow);
  return { flow, temperature, pump, targetRPM: 470 + 1520 * demand + 520 * clamp(boost, 0, 1) };
}

export function lag(current, target, seconds, timeConstant) {
  return current + (target - current) * -Math.expm1(-Math.max(0, seconds) / timeConstant);
}

export function fanResponse(rpm, target, seconds) {
  return lag(rpm, target, seconds, target > rpm ? 0.85 : 2.1);
}

export function spikeEnvelope(age) {
  if (age < 0 || age >= 8) return 0;
  if (age < 0.65) return Math.sin((age / 0.65) * Math.PI * 0.5);
  if (age < 3.2) return 1;
  return 0.5 + 0.5 * Math.cos(((age - 3.2) / 4.8) * Math.PI);
}

export const tileColumns = 32;
export const tileRows = 8;

// Each quarter of the texture corresponds to one physical accelerator.
export function fillTileGrid(bytes, load, tick) {
  const threshold = clamp(load, 0, 1);
  for (let row = 0; row < tileRows; row += 1) {
    for (let col = 0; col < tileColumns; col += 1) {
      const bank = Math.floor(col / 8);
      const step = Math.floor(tick * (1 + bank * 0.09));
      const index = row * tileColumns + col;
      const wave = ((col % 8) + row * 3 + step + bank) % 8;
      let hash = Math.imul(index + 17, 1597334677) ^ Math.imul(step + 13, 3812015801);
      hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
      const noise = (hash >>> 0) / 4294967296;
      bytes[index] = noise < threshold ? 120 + Math.round(135 * (1 - wave / 8)) : 13;
    }
  }
  return bytes;
}
