import * as T from "../vendor/three.js";
import { vec, railFrame, at } from "./geometry.js";
import { steel, brass } from "./bench.js";

const fogVertex = `
attribute vec4 parcel;
attribute vec3 source;
uniform float clock, pour, cold;
uniform vec3 nozzle, samplePos;
varying vec2 vUv; varying float age, seed, visibility, family, heightAboveTable;
void main(){
  vUv=uv*2.-1.; seed=parcel.y;family=parcel.z;
  float life=mix(2.5,5.0,parcel.w);
  age=fract(clock/life+parcel.x);
  float t=age*life;
  vec3 p=source;
  if(family<.5)p=nozzle;
  else if(family>1.5)p=samplePos+vec3(sin(seed)*.37,-.16,cos(seed)*.37);
  vec2 flow=vec2(sin(seed*1.13),cos(seed*.83));
  float fall=family<.5?1.4:1.0;
  float landing=sqrt(max(.02,p.y-.10)/fall);
  p.y=max(.16,p.y-fall*t*t);
  // Divergence-free planar curl from a smooth stream function.
  vec2 curl=vec2(cos(p.z*1.2+t*.9+seed),-cos(p.x*1.2-t*.6+seed));
  p.xz+=flow*(.08*t+.15*t*t)+curl*(.14*t)+vec2(.19,.05)*t;
  if(t>landing)p.y+=.026*sin(seed+t*2.);
  float size=(.14+(.35+.22*parcel.w)*t)*(family<.5?1.+pour*.25:1.);
  visibility=(family<.5?.43+pour*1.10:(family<1.5?.13+.20*cold+.22*pour:.16*cold+.14*pour));
  float a=seed+age*.85,c=cos(a),s=sin(a);
  vec2 q=mat2(c,-s,s,c)*position.xy;
  vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
  vec3 cameraUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  vec3 floorDepth=normalize(cross(vec3(0.,1.,0.),right));
  float pooling=smoothstep(landing-.26,landing+.46,t);
  vec3 offset=right*q.x*mix(1.08,1.43,pooling)+mix(cameraUp,floorDepth,pooling)*q.y;
  vec3 w=p+offset*size;heightAboveTable=w.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const fogFragment = `
