import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { v, studio, addDesk } from "./materials.js";
import { workstation } from "./workstation.js";
import {
  workloads,
  coolants,
  lag,
  fanResponse,
  solveLoop,
  spikeEnvelope,
  fillTileGrid,
} from "./simulation.js";
import { turbineSound } from "./audio.js";
import { opticalPass } from "./optics.js";

const q = (s) => document.querySelector(s),
  qa = (s) => Array.from(document.querySelectorAll(s));
const canvas = q("#scene"),
  viewport = q("#viewport");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const stations = [
  { aim: [0, 2.23, 0], dir: [5.4, 3.15, 10.5], size: [7.02, 4.6, 3.6] },
  { aim: [-0.72, 2.28, 0.2], dir: [0.75, 0.58, 6.8], size: [4.8, 2.84, 1.35] },
  { aim: [2.13, 2.3, 0.64], dir: [-1.6, 1.12, 5.4], size: [1.32, 2.92, 1.05] },
  { aim: [-0.58, 0.77, 1.04], dir: [1.85, 1.06, 5.4], size: [3.08, 1.14, 1.45] },
];
const telemetry = { load: q("#load"), temp: q("#temp"), rpm: q("#rpm"), flow: q("#flow") };

function start() {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    alpha: false,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  scene.background = new T.Color().setRGB(0.012, 0.016, 0.014);
  studio(renderer, scene);
  addDesk(scene);
  scene.environmentIntensity = 0.82;
  const key = new T.DirectionalLight(0xffdcc1, 2.15);
  key.position.set(-4.8, 8.4, 3.2);
  key.target.position.set(0, 1.55, 0);
  scene.add(key, key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -4.8,
    right: 4.8,
    top: 4.3,
    bottom: -4.3,
    near: 0.2,
    far: 17,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00024;
  key.shadow.normalBias = 0.014;
  const rim = new T.DirectionalLight(0xc6f0f8, 1.38);
  rim.position.set(5, 4, -2);
  scene.add(rim);
  const fill = new T.HemisphereLight(0xe9f5db, 0x5b4834, 0.71);
  scene.add(fill);
  const well = new T.PointLight(0x65ffcb, 1.7, 4, 2);
  well.position.set(-1.12, 1.3, 0.88);
  scene.add(well);
  const chamber = new T.PointLight(0xffa25a, 7.4, 6, 2);
  chamber.position.set(-1.2, 3.16, 1.75);
  scene.add(chamber);
  const model = workstation(scene);
  const optics = opticalPass(renderer);
  const camera = new T.PerspectiveCamera(32, 1, 0.045, 200);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.087;
  controls.enablePan = false;
  controls.minDistance = 1.3;
  controls.maxDistance = 32;
  controls.minPolarAngle = 0.16;
  controls.maxPolarAngle = Math.PI * 0.493;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.77;
  let view = 0,
    width = 0,
    height = 0,
    moving = false;
  const targetPos = v(0, 0, 0),
    targetAim = v(0, 0, 0);
  function frame(instant = false) {
    const s = stations[view],
      mobile = innerWidth <= 700;
    const dir = v(...s.dir).normalize(),
      right = v(0, 1, 0).cross(dir).normalize(),
      up = dir.clone().cross(right);
    const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    const roomX = mobile ? 1.05 : 0.76,
      roomY = mobile ? 1.02 : 1.01;
    let distance = 0;
    for (const x of [-0.5, 0.5])
      for (const y of [-0.5, 0.5])
        for (const z of [-0.5, 0.5]) {
          const corner = v(x * s.size[0], y * s.size[1], z * s.size[2]),
            near = corner.dot(dir);
          distance = Math.max(
            distance,
            near + Math.abs(corner.dot(right)) / (tan * camera.aspect * roomX),
            near + Math.abs(corner.dot(up)) / (tan * roomY),
          );
        }
    targetAim.set(...s.aim);
    targetPos.copy(targetAim).addScaledVector(dir, distance);
    moving = !instant && !reduced.matches;
    if (!moving) {
      camera.position.copy(targetPos);
      controls.target.copy(targetAim);
      controls.update();
    }
  }
  function resize() {
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(width, height, false);
    optics.resize(canvas.width, canvas.height);
    camera.aspect = width / height;
    const offset = innerWidth <= 700 ? 0 : -width * 0.127;
    camera.setViewOffset(width, height, offset, 0, width, height);
    camera.updateProjectionMatrix();
    q("#zoom-hint").textContent = innerWidth <= 700 ? "Pinch to zoom" : "Scroll to zoom";
    frame(true);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  controls.addEventListener("start", () => {
    moving = false;
  });
  qa("[data-view]").forEach((button) =>
    button.addEventListener("click", () => {
      view = Number(button.dataset.view);
      qa("[data-view]").forEach((b, i) => b.setAttribute("aria-pressed", String(i === view)));
      q("#figure").textContent = "Fig. 0" + (view + 1) + " / 04";
      controls.update();
      frame();
    }),
  );
  const mode = q("#workload"),
    spikeButton = q("#benchmark"),
    soundButton = q("#sound");
  let preset = workloads[mode.value],
    spikeStart = -100,
    night = 0;
  mode.addEventListener("change", () => {
    preset = workloads[mode.value];
  });
  qa("[data-color]").forEach((button) =>
    button.addEventListener("click", () => {
      const color = coolants[button.dataset.color];
      qa("[data-color]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      q("#color-name").textContent = color.label;
      model.uniform.dye.value.setHex(color.color);
      model.returnDye.value.setHex(color.returnColor);
    }),
  );
  const audio = turbineSound();
  soundButton.addEventListener("click", async () => {
    try {
      const on = await audio.toggle();
      soundButton.setAttribute("aria-pressed", String(on));
      soundButton.querySelector("span").textContent = on ? "Sound on" : "Sound off";
    } catch {
      soundButton.querySelector("span").textContent = "Audio unavailable";
    }
  });
  let time = 0,
    previous = 0,
    phase = 0,
    load = preset.load,
    temperature = solveLoop(load).temperature;
  let rpm = solveLoop(load).targetRPM,
    flow = solveLoop(load).flow,
    tick = -1,
    nextMeter = 0;
  const history = { load: [], temp: [] };
  spikeButton.addEventListener("click", () => {
    spikeStart = time;
  });
  function spark(field, value, extent) {
    const list = history[field];
    list.push(value);
    if (list.length > 30) list.shift();
    const min = Math.min(...list),
      max = Math.max(...list);
    const center = (min + max) * 0.5,
      span = Math.max(extent, max - min);
    const d = list
      .map(
        (val, i) =>
          (i ? "L" : "M") +
          (70 - ((list.length - 1 - i) * 70) / 29).toFixed(1) +
          " " +
          (8 - ((val - center) / span) * 12).toFixed(1),
      )
      .join(" ");
    q("#spark-" + field).setAttribute("d", d);
  }
  function draw(now) {
    const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 0;
    previous = now;
    time += dt;
    const boost = spikeEnvelope(time - spikeStart);
    const ripple = (Math.sin(time * 2.8) + 0.6 * Math.sin(time * 1.27)) * 0.013;
    const demand = Math.min(1, Math.max(0.018, preset.load + ripple + (1 - preset.load) * boost));
    load = lag(load, demand, dt, 0.35);
    const curve = solveLoop(load, boost);
    rpm = fanResponse(rpm, curve.targetRPM, dt);
    flow = lag(flow, curve.flow, dt, 0.43);
    temperature = lag(temperature, curve.temperature, dt, 3.3);
    night = lag(night, preset.night, dt, 0.68);
    renderer.toneMappingExposure = 1.03 - 0.26 * night;
    scene.environmentIntensity = 0.61 - 0.28 * night;
    key.intensity = 2.15 - 1.47 * night;
    rim.intensity = 1.28 - 0.52 * night;
    fill.intensity = 0.43 - 0.23 * night;
    phase += dt * flow * (reduced.matches ? 0.27 : 0.92);
    model.uniform.phase.value = phase;
    for (const rotor of model.rotors) {
      const turn = rotor.flowMeter ? flow * 2.4 : (rpm * Math.PI) / 30;
      rotor.spinning.rotation.z += dt * turn * (reduced.matches ? 0.18 : 1);
    }
    for (const bubble of model.bubbles) {
      bubble.position.y = 1.17 + 2.14 * ((bubble.userData.offset + phase * 0.073) % 1);
    }
    const step = Math.floor(time * (reduced.matches ? 2 : 8));
    if (step !== tick) {
      fillTileGrid(model.tileData, load, step);
      model.tileTexture.needsUpdate = true;
      tick = step;
    }
    if (time >= nextMeter) {
      telemetry.load.textContent = Math.round(load * 100);
      telemetry.temp.textContent = temperature.toFixed(1);
      telemetry.rpm.textContent = Math.round(rpm);
      telemetry.flow.textContent = flow.toFixed(2);
      spark("load", load, 0.05);
      spark("temp", temperature, 0.12);
      spikeButton.querySelector("span").textContent =
        time - spikeStart < 8
          ? "Spike active · " + Math.ceil(8 - (time - spikeStart)) + "s"
          : "Trigger benchmark spike";
      audio.update(load, rpm, flow);
      nextMeter = time + 0.15;
    }
    if (moving) {
      const alpha = -Math.expm1(-dt * 5.5);
      camera.position.lerp(targetPos, alpha);
      controls.target.lerp(targetAim, alpha);
      if (camera.position.distanceToSquared(targetPos) < 0.000001) moving = false;
    }
    controls.update();
    optics.draw(scene, camera);
  }
  renderer.setAnimationLoop(draw);
  document.addEventListener("visibilitychange", () => {
    previous = 0;
    audio.visibility(!document.hidden);
    renderer.setAnimationLoop(document.hidden ? null : draw);
  });
}

try {
  start();
} catch (error) {
  const message = q(".failure");
  message.hidden = false;
  message.textContent =
    "The diorama needs WebGL 2. Enable graphics acceleration and reload to enter the exhibit.";
  console.error(error);
}
