import { detector, species, TAU } from "./physics.js";

function paper(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const dpr = Math.min(devicePixelRatio, 2);
  if (w === 0 || h === 0) return null;
  if (
    canvas.width !== Math.round(w * dpr) ||
    canvas.height !== Math.round(h * dpr)
  ) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
export function drawSymbol(canvas, channel, active) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 55, 31);
  const color = active ? "#ffb182" : "#a9bac5";
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.15;
  const count = { higgs: 7, top: 12, dijet: 16, lead: 24 }[channel];
  const center = [23, 16];
  for (let i = 0; i < count; i++) {
    let a = i * 2.39996;
    const jet = channel === "dijet" || channel === "top";
    if (jet)
      a =
        (i % 2 ? Math.PI : 0) -
        0.4 +
        Math.sin(i * 4) * 0.28 +
        (channel === "top" && i % 4 === 0 ? 1.1 : 0);
    const r = 9 + ((i * 13) % 16),
      bend = jet ? 2 : 4;
    const ex = center[0] + Math.cos(a) * r,
      ey = center[1] + Math.sin(a) * r * 0.58;
    ctx.beginPath();
    ctx.moveTo(...center);
    ctx.quadraticCurveTo(
      center[0] + Math.cos(a) * r * 0.45 + Math.sin(a) * bend,
      center[1] + Math.sin(a) * r * 0.28 - Math.cos(a) * bend,
      ex,
      ey,
    );
    ctx.stroke();
    if (!jet && i % 2 === 0) {
      ctx.beginPath();
      ctx.arc(ex, ey, 1.1, 0, TAU);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.arc(...center, 2, 0, TAU);
  ctx.fill();
}
export function drawScope(canvas, traces, time, met) {
  const p = paper(canvas);
  if (!p) return;
  const { ctx, w, h } = p,
    cx = w / 2,
    cy = h / 2,
    scale = (Math.min(w, h) * 0.42) / detector.muon.r;
  const screen = (x, y) => [cx + x * scale, cy - y * scale];
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#293c47";
  ctx.beginPath();
  ctx.moveTo(3, cy + 0.5);
  ctx.lineTo(w - 3, cy + 0.5);
  ctx.moveTo(cx + 0.5, 0);
  ctx.lineTo(cx + 0.5, h);
  ctx.stroke();
  for (const [i, r] of [
    0.76,
    detector.ecal.r,
    detector.hcal.r,
    detector.muon.r,
  ].entries()) {
    ctx.strokeStyle = ["#3c4b59", "#345a56", "#655145", "#43535f"][i];
    ctx.beginPath();
    ctx.arc(cx, cy, r * scale, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = "#81919c";
  ctx.font = '8px "JetBrains Mono",monospace';
  ctx.fillText("x", w - 8, cy - 3);
  ctx.fillText("y", cx + 4, 8);
  for (const tr of traces) {
    ctx.strokeStyle = species[tr.p.kind].color;
    ctx.lineWidth =
      tr.p.kind === "muon" || tr.p.kind === "electron" ? 1.4 : 0.83;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let i = 1; i < tr.points.length; i++) {
      const q = tr.points[i];
      if (q.t > time) {
        const a = tr.points[i - 1],
          f = (time - a.t) / (q.t - a.t);
        ctx.lineTo(...screen(a.x + f * (q.x - a.x), a.y + f * (q.y - a.y)));
        break;
      }
      ctx.lineTo(...screen(q.x, q.y));
    }
    ctx.stroke();
    if (tr.hit && tr.hit.time <= time) {
      const [x, y] = screen(tr.hit.x, tr.hit.y);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }
  if (met.pt > 0.01 && time > 2) {
    const length = Math.min(4.1, 1.6 + met.pt * 0.022),
      dx = met.x / met.pt,
      dy = met.y / met.pt;
    const [x, y] = screen(dx * length, dy * length);
    ctx.strokeStyle = species.neutrino.color;
    ctx.lineWidth = 1.35;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x - dx * 5 + dy * 2, y + dy * 5 + dx * 2);
    ctx.lineTo(x, y);
    ctx.lineTo(x - dx * 5 - dy * 2, y + dy * 5 - dx * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#efe3cc";
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}
export const histogramRanges = {
  higgs: [112, 138],
  top: [65, 95],
  dijet: [80, 340],
  lead: [0, 160],
};
export function drawHistogram(canvas, channel, bins) {
  const p = paper(canvas);
  if (!p) return;
  const { ctx, w, h } = p;
  const [min, max] = histogramRanges[channel];
  const left = 3,
    right = w - 4,
    base = h - 16,
    top = 6;
  const highest = Math.max(2, ...bins),
    width = (right - left) / bins.length;
  ctx.font = '9px "JetBrains Mono",monospace';
  for (let i = 0; i <= 2; i++) {
    const y = top + ((base - top) * i) / 2;
    ctx.strokeStyle = i === 2 ? "#455762" : "#27363f";
    ctx.beginPath();
    ctx.moveTo(left, y + 0.5);
    ctx.lineTo(right, y + 0.5);
    ctx.stroke();
  }
  for (let i = 0; i < bins.length; i++) {
    const x = left + i * width,
      bar = ((base - top) * bins[i]) / highest;
    ctx.fillStyle = bins[i] ? "#ed9869" : "#374650";
    ctx.fillRect(
      x,
      base - Math.max(1.2, bar),
      Math.max(1, width - 1.5),
      Math.max(1.2, bar),
    );
  }
  ctx.fillStyle = "#92a3ad";
  for (let i = 0; i <= 2; i++) {
    ctx.textAlign = ["left", "center", "right"][i];
    ctx.fillText(
      String(min + ((max - min) * i) / 2) +
        (i === 2 && channel !== "lead" ? " GeV" : ""),
      left + ((right - left) * i) / 2,
      h - 3,
    );
  }
  ctx.textAlign = "left";
}
export function makeAudio() {
  let context = null,
    volume = null,
    on = false;
  return {
    async toggle() {
      if (!context) {
        context = new AudioContext();
        volume = context.createGain();
        volume.gain.value = 0;
        volume.connect(context.destination);
        for (const hz of [54, 81]) {
          const hum = context.createOscillator(),
            gain = context.createGain();
          hum.type = "sine";
          hum.frequency.value = hz;
          gain.gain.value = 0.035;
          hum.connect(gain).connect(volume);
          hum.start();
        }
      }
      if (!on) {
        await context.resume();
        on = true;
        volume.gain.setTargetAtTime(0.7, context.currentTime, 0.025);
      } else {
        on = false;
        volume.gain.setValueAtTime(0, context.currentTime);
        await context.suspend();
      }
      return on;
    },
    chime() {
      if (!on || !context) return;
      const now = context.currentTime;
      for (const [i, f] of [690, 1035].entries()) {
        const o = context.createOscillator(),
          gain = context.createGain(),
          start = now + i * 0.065;
        o.frequency.setValueAtTime(f, start);
        o.frequency.exponentialRampToValueAtTime(f * 0.85, start + 0.21);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.055, start + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
        o.connect(gain).connect(volume);
        o.start(start);
        o.stop(start + 0.3);
        o.onended = () => {
          o.disconnect();
          gain.disconnect();
        };
      }
    },
  };
}
