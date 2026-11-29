import * as T from "../vendor/three.js";
import {
  TAU,
  METERS_PER_UNIT,
  vec,
  Batch,
  cable,
  canvasTexture,
  lamp,
  mesh,
  plaque,
  rotation,
  surface,
} from "./geometry.js";

export const steel = surface(0xa8b8ba, 0.88, 0.26),
  chrome = surface(0xc5d4ce, 0.95, 0.18);
export const black = surface(0x283330, 0.73, 0.32),
  rubber = surface(0x16201e, 0.08, 0.62);
export const brass = surface(0xb2854b, 0.82, 0.28),
  copper = surface(0xc87845, 0.88, 0.23);
export const green = surface(0x315c55, 0.54, 0.36),
  mint = lamp(0x28e8c5, 1.14),
  amber = lamp(0xff9345, 1.05);
export function studio(renderer, scene) {
  const w = 256,
    h = 128,
    data = new Float32Array(w * h * 4);
  const strips = [
    [0.32, 0.31, 0.1, 0.19, 3.9, 4.5, 4.4],
    [0.69, 0.38, 0.065, 0.26, 3.8, 2.35, 1.37],
    [0.96, 0.35, 0.1, 0.055, 2.5, 3.6, 4.6],
    [0.49, 0.09, 0.27, 0.09, 3, 3.5, 3.2],
    [0.11, 0.57, 0.075, 0.024, 0.75, 1.6, 1.8],
    [0.54, 0.5, 0.13, 0.018, 1.7, 2.2, 2],
  ];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = 1 - y / h,
        i = (y * w + x) * 4;
      const base = 0.06 + 0.11 * Math.max(0, Math.cos(v * Math.PI));
      const rgb = [base * 0.78, base, base * 0.95];
      for (const [cx, cy, sw, sh, r, g, b] of strips) {
        let dx = Math.abs(u - cx);
        dx = Math.min(dx, 1 - dx);
        const d = Math.pow(dx / sw, 6) + Math.pow((v - cy) / sh, 6),
          f = 1 / (1 + d);
        rgb[0] += r * f;
        rgb[1] += g * f;
        rgb[2] += b * f;
      }
      data.set([...rgb, 1], i);
    }
  const tex = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(tex).texture;
  scene.environmentIntensity = 0.63;
  tex.dispose();
  pm.dispose();
  scene.add(new T.HemisphereLight(0xb4d4da, 0x364740, 0.56));
  const key = new T.DirectionalLight(0xffe8c9, 2.9);
  key.position.set(-5, 10, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -9,
    right: 9,
    top: 8,
    bottom: -8,
    near: 1,
    far: 29,
  });
  key.shadow.bias = -0.00045;
  key.shadow.normalBias = 0.018;
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key);
  const rim = new T.DirectionalLight(0x8fd6f0, 2.0);
  rim.position.set(-4, 5, -7);
  scene.add(rim);
  const warm = new T.DirectionalLight(0xffb478, 1.15);
  warm.position.set(6, 3, 2);
  scene.add(warm);
}
function roundedDeck(w, d, h, r) {
  const s = new T.Shape(),
    x = -w / 2,
    z = -d / 2;
  s.moveTo(x + r, z);
  s.lineTo(-x - r, z);
  s.quadraticCurveTo(-x, z, -x, z + r);
  s.lineTo(-x, -z - r);
  s.quadraticCurveTo(-x, -z, -x - r, -z);
  s.lineTo(x + r, -z);
  s.quadraticCurveTo(x, -z, x, -z - r);
  s.lineTo(x, z + r);
  s.quadraticCurveTo(x, z, x + r, z);
  const geo = new T.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 5,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}
