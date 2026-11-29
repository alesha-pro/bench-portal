import * as T from "../vendor/three.js";

export const TAU = Math.PI * 2;
export const METERS_PER_UNIT = 0.019;
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const clamp = T.MathUtils.clamp;
export function surface(color, metalness = 0.5, roughness = 0.32, extra = {}) {
  return new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
}
export function lamp(color, intensity = 1) {
  return surface(color, 0.25, 0.26, {
    emissive: color,
    emissiveIntensity: intensity,
  });
}
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
export function milledBox(radius = 0.075) {
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3),
    points = g.attributes.position,
    normals = g.attributes.normal;
  const p = vec(),
    inside = vec(),
    n = vec();
  for (let i = 0; i < points.count; i++) {
    p.fromBufferAttribute(points, i);
    for (const axis of ["x", "y", "z"]) {
      const outer = Math.abs(p[axis]) > 0.4;
      p[axis] = Math.sign(p[axis]) * (outer ? 0.5 : 0.5 - radius);
      inside[axis] = clamp(p[axis], radius - 0.5, 0.5 - radius);
    }
    n.subVectors(p, inside).normalize();
    p.copy(inside).addScaledVector(n, radius);
    points.setXYZ(i, p.x, p.y, p.z);
    normals.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}
const boxGeo = milledBox();
const cylGeo = new T.CylinderGeometry(1, 1, 1, 40);
const ringGeo = new T.TorusGeometry(1, 0.033, 6, 64).rotateX(Math.PI / 2);
const dummy = new T.Object3D();
const identity = new T.Quaternion();
export const rotation = (x, y, z) =>
  new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
