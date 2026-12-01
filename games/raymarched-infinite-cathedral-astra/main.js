import { Vector3, Spherical } from "./vendor/three-camera.js";
import { createRenderer } from "./engine.js";
import { makeOrgan } from "./organ.js";

const $ = (id) => document.getElementById(id);
const presets = [
  {
    name: "Solar Amber Nave",
    colors: [
      [1.62, 0.85, 0.28],
      [0.045, 0.68, 0.72],
      [1.2, 0.14, 0.065],
    ],
    ink: ["#e8bf74", "#947548"],
    fold: 0.5,
    dust: 0.6,
  },
  {
    name: "Obsidian Emerald Vault",
    colors: [
      [0.37, 1.15, 0.72],
      [0.09, 0.54, 0.61],
      [1.25, 0.83, 0.24],
    ],
    ink: ["#a0c3a1", "#568c79"],
    fold: 0.43,
    dust: 0.73,
  },
  {
    name: "Astral Violet Rose",
    colors: [
      [0.92, 0.55, 1.4],
      [0.32, 0.67, 1.3],
      [1.27, 0.24, 0.46],
    ],
    ink: ["#b9a5d2", "#806c9e"],
    fold: 0.64,
    dust: 0.8,
  },
  {
    name: "Hyper-Fractal Core",
    colors: [
      [1.36, 0.56, 0.29],
      [0.16, 0.92, 0.96],
      [1.2, 0.16, 0.35],
    ],
    ink: ["#d0a085", "#996858"],
    fold: 1,
    dust: 0.46,
  },
];
const roman = ["I", "II", "III", "IV"];
function seal(index, colors) {
  const [bright, dark] = colors,
    petals = [12, 8, 10, 6][index];
  const leaves = Array.from(
    { length: petals },
    (_, i) =>
      '<g transform="rotate(' +
      (i * 360) / petals +
      ' 24 24)"><path d="M24 5Q' +
      (16 - index) +
      " 13 24 22Q" +
      (32 + index) +
      ' 13 24 5Z" fill="' +
      dark +
      '"/><path d="M24 8Q19 14 24 19Q29 14 24 8Z" fill="none"/><circle cx="24" cy="4.5" r="1"/></g>',
  ).join("");
  return (
    '<svg aria-hidden="true" class="seal" viewBox="0 0 48 48" stroke="' +
    bright +
    '" stroke-width=".7"><circle cx="24" cy="24" r="22" fill="#191d18"/><circle cx="24" cy="24" r="19.8" fill="none"/>' +
    leaves +
    '<circle cx="24" cy="24" r="4" fill="' +
    dark +
    '"/><circle cx="24" cy="24" r="2" fill="' +
    bright +
    '"/></svg>'
  );
}
const themeButtons = presets.map((item, i) => {
  const btn = document.createElement("button");
  btn.className = "study";
  btn.setAttribute("aria-label", item.name);
  btn.innerHTML =
    seal(i, item.ink) +
    '<span><span class="ord">Study ' +
    roman[i] +
    "</span><strong>" +
    item.name +
    "</strong></span>";
  btn.addEventListener("click", () => choose(i, true));
  $("themes").append(btn);
  return btn;
});
const canvas = $("nave");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const state = {
  time: 0,
  travel: 0,
  speed: 0.55,
  dust: 0.6,
  fold: 0.5,
  preset: 0,
  mode: "glide",
  paused: reduced,
  quality: "auto",
  scale: 0.72,
};
const camera = { eye: new Vector3(), look: new Vector3(), focal: 1.72 };
const orbit = new Spherical(12, 1.59, Math.PI);
let altar = 3.85,
  dirty = true,
  panelOpen = false,
  sound = false,
  draw;