const softContact = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader:
    "varying vec2 vUv;void main(){vUv=uv;vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}",
  fragmentShader:
    "varying vec2 vUv;void main(){float r=length((vUv-.5)*2.);float a=(1.-smoothstep(.13,1.,r));gl_FragColor=vec4(.012,.024,.022,a*a*.62);}",
});
const contactGeometry = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function contactShadows(parent, patches) {
  const shades = new T.InstancedMesh(
      contactGeometry,
      softContact,
      patches.length,
    ),
    mat = new T.Matrix4();
  patches.forEach(([x, z, w, d, y = 0.029], i) => {
    mat.makeScale(w, 1, d).setPosition(x, y, z);
    shades.setMatrixAt(i, mat);
  });
  shades.renderOrder = 1;
  parent.add(shades);
}
function breadboard() {
  const tex = canvasTexture(256, 256, (c, w) => {
    c.fillStyle = "#434e4f";
    c.fillRect(0, 0, w, w);
    let seed = 31;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 1800; i++) {
      const g = Math.floor(47 + rnd() * 65);
      c.strokeStyle =
        "rgba(" +
        g +
        "," +
        (g + 5) +
        "," +
        (g + 4) +
        "," +
        (0.03 + rnd() * 0.15) +
        ")";
      const x = rnd() * w,
        y = rnd() * w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 1 + rnd() * 37, y);
      c.stroke();
    }
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const x = 64 + i * 128,
          y = 64 + j * 128;
        const gradient = c.createLinearGradient(x - 8, y - 8, x + 9, y + 9);
        gradient.addColorStop(0, "#102023");
        gradient.addColorStop(0.45, "#2b3638");
        gradient.addColorStop(0.68, "#94a19e");
        gradient.addColorStop(1, "#596461");
        c.fillStyle = gradient;
        c.beginPath();
        c.arc(x, y, 10, 0, TAU);
        c.fill();
        c.fillStyle = "#101b1e";
        c.beginPath();
        c.arc(x, y, 6.8, 0, TAU);
        c.fill();
        c.strokeStyle = "#3d4947";
        c.lineWidth = 1.7;
        c.beginPath();
        c.arc(x, y + 1, 5, 0.2, 2.9);
        c.stroke();
      }
  });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(15, 9);
  return surface(0x878d8a, 0.5, 0.51, { map: tex });
}
function lathe(parent, m, points, x, z) {
  return mesh(
    parent,
    new T.LatheGeometry(
      points.map(([r, y]) => new T.Vector2(r, y)),
      64,
    ),
    m,
    x,
    0,
    z,
  );
}
function instrumentScreen(parent, x, y, z, w, h) {
  const tex = canvasTexture(512, 200, (c) => {
    c.fillStyle = "#142820";
    c.fillRect(0, 0, 512, 200);
    c.strokeStyle = "#334c3c";
    c.lineWidth = 1;
    for (let a = 0; a < 512; a += 16) {
      c.beginPath();
      c.moveTo(a, 0);
      c.lineTo(a, 200);
      c.stroke();
    }
    for (let a = 0; a < 200; a += 16) {
      c.beginPath();
      c.moveTo(0, a);
      c.lineTo(512, a);
      c.stroke();
    }
    c.strokeStyle = "#acf7ba";
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < 510; i++) {
      const v = 105 - 40 * Math.sin(i * 0.047) * Math.cos(i * 0.009);
      i ? c.lineTo(i, v) : c.moveTo(i, v);
    }
    c.stroke();
    c.font = "bold 19px monospace";
    c.fillStyle = "#c1f5bd";
    c.fillText("DUAL CH   /   GAP", 10, 29);
    c.fillText("A+B", 443, 180);
  });
  mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex }),
    x,
    y,
    z,
  );
  const ctx = tex.image.getContext("2d");
  return (a, b) => {
    ctx.fillStyle = "#142820";
    ctx.fillRect(270, 3, 241, 34);
    const um = METERS_PER_UNIT * 1e6;
    ctx.font = "bold 22px monospace";
    ctx.fillStyle = "#b6eeb0";
    ctx.fillText(Math.round(a * um) + " / " + Math.round(b * um), 278, 29);
    tex.needsUpdate = true;
  };
}
export function buildBench(scene) {
  const base = new T.Group();
  scene.add(base);
  const instruments = new T.Group();
  scene.add(instruments);
  const b = new Batch(instruments),
    d = new Batch(base);
  mesh(base, roundedDeck(12.5, 7.8, 0.3, 0.25), black, 0, -0.49, 0);
  mesh(base, roundedDeck(12.49, 7.79, 0.035, 0.24), steel, 0, -0.21, 0);
  mesh(base, roundedDeck(12.52, 7.8, 0.14, 0.24), black, 0, -0.173, 0);
  const lid = mesh(
    base,
    new T.PlaneGeometry(12.42, 7.69),
    breadboard(),
    0,
    0.011,
    0,
  );
  lid.rotation.x = -Math.PI / 2;
  for (let s of [-1, 1])
    for (let t of [-1, 1]) {
      d.cyl(rubber, 5.45 * s, -0.61, 3.02 * t, 0.48, 0.33);
      d.cyl(black, 5.45 * s, -0.73, 3.02 * t, 0.51, 0.13);
      d.cyl(steel, 6.0 * s, 0.036, 3.57 * t, 0.093, 0.023);
      d.box(
        black,
        6 * s,
        0.05,
        3.57 * t,
        0.092,
        0.006,
        0.019,
        rotation(0, 0.4, 0),
      );
    }
  plaque(
    base,
    "FIELDWORK",
    "OPTICAL BREADBOARD   /   FW-01",
    1.78,
    0.28,
    -2.93,
    -0.27,
    3.942,
    0,
    true,
  );
  for (let i = 0; i < 29; i++)
    d.box(
      i % 5 === 0 ? brass : steel,
      0.1 + i * 0.15,
      -0.079,
      3.937,
      0.012,
      i % 5 === 0 ? 0.085 : 0.043,
      0.009,
    );
  const floorMat = surface(0x15201f, 0.08, 0.9, {
    transparent: true,
    depthWrite: false,
  });
  floorMat.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec2 groundPoint;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ngroundPoint=position.xy;",
      );
    s.fragmentShader =
      "varying vec2 groundPoint;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.a*=1.-smoothstep(5.4,14.3,length(groundPoint*vec2(.83,1.)));",
      );
  };
  const floor = mesh(base, new T.PlaneGeometry(75, 75), floorMat, 0, -0.82, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  floor.renderOrder = -2;
  d.finish();
  // Vacuum-insulated dewar with spun shoulders, gauge, latches and transfer tube.
  const dx = -5.04,
    dz = 1.17;
  contactShadows(instruments, [
    [dx, dz, 2.7, 2.6],
    [3.61, 2.68, 3.1, 1.9],
    [4.43, -1.5, 1.35, 1.15],
    [1.53, -2.86, 1.35, 1.15],
  ]);
  b.cyl(rubber, dx, 0.13, dz, 0.81, 0.22);
  b.cyl(steel, dx, 0.23, dz, 0.84, 0.19);
  lathe(
    instruments,
    green,
    [
      [0.72, 0.27],
      [0.82, 0.33],
      [0.85, 0.52],
      [0.85, 1.81],
      [0.83, 2.02],
      [0.76, 2.12],
    ],
    dx,
    dz,
  );
  lathe(
    instruments,
    steel,
    [
      [0.76, 2.09],
      [0.77, 2.16],
      [0.72, 2.24],
      [0.55, 2.35],
      [0.32, 2.42],
      [0.28, 2.44],
    ],
    dx,
    dz,
  );
  for (let i = 0; i < 5; i++)
    b.ring(steel, dx, 0.44 + i * 0.062, dz, 0.849, 0.6);
  for (let h of [0.77, 1.8, 2.08]) {
    b.cyl(chrome, dx, h, dz, 0.866, 0.053);
    b.ring(black, dx, h - 0.045, dz, 0.848, 0.65);
  }
  b.cyl(brass, dx, 2.5, dz, 0.28, 0.19);
  b.cyl(black, dx, 2.64, dz, 0.23, 0.14);
  b.cyl(chrome, dx, 2.72, dz, 0.15, 0.08);
  for (let s of [-1, 1]) {
    b.box(black, dx + s * 0.81, 1.86, dz, 0.13, 0.32, 0.24);
    b.rod(
      steel,
      vec(dx + s * 0.84, 1.87, dz - 0.1),
      vec(dx + s * 0.98, 2.23, dz - 0.1),
      0.042,
    );
  }
  plaque(
    instruments,
    "NITROGEN",
    "LN2   /   77 K",
    0.94,
    0.36,
    dx,
    1.29,
    dz + 0.85,
  );
  cable(
    instruments,
    [
      [dx - 0.69, 1.69, dz],
      [dx - 1.0, 1.76, dz],
      [dx - 1.09, 1.61, dz],
      [dx - 1.09, 0.97, dz],
      [dx - 1.0, 0.85, dz],
      [dx - 0.74, 0.88, dz],
    ],
    0.061,
    black,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    b.cyl(
      black,
      dx + 0.74 * Math.cos(a),
      2.16,
      dz + 0.74 * Math.sin(a),
      0.042,
      0.035,
    );
  }
  const upFront = rotation(Math.PI / 2, 0, 0);
  const gx = dx - 0.4,
    gz = dz + 0.27,
    gy = 2.53;
  b.rod(brass, vec(dx, 2.54, dz), vec(gx, gy, gz), 0.065);
  b.cyl(brass, gx, gy, gz, 0.24, 0.115, upFront);
  const gauge = canvasTexture(128, 128, (c) => {
    c.fillStyle = "#ddd8b6";
    c.fillRect(0, 0, 128, 128);
    c.translate(64, 64);
    for (let i = 0; i < 25; i++) {
      let a = 2.35 + i * 0.197;
      c.strokeStyle = "#26392f";
      c.lineWidth = i % 4 ? 1.3 : 3;
      c.beginPath();
      c.moveTo(Math.cos(a) * 46, Math.sin(a) * 46);
      c.lineTo(Math.cos(a) * 53, Math.sin(a) * 53);
      c.stroke();
    }
    c.strokeStyle = "#a94e34";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-6, 4);
    c.lineTo(33, -31);
    c.stroke();
    c.fillStyle = "#364438";
    c.font = "14px monospace";
    c.fillText("bar", -12, 25);
  });
  mesh(
    instruments,
    new T.CircleGeometry(0.198, 40),
    surface(0xffffff, 0.1, 0.4, { map: gauge }),
    gx,
    gy,
    gz + 0.061,
  );
  cable(
    instruments,
    [
      [dx, 2.73, dz],
      [dx, 3.2, dz],
      [dx + 0.27, 3.38, dz],
      [dx + 1.03, 3.38, dz],
      [dx + 1.37, 3.28, dz + 0.06],
      [dx + 1.47, 3.04, dz + 0.12],
    ],
    0.067,
    brass,
  );
  for (let i = 0; i < 9; i++)
    b.cyl(
      i % 2 ? black : chrome,
      dx + 0.34 + i * 0.076,
      3.38,
      dz,
      0.087,
      0.045,
      rotation(0, 0, Math.PI / 2),
    );
  const nozzle = vec(dx + 1.47, 2.93, dz + 0.12);
  b.cyl(steel, nozzle.x, nozzle.y + 0.02, nozzle.z, 0.105, 0.2);
  // Twin optical displacement probes share a readout on the rear instrument.
  const sensors = [];
  for (const [i, [x, z]] of [
    [0, [4.43, -1.5]],
    [1, [1.53, -2.86]],
  ]) {
    const sy = i ? 2.91 : 2.12;
    b.box(black, x, 0.15, z, 0.74, 0.24, 0.61);
    b.cyl(chrome, x, sy * 0.5 + 0.1, z, 0.085, sy - 0.1);
    for (let h of [0.37, sy - 0.15]) b.cyl(brass, x, h, z, 0.16, 0.16);
    const head = new T.Group();
    instruments.add(head);
    head.position.set(x, sy, z);
    const parts = new Batch(head);
    parts.box(green, 0, 0, 0, 0.38, 0.42, 0.57);
    parts.box(black, 0, 0, 0.29, 0.34, 0.35, 0.09);
    for (let j = 0; j < 5; j++)
      parts.box(steel, 0, 0.21, -0.21 + j * 0.08, 0.32, 0.029, 0.025);
    parts.box(brass, 0.197, 0.01, -0.04, 0.014, 0.14, 0.3);
    parts.cyl(brass, 0, 0, 0.39, 0.14, 0.17, upFront);
    parts.cyl(lamp(0xff7854, 2), 0, 0, 0.48, 0.075, 0.02, upFront);
    parts.finish();
    sensors.push(head);
    cable(
      instruments,
      [
        [x, sy, z - 0.2],
        [x + 0.22, sy - 0.6, z - 0.4],
        [x + 0.09, 0.14, z - 0.35],
        [x + 0.6, 0.08, z - 0.68],
        [3.15, 0.1, -3.16],
      ],
      0.045,
      rubber,
    );
  }
  const sx = 3.61,
    sz = 2.68;
  b.box(rubber, sx, 0.19, sz, 2.02, 0.3, 0.86);
  b.box(green, sx, 0.59, sz, 2.04, 0.69, 0.92);
  b.box(black, sx, 0.6, sz + 0.472, 1.87, 0.51, 0.04);
  const updateScreen = instrumentScreen(
    instruments,
    sx - 0.25,
    0.61,
    sz + 0.496,
    0.98,
    0.35,
  );
  for (let j = 0; j < 2; j++) {
    b.cyl(steel, sx + 0.49 + j * 0.22, 0.64, sz + 0.52, 0.084, 0.12, upFront);
    b.cyl(
      j ? amber : mint,
      sx + 0.53 + j * 0.2,
      0.45,
      sz + 0.505,
      0.025,
      0.016,
      upFront,
    );
  }
  for (let i = 0; i < 14; i++)
    b.box(black, sx - 0.66 + i * 0.1, 0.945, sz, 0.035, 0.007, 0.45);
  for (let i = 0; i < 2; i++) {
    const x = 5.11 + i * 0.13;
    cable(
      instruments,
      [
        [sx + 0.78, 0.32, sz - 0.42],
        [sx + 1.06, 0.1, sz - 0.5],
        [x, 0.09, 2.15],
        [x + 0.13, 0.085, 0.8],
        [x, 0.08, -1.22],
        [4.93, 0.09, -2.73],
        [3.2, 0.1, -3.16],
      ],
      0.033,
      i ? copper : rubber,
      64,
    );
  }
  b.finish();
  return { base, instruments, nozzle, sensors, updateScreen };
}