varying vec2 vUv; varying float age,seed,visibility,family,heightAboveTable;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.54+n(p*2.13+7.4)*.28+n(p*4.23-2.)*.13+n(p*8.7)*.05;}
void main(){
  vec2 coord=vUv*2.1+vec2(seed,age*1.25);
  float vapor=fb(coord+vec2(fb(coord+1.7),fb(coord-4.2))*1.9);
  float edge=1.-smoothstep(.25,1.,length(vUv)+(vapor-.5)*.63);
  float a=edge*smoothstep(.15,.76,vapor)*smoothstep(0.,.12,age)*(1.-smoothstep(.51,1.,age))*visibility*smoothstep(.025,.26,heightAboveTable);
  if(a<.008)discard;
  vec3 light=mix(vec3(.39,.56,.59),vec3(.82,.91,.85),vapor*.8+vUv.y*.09);
  gl_FragColor=vec4(light,a*.65);
  #include <colorspace_fragment>
}`;
export function vapor(scene, nozzle) {
  const count = 245,
    quad = new T.PlaneGeometry(2, 2),
    g = new T.InstancedBufferGeometry();
  g.index = quad.index;
  g.setAttribute("position", quad.getAttribute("position"));
  g.setAttribute("uv", quad.getAttribute("uv"));
  const data = [],
    sources = new Float32Array(count * 3);
  let seed = 189;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < count; i++)
    data.push(rnd(), rnd() * 110, i < 82 ? 0 : i < 201 ? 1 : 2, rnd());
  g.setAttribute(
    "parcel",
    new T.InstancedBufferAttribute(new Float32Array(data), 4),
  );
  g.setAttribute("source", new T.InstancedBufferAttribute(sources, 3));
  g.instanceCount = count;
  const uniforms = {
    clock: { value: 2.4 },
    pour: { value: 0 },
    cold: { value: 0.7 },
    nozzle: { value: nozzle.clone() },
    samplePos: { value: vec() },
  };
  const m = new T.ShaderMaterial({
    uniforms,
    vertexShader: fogVertex,
    fragmentShader: fogFragment,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  });
  const cloud = new T.Mesh(g, m);
  cloud.frustumCulled = false;
  cloud.renderOrder = 4;
  scene.add(cloud);
  return {
    uniforms,
    setTrack(kind) {
      for (let i = 0; i < count; i++) {
        const f = railFrame(kind, (i * 0.61803398875) % 1),
          p = at(f, (i % 2 ? 1 : -1) * 0.51, -0.05);
        p.toArray(sources, i * 3);
      }
      g.attributes.source.needsUpdate = true;
    },
  };
}
export function transferLance(scene, anchor) {
  const group = new T.Group();
  scene.add(group);
  const count = 45,
    links = new T.InstancedMesh(
      new T.CylinderGeometry(0.043, 0.043, 1, 9),
      steel,
      count,
    );
  const ferrules = new T.InstancedMesh(
    new T.CylinderGeometry(0.059, 0.059, 0.035, 12),
    brass,
    9,
  );
  group.add(links, ferrules);
  links.frustumCulled = ferrules.frustumCulled = false;
  const tip = new T.Mesh(new T.CylinderGeometry(0.092, 0.067, 0.24, 24), brass);
  group.add(tip);
  const N = 106,
    positions = new Float32Array(N * 3),
    geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(positions, 3));
  const drops = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xc6f9ef,
      size: 0.038,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  drops.frustumCulled = false;
  group.add(drops);
  const curve = new T.CubicBezierCurve3(anchor.clone(), vec(), vec(), vec()),
    up = vec(0, 1, 0),
    dummy = new T.Object3D();
  let deployment = 0;
  return function (sample, pour, time, dt, vent) {
    deployment = T.MathUtils.damp(
      deployment,
      pour > 0.08 ? 1 : 0,
      pour > 0.08 ? 6 : 8,
      dt,
    );
    group.visible = deployment > 0.015;
    if (!group.visible) {
      vent.copy(anchor);
      return;
    }
    const end = sample.clone().add(vec(-0.33, 0.86, 0.07));
    tip.position.lerpVectors(anchor, end, deployment);
    curve.v1.copy(anchor).add(vec(0, -0.83 * deployment, 0.19 * deployment));
    curve.v2
      .copy(tip.position)
      .add(vec(-0.48, 1.17, -0.18).multiplyScalar(deployment));
    curve.v3.copy(tip.position);
    let prev = anchor;
    for (let i = 0; i < count; i++) {
      const p = curve.getPoint((i + 1) / count),
        dir = p.clone().sub(prev);
      dummy.position.addVectors(prev, p).multiplyScalar(0.5);
      dummy.scale.set(1, dir.length() + 0.015, 1);
      dummy.quaternion.setFromUnitVectors(up, dir.normalize());
      dummy.updateMatrix();
      links.setMatrixAt(i, dummy.matrix);
      if (i % 5 === 0) {
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        ferrules.setMatrixAt(i / 5, dummy.matrix);
      }
      prev = p;
    }
    links.instanceMatrix.needsUpdate =
      ferrules.instanceMatrix.needsUpdate = true;
    vent.copy(tip.position).y -= 0.12;
    const impact = sample.clone().add(vec(-0.12, 0.19, 0.06));
    for (let i = 0; i < N; i++) {
      const f = (time * 2.1 + i * 0.618034) % 1,
        s = f * f;
      const a = i * 2.3999 + time * 0.6,
        rad = 0.013 + 0.095 * f;
      positions[i * 3] =
        T.MathUtils.lerp(vent.x, impact.x, f) + Math.sin(a) * rad;
      positions[i * 3 + 1] = T.MathUtils.lerp(vent.y, impact.y, s);
      positions[i * 3 + 2] =
        T.MathUtils.lerp(vent.z, impact.z, f) + Math.cos(a) * rad;
    }
    drops.visible = deployment > 0.8 && pour > 0.15;
    geo.attributes.position.needsUpdate = true;
  };
}
export function impactSparks(scene) {
  const N = 45,
    geometry = new T.BufferGeometry(),
    positions = new Float32Array(N * 3),
    colors = new Float32Array(N * 3);
  const speeds = Array.from({ length: N }, (_, i) => {
    const a = i * 2.39996,
      r = 0.45 + (i % 7) * 0.21;
    new T.Color(i % 4 ? 0xffb66b : 0xffefd0).toArray(colors, i * 3);
    return vec(Math.cos(a) * r, 1.05 + (i % 6) * 0.27, Math.sin(a) * r);
  });
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  const mat = new T.PointsMaterial({
    size: 0.035,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const points = new T.Points(geometry, mat);
  points.visible = false;
  points.frustumCulled = false;
  scene.add(points);
  let age = 10;
  return {
    fire(p) {
      points.position.copy(p);
      age = 0;
    },
    update(dt) {
      age += dt;
      points.visible = age < 0.73;
      if (!points.visible) return;
      for (let i = 0; i < N; i++) {
        positions[3 * i] = speeds[i].x * age;
        positions[3 * i + 1] = speeds[i].y * age - 4.4 * age * age;
        positions[3 * i + 2] = speeds[i].z * age;
      }
      geometry.attributes.position.needsUpdate = true;
      mat.opacity = Math.max(0, 1 - age / 0.73);
    },
  };
}
export function laserBeams(scene) {
  const g = new T.BufferGeometry(),
    pos = new Float32Array(12);
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  const m = new T.LineBasicMaterial({
    color: 0xff6947,
    transparent: true,
    opacity: 0.22,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const obj = new T.LineSegments(g, m);
  obj.frustumCulled = false;
  scene.add(obj);
  return function (sensors, sample, heating) {
    sensors.forEach((sensor, i) => {
      const end = vec((i ? 1 : -1) * 0.42, 0.13, 0)
        .applyQuaternion(sample.quaternion)
        .add(sample.position);
      sensor.lookAt(end);
      const start = vec(0, 0, 0.49)
        .applyQuaternion(sensor.quaternion)
        .add(sensor.position);
      start.toArray(pos, i * 6);
      end.toArray(pos, i * 6 + 3);
    });
    m.opacity = heating ? 0.83 : 0.19;
    m.color.setHex(heating ? 0xff663c : 0xf4a888);
    g.attributes.position.needsUpdate = true;
  };
}
