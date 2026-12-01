import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const v = (x, y, z) => new T.Vector3(x, y, z);
export const tau = Math.PI * 2;
export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function studio(renderer, scene) {
  // Long photographic softboxes and the warm overhead strip reflected in the metal.
  const width = 256,
    height = 128,
    pixels = new Float32Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const u = x / width,
        w = y / height;
      const panel = (cx, cy, sx, sy) =>
        Math.exp(-Math.pow((u - cx) / sx, 8) - Math.pow((w - cy) / sy, 8));
      const soft = panel(0.23, 0.66, 0.075, 0.2) * 3.8 + panel(0.68, 0.68, 0.12, 0.065) * 4.2;
      const warm = panel(0.45, 0.71, 0.044, 0.21) * 4.5;
      const rim = panel(0.87, 0.55, 0.027, 0.17) * 3;
      const sky = 0.12 + 0.42 * Math.pow(w, 2);
      pixels.set(
        [
          sky + soft + warm + rim * 0.53,
          sky + soft * 0.97 + warm * 0.66 + rim * 0.93,
          sky + soft * 0.87 + warm * 0.36 + rim,
          1,
        ],
        (y * width + x) * 4,
      );
    }
  }
  const texture = new T.DataTexture(pixels, width, height, T.RGBAFormat, T.FloatType);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  const generator = new T.PMREMGenerator(renderer);
  scene.environment = generator.fromEquirectangular(texture).texture;
  texture.dispose();
  generator.dispose();
}

let millFinish;
export function metal(color, roughness = 0.32, metalness = 0.78) {
  if (!millFinish) {
    const rand = randomSequence(7803),
      n = 256,
      data = new Uint8Array(n * n * 4);
    for (let row = 0; row < n; row += 1) {
      const line = rand() * 0.38;
      for (let col = 0; col < n; col += 1) {
        const value = 114 + Math.round((line + rand() * 0.19) * 160);
        data.set([value, value, value, 255], (row * n + col) * 4);
      }
    }
    millFinish = new T.DataTexture(data, n, n);
    millFinish.wrapS = millFinish.wrapT = T.RepeatWrapping;
    millFinish.minFilter = T.LinearMipmapLinearFilter;
    millFinish.magFilter = T.LinearFilter;
    millFinish.generateMipmaps = true;
    millFinish.needsUpdate = true;
  }
  return new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    roughnessMap: metalness > 0.35 ? millFinish : null,
    bumpMap: metalness > 0.35 ? millFinish : null,
    bumpScale: 0.009,
  });
}
export function luminous(color, intensity = 1) {
  return new T.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.32,
    metalness: 0.18,
  });
}

const vertex = `
varying vec2 tex;
varying vec3 world, norm;
void main(){
  tex = uv;
  vec4 p = modelMatrix * vec4(position, 1.);
  world = p.xyz;
  norm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * p;
}`;
const finish = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

export function glass(alpha, thickness) {
  return new T.ShaderMaterial({
    vertexShader: vertex,
    transparent: true,
    depthWrite: false,
    side: T.FrontSide,
    uniforms: { base: { value: alpha }, edge: { value: thickness } },
    fragmentShader:
      `varying vec3 world, norm;
    uniform float base, edge;
    void main(){
      vec3 n = normalize(norm);
      vec3 eye = normalize(cameraPosition - world);
      float fresnel = pow(1. - abs(dot(eye,n)), 3.);
      vec3 ray = reflect(-eye,n);
      float strip = smoothstep(.15,.86,cos(ray.y*8.7+ray.x*3.2)) * smoothstep(-.1,.4,ray.y);
      vec3 tint = mix(vec3(.16,.38,.35),vec3(.8,1.,.91),strip);
      gl_FragColor=vec4(tint,base + fresnel*edge + strip*base*.68);
    ` + finish,
  });
}

export function coolant(uniforms) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader:
      `varying vec2 tex;varying vec3 world,norm;
    uniform vec3 dye;uniform float phase;
    void main(){
      float along=tex.x*11.-phase;
      float stripe=.5+.5*cos(6.283*(along+tex.y*.15));
      float crest=pow(stripe,9.);
      float rim=pow(1.-abs(dot(normalize(cameraPosition-world),normalize(norm))),2.2);
      float strand=.5+.5*sin(tex.y*18.85+tex.x*29.-phase*1.5);
      gl_FragColor=vec4(dye*(.45+.32*strand+1.95*crest+2.1*rim)+vec3(.42,.52,.52)*pow(crest*rim,2.),1.);
    ` + finish,
  });
}

