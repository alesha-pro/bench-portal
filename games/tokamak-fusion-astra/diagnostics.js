const colors = ["#4e8b63", "#9a79ac", "#b6874b", "#648e9e"];
export const metrics = [
  ["Fusion power", "fusion", "MW", 1],
  ["Fusion gain", "gain", "Q", 2],
  ["Core temp.", "core", "keV", 1],
  ["Safety factor", "q95", "q95", 2],
];
const auxiliary = [
  ["Divertor load", "load", "MW/m²", 1],
  ["Triple product", "triple", "10²¹ keV·s/m³", 2],
  ["Normalized beta", "betaN", "βN", 2],
  ["Greenwald fraction", "greenwald", "fGW", 2],
];

function plotCanvas(canvas) {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return null;
  if (
    canvas.width !== Math.round(w * ratio) ||
    canvas.height !== Math.round(h * ratio)
  ) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const c = canvas.getContext("2d");
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}

export class Diagnostics {
  constructor(p) {
    this.curves = metrics.map(([label, key, unit], i) => {
      const d = document.createElement("div");
      d.className = "metric";
      d.style.setProperty("--accent", colors[i]);
      d.innerHTML =
        '<div class="metric-name">' +
        label +
        '</div><div class="metric-value"><span id="m-' +
        key +
        '"></span><small>' +
        unit +
        '</small></div><canvas class="spark" aria-hidden="true"></canvas>';
      document.querySelector("#metrics").append(d);
      return d.querySelector("canvas");
    });
    for (const [label, key, unit] of auxiliary) {
      const d = document.createElement("div");
      d.innerHTML =
        "<span>" +
        label +
        '</span><strong><b id="m-' +
        key +
        '"></b> <small>' +
        unit +
        "</small></strong>";
      document.querySelector("#secondary").append(d);
    }
    this.reset(p);
  }
  reset(p) {
    this.history = p.warmup.map((x) => [...x]);
  }
  update(p, sample) {
    if (sample) {
      this.history.push(metrics.map(([, key]) => p[key]));
      if (this.history.length > 90) this.history.shift();
    }
    for (const [, key, , digits] of [...metrics, ...auxiliary]) {
      const n = document.getElementById("m-" + key);
      n.textContent =
        p.phase !== "running" && ["q95", "greenwald", "gain"].includes(key)
          ? "n/a"
          : p[key].toFixed(digits);
    }
    this.curves.forEach((canvas, i) => {
      const plot = plotCanvas(canvas);
      if (!plot) return;
      const { c, w, h } = plot;
      const series = this.history.map((row) => row[i]);
      const max = Math.max(...series),
        min = Math.min(...series);
      const range = Math.max(0.1, max * 0.12, max - min);
      const y = (v) => h * 0.8 - ((v - min) / range) * h * 0.62;
      c.strokeStyle = "#dfe5db";
      c.setLineDash([2, 3]);
      c.beginPath();
      c.moveTo(0, h * 0.81);
      c.lineTo(w, h * 0.81);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      series.forEach((v, j) => {
        const x = (j * w) / (series.length - 1);
        if (j) c.lineTo(x, y(v));
        else c.moveTo(x, y(v));
      });
      c.strokeStyle = colors[i];
      c.lineWidth = 1.3;
      c.stroke();
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.closePath();
      const fill = c.createLinearGradient(0, 0, 0, h);
      fill.addColorStop(0, colors[i] + "36");
      fill.addColorStop(1, colors[i] + "04");
      c.fillStyle = fill;
      c.fill();
    });
    this.cross(p);
  }