// A reflected camera samples the actual apparatus as the specimen and camera move.
export function benchReflection(renderer, scene, base) {
  const target = new T.WebGLRenderTarget(384, 256, {
    type: T.HalfFloatType,
    samples: 0,
  });
  const matrix = new T.Matrix4(),
    mirror = new T.PerspectiveCamera(),
    dir = vec(),
    up = vec();
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { map: { value: target.texture }, projector: { value: matrix } },
    vertexShader:
      "uniform mat4 projector; varying vec4 proj; void main(){vec4 w=modelMatrix*vec4(position,1.);proj=projector*w;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:
      "uniform sampler2D map; varying vec4 proj; void main(){vec2 uv=proj.xy/proj.w*.5+.5;vec4 image=texture2D(map,uv);gl_FragColor=vec4(image.rgb,image.a*.115);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
  });
  const layer = mesh(base, new T.PlaneGeometry(12.4, 7.67), mat, 0, 0.017, 0);
  layer.rotation.x = -Math.PI / 2;
  layer.castShadow = layer.receiveShadow = false;
  return function update(camera) {
    mirror.copy(camera, false);
    mirror.position.y = -camera.position.y + 0.035;
    camera.getWorldDirection(dir);
    dir.y = -dir.y;
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    up.y = -up.y;
    mirror.up.copy(up);
    mirror.lookAt(dir.add(mirror.position));
    mirror.updateMatrixWorld();
    matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    base.visible = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    base.visible = true;
    renderer.shadowMap.autoUpdate = shadows;
  };
}
