export const DEG = Math.PI / 180;
export const WIDTH = 7.2,
  HEIGHT = 2.8;
export const NOZZLE_EXIT = -0.57,
  NOZZLE_RADIUS = 0.33,
  NPR = 3.2;
export const presets = [
  {
    id: "wedge",
    name: "Oblique shock wedge",
    article: "Diamond wedge",
    mach: 2.4,
    angle: 0,
    detail: "15° diamond airfoil",
    condition: "M 2.40",
  },
  {
    id: "nozzle",
    name: "Mach diamonds",
    article: "De Laval bell",
    mach: 2,
    angle: 0,
    detail: "Overexpanded nozzle",
    condition: "NPR 3.20",
  },
  {
    id: "capsule",
    name: "Detached bow shock",
    article: "Reentry capsule",
    mach: 3.5,
    angle: 0,
    detail: "Blunt heatshield",
    condition: "M 3.50",
  },
  {
    id: "buffet",
    name: "Transonic buffet",
    article: "Tandem biplane",
    mach: 0.88,
    angle: 4,
    detail: "Twin airfoil section",
    condition: "M 0.88 to 1.15",
  },
];
export function normalShock(m, g = 1.4) {
  if (m < 1) return null;
  const sq = m * m;
  const pressure = 1 + (2 * g * (sq - 1)) / (g + 1);
  const density = ((g + 1) * sq) / ((g - 1) * sq + 2);
  return {
    pressure,
    density,
    temperature: pressure / density,
    post: Math.sqrt((1 + ((g - 1) * sq) / 2) / (g * sq - (g - 1) / 2)),
    totalTemperature: 1,
  };
}
export function deflection(m, beta, g = 1.4) {
  return Math.atan(
    (2 * (m * m * Math.sin(beta) ** 2 - 1)) /
      (Math.tan(beta) * (m * m * (g + Math.cos(2 * beta)) + 2)),
  );
}
export function obliqueShock(m, theta, g = 1.4) {
  if (m <= 1 || theta < 0) return null;
  const mu = Math.asin(1 / m);
  let lo = mu,
    hi = Math.PI / 2;
  for (let i = 0; i < 42; i++) {
    const a = (2 * lo + hi) / 3,
      b = (lo + 2 * hi) / 3;
    if (deflection(m, a, g) < deflection(m, b, g)) lo = a;
    else hi = b;
  }
  if (theta > deflection(m, hi, g) + 1e-10) return null;
  lo = mu;
  for (let i = 0; i < 45; i++) {
    const b = (lo + hi) / 2;
    if (deflection(m, b, g) < theta) lo = b;
    else hi = b;
  }
  const beta = (lo + hi) / 2;
  const jump = normalShock(Math.max(1, m * Math.sin(beta)), g);
  return { ...jump, beta, theta, post: jump.post / Math.sin(beta - theta) };
}
export function prandtlMeyer(m, g = 1.4) {
  if (m < 1) return null;
  const a = Math.sqrt((g + 1) / (g - 1)),
    b = Math.sqrt(m * m - 1);
  return a * Math.atan(b / a) - Math.atan(b);
}
export function expansionMach(m, turn, g) {
  if (m < 1 || turn < 0) return null;
  const target = prandtlMeyer(m, g) + turn;
  if (target >= ((Math.sqrt((g + 1) / (g - 1)) - 1) * Math.PI) / 2) return null;
  let lo = m,
    hi = Math.max(2, m * 2);
  while (prandtlMeyer(hi, g) < target) hi *= 2;
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    if (prandtlMeyer(mid, g) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
export const totalFactor = (m, g) => 1 + ((g - 1) * m * m) / 2;
export const totalPressure = (m, g) => totalFactor(m, g) ** (g / (g - 1));
export function nozzleRadius(x) {
  const t = (x + 2.35) / (NOZZLE_EXIT + 2.35);
  return t < 0.39
    ? 0.18 + (0.23 * (1 + Math.cos((Math.PI * t) / 0.39))) / 2
    : 0.18 +
        ((NOZZLE_RADIUS - 0.18) *
          (1 - Math.cos((Math.PI * (t - 0.39)) / 0.61))) /
          2;
}
export function profile(foil, t) {
  if (foil === "wedge") return 0.31 * (1 - Math.abs(t));
  return 0.17 * Math.sqrt(Math.max(0, 1 - t * t)) * (0.95 - 0.55 * t);
}
export function inBody(id, x, y) {
  if (id === "wedge")
    return (
      Math.abs(x + 0.4) < 1.16 && Math.abs(y) < profile(id, (x + 0.4) / 1.16)
    );
  if (id === "capsule") {
    const t = (x + 1.03) / 1.13;
    if (t < 0 || t > 1) return false;
    const r =
      t < 0.34
        ? 0.57 * Math.sqrt(Math.max(0, 1 - ((t - 0.34) / 0.34) ** 2))
        : 0.57 - (t - 0.34) * 0.6;
    return Math.abs(y) < r;
  }
  if (id === "nozzle")
    return (
      x > -2.35 &&
      x <= NOZZLE_EXIT &&
      Math.abs(Math.abs(y) - nozzleRadius(x) - 0.06) < 0.067
    );
  if (id === "buffet") {
    const upper = (x + 0.53) / 0.96,
      lower = (x + 0.13) / 0.96;
    return (
      (Math.abs(upper) < 1 && Math.abs(y - 0.28) < profile(id, upper)) ||
      (Math.abs(lower) < 1 && Math.abs(y + 0.28) < profile(id, lower))
    );
  }
  return false;
}

// Conservative finite volumes with a local Lax-Friedrichs flux on each face.
// Index zero of each row and column is a ghost cell. Units use inlet sound speed.
export class EulerField {
  constructor({
    id = "wedge",
    mach = 2.4,
    angle = 0,
    gamma = 1.4,
    nx = 162,
    ny = 64,
  } = {}) {
    Object.assign(this, { id, mach, angle, gamma, nx, ny, time: 0 });
    this.stride = nx + 2;
    this.count = (nx + 2) * (ny + 2);
    this.q = new Float64Array(this.count * 4);
    this.rhs = new Float64Array(this.q.length);
    this.p = new Float64Array(this.count);
    this.c = new Float64Array(this.count);
    this.solid = new Uint8Array(this.count);
    this.source = new Uint8Array(this.count);
    this.faceX = new Float32Array(this.count).fill(1);
    this.faceY = new Float32Array(this.count).fill(1);
    this.invVolume = new Float32Array(this.count).fill(1);
    this.stabilityX = new Float32Array(this.count);
    this.stabilityY = new Float32Array(this.count);
    this.walls = [];
    this.dx = WIDTH / nx;
    this.dy = HEIGHT / ny;
    const a = angle * DEG,
      cs = Math.cos(a),
      sn = Math.sin(a);
    for (let j = 0; j < ny + 2; j++)
      for (let i = 0; i < nx + 2; i++) {
        const n = j * this.stride + i;
        const x = (i - 0.5) * this.dx - WIDTH / 2,
          y = (j - 0.5) * this.dy - HEIGHT / 2;
        const X = cs * x + sn * y,
          Y = -sn * x + cs * y;
        if (x > -2.65 && x < 1.5 && Math.abs(y) < 1.3) {
          const isOpen = (ox, oy) =>
            !inBody(id, X + cs * ox + sn * oy, Y - sn * ox + cs * oy);
          let openX = 0,
            openY = 0,
            area = 0;
          for (let s = 0; s < 16; s++) {
            const f = (s + 0.5) / 16 - 0.5;
            openX += isOpen(this.dx / 2, f * this.dy);
            openY += isOpen(f * this.dx, this.dy / 2);
            area += isOpen(
              (((s % 4) + 0.5) / 4 - 0.5) * this.dx,
              ((Math.floor(s / 4) + 0.5) / 4 - 0.5) * this.dy,
            );
          }
          this.faceX[n] = openX / 16;
          this.faceY[n] = openY / 16;
          this.solid[n] = +(area === 0);
          this.invVolume[n] = area ? 16 / area : 0;
        }
        const jet =
          id === "nozzle" &&
          X > -2.35 &&
          X <= NOZZLE_EXIT &&
          Math.abs(Y) < nozzleRadius(X);
        this.source[n] = +(jet && X > NOZZLE_EXIT - 0.09);
        const p = jet ? NPR / (gamma * totalPressure(mach, gamma)) : 1 / gamma;
        const rho = jet ? gamma * p * totalFactor(mach, gamma) : 1;
        const u = jet
          ? mach * Math.sqrt((gamma * p) / rho) * cs
          : id === "nozzle"
            ? 0.025
            : mach;
        const v = jet
          ? mach * Math.sqrt((gamma * p) / rho) * sn
          : id === "empty"
            ? 0
            : 0.003 *
              Math.sin(i * 0.7 + j * 0.33) *
              Math.exp(-5 * (y * y + (x - 0.7) ** 2));
        this.write(n, rho, u, v, p);
      }
    for (let n = 0; n < this.count; n++) {
      if (this.solid[n] || this.solid[n + 1]) this.faceX[n] = 0;
      if (this.solid[n] || this.solid[n + this.stride]) this.faceY[n] = 0;
    }
    // Close each cut control volume with its inclined slip wall. The area
    // vector follows from its four shared open face fractions.
    for (let j = 1; j <= ny; j++)
      for (let i = 1; i <= nx; i++) {
        const n = j * this.stride + i,
          left = this.faceX[n - 1],
          right = this.faceX[n];
        const bottom = this.faceY[n - this.stride],
          top = this.faceY[n];
        const xWall = (left - right) / this.dx,
          yWall = (bottom - top) / this.dy;
        const length = Math.hypot(xWall, yWall);
        if (length && !this.solid[n])
          this.walls.push({ n, xWall, yWall, length });
        this.stabilityX[n] =
          (Math.max(left, right) * this.invVolume[n]) / this.dx;
        this.stabilityY[n] =
          (Math.max(bottom, top) * this.invVolume[n]) / this.dy;
      }
  }
  write(n, rho, u, v, p) {
    const k = n * 4;
    this.q[k] = rho;
    this.q[k + 1] = rho * u;
    this.q[k + 2] = rho * v;
    this.q[k + 3] = p / (this.gamma - 1) + 0.5 * rho * (u * u + v * v);
  }
  boundary() {
    const { q, stride, nx, ny, gamma } = this;
    for (let j = 1; j <= ny; j++) {
      const n = j * stride;
      this.write(n, 1, this.id === "nozzle" ? 0.025 : this.mach, 0, 1 / gamma);
      q.copyWithin((n + nx + 1) * 4, (n + nx) * 4, (n + nx + 1) * 4);
    }
    q.copyWithin(0, stride * 4, stride * 8);
    q.copyWithin((ny + 1) * stride * 4, ny * stride * 4, (ny + 1) * stride * 4);
  }
  step() {
    this.boundary();
    const { q, rhs, p, c, solid, stride, nx, ny, gamma, dx, dy } = this;
    let rate = 1;
    rhs.fill(0);
    for (let n = 0; n < this.count; n++) {
      const k = n * 4,
        r = q[k],
        u = q[k + 1] / r,
        v = q[k + 2] / r;
      p[n] = (gamma - 1) * (q[k + 3] - 0.5 * r * (u * u + v * v));
      c[n] = Math.sqrt((gamma * p[n]) / r);
      rate = Math.max(
        rate,
        (Math.abs(u) + c[n]) * this.stabilityX[n] +
          (Math.abs(v) + c[n]) * this.stabilityY[n],
      );
    }
    for (let axis = 0; axis < 2; axis++) {
      const jump = axis ? stride : 1,
        mom = axis + 1,
        inv = 1 / (axis ? dy : dx);
      for (let j = axis ? 0 : 1; j <= ny; j++)
        for (let i = axis ? 1 : 0; i <= nx; i++) {
          const a = j * stride + i,
            b = a + jump,
            ka = a * 4,
            kb = b * 4;
          const aperture = axis ? this.faceY[a] : this.faceX[a];
          if (!aperture) continue;
          const va = q[ka + mom] / q[ka],
            vb = q[kb + mom] / q[kb];
          const speed = Math.max(Math.abs(va) + c[a], Math.abs(vb) + c[b]);
          for (let h = 0; h < 4; h++) {
            const pressureTerm =
              h === mom ? p[a] + p[b] : h === 3 ? va * p[a] + vb * p[b] : 0;
            const flux =
              0.5 *
              aperture *
              inv *
              (va * q[ka + h] +
                vb * q[kb + h] +
                pressureTerm -
                speed * (q[kb + h] - q[ka + h]));
            rhs[ka + h] -= flux;
            rhs[kb + h] += flux;
          }
        }
    }
    // Mirrored Riemann pressure at a stationary wall gives zero mass and
    // energy flux. Only the normal component of momentum is exchanged.
    for (const { n, xWall, yWall, length } of this.walls) {
      const k = 4 * n,
        rho = q[k],
        normalSpeed = (q[k + 1] * xWall + q[k + 2] * yWall) / (rho * length);
      const a = ((gamma + 1) * normalSpeed) / 4;
      const wallPressure =
        normalSpeed > 0
          ? p[n] + rho * normalSpeed * (a + Math.hypot(a, c[n]))
          : p[n] *
            Math.max(0, 1 + (0.5 * (gamma - 1) * normalSpeed) / c[n]) **
              ((2 * gamma) / (gamma - 1));
      rhs[k + 1] -= wallPressure * xWall;
      rhs[k + 2] -= wallPressure * yWall;
    }
    const dt = 0.7 / rate;
    for (let j = 1; j <= ny; j++)
      for (let i = 1; i <= nx; i++) {
        const n = j * stride + i;
        if (solid[n] || this.source[n]) continue;
        const k = n * 4;
        const weight = dt * this.invVolume[n];
        for (let h = 0; h < 4; h++) q[k + h] += weight * rhs[k + h];
      }
    this.time += dt;
    return dt;
  }
  wedgeShockAngle() {
    if (this.id !== "wedge" || this.mach <= 1 || this.time < 1.2) return null;
    const { q, stride, dx, dy, nx, ny } = this;
    const noseX = -1.56 * Math.cos(this.angle * DEG),
      noseY = -1.56 * Math.sin(this.angle * DEG);
    const slope = Math.tan((15 + this.angle) * DEG);
    let count = 0,
      sumX = 0,
      sumY = 0,
      sumXX = 0,
      sumXY = 0;
    for (let i = 1; i <= nx; i++) {
      const x = (i - 0.5) * dx - WIDTH / 2;
      if (x < noseX + 0.34 || x > noseX + 1.04) continue;
      let peak = 0,
        row = 0;
      const gradient = (j) =>
        q[4 * ((j - 1) * stride + i)] - q[4 * ((j + 1) * stride + i)];
      for (let j = 2; j < ny; j++) {
        const y = (j - 0.5) * dy - HEIGHT / 2;
        if (y < noseY + (x - noseX) * slope + dy * 2) continue;
        const d = gradient(j);
        if (d > peak) {
          peak = d;
          row = j;
        }
      }
      if (peak < 0.012 || row >= ny - 2 || row < 3) continue;
      const a = gradient(row - 1),
        b = gradient(row + 1);
      const denominator = 2 * (2 * peak - a - b);
      const offset = denominator > 1e-8 ? (b - a) / denominator : 0;
      const y = (row - 0.5 + offset) * dy - HEIGHT / 2;
      count++;
      sumX += x;
      sumY += y;
      sumXX += x * x;
      sumXY += x * y;
    }
    if (count < 6) return null;
    return Math.atan(
      (count * sumXY - sumX * sumY) / (count * sumXX - sumX * sumX),
    );
  }
  sample() {
    const { nx, ny, q, gamma, stride } = this;
    const pixels = new Uint8Array(nx * ny * 4),
      velocity = new Float32Array(nx * ny * 2);
    let crossflow = 0;
    const byte = (x) => Math.round(255 * Math.max(0, Math.min(1, x)));
    const p0 =
      (this.id === "nozzle" ? NPR : totalPressure(this.mach, gamma)) / gamma;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const n = (j + 1) * stride + i + 1,
          k = 4 * n,
          s = j * nx + i;
        const r = q[k],
          u = q[k + 1] / r,
          v = q[k + 2] / r;
        const p = (gamma - 1) * (q[k + 3] - 0.5 * r * (u * u + v * v));
        pixels[4 * s] = byte((Math.log(r) + 2) / 4);
        pixels[4 * s + 1] = byte(
          Math.hypot(u, v) / Math.sqrt((gamma * p) / r) / 6,
        );
        pixels[4 * s + 2] = byte(Math.sqrt(p / p0));
        pixels[4 * s + 3] = this.solid[n] ? 255 : 0;
        velocity[2 * s] = u;
        velocity[2 * s + 1] = v;
        if (!this.solid[n]) crossflow += Math.abs(v);
      }
    return {
      pixels,
      velocity,
      turbulence: crossflow / (nx * ny),
      wedgeBeta: this.wedgeShockAngle(),
      nx,
      ny,
      time: this.time,
    };
  }
}
