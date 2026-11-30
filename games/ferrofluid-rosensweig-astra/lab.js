import {
  createState,
  advance,
  presets,
  critical,
  choosePreset,
  mmPerUnit,
} from "./physics.js";
import { createApparatus } from "./apparatus.js";
import {
  icon,
  paths,
  presetArt,
  plotDispersion,
  plotTrace,
  createAudio,
} from "./instruments.js";

const $ = (id) => document.getElementById(id);
for (const el of document.querySelectorAll("[data-icon]"))
  icon(el, paths[el.dataset.icon]);
const state = createState(),
  sound = createAudio();
const options = {
  probe: false,
  cutaway: false,
  lines: false,
  sweep: false,
  x: 0,
  z: 0,
};
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let paused = motionPreference.matches,
  selected = 0,
  lastTime,
  lastHud = -Infinity,
  lastSample = -Infinity;
const samples = [];
const format = {
  field: (v) => v.toFixed(1) + " mT",
  frequency: (v) => v + " Hz",
  tension: (v) => v + " mN/m",
  viscosity: (v) => v + " mPa·s",
  offset: (v) => v.toFixed(1) + " mm",
};
function syncRange(id, value) {
  const input = $(id);
  input.value = value;
  input.style.setProperty(
    "--pct",
    (100 * (Number(input.value) - Number(input.min))) /
      (Number(input.max) - Number(input.min)) +
      "%",
  );
  $(id + "-value").textContent = format[id](Number(input.value));
}
function syncProbe() {
  $("probe").checked = options.probe;
  $("sweep").checked = options.sweep;
  $("probe-controls").hidden = !options.probe;
  $("hint").lastChild.textContent = options.probe
    ? "Drag probe on liquid"
    : "Drag to orbit";
  syncRange("offset", options.x * mmPerUnit);
}
function setProbe(x, z) {
  options.x = x;
  options.z = z;
  options.sweep = false;
  syncProbe();
}
function syncPause() {
  const button = $("pause");
  button.setAttribute("aria-pressed", String(paused));
  button.querySelector("span").textContent = paused ? "Resume" : "Pause";
  icon(button.querySelector("i"), paths[paused ? "play" : "pause"]);
  $("live").lastChild.textContent = paused ? "Paused" : "Live view";
  $("live").classList.toggle("paused", paused);
  sound.update(state, paused);
}
function setView(top) {
  $("view").setAttribute("aria-pressed", String(top));
  $("view").querySelector("span").textContent = top
    ? "Top view"
    : "Perspective";
}

