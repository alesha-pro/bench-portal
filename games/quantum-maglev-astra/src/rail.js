import * as T from "../vendor/three.js";
import {
  TAU,
  vec,
  at,
  railFrame,
  Batch,
  surface,
  mesh,
  clamp,
  milledBox,
  canvasTexture,
} from "./geometry.js";
import {
  black,
  steel,
  chrome,
  copper,
  brass,
  mint,
  amber,
  rubber,
  contactShadows,
} from "./bench.js";

const railBed = surface(0x35413f, 0.86, 0.29);
const blocks = [0xa4b4b3, 0x72847f, 0x9daaa4, 0x687d7a].map((c) =>
  surface(c, 0.85, 0.27),
);
const centerBlocks = [0x334641, 0x475b54].map((c) => surface(c, 0.73, 0.34));
const grain = canvasTexture(192, 128, (c) => {
  c.fillStyle = "#b7b7b7";
  c.fillRect(0, 0, 192, 128);
  let seed = 72;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 1800; i++) {
    const l = Math.round(50 + r() * 170);
    c.fillStyle = "rgba(" + l + "," + l + "," + l + ",.32)";
    c.fillRect(r() * 192, r() * 128, r() * 66 + 0.5, 0.38 + r() * 0.4);
  }
});
grain.colorSpace = T.NoColorSpace;
for (const metal of [...blocks, ...centerBlocks]) {
  metal.roughness = 0.45;
  metal.roughnessMap = grain;
  metal.bumpMap = grain;
  metal.bumpScale = 0.0008;
}
function ribbon(group, frames, section, material) {
  const vertices = [],
    idx = [];
  for (let j = 0; j < section.length; j++) {
    const k = (j + 1) % section.length,
      start = vertices.length / 3;
    for (const f of frames) {
      for (const s of [section[j], section[k]]) {
        const v = at(f, ...s);
        vertices.push(v.x, v.y, v.z);
      }
    }
    for (let i = 0; i < frames.length - 1; i++) {
      let a = start + i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(group, g, material);
}
function strip(group, frames, x, y, w, h, m) {
  return ribbon(
    group,
    frames,
    [
      [x - w, y + h],
      [x + w, y + h],
      [x + w, y - h],
      [x - w, y - h],
    ],
    m,
  );
}
function fieldLines(group, kind) {
  const pos = [],
    colors = [];
  function seg(a, b, color, brightness) {
    pos.push(...a.toArray(), ...b.toArray());
    const c = new T.Color(color).multiplyScalar(brightness);
    colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
  }
  for (let j = 0; j < 57; j++) {
    const f = railFrame(kind, j / 57);
    for (const side of [-1, 1])
      for (const level of [0, 1]) {
        let prev;
        const spread = 0.39 + level * 0.19;
        for (let i = 0; i <= 28; i++) {
          const a = (i / 28) * TAU;
          const p = at(
            f,
            side * (0.27 + spread * Math.cos(a)),
            Math.sin(a) * (0.59 + level * 0.32),
            0.08 * Math.sin(a),
          );
          if (prev)
            seg(prev, p, side < 0 ? 0x67f9d3 : 0x83b8ff, level ? 0.5 : 0.93);
          prev = p;
        }
      }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const lines = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  lines.visible = false;
  group.add(lines);
  return lines;
}
export function makeRail(kind, scene) {
  const root = new T.Group();
  scene.add(root);
  const batch = new Batch(root),
    steps = 224,
    frames = Array.from({ length: steps + 1 }, (_, i) =>
      railFrame(kind, i / steps),
    );
  const deck = ribbon(
    root,
    frames,
    [
      [-0.52, 0.05],
      [-0.47, 0.114],
      [0.47, 0.114],
      [0.52, 0.05],
      [0.52, -0.05],
      [0.47, -0.114],
      [-0.47, -0.114],
      [-0.52, -0.05],
    ],
    railBed,
  );
  for (const s of [-1, 1]) {
    strip(root, frames, s * 0.521, 0.051, 0.016, 0.019, copper);
    strip(root, frames, s * 0.521, -0.051, 0.016, 0.019, copper);
    strip(root, frames, s * 0.529, 0, 0.009, 0.024, mint);
    for (const face of [-1, 1]) {
      strip(root, frames, s * 0.45, face * 0.141, 0.032, 0.03, chrome);
      strip(root, frames, s * 0.397, face * 0.152, 0.017, 0.008, mint);
    }
  }
  const n = kind === "helix" ? 163 : 144;
  for (let i = 0; i < n; i++) {
    const f = railFrame(kind, (i + 0.5) / n),
      len = railFrame(kind, (i + 1) / n).p.distanceTo(railFrame(kind, i / n).p);
    if (i % 8 < 2) {
      for (const side of [-1, 1]) {
        const p = at(f, side * 0.537, 0);
        batch.put(blockGeometry, brass, p, vec(0.031, 0.132, len * 0.43), f.q);
      }
    }
    for (const face of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        const p = at(f, j * 0.255, 0.13 * face);
        const material =
          j === 0
            ? i % 12 === 0
              ? brass
              : centerBlocks[i % 2]
            : blocks[(Math.floor(i / 2) + j + 5) % 4];
        batch.put(
          blockGeometry,
          material,
          p,
          vec(0.236, 0.047, len * 0.84),
          f.q,
        );
        if (j === 0 && i % 3 === 0) {
          const mark = at(f, 0, 0.158 * face);
          batch.put(
            blockGeometry,
            i % 12 === 0 ? black : brass,
            mark,
            vec(0.118, 0.006, 0.015),
            f.q,
          );
        }
      }
      if (i % 4 === 0) {
        for (let s of [-1, 1]) {
          const p = at(f, s * 0.452, 0.177 * face);
          batch.put(boltGeometry, black, p, vec(0.023, 0.008, 0.023), f.q);
        }
      }
    }
  }
  // Safety magnets beneath an inverted specimen catch a quenched sample.
  const safetyFrames = frames.map((f) => {
    const z = f.z.clone().setY(0).normalize(),
      y = vec(0, 1, 0),
      x = y.clone().cross(z);
    return { p: f.p.clone().setY(0.25), x, y, z };
  });
  const catchRail = strip(root, safetyFrames, 0, 0, 0.31, 0.055, black);
  for (let s of [-1, 1])
    strip(root, safetyFrames, s * 0.25, 0.065, 0.04, 0.025, steel);
  const supports = kind === "helix" ? 11 : 10,
    patches = [];
  for (let i = 0; i < supports; i++) {
    const u = (i + 0.36) / supports,
      f = railFrame(kind, u);
    const side = f.y.y >= 0 ? 1 : -1;
    const mount = at(f, 0, -side * 0.14),
      x = mount.x,
      z = mount.z,
      h = mount.y;
    // Offset stanchions on the helical rail leave its lower running face clear.
    const out = vec(x, 0, z)
      .normalize()
      .multiplyScalar(kind === "helix" ? 1.05 : 0.64);
    const foot = vec(x + out.x, 0, z + out.z);
    patches.push([foot.x, foot.z, 1.04, 0.87]);
    batch.cyl(rubber, foot.x, 0.06, foot.z, 0.25, 0.08);
    batch.cyl(steel, foot.x, 0.15, foot.z, 0.2, 0.14);
    batch.cyl(
      black,
      foot.x,
      h * 0.42 + 0.06,
      foot.z,
      0.112,
      Math.max(0.15, h * 0.81),
    );
    batch.cyl(steel, foot.x, h * 0.72, foot.z, 0.079, Math.max(0.15, h * 0.46));
    batch.cyl(brass, foot.x, h * 0.48, foot.z, 0.134, 0.11);
    const top = foot.clone().setY(h);
    batch.rod(steel, top, mount, 0.083);
    batch.rod(black, foot.clone().setY(h * 0.6), mount, 0.054);
    batch.cyl(black, foot.x, h, foot.z, 0.13, 0.16);
    batch.cyl(chrome, foot.x, h + 0.085, foot.z, 0.065, 0.032);
    for (let j = 0; j < 3; j++) {
      const a = (j * TAU) / 3;
      batch.cyl(
        black,
        foot.x + 0.15 * Math.cos(a),
        0.23,
        foot.z + 0.15 * Math.sin(a),
        0.029,
        0.016,
      );
    }
    if (i % 3 === 0) {
      const light = at(f, 0.46, 0.18 * side);
      batch.cyl(amber, light.x, light.y, light.z, 0.039, 0.019, f.q);
    }
  }
  batch.finish();
  contactShadows(root, patches);
  const lines = fieldLines(root, kind);
  const lengths = [0];
  for (let i = 1; i < frames.length; i++)
    lengths.push(lengths[i - 1] + frames[i].p.distanceTo(frames[i - 1].p));
  const length = lengths.at(-1);
  function parameter(distance) {
    const lap = Math.floor(distance / length),
      d = clamp(distance - lap * length, 0, length);
    let left = 0,
      right = steps;
    while (right - left > 1) {
      let mid = (left + right) >> 1;
      if (lengths[mid] <= d) left = mid;
      else right = mid;
    }
    return (
      lap +
      (left + (d - lengths[left]) / (lengths[right] - lengths[left])) / steps
    );
  }
  return {
    root,
    lines,
    length,
    parameter,
    frames,
    kind,
    collision: [deck, catchRail],
  };
}
const blockGeometry = milledBox(0.095),
  boltGeometry = new T.CylinderGeometry(1, 1, 1, 6);