  cross(p) {
    const plot = plotCanvas(document.querySelector("#contours"));
    if (!plot) return;
    const { c, w, h } = plot;
    const unit = Math.min(w * 0.245, h * 0.217),
      cx = w * 0.54,
      cy = h * 0.46;
    const kink =
      p.phase === "running"
        ? 0
        : Math.min(1, p.quenchAge * 3) * Math.exp(-p.quenchAge * 0.69);
    const shiftX = kink * 0.34 * Math.sin(p.age * 7);
    const shiftY = kink * 0.37 * Math.cos(p.age * 7);
    function pt(t, s) {
      const bottom = Math.max(0, -Math.sin(t)) ** 10;
      const x =
        s * Math.cos(t + (p.inputs.shaped ? 0.35 : 0.12) * Math.sin(t)) +
        shiftX +
        0.12 * bottom * s ** 3;
      let y = s * p.kappa * 0.99 * Math.sin(t) + shiftY;
      y -= 0.24 * bottom * s ** 5 * Math.exp(-Math.abs(Math.cos(t)) * 7);
      return [cx + x * unit, cy - y * unit];
    }
    c.strokeStyle = "#dce4d9";
    c.lineWidth = 0.65;
    c.beginPath();
    const step = Math.round(unit * 0.68);
    for (let x = cx % step; x < w; x += step) {
      c.moveTo(x, 2);
      c.lineTo(x, h - 3);
    }
    for (let y = cy % step; y < h; y += step) {
      c.moveTo(2, y);
      c.lineTo(w - 3, y);
    }
    c.stroke();
    c.font = '8px "IBM Plex Mono",monospace';
    c.fillStyle = "#849489";
    c.fillText("Z", 3, 10);
    c.fillText("R", w - 9, h - 3);
    function contour(s) {
      c.beginPath();
      for (let j = 0; j <= 100; j++) {
        const [x, y] = pt((Math.PI * 2 * j) / 100, s);
        if (!j) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
    }
    if (p.phase === "shutdown") {
      c.fillText("No confined plasma", Math.max(4, cx - 42), cy);
      return;
    }
    c.globalAlpha = p.phase === "running" ? 1 : Math.exp(-p.quenchAge * 2.2);
    contour(1);
    c.fillStyle = "#e4eee38a";
    c.fill();
    const density = Math.min(
      11,
      Math.max(5, Math.round(7 + (p.q95 - 3) * 1.8)),
    );
    for (let i = 1; i <= density; i++) {
      const fraction = i / (density + 1);
      const s = p.high ? 1 - (1 - fraction) ** 1.3 : fraction;
      contour(s);
      c.lineWidth = p.high && s > 0.75 ? 1.35 : 0.85;
      c.strokeStyle = p.elm > 0.2 ? "#a382a7" : "#709984";
      c.stroke();
    }
    contour(1);
    c.setLineDash([3, 2]);
    c.strokeStyle = "#aa7ba8";
    c.lineWidth = 1.3;
    c.stroke();
    c.setLineDash([]);
    const [px, py] = pt(-Math.PI * 0.5, 1);
    for (const sign of [-1, 1]) {
      const endX = px + sign * unit * 0.65,
        endY = py + unit * 0.35;
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(px + sign * unit * 0.21, py + unit * 0.23, endX, endY);
      c.strokeStyle = "#a77fa8";
      c.lineWidth = 1;
      c.stroke();
      c.beginPath();
      c.arc(endX, endY, 2.2 + Math.min(p.load * 0.04, 1), 0, 2 * Math.PI);
      c.fillStyle = "#cc8059";
      c.fill();
    }
    c.fillStyle = "#785c83";
    c.fillText("X", px + 4, py + 2);
    c.strokeStyle = "#41694f";
    c.beginPath();
    c.moveTo(cx - 3, cy);
    c.lineTo(cx + 3, cy);
    c.moveTo(cx, cy - 3);
    c.lineTo(cx, cy + 3);
    c.stroke();
    c.globalAlpha = 1;
    if (p.phase === "current") {
      const [bx, by] = pt(0, 0);
      c.beginPath();
      c.arc(bx, by, 2 + (3 * p.current) / p.initialCurrent, 0, 2 * Math.PI);
      c.fillStyle = "#d3863a";
      c.fill();
    }
  }
}
