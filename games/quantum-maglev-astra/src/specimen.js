import * as T from "../vendor/three.js";
import { TAU, vec, Batch, mesh, surface, rotation } from "./geometry.js";
import { brass, black, chrome, copper } from "./bench.js";

const crystalGLSL = `
float grain(vec2 p){return fract(sin(dot(p,vec2(27.71,91.53)))*43758.5453);}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
}
float frostSprig(vec2 p) {
  vec2 cell=floor(p);vec2 q=fract(p)-.5;
  q-=.19*(vec2(grain(cell+3.),grain(cell+7.))-.5);
  float r=length(q),a=abs(mod(atan(q.y,q.x)+grain(cell)*2.+.5236,1.0472)-.5236);
  vec2 k=r*vec2(cos(a),sin(a));
  float shaft=abs(k.y),branches=abs(abs(fract(k.x*11.)-.5)*.09-k.y*.64);
  float flake=max(exp(-110.*shaft),exp(-125.*branches)*(1.-smoothstep(.02,.16,k.y)));
  return flake*(1.-smoothstep(.12,.52,r));
}
`;

export function specimen(scene) {
  const group = new T.Group();
  scene.add(group);
  const cold = { value: 0.64 },
    wet = { value: 0.75 },
    cut = { value: 0 },
    cutDirection = { value: new T.Vector2(0, 1) };
  function treated(material, isCore = false) {
    const m = material.clone();
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        coldness: cold,
        moisture: wet,
        cutaway: cut,
        cutDirection,
      });
      s.vertexShader =
        "varying vec3 crystalPoint;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        #ifdef USE_INSTANCING
        crystalPoint=(instanceMatrix*vec4(position,1.)).xyz;
        #else
        crystalPoint=position;
        #endif`,
        );
      s.fragmentShader =
        "uniform float coldness,moisture,cutaway; uniform vec2 cutDirection; varying vec3 crystalPoint;\n" +
        crystalGLSL +
        s.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        float along=dot(crystalPoint.xz,cutDirection);
        float across=dot(crystalPoint.xz,vec2(-cutDirection.y,cutDirection.x));
        if(cutaway>.5 && along > .015+.36*abs(across)) discard;
        vec2 coord=crystalPoint.xz+crystalPoint.yy*vec2(.25,1.3);
        float strata=noise2(coord*13.)*.55+noise2(coord*38.)*.31+noise2(coord*100.)*.14;
        float dendrite=frostSprig(coord*5.)+.45*frostSprig(coord*11.+3.);
        float coverage=smoothstep(.82,1.06,strata+.39*coldness+.18*moisture);
        float frost=clamp((coverage*.75+dendrite*1.25)*coldness*${isCore ? "1." : "0.22"},0.,.89);
        ${isCore ? "diffuseColor.rgb*=.55+1.2*strata;" : ""}
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.88,.85),frost);`,
        );
    };
    m.customProgramCacheKey = () => (isCore ? "frost-core" : "frost-metal");
    return m;
  }
  const holder = treated(copper),
    nickel = treated(chrome),
    stud = treated(brass),
    dark = treated(black);
  const core = treated(surface(0x19515b, 0.48, 0.29), true);
  const b = new Batch(group);
  b.cyl(dark, 0, -0.115, 0, 0.626, 0.12);
  b.cyl(holder, 0, 0, 0, 0.672, 0.21);
  for (let i = 0; i < 6; i++)
    b.ring(
      i === 1 || i === 4 ? stud : holder,
      0,
      -0.138 + i * 0.052,
      0,
      0.675,
      1.02,
    );
  b.ring(nickel, 0, -0.178, 0, 0.616, 0.7);
  b.ring(stud, 0, 0.153, 0, 0.617, 0.85);
  b.cyl(core, 0, 0.081, 0, 0.575, 0.255);
  b.ring(nickel, 0, 0.182, 0, 0.572, 0.58);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.42,
      x = Math.cos(a),
      z = Math.sin(a);
    b.box(stud, x * 0.633, 0, z * 0.633, 0.124, 0.35, 0.14, rotation(0, -a, 0));
    b.cyl(nickel, x * 0.628, 0.184, z * 0.628, 0.05, 0.027);
    b.box(
      dark,
      x * 0.628,
      0.199,
      z * 0.628,
      0.059,
      0.004,
      0.012,
      rotation(0, a, 0),
    );
  }
  // Irregular ceramic grains break the perfectly machined silhouette of the carrier.
  const flecks = new T.IcosahedronGeometry(1, 0);
  let seed = 532;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const ice = treated(surface(0x61858a, 0.35, 0.22));
  for (let i = 0; i < 68; i++) {
    const a = r() * TAU,
      rad = Math.sqrt(r()) * 0.542,
      size = 0.008 + r() * 0.03;
    b.put(
      flecks,
      i % 3 === 0 ? ice : core,
      vec(rad * Math.cos(a), 0.207, rad * Math.sin(a)),
      vec(size * 1.3, size * 0.55, size),
      rotation(r(), r() * TAU, r()),
    );
  }
  b.finish();
  const inside = mesh(
    group,
    new T.CylinderGeometry(0.545, 0.545, 0.21, 64),
    new T.MeshBasicMaterial({
      color: 0x2fa08e,
      wireframe: true,
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
    }),
    0,
    0.035,
    0,
  );
  inside.visible = false;
  const tubes = new T.Group();
  group.add(tubes);
  const filaments = new Batch(tubes),
    vortex = new T.MeshBasicMaterial({ color: 0xffbe78, toneMapped: false }),
    sheath = new T.MeshBasicMaterial({
      color: 0xff9d4f,
      transparent: true,
      opacity: 0.13,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
  for (let iz = -3; iz <= 3; iz++)
    for (let ix = -3; ix <= 3; ix++) {
      const x = (ix + (iz % 2) * 0.5) * 0.17,
        z = iz * 0.153;
      if (x * x + z * z > 0.205) continue;
      filaments.cyl(vortex, x, 0.03, z, 0.006, 0.77);
      filaments.cyl(sheath, x, 0.03, z, 0.017, 0.75);
    }
  filaments.finish();
  tubes.visible = false;
  const glow = mesh(
    group,
    new T.PlaneGeometry(1.65, 1.65),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { strength: { value: 1 } },
      vertexShader:
        "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 vUv;uniform float strength;void main(){float r=length(vUv-.5)*2.;float a=exp(-4.*r*r)*(1.-smoothstep(.7,1.,r));gl_FragColor=vec4(.12,.84,.66,a*.25*strength);}",
    }),
    0,
    -0.199,
    0,
  );
  glow.rotation.x = -Math.PI / 2;
  glow.castShadow = glow.receiveShadow = false;
  return {
    group,
    update(temperature, moisture, pinned, xray, dt, camera) {
      const target = T.MathUtils.clamp((92 - temperature) / 21, 0, 1);
      cold.value = T.MathUtils.damp(
        cold.value,
        target,
        temperature > 92 ? 3.8 : 1.0,
        dt,
      );
      wet.value = moisture;
      cut.value = Number(xray);
      inside.visible = xray;
      tubes.visible = xray && pinned;
      if (xray) {
        const eye = camera.position
          .clone()
          .sub(group.position)
          .applyQuaternion(group.quaternion.clone().invert());
        if (Math.hypot(eye.x, eye.z) > 0.01)
          cutDirection.value.set(eye.x, eye.z).normalize();
      }
      glow.material.uniforms.strength.value = pinned
        ? 0.8 + cold.value * 0.5
        : 0;
    },
  };
}