export function hologram(texture, uniforms) {
  return new T.ShaderMaterial({
    uniforms: { map: { value: texture }, ...uniforms },
    vertexShader: vertex,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    fragmentShader:
      `varying vec2 tex;uniform sampler2D map;uniform vec3 dye;uniform float phase;
    void main(){
      vec2 address=tex*vec2(32.,8.);
      vec2 cell=fract(address);
      float tile=smoothstep(.06,.20,min(cell.x,cell.y))*smoothstep(.06,.20,min(1.-cell.x,1.-cell.y));
      float bank=step(.12,mod(address.x,8.));
      float value=texture2D(map,(floor(address)+.5)/vec2(32.,8.)).r;
      float sweep=.75+.25*cos(tex.x*18.-phase*2.);
      gl_FragColor=vec4(mix(dye,vec3(.72,1.,.86),value*.48)*(value*2.6+.16)*sweep,.17+tile*bank*(.36+.44*value));
    ` + finish,
  });
}

export function addDesk(scene) {
  const mat = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader:
      `varying vec3 world;
    float hash(vec2 p){return fract(sin(dot(p,vec2(17.31,117.37)))*4315.17);}
    void main(){
      vec2 p=world.xz;
      float nearBox=length(max(abs(p)-vec2(3.18,1.64),vec2(0.)));
      float shadow=mix(.24,1.,smoothstep(0.,1.24,nearBox));
      float wash=exp(-dot((p-vec2(3.,-1.))*vec2(.14,.15),(p-vec2(3.,-1.))*vec2(.14,.15)));
      float lamp=exp(-dot((p-vec2(-2.,-6.))*vec2(.15,.22),(p-vec2(-2.,-6.))*vec2(.15,.22)));
      float machining=hash(floor(p*vec2(10.,390.)));
      float grain=hash(floor(gl_FragCoord.xy));
      vec3 c=vec3(.012,.016,.014) + wash*vec3(.030,.043,.038)+lamp*vec3(.040,.029,.018);
      c*=shadow*(.91+.08*machining+.07*grain);
      gl_FragColor=vec4(c,1.);
    ` + finish,
  });
  const floor = new T.Mesh(new T.PlaneGeometry(400, 400), mat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.008;
  scene.add(floor);
}

const unitBox = new T.BoxGeometry(),
  unitSphere = new T.SphereGeometry(1, 12, 8);
const cylCache = new Map();
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export function box(parent, mat, x, y, z, w, h, d, radius = 0) {
  const geom = radius
    ? new RoundedBoxGeometry(w, h, d, 1, Math.min(radius, w / 2, h / 2, d / 2))
    : unitBox;
  const m = mesh(parent, geom, mat, x, y, z);
  if (!radius) m.scale.set(w, h, d);
  return m;
}
export function cylinder(parent, mat, x, y, z, r, h, axis = "y", sides = 24) {
  if (!cylCache.has(sides)) cylCache.set(sides, new T.CylinderGeometry(1, 1, 1, sides));
  const m = mesh(parent, cylCache.get(sides), mat, x, y, z);
  m.scale.set(r, h, r);
  if (axis === "z") m.rotation.x = Math.PI / 2;
  if (axis === "x") m.rotation.z = Math.PI / 2;
  return m;
}
export function sphere(parent, mat, x, y, z, rx, ry = rx, rz = rx) {
  const m = mesh(parent, unitSphere, mat, x, y, z);
  m.scale.set(rx, ry, rz);
  return m;
}
export function wire(parent, mat, coords, r, segments = 32, radial = 8) {
  const path = new T.CatmullRomCurve3(coords.map((p) => v(...p)));
  return mesh(parent, new T.TubeGeometry(path, segments, r, radial, false), mat);
}
// Round only the elbows of a hard line, preserving the straight glass spans.
export function hardPath(points, radius = 0.18) {
  const pts = points.map((p) => v(...p)),
    path = new T.CurvePath();
  let start = pts[0];
  for (let i = 1; i < pts.length - 1; i += 1) {
    const a = pts[i - 1],
      b = pts[i],
      c = pts[i + 1];
    const cut = Math.min(radius, a.distanceTo(b) * 0.45, c.distanceTo(b) * 0.45);
    const entry = b.clone().add(a.clone().sub(b).setLength(cut));
    const end = b.clone().add(c.clone().sub(b).setLength(cut));
    path.add(new T.LineCurve3(start, entry));
    path.add(new T.QuadraticBezierCurve3(entry, b, end));
    start = end;
  }
  path.add(new T.LineCurve3(start, pts.at(-1)));
  return path;
}

export function batch(root, destination) {
  // Consolidate fixed parts by material. Camera stations never rebuild the specimen.
  root.updateMatrixWorld(true);
  const buckets = new Map();
  root.traverse((part) => {
    if (!part.isMesh) return;
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    geometry.applyMatrix4(part.matrixWorld);
    const key = part.material;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(geometry);
  });
  for (const [material, geometries] of buckets) {
    const result = new T.Mesh(mergeGeometries(geometries), material);
    result.castShadow = !material.transparent;
    result.receiveShadow = material.isMeshStandardMaterial;
    // Thin inner sleeves and holograms precede the removable enclosure panes.
    result.renderOrder = material.userData.order || 0;
    destination.add(result);
    geometries.forEach((g) => g.dispose());
  }
}

export function lettering(draw, width = 1024, height = 128) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  draw(c.getContext("2d"), width, height);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
}
