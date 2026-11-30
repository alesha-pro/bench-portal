import { generateEvent, trace, channels, END_TIME } from "./physics.js";
import { createView } from "./view.js";
import {
  drawSymbol,
  drawScope,
  drawHistogram,
  histogramRanges,
  makeAudio,
} from "./instruments.js";

const byId = (id) => document.getElementById(id);
const audio = makeAudio();
let view = null;
try {
  view = createView(byId("world"));
} catch (error) {
  if (!/WebGL.*context/i.test(error.message)) throw error;
  byId("fallback").hidden = false;
  byId("coil-label").hidden = true;
  byId("calo-label").hidden = true;
}
const stats = Object.fromEntries(
  Object.keys(channels).map((k) => [
    k,
    { bins: new Array(32).fill(0), count: 0 },
  ]),
);
const notes = {
  higgs: "H → ZZ* → 4ℓ  ·  125 GeV",
  top: "tt̄ → W⁺b W⁻b̄  ·  b jets + ν",
  dijet: "pp → 2 jets  ·  hard QCD scattering",
  lead: "Pb + Pb → quark-gluon fireball",
};
let channel = "higgs",
  event,
  traces = [],
  field = 2,
  time = 22,
  speed = 0.2,
  playing = false,
  evNo = 0,
  lastFrame = performance.now();
let chartsVisible = true,
  scopeDirty = true,
  lastReadout = -Infinity;
