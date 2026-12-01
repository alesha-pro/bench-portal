// Coordinates describe the lower corner of a unit cube. Water level is y = 0.
export const WIDTH = 80, DEPTH = 64, HEIGHT = 64;
const LAYER = WIDTH * DEPTH;

export const palette = {
  rock: ['#656b68', 0.14], shale: ['#495858', 0.14], limestone: ['#b2a98e', 0.12],
  moss: ['#839349', 0.18], grass: ['#a3ac58', 0.12], darkGrass: ['#596e42', 0.13],
  chalk: ['#f2deb5', 0.075], brick: ['#bf4936', 0.11], brickDark: ['#95432f', 0.1],
  trim: ['#e6bd81', 0.08], metal: ['#344c52', 0.08], zinc: ['#668084', 0.1],
  glass: ['#78c9cb', 0.05], lamp: ['#ffd673', 0.04], brass: ['#c39147', 0.11],
  wood: ['#a47245', 0.15, true], darkWood: ['#70513b', 0.15, true],
  plank: ['#cc9d66', 0.13, true], crate: ['#ca924f', 0.11, true],
  red: ['#be533b', 0.09], redWood: ['#bd5239', 0.12, true], tile: ['#40585b', 0.12],
  roof: ['#b66942', 0.1], rubber: ['#343e40', 0.08], ocher: ['#e8af56', 0.09],
  fuel: ['#e38a46', 0.07, true], blossom: ['#ebad9c', 0.12, true],
  leaf: ['#768847', 0.17, true], petal: ['#f5d4bd', 0.08, true]
};
export const names = ['', ...Object.keys(palette)];
export const material = Object.fromEntries(names.map((name, index) => [name, index]));
export const combustible = names.map(name => Boolean(palette[name]?.[2]));

