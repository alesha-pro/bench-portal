import { Pulse, baseline } from "./physics.js";
import { Viewport } from "./viewport.js";
import { Diagnostics } from "./diagnostics.js";
import { ReactorSound } from "./sound.js";

const $ = (selector) => document.querySelector(selector);
const icons = {
  external: '<path d="M5 13 13 5M6 5h7v7"/>',
  mute: '<path d="M3 8h3l4-4v12l-4-4H3zM13 8l4 4m0-4-4 4"/>',
  sound: '<path d="M3 8h3l4-4v12l-4-4H3zM13 7q3 3 0 6m2-9q6 6 0 12"/>',
  pause: '<path d="M7 5v10m6-10v10" stroke-width="2.2"/>',
  play: '<path d="m7 4 9 6-9 6z"/>',
  pulse: '<path d="M1.5 11h4l2.8-7 3.1 12 2.9-7 2 2h2.2"/>',
  section: '<path d="m10 2 7 4v8l-7 4-7-4V6zm0 0v16M3 6l7 4 7-4"/>',
  down: '<path d="m4 7 6 6 6-6"/>',
  up: '<path d="m4 13 6-6 6 6"/>',
  expand: '<path d="M2.8 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5"/>',
  orbit:
    '<ellipse cx="10" cy="10" rx="9" ry="4" transform="rotate(-31 10 10)"/><circle cx="10" cy="10" r="2.5"/>',
  camera:
    '<path d="M2.5 6.5h3l1.5-2h6l1.5 2h3v9h-15z"/><circle cx="10" cy="11" r="2.7"/>',
  sliders:
    '<path d="M3 5h3m5 0h6M3 10h8m5 0h1M3 15h2m5 0h7"/><circle cx="8.5" cy="5" r="2"/><circle cx="13.5" cy="10" r="2"/><circle cx="7.5" cy="15" r="2"/>',
  reset: '<path d="M4 6a6.5 6.5 0 1 1-.5 7M3.2 2.8v4.6h4.6"/>',
  contour:
    '<path d="M5 15.5V4.7c.1-1.3 1.6-1.8 3-1.5 5.7.4 8.5 4.7 8.2 8-.3 3.7-3.5 5.7-8.9 5.5-1.1 0-2.3-.2-2.3-1.2z"/>',
  bolt: '<path d="m11.5 1.8-7.6 9.1h5.2l-.8 7.2 7.8-10.3h-5.3z"/>',
  cross:
    '<circle cx="10" cy="10" r="6.7"/><path d="M10 1v4m0 10v4M1 10h4m10 0h4"/>',
  close: '<path d="m5 5 10 10m0-10L5 15"/>',
};
function icon(el, name) {
  el.dataset.icon = name;
  el.innerHTML =
    '<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20">' +
    icons[name] +
    "</svg>";
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => icon(el, el.dataset.icon));
const p = new Pulse(),
  audio = new ReactorSound();
const charts = new Diagnostics(p);
let paused = false,
  shot = 1,
  viewport;
const views = [...document.querySelectorAll("[data-view]")];
for (const tab of document.querySelectorAll("[data-panel]")) {
  tab.addEventListener("click", () => {
    $(".layout").dataset.mobilePanel = tab.dataset.panel;
    for (const item of document.querySelectorAll("[data-panel]"))
      item.setAttribute("aria-pressed", String(item === tab));
    charts.update(p, false);
  });
}
function selectView(name) {
  for (const b of views)
    b.setAttribute("aria-pressed", String(b.dataset.view === name));
}
try {
  viewport = new Viewport($("#reactor"), () => selectView(""));
} catch (e) {
  $("#gl-error").hidden = false;
  console.error(e);
}
for (const b of views)
  b.addEventListener("click", () => {
    viewport?.preset(b.dataset.view);
    selectView(b.dataset.view);
  });

