import * as T from "three";
import { randomSequence, v, tau, mesh, wire, sphere, metal, luminous } from "./materials.js";

function mossSurface() {
  const rand = randomSequence(26515),
    size = 256,
    c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#68794d";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 9700; i += 1) {
    const x = rand() * size,
      y = rand() * size,
      r = 0.3 + rand() * 2.8;
    const shade = Math.floor(78 + rand() * 132);
    ctx.fillStyle =
      "rgb(" + shade + "," + Math.min(255, shade + 14) + "," + Math.floor(shade * 0.72) + ")";
    ctx.beginPath();
    ctx.ellipse(x, y, r, 0.4 + r * 0.53, rand() * 3.14, 0, tau);
    ctx.fill();
  }
  const texture = new T.CanvasTexture(c);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.anisotropy = 4;
  texture.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    map: texture,
    bumpMap: texture,
    bumpScale: 0.026,
    vertexColors: true,
    roughness: 0.88,
  });
}

export function plantDeck(root) {
  const rand = randomSequence(31248);
  const positions = [],
    colors = [];
  const leafMat = new T.MeshStandardMaterial({
    color: 0xadc59a,
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.76,
    metalness: 0.025,
  });
  const moss = mossSurface();
  const stem = metal(0x506e37, 0.55, 0.18);
  const pebble = metal(0x414a42, 0.57, 0.14);
  const soil = metal(0x2f3121, 0.98, 0.02);
  const spores = luminous(0xbefaa4, 0.72);
  const amber = luminous(0xf5b66e, 0.36);
  const mossPalette = [0x3e6137, 0x4a7438, 0x5e7938, 0x3b5d3c, 0x4d6439, 0x687a40].map(
    (c) => new T.Color(c),
  );
  const leaves = [0x286043, 0x42834d, 0x71964b, 0x90a85e, 0x417044, 0x599557].map(
    (c) => new T.Color(c),
  );
  function triangle(a, b, c, color, k = 1) {
    positions.push(...a.toArray(), ...b.toArray(), ...c.toArray());
    for (const f of [0.85, 1.12, 1]) colors.push(color.r * k * f, color.g * k * f, color.b * k * f);
  }
  function blade(base, tip, width, color) {
    const dir = tip.clone().sub(base);
    const side = v(-dir.z, 0, dir.x).normalize().multiplyScalar(width);
    const mid = base.clone().lerp(tip, 0.46);
    const crease = mid.clone();
    crease.y += width * 0.4;
    const l = mid.clone().add(side),
      r = mid.clone().sub(side);
    triangle(base, l, crease, color, 0.86);
    triangle(l, tip, crease, color, 0.96);
    triangle(crease, tip, r, color, 1.08);
    triangle(base, crease, r, color, 1.02);
  }
  function fern(x, y, z, size, hue) {
    const fronds = 7 + Math.floor(rand() * 3);
    for (let j = 0; j < fronds; j += 1) {
      const angle = (j * tau) / fronds + rand() * 0.35;
      const axis = v(Math.cos(angle), 0, Math.sin(angle)),
        side = v(-axis.z, 0, axis.x);
      const length = size * (0.68 + rand() * 0.44);
      const arch = 0.6 + rand() * 0.58;
      const at = (t) =>
        v(x, y + length * (Math.sin(t * 2.05) * arch + 0.07 * t), z).addScaledVector(
          axis,
          length * t * 0.76,
        );
      const center = leaves[(hue + (j % 2)) % leaves.length];
      for (let k = 0; k < 9; k += 1) {
        const t = 0.06 + k * 0.095,
          base = at(t),
          next = at(t + 0.095);
        blade(base, next, 0.008, center);
        const span =
          length * 0.24 * (0.15 + Math.pow(Math.sin(Math.PI * (t + 0.06)), 0.78)) * (1 - t * 0.2);
        for (const sign of [-1, 1]) {
          const tip = base
            .clone()
            .addScaledVector(side, sign * span)
            .addScaledVector(axis, 0.12 * length);
          tip.y += length * (0.05 + 0.08 * t);
          blade(base, tip, span * 0.19, center);
        }
      }
      blade(at(0.86), at(1.03), length * 0.044, center);
    }
  }
  function broadleaf(x, y, z, size) {
    for (let j = 0; j < 6; j += 1) {
      const angle = j * 1.05 + rand() * 0.5,
        l = size * (0.56 + 0.45 * rand());
      const axis = v(Math.cos(angle), 0, Math.sin(angle));
      const start = v(x, y, z),
        base = start.clone().addScaledVector(axis, l * 0.14);
      base.y += l * 0.4;
      const tip = base.clone().addScaledVector(axis, l * 0.65);
      tip.y += l * 0.52;
      const shade = leaves[(Math.floor(rand() * 3) + 2) % leaves.length];
      blade(start, base, 0.012, shade);
      blade(base, tip, l * 0.16, shade);
      const vein = base.clone().lerp(tip, 0.83);
      vein.y += 0.012;
      blade(base, vein, 0.009, leaves[3]);
    }
  }
  function mound(x, y, z, rx, ry, rz) {
    const geo = new T.IcosahedronGeometry(1, 3);
    const p = geo.attributes.position,
      normals = geo.attributes.normal,
      rgb = [];
    const hue = Math.floor(rand() * mossPalette.length);
    for (let i = 0; i < p.count; i += 3) {
      for (let j = 0; j < 3; j += 1) {
        const ix = i + j,
          a = p.getX(ix),
          b = p.getY(ix),
          c = p.getZ(ix);
        const noise = Math.sin(a * 11 + c * 15 + b * 8) * Math.sin(a * 5 + c * 9);
        const ripple = 1 + 0.08 * noise;
        p.setXYZ(ix, a * rx * ripple, b * ry * ripple, c * rz * ripple);
        const normal = v(a / rx, b / ry, c / rz).normalize();
        normals.setXYZ(ix, normal.x, normal.y, normal.z);
        const tint = mossPalette[hue];
        const factor = 0.66 + 0.33 * b + 0.19 * noise;
        rgb.push(tint.r * factor, tint.g * factor, tint.b * factor);
      }
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    mesh(root, geo, moss, x, y, z);
    for (let i = 0; i < 140; i += 1) {
      const a = rand() * tau,
        d = Math.sqrt(rand()) * 0.98;
      const pos = v(
        x + Math.cos(a) * d * rx,
        y + Math.sqrt(1 - d * d) * ry,
        z + Math.sin(a) * d * rz,
      );
      const tip = pos
        .clone()
        .add(v((rand() - 0.5) * 0.025, 0.019 + rand() * 0.049, (rand() - 0.5) * 0.025));
      const base = pos.clone().add(v(0.009, 0, 0.004));
      triangle(pos, base, tip, mossPalette[Math.floor(rand() * mossPalette.length)], 1.1);
    }
  }
  const height = (x) => 0.41 + 0.085 * (1 + Math.cos(x * 1.8));
  for (let i = 0; i < 53; i += 1) {
    const x = -3.06 + rand() * 6.08,
      z = 0.6 + rand() * 0.93,
      y = height(x);
    sphere(root, soil, x, y - 0.09, z, 0.22 + rand() * 0.25, 0.12, 0.17 + rand() * 0.18);
    mound(x, y + 0.015, z, 0.19 + rand() * 0.28, 0.1 + rand() * 0.12, 0.16 + rand() * 0.18);
  }
  for (let j = 0; j < 40; j += 1) {
    const x = -3 + rand() * 5.98,
      z = 0.69 + rand() * 0.78;
    const size = 0.27 + rand() * 0.37 + (x < -2.57 || x > 2.63 ? 0.3 : 0);
    if (j % 5 === 0) broadleaf(x, height(x) + 0.08, z, size);
    else fern(x, height(x) + 0.1, z, size, Math.floor(rand() * leaves.length));
  }
  for (let i = 0; i < 83; i += 1) {
    const x = -3 + 6 * rand(),
      z = 0.9 + rand() * 0.61,
      y = height(x) + 0.15;
    if (i % 4 === 0) {
      const r = 0.045 + rand() * 0.09;
      sphere(root, pebble, x, y - 0.04, z, r, r * 0.66, r * 0.79);
    } else {
      const h = 0.035 + 0.14 * rand(),
        r = 0.013 + rand() * 0.023;
      wire(
        root,
        stem,
        [
          [x, y, z],
          [x + 0.008, y + h * 0.7, z],
          [x + 0.015, y + h, z],
        ],
        0.006,
        4,
        4,
      );
      sphere(root, i % 3 === 0 ? amber : spores, x + 0.015, y + h, z, r, r * 0.58, r);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  mesh(root, geometry, leafMat);
}