export function noise(x, y, z) {
  let n = Math.imul(x + 521, 374761393) + Math.imul(z + 913, 668265263) + Math.imul(y + 311, 1597334677);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export class VoxelGrid {
  constructor() {
    this.cells = new Uint8Array(LAYER * HEIGHT);
    this.live = new Set();
    this.burning = new Map();
    this.seen = new Uint8Array(this.cells.length);
    this.queue = new Int32Array(this.cells.length);
    this.collapsed = 0;
  }
  index(x, y, z) {
    const ix = x + WIDTH / 2, iz = z + DEPTH / 2;
    return ix < 0 || ix >= WIDTH || iz < 0 || iz >= DEPTH || y < 0 || y >= HEIGHT ? -1 : ix + iz * WIDTH + y * LAYER;
  }
  pos(id) {
    return [id % WIDTH - WIDTH / 2, Math.floor(id / LAYER), Math.floor(id / WIDTH) % DEPTH - DEPTH / 2];
  }
  put(x, y, z, kind) {
    const id = this.index(x, y, z);
    if (id < 0) return;
    this.cells[id] = typeof kind === 'number' ? kind : material[kind];
    this.live.add(id);
  }
  cut(id, removed) {
    const kind = this.cells[id];
    if (!kind) return;
    removed.push({id, kind});
    this.cells[id] = 0;
    this.live.delete(id);
    this.burning.delete(id);
  }
  around(id, visit) {
    const x = id % WIDTH, z = Math.floor(id / WIDTH) % DEPTH;
    if (x) visit(id - 1);
    if (x < WIDTH - 1) visit(id + 1);
    if (z) visit(id - WIDTH);
    if (z < DEPTH - 1) visit(id + WIDTH);
    if (id >= LAYER) visit(id - LAYER);
    if (id + LAYER < this.cells.length) visit(id + LAYER);
  }
  blast(center, radius = 5.4) {
    const removed = [], [cx, cy, cz] = center, bound = Math.ceil(radius);
    for (let y = -bound; y <= bound; y += 1)
      for (let z = -bound; z <= bound; z += 1)
        for (let x = -bound; x <= bound; x += 1)
          if (x * x + y * y + z * z <= radius * radius)
            this.cut(this.index(cx + x, cy + y, cz + z), removed);
    return removed;
  }
  slice([cx, cy, cz], dx, dz) {
    const removed = [], norm = Math.hypot(dx, dz) || 1;
    dx /= norm;
    dz /= norm;
    for (let x = cx - 26; x <= cx + 26; x += 1)
      for (let z = cz - 26; z <= cz + 26; z += 1) {
        const along = (x - cx) * dx + (z - cz) * dz;
        const across = (x - cx) * dz - (z - cz) * dx;
        if (along >= -2 && along <= 23 && Math.abs(across) <= 4.5) {
          this.cut(this.index(x, cy, z), removed);
        }
      }
    return removed;
  }
  ignite(id) {
    if (!combustible[this.cells[id]] || this.burning.has(id)) return false;
    this.burning.set(id, 0);
    return true;
  }
  fireStep() {
    const removed = [], newFires = [];
    for (const [id, age] of this.burning) {
      const next = age + 1;
      this.burning.set(id, next);
      if (next >= 3) this.around(id, other => {
        if (combustible[this.cells[other]] && !this.burning.has(other) &&
          next >= 3 + Math.floor(noise(id, other, 17) * 7)) newFires.push(other);
      });
      if (next >= 13 + Math.floor(noise(id, 71, 2) * 6)) this.cut(id, removed);
    }
    for (const id of newFires) this.ignite(id);
    return removed;
  }
  detach() {
    const {seen, queue, cells} = this;
    seen.fill(0);
    let head = 0, tail = 0;
    const enqueue = id => {
      if (!cells[id] || seen[id]) return;
      seen[id] = 1;
      queue[tail++] = id;
    };
    const flood = () => {
      while (head < tail) this.around(queue[head++], enqueue);
    };
    for (let id = 0; id < LAYER; id += 1) enqueue(id);
    flood();
    const clusters = [];
    for (const id of this.live) {
      if (seen[id]) continue;
      const start = tail, cluster = [];
      enqueue(id);
      flood();
      for (let i = start; i < tail; i += 1) this.cut(queue[i], cluster);
      this.collapsed += cluster.length;
      clusters.push(cluster);
    }
    return clusters;
  }
  snapshot() {
    return {cells: this.cells.slice(), burning: [...this.burning], collapsed: this.collapsed};
  }
  restore(state) {
    this.cells.set(state.cells);
    this.burning = new Map(state.burning);
    this.collapsed = state.collapsed;
    this.live.clear();
    for (let i = 0; i < this.cells.length; i += 1) if (this.cells[i]) this.live.add(i);
  }
  // Voxel DDA visits cells in ray order, independent of mesh packing and triangle count.
  pick(origin, direction) {
    const lo = [-WIDTH / 2, 0, -DEPTH / 2], hi = [WIDTH / 2, HEIGHT, DEPTH / 2];
    let enter = 0, leave = Infinity;
    for (let a = 0; a < 3; a += 1) {
      if (Math.abs(direction[a]) < 1e-9) {
        if (origin[a] < lo[a] || origin[a] >= hi[a]) return -1;
        continue;
      }
      const t0 = (lo[a] - origin[a]) / direction[a], t1 = (hi[a] - origin[a]) / direction[a];
      enter = Math.max(enter, Math.min(t0, t1));
      leave = Math.min(leave, Math.max(t0, t1));
    }
    if (enter > leave) return -1;
    const p = origin.map((v, a) => v + direction[a] * (enter + 0.00001));
    const v = p.map(Math.floor), step = direction.map(Math.sign);
    const delta = direction.map(d => d === 0 ? Infinity : Math.abs(1 / d));
    const t = p.map((n, a) => step[a] === 0 ? Infinity : (v[a] + (step[a] > 0 ? 1 : 0) - n) / direction[a]);
    for (;;) {
      const id = this.index(...v);
      if (id < 0 || this.cells[id]) return id;
      const a = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : (t[1] < t[2] ? 1 : 2);
      v[a] += step[a];
      t[a] += delta[a];
    }
  }
}