export class Batch {
  constructor(parent) {
    this.parent = parent;
    this.groups = new Map();
  }
  put(geometry, material, position, scale, quaternion = identity) {
    if (!this.groups.has(geometry)) this.groups.set(geometry, new Map());
    const materials = this.groups.get(geometry);
    if (!materials.has(material)) materials.set(material, []);
    dummy.position.copy(position);
    dummy.scale.copy(scale);
    dummy.quaternion.copy(quaternion);
    dummy.updateMatrix();
    materials.get(material).push(dummy.matrix.clone());
  }
  box(material, x, y, z, w, h, d, q) {
    this.put(boxGeo, material, vec(x, y, z), vec(w, h, d), q);
  }
  cyl(material, x, y, z, radius, height, q) {
    this.put(cylGeo, material, vec(x, y, z), vec(radius, height, radius), q);
  }
  ring(material, x, y, z, radius, thickness = 1, q) {
    this.put(
      ringGeo,
      material,
      vec(x, y, z),
      vec(radius, thickness, radius),
      q,
    );
  }
  rod(material, a, b, radius) {
    const axis = vec().subVectors(b, a);
    this.put(
      cylGeo,
      material,
      vec().addVectors(a, b).multiplyScalar(0.5),
      vec(radius, axis.length(), radius),
      new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), axis.normalize()),
    );
  }
  finish() {
    for (const [geometry, materials] of this.groups)
      for (const [material, matrices] of materials) {
        const inst = new T.InstancedMesh(geometry, material, matrices.length);
        matrices.forEach((mat, i) => inst.setMatrixAt(i, mat));
        inst.castShadow = inst.receiveShadow = true;
        this.parent.add(inst);
      }
    this.groups.clear();
  }
}
export function cable(parent, coords, radius, mat, segments = 40) {
  const curve = new T.CatmullRomCurve3(coords.map((p) => vec(...p)));
  return mesh(
    parent,
    new T.TubeGeometry(curve, segments, radius, 7, false),
    mat,
  );
}
export function canvasTexture(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function plaque(
  parent,
  text,
  detail,
  width,
  height,
  x,
  y,
  z,
  angle = 0,
  light = false,
) {
  const tex = canvasTexture(512, 128, (c, w, h) => {
    c.fillStyle = light ? "#c59055" : "#24312e";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = light ? "#573e29" : "#7e9886";
    c.lineWidth = 2;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = light ? "#271f17" : "#e1e8d8";
    c.font = "bold 41px Arial";
    c.fillText(text, 20, 61);
    c.font = "21px monospace";
    c.fillText(detail, 21, 100);
    for (let i = 0; i < 15; i++)
      c.fillRect(429 + i * 4, 24, i % 3 === 0 ? 3 : 1, 70);
  });
  const m = mesh(
    parent,
    new T.PlaneGeometry(width, height),
    surface(0xffffff, 0.34, 0.41, { map: tex }),
    x,
    y,
    z,
  );
  m.rotation.y = angle;
  return m;
}
export function pointOnTrack(kind, u) {
  if (kind === "helix") {
    const a = TAU * (1.29 * u - 0.14),
      r = 1 - 0.23 * u;
    return vec(4.53 * r * Math.cos(a), 1.73 + 3.17 * u, 2.5 * r * Math.sin(a));
  }
  const a = TAU * u + Math.PI / 2;
  if (kind === "eight")
    return vec(
      4.55 * Math.cos(a),
      1.97 + 0.95 * Math.sin(a) + 0.24 * Math.cos(a * 2),
      2.48 * Math.sin(2 * a),
    );
  return vec(
    4.47 * Math.cos(a),
    1.62 + 0.54 * (1 - Math.sin(a)) + 0.32 * Math.sin(2 * a + 0.38),
    2.47 * Math.sin(a),
  );
}
export function railFrame(kind, u) {
  const p = pointOnTrack(kind, u);
  const z = pointOnTrack(kind, u + 0.0001)
    .sub(pointOnTrack(kind, u - 0.0001))
    .normalize();
  const x = vec(0, 1, 0).cross(z).normalize();
  const y = z.clone().cross(x);
  const lap = Math.floor(u),
    frac = u - lap;
  let bank;
  if (kind === "mobius")
    bank =
      Math.PI * (lap + T.MathUtils.smoothstep(frac, 0.19, 0.8)) +
      0.16 * Math.sin(TAU * u);
  else if (kind === "eight") bank = 0.46 * Math.cos(TAU * u + 0.6);
  else bank = Math.PI + 0.14 * Math.sin(TAU * u);
  x.applyAxisAngle(z, bank);
  y.applyAxisAngle(z, bank);
  const q = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(x, y, z),
  );
  return { p, x, y, z, q };
}
export function at(f, x = 0, y = 0, z = 0) {
  return f.p
    .clone()
    .addScaledVector(f.x, x)
    .addScaledVector(f.y, y)
    .addScaledVector(f.z, z);
}
export function trackThumbnail(canvas, kind, selected) {
  const c = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  c.clearRect(0, 0, w, h);
  const project = ({ x, y, z }) => [
    w * 0.5 + (x * 0.91 - z * 0.45) * 9.0,
    h * 0.59 + (x * 0.16 + z * 0.56 - y * 0.56) * 8.0,
  ];
  for (const [j, offset] of [-0.44, 0.44].entries()) {
    c.beginPath();
    for (let i = 0; i <= 110; i++) {
      const f = railFrame(kind, i / 110),
        p = project(at(f, offset));
      i ? c.lineTo(...p) : c.moveTo(...p);
    }
    c.strokeStyle = selected
      ? j
        ? "#8ce5be"
        : "#4b997d"
      : j
        ? "#9bb2a6"
        : "#647a70";
    c.lineWidth = 1.7;
    c.stroke();
  }
  c.strokeStyle = selected ? "#659f85" : "#60756a";
  c.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const f = railFrame(kind, i / 40);
    c.beginPath();
    c.moveTo(...project(at(f, -0.44)));
    c.lineTo(...project(at(f, 0.44)));
    c.stroke();
  }
}