const specs = [
  ["field", "Toroidal field", 2, 7, 0.1, "T", 1],
  ["current", "Plasma current", 7, 18, 0.1, "MA", 1],
  ["heating", "Auxiliary heating", 0, 85, 1, "MW", 0],
  ["density", "Fuel density", 0.35, 1.5, 0.01, "10²⁰ m⁻³", 2],
];
function fill(input) {
  input.style.setProperty(
    "--fill",
    (100 * (input.value - input.min)) / (input.max - input.min) + "%",
  );
}
for (const [key, label, min, max, step, unit, digits] of specs) {
  const el = document.createElement("div");
  el.className = "knob";
  el.innerHTML =
    '<div class="knob-title"><label for="' +
    key +
    '">' +
    label +
    '</label><output for="' +
    key +
    '" id="' +
    key +
    '-out"></output></div><input id="' +
    key +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '"><div class="range-ends" aria-hidden="true"><span>' +
    min +
    "</span><span>" +
    max +
    "</span></div>";
  $("#knobs").append(el);
  const input = $("#" + key);
  input.value = baseline[key];
  function sync() {
    p.inputs[key] = Number(input.value);
    $("#" + key + "-out").innerHTML =
      p.inputs[key].toFixed(digits) + " <small>" + unit + "</small>";
    input.setAttribute(
      "aria-valuetext",
      p.inputs[key].toFixed(digits) + " " + unit,
    );
    fill(input);
  }
  input.addEventListener("input", sync);
  sync();
}
$("#shape").addEventListener(
  "change",
  (e) => (p.inputs.shaped = e.target.checked),
);
$("#angle").addEventListener("input", (e) => {
  if (viewport) viewport.angle = Number(e.target.value);
  $("#angle-value").textContent = e.target.value + "°";
  fill(e.target);
});
fill($("#angle"));
for (const key of ["field", "labels"]) {
  // The visibility switches live in the viewport, independently of the toroidal field input.
  const input = $('#slice-menu input[data-layer="' + key + '"]');
  input.addEventListener("change", () => {
    if (viewport) viewport[key] = input.checked;
  });
}
const slice = $("#slice-menu");
function showSlice(show) {
  slice.hidden = !show;
  $("#slice").setAttribute("aria-expanded", String(show));
}
$("#slice").addEventListener("click", () => showSlice(slice.hidden));
document.addEventListener("pointerdown", (e) => {
  if (
    !slice.hidden &&
    !slice.contains(e.target) &&
    !$("#slice").contains(e.target)
  )
    showSlice(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !slice.hidden) {
    showSlice(false);
    $("#slice").focus();
  }
});
$("#full").addEventListener("click", async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else if ($("#stage").requestFullscreen)
    await $("#stage")
      .requestFullscreen()
      .catch(() => {});
});
document.addEventListener("fullscreenchange", () =>
  $("#full").setAttribute(
    "aria-label",
    document.fullscreenElement ? "Exit fullscreen" : "Expand viewport",
  ),
);
if (!document.fullscreenEnabled) $("#full").hidden = true;

