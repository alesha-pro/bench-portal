const TAU = 2 * Math.PI;
const { sin, cos, abs, atan2 } = Math;
const OPENING = 1.19;

const metal = {
  iron: 0,
  titanium: 1,
  copper: 2,
  brass: 3,
  dark: 5,
  tungsten: 6,
  strike: 7,
};
const radial = (r, y, phi) => [r * cos(phi), y, r * sin(phi)];
const sectorDistance = (phi) =>
  abs(atan2(sin(phi - OPENING), cos(phi - OPENING)));

export function makeAssembly() {
  const vertices = [],
    indices = [];
  function surface(rows, cols, sample, material, cut = -1) {
    const base = vertices.length / 8;
    const e = 0.00012;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const u = i / rows,
          v = j / cols;
        const p = sample(u, v),
          b = sample(u + e, v),
          c = sample(u, v + e);
        const bx = b[0] - p[0],
          by = b[1] - p[1],
          bz = b[2] - p[2];
        const cx = c[0] - p[0],
          cy = c[1] - p[1],
          cz = c[2] - p[2];
        const nx = by * cz - bz * cy,
          ny = bz * cx - bx * cz,
          nz = bx * cy - by * cx;
        const inv = 1 / (Math.hypot(nx, ny, nz) || 1);
        vertices.push(...p, nx * inv, ny * inv, nz * inv, material, cut);
        if (i < rows && j < cols) {
          const k = base + i * (cols + 1) + j;
          indices.push(
            k,
            k + cols + 1,
            k + 1,
            k + 1,
            k + cols + 1,
            k + cols + 2,
          );
        }
      }
    }
  }

  function revolved(
    profile,
    material,
    start = 0,
    arc = TAU,
    cut = -1,
    steps = 96,
  ) {
    for (let i = 0; i < profile.length - 1; i++) {
      const [r, y] = profile[i],
        [r2, y2] = profile[i + 1];
      surface(
        steps,
        1,
        (u, v) => radial(r + (r2 - r) * v, y + (y2 - y) * v, start + arc * u),
        material,
        cut,
      );
    }
  }

  function washer(
    r,
    y,
    width,
    height,
    material,
    cut = -1,
    start = 0,
    arc = TAU,
    steps = 96,
  ) {
    const a = r - width / 2,
      b = r + width / 2,
      lo = y - height / 2,
      hi = y + height / 2;
    const bevel = Math.min(width, height) * 0.17;
    revolved(
      [
        [a + bevel, hi],
        [b - bevel, hi],
        [b, hi - bevel],
        [b, lo + bevel],
        [b - bevel, lo],
        [a + bevel, lo],
        [a, lo + bevel],
        [a, hi - bevel],
        [a + bevel, hi],
      ],
      material,
      start,
      arc,
      cut,
      steps,
    );
  }

  function block(r, phi, y, dr, dw, dy, material, cut = -1) {
    const corners = [
      [-1, -1, -1],
      [1, -1, -1],
      [1, 1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ].map(([x, h, z]) => [
      (r + (x * dr) / 2) * cos(phi) - ((z * dw) / 2) * sin(phi),
      y + (h * dy) / 2,
      (r + (x * dr) / 2) * sin(phi) + ((z * dw) / 2) * cos(phi),
    ]);
    for (const face of [
      [0, 3, 1],
      [4, 5, 7],
      [0, 4, 3],
      [1, 2, 5],
      [3, 7, 2],
      [0, 1, 4],
    ]) {
      const [a, b, c] = face.map((i) => corners[i]);
      surface(
        1,
        1,
        (u, v) => a.map((x, k) => x + (b[k] - x) * u + (c[k] - x) * v),
        material,
        cut,
      );
    }
  }

  function flange(
    r,
    phi,
    y,
    side,
    height,
    profile,
    material,
    cut,
    segments = 24,
  ) {
    for (let k = 0; k < profile.length - 1; k++) {
      const [radius, depth] = profile[k],
        [r2, d2] = profile[k + 1];
      surface(
        segments,
        1,
        (u, v) => {
          const a = u * TAU,
            rr = radius + (r2 - radius) * v;
          const x = r + depth + (d2 - depth) * v,
            z = side + rr * cos(a);
          return [
            x * cos(phi) - z * sin(phi),
            y + height + rr * sin(a),
            x * sin(phi) + z * cos(phi),
          ];
        },
        material,
        cut,
      );
    }
  }

  function pipe(phi, path, radius, material, cut, steps) {
    surface(
      steps,
      8,
      (u, v) => {
        const [r, y, side] = path(u),
          [r2, y2] = path(u + 0.001);
        const inv = 1 / (Math.hypot(r2 - r, y2 - y) || 1),
          a = v * TAU;
        const x = r - (y2 - y) * inv * radius * cos(a),
          z = side + radius * sin(a);
        return [
          x * cos(phi) - z * sin(phi),
          y + (r2 - r) * inv * radius * cos(a),
          x * sin(phi) + z * cos(phi),
        ];
      },
      material,
      cut,
    );
  }

  function coilBand(
    phi,
    width,
    depth,
    offset,
    across,
    material,
    start = 0,
    arc = TAU,
    segments = 60,
  ) {
    const cut = sectorDistance(phi);
    const bevel = Math.min(width, depth) * 0.18;
    const w = width / 2,
      d = depth / 2;
    const section = [
      [-w + bevel, d],
      [w - bevel, d],
      [w, d - bevel],
      [w, -d + bevel],
      [w - bevel, -d],
      [-w + bevel, -d],
      [-w, -d + bevel],
      [-w, d - bevel],
      [-w + bevel, d],
    ];
    function point(t, s, h) {
      const rad = 3.09 + 2.08 * cos(t + 0.47 * sin(t)) + (h + offset) * cos(t);
      const y = 2.47 * sin(t) + (h + offset) * sin(t);
      return [
        rad * cos(phi) - (s + across) * sin(phi),
        y,
        rad * sin(phi) + (s + across) * cos(phi),
      ];
    }
    for (let k = 0; k < section.length - 1; k++) {
      const [s, h] = section[k],
        [s1, h1] = section[k + 1];
      surface(
        segments,
        1,
        (u, v) => point(start + u * arc, s + (s1 - s) * v, h + (h1 - h) * v),
        material,
        cut,
      );
    }
    if (arc < 6) {
      for (const t of [start, start + arc])
        surface(
          1,
          1,
          (u, v) => point(t, (u - 0.5) * width, (v - 0.5) * depth),
          material,
          cut,
        );
    }
  }

  // Eighteen D-shaped winding packs with steel jackets, copper laminations and cross clamps.
  for (let i = 0; i < 18; i++) {
    const phi = (i * TAU) / 18;
    coilBand(phi, 0.49, 0.28, 0, 0, metal.iron);
    for (const s of [-0.173, -0.058, 0.058, 0.173])
      coilBand(phi, 0.087, 0.108, 0.164, s, metal.copper);
    for (const s of [-0.257, 0.257])
      coilBand(phi, 0.038, 0.3, 0.015, s, metal.titanium);
    for (const t of [0.18, 0.79, 1.26, 1.77, 2.52, 3.65, 4.32, 4.94, 5.61])
      coilBand(phi, 0.56, 0.37, 0.046, 0, metal.titanium, t, 0.06, 2);
  }

  // Discrete first wall tiles expose the double wall structure and its poloidal ribs.
  function vessel(phi, t, offset) {
    return radial(
      3.09 + (1.53 + offset) * cos(t + 0.37 * sin(t)),
      (1.98 + offset) * sin(t),
      phi,
    );
  }
  for (let i = 0; i < 54; i++) {
    const phi = (i * TAU) / 54,
      span = TAU / 54;
    const cut = sectorDistance(phi + span / 2);
    for (let j = 0; j < 16; j++) {
      const t = (j * TAU) / 16,
        h = TAU / 16;
      const c = j === 11 || j === 12 ? -1 : cut;
      surface(
        2,
        3,
        (u, v) => vessel(phi + span * u, t + h * v, 0),
        metal.dark,
        c,
      );
      surface(
        2,
        3,
        (u, v) =>
          vessel(
            phi + span * (0.032 + 0.936 * u),
            t + h * (0.035 + 0.93 * v),
            0.056,
          ),
        j % 4 === 0 ? metal.titanium : metal.iron,
        c,
      );
      surface(
        2,
        3,
        (u, v) =>
          vessel(
            phi + span * (0.028 + 0.944 * u),
            t + h * (0.025 + 0.95 * v),
            -0.052,
          ),
        metal.tungsten,
        c,
      );
      for (const boundary of [phi, phi + span]) {
        surface(
          1,
          3,
          (u, v) => vessel(boundary, t + h * v, -0.052 + 0.108 * u),
          metal.titanium,
          c,
        );
      }
    }
    if (i % 3 === 1)
      surface(
        1,
        60,
        (u, v) => vessel(phi + 0.019 * u, TAU * v, 0.11),
        metal.titanium,
        cut,
      );
  }

  // Cut PF rings keep their concentric cryostat sleeves visible at either end.
  for (const [r, y, w, h] of [
    [2.72, 2.6, 0.31, 0.22],
    [4.44, 2.04, 0.22, 0.21],
    [5.13, 1.03, 0.19, 0.22],
    [5.17, -1.05, 0.23, 0.24],
    [4.45, -2.09, 0.24, 0.19],
    [2.74, -2.65, 0.32, 0.21],
  ]) {
    for (let k = 0; k < 36; k++) {
      const start = (k * TAU) / 36,
        span = TAU / 36,
        cut = sectorDistance(start + span / 2);
      washer(r, y, w, h, metal.iron, cut, start, span, 3);
      for (const dy of [-0.045, 0.045])
        washer(
          r + w * 0.49,
          y + dy,
          0.042,
          0.052,
          metal.brass,
          cut,
          start,
          span,
          3,
        );
      block(r, start, y, w + 0.065, 0.059, h + 0.065, metal.titanium, cut);
    }
  }

  // Individual divertor cassettes and the two tungsten strike tracks.
  for (let i = 0; i < 72; i++) {
    const phi = (TAU * i) / 72,
      arc = (TAU / 72) * 0.962;
    revolved(
      [
        [1.96, -1.65],
        [2.18, -1.86],
        [2.53, -2.0],
        [2.72, -1.76],
        [2.91, -1.88],
        [3.25, -1.86],
        [3.58, -1.53],
        [3.71, -1.47],
      ],
      metal.tungsten,
      phi,
      arc,
      -1,
      2,
    );
    for (const [r, y] of [
      [2.21, -1.851],
      [3.44, -1.637],
    ])
      washer(r, y, 0.086, 0.029, metal.strike, -1, phi, arc, 2);
  }

  // Independently jacketed central solenoid modules sit on a machined support column.
  revolved(
    [
      [0.01, 2.71],
      [0.81, 2.71],
      [0.87, 2.62],
      [0.87, -2.72],
      [0.79, -2.77],
      [0.01, -2.77],
    ],
    metal.dark,
  );
  for (let i = 0; i < 6; i++) {
    const y = -2.25 + i * 0.91;
    washer(0.82, y, 0.18, 0.81, metal.copper);
    for (let j = 0; j < 9; j++)
      washer(0.914, y - 0.32 + j * 0.08, 0.023, 0.025, metal.brass);
    washer(0.83, y + 0.43, 0.24, 0.11, metal.titanium);
  }
  for (const sign of [-1, 1]) {
    washer(0.57, sign * 2.77, 0.65, 0.13, metal.titanium);
    washer(0.41, sign * 2.85, 0.35, 0.065, metal.iron);
    washer(0.31, sign * 2.89, 0.17, 0.028, metal.brass);
    for (let i = 0; i < 14; i++)
      block(
        0.73,
        (i * TAU) / 14,
        sign * 2.853,
        0.067,
        0.078,
        0.045,
        metal.dark,
      );
  }

  washer(3.1, -2.86, 0.55, 0.18, metal.dark);
  washer(3.39, -2.86, 0.058, 0.09, metal.titanium);
  washer(2.93, -2.23, 0.52, 0.14, metal.iron);
  washer(3.2, -2.22, 0.05, 0.075, metal.brass);
  for (let i = 0; i < 18; i++) {
    const phi = (i * TAU) / 18,
      cut = sectorDistance(phi);
    block(3.1, phi, -2.47, 0.32, 0.28, 0.87, metal.iron);
    for (const side of [-1, 1]) {
      block(3.14, phi + side * 0.047, -2.46, 0.42, 0.065, 0.83, metal.titanium);
      pipe(
        phi,
        (t) => [
          2.77 + 0.49 * t,
          -2.1 - 0.61 * t - 0.13 * sin(t * Math.PI),
          side * 0.22,
        ],
        0.046,
        metal.copper,
        -1,
        8,
      );
    }
    block(3.11, phi, -2.03, 0.53, 0.53, 0.18, metal.tungsten);
    block(3.11, phi, -3, 0.67, 0.53, 0.19, metal.titanium);
    const port = phi + TAU / 36,
      portCut = sectorDistance(port);
    flange(
      4.54,
      port,
      0,
      0,
      0,
      [
        [0.4, 0],
        [0.36, 0.46],
        [0.31, 0.53],
        [0.31, 0.79],
      ],
      metal.iron,
      portCut,
    );
    flange(
      4.54,
      port,
      0,
      0,
      0,
      [
        [0.31, 0.72],
        [0.43, 0.72],
        [0.46, 0.77],
        [0.46, 0.86],
        [0.41, 0.89],
        [0.3, 0.89],
      ],
      metal.titanium,
      portCut,
    );
    flange(
      4.54,
      port,
      0,
      0,
      0,
      [
        [0.3, 0.89],
        [0.27, 0.82],
        [0.26, 0.76],
        [0.01, 0.76],
      ],
      metal.dark,
      portCut,
    );
    for (let j = 0; j < 10; j++) {
      const a = (j * TAU) / 10;
      flange(
        4.54,
        port,
        0,
        0.382 * cos(a),
        0.382 * sin(a),
        [
          [0.027, 0.89],
          [0.027, 0.919],
          [0.001, 0.919],
        ],
        metal.brass,
        portCut,
        6,
      );
    }
    for (const side of [-1, 1]) {
      const route = (t) => [
        3.5 + 1.48 * sin(t * 1.58),
        2.22 - 1.45 * (1 - cos(t * 1.58)),
        side * (0.42 + 0.06 * sin(t * Math.PI)),
      ];
      pipe(phi, route, 0.041, metal.titanium, cut, 20);
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(indices),
  };
}
