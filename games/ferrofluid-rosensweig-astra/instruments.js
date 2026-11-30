import { critical, dispersion } from "./physics.js";

export function icon(target, path) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(ns, "path");
  line.setAttribute("d", path);
  svg.append(line);
  target.replaceChildren(svg);
}

export const paths = {
  volume: "M4 9h4l5-4v14l-5-4H4z M17 9q3 3 0 6",
  muted: "M4 9h4l5-4v14l-5-4H4z M17 10l4 4m0-4-4 4",
  pause: "M8 5v14M16 5v14",
  play: "M7 4l12 8-12 8z",
  threshold: "M2 16h20M4 19l6-4 4-8 6-3",
  cube: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10",
  switch: "M5 9l3-3 3 3m2 6 3 3 3-3",
  sliders: "M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11M9 3v6m5 0v6m-8 0v6",
  chevron: "M6 9l6 6 6-6",
  orbit: "M5 8c-6 6 1 11 9 9s12-8 5-10S9 7 7 11m4-5 2-2m0 0v4",
  reset: "M4 9a8 8 0 1 1 0 6m0-12v6h6",
  flux: "M2 19C12 19 5 5 12 4m-6 16c10 0 3-15 10-16m-5 16c10 0 3-15 10-16",
  cut: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10m2-4 4-7",
  magnet: "M5 4v9a7 7 0 0 0 14 0V4h-4v9a3 3 0 0 1-6 0V4zM5 8h4m6 0h4",
  activity: "M2 13h5l3-8 4 14 3-8 2 2h3",
};

