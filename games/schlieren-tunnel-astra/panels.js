import { DEG, deflection } from "./physics.js";
const $ = (s) => document.getElementById(s);
const icons = {
  book: '<path d="M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v15h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3zM12 6v15"/>',
  scope:
    '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 12h8m-4-4v8"/>',
  sliders:
    '<path d="M4 6h5m4 0h7M4 12h11m4 0h1M4 18h2m4 0h10"/><circle cx="11" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  section:
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m6 13 6-3 6 3-6 2z"/>',
  bench: '<path d="m3 8 9-5 9 5-9 5zM3 8v7l9 6 9-6V8M12 13v8"/>',
  "sound-off": '<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/>',
  sound:
    '<path d="M4 9h4l5-4v14l-5-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  reset: '<path d="M4 9a8 8 0 1 1-.2 5M4 4v5h5"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  chevron: '<path d="m6 15 6-6 6 6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  play: '<path d="m7 4 12 8-12 8z"/>',
  wave: '<path d="M2 13h4l3-7 4 14 4-16 2 9h3"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
};
export function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name] +
    "</svg>"
  );
}
export const articleArt = [
  '<path d="m4 28 29-12 35 11-32 10z" fill="currentColor" opacity=".2"/><path d="m4 28 29-12 35 11-32 10zM4 28l31-2 33 1M33 16l2 10 1 11"/><path d="m4 28 18-22m-18 22 18 13" opacity=".4"/>',
  '<path d="M4 13q15 8 26-1v19q-11-9-26-1z" fill="currentColor" opacity=".18"/><path d="M3 12q15 9 27-1v22q-14-9-27-2zM8 15v13m4-12v10m19-14 11 10-11 10m11-10 9-7 10 7-10 7zM62 22l8-4m-8 4 8 4"/>',
  '<path d="M20 22q3-11 16-13l18 9v9l-18 8q-13-3-16-13z" fill="currentColor" opacity=".18"/><path d="M20 22q3-11 16-13l18 9v9l-18 8q-13-3-16-13zM36 9q-9 13 0 26M53 21l14 1m-14 3 14-3"/><path d="M27 4Q0 20 23 38" opacity=".5"/>',
  '<path d="m4 18 24-10 31 8-29 6zM14 31l24-10 31 8-29 6z" fill="currentColor" fill-opacity=".15"/><path d="m26 20 7 11m11-13 7 10M4 18l26-1m-16 14 26-1"/>',
];
export function prepareInterface(presets, select) {
  for (const node of document.querySelectorAll("i[data-icon]"))
    node.innerHTML = icon(node.dataset.icon);
  presets.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "case";
    b.type = "button";
    b.title = p.detail;
    b.dataset.preset = p.id;
    b.innerHTML =
      '<span class="case-num">TEST 0' +
      (i + 1) +
      ' <span class="case-check">●</span></span><svg class="case-graphic" viewBox="0 0 74 44" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">' +
      articleArt[i] +
      "</svg><strong>" +
      p.name +
      '</strong><span class="condition">' +
      p.condition +
      "</span>";
    b.addEventListener("click", () => select(i));
    $("cases").append(b);
  });
}
function plotArea(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    scale = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(w * scale) ||
    canvas.height !== Math.round(h * scale)
  ) {
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = "9px Plex,monospace";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#94a1a6";
  return { ctx, left: 29, top: 12, right: w - 13, bottom: h - 21 };
}
function stroke(ctx, points, color, width = 1.5) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function axes(p, xmax, ymax, xunit = "", yunit = "") {
  const { ctx, left, top, right, bottom } = p;
  for (let i = 0; i <= 4; i++) {
    const x = left + ((right - left) * i) / 4,
      y = bottom - ((bottom - top) * i) / 4;
    stroke(
      ctx,
      [
        [x, top],
        [x, bottom],
      ],
      "#293237",
      1,
    );
    stroke(
      ctx,
      [
        [left, y],
        [right, y],
      ],
      "#293237",
      1,
    );
    ctx.fillStyle = "#a2adb1";
    ctx.textAlign = "center";
    ctx.fillText(Math.round((xmax * i) / 4) + xunit, x, bottom + 14);
    ctx.textAlign = "right";
    ctx.fillText(
      ((ymax * i) / 4).toFixed(ymax < 5 ? 1 : 0) + yunit,
      left - 4,
      y + 3,
    );
  }
}
export function diagnostics() {
  const polar = $("polar"),
    trace = $("trace"),
    history = [];
  let current,
    inspectBeta = null,
    inspectHistory = null,
    last = -Infinity;
  function draw() {
    if (!current) return;
    const { config, jump } = current,
      m = config.mach,
      g = config.gamma;
    const p = plotArea(polar);
    axes(p, 90, 48, "°", "°");
    const xp = (b) => p.left + ((p.right - p.left) * b) / 90,
      yp = (t) => p.bottom - ((p.bottom - p.top) * t) / 48;
    let read = "Subsonic inflow";
    if (m > 1) {
      const mu = Math.asin(1 / m) / DEG,
        seq = [];
      for (let i = 0; i <= 110; i++) {
        const b = mu + ((90 - mu) * i) / 110;
        seq.push([xp(b), yp(deflection(m, b * DEG, g) / DEG)]);
      }
      stroke(p.ctx, seq, "#eda971", 1.75);
      const b =
        inspectBeta === null
          ? jump?.beta / DEG || mu
          : Math.max(mu, inspectBeta);
      const theta = deflection(m, b * DEG, g) / DEG;
      stroke(
        p.ctx,
        [
          [xp(b), p.top],
          [xp(b), p.bottom],
        ],
        "#627577",
      );
      p.ctx.fillStyle = "#ffc99a";
      p.ctx.beginPath();
      p.ctx.arc(xp(b), yp(theta), 3.3, 0, 2 * Math.PI);
      p.ctx.fill();
      read = "β " + b.toFixed(2) + "°   ·   θ " + theta.toFixed(2) + "°";
    }
    $("polar-read").textContent = read;
    const h = plotArea(trace);
    const max = Math.max(
      4,
      ...history.flatMap((v) => (v.jump ? [v.jump.pressure, v.jump.post] : [])),
    );
    const ymax = Math.ceil(max / 4) * 4;
    axes(
      h,
      Math.max(1, (history.at(-1)?.time ?? 0) - (history[0]?.time ?? 0)),
      ymax,
      "s",
    );
    const x = (i) =>
        h.left + (i * (h.right - h.left)) / Math.max(1, history.length - 1),
      y = (v) => h.bottom - (v * (h.bottom - h.top)) / ymax;
    for (const [key, color] of [
      ["pressure", "#ffac70"],
      ["totalTemperature", "#9de1bc"],
      ["post", "#84b9e8"],
    ]) {
      let points = [];
      for (let i = 0; i < history.length; i++) {
        const jump = history[i].jump;
        if (jump) points.push([x(i), y(jump[key])]);
        else {
          if (points.length) stroke(h.ctx, points, color);
          points = [];
        }
      }
      if (points.length) stroke(h.ctx, points, color);
    }
    const idx =
      inspectHistory === null
        ? history.length - 1
        : Math.round(inspectHistory * Math.max(0, history.length - 1));
    if (idx >= 0 && inspectHistory !== null)
      stroke(
        h.ctx,
        [
          [x(idx), h.top],
          [x(idx), h.bottom],
        ],
        "#798589",
      );
    const j = history[idx]?.jump;
    $("trace-read").textContent = j
      ? "p₂/p₁ " +
        j.pressure.toFixed(2) +
        "   ·   T₀₂/T₀₁ " +
        j.totalTemperature.toFixed(2) +
        "   ·   M₂ " +
        j.post.toFixed(2)
      : "No shock jump at this condition";
  }
  for (const [canvas, type] of [
    [polar, "polar"],
    [trace, "trace"],
  ]) {
    const set = (v) => {
      if (type === "polar") inspectBeta = v === null ? null : v * 90;
      else inspectHistory = v;
      draw();
    };
    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      set(
        Math.max(
          0,
          Math.min(1, (e.clientX - rect.left - 29) / (rect.width - 42)),
        ),
      );
    });
    canvas.addEventListener("pointerleave", () => set(null));
    canvas.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "Escape"].includes(e.key)) return;
      e.preventDefault();
      if (e.key === "Escape") return set(null);
      const prev =
        type === "polar" ? (inspectBeta ?? 45) / 90 : (inspectHistory ?? 1);
      set(
        Math.max(0, Math.min(1, prev + (e.key === "ArrowLeft" ? -0.02 : 0.02))),
      );
    });
    new ResizeObserver(draw).observe(canvas);
  }
  return {
    update(config, jump, time) {
      current = { config: { ...config }, jump };
      if (time > last + 0.24) {
        history.push({ time, jump });
        if (history.length > 160) history.shift();
        last = time;
      }
      draw();
    },
    reset() {
      history.length = 0;
      last = -Infinity;
      inspectHistory = null;
      inspectBeta = null;
    },
  };
}