const playSound = makeOrgan();
function icon(button, id) {
  button.querySelector("use").setAttribute("href", "#" + id);
}
function setTransport() {
  const button = $("transport"),
    label = state.paused ? "Resume motion" : "Pause motion";
  button.setAttribute("aria-label", label);
  button.title = label;
  button.setAttribute("aria-pressed", String(state.paused));
  icon(button, state.paused ? "play" : "pause");
  $("live").textContent = state.paused ? "Still" : "Live";
  if (state.paused) $("fps").textContent = "GLSL";
  dirty = true;
}
function setMode(mode, sync = true) {
  if (mode === "orbit" && state.mode !== "orbit" && sync) {
    altar = 3.85 + 44.8 * Math.round((camera.eye.z - 3.85) / 44.8);
    const v = camera.eye.clone().sub(new Vector3(0, 2.62, altar));
    orbit.setFromVector3(v);
    orbit.radius = Math.max(2.8, Math.min(16, orbit.radius));
  }
  state.mode = mode;
  $("glide-mode").setAttribute("aria-pressed", String(mode === "glide"));
  $("orbit-mode").setAttribute("aria-pressed", String(mode === "orbit"));
  dirty = true;
}
function syncFields() {
  for (const name of ["speed", "dust", "fold"]) {
    $(name).value = state[name];
    $(name + "-value").textContent =
      name === "speed"
        ? state.speed.toFixed(2) + "×"
        : Math.round(state[name] * 100) + "%";
  }
  $("quality").value = state.quality;
}
function choose(index, frame) {
  const p = presets[index];
  state.preset = index;
  state.dust = p.dust;
  state.fold = p.fold;
  themeButtons.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === index)),
  );
  if (frame && index === 3) {
    altar = 3.85;
    orbit.set(6.7, 1.54, Math.PI + 0.27);
    setMode("orbit", false);
  }
  if (frame && index !== 3 && state.mode === "orbit") {
    setMode("glide");
  }
  dirty = true;
  syncFields();
}
function positionCamera() {
  if (state.mode === "orbit") {
    camera.look.set(0, 2.62, altar);
    camera.eye.setFromSpherical(orbit);
    camera.eye.x = 3.91 * Math.tanh(camera.eye.x / 3.91);
    camera.eye.y = Math.max(0.7, Math.min(6.9, camera.eye.y + 2.62));
    if (camera.eye.z > 0) camera.eye.z = 3.68 * Math.tanh(camera.eye.z / 3.68);
    camera.eye.z += altar;
    camera.focal = 1.65;
  } else {
    const z = -12.55 + state.travel;
    const dz = ((z - 3.85 + 67.2) % 44.8) - 22.4;
    const offset = 2.37 * Math.exp((-dz * dz) / 5.3);
    camera.eye.set(
      0.2 * Math.cos(state.time * 0.095) + offset,
      1.77 + 0.08 * Math.sin(state.time * 0.14),
      z,
    );
    camera.look.set(
      camera.eye.x * 0.36,
      3.72 + 0.18 * Math.sin(state.time * 0.08),
      z + 15.4,
    );
    camera.focal = 1.78;
  }
}
for (const name of ["speed", "dust", "fold"]) {
  $(name).addEventListener("input", () => {
    state[name] = Number($(name).value);
    syncFields();
    dirty = true;
  });
}
$("quality").addEventListener("change", () => {
  state.quality = $("quality").value;
  dirty = true;
});
$("glide-mode").onclick = () => setMode("glide");
$("orbit-mode").onclick = () => setMode("orbit");
$("transport").onclick = () => {
  state.paused = !state.paused;
  setTransport();
};
function panel(show) {
  panelOpen = show;
  $("panel").hidden = !show;
  $("settings").setAttribute("aria-expanded", String(show));
  if (show) $("close-panel").focus();
  else $("settings").focus();
}
$("settings").onclick = () => panel(!panelOpen);
$("close-panel").onclick = () => panel(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && panelOpen) panel(false);
});
$("audio").onclick = async () => {
  try {
    sound = !sound;
    sound = await playSound(sound);
    $("audio").setAttribute("aria-pressed", String(sound));
    $("audio").setAttribute(
      "aria-label",
      sound ? "Mute organ sound" : "Enable organ sound",
    );
    $("audio").querySelector("span").textContent = sound
      ? "Sound on"
      : "Sound off";
    icon($("audio"), sound ? "sound-on" : "sound-off");
  } catch {
    sound = false;
    $("audio").querySelector("span").textContent = "Audio unavailable";
  }
};
$("reset-scene").onclick = () => {
  Object.assign(state, {
    time: 0,
    travel: 0,
    speed: 0.55,
    paused: reduced,
    quality: "auto",
    scale: 0.72,
  });
  setMode("glide");
  choose(0, false);
  setTransport();
};
let drag = null;
canvas.addEventListener("pointerdown", (e) => {
  if (panelOpen) panel(false);
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (dx === 0 && dy === 0) return;
  setMode("orbit");
  orbit.theta -= dx * 0.007;
  orbit.phi = Math.max(0.76, Math.min(1.92, orbit.phi - dy * 0.006));
  drag.x = e.clientX;
  drag.y = e.clientY;
  dirty = true;
});
canvas.addEventListener("lostpointercapture", () => {
  drag = null;
});
canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    setMode("orbit");
    orbit.radius = Math.max(
      2.8,
      Math.min(16, orbit.radius * Math.exp(e.deltaY * 0.0012)),
    );
    dirty = true;
  },
  { passive: false },
);
canvas.addEventListener("keydown", (e) => {
  if (e.key === " ") {
    e.preventDefault();
    $("transport").click();
    return;
  }
  const delta = {
    ArrowLeft: [-0.08, 0],
    ArrowRight: [0.08, 0],
    ArrowUp: [0, -0.06],
    ArrowDown: [0, 0.06],
  }[e.key];
  if (delta) {
    e.preventDefault();
    setMode("orbit");
    orbit.theta += delta[0];
    orbit.phi = Math.max(0.76, Math.min(1.92, orbit.phi + delta[1]));
    dirty = true;
  }
});
let width = 1,
  height = 1,
  last = 0,
  windowStart = 0,
  frames = 0,
  anim = 0;
