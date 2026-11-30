import * as T from "./vendor/three.js";
import {
  hardwareVertex,
  hardwareFragment,
  floorFragment,
  surfaceVertex,
  surfaceFragment,
} from "./shaders.js";
import { critical, mmPerUnit, resonantK, rippleK } from "./physics.js";

const tau = Math.PI * 2;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function buildSurface() {
  const geometry = new T.PlaneGeometry(2, 2, 212, 212);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i += 1) {
    const x = vertices.getX(i),
      z = vertices.getZ(i);
    vertices.setXYZ(
      i,
      2.16 * x * Math.sqrt(1 - (z * z) / 2),
      0,
      2.16 * z * Math.sqrt(1 - (x * x) / 2),
    );
  }
  return geometry;
}

// Follow the axisymmetric field of a finite coil. Each sample sums azimuthal wire elements.
function coilLines() {
  const current = [];
  for (let i = 0; i < 28; i += 1)
    current.push([Math.cos((tau * i) / 28), Math.sin((tau * i) / 28)]);
  const vertices = [];
  for (const seed of [0.48, 1.12, 1.63]) {
    let r = seed,
      y = 0.73;
    const path = [[r, y]];
    for (let j = 0; j < 200; j += 1) {
      let bx = 0,
        by = 0;
      for (const level of [0.51, 0.88]) {
        for (const [cos, sin] of current) {
          const dy = y - level,
            dx = r - 1.84 * cos,
            dz = -1.84 * sin;
          const inv = (dx * dx + dy * dy + dz * dz + 0.015) ** -1.5;
          bx += cos * dy * inv;
          by += (1.84 - r * cos) * inv;
        }
      }
      const mag = Math.hypot(bx, by);
      r += (0.036 * bx) / mag;
      y += (0.036 * by) / mag;
      path.push([r, y]);
      if (y < 0.2 || y > 3.6 || r > 4.25) break;
    }
    for (let a = 0; a < 8; a += 1) {
      const angle = (tau * (a + 0.15)) / 8;
      for (let j = 1; j < path.length; j += 1)
        for (const [rad, h] of [path[j - 1], path[j]]) {
          vertices.push(rad * Math.cos(angle), h, rad * Math.sin(angle));
        }
    }
  }
  return vertices;
}

function dipoleLines() {
  const vertices = [];
  for (const shell of [0.36, 0.78, 1.22])
    for (let a = 0; a < 8; a += 1) {
      const angle = (tau * a) / 8;
      for (let j = 0; j < 58; j += 1)
        for (const index of [j, j + 1]) {
          const theta = 0.06 + ((Math.PI - 0.12) * index) / 58;
          const rad = shell * Math.sin(theta) ** 3;
          vertices.push(
            rad * Math.cos(angle),
            shell * Math.sin(theta) ** 2 * Math.cos(theta),
            rad * Math.sin(angle),
          );
        }
    }
  return vertices;
}

