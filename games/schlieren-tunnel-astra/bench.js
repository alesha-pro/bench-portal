import * as T from "./assets/three.js";
import {
  WIDTH,
  HEIGHT,
  DEG,
  nozzleRadius,
  profile,
  NOZZLE_EXIT,
} from "./physics.js";
import { makeOptics } from "./optics.js";

const vec = (x, y, z) => new T.Vector3(x, y, z);
const metal = (color, roughness = 0.29, metalness = 0.84) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
function part(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function box(parent, w, h, d, mat, x, y, z) {
  return part(parent, new T.BoxGeometry(w, h, d), mat, x, y, z);
}
function cylinder(parent, r1, r2, length, mat, a, b, sides = 48) {
  const axis = b.clone().sub(a),
    center = b.clone().add(a).multiplyScalar(0.5);
  const m = part(
    parent,
    new T.CylinderGeometry(r2, r1, length ?? axis.length(), sides),
    mat,
    ...center.toArray(),
  );
  m.quaternion.setFromUnitVectors(vec(0, 1, 0), axis.normalize());
  return m;
}
function rod(p, a, b, r, m, sides = 16) {
  return cylinder(p, r, r, null, m, vec(...a), vec(...b), sides);
}
function axial(p, x, len, r1, r2, mat, y = 0, z = 0, sides = 72) {
  return cylinder(
    p,
    r1,
    r2,
    len,
    mat,
    vec(x - len / 2, y, z),
    vec(x + len / 2, y, z),
    sides,
  );
}
function label(p, text, w, h, x, y, z, ink = "#bdcbd1", bg = "#1a242c") {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = ink;
  ctx.font = "bold 59px monospace";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 18, 52);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return part(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex }),
    x,
    y,
    z,
  );
}
// Combine stationary parts sharing a material into a single draw call.
function batch(group) {
  group.updateMatrixWorld(true);
  const batches = new Map();
  for (const mesh of [...group.children]) {
    if (!mesh.isMesh) continue;
    const geo = mesh.geometry.index
      ? mesh.geometry.toNonIndexed()
      : mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrix);
    if (!batches.has(mesh.material))
      batches.set(mesh.material, { position: [], normal: [], uv: [] });
    const dest = batches.get(mesh.material);
    for (const key of Object.keys(dest)) {
      const a = geo.attributes[key];
      if (a) dest[key].push(a.array);
    }
    geo.dispose();
    mesh.geometry.dispose();
    group.remove(mesh);
  }
  for (const [mat, attrs] of batches) {
    const geo = new T.BufferGeometry();
    for (const [name, arrays] of Object.entries(attrs)) {
      if (!arrays.length) continue;
      const dst = new Float32Array(
        arrays.reduce((sum, a) => sum + a.length, 0),
      );
      let i = 0;
      for (const a of arrays) {
        dst.set(a, i);
        i += a.length;
      }
      geo.setAttribute(name, new T.BufferAttribute(dst, name === "uv" ? 2 : 3));
    }
    part(group, geo, mat);
  }
}
function environment() {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext("2d"),
    grad = ctx.createLinearGradient(0, 0, 0, 384);
  for (const [p, color] of [
    [0, "#a9c8e0"],
    [0.34, "#5b7184"],
    [0.48, "#2d373e"],
    [0.54, "#071013"],
    [0.75, "#304052"],
    [1, "#060c10"],
  ])
    grad.addColorStop(p, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 384);
  for (const [x, y, w, h, col] of [
    [12, 65, 254, 34, "#fcf1d4"],
    [314, 100, 120, 8, "#f3f9ff"],
    [508, 90, 230, 62, "#c5e1fd"],
    [35, 229, 138, 9, "#ecad6b"],
    [402, 206, 136, 5, "#d4e4ec"],
    [452, 3, 34, 165, "#37434b"],
    [174, 267, 270, 11, "#a6bbca"],
  ]) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.mapping = T.EquirectangularReflectionMapping;
  return tex;
}
function tunnel(m) {
  const p = new T.Group();
  for (const sign of [-1, 1]) {
    const base = sign * 3.78;
    axial(p, base, 0.49, 1.53, 1.53, m.dark);
    axial(p, base - sign * 0.2, 0.15, 1.57, 1.57, m.steel);
    axial(p, base + sign * 0.25, 0.16, 1.55, 1.55, m.silver);
    axial(
      p,
      sign * 4.45,
      0.76,
      sign < 0 ? 1.04 : 1.32,
      sign < 0 ? 1.32 : 1.04,
      m.steel,
    );
    axial(p, sign * 4.94, 0.35, 1.04, 1.04, m.dark);
    for (let i = 0; i < 12; i++) {
      const x = base + sign * (0.36 + i * 0.066);
      const r = 1.37 - i * 0.029;
      axial(p, x, 0.025, r, r, m.dark);
    }
    for (let i = 0; i < 18; i++) {
      const a = (i * 2 * Math.PI) / 18;
      axial(
        p,
        base - sign * 0.306,
        0.1,
        0.085,
        0.085,
        m.bolt,
        1.43 * Math.sin(a),
        1.43 * Math.cos(a),
        6,
      );
    }
    for (const z of [-0.74, 0.74]) {
      box(p, 0.29, 3.0, 0.22, m.steel, sign * 3.56, 0, z);
      box(p, 0.055, 2.76, 0.04, m.light, sign * 3.46, 0, z + 0.12);
      for (const y of [-1.31, 0, 1.31]) {
        rod(
          p,
          [sign * 3.56, y, z + 0.09],
          [sign * 3.56, y, z + 0.17],
          0.075,
          m.bolt,
          6,
        );
        rod(
          p,
          [sign * 3.56, y, z + 0.16],
          [sign * 3.56, y, z + 0.175],
          0.027,
          m.dark,
          6,
        );
      }
    }
    for (const z of [-0.6, 0.6]) {
      box(p, 0.4, 0.58, 0.39, m.dark, sign * 3.61, -1.68, z);
      box(p, 0.68, 0.15, 0.69, m.steel, sign * 3.61, -2.01, z);
      box(p, 0.56, 0.09, 0.56, m.black, sign * 3.61, -2.12, z);
    }
  }
  for (const y of [-1.46, 1.46]) {
    for (const z of [-0.74, 0.74]) {
      box(p, 7.3, 0.13, 0.15, m.steel, 0, y, z);
      box(p, 7.1, 0.033, 0.032, m.silver, 0, y + 0.052, z + 0.085);
      box(p, 7.12, 0.026, 0.07, m.black, 0, y - 0.095, z);
      rod(
        p,
        [-3.6, y + 0.022, z - 0.18],
        [3.6, y + 0.022, z - 0.18],
        0.049,
        m.bolt,
      );
      for (let i = 0; i <= 12; i++) {
        const x = (i - 6) * 0.547;
        rod(p, [x, y, z + 0.072], [x, y, z + 0.1], 0.031, m.black, 6);
      }
    }
    box(p, 7.04, 0.032, 1.39, m.quartz, 0, y * 0.952, 0);
  }
  box(p, 7.0, 2.67, 0.012, m.glass, 0, 0, 0.68);
  for (let i = 0; i < 55; i++) {
    const x = (i - 27) * 0.119,
      h = i % 5 === 2 ? 0.06 : 0.03;
    box(p, 0.009, h, 0.008, m.mark, x, -1.463 + h * 0.35, 0.824);
  }
  box(p, 1.26, 0.18, 0.055, m.black, -2.47, 1.48, 0.815);
  label(p, "WT / SCHLIEREN", 1.18, 0.145, -2.46, 1.48, 0.846);
  for (let i = 0; i < 5; i++)
    box(p, 0.08, 0.062, 0.018, m.amber, -2.99 + i * 0.14, -1.47, 0.84);
  for (const z of [-0.68, 0.68]) box(p, 8.35, 0.14, 0.16, m.dark, 0, -2.19, z);
  batch(p);
  return p;
}
function extrusion(p, points, span, material, bevel = 0.018) {
  const shape = new T.Shape();
  shape.moveTo(...points[0]);
  for (const pt of points.slice(1)) shape.lineTo(...pt);
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 12,
  });
  return part(p, geo, material, 0, 0, -span / 2);
}
function article(id, m) {
  const p = new T.Group();
  if (id === "wedge") {
    extrusion(
      p,
      [
        [-1.56, 0],
        [-0.4, 0.31],
        [0.76, 0],
        [-0.4, -0.31],
      ],
      1.04,
      m.alloy,
    );
    extrusion(
      p,
      [
        [-1.53, 0],
        [-0.4, 0.295],
        [0.71, 0],
        [-0.4, -0.295],
      ],
      0.022,
      m.face,
      0.006,
    ).position.z = 0.534;
    for (const x of [-0.61, -0.2]) {
      rod(p, [x, 0, 0.54], [x, 0, 0.56], 0.052, m.bolt, 16);
      rod(p, [x, 0, 0.557], [x, 0, 0.564], 0.026, m.black, 6);
    }
    box(p, 0.14, 0.025, 0.016, m.amber, -0.95, 0.02, 0.563);
    for (let i = 0; i < 6; i++)
      box(p, 0.008, 0.025, 0.006, m.mark, -0.68 + i * 0.09, -0.106, 0.566);
  } else if (id === "nozzle") {
    const outline = [];
    for (let i = 0; i <= 36; i++) {
      const x = -2.35 + ((NOZZLE_EXIT + 2.35) * i) / 36;
      outline.push(new T.Vector2(nozzleRadius(x) + 0.115, x));
    }
    for (let i = 36; i >= 0; i--) {
      const x = -2.35 + ((NOZZLE_EXIT + 2.35) * i) / 36;
      outline.push(new T.Vector2(nozzleRadius(x), x));
    }
    const bell = part(p, new T.LatheGeometry(outline, 60), m.alloy);
    bell.rotation.z = -Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const x = -2.32 + i * 0.13;
      axial(
        p,
        x,
        0.055,
        nozzleRadius(x) + 0.14,
        nozzleRadius(x) + 0.14,
        m.bolt,
      );
    }
    rod(p, [-2.27, -0.43, 0], [-2.27, -1.4, 0], 0.064, m.steel);
  } else if (id === "capsule") {
    const points = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      points.push(
        new T.Vector2(
          0.57 * Math.sin((t * Math.PI) / 2),
          -1.03 + 0.384 * (1 - Math.cos((t * Math.PI) / 2)),
        ),
      );
    }
    const shield = part(p, new T.LatheGeometry(points, 64), m.bronze);
    shield.rotation.z = -Math.PI / 2;
    axial(p, -0.275, 0.74, 0.573, 0.17, m.alloy);
    for (let i = 0; i < 5; i++) {
      const x = -0.63 + i * 0.105;
      axial(p, x, 0.023, 0.579 - i * 0.057, 0.571 - i * 0.057, m.dark);
    }
    axial(p, 0.8, 1.47, 0.065, 0.083, m.bolt);
  } else {
    for (const [cx, cy] of [
      [-0.53, 0.28],
      [-0.13, -0.28],
    ]) {
      const pts = [];
      for (let i = 0; i <= 44; i++) {
        const t = -1 + i / 22;
        pts.push([cx + 0.96 * t, cy + profile("buffet", t)]);
      }
      for (let i = 43; i > 0; i--) {
        const t = -1 + i / 22;
        pts.push([cx + 0.96 * t, cy - profile("buffet", t)]);
      }
      extrusion(p, pts, 1.05, m.alloy, 0.008);
    }
    for (const z of [-0.37, 0.37])
      rod(p, [-0.5, 0.27, z], [-0.23, -0.29, z], 0.037, m.bolt);
  }
  if (id !== "nozzle")
    rod(p, [-0.34, 0, -0.34], [-0.34, 0, -0.91], 0.088, m.steel);
  batch(p);
  return p;
}
function opticalBench(m) {
  const p = new T.Group();
  box(p, 12.3, 0.25, 9.1, m.dark, 0, -2.45, 0);
  box(p, 12.18, 0.06, 9.0, m.steel, 0, -2.29, 0);
  for (let i = -10; i <= 10; i++)
    for (let j = -7; j <= 7; j++) {
      if (Math.abs(i) < 7 && Math.abs(j) < 2) continue;
      rod(
        p,
        [i * 0.55, -2.266, j * 0.55],
        [i * 0.55, -2.251, j * 0.55],
        0.047,
        m.black,
        8,
      );
    }
  const m1 = vec(-0.55, 0, 2.92),
    m2 = vec(0.55, 0, -2.92);
  const source = vec(-3.85, 0.17, 1.93),
    edge = vec(3.85, 0.17, -1.93);
  for (const [center, input, output] of [
    [m1, source, m2],
    [m2, m1, edge],
  ]) {
    const n = input
      .clone()
      .sub(center)
      .normalize()
      .add(output.clone().sub(center).normalize())
      .normalize();
    const outline = [];
    for (let i = 0; i <= 26; i++) {
      const r = (0.78 * i) / 26;
      outline.push(new T.Vector2(r, 0.15 * r * r));
    }
    const mirror = part(
      p,
      new T.LatheGeometry(outline, 64),
      m.mirror,
      ...center.toArray(),
    );
    mirror.quaternion.setFromUnitVectors(vec(0, 1, 0), n);
    const rim = part(
      p,
      new T.TorusGeometry(0.79, 0.048, 12, 64),
      m.bronze,
      ...center.clone().addScaledVector(n, 0.091).toArray(),
    );
    rim.quaternion.setFromUnitVectors(vec(0, 0, 1), n);
    rod(
      p,
      [center.x, -2.22, center.z],
      [center.x, -0.45, center.z],
      0.095,
      m.bolt,
    );
    box(p, 0.65, 0.17, 0.61, m.black, center.x, -2.16, center.z);
  }
  for (const [v, mat] of [
    [source, m.amber],
    [edge, m.light],
  ]) {
    box(p, 0.43, 0.53, 0.48, m.dark, ...v.toArray());
    box(
      p,
      0.09,
      0.36,
      0.41,
      mat,
      v.x + (v === source ? 0.23 : -0.23),
      v.y,
      v.z,
    );
    rod(p, [v.x, -2.21, v.z], [v.x, -0.12, v.z], 0.066, m.steel);
    box(p, 0.48, 0.13, 0.46, m.black, v.x, -2.19, v.z);
  }
  for (const [a, b, r1, r2, mat] of [
    [source, m1, 0.03, 0.48, m.goldBeam],
    [m1, m2, 0.48, 0.48, m.blueBeam],
    [m2, edge, 0.48, 0.02, m.goldBeam],
  ]) {
    cylinder(p, r1, r2, null, mat, a, b);
    for (const y of [-0.3, 0.3])
      rod(
        p,
        [a.x, a.y + y * r1, a.z],
        [b.x, b.y + y * r2, b.z],
        0.008,
        m.ray,
        8,
      );
  }
  batch(p);
  return p;
}
export function createBench(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x081116, 0);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(28, 1, 0.1, 80);
  scene.environment = environment();
  scene.environmentIntensity = 0.91;
  scene.add(new T.HemisphereLight(0xe9f2ff, 0x303236, 1.28));
  const key = new T.DirectionalLight(0xffe2bc, 2.05);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const fill = new T.DirectionalLight(0xb0dfff, 1.5);
  fill.position.set(3, 2, -4);
  scene.add(fill);
  const transparent = (color, opacity, add = false) =>
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: T.DoubleSide,
      ...(add ? { blending: T.AdditiveBlending } : {}),
    });
  const m = {
    steel: metal(0x687785, 0.28),
    silver: metal(0xbac8cb, 0.19),
    bolt: metal(0xb4a38e, 0.24),
    face: metal(0x9da7a6, 0.37, 0.6),
    dark: metal(0x303b43, 0.35),
    black: metal(0x131d23, 0.44, 0.57),
    alloy: metal(0xd1c3a5, 0.24),
    bronze: metal(0xa77955, 0.25),
    mirror: metal(0xcddce9, 0.07, 0.98),
    light: new T.MeshBasicMaterial({ color: 0xa3c0c8 }),
    amber: new T.MeshBasicMaterial({ color: 0xffb06a }),
    mark: new T.MeshBasicMaterial({ color: 0xb0bcc2 }),
    quartz: transparent(0x97c8d6, 0.12),
    glass: transparent(0x86c8e3, 0.026),
    goldBeam: transparent(0xffac49, 0.14, true),
    blueBeam: transparent(0x769fe0, 0.13, true),
    ray: transparent(0xe4ba77, 0.6, true),
  };
  m.mirror.side = T.DoubleSide;
  const optics = makeOptics(scene);
  scene.add(tunnel(m));
  const bench = opticalBench(m);
  scene.add(bench);
  bench.visible = false;
  const models = ["wedge", "nozzle", "capsule", "buffet"].map((id) =>
    article(id, m),
  );
  for (const model of models) scene.add(model);
  const plume = new T.Group(),
    cells = new T.Group();
  plume.add(cells);
  scene.add(plume);
  const amberShell = transparent(0xffae57, 0.16, true),
    blueShell = transparent(0x7bacf5, 0.12, true);
  const hotDisk = transparent(0xffce89, 0.36, true);
  const outlet = new T.Plane(vec(-1, 0, 0), 3.54);
  renderer.localClippingEnabled = true;
  for (const mat of [amberShell, blueShell, hotDisk])
    mat.clippingPlanes = [outlet];
  for (let i = 0; i < 7; i++) {
    axial(cells, i + 0.25, 0.5, 0.33, 0.045, amberShell);
    axial(cells, i + 0.75, 0.5, 0.045, 0.33, blueShell);
    axial(cells, i + 0.5, 0.012, 0.089, 0.089, hotDisk);
  }
  batch(cells);
  cells.position.x = NOZZLE_EXIT;
  let cameraView = "section",
    yaw = 0.22,
    pitch = 0.19,
    zoom = 1,
    pointer,
    distance,
    targetY;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function place() {
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const isBench = cameraView === "bench";
    distance =
      (Math.max(isBench ? 11.1 : 4.85, (isBench ? 14.0 : 10.0) / aspect) /
        (2 * Math.tan(14 * DEG))) *
      zoom;
    targetY = isBench ? -1.65 : -0.18;
    camera.position.set(
      distance * Math.sin(yaw) * Math.cos(pitch),
      targetY + distance * Math.sin(pitch),
      distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, targetY, 0);
  }
  function view(id) {
    cameraView = id;
    bench.visible = id === "bench";
    yaw = id === "bench" ? 0.47 : 0.22;
    pitch = id === "bench" ? 0.65 : 0.19;
    zoom = 1;
    place();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
    renderer.setSize(w, h, false);
    place();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    pointer = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointer) return;
    yaw = Math.max(
      -1.25,
      Math.min(1.25, yaw - (e.clientX - pointer[0]) * 0.006),
    );
    pitch = Math.max(
      -0.3,
      Math.min(1.24, pitch + (e.clientY - pointer[1]) * 0.006),
    );
    pointer = [e.clientX, e.clientY];
    place();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(type, () => {
      pointer = null;
    });
  function magnify(factor) {
    zoom = Math.max(0.66, Math.min(1.65, zoom * factor));
    place();
  }
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      magnify(Math.exp(e.deltaY * 0.003));
    },
    { passive: false },
  );
  canvas.addEventListener("keydown", (e) => {
    const keys = {
      ArrowLeft: [-0.09, 0],
      ArrowRight: [0.09, 0],
      ArrowUp: [0, 0.07],
      ArrowDown: [0, -0.07],
    };
    if (!keys[e.key]) return;
    e.preventDefault();
    yaw += keys[e.key][0];
    pitch = Math.max(-0.3, Math.min(1.24, pitch + keys[e.key][1]));
    place();
  });
  return {
    optics,
    view,
    magnify,
    reset: () => view(cameraView),
    configure(idx, angle) {
      models.forEach((o, i) => {
        o.visible = i === idx;
        o.rotation.z = angle * DEG;
      });
    },
    plume(idx, mach, angle, guides, mode, mono) {
      plume.visible = idx === 1 && mach > 1 && guides;
      if (!plume.visible) return;
      plume.rotation.z = angle * DEG;
      cells.scale.x = Math.max(0.34, 1.47 * 0.61 * Math.sqrt(mach * mach - 1));
      amberShell.color.setHex(mono || mode === 1 ? 0xdedede : 0xffae57);
      blueShell.color.setHex(mono || mode === 1 ? 0x999999 : 0x7bacf5);
      hotDisk.color.setHex(mono || mode === 1 ? 0xffffff : 0xffce89);
    },
    render(time) {
      optics.uniforms.clock.value = reduced ? 0 : time;
      renderer.render(scene, camera);
    },
  };
}