$("#sound").addEventListener("click", async () => {
  let on = false;
  try {
    on = await audio.toggle();
  } catch {
    $("#sound").disabled = true;
  }
  $("#sound").setAttribute("aria-pressed", String(on));
  $("#sound span").textContent = on ? "Audio on" : "Audio off";
  $("#sound").setAttribute("aria-label", on ? "Mute audio" : "Enable audio");
  icon($("#sound i"), on ? "sound" : "mute");
});
function setPause(value) {
  paused = value;
  icon($("#pause i"), paused ? "play" : "pause");
  $("#pause").title = paused ? "Resume pulse" : "Pause pulse";
  $("#pause").setAttribute("aria-label", $("#pause").title);
}
$("#pause").addEventListener("click", () => {
  setPause(!paused);
  refresh(false);
});
function reset() {
  p.reset();
  charts.reset(p);
  shot++;
  $("#shot-id").textContent = String(shot).padStart(3, "0");
  setPause(false);
  for (const [key] of specs) {
    const el = $("#" + key);
    el.value = p.inputs[key];
    el.dispatchEvent(new Event("input"));
  }
  $("#shape").checked = p.inputs.shaped;
  refresh(false);
}
$("#reset").addEventListener("click", reset);
$("#quench").addEventListener("click", () => {
  if (p.phase === "shutdown") reset();
  else if (p.phase === "running") {
    p.trigger();
    setPause(false);
    refresh(false);
  }
});
$("#tele-fold").addEventListener("click", () => {
  const body = $("#tele-body");
  body.hidden = !body.hidden;
  $("#tele-fold").setAttribute("aria-expanded", String(!body.hidden));
  $("#tele-fold").setAttribute(
    "aria-label",
    body.hidden ? "Expand diagnostics" : "Collapse diagnostics",
  );
  icon($("#tele-fold i"), body.hidden ? "down" : "up");
});
$("#guide-open").addEventListener("click", () => $("#guide").showModal());
$("#guide-close").addEventListener("click", () => $("#guide").close());
$("#guide").addEventListener("click", (e) => {
  if (e.target === $("#guide")) {
    const b = $("#guide").getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      $("#guide").close();
  }
});

let lastPhase;
function refresh(sample) {
  const tenths = Math.round(p.age * 10);
  const secs = (tenths % 600) / 10;
  $("#clock").textContent =
    String(Math.floor(tenths / 600)).padStart(2, "0") +
    ":" +
    secs.toFixed(1).padStart(4, "0");
  const regime = $("#regime");
  if (regime.textContent !== p.regime) {
    regime.textContent = p.regime;
    $("#view-regime").textContent = p.regime;
  }
  regime.dataset.mode =
    p.phase !== "running" || p.regime === "ELM"
      ? "alarm"
      : p.high
        ? "high"
        : "low";
  const phase = p.phase,
    stopped = phase === "shutdown";
  if (phase !== lastPhase) {
    const event = $("#event");
    event.hidden = phase === "running";
    const messages = {
      thermal: "The thermal quench is releasing stored plasma energy.",
      current: "The plasma current is decaying and a runaway beam has formed.",
      shutdown: "Safe shutdown. Reset the pulse to resume.",
    };
    event.textContent = event.hidden ? "" : p.reason + ". " + messages[phase];
    $("#quench").disabled = phase === "thermal" || phase === "current";
    $("#quench").classList.toggle("ready", stopped);
    $("#quench span").textContent = stopped
      ? "Reset pulse"
      : phase === "running"
        ? "Trigger disruption"
        : phase === "thermal"
          ? "Thermal quench"
          : "Current quench";
    icon($("#quench i"), stopped ? "reset" : "bolt");
    for (const input of document.querySelectorAll("#knobs input,#shape"))
      input.disabled = phase !== "running";
    $("#pause").disabled = stopped;
    lastPhase = phase;
  }
  if (phase !== "running")
    $("#current-out").innerHTML = p.current.toFixed(1) + " <small>MA</small>";
  $("#status").textContent = stopped
    ? "Safe shutdown"
    : paused
      ? "Simulation paused"
      : p.gain >= 10
        ? "Burning plasma · Q ≥ 10"
        : "Simulation running";
  charts.update(p, sample);
  audio.update(p, paused);
}
let prev = 0,
  hudTime = 0,
  sampleTime = 0;
refresh(false);
function frame(now) {
  const dt = prev ? Math.min(0.1, (now - prev) / 1000) : 0.016;
  prev = now;
  if (!paused) p.advance(dt);
  viewport?.draw(p, dt);
  hudTime += dt;
  if (!paused && p.phase !== "shutdown") sampleTime += dt;
  if (hudTime >= 0.12) {
    const sample = sampleTime >= 0.4;
    refresh(sample);
    hudTime = 0;
    if (sample) sampleTime = 0;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