let apparatus;
try {
  apparatus = createApparatus($("scene"), setProbe, setView);
} catch (error) {
  $("render-error").hidden = false;
  $("render-error").textContent =
    "A WebGL 2 context is required to display the apparatus.";
  console.error(error);
}
$("view").addEventListener("click", () => apparatus?.toggleView());
$("home-view").addEventListener("click", () => apparatus?.reset());
$("pause").addEventListener("click", () => {
  paused = !paused;
  syncPause();
});
$("audio").addEventListener("click", async () => {
  const button = $("audio");
  button.disabled = true;
  try {
    const enabled = await sound.toggle();
    button.setAttribute("aria-pressed", String(enabled));
    icon(button.querySelector("i"), enabled ? paths.volume : paths.muted);
    button.querySelector("span").textContent = enabled
      ? "Sound on"
      : "Sound off";
    sound.update(state, paused);
  } finally {
    button.disabled = false;
  }
});
icon($("audio").querySelector("i"), paths.muted);
$("panel-toggle").addEventListener("click", () => {
  const hidden = !$("control-body").hidden;
  $("control-body").hidden = hidden;
  $("panel-toggle").setAttribute("aria-expanded", String(!hidden));
});
function paintPresets() {
  Array.from($("presets").children).forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === selected));
    presetArt(button.querySelector("canvas"), i, i === selected);
  });
  $("preset-count").textContent =
    String(selected + 1).padStart(2, "0") + " / 04";
}
function selectPreset(index) {
  selected = index;
  const preset = presets[index];
  choosePreset(state, preset);
  options.probe = preset.id === "swipe";
  options.sweep = options.probe && !motionPreference.matches;
  options.x = 0;
  options.z = 0;
  syncRange("field", state.command);
  syncRange("frequency", state.frequency);
  syncProbe();
  paintPresets();
  lastHud = -Infinity;
}
for (const [i, preset] of presets.entries()) {
  const button = document.createElement("button"),
    canvas = document.createElement("canvas");
  button.type = "button";
  button.className = "preset";
  button.title = preset.name;
  button.setAttribute("aria-label", preset.name);
  const code = document.createElement("span");
  code.className = "preset-code";
  code.textContent = String(i + 1).padStart(2, "0");
  const label = document.createElement("strong");
  label.textContent = preset.title;
  canvas.setAttribute("aria-hidden", "true");
  button.append(code, canvas, label);
  button.addEventListener("click", () => selectPreset(i));
  $("presets").append(button);
}
new ResizeObserver(paintPresets).observe($("presets"));
for (const id of ["field", "frequency", "tension", "viscosity", "offset"]) {
  $(id).addEventListener("input", () => {
    const value = Number($(id).value);
    if (id === "offset")
      setProbe(value / mmPerUnit, clampProbeZ(value, options.z));
    else {
      state[id === "field" ? "command" : id] = value;
      syncRange(id, value);
    }
    lastHud = -Infinity;
  });
}
function clampProbeZ(xMm, z) {
  const limit = Math.sqrt(Math.max(0, 1.53 ** 2 - (xMm / mmPerUnit) ** 2));
  return Math.max(-limit, Math.min(limit, z));
}
for (const id of ["lines", "cutaway", "probe", "sweep"]) {
  $(id).addEventListener("change", () => {
    options[id] = $(id).checked;
    if (id === "probe" && !options.probe) options.sweep = false;
    syncProbe();
    lastHud = -Infinity;
  });
}
function updateHud() {
  const bc = critical(state.tension).field,
    ratio = state.induction / bc;
  $("threshold").textContent = bc.toFixed(2) + " mT";
  $("ratio").textContent = ratio.toFixed(2);
  $("induction").textContent = state.induction.toFixed(1);
  $("height").textContent = state.peak.toFixed(1);
  const regime =
    ratio > 1 ? "Supercritical" : state.active ? "Hysteretic" : "Subcritical";
  $("regime").textContent = regime;
  document.querySelector(".regime").classList.toggle("stable", ratio <= 1);
  if (options.probe && options.sweep)
    syncRange("offset", options.x * mmPerUnit);
  if (document.querySelector(".diagnostics").open) {
    plotDispersion($("dispersion"), state);
    plotTrace($("trace"), state, samples);
  }
  sound.update(state, paused);
}
function frame(timestamp) {
  const dt =
    lastTime === undefined ? 0 : Math.min(0.08, (timestamp - lastTime) / 1000);
  lastTime = timestamp;
  if (!paused) {
    advance(state, dt);
    if (options.probe && options.sweep) {
      options.x = 1.21 * Math.sin(state.time * 0.81);
      options.z = 0.69 * Math.sin(state.time * 1.13 + 0.43);
    }
  }
  if (state.time - lastSample >= 0.065) {
    samples.push([state.time, state.peak]);
    lastSample = state.time;
    while (samples.length && samples[0][0] < state.time - 12.12)
      samples.shift();
  }
  apparatus?.draw(state, options);
  if (timestamp - lastHud >= 90) {
    lastHud = timestamp;
    updateHud();
  }
  requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange", () => {
  lastTime = undefined;
  sound.update(state, paused || document.hidden);
});
selectPreset(0);
syncRange("tension", state.tension);
syncRange("viscosity", state.viscosity);
advance(state, 0);
syncPause();
requestAnimationFrame(frame);
