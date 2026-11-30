import * as T from "./assets/three.js";
import { TAU, detector, AXIAL_SCALE } from "./physics.js";

const polar = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
const mixColor = (hex, multiplier) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((c) =>
    Math.min(1, (c / 255) * multiplier),
  );
};

// Batch the complete assembly into one indexed mesh. Each vertex also carries
// the aperture at which the section plane reaches its local azimuth.
class Assembly {
  positions = [];
  normals = [];
  colors = [];
  thresholds = [];
  indices = [];
  section = 0;
  face(a, b, c, d, color) {
    const index = this.positions.length / 3;
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2];
    const vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    for (const p of [a, b, c, d]) {
      this.positions.push(p[0], p[1], p[2] * AXIAL_SCALE);
      this.normals.push(nx / len, ny / len, nz / (len * AXIAL_SCALE));
      this.colors.push(...color);
      const angle = Math.atan2(p[1], p[0]) - 0.73;
      const distance = Math.acos(Math.max(-1, Math.min(1, Math.cos(angle))));
      this.thresholds.push(
        this.section ? distance / (this.section * (0.65 + 0.065 * p[2])) : 5,
      );
    }
    this.indices.push(index, index + 1, index + 2, index, index + 2, index + 3);
  }
  block(p, color) {
    for (const [a, b, c, d] of [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ])
      this.face(p[a], p[b], p[c], p[d], color);
  }
  wedge(r1, r2, a, b, z1, z2, color) {
    this.block(
      [
        polar(r1, a, z1),
        polar(r2, a, z1),
        polar(r2, b, z1),
        polar(r1, b, z1),
        polar(r1, a, z2),
        polar(r2, a, z2),
        polar(r2, b, z2),
        polar(r1, b, z2),
      ],
      color,
    );
  }
  box(x, y, z, w, h, d, color) {
    this.block(
      [
        [-1, -1, -1],
        [1, -1, -1],
        [1, 1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ].map(([i, j, k]) => [x + (i * w) / 2, y + (j * h) / 2, z + (k * d) / 2]),
      color,
    );
  }
  tube(path, r, color, sides = 8) {
    const loops = [];
    const p = path.map((v) => new T.Vector3(...v));
    // Curves in these pipes are either planar or straight. Project the
    // previous cross-section axis to keep the frame continuous at bends.
    let axis = new T.Vector3(0, 1, 0);
    for (let i = 0; i < p.length; i++) {
      const tangent = p[Math.min(i + 1, p.length - 1)]
        .clone()
        .sub(p[Math.max(0, i - 1)])
        .normalize();
      if (Math.abs(axis.dot(tangent)) > 0.96)
        axis =
          Math.abs(tangent.x) < 0.8
            ? new T.Vector3(1, 0, 0)
            : new T.Vector3(0, 0, 1);
      axis.addScaledVector(tangent, -axis.dot(tangent)).normalize();
      const cross = new T.Vector3().crossVectors(tangent, axis);
      loops.push(
        Array.from({ length: sides }, (_, j) =>
          p[i]
            .clone()
            .addScaledVector(axis, r * Math.cos((j / sides) * TAU))
            .addScaledVector(cross, r * Math.sin((j / sides) * TAU))
            .toArray(),
        ),
      );
    }
    for (let i = 1; i < loops.length; i++)
      for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides;
        this.face(
          loops[i - 1][j],
          loops[i - 1][k],
          loops[i][k],
          loops[i][j],
          color,
        );
      }
  }
  ring(radius, z, width, thickness, color, n = 72) {
    for (let i = 0; i < n; i++)
      this.wedge(
        radius,
        radius + thickness,
        (i / n) * TAU,
        ((i + 1) / n) * TAU,
        z - width / 2,
        z + width / 2,
        color,
      );
  }
  geometry() {
    const g = new T.BufferGeometry();
    for (const [k, a, size] of [
      ["position", this.positions, 3],
      ["normal", this.normals, 3],
      ["color", this.colors, 3],
      ["aperture", this.thresholds, 1],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, size));
    g.setIndex(this.indices);
    return g;
  }
}
const col = (s, v = 1) => mixColor(s, v);
const steel = col("#a9c1ca"),
  frame = col("#5c7583"),
  dark = col("#263a47"),
  silver = col("#d3dfe0");
const gold = col("#e5aa55"),
  bronze = col("#9b6744"),
  copper = col("#d27b4e"),
  teal = col("#49bcaf");

