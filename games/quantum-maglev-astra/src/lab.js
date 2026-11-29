import * as T from "../vendor/three.js";
import {
  vec,
  at,
  clamp,
  railFrame,
  rotation,
  trackThumbnail,
  METERS_PER_UNIT,
} from "./geometry.js";
import { buildBench, studio, benchReflection } from "./bench.js";
import { makeRail } from "./rail.js";
import { specimen } from "./specimen.js";
import {
  vapor,
  impactSparks,
  laserBeams,
  transferLance,
} from "./atmosphere.js";
import { labAudio } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvas = $("scene"),
  container = $("viewport");
const manual = $("manual"),
  audio = labAudio();
function icon(button, name) {
  button.querySelector("use").setAttribute("href", "#ico-" + name);
}
$("guide").onclick = () => manual.showModal();
$("close-guide").onclick = () => manual.close();
manual.addEventListener("click", (e) => {
  if (e.target === manual) {
    const r = manual.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      manual.close();
  }
});
$("sound").onclick = async () => {
  const on = await audio.toggle(),
    b = $("sound");
  b.setAttribute("aria-pressed", String(on));
  b.setAttribute("aria-label", on ? "Mute audio" : "Unmute audio");
  b.querySelector("span").textContent = on ? "Sound on" : "Muted";
  icon(b, on ? "sound-on" : "sound-off");
};
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
} catch {
  document.querySelector(".fallback").hidden = false;
  document.querySelector(".online").textContent = "View offline";
}
if (renderer) run();