const presetButtons = [];
for (const [key, info] of Object.entries(channels)) {
  const button = document.createElement("button");
  button.className = "preset";
  button.dataset.channel = key;
  button.setAttribute("aria-pressed", "false");
  button.title = notes[key];
  const canvas = document.createElement("canvas");
  canvas.width = 110;
  canvas.height = 62;
  canvas.setAttribute("aria-hidden", "true");
  button.append(canvas, document.createTextNode(info.title));
  byId("presets").append(button);
  presetButtons.push(button);
  button.addEventListener("click", () => {
    if (channel !== key) {
      channel = key;
      newEvent(true);
    }
  });
}
function fill(input) {
  input.style.setProperty(
    "--fill",
    ((Number(input.value) - Number(input.min)) /
      (Number(input.max) - Number(input.min))) *
      100 +
      "%",
  );
}
function setPlaying(active) {
  playing = active;
  lastFrame = performance.now();
  byId("play").setAttribute(
    "aria-label",
    active ? "Pause event" : "Play event",
  );
  byId("play")
    .querySelector("use")
    .setAttribute("href", active ? "#icon-pause" : "#icon-play");
}
function readTime() {
  const slider = byId("time");
  slider.value = time.toFixed(1);
  fill(slider);
  byId("time-out").textContent = time.toFixed(1) + " ns";
  slider.setAttribute("aria-valuetext", time.toFixed(1) + " nanoseconds");
  if (chartsVisible) {
    let deposited = 0,
      total = 0;
    for (const tr of traces)
      for (const hit of tr.deposits) {
        total += hit.energy;
        if (hit.time <= time) deposited += hit.energy;
      }
    byId("energy").textContent = deposited.toFixed(1) + " GeV";
    document.querySelector(".energy-meter i").style.width =
      (total ? (100 * deposited) / total : 0) + "%";
  }
}
function setTime(t, immediate) {
  time = Math.max(0, Math.min(t, END_TIME));
  view?.setTime(time);
  scopeDirty = true;
  if (immediate) readTime();
}
function recompute() {
  traces = event.visible.map((p) => trace(p, field));
  view?.setEvent(traces, event.met);
  view?.setTime(time);
  scopeDirty = true;
  readTime();
}
function amount(node, value, unit) {
  const em = document.createElement("em");
  em.textContent = unit;
  node.replaceChildren(document.createTextNode(value + " "), em);
}
function histogram() {
  if (chartsVisible)
    drawHistogram(byId("histogram"), channel, stats[channel].bins);
}
function newEvent(animate) {
  evNo++;
  event = generateEvent(channel, 0x1059 + evNo * 367);
  const value = event.recoMass ?? event.multiplicity;
  const history = stats[channel],
    [lo, hi] = histogramRanges[channel];
  const bin = Math.floor(((value - lo) / (hi - lo)) * history.bins.length);
  if (bin >= 0 && bin < history.bins.length) history.bins[bin]++;
  history.count++;
  byId("samples").textContent =
    history.count + (history.count === 1 ? " event" : " events");
  byId("event-id").textContent = "EVT " + String(evNo).padStart(4, "0");
  byId("reaction").textContent = notes[channel];
  if (channel === "higgs") {
    const electrons = event.visible.filter((p) => p.kind === "electron").length;
    const finalState =
      electrons === 2 ? "2μ 2e" : electrons === 4 ? "4e" : "4μ";
    byId("reaction").textContent = notes.higgs.replace("4ℓ", finalState);
  }
  byId("beam-setting").textContent =
    channel === "lead" ? "Pb + Pb · 5.36 TeV / NN" : "p + p · 13.6 TeV";
  byId("mass-symbol").textContent = channels[channel].metric;
  byId("histogram").setAttribute(
    "aria-label",
    channels[channel].label +
      " distribution across " +
      history.count +
      " simulated events",
  );
  byId("mass-title").textContent =
    channel === "lead" ? "Multiplicity" : "Mass accumulator";
  amount(
    byId("mass"),
    event.recoMass === null ? String(value) : value.toFixed(1),
    event.recoMass === null ? "tracks" : "GeV",
  );
  byId("track-count").textContent = String(event.multiplicity);
  amount(byId("met"), event.met.pt.toFixed(1), "GeV");
  for (const b of presetButtons) {
    const selected = b.dataset.channel === channel;
    b.setAttribute("aria-pressed", String(selected));
    drawSymbol(b.firstElementChild, b.dataset.channel, selected);
  }
  time = animate ? 0 : 22;
  recompute();
  setPlaying(animate);
  histogram();
  if (animate) {
    audio.chime();
    byId("announce").textContent =
      channels[channel].title + " collision " + evNo;
  }
}
byId("fire").addEventListener("click", () => newEvent(true));
byId("play").addEventListener("click", () => {
  if (!playing && time >= END_TIME) setTime(0, true);
  setPlaying(!playing);
});
byId("time").addEventListener("input", (e) => {
  setPlaying(false);
  setTime(Number(e.target.value), true);
});
byId("field").addEventListener("input", (e) => {
  field = Number(e.target.value);
  fill(e.target);
  byId("field-out").textContent = field.toFixed(1) + " T";
  e.target.setAttribute("aria-valuetext", field.toFixed(1) + " tesla");
  recompute();
});
byId("cut").addEventListener("input", (e) => {
  const cut = Number(e.target.value);
  fill(e.target);
  byId("cut-out").textContent = cut + "%";
  view?.setCut(cut / 100);
});
byId("speed").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  speed = Number(button.dataset.speed);
  for (const b of byId("speed").children)
    b.setAttribute("aria-pressed", String(b === button));
});
byId("camera").addEventListener("change", (e) =>
  view?.setCamera(e.target.value),
);
byId("audio").addEventListener("click", async (e) => {
  const button = e.currentTarget;
  button.disabled = true;
  try {
    const on = await audio.toggle();
    button.setAttribute("aria-pressed", String(on));
    button
      .querySelector("use")
      .setAttribute("href", on ? "#icon-sound" : "#icon-mute");
    button.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  } finally {
    button.disabled = false;
  }
});
byId("collapse").addEventListener("click", () => {
  chartsVisible = !chartsVisible;
  byId("collapse").setAttribute("aria-expanded", String(chartsVisible));
  byId("collapse").firstChild.textContent = chartsVisible
    ? "Collapse "
    : "Expand ";
  byId("diagnostic-grid").hidden = !chartsVisible;
  if (chartsVisible) {
    histogram();
    readTime();
    scopeDirty = true;
  }
});
document.addEventListener("visibilitychange", () => {
  lastFrame = performance.now();
});
new ResizeObserver(() => {
  scopeDirty = true;
  histogram();
}).observe(byId("diagnostic-grid"));
for (const name of ["field", "cut"]) fill(byId(name));
newEvent(false);
function frame(now) {
  const delta = Math.max(0, Math.min(100, now - lastFrame));
  lastFrame = now;
  if (playing) {
    setTime(time + delta * 0.01 * speed, false);
    if (time >= END_TIME) {
      setPlaying(false);
      readTime();
    }
  }
  view?.render(delta);
  if (scopeDirty && (!playing || now - lastReadout > 30)) {
    if (chartsVisible) drawScope(byId("scope"), traces, time, event.met);
    if (playing) readTime();
    lastReadout = now;
    scopeDirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