function tiled(a, r1, r2, length, sectors, rows, color, gap = 0.03) {
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < sectors; i++) {
      const angle = (i * TAU) / sectors,
        w = TAU / sectors;
      const z = -length + (2 * length * j) / rows;
      const shade = 0.84 + ((i * 7 + j * 13) % 11) * 0.023;
      a.wedge(
        r1,
        r2,
        angle + w * gap,
        angle + w * (1 - gap),
        z + 0.015,
        z + (2 * length) / rows - 0.015,
        col(color, shade),
      );
    }
}
function endcap(a, r1, r2, z, depth, n, bands, colors) {
  const section = a.section;
  for (const sign of [-1, 1])
    for (let j = 0; j < bands; j++)
      for (let i = 0; i < n; i++) {
        const step = (r2 - r1) / bands,
          angle = (i * TAU) / n,
          w = TAU / n;
        a.section = section + (sign === 1 ? (1 - j / bands) * 3.4 : 0);
        a.wedge(
          r1 + j * step + 0.008,
          r1 + (j + 1) * step - 0.008,
          angle + 0.006,
          angle + w - 0.006,
          Math.min(sign * z, sign * (z + depth)),
          Math.max(sign * z, sign * (z + depth)),
          col(colors[j % colors.length], 0.89 + ((i * 7) % 6) * 0.035),
        );
      }
  a.section = section;
}
function tracker(a) {
  a.section = 0;
  a.ring(0.068, 0, 10.7, 0.018, silver, 40);
  for (const sign of [-1, 1]) {
    a.ring(0.087, sign * 4.72, 0.085, 0.093, steel, 36);
    a.ring(0.087, sign * 5.2, 0.08, 0.064, gold, 36);
    for (let j = 0; j < 11; j++)
      a.ring(0.087, sign * (4.23 + j * 0.034), 0.018, 0.035, frame, 32);
  }
  for (const [j, r] of [0.28, 0.46, 0.77, 1.04, 1.26].entries()) {
    a.section = 1.28 + j * 0.18;
    const span = 2.17 + j * 0.12;
    tiled(
      a,
      r,
      r + 0.044,
      span,
      20 + j * 4,
      9,
      j % 2 ? "#719aab" : "#6f8d9b",
      0.085,
    );
    for (const z of [-span, -span * 0.55, 0, span * 0.55, span])
      a.ring(r - 0.012, z, 0.052, 0.081, j < 2 ? gold : copper, 48);
    if (j >= 2) {
      const n = 20 + j * 4,
        pitch = TAU / n;
      for (let i = 0; i < n; i++)
        for (let row = 0; row < 9; row++) {
          const t = i * pitch,
            z = -span + (2 * span * row) / 9,
            length = (2 * span) / 9;
          a.wedge(
            r - 0.021,
            r - 0.008,
            t + pitch * 0.17,
            t + pitch * 0.68,
            z + 0.035,
            z + length - 0.09,
            col(row % 3 === 1 ? "#465e78" : "#435c70"),
          );
          a.wedge(
            r - 0.023,
            r - 0.007,
            t + pitch * 0.21,
            t + pitch * 0.63,
            z + length - 0.077,
            z + length - 0.052,
            gold,
          );
        }
    }
    for (let i = 0; i < 16 + j * 3; i++) {
      const t = (i / (16 + j * 3)) * TAU;
      a.wedge(
        r + 0.045,
        r + 0.055,
        t,
        t + 0.015,
        -span,
        span,
        j % 2 ? steel : gold,
      );
    }
  }
  a.section = 2.19;
  for (let j = 0; j < 45; j++)
    a.ring(
      detector.solenoid.r - 0.035,
      -2.69 + j * 0.122,
      0.038,
      0.035,
      steel,
      52,
    );
}
function calorimeters(a) {
  a.section = 2.45;
  const er = detector.ecal.r,
    hr = detector.hcal.r;
  tiled(a, er, 1.94, 2.76, 64, 14, "#48ae9a");
  // Crystal faces and front-end readout strips.
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * TAU,
      w = TAU / 64;
    for (const sign of [-1, 1]) {
      a.wedge(
        er + 0.055,
        1.89,
        t + 0.013,
        t + w - 0.013,
        sign * 2.76 - 0.012,
        sign * 2.76 + 0.012,
        col("#68c9b0", 0.8 + (i % 4) * 0.08),
      );
    }
    a.wedge(1.941, 1.954, t + 0.006, t + 0.015, -2.74, 2.74, teal);
  }
  for (const z of [-2.79, -1.39, 0, 1.39, 2.79])
    a.ring(1.94, z, 0.055, 0.06, frame);
  endcap(a, 0.19, 1.98, detector.ecal.z / AXIAL_SCALE, 0.11, 48, 5, [
    "#599f98",
    "#65b8a0",
    "#419c91",
  ]);
  a.section = 2.91;
  tiled(a, hr, 2.81, 2.89, 40, 7, "#bd774a", 0.022);
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * TAU,
      w = TAU / 40;
    a.wedge(hr - 0.025, 2.91, t - 0.012, t + 0.012, -2.95, 2.95, frame);
    for (let j = 0; j < 7; j++) {
      const r = hr + 0.045 + j * 0.09;
      for (const sign of [-1, 1])
        a.wedge(
          r,
          r + 0.032,
          t + 0.003,
          t + w - 0.003,
          sign * 2.9 - 0.018,
          sign * 2.9 + 0.018,
          j % 2 ? bronze : gold,
        );
    }
    for (let j = 0; j < 7; j++) {
      const z = -2.84 + j * 0.827;
      a.wedge(
        2.812,
        2.834,
        t + 0.021,
        t + w - 0.021,
        z,
        z + 0.67,
        col("#b16642", 0.85 + 0.09 * (j % 3)),
      );
      a.wedge(
        2.836,
        2.86,
        t + 0.031,
        t + 0.045,
        z + 0.07,
        z + 0.56,
        col("#e4a255"),
      );
    }
  }
  for (const z of [-2.91, -1.45, 0, 1.45, 2.91])
    a.ring(2.82, z, 0.071, 0.105, steel, 80);
  endcap(a, 0.24, 2.86, detector.hcal.z / AXIAL_SCALE, 0.16, 40, 7, [
    "#bd7246",
    "#ce874f",
    "#b46e4c",
  ]);
}
function outer(a) {
  // Laminated barrel return yokes and the octagonal end wheel.
  for (const [station, z] of [-3.4, -1.67, 0, 1.67, 3.4].entries()) {
    a.section = 3.0;
    const end = station === 0 || station === 4;
    const width = end ? 0.125 : 0.095;
    for (let side = 0; side < 8; side++) {
      const angle = ((side - 0.5) * TAU) / 8,
        span = TAU / 8;
      for (let j = 0; j < 5; j++) {
        const mid = z + (j - 2) * width;
        a.wedge(
          2.92,
          end ? 3.7 : 3.4,
          angle + 0.005,
          angle + span - 0.005,
          mid - width * 0.44,
          mid + width * 0.44,
          col(j % 2 ? "#ca613e" : "#a54530", 0.92 + 0.035 * (side % 3)),
        );
      }
      if (end) {
        const front = z + Math.sign(z) * width * 2.48;
        a.wedge(
          3.01,
          3.48,
          angle + 0.028,
          angle + span - 0.028,
          front - 0.02,
          front + 0.02,
          col("#d16b45"),
        );
        for (const da of [0.12, 0.26, 0.51, 0.65]) {
          const t = angle + da;
          a.wedge(
            3.23,
            3.3,
            t - 0.014,
            t + 0.014,
            front - 0.044,
            front + 0.044,
            silver,
          );
        }
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const theta = ((i + 0.5) * TAU) / 8;
    a.section = 1.62;
    // A racetrack winding lies in the radial and longitudinal plane.
    for (let strand = 0; strand < 3; strand++) {
      const angle = theta + (strand - 1) * 0.039;
      const path = [];
      for (const [r, z, start] of [
        [3.95, 2.96, 0],
        [3.22, 2.96, 90],
        [3.22, -2.96, 180],
        [3.95, -2.96, 270],
      ]) {
        for (let k = 0; k <= 6; k++) {
          const phase = ((start + k * 15) * Math.PI) / 180;
          path.push(
            polar(
              r + 0.29 * Math.cos(phase),
              angle,
              z + 0.48 * Math.sin(phase),
            ),
          );
        }
      }
      path.push(path[0]);
      a.tube(path, 0.099, strand === 1 ? col("#f5bd68") : col("#cf8a45"), 12);
    }
    for (const z of [-2.68, -1.45, -0.28, 0.91, 2.41]) {
      a.wedge(
        4.12,
        4.37,
        theta - 0.077,
        theta + 0.077,
        z - 0.091,
        z + 0.091,
        steel,
      );
      a.wedge(
        2.81,
        3.04,
        theta - 0.068,
        theta + 0.068,
        z - 0.09,
        z + 0.09,
        frame,
      );
    }
    const mid = theta + Math.PI / 8;
    // Muon drift tube cassettes, readout boards and longitudinal service pipes.
    a.section = 3.35;
    for (const z of [-2.52, -0.84, 0.84, 2.52]) {
      a.wedge(3.95, 4.16, mid - 0.195, mid + 0.195, z - 0.74, z + 0.74, frame);
      a.wedge(
        4.16,
        4.21,
        mid - 0.181,
        mid + 0.181,
        z - 0.65,
        z + 0.65,
        col("#8eabb5"),
      );
      for (let j = 0; j < 9; j++) {
        const t = mid - 0.172 + j * 0.042;
        a.wedge(4.21, 4.235, t, t + 0.017, z - 0.61, z + 0.61, steel);
        const r = (3.95 * Math.cos(0.195)) / Math.cos(t - mid);
        a.tube(
          [polar(r - 0.027, t, z - 0.64), polar(r - 0.027, t, z + 0.64)],
          0.031,
          j % 3 ? steel : frame,
          6,
        );
      }
      a.wedge(3.84, 3.88, mid - 0.173, mid + 0.173, z + 0.55, z + 0.66, bronze);
      a.wedge(4.212, 4.258, mid - 0.18, mid + 0.18, z + 0.53, z + 0.62, dark);
      a.wedge(4.239, 4.266, mid - 0.11, mid - 0.019, z - 0.5, z - 0.39, gold);
    }
    for (const sign of [-1, 1]) {
      const z = sign * 3.59;
      a.wedge(3.68, 4.19, mid - 0.29, mid + 0.29, z - 0.09, z + 0.09, steel);
      a.wedge(3.79, 4.09, mid - 0.255, mid + 0.255, z - 0.11, z + 0.11, frame);
      for (const offset of [-0.22, 0, 0.22])
        a.wedge(
          3.7,
          4.19,
          mid + offset - 0.014,
          mid + offset + 0.014,
          z - 0.13,
          z + 0.13,
          silver,
        );
    }
    for (const offset of [-0.232, 0.232]) {
      const p1 = polar(4.02, mid + offset, -3.54),
        p2 = polar(4.02, mid + offset, 3.54);
      a.tube([p1, p2], 0.044, copper, 7);
    }
  }
  for (const sign of [-1, 1]) {
    a.section = 3.17;
    a.ring(3.1, sign * 3.6, 0.081, 0.11, gold, 64);
    a.ring(4.06, sign * 3.62, 0.055, 0.105, steel, 64);
    for (let i = 0; i < 32; i++) {
      const t = (i * TAU) / 32;
      a.wedge(
        3.16,
        4.1,
        t - 0.018,
        t + 0.018,
        sign * 3.62 - 0.047,
        sign * 3.62 + 0.047,
        frame,
      );
    }
  }
}
function cradle(a) {
  a.section = 0;
  for (const x of [-2.05, 2.05]) {
    a.box(x, -4.47, 0, 0.74, 0.19, 7.63, dark);
    a.box(x, -4.34, 0, 0.39, 0.085, 7.55, frame);
    for (const z of [-2.62, 2.62]) {
      a.box(x, -3.98, z, 0.56, 0.74, 0.58, frame);
      a.box(x, -4.26, z, 0.92, 0.1, 0.89, steel);
      for (const side of [-1, 1])
        a.tube(
          [
            [x + 0.26 * side, -4.27, z],
            [x + 0.75 * side, -3.2, z],
          ],
          0.073,
          dark,
        );
    }
  }
}
export function createApparatus() {
  const a = new Assembly();
  tracker(a);
  calorimeters(a);
  outer(a);
  cradle(a);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { cut: { value: 0.69 } },
    vertexShader: `
      attribute vec3 color;
      attribute float aperture;
      varying vec3 pigment, localNormal, world;
      varying float threshold;
      void main(){
        pigment=color; localNormal=normal; world=position; threshold=aperture;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float cut;
      varying vec3 pigment, localNormal, world;
      varying float threshold;
      void main(){
        if(threshold < cut) discard;
        vec3 n=normalize(localNormal);
        vec3 eye=normalize(cameraPosition-world), reflection=reflect(-eye,n);
        float light=0.37+0.65*max(dot(n,normalize(vec3(-.38,.86,.54))),0.)
          +0.28*max(dot(n,normalize(vec3(.74,.2,-.64))),0.);
        float band=pow(max(0.,1.-abs(reflection.y-.51)),15.);
        float band2=pow(max(0.,1.-abs(reflection.x+.59)),23.);
        float rim=pow(1.-abs(dot(n,eye)),3.);
        float occlusion=.78+.22*smoothstep(0.,4.,length(world.xy));
        float strip=pow(max(0.,dot(reflection,normalize(vec3(.47,.43,.77)))),28.);
        vec3 result=pigment*(light+band*.58+band2*.37)*occlusion;
        result+=vec3(.76,.85,.89)*(band*.135+rim*.06+strip*.55);
        gl_FragColor=vec4(result,1.);
      }`,
  });
  return new T.Mesh(a.geometry(), material);
}