function context(canvas) {
  const ratio = Math.min(devicePixelRatio || 1, 2),
    width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return null;
  if (
    canvas.width !== Math.round(width * ratio) ||
    canvas.height !== Math.round(height * ratio)
  ) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

export function presetArt(canvas, type, selected) {
  const box = context(canvas);
  if (!box) return;
  const { ctx: c, width: w, height: h } = box;
  const ink = selected
    ? "#f4a27c"
    : ["#b9643c", "#4b7d70", "#677a91", "#9b794c"][type];
  const paper = selected ? "#282e29" : "#f0f0e9";
  const aspect = Math.min(w / 100, h / 48);
  c.translate(w * 0.53, h * 0.5);
  c.scale(aspect, aspect);
  for (let j = -7; j <= 7; j += 1) {
    const y = j / 7;
    const path = new Path2D();
    for (let i = 0; i <= 110; i += 1) {
      const x = -1 + (2 * i) / 110,
        r = Math.hypot(x, y * 0.8);
      const mask = Math.max(0, 1 - r * r);
      let z;
      if (type === 0)
        z =
          mask *
          (3 +
            26 *
              Math.max(
                0,
                (Math.cos(12 * x) +
                  Math.cos(6 * x + 10 * y) +
                  Math.cos(6 * x - 10 * y)) /
                  3,
              ) **
                2);
      if (type === 1)
        z =
          mask *
          (2 +
            26 * Math.exp(-12 * ((x - 0.2) ** 2 + (y + 0.28) ** 2)) +
            6 * Math.sin(11 * x + 3 * y));
      if (type === 2)
        z = mask * (7 + 10 * Math.cos(9 * x + 1.5 * y) * Math.cos(4 * y));
      if (type === 3)
        z = mask * (1.3 + 11 * Math.cos(15 * r) * Math.exp(-1.65 * r));
      const px = 40 * x + 7 * y,
        py = 12 * y - z + 5;
      if (!i) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    const underneath = new Path2D(path);
    underneath.lineTo(48, 24);
    underneath.lineTo(-48, 24);
    underneath.closePath();
    c.fillStyle = paper;
    c.fill(underneath);
    c.strokeStyle = ink;
    c.lineWidth = 0.8;
    c.stroke(path);
  }
}

function graph(
  canvas,
  { xmin, xmax, ymin, ymax, xUnit, yUnit, series, ink, zero },
) {
  const box = context(canvas);
  if (!box) return;
  const { ctx: c, width: w, height: h } = box;
  const left = 35,
    right = w - 12,
    top = 14,
    bottom = h - 18;
  const X = (x) => left + ((x - xmin) / (xmax - xmin)) * (right - left),
    Y = (y) => bottom - ((y - ymin) / (ymax - ymin)) * (bottom - top);
  const line = (a, b, d, e) => {
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(d, e);
    c.stroke();
  };
  c.lineWidth = 1;
  c.font = "9px Plex,monospace";
  c.fillStyle = "#66715f";
  c.fillText(yUnit, 1, 9);
  c.strokeStyle = "#dfe3d9";
  for (let i = 0; i <= 4; i += 1) {
    const x = left + ((right - left) * i) / 4;
    line(x, top, x, bottom);
  }
  for (const y of [ymin, (ymin + ymax) / 2, ymax])
    line(left, Y(y), right, Y(y));
  c.textAlign = "right";
  c.fillText(ymax.toFixed(0), left - 5, top + 3);
  c.fillText(ymin.toFixed(0), left - 5, bottom + 2);
  c.fillText(xUnit, right, h - 2);
  c.textAlign = "left";
  c.fillText(String(+xmin.toFixed(1)), left, h - 2);
  c.textAlign = "center";
  c.fillText(
    String(+((xmin + xmax) / 2).toFixed(1)),
    (left + right) / 2,
    h - 2,
  );
  if (zero && ymin < 0) {
    c.strokeStyle = "#8b9784";
    c.setLineDash([3, 3]);
    line(left, Y(0), right, Y(0));
    c.setLineDash([]);
    c.fillStyle = "#65705d";
    c.textAlign = "right";
    c.fillText("0", left - 5, Y(0) + 3);
  }
  if (series.length < 2) return;
  c.save();
  c.beginPath();
  c.rect(left, top, right - left, bottom - top);
  c.clip();
  const path = new Path2D();
  series.forEach(([x, y], i) => {
    if (i) path.lineTo(X(x), Y(y));
    else path.moveTo(X(x), Y(y));
  });
  c.strokeStyle = ink;
  c.lineWidth = 1.8;
  c.stroke(path);
  const fill = new Path2D(path),
    baseline = Y(zero ? 0 : ymin);
  fill.lineTo(X(series.at(-1)[0]), baseline);
  fill.lineTo(X(series[0][0]), baseline);
  fill.closePath();
  c.fillStyle = ink + "15";
  c.fill(fill);
  c.restore();
}

export function plotDispersion(canvas, s) {
  const { k, field } = critical(s.tension),
    ratio = (s.induction / field) ** 2;
  const end =
    k *
    Math.max(1.8, 1.055 * (ratio + Math.sqrt(Math.max(0, ratio * ratio - 1))));
  const points = [];
  let low = 0,
    high = 0;
  for (let i = 0; i <= 130; i += 1) {
    const waveNumber = (end * i) / 130,
      y = dispersion(waveNumber, s.induction, s.tension) / 1000;
    points.push([waveNumber / 1000, y]);
    low = Math.min(low, y);
    high = Math.max(high, y);
  }
  graph(canvas, {
    xmin: 0,
    xmax: end / 1000,
    ymin: Math.floor(Math.min(-1, low * 1.09)),
    ymax: Math.ceil(Math.max(1, high * 1.07)),
    yUnit: "ω² (10³ s⁻²)",
    xUnit: (end / 1000).toFixed(1) + " k (mm⁻¹)",
    series: points,
    ink: "#ce6035",
    zero: true,
  });
}

export function plotTrace(canvas, s, samples) {
  const peak = samples.reduce((max, sample) => Math.max(max, sample[1]), 0);
  graph(canvas, {
    xmin: -12,
    xmax: 0,
    ymin: 0,
    ymax: Math.max(20, 5 * Math.ceil(peak / 5)),
    yUnit: "h (mm)",
    xUnit: "0 t (s)",
    series: samples.map(([t, h]) => [t - s.time, h]),
    ink: "#3c7f70",
    zero: false,
  });
}

export function createAudio() {
  let context, level, carrier, overtone, resonance, liquid;
  let enabled = false;
  function oscillator(type, hz, volume, target) {
    const osc = context.createOscillator(),
      gain = context.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    gain.gain.value = volume;
    osc.connect(gain).connect(target);
    osc.start();
    return osc;
  }
  return {
    async toggle() {
      if (!context) {
        context = new AudioContext();
        level = context.createGain();
        level.gain.value = 0;
        level.connect(context.destination);
        carrier = oscillator("sine", 50, 0.8, level);
        overtone = oscillator("sine", 100, 0.16, level);
        liquid = context.createGain();
        liquid.gain.value = 0;
        liquid.connect(level);
        resonance = oscillator("sine", 160, 0.15, liquid);
      }
      await context.resume();
      enabled = !enabled;
      return enabled;
    },
    update(s, paused) {
      if (!context) return;
      const t = context.currentTime;
      level.gain.setTargetAtTime(
        enabled && !paused ? 0.016 + (0.023 * s.induction) / 30 : 0,
        t,
        0.08,
      );
      const hz = 48 + s.field * 0.21;
      carrier.frequency.setTargetAtTime(hz, t, 0.1);
      overtone.frequency.setTargetAtTime(hz * 2, t, 0.1);
      resonance.frequency.setTargetAtTime(
        110 + s.height * 4 + s.frequency,
        t,
        0.09,
      );
      liquid.gain.setTargetAtTime(
        Math.min(1, s.ring * 0.22 + Math.abs(s.wave) * 0.19),
        t,
        0.12,
      );
    },
  };
}