function run() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.setClearColor(0x172727, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.075, 150);
  scene.fog = new T.FogExp2(0x20332f, 0.022);
  studio(renderer, scene);
  const bench = buildBench(scene),
    sample = specimen(scene),
    puck = sample.group;
  const mist = vapor(scene, bench.nozzle),
    sparks = impactSparks(scene),
    lasers = laserBeams(scene);
  const pourLance = transferLance(scene, bench.nozzle);
  const reflect = benchReflection(renderer, scene, bench.base);
  const rails = new Map(),
    ray = new T.Raycaster(),
    ndc = new T.Vector2();
  const state = {
    kind: "mobius",
    distance: 0,
    sign: 1,
    temperature: 77,
    target: 77,
    mode: "steady",
    pour: 0,
    moisture: 0.8,
    phase: "pinned",
    xray: false,
    paused: false,
    manipulator: "move",
    offset: vec(0, 0.93, 0),
    tilt: rotation(0.18, 0.1, -0.22),
  };
  const freeVelocity = vec(),
    landNormal = vec(0, 1, 0);
  let rail,
    frame,
    landY = 0,
    time = 0,
    last = 0,
    frameCount = 0,
    accumulated = 0,
    nextReadout = 0,
    noticeUntil = 0;
  let drag = null,
    pinch = null;
  const pointers = new Map();
  const cameraTarget = vec(),
    cam = { yaw: 0.45, elevation: 0.48, zoom: 1, inspect: false };
  const axisLines = document.querySelectorAll(".orientation path"),
    axisLabels = document.querySelectorAll(".orientation text");
  const initialSpeed = 0.74,
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speed = initialSpeed * (reduced ? 0.52 : 1);
  function showNotice(text) {
    $("notice").textContent = text;
    $("notice").classList.add("visible");
    noticeUntil = performance.now() + 2500;
  }
  function placeCamera() {
    const w = container.clientWidth,
      h = container.clientHeight;
    camera.aspect = w / Math.max(1, h);
    const mobile = w < 600,
      fit = Math.max(16.0, 18.6 / camera.aspect);
    const dist = (cam.inspect ? 5.9 : fit * 1.12) / cam.zoom;
    if (cam.inspect) cameraTarget.copy(puck.position);
    else cameraTarget.set(0, mobile ? 1.3 : 1.22, 0);
    const ce = Math.cos(cam.elevation);
    camera.position
      .set(
        Math.sin(cam.yaw) * ce,
        Math.sin(cam.elevation),
        Math.cos(cam.yaw) * ce,
      )
      .multiplyScalar(dist)
      .add(cameraTarget);
    camera.lookAt(cameraTarget);
    camera.updateProjectionMatrix();
    // Reserve the upper portion of the stage for the experiment title.
    camera.projectionMatrix.elements[9] += mobile ? 0.12 : 0.08;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    const inverse = camera.quaternion.clone().invert();
    [vec(0, 1, 0), vec(1, 0, 0), vec(0, 0, 1)].forEach((axis, i) => {
      axis.applyQuaternion(inverse);
      const x = 30 + axis.x * 21,
        y = 25 - axis.y * 18;
      axisLines[i].setAttribute(
        "d",
        "M30 25L" + x.toFixed(2) + " " + y.toFixed(2),
      );
      axisLabels[i].setAttribute("x", x + axis.x * 4 - 2);
      axisLabels[i].setAttribute("y", y - axis.y * 3 + 2);
    });
  }
  function resize() {
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    placeCamera();
  }
  new ResizeObserver(resize).observe(container);
  resize();
  function currentFrame() {
    return railFrame(state.kind, rail.parameter(state.distance));
  }
  function targetPose() {
    frame = currentFrame();
    return {
      p: at(frame, state.offset.x, state.offset.y, state.offset.z),
      q: frame.q.clone().multiply(state.tilt),
    };
  }
  function setTrack(kind, initial = false) {
    if (rail) rail.root.visible = false;
    if (!rails.has(kind)) rails.set(kind, makeRail(kind, scene));
    rail = rails.get(kind);
    rail.root.visible = true;
    rail.lines.visible = state.xray;
    state.kind = kind;
    state.sign = 1;
    state.distance =
      (kind === "mobius" ? -0.082 : kind === "eight" ? 0.1 : 0.33) *
      rail.length;
    mist.setTrack(kind);
    const pose = targetPose();
    puck.position.copy(pose.p);
    puck.quaternion.copy(pose.q);
    rail.root.updateMatrixWorld(true);
    if (state.temperature >= 92) release();
    else state.phase = "pinned";
    document.querySelectorAll("[data-track]").forEach((b) => {
      const active = b.dataset.track === kind;
      b.setAttribute("aria-pressed", String(active));
      trackThumbnail(b.querySelector("canvas"), b.dataset.track, active);
    });
    if (!initial)
      showNotice(
        kind === "helix"
          ? "Inverted running face engaged"
          : "Rail geometry changed",
      );
    updateStatus();
  }
  function updateStatus() {
    const hot = state.temperature >= 92,
      chip = $("phase");
    const labels = {
      pinned: "Pinned",
      falling: "Quench",
      landed: "Quenched",
      capture: "Pinning",
    };
    const label = labels[state.phase];
    if (chip.lastChild.textContent.trim() !== label)
      chip.lastChild.textContent = " " + label;
    chip.classList.toggle("hot", hot);
    $("glide").disabled = hot;
    container.dataset.phase = state.phase;
  }
  function release() {
    state.phase = "falling";
    freeVelocity.set(0, 0, 0);
    drag = null;
    // Cast from the released crystal. If it hung below the magnetic ribbon,
    // gravity takes it to the lower catcher instead of the rail's upper face.
    landY = 0.025;
    landNormal.set(0, 1, 0);
    for (const [x, z] of [
      [0, 0],
      [0.2, 0],
      [-0.2, 0],
      [0, 0.2],
      [0, -0.2],
    ]) {
      ray.set(puck.position.clone().add(vec(x, 0.01, z)), vec(0, -1, 0));
      const hit = ray.intersectObjects(rail.collision, false)[0];
      if (hit && hit.point.y > landY) {
        landY = hit.point.y;
        landNormal.copy(hit.face.normal);
        if (landNormal.y < 0) landNormal.negate();
      }
    }
    landY += 0.19;
  }
  function temperature(value) {
    const previous = state.temperature;
    state.temperature = clamp(value, 4, 120);
    if (previous < 92 && state.temperature >= 92) {
      release();
      showNotice("Thermal quench · Flux lock released");
    }
    if (previous >= 92 && state.temperature < 92) {
      state.phase = "capture";
      freeVelocity.set(0, 0, 0);
      showNotice("Flux recapture · Cooling below Tc");
    }
    updateStatus();
    $("temperature").value = state.temperature.toFixed(1);
    $("temperature").style.setProperty(
      "--fill",
      ((state.temperature - 4) / 116) * 100 + "%",
    );
    $("temp-value").firstChild.textContent = state.temperature.toFixed(1) + " ";
  }
  $("temperature").oninput = (e) => {
    state.mode = "steady";
    state.target = +e.target.value;
    temperature(state.target);
  };
  $("cool").onclick = () => {
    state.mode = "cooling";
    state.target = Math.min(77, state.temperature);
    state.pour = 1;
    state.moisture = 1;
    showNotice("LN₂ transfer · Valve open");
  };
  $("heat").onclick = () => {
    state.mode = "heating";
    state.target = 120;
    showNotice("Heating laser engaged");
  };
  function setXray(enabled) {
    state.xray = enabled;
    rail.lines.visible = enabled;
    $("xray").setAttribute("aria-checked", String(enabled));
    scene.environmentIntensity = enabled ? 0.24 : 0.63;
    scene.traverse((obj) => {
      if (obj.isLight) {
        obj.userData.daylight ??= obj.intensity;
        obj.intensity = obj.userData.daylight * (enabled ? 0.28 : 1);
      }
    });
  }
  $("xray").onclick = () => setXray(!state.xray);
  function pause() {
    state.paused = !state.paused;
    const b = $("glide");
    b.setAttribute("aria-pressed", String(state.paused));
    b.title = b.ariaLabel = state.paused ? "Resume glide" : "Pause glide";
    icon(b, state.paused ? "play" : "pause");
  }
  $("glide").onclick = pause;
  function selectMode(mode) {
    state.manipulator = mode;
    for (const s of ["move", "tilt"])
      $(s).setAttribute("aria-pressed", String(s === mode));
    showNotice(
      mode === "move"
        ? "Drag specimen to move · Scroll for depth"
        : "Drag specimen to tilt · Scroll for yaw",
    );
  }
  for (const m of ["move", "tilt"]) $(m).onclick = () => selectMode(m);
  function inspection(enabled) {
    cam.inspect = enabled;
    cam.zoom = 1;
    cam.elevation = enabled && frame.y.y < -0.5 ? -0.14 : 0.48;
    container.classList.toggle("inspecting", enabled);
    $("inspect").setAttribute("aria-pressed", String(enabled));
    placeCamera();
  }
  $("inspect").onclick = () => inspection(!cam.inspect);
  canvas.ondblclick = (e) => {
    if (hitsPuck(e)) inspection(!cam.inspect);
  };
  $("reset-view").onclick = () => {
    Object.assign(cam, { yaw: 0.45, elevation: 0.48 });
    inspection(false);
  };
  document
    .querySelectorAll("[data-track]")
    .forEach((b) => (b.onclick = () => setTrack(b.dataset.track)));
  setTrack("mobius", true);
  temperature(77);
  function pointerRay(event) {
    const b = canvas.getBoundingClientRect();
    ndc.set(
      ((event.clientX - b.left) / b.width) * 2 - 1,
      1 - ((event.clientY - b.top) / b.height) * 2,
    );
    ray.setFromCamera(ndc, camera);
  }
  function hitsPuck(e) {
    pointerRay(e);
    const hit = ray.ray.distanceToPoint(puck.position),
      depth = ray.ray
        .closestPointToPoint(puck.position, vec())
        .distanceTo(camera.position);
    return (
      depth > 0.1 && hit < Math.max(0.77, (depth * 18) / container.clientHeight)
    );
  }
  function constrainedOffset() {
    state.offset.x = clamp(state.offset.x, -1.7, 1.7);
    state.offset.y = clamp(state.offset.y, -2.3, 2.3);
    state.offset.z = clamp(state.offset.z, -1.8, 1.8);
    const reach =
      0.19 +
      0.6 *
        Math.sqrt(
          Math.max(0, 1 - vec(0, 1, 0).applyQuaternion(state.tilt).y ** 2),
        );
    if (
      Math.abs(state.offset.x) < 1.02 &&
      Math.abs(state.offset.y) < reach + 0.15
    )
      state.offset.y = (state.offset.y < 0 ? -1 : 1) * (reach + 0.15);
    const pose = targetPose();
    puck.position.copy(pose.p);
    puck.quaternion.copy(pose.q);
  }
  function adjustAngle(pitch, yaw, roll) {
    state.tilt.premultiply(rotation(pitch, yaw, roll)).normalize();
    constrainedOffset();
  }
  function cameraShift(x, y, depth) {
    const delta = vec(x, y, depth)
      .applyQuaternion(camera.quaternion)
      .applyQuaternion(currentFrame().q.clone().invert());
    state.offset.add(delta);
    constrainedOffset();
  }
  function draggedSpecimen() {
    return drag && drag.type !== "orbit";
  }
  function pointerDistance() {
    const [a, b] = [...pointers.values()];
    return Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 && e.button !== 2) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      pinch = { distance: pointerDistance() };
      return;
    }
    const hit = state.phase === "pinned" && hitsPuck(e);
    drag = {
      id: e.pointerId,
      type: hit
        ? e.shiftKey || e.button === 2
          ? "tilt"
          : state.manipulator
        : "orbit",
      x: e.clientX,
      y: e.clientY,
    };
    if (hit)
      showNotice(
        drag.type === "move"
          ? "Position unlocked · Release to pin"
          : "Rotation unlocked · Release to pin",
      );
  };
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) {
      canvas.style.cursor =
        state.phase === "pinned" && hitsPuck(e)
          ? state.manipulator === "move"
            ? "move"
            : "crosshair"
          : "grab";
      return;
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const d = pointerDistance(),
        delta = Math.log(d / pinch.distance);
      pinch.distance = d;
      if (draggedSpecimen())
        drag.type === "tilt"
          ? adjustAngle(0, delta * 2.5, 0)
          : cameraShift(0, 0, delta * 3.1);
      else {
        cam.zoom = clamp(cam.zoom * Math.exp(delta), 0.68, 2.5);
        placeCamera();
      }
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.type === "orbit") {
      cam.yaw -= dx * 0.006;
      cam.elevation = clamp(
        cam.elevation + dy * 0.005,
        cam.inspect ? -0.22 : 0.12,
        1.3,
      );
      placeCamera();
    } else if (drag.type === "tilt") adjustAngle(-dy * 0.012, 0, -dx * 0.012);
    else {
      const distance = puck.position.distanceTo(camera.position),
        scale =
          (2 * distance * Math.tan(T.MathUtils.degToRad(camera.fov) / 2)) /
          canvas.clientHeight;
      cameraShift(dx * scale, -dy * scale, 0);
    }
  };
  function end(e) {
    pointers.delete(e.pointerId);
    pinch = null;
    if (drag?.id === e.pointerId) {
      if (draggedSpecimen()) showNotice("Flux pinned · Pose stored");
      drag = null;
    } else if (drag && pointers.has(drag.id))
      Object.assign(drag, pointers.get(drag.id));
    if (canvas.hasPointerCapture(e.pointerId))
      canvas.releasePointerCapture(e.pointerId);
  }
  canvas.onpointerup = end;
  canvas.onpointercancel = end;
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const delta = clamp(e.deltaY, -100, 100);
      if (state.phase === "pinned" && (draggedSpecimen() || hitsPuck(e))) {
        if (state.manipulator === "tilt" || e.shiftKey || drag?.type === "tilt")
          adjustAngle(0, delta * 0.004, 0);
        else cameraShift(0, 0, -delta * 0.006);
      } else {
        cam.zoom = clamp(cam.zoom * Math.exp(-delta * 0.0015), 0.68, 2.5);
        placeCamera();
      }
    },
    { passive: false },
  );
  canvas.onkeydown = (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (state.temperature < 92) pause();
      return;
    }
    const step = {
      ArrowLeft: [-1, 0, 0],
      ArrowRight: [1, 0, 0],
      ArrowUp: [0, 1, 0],
      ArrowDown: [0, -1, 0],
      BracketLeft: [0, 0, -1],
      BracketRight: [0, 0, 1],
    }[e.code];
    if (!step || state.phase !== "pinned") return;
    e.preventDefault();
    if (e.shiftKey || state.manipulator === "tilt")
      adjustAngle(step[1] * 0.075, step[2] * 0.075, -step[0] * 0.075);
    else cameraShift(...step.map((n) => n * 0.09));
  };
  const trace = Array(72).fill(null),
    scope = $("scope").getContext("2d");
  function telemetry(a, b, velocity) {
    const fmt = (v) =>
      Math.round(v * METERS_PER_UNIT * 1e6).toLocaleString("en-US");
    $("gap-a").firstChild.textContent = fmt(a) + " ";
    $("gap-b").firstChild.textContent = fmt(b) + " ";
    $("speed").firstChild.textContent =
      (velocity * METERS_PER_UNIT * 100).toFixed(2) + " ";
    const euler = new T.Euler().setFromQuaternion(state.tilt, "YXZ");
    $("pin-angles").textContent = [euler.x, euler.y, euler.z]
      .map((a) => Math.round(T.MathUtils.radToDeg(a)) + "°")
      .join(" / ");
    $("pin-offset").textContent =
      state.offset
        .toArray()
        .map((v) => (v * METERS_PER_UNIT * 1000).toFixed(1))
        .join(" / ") + " mm";
    trace.push([a, b]);
    trace.shift();
    scope.clearRect(0, 0, 200, 44);
    scope.strokeStyle = "#2c4539";
    scope.lineWidth = 1;
    scope.beginPath();
    for (let x = 0; x < 200; x += 16) {
      scope.moveTo(x, 3);
      scope.lineTo(x, 43);
    }
    for (let y = 8; y < 44; y += 12) {
      scope.moveTo(0, y);
      scope.lineTo(199, y);
    }
    scope.stroke();
    for (let ch = 0; ch < 2; ch++) {
      scope.strokeStyle = ch ? "#84968c" : "#8ce6c7";
      scope.lineWidth = ch ? 1.1 : 1.9;
      scope.beginPath();
      let started = false;
      trace.forEach((v, i) => {
        if (!v) return;
        let x = (i * 200) / 71,
          y = 37 - clamp(v[ch], 0, 2.0) * 15;
        if (started) scope.lineTo(x, y);
        else {
          scope.moveTo(x, y);
          started = true;
        }
      });
      scope.stroke();
    }
  }
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.12) : 0.016;
    last = now;
    time += dt;
    frameCount++;
    if (state.mode !== "steady") {
      const rate = state.mode === "heating" ? 17 : 27,
        delta = state.target - state.temperature;
      if (Math.abs(delta) < rate * dt) {
        temperature(state.target);
        state.mode = "steady";
      } else temperature(state.temperature + Math.sign(delta) * rate * dt);
    }
    state.pour = Math.max(0, state.pour - dt * 0.21);
    state.moisture = clamp(
      state.moisture + dt * (state.temperature < 92 ? 0.006 : -0.11),
      0.22,
      1,
    );
    const velocity =
      state.phase === "pinned" && !state.paused && !draggedSpecimen()
        ? speed
        : 0;
    state.distance += velocity * dt * state.sign;
    if (state.kind === "helix") {
      if (state.distance >= rail.length) {
        state.distance = rail.length - 0.00001;
        state.sign = -1;
      }
      if (state.distance <= 0) {
        state.distance = 0.00001;
        state.sign = 1;
      }
    }
    const pose = targetPose();
    if (state.phase === "pinned") {
      puck.position.copy(pose.p);
      puck.quaternion.copy(pose.q);
    } else if (state.phase === "capture") {
      const t = 1 - Math.exp(-6.2 * dt);
      puck.position.lerp(pose.p, t);
      puck.quaternion.slerp(pose.q, t);
      if (
        puck.position.distanceTo(pose.p) < 0.011 &&
        puck.quaternion.angleTo(pose.q) < 0.035
      ) {
        state.phase = "pinned";
        updateStatus();
      }
    } else if (state.phase === "falling") {
      // Slow the release transient so the millimeter-scale fall can be seen.
      const dropTime = dt * 0.16,
        gravity = 9.81 / METERS_PER_UNIT;
      puck.position.y +=
        freeVelocity.y * dropTime - 0.5 * gravity * dropTime * dropTime;
      freeVelocity.y -= gravity * dropTime;
      if (puck.position.y <= landY) {
        puck.position.y = landY;
        state.phase = "landed";
        const up = vec(0, 1, 0).applyQuaternion(puck.quaternion);
        if (up.dot(landNormal) < 0) landNormal.negate();
        puck.quaternion.premultiply(
          new T.Quaternion().setFromUnitVectors(up, landNormal),
        );
        sparks.fire(puck.position.clone().add(vec(0, -0.12, 0)));
        audio.clack();
        nextReadout = 0;
        updateStatus();
      }
    }
    const pinned = state.temperature < 92;
    sample.update(
      state.temperature,
      state.moisture,
      pinned,
      state.xray,
      dt,
      camera,
    );
    sparks.update(dt);
    mist.uniforms.clock.value = 2.4 + time;
    mist.uniforms.samplePos.value.copy(puck.position);
    mist.uniforms.pour.value = state.pour;
    mist.uniforms.cold.value = clamp((92 - state.temperature) / 22, 0, 1);
    pourLance(puck.position, state.pour, time, dt, mist.uniforms.nozzle.value);
    lasers(bench.sensors, puck, state.mode === "heating");
    const edge = vec(0.5, 0, 0).applyQuaternion(puck.quaternion).dot(frame.y),
      gap = pinned
        ? Math.max(
            0,
            Math.abs(puck.position.clone().sub(frame.p).dot(frame.y)) - 0.34,
          )
        : Math.max(0, puck.position.y - landY);
    const probeA = Math.max(0, gap + (pinned ? edge : 0)),
      probeB = Math.max(0, gap - (pinned ? edge : 0));
    accumulated += dt;
    if (cam.inspect && !draggedSpecimen()) placeCamera();
    if (time >= nextReadout) {
      telemetry(probeA, probeB, velocity);
      bench.updateScreen(probeA, probeB);
      audio.update(velocity, gap, state.pour, pinned);
      nextReadout = time + 0.1;
    }
    if (frameCount === 2 || accumulated > 0.15) {
      reflect(camera);
      accumulated = 0;
    }
    const projected = puck.position.clone().project(camera),
      puckEdge = puck.position
        .clone()
        .add(vec(0.65, 0, 0).applyQuaternion(camera.quaternion))
        .project(camera);
    const sx = (puckEdge.x * 0.5 + 0.5) * container.clientWidth,
      sy = (0.5 - projected.y * 0.5) * container.clientHeight;
    $("spec-label").style.transform =
      "translate(" + sx.toFixed(1) + "px," + (sy - 14).toFixed(1) + "px)";
    if (now > noticeUntil) $("notice").classList.remove("visible");
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
