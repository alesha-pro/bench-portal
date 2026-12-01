import * as T from "three";
import {
  v,
  tau,
  mesh,
  box,
  cylinder,
  sphere,
  wire,
  hardPath,
  metal,
  luminous,
  glass,
  coolant,
  hologram,
  lettering,
  batch,
} from "./materials.js";
import { plantDeck } from "./biotope.js";
import { tileColumns, tileRows } from "./simulation.js";

const px = Math.PI / 2;
function angularPlate(parent, material, x, y, z, w, h, d, cut = 0.1) {
  const shape = new T.Shape();
  const hx = w / 2,
    hy = h / 2;
  shape.moveTo(-hx + cut, -hy);
  shape.lineTo(hx - cut, -hy);
  shape.lineTo(hx, -hy + cut);
  shape.lineTo(hx, hy - cut);
  shape.lineTo(hx - cut, hy);
  shape.lineTo(-hx + cut, hy);
  shape.lineTo(-hx, hy - cut);
  shape.lineTo(-hx, -hy + cut);
  shape.closePath();
  return mesh(
    parent,
    new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: true,
      steps: 1,
      bevelSegments: 1,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    }),
    material,
    x,
    y,
    z,
  );
}

export function workstation(scene) {
  const root = new T.Group(),
    rotors = [],
    bubbles = [];
  const black = metal(0x21292a, 0.34),
    dark = metal(0x38413f, 0.33),
    edge = metal(0x66716e, 0.23);
  const silver = metal(0xbec6bd, 0.2, 0.9),
    gold = metal(0xd8a457, 0.26, 0.83);
  const copper = metal(0xc17649, 0.41, 0.83),
    bright = metal(0xe08e5b, 0.38, 0.8),
    bronze = metal(0x79462f, 0.4);
  const pcb = metal(0x233d36, 0.45, 0.38),
    rubber = metal(0x161a18, 0.81, 0.06);
  const straw = luminous(0xffc176, 1.8),
    jade = luminous(0x90ffbd, 1.4);
  const crystal = glass(0.045, 0.64),
    sleeve = glass(0.09, 0.86),
    casing = glass(0.021, 0.33);
  sleeve.userData.order = 2;
  casing.userData.order = 5;
  crystal.userData.order = 3;
  const uniform = { phase: { value: 0 }, dye: { value: new T.Color(0x56eee7) } };
  const liquid = coolant(uniform);
  const returnDye = { value: new T.Color(0xfebd70) };
  const warmLiquid = coolant({ phase: uniform.phase, dye: returnDye });
  const tileData = new Uint8Array(tileColumns * tileRows);
  const tileTexture = new T.DataTexture(tileData, tileColumns, tileRows, T.RedFormat);
  tileTexture.needsUpdate = true;
  const holo = hologram(tileTexture, uniform);
  holo.userData.order = 2;

  function pipe(points, r = 0.048, rad = 0.19, fluid = liquid) {
    const path = hardPath(points, rad),
      segments = Math.max(28, points.length * 12);
    mesh(root, new T.TubeGeometry(path, segments, r, 10, false), fluid);
    mesh(root, new T.TubeGeometry(path, segments, r * 1.45, 12, false), sleeve);
  }
  function fitting(x, y, z, axis = "z", r = 0.102) {
    cylinder(root, black, x, y, z, r * 1.1, 0.175, axis, 24);
    cylinder(root, gold, x, y, z, r, 0.2, axis, 8);
    for (const disp of [-0.08, 0.078]) {
      cylinder(
        root,
        silver,
        x + (axis === "x" ? disp : 0),
        y + (axis === "y" ? disp : 0),
        z + (axis === "z" ? disp : 0),
        r * 1.035,
        0.023,
        axis,
        24,
      );
    }
  }
  function bolt(x, y, z, axis = "z", r = 0.044) {
    cylinder(root, silver, x, y, z, r, 0.026, axis, 10);
    cylinder(
      root,
      rubber,
      x + (axis === "x" ? 0.015 : 0),
      y + (axis === "y" ? 0.015 : 0),
      z + (axis === "z" ? 0.015 : 0),
      r * 0.47,
      0.008,
      axis,
      6,
    );
  }
  function decal(parent, material, x, y, z, w, h) {
    return mesh(parent, new T.PlaneGeometry(w, h), material, x, y, z);
  }
  function milled(points, material, radius, bend = 0.05) {
    mesh(
      root,
      new T.TubeGeometry(hardPath(points, bend), points.length * 7, radius, 6, false),
      material,
    );
  }
  function turbine(x, y, z, r, axis, flowMeter = false) {
    const unit = new T.Group();
    unit.position.set(x, y, z);
    if (axis === "x") unit.rotation.y = px;
    root.add(unit);
    cylinder(unit, black, 0, 0, -0.045, r * 1.075, 0.075, "z", 40);
    for (const [size, thick, mat, depth] of [
      [1, 0.047, gold, 0.04],
      [0.92, 0.024, edge, 0.024],
      [0.83, 0.016, black, 0.015],
    ]) {
      mesh(unit, new T.TorusGeometry(r * size, thick, 6, 48), mat, 0, 0, depth);
    }
    const spinning = new T.Group(),
      built = new T.Group();
    for (let i = 0; i < (flowMeter ? 6 : 9); i += 1) {
      const sh = new T.Shape();
      sh.moveTo(0.12 * r, 0);
      sh.quadraticCurveTo(0.47 * r, -0.05 * r, 0.88 * r, 0.18 * r);
      sh.quadraticCurveTo(0.84 * r, 0.48 * r, 0.68 * r, 0.52 * r);
      sh.quadraticCurveTo(0.48 * r, 0.23 * r, 0.13 * r, 0.14 * r);
      sh.closePath();
      const blade = mesh(
        built,
        new T.ExtrudeGeometry(sh, { depth: 0.024, bevelEnabled: false, curveSegments: 5 }),
        flowMeter ? bright : dark,
        0,
        0,
        0.015,
      );
      blade.rotation.z = (i * tau) / (flowMeter ? 6 : 9);
      if (!flowMeter) {
        const tip = wire(
          built,
          bronze,
          [
            [0.72 * r, 0.44 * r, 0.046],
            [0.77 * r, 0.39 * r, 0.046],
            [0.83 * r, 0.28 * r, 0.046],
          ],
          0.011,
          6,
          4,
        );
        tip.rotation.z = blade.rotation.z;
      }
    }
    batch(built, spinning);
    spinning.position.set(x, y, z);
    const axisGroup = new T.Group();
    axisGroup.position.copy(spinning.position);
    spinning.position.set(0, 0, 0);
    if (axis === "x") axisGroup.rotation.y = px;
    axisGroup.add(spinning);
    scene.add(axisGroup);
    rotors.push({ spinning, flowMeter });
    cylinder(unit, gold, 0, 0, 0.055, r * 0.24, 0.1, "z", 28);
    cylinder(unit, black, 0, 0, 0.112, r * 0.15, 0.025, "z", 22);
    cylinder(unit, flowMeter ? jade : silver, 0, 0, 0.132, r * 0.06, 0.022, "z", 12);
    if (!flowMeter) {
      for (const s of [-1, 1]) {
        const bar = box(unit, edge, 0, 0, 0.16, r * 1.96, 0.025, 0.024);
        bar.rotation.z = s * 0.71;
      }
    } else {
      for (let i = 0; i < 12; i += 1) {
        const a = (tau * i) / 12;
        const mark = box(
          unit,
          straw,
          Math.sin(a) * r * 0.9,
          Math.cos(a) * r * 0.9,
          0.09,
          0.012,
          0.035,
          0.012,
        );
        mark.rotation.z = -a;
      }
    }
  }

  // Floating plinth, an insulated radiator deck and the front service label.
  for (const x of [-2.89, 2.89])
    for (const z of [-1.36, 1.36]) {
      cylinder(root, rubber, x, 0.095, z, 0.21, 0.18);
      cylinder(root, edge, x, 0.155, z, 0.217, 0.045);
    }
  box(root, black, 0, 0.265, 0, 6.98, 0.3, 3.53, 0.09);
  box(root, edge, 0, 0.405, 0, 6.95, 0.05, 3.48, 0.024);
  box(root, rubber, 0, 0.46, 0, 6.78, 0.1, 3.35, 0.04);
  box(root, gold, 0, 0.375, 1.753, 6.55, 0.017, 0.012);
  for (let i = 0; i < 71; i += 1)
    box(root, dark, -3.15 + i * 0.09, 0.531, -0.35, 0.026, 0.04, 1.85);
  for (let i = 0; i < 41; i += 1)
    box(root, rubber, -0.48 + i * 0.077, 0.265, 1.768, 0.045, 0.1, 0.01);
  for (const x of [-3.22, 3.22]) bolt(x, 0.26, 1.775);
  const maker = lettering(
    (ctx, w, h) => {
      ctx.fillStyle = "#dbb480";
      ctx.font = "bold 66px monospace";
      ctx.fillText("FIELD ASSEMBLY", 12, 76);
      ctx.fillStyle = "#a9b2a6";
      ctx.font = "25px monospace";
      ctx.fillText("QUAD COMPUTE SYSTEM   /   FA 30.12", 16, 112);
    },
    690,
    128,
  );
  decal(root, maker, -2.0, 0.27, 1.775, 1.74, 0.25);
  const serial = lettering(
    (ctx, w, h) => {
      ctx.fillStyle = "#dbccad";
      ctx.font = "40px monospace";
      ctx.fillText("FAC  /  04", 5, 55);
      for (let i = 0; i < 48; i += 1) ctx.fillRect(5 + i * 6, 72, 1 + (i % 3), 29);
    },
    320,
    118,
  );
  decal(root, serial, 2.82, 0.265, 1.772, 0.55, 0.18);

  // Beveled panes sit inside independent anodized rails with keyed corner fasteners.
  const top = 4.42;
  for (const x of [-3.35, 3.35])
    for (const z of [-1.63, 1.63]) {
      box(root, dark, x, 2.4, z, 0.104, 3.99, 0.105, 0.021);
      box(root, edge, x + 0.045, 2.4, z + 0.044, 0.02, 3.78, 0.022);
      for (const y of [0.56, 4.32]) {
        box(root, black, x, y, z, 0.22, 0.28, 0.21, 0.035);
        bolt(x, y, z + 0.117, "z", 0.047);
      }
    }
  for (const z of [-1.63, 1.63]) {
    box(root, dark, 0, top, z, 6.87, 0.137, 0.14, 0.028);
    box(root, silver, 0, top + 0.054, z + 0.041, 6.7, 0.019, 0.025, 0.005);
  }
  for (const x of [-3.35, 3.35]) {
    box(root, dark, x, top, 0, 0.142, 0.138, 3.4, 0.025);
    box(root, edge, x + 0.042, top + 0.06, 0, 0.025, 0.014, 3.22);
    box(root, casing, x, 2.46, 0, 0.024, 3.77, 3.19, 0.01);
    for (const z of [-1.4, 1.4]) bolt(x, top + 0.082, z, "y");
  }
  box(root, casing, 0, top + 0.012, 0, 6.55, 0.044, 3.13, 0.02);
  box(root, casing, 0, 2.44, 1.633, 6.58, 3.78, 0.03, 0.014);
  box(root, casing, 0, 2.44, -1.633, 6.58, 3.78, 0.03, 0.014);
  // The gantry carries a warm lamp and captive machining pins.
  for (const x of [-2.77, 2.54]) {
    box(root, black, x, 4.37, 0, 0.075, 0.09, 3.1, 0.025);
    box(root, straw, x, 4.32, 0.02, 0.02, 0.022, 3.0);
  }
  for (const x of [-3.04, -2.85, 2.85, 3.04]) bolt(x, 4.5, 1.62, "y", 0.035);

  // Rear fan wall and side radiator cartridge. The transparent right pane exposes its rotors.
  box(root, black, -0.72, 2.1, -1.4, 4.73, 2.97, 0.11, 0.05);
  for (let i = 0; i < 49; i += 1)
    box(root, dark, -3.02 + i * 0.093, 2.08, -1.327, 0.036, 2.81, 0.022);
  for (const x of [-2.2, -0.69, 0.82]) turbine(x, 2.35, -1.2, 0.63, "z");
  box(root, black, 3.03, 2.24, -0.46, 0.104, 3.46, 1.71, 0.06);
  for (const y of [1.44, 3.03]) turbine(3.12, y, -0.47, 0.695, "x");
  for (const y of [0.67, 2.24, 3.8]) for (const z of [-1.17, 0.24]) bolt(3.19, y, z, "x");
  for (let j = 0; j < 11; j += 1) {
    box(root, black, 3.185, 2.234, -1.09 + j * 0.126, 0.03, 0.12, 0.043, 0.012);
  }
  const radLabel = lettering(
    (ctx) => {
      ctx.fillStyle = "#d5be97";
      ctx.font = "bold 42px monospace";
      ctx.fillText("RADIATOR / 02", 8, 52);
    },
    360,
    72,
  );
  decal(root, radLabel, 3.194, 3.83, -0.44, 0.85, 0.13).rotation.y = px;
  for (let i = 0; i < 32; i += 1) box(root, edge, 2.93, 0.7 + i * 0.098, -1.23, 0.26, 0.021, 0.13);
  // Backplane buses, decoupling capacitors and gold socket contacts below the cards.
  box(root, pcb, -0.71, 1.63, -0.59, 4.82, 1.75, 0.105, 0.045);
  for (let i = 0; i < 24; i += 1) {
    const x = -2.96 + i * 0.19;
    cylinder(root, i % 3 ? silver : bronze, x, 1.26, -0.45, 0.052, 0.18);
    box(root, black, x, 1.08, -0.47, 0.12, 0.17, 0.075);
    box(root, gold, x, 0.948, -0.5, 0.063, 0.043, 0.08);
  }
  for (let j = 0; j < 8; j += 1) {
    const y = 1.5 + j * 0.038;
    milled(
      [
        [-3.0, y, -0.523],
        [-1.94 + j * 0.05, y, -0.523],
        [-1.61 + j * 0.05, y + 0.23, -0.523],
        [1.57, y + 0.23, -0.523],
      ],
      j % 3 ? bronze : gold,
      0.009,
    );
  }
  for (let j = 0; j < 6; j += 1) {
    const x = -2.82 + j * 0.086;
    wire(
      root,
      j % 3 ? rubber : bronze,
      [
        [x, 1.6, -0.31],
        [x - 0.05, 1.07, -0.2],
        [x - 0.16, 0.8, 0.08],
        [x - 0.45, 0.73, 0.33],
        [x - 0.52, 1.27, -0.03],
      ],
      0.034,
      25,
      8,
    );
  }
  for (const x of [-2.93, 1.42]) {
    box(root, edge, x, 1.55, -0.34, 0.11, 2.11, 0.15);
    box(root, gold, x, 2.01, -0.34, 0.135, 0.18, 0.16);
  }
  box(root, black, -0.74, 1.01, -0.06, 4.63, 0.19, 0.83, 0.06);
  box(root, edge, -0.74, 0.911, 0.0, 4.45, 0.037, 0.64);
  for (const dx of [-2.68, -1.53, -0.38, 0.77]) {
    box(root, dark, dx, 0.75, -0.18, 0.15, 0.4, 0.6);
  }

  const xs = [-2.48, -1.34, -0.2, 0.94];
  xs.forEach((x, index) => {
    const y = 2.18,
      z = 0.08;
    angularPlate(root, pcb, x, y, z - 0.26, 0.99, 2.35, 0.1, 0.09);
    angularPlate(root, black, x, y, z - 0.14, 1.02, 2.31, 0.25, 0.1);
    for (let j = 0; j < 19; j += 1) {
      box(root, edge, x - 0.49, y - 0.91 + j * 0.103, z - 0.03, 0.048, 0.043, 0.45);
      box(root, bronze, x + 0.492, y - 0.91 + j * 0.103, z - 0.03, 0.048, 0.035, 0.44);
    }
    angularPlate(root, copper, x, y, z + 0.095, 0.91, 2.22, 0.07, 0.11);
    angularPlate(root, black, x, y + 0.05, z + 0.18, 0.79, 1.52, 0.046, 0.09);
    angularPlate(root, bright, x, y + 0.09, z + 0.241, 0.7, 1.25, 0.036, 0.072);
    // The carved waterways wrap around a split copper microfin bed.
    angularPlate(root, bronze, x, y + 0.065, z + 0.288, 0.51, 0.66, 0.015, 0.07);
    for (let j = 0; j < 25; j += 1) {
      const xx = x - 0.218 + j * 0.018;
      box(
        root,
        j % 4 === 0 ? gold : bright,
        xx,
        y + 0.064,
        z + 0.313,
        0.01,
        0.51 - (0.06 * Math.abs(j - 12)) / 12,
        0.014,
      );
    }
    for (const sign of [-1, 1]) {
      const side = x + sign * 0.29;
      const ports = [
        [x + sign * 0.17, y + 0.76, z + 0.292],
        [x + sign * 0.17, y + 0.51, z + 0.292],
        [side, y + 0.39, z + 0.292],
        [side, y - 0.37, z + 0.292],
        [x + sign * 0.11, y - 0.54, z + 0.292],
        [x + sign * 0.11, y - 0.65, z + 0.292],
      ];
      milled(ports, bronze, 0.033, 0.075);
      milled(
        ports.map(([a, b, c]) => [a, b, c + 0.014]),
        straw,
        0.008,
        0.075,
      );
    }
    // Opposing cutaways and VRAM combs leave the copper die visible under acrylic.
    for (const sign of [-1, 1]) {
      const sidebar = box(
        root,
        dark,
        x + sign * 0.36,
        y + 0.08,
        z + 0.283,
        0.094,
        1.33,
        0.079,
        0.024,
      );
      sidebar.rotation.z = -sign * 0.037;
      for (let k = 0; k < 12; k += 1)
        box(root, gold, x + sign * 0.38, y - 0.43 + k * 0.09, z + 0.334, 0.085, 0.027, 0.03);
      for (const yy of [-0.91, 0.92]) bolt(x + sign * 0.34, y + yy, z + 0.21, "z", 0.037);
      box(root, black, x + sign * 0.39, y - 0.7, z + 0.23, 0.056, 0.25, 0.044);
    }
    angularPlate(root, crystal, x, y + 0.07, z + 0.315, 0.7, 1.22, 0.06, 0.07);
    const chip = box(root, black, x, y - 0.43, z + 0.382, 0.246, 0.154, 0.017, 0.02);
    decal(
      root,
      lettering(
        (ctx) => {
          ctx.fillStyle = "#f7be95";
          ctx.font = "bold 76px monospace";
          ctx.fillText("TC", 24, 78);
        },
        144,
        96,
      ),
      chip.position.x,
      chip.position.y,
      z + 0.394,
      0.167,
      0.115,
    );
    for (const sign of [-1, 1])
      for (const h of [-0.45, 0.42]) bolt(x + sign * 0.277, y + h, z + 0.39, "z", 0.023);
    const stamp = lettering(
      (ctx) => {
        ctx.fillStyle = "#252b29";
        ctx.fillRect(0, 0, 425, 118);
        ctx.fillStyle = "#ecbb90";
        ctx.font = "bold 47px monospace";
        ctx.fillText("GPU  /  0" + (index + 1), 16, 58);
        ctx.fillStyle = "#bfc2aa";
        ctx.font = "22px monospace";
        ctx.fillText("COPPER   COLD PLATE", 19, 92);
      },
      425,
      118,
    );
    decal(root, stamp, x, y - 0.86, z + 0.187, 0.68, 0.205);
    for (let j = 0; j < 15; j += 1)
      box(root, gold, x - 0.34 + j * 0.047, 1.035, z + 0.026, 0.026, 0.15, 0.024);
    for (let j = 0; j < 4; j += 1) {
      const xx = x - 0.31 + j * 0.046;
      wire(
        root,
        j % 2 ? straw : bright,
        [
          [xx, 1.47, 0.306],
          [xx, 1.57, 0.308],
          [xx + 0.095, 1.66, 0.309],
          [xx + 0.095, 1.81, 0.309],
        ],
        0.006,
        11,
        4,
      );
    }
    fitting(x - 0.225, 3.05, 0.4, "z", 0.107);
    fitting(x + 0.225, 3.05, 0.4, "z", 0.107);
    const hop = index % 2 ? 0.1 : 0;
    pipe(
      [
        [x - 0.225, 3.05, 0.48],
        [x - 0.225, 3.05, 0.71],
        [x - 0.225, 3.55 + hop, 0.71],
        [x - 0.225, 3.55 + hop, -0.51],
      ],
      0.041,
    );
    pipe(
      [
        [x + 0.225, 3.05, 0.48],
        [x + 0.225, 3.05, 0.66],
        [x + 0.47, 3.05, 0.66],
        [x + 0.47, 1.33, 0.66],
        [x + 0.47, 1.18, 0.41],
      ],
      0.025,
      0.11,
      warmLiquid,
    );
    fitting(x - 0.225, 3.55 + hop, -0.51, "z", 0.074);
    fitting(x + 0.47, 1.25, 0.57, "y", 0.066);
    for (const yy of [1.68, 2.68]) fitting(x + 0.47, yy, 0.66, "y", 0.048);
  });
  for (const [y, z] of [
    [3.6, -0.56],
    [3.38, -0.92],
  ]) {
    pipe(
      [
        [-2.88, y, z],
        [1.7, y, z],
        [2.13, y, 0.02],
      ],
      0.071,
      0.19,
    );
    for (const x of [-2.84, -1.95, -0.8, 0.36, 1.5]) fitting(x, y, z, "x", 0.089);
  }
  pipe(
    [
      [-2.98, 1.34, -0.12],
      [-2.98, 1.13, -0.12],
      [-2.98, 1.13, 0.41],
      [1.62, 1.13, 0.41],
      [1.62, 0.9, 0.64],
      [1.81, 0.9, 0.64],
    ],
    0.042,
    0.17,
    warmLiquid,
  );
  for (const x of xs) fitting(x + 0.47, 1.13, 0.41, "x", 0.075);

  // Glass reservoir with an illuminated helical return and floating gas inclusions.
  const rx = 2.16,
    rz = 0.64;
  for (const [yy, r, h, mat] of [
    [0.79, 0.51, 0.3, black],
    [0.99, 0.46, 0.14, bronze],
    [1.09, 0.445, 0.07, silver],
    [3.44, 0.45, 0.09, silver],
    [3.55, 0.47, 0.18, black],
    [3.65, 0.4, 0.045, gold],
  ]) {
    cylinder(root, mat, rx, yy, rz, r, h, "y", 48);
  }
  for (let i = 0; i < 48; i += 1) {
    const a = (tau * i) / 48;
    for (const [h, r] of [
      [3.55, 0.468],
      [0.84, 0.508],
    ]) {
      const rib = box(
        root,
        i % 6 ? dark : bronze,
        rx + Math.sin(a) * r,
        h,
        rz + Math.cos(a) * r,
        0.02,
        0.102,
        0.02,
      );
      rib.rotation.y = a;
    }
  }
  const pumpLabel = lettering(
    (ctx) => {
      ctx.fillStyle = "#e6c299";
      ctx.font = "bold 38px monospace";
      ctx.fillText("HELIX / R1", 9, 48);
    },
    262,
    65,
  );
  decal(root, pumpLabel, rx, 3.55, rz + 0.477, 0.43, 0.097);
  cylinder(root, sleeve, rx, 2.26, rz, 0.415, 2.32, "y", 48);
  cylinder(root, crystal, rx, 2.26, rz, 0.333, 2.25, "y", 40);
  cylinder(root, dark, rx, 2.25, rz, 0.073, 2.36);
  const helix = [];
  for (let i = 0; i <= 140; i += 1) {
    const t = i / 140,
      a = t * tau * 4.45;
    helix.push([rx + 0.27 * Math.cos(a), 1.16 + t * 2.2, rz + 0.27 * Math.sin(a)]);
  }
  wire(root, liquid, helix, 0.057, 168, 12);
  wire(root, sleeve, helix, 0.077, 168, 12);
  for (const side of [-1, 1])
    cylinder(root, gold, rx + side * 0.428, 2.27, rz - 0.066, 0.022, 2.33, "y", 12);
  for (let i = 0; i < 20; i += 1) {
    const tick = box(
      root,
      i % 5 ? edge : straw,
      rx + 0.23,
      1.29 + i * 0.101,
      rz + 0.343,
      i % 5 ? 0.058 : 0.103,
      0.011,
      0.014,
    );
    tick.rotation.y = 0.45;
  }
  for (let i = 0; i < 21; i += 1) {
    const a = i * 2.399,
      r = 0.15 + 0.12 * Math.sin(i * 1.2);
    const m = sphere(
      scene,
      crystal,
      rx + r * Math.cos(a),
      1.17,
      rz + r * Math.sin(a),
      0.016 + (i % 4) * 0.006,
    );
    m.userData.offset = i / 21;
    m.renderOrder = 1;
    bubbles.push(m);
  }
  fitting(rx, 3.77, rz, "y", 0.14);
  pipe(
    [
      [rx, 3.83, rz],
      [rx, 4.05, rz],
      [rx, 4.05, -0.68],
      [1.75, 4.05, -0.68],
      [1.75, 3.61, -0.56],
    ],
    0.057,
  );
  pipe(
    [
      [rx, 0.9, rz + 0.36],
      [rx, 0.9, 1.21],
      [1.57, 0.9, 1.21],
      [1.57, 1.18, 1.21],
      [1.57, 1.18, 0.09],
      [1.27, 1.18, 0.09],
    ],
    0.048,
  );
  fitting(rx, 0.9, rz + 0.43, "z", 0.102);
  // Two inline sight glasses show flow at the supply and return manifolds.
  for (const x of [1.55, -2.98]) {
    const y = x > 0 ? 2.4 : 1.65;
    box(root, dark, x, y, -0.15, 0.29, 0.53, 0.24, 0.06);
    turbine(x, y, 0.035, 0.189, "z", true);
    for (const sign of [-1, 1]) fitting(x, y + sign * 0.3, -0.12, "y", 0.07);
    pipe(
      [
        [x, y + 0.36, -0.12],
        [x, y + 0.59, -0.12],
        [x, 3.59, -0.49],
      ],
      0.035,
    );
    pipe(
      [
        [x, y - 0.36, -0.12],
        [x, 0.95, -0.12],
        [x, 0.95, -0.67],
      ],
      0.035,
    );
  }

  const hx = -0.76,
    hy = 3.85,
    hz = 0.96;
  decal(root, holo, hx, hy, hz, 4.02, 0.42);
  for (const sign of [-1, 1]) {
    box(root, jade, hx + sign * 2.06, hy, hz, 0.012, 0.5, 0.009);
    for (const yy of [hy - 0.25, hy + 0.25])
      box(root, jade, hx + sign * 1.99, yy, hz, 0.15, 0.012, 0.009);
  }
  const tensorLabel = lettering(
    (ctx) => {
      ctx.fillStyle = "#b9fff0";
      ctx.font = "bold 50px monospace";
      ctx.fillText("TENSOR FABRIC", 2, 49);
      ctx.font = "38px monospace";
      ctx.fillText("WMMA  /  4 BANKS", 610, 48);
    },
    1024,
    64,
  );
  decal(root, tensorLabel, hx, 4.16, hz, 3.89, 0.164);
  for (let i = 0; i < 4; i += 1) box(root, jade, hx - 1.51 + i * 1.01, 3.58, hz, 0.07, 0.012, 0.01);
  plantDeck(root);
  batch(root, scene);
  return { uniform, returnDye, tileData, tileTexture, rotors, bubbles };
}
