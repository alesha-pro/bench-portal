import { makeAssembly } from "./assembly.js";
import * as shader from "./shaders.js";

const TAU = Math.PI * 2;
const presets = {
  cutaway: [1.69, 0.49, 4.7, 0, -0.18, 0],
  divertor: [1.26, 0.16, 3.18, 0, -1.0, 0.68],
  coils: [-0.5, 0.32, 4.1, 0, 0.05, 0],
  top: [1.52, 1.48, 5.64, 0, 0, 0],
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function program(gl, vert, frag) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p));
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(p, i).name;
    uniforms[name] = gl.getUniformLocation(p, name);
  }
  return { p, uniforms };
}

function mesh(gl, vertices, indices, fields) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  const stride = fields.reduce((a, b) => a + b, 0) * 4;
  let offset = 0;
  fields.forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, offset);
    offset += n * 4;
  });
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: indices.length };
}

function plasmaMesh(gl) {
  const values = [],
    indices = [];
  const n = 112,
    m = 44;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      values.push((TAU * i) / n, (TAU * j) / m);
      if (i < n && j < m) {
        const k = i * (m + 1) + j;
        indices.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1);
      }
    }
  return mesh(gl, new Float32Array(values), new Uint32Array(indices), [2]);
}

export class Viewport {
  constructor(canvas, onOrbit) {
    this.canvas = canvas;
    this.onOrbit = onOrbit;
    this.gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!this.gl) throw new Error("WebGL 2 is unavailable");
    this.angle = 154;
    this.field = true;
    this.labels = true;
    this.camera = [...presets.cutaway];
    this.goal = [...this.camera];
    this.markers = [...canvas.parentElement.querySelectorAll("[data-marker]")];
    this.ruler = canvas.parentElement.querySelector(".scale i");
    this.pointers = new Map();
    this.init();
    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(canvas);
    this.measure();
    this.bindCamera();
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this.init();
      this.measure();
      this.lost = false;
    });
  }

  init() {
    const gl = this.gl;
    this.ground = program(gl, shader.groundVert, shader.groundFrag);
    this.metal = program(gl, shader.metalVert, shader.metalFrag);
    this.plasma = program(gl, shader.plasmaVert, shader.plasmaFrag);
    this.lines = program(gl, shader.fieldVert, shader.fieldFrag);
    const data = makeAssembly();
    this.machine = mesh(gl, data.vertices, data.indices, [3, 3, 1, 1]);
    this.cloud = plasmaMesh(gl);
  }

  measure() {
    const { canvas, gl } = this;
    this.width = canvas.clientWidth;
    this.height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.65);
    canvas.width = Math.max(1, Math.round(this.width * ratio));
    canvas.height = Math.max(1, Math.round(this.height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  preset(name) {
    this.goal = [...presets[name]];
    this.goal[0] =
      this.camera[0] +
      Math.atan2(
        Math.sin(this.goal[0] - this.camera[0]),
        Math.cos(this.goal[0] - this.camera[0]),
      );
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      this.camera = [...this.goal];
  }

  bindCamera() {
    const c = this.canvas,
      pts = this.pointers;
    const separation = () => {
      const [a, b] = [...pts.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const zoom = (f) => {
      this.goal[2] = clamp(this.goal[2] * f, 2.5, 7.5);
      this.onOrbit();
    };
    const orbit = (x, y) => {
      this.goal[0] -= x * 0.007;
      this.goal[1] = clamp(this.goal[1] + y * 0.006, 0.085, 1.55);
      this.onOrbit();
    };
    c.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      c.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    c.addEventListener("pointermove", (e) => {
      const old = pts.get(e.pointerId);
      if (!old) return;
      const d = separation();
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && d > 2) zoom(d / Math.max(2, separation()));
      else if (pts.size === 1) orbit(e.clientX - old.x, e.clientY - old.y);
    });
    c.addEventListener("lostpointercapture", (e) => pts.delete(e.pointerId));
    c.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        zoom(Math.exp(clamp(e.deltaY, -140, 140) * 0.0017));
      },
      { passive: false },
    );
    c.addEventListener("keydown", (e) => {
      const delta = {
        ArrowLeft: [-13, 0],
        ArrowRight: [13, 0],
        ArrowUp: [0, 11],
        ArrowDown: [0, -11],
      }[e.key];
      if (delta) {
        e.preventDefault();
        orbit(...delta);
      }
      if (e.key === "+" || e.key === "=") zoom(0.9);
      if (e.key === "-") zoom(1.11);
    });
  }

  draw(p, dt) {
    if (this.lost || !this.height) return;
    const gl = this.gl;
    const damping = 1 - Math.exp(-dt * 11);
    this.camera = this.camera.map((v, i) => v + (this.goal[i] - v) * damping);
    const [phi, elev, span, x, y, z] = this.camera,
      cs = Math.cos(phi),
      sn = Math.sin(phi);
    const h = Math.sin(elev),
      w = Math.cos(elev);
    const right = [sn, 0, -cs],
      up = [-h * cs, w, -h * sn],
      back = [w * cs, h, w * sn];
    const aspect = this.width / this.height,
      half = Math.max(span, (span * 1.4) / aspect);
    const sx = 1 / (half * aspect),
      sy = 1 / half;
    const t = p.age,
      q = p.quenchAge,
      active = p.phase === "running";
    const kink = active ? 0 : Math.min(1, q * 3) * Math.exp(-q * 0.69);
    const light = active ? 1 : Math.exp(-q * 3.4);
    const flash = active ? 0 : Math.exp(-q * 4.8);
    const u = {
      uTime: t,
      uShape: p.kappa * 0.99,
      uTri: p.inputs.shaped ? 0.35 : 0.12,
      uHeat: Math.min(1, 0.21 + p.core / 21) * light,
      uLoad: p.load,
      uQ: p.q95,
      uLight: light,
      uKink: kink,
      uFlash: flash,
      uElm: p.elm,
      uPedestal: p.high ? 1 : 0,
      uCut: (this.angle * Math.PI) / 360,
      uBeam: 0,
    };
    function use(prog) {
      gl.useProgram(prog.p);
      const m = prog.uniforms;
      gl.uniform3fv(m.uRight, right);
      gl.uniform3fv(m.uUp, up);
      gl.uniform3fv(m.uBack, back);
      gl.uniform3f(m.uFocus, x, y, z);
      gl.uniform2f(m.uScale, sx, sy);
      for (const k in u) if (m[k]) gl.uniform1f(m[k], u[k]);
    }
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    use(this.ground);
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    use(this.metal);
    gl.bindVertexArray(this.machine.vao);
    gl.drawElements(gl.TRIANGLES, this.machine.count, gl.UNSIGNED_INT, 0);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    if (light > 0.003) {
      use(this.plasma);
      gl.bindVertexArray(this.cloud.vao);
      gl.uniform1f(this.plasma.uniforms.uCorePass, 1);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElements(gl.TRIANGLES, this.cloud.count, gl.UNSIGNED_INT, 0);
      gl.uniform1f(this.plasma.uniforms.uCorePass, 0);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        this.cloud.count,
        gl.UNSIGNED_INT,
        0,
        12,
      );
      gl.uniform1f(this.plasma.uniforms.uCorePass, 2);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        this.cloud.count,
        gl.UNSIGNED_INT,
        0,
        5,
      );
    }
    const beam = p.phase === "current";
    if ((this.field && light > 0.03) || beam) {
      u.uBeam = beam ? 1 : 0;
      if (beam) u.uLight = Math.min(1, (4.2 - q) * 0.7);
      use(this.lines);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.bindVertexArray(null);
      gl.drawArraysInstanced(gl.LINE_STRIP, 0, 601, beam ? 6 : 9);
    }
    this.ruler.style.width = (0.99 * sx * this.width * 0.5).toFixed(1) + "px";
    for (const m of this.markers) {
      const plasma = m.dataset.marker === "plasma";
      const shown =
        this.labels &&
        this.angle > 90 &&
        (plasma ? light > 0.18 : true) &&
        sn > 0.56 &&
        elev < 1.06;
      if (!shown) {
        m.hidden = true;
        continue;
      }
      const pt = plasma ? [1.74, 0.32, 2.64] : [-3.14, 2.23, -0.79];
      const d = [pt[0] - x, pt[1] - y, pt[2] - z];
      const dot = (v) => v[0] * d[0] + v[1] * d[1] + v[2] * d[2];
      const mx = (0.5 + 0.5 * sx * dot(right)) * this.width,
        my = (0.5 - 0.5 * sy * dot(up)) * this.height;
      m.hidden =
        mx < 50 || mx > this.width - 50 || my < 55 || my > this.height - 50;
      m.style.transform =
        "translate(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px)";
    }
  }
}