new ResizeObserver((entries) => {
  const rect = entries[0].contentRect;
  width = rect.width;
  height = rect.height;
  dirty = true;
}).observe(canvas);
function render(now) {
  const elapsed = last ? Math.min((now - last) / 1000, 0.075) : 0;
  last = now;
  if (!state.paused) {
    state.time = (state.time + elapsed) % 20000;
    if (state.mode === "glide")
      state.travel = (state.travel + elapsed * state.speed * 0.46) % 44.8;
  }
  if (!state.paused || dirty) {
    positionCamera();
    const scale =
      state.quality === "auto" ? state.scale : Number(state.quality);
    const density = Math.min(devicePixelRatio, 1.5);
    draw(
      Math.max(1, Math.round(width * scale * density)),
      Math.max(1, Math.round(height * scale * density)),
      camera,
      state.time,
      state.dust,
      state.fold,
      presets[state.preset].colors,
    );
    dirty = false;
  }
  if (!windowStart) windowStart = now;
  if (!state.paused) frames += 1;
  if (now - windowStart >= 700) {
    const fps = (frames * 1000) / (now - windowStart);
    if (!state.paused) {
      $("fps").textContent = Math.round(fps) + " FPS";
      if (state.quality === "auto") {
        if (fps < 54) state.scale = Math.max(0.34, state.scale * 0.89);
        else if (fps > 59 && state.scale < 1)
          state.scale = Math.min(1, state.scale + 0.009);
      }
    }
    windowStart = now;
    frames = 0;
  }
  anim = requestAnimationFrame(render);
}
function start() {
  try {
    draw = createRenderer(canvas);
    $("error").hidden = true;
    dirty = true;
    anim = requestAnimationFrame(render);
  } catch (error) {
    $("error").textContent = error.message;
    $("error").hidden = false;
    console.error(error);
  }
}
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  cancelAnimationFrame(anim);
  $("error").textContent = "Restoring the cathedral renderer…";
  $("error").hidden = false;
});
canvas.addEventListener("webglcontextrestored", start);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(anim);
    last = 0;
  } else if (draw && !canvas.getContext("webgl2").isContextLost()) {
    windowStart = 0;
    frames = 0;
    anim = requestAnimationFrame(render);
  }
});
choose(0, false);
setTransport();
start();