export function createApparatus(canvas, onProbeMove, onViewChange) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    alpha: false,
  });
  const scene = new T.Scene();
  scene.background = new T.Color(0x1a2021);
  const camera = new T.PerspectiveCamera(32, 1, 0.04, 140);
  const cut = { value: 0 };
  const v3 = (x, y, z) => new T.Vector3(x, y, z);
  function material(
    tint,
    polish = 0.45,
    turning = 0,
    emission = 0,
    sectional = true,
  ) {
    return new T.ShaderMaterial({
      vertexShader: hardwareVertex,
      fragmentShader: hardwareFragment,
      side: T.DoubleSide,
      uniforms: {
        tint: { value: v3(...tint) },
        polish: { value: polish },
        turning: { value: turning },
        emission: { value: emission },
        cut: sectional ? cut : { value: 0 },
      },
    });
  }
  const charcoal = material([0.135, 0.15, 0.145], 0.3, 1);
  const rubber = material([0.062, 0.071, 0.064], 0.12);
  const steel = material([0.54, 0.58, 0.57], 0.85, 1);
  const darkSteel = material([0.28, 0.31, 0.305], 0.87, 1);
  const copper = material([0.95, 0.44, 0.205], 0.81, 0.5);
  const silver = material([0.72, 0.76, 0.75], 0.93);
  function mesh(geometry, mat, parent = scene) {
    const obj = new T.Mesh(geometry, mat);
    parent.add(obj);
    return obj;
  }
  function cylinder(rTop, rBottom, height, y, mat, parent = scene, n = 128) {
    const obj = mesh(
      new T.CylinderGeometry(rTop, rBottom, height, n),
      mat,
      parent,
    );
    obj.position.y = y;
    return obj;
  }
  function torus(rad, tube, y, mat, parent = scene) {
    const obj = mesh(new T.TorusGeometry(rad, tube, 10, 160), mat, parent);
    obj.rotation.x = Math.PI / 2;
    obj.position.y = y;
    return obj;
  }
  function cable(points, rad, mat) {
    return mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => v3(...p))),
        60,
        rad,
        10,
        false,
      ),
      mat,
    );
  }
  function collar(rTop, rBottom, height, y, mat, bore = 2.155) {
    const top = height / 2,
      bottom = -top;
    const outline = [
      [rBottom, bottom],
      [rTop, top],
      [bore, top],
      [bore, bottom],
      [rBottom, bottom],
    ];
    const part = mesh(
      new T.LatheGeometry(
        outline.map(([r, h]) => new T.Vector2(r, h)),
        128,
      ),
      mat,
    );
    part.position.y = y;
  }
  function batch(geometry, mat, poses, parent = scene) {
    const inst = new T.InstancedMesh(geometry, mat, poses.length);
    const dummy = new T.Object3D();
    poses.forEach(([x, y, z, rot = 0, sx = 1, sy = 1, sz = 1], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, rot, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    parent.add(inst);
    return inst;
  }
  const floor = mesh(
    new T.PlaneGeometry(180, 180),
    new T.ShaderMaterial({
      vertexShader: hardwareVertex,
      fragmentShader: floorFragment,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  cylinder(2.0, 1.97, 0.1, 0.065, rubber);
  cylinder(2.36, 2.25, 0.13, 0.18, charcoal);
  cylinder(2.39, 2.36, 0.055, 0.27, darkSteel);
  cylinder(2.28, 2.33, 0.1, 0.339, charcoal);
  torus(2.33, 0.021, 0.307, steel);
  cylinder(1.76, 1.78, 0.28, 0.5, darkSteel);
  cylinder(1.85, 1.78, 0.04, 0.66, darkSteel);
  cylinder(2.02, 2.04, 0.055, 0.399, rubber);
  collar(2.03, 2.03, 0.055, 0.875, rubber, 1.92);
  class Winding extends T.Curve {
    getPoint(t, target = new T.Vector3()) {
      const a = t * tau * 8.3;
      return target.set(
        1.99 * Math.cos(a),
        0.425 + 0.425 * t,
        1.99 * Math.sin(a),
      );
    }
  }
  mesh(new T.TubeGeometry(new Winding(), 860, 0.032, 7, false), copper);
  // Bakelite tie bars and steel fasteners retain the winding.
  const ties = [],
    pins = [],
    foots = [],
    ticks = [],
    heads = [],
    slots = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (tau * (i + 0.47)) / 8,
      s = Math.sin(a),
      c = Math.cos(a);
    if (i % 2 === 0) {
      ties.push([s * 2.05, 0.637, c * 2.05, a]);
      pins.push([s * 2.06, 0.842, c * 2.06]);
    }
    foots.push([s * 1.91, 0.055, c * 1.91]);
    heads.push([s * 2.27, 1.055, c * 2.27]);
    slots.push([s * 2.27, 1.069, c * 2.27, a + 0.67]);
  }
  batch(new T.BoxGeometry(0.1, 0.41, 0.098), charcoal, ties);
  batch(new T.CylinderGeometry(0.055, 0.055, 0.039, 12), steel, pins);
  batch(new T.CylinderGeometry(0.19, 0.17, 0.1, 24), rubber, foots);
  collar(2.34, 2.19, 0.105, 0.951, charcoal);
  collar(2.355, 2.355, 0.033, 1.009, darkSteel);
  collar(2.335, 2.355, 0.025, 1.038, charcoal);
  torus(2.335, 0.017, 1.036, steel);
  torus(2.185, 0.035, 1.073, silver);
  torus(2.163, 0.014, 1.093, darkSteel);
  batch(new T.CylinderGeometry(0.051, 0.047, 0.025, 16), steel, heads);
  batch(new T.BoxGeometry(0.059, 0.004, 0.011), rubber, slots);
  for (let i = 0; i < 120; i += 1) {
    const a = (tau * i) / 120,
      len = i % 5 === 0 ? 0.078 : 0.03;
    ticks.push([
      Math.sin(a) * (2.18 + len * 0.5 + 0.035),
      1.054,
      Math.cos(a) * (2.18 + len * 0.5 + 0.035),
      a,
      0.009,
      1,
      len,
    ]);
  }
  batch(new T.BoxGeometry(1, 0.004, 1), steel, ticks);
  const windingLead = material([0.23, 0.12, 0.075], 0.33, 0, 0, false);
  const wire = material([0.084, 0.1, 0.094], 0.2, 0, 0, false);
  cable(
    [
      [-1.45, 0.48, -1.21],
      [-1.9, 0.23, -1.65],
      [-2.44, 0.076, -1.76],
      [-3.55, 0.073, -2.72],
      [-6.8, 0.073, -2.45],
      [-18, 0.073, -3.8],
    ],
    0.064,
    wire,
  );
  cable(
    [
      [-1.23, 0.52, -1.44],
      [-1.5, 0.26, -1.97],
      [-2.57, 0.065, -2.12],
      [-3.43, 0.065, -3.1],
      [-6.8, 0.065, -2.8],
      [-18, 0.065, -4.2],
    ],
    0.052,
    windingLead,
  );
  // An engraved faceplate follows the curve of the front flange.
  const plateCanvas = document.createElement("canvas");
  plateCanvas.width = 512;
  plateCanvas.height = 64;
  const ink = plateCanvas.getContext("2d");
  ink.fillStyle = "#424a45";
  ink.fillRect(0, 0, 512, 64);
  ink.strokeStyle = "#808981";
  ink.lineWidth = 2;
  ink.strokeRect(2, 2, 508, 60);
  ink.fillStyle = "#d4d9cc";
  ink.font = "bold 28px monospace";
  ink.textAlign = "center";
  ink.fillText("NORMAL FIELD CELL", 256, 42);
  const tex = new T.CanvasTexture(plateCanvas);
  tex.colorSpace = T.SRGBColorSpace;
  const plate = mesh(
    new T.CylinderGeometry(2.371, 2.366, 0.109, 24, 1, true, 0.18, 0.54),
    new T.MeshBasicMaterial({ map: tex }),
  );
  plate.position.y = 0.202;
  const section = new T.Group();
  scene.add(section);
  section.visible = false;
  const sectionDark = material([0.22, 0.245, 0.23], 0.22, 0, 0, false);
  const sectionSteel = material([0.41, 0.45, 0.43], 0.65, 1, 0, false);
  const sectionCopper = material([0.88, 0.46, 0.24], 0.57, 0, 0, false);
  function sectionBar(angle, start, end, bottom, top, mat) {
    const obj = mesh(
      new T.BoxGeometry(0.012, top - bottom, end - start),
      mat,
      section,
    );
    const radius = (start + end) / 2;
    obj.position.set(
      Math.sin(angle) * radius,
      (top + bottom) / 2,
      Math.cos(angle) * radius,
    );
    obj.rotation.y = angle;
  }
  const sectionAngles = [Math.atan(-0.15), Math.atan(2.55)];
  for (const a of sectionAngles) {
    sectionBar(a, 0, 1.76, 0.35, 0.64, sectionSteel);
    sectionBar(a, 0, 2.31, 0.12, 0.37, sectionDark);
    sectionBar(a, 2.155, 2.32, 0.91, 1.04, sectionDark);
    sectionBar(a, 0, 1.85, 0.64, 0.68, sectionSteel);
    for (let i = 0; i < 8; i += 1)
      sectionBar(
        a,
        1.96,
        2.02,
        0.409 + i * 0.055,
        0.465 + i * 0.055,
        sectionCopper,
      );
  }
  const probe = new T.Group();
  scene.add(probe);
  probe.visible = false;
  const probeSteel = material([0.52, 0.56, 0.55], 0.75, 1, 0, false);
  const probeBlack = material([0.11, 0.13, 0.12], 0.55, 1, 0, false);
  const probeOrange = material([0.94, 0.29, 0.1], 0.3, 0, 0, false);
  cylinder(0.145, 0.08, 0.19, -0.13, probeSteel, probe, 48);
  cylinder(0.16, 0.16, 0.28, 0.1, probeBlack, probe, 48);
  torus(0.155, 0.018, 0.16, probeOrange, probe);
  cylinder(0.085, 0.11, 0.13, 0.303, probeSteel, probe, 40);
  cylinder(0.055, 0.055, 0.39, 0.535, probeBlack, probe, 32);
  const uniforms = { cut };
  for (const key of [
    "amp",
    "wave",
    "waveK",
    "k",
    "ringPhase",
    "ring",
    "probeOn",
  ])
    uniforms[key] = { value: 0 };
  uniforms.ringK = { value: (rippleK * mmPerUnit) / 1000 };
  uniforms.magnet = { value: new T.Vector2() };
  const surface = mesh(
    buildSurface(),
    new T.ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms,
    }),
  );
  surface.frustumCulled = false;
  const liquidSlice = new T.ShaderMaterial({
    vertexShader: surfaceVertex,
    defines: { FLUID_SECTION: 1 },
    fragmentShader: `varying vec3 vPoint;
      void main() {
        float edge = smoothstep(.66, 1.14, vPoint.y);
        gl_FragColor = vec4(mix(vec3(.042,.052,.052),vec3(.13,.15,.15),edge),1.);
      }`,
    side: T.DoubleSide,
    uniforms,
  });
  for (const angle of sectionAngles) {
    const strip = new T.PlaneGeometry(2.16, 1, 112, 1);
    const vertices = strip.attributes.position;
    for (let i = 0; i < vertices.count; i += 1) {
      const r = vertices.getX(i) + 1.08;
      vertices.setXYZ(
        i,
        r * Math.sin(angle),
        vertices.getY(i) + 0.5,
        r * Math.cos(angle),
      );
    }
    mesh(strip, liquidSlice, section).frustumCulled = false;
  }
  function fieldObject(vertices, color) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices, 3),
    );
    const field = new T.LineSegments(
      geometry,
      new T.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.43,
        depthWrite: false,
      }),
    );
    scene.add(field);
    return field;
  }
  const flux = fieldObject(coilLines(), 0xb3e5ab);
  const poleFlux = fieldObject(dipoleLines(), 0xffa77a);
  const target = v3(0, 0.61, 0),
    projected = v3(0, 0, 0);
  let yaw = 0.46,
    elevation = 0.41,
    zoom = 1,
    top = false,
    isProbe = false;
  let width = 1,
    height = 1,
    lastResonance = "",
    waveK = 1;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function cameraPosition() {
    const vertical = top ? 5.85 : isProbe ? 4.9 : 4.05;
    target.y = top || isProbe ? 1.04 : camera.aspect < 1.5 ? 0.87 : 0.61;
    const fit = Math.max(vertical, 5.85 / camera.aspect);
    const distance = (fit / (2 * Math.tan((16 * Math.PI) / 180))) * zoom;
    const pitch = top ? 1.565 : elevation;
    camera.position.set(
      distance * Math.sin(yaw) * Math.cos(pitch),
      target.y + distance * Math.sin(pitch),
      distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  function setView(overhead) {
    top = overhead;
    onViewChange(top);
  }
  function reset() {
    yaw = 0.46;
    elevation = 0.41;
    zoom = 1;
    setView(false);
  }
  let drag;
  const raycaster = new T.Raycaster(),
    ndc = new T.Vector2(),
    plane = new T.Plane(v3(0, 1, 0), -1.075);
  function hit(x, y) {
    const box = canvas.getBoundingClientRect();
    ndc.set(
      ((x - box.left) / box.width) * 2 - 1,
      1 - ((y - box.top) / box.height) * 2,
    );
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(plane, projected);
  }
  function moveProbe(point) {
    const rad = Math.hypot(point.x, point.z),
      inv = rad > 1.53 ? 1.53 / rad : 1;
    onProbeMove(point.x * inv, point.z * inv);
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag) return;
    const p = hit(event.clientX, event.clientY);
    const magnet =
      isProbe && !event.shiftKey && p && Math.hypot(p.x, p.z) < 2.3;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, magnet };
    canvas.setPointerCapture(event.pointerId);
    if (magnet) moveProbe(p);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.magnet) {
      const p = hit(event.clientX, event.clientY);
      if (p) moveProbe(p);
    } else {
      yaw -= (event.clientX - drag.x) * 0.008;
      if (top) {
        elevation = 1.43;
        setView(false);
      }
      elevation = clamp(
        elevation + (event.clientY - drag.y) * 0.007,
        0.13,
        1.46,
      );
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      zoom = clamp(zoom * Math.exp(event.deltaY * 0.001), 0.69, 1.65);
    },
    { passive: false },
  );
  canvas.addEventListener("keydown", (event) => {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "+",
        "=",
        "-",
        "Home",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    if (event.key === "Home") {
      reset();
      return;
    }
    if (event.key === "ArrowLeft") yaw -= 0.09;
    if (event.key === "ArrowRight") yaw += 0.09;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      if (top) {
        elevation = 1.43;
        setView(false);
      }
      elevation = clamp(
        elevation + (event.key === "ArrowUp" ? 0.07 : -0.07),
        0.13,
        1.46,
      );
    }
    if (["+", "=", "-"].includes(event.key))
      zoom = clamp(zoom * (event.key === "-" ? 1.08 : 0.92), 0.69, 1.65);
  });
  const scaleElement = document.querySelector(".scale i");
  let lastScale = 0;
  return {
    reset,
    toggleView: () => setView(!top),
    draw(s, options) {
      isProbe = options.probe;
      cut.value = Number(options.cutaway);
      section.visible = options.cutaway;
      plate.visible = !options.cutaway;
      probe.visible = isProbe;
      probe.position.set(
        options.x,
        2.05 + Math.max(0, s.height / mmPerUnit - 0.72),
        options.z,
      );
      flux.visible = options.lines && !isProbe && s.induction > 0.1;
      poleFlux.visible = options.lines && isProbe && s.induction > 0.1;
      poleFlux.position.copy(probe.position);
      poleFlux.position.y -= 0.18;
      poleFlux.scale.setScalar(2.1);
      uniforms.amp.value = s.height / mmPerUnit;
      uniforms.wave.value = s.wave / mmPerUnit;
      uniforms.ring.value = s.ring / mmPerUnit;
      uniforms.k.value = (critical(s.tension).k * mmPerUnit) / 1000;
      if (s.frequency > 0) {
        const key = [s.frequency, Math.round(s.field * 2), s.tension].join("/");
        if (key !== lastResonance) {
          waveK =
            (resonantK(s.frequency, 0.74 * s.field, s.tension) * mmPerUnit) /
            1000;
          lastResonance = key;
        }
      }
      uniforms.waveK.value = waveK;
      uniforms.ringPhase.value = s.ringPhase;
      uniforms.probeOn.value = Number(isProbe);
      uniforms.magnet.value.set(options.x, options.z);
      cameraPosition();
      const scale = Math.round(
        (height * 10) /
          mmPerUnit /
          (2 *
            camera.position.distanceTo(target) *
            Math.tan((16 * Math.PI) / 180)),
      );
      if (lastScale !== scale) {
        scaleElement.style.width = scale + "px";
        lastScale = scale;
      }
      renderer.render(scene, camera);
    },
  };
}
