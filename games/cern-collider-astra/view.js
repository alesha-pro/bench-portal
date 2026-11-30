import * as T from "./assets/three.js";
import { createApparatus } from "./apparatus.js";
import { species } from "./physics.js";

const poses = {
  hero: [0.82, 0.29, 19.2, 0, -0.32, 0],
  pipe: [0.87, 0.26, 5.7, 0, 0, 0],
  calo: [1.42, 0.49, 10.9, 0, 0.1, 0.45],
  end: [0, 0, 21.0, 0, 0, 0],
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function ground() {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(110, 110),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 coord;
      void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 coord;
      float grid(vec2 p){vec2 a=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(.0001));return 1.-clamp(min(a.x,a.y),0.,1.);}
      void main(){float fade=exp(-.008*dot(coord,coord));
        float shadow=exp(-.095*coord.x*coord.x-.04*coord.y*coord.y);
        float line=grid(coord)*.58+grid(coord/5.)*.42;
        gl_FragColor=vec4(mix(vec3(.016,.03,.041),vec3(.27,.38,.43),line).rgb,
          (shadow*.72+line*.35*fade)*fade);}`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -4.58;
  mesh.renderOrder = -1;
  return mesh;
}
const rawColor = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
function ribbons(traces, met) {
  const positions = [],
    prev = [],
    next = [],
    data = [],
    colors = [],
    indices = [];
  function strip(pts, color, width, dashed = 0) {
    const start = positions.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i],
        a = pts[Math.max(i - 1, 0)],
        b = pts[Math.min(i + 1, pts.length - 1)];
      for (const side of [-1, 1]) {
        positions.push(p.x, p.y, p.z);
        prev.push(a.x, a.y, a.z);
        next.push(b.x, b.y, b.z);
        data.push(side, width, p.t, dashed);
        colors.push(...color);
      }
      if (i) {
        const k = start + 2 * i;
        indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    }
  }
  for (const tr of traces) {
    const p = tr.p;
    const width =
      p.kind === "muon" || p.kind === "electron" ? 3.8 : p.e > 3 ? 2.4 : 1.65;
    strip(tr.points, rawColor(species[p.kind].color), width);
  }
  if (met.pt > 0.01) {
    const nx = met.x / met.pt,
      ny = met.y / met.pt,
      len = clamp(1.6 + met.pt * 0.022, 1.6, 4.1);
    const xy = (s, d = 0) => ({
      x: nx * s - ny * d,
      y: ny * s + nx * d,
      z: 0,
      t: 2 + s * 0.8,
    });
    const color = rawColor(species.neutrino.color);
    strip([xy(0), xy(len)], color, 3.2, 1);
    strip([xy(len - 0.35, 0.17), xy(len), xy(len - 0.35, -0.17)], color, 3.4);
  }
  const g = new T.BufferGeometry();
  for (const [k, arr, size] of [
    ["position", positions, 3],
    ["previousPoint", prev, 3],
    ["nextPoint", next, 3],
    ["trackData", data, 4],
    ["color", colors, 3],
  ])
    g.setAttribute(k, new T.Float32BufferAttribute(arr, size));
  g.setIndex(indices);
  const m = new T.ShaderMaterial({
    uniforms: { time: { value: 25 }, viewport: { value: new T.Vector2(1, 1) } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: T.DoubleSide,
    vertexShader: `attribute vec3 previousPoint,nextPoint,color;
      attribute vec4 trackData;
      uniform vec2 viewport;
      varying vec3 tint;varying vec4 info;
      void main(){
        vec4 a=projectionMatrix*modelViewMatrix*vec4(previousPoint,1.);
        vec4 b=projectionMatrix*modelViewMatrix*vec4(nextPoint,1.);
        vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);
        vec2 d=(b.xy/b.w-a.xy/a.w)*viewport;
        vec2 normal=vec2(-d.y,d.x)/max(length(d),.00001);
        c.xy+=normal*trackData.x*trackData.y/viewport*c.w;
        gl_Position=c;info=trackData;tint=color;
      }`,
    fragmentShader: `uniform float time;varying vec3 tint;varying vec4 info;
      void main(){if(info.z>time || (info.w>.5 && fract(info.z*5.)<.42)) discard;
        float line=1.-smoothstep(.23,1.,abs(info.x));
        float tip=1.-smoothstep(0.,.58,time-info.z);
        gl_FragColor=vec4(mix(tint,vec3(1.),tip*.8),line*(info.y<2.? .78 : .99));}`,
  });
  const mesh = new T.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return mesh;
}
function hitBars(traces) {
  const hits = traces
    .flatMap((t) => t.deposits)
    .sort((a, b) => a.time - b.time);
  const rows = 3,
    geometry = new T.BoxGeometry(1, 1, 1);
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({
      vertexColors: false,
      depthTest: false,
      depthWrite: false,
    }),
    Math.max(1, hits.length * rows),
  );
  const obj = new T.Object3D(),
    up = new T.Vector3(0, 1, 0);
  for (const [index, h] of hits.entries()) {
    const normal = h.endcap
      ? new T.Vector3(0, 0, Math.sign(h.z))
      : new T.Vector3(h.x, h.y, 0).normalize();
    const length = 0.026 * h.energy;
    const color = new T.Color(h.layer === "ecal" ? "#73f5d7" : "#ffad64");
    for (let j = 0; j < rows; j++) {
      obj.position
        .set(h.x, h.y, h.z)
        .addScaledVector(normal, (length * (j + 0.5)) / rows);
      obj.quaternion.setFromUnitVectors(up, normal);
      const width = 0.085 * (1 - 0.17 * j);
      obj.scale.set(width, Math.max(0.001, (length / rows) * 0.94), width);
      obj.updateMatrix();
      mesh.setMatrixAt(index * rows + j, obj.matrix);
      mesh.setColorAt(
        index * rows + j,
        color.clone().lerp(new T.Color("#fff4d0"), j * 0.22),
      );
    }
  }
  mesh.count = 0;
  mesh.renderOrder = 3;
  mesh.frustumCulled = false;
  const halos = new T.BufferGeometry(),
    positions = [],
    colors = [],
    sizes = [];
  for (const h of hits) {
    positions.push(h.x, h.y, h.z);
    colors.push(...rawColor(h.layer === "ecal" ? "#6fffd3" : "#ffa652"));
    sizes.push(3 + Math.sqrt(h.energy) * 2.8);
  }
  halos.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  halos.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  halos.setAttribute("diameter", new T.Float32BufferAttribute(sizes, 1));
  const glow = new T.Points(
    halos,
    new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 color;attribute float diameter;uniform float pixelRatio;varying vec3 tint;
      void main(){tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=diameter*pixelRatio;}`,
      fragmentShader: `varying vec3 tint;void main(){float r=length(gl_PointCoord-.5)*2.;
      gl_FragColor=vec4(tint,exp(-r*4.)*(1.-smoothstep(.7,1.,r)));}`,
      uniforms: { pixelRatio: { value: Math.min(devicePixelRatio, 1.5) } },
    }),
  );
  glow.frustumCulled = false;
  glow.renderOrder = 5;
  return {
    mesh,
    glow,
    at(t) {
      let n = 0;
      while (n < hits.length && hits[n].time <= t) n++;
      mesh.count = n * rows;
      halos.setDrawRange(0, n);
    },
  };
}
function vertexLight() {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute([0, 0, 0], 3));
  const m = new T.ShaderMaterial({
    uniforms: { time: { value: 20 }, pixelRatio: { value: 1 } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float time,pixelRatio;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(26.+65.*exp(-time*.65))*pixelRatio;}`,
    fragmentShader: `void main(){float r=length(gl_PointCoord-.5)*2.;float core=exp(-r*15.);float halo=exp(-r*4.)*(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(vec3(1.,.79,.53),core+halo*.74);}`,
  });
  const dot = new T.Points(g, m);
  dot.renderOrder = 5;
  return dot;
}
function chamberPass(renderer, near, far) {
  const target = new T.WebGLRenderTarget(1, 1, { samples: 4 });
  target.depthTexture = new T.DepthTexture(1, 1);
  target.depthTexture.minFilter = T.NearestFilter;
  target.depthTexture.magFilter = T.NearestFilter;
  const scene = new T.Scene(),
    camera = new T.Camera();
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      art: { value: target.texture },
      depthMap: { value: target.depthTexture },
      pixel: { value: new T.Vector2(1, 1) },
      clip: { value: new T.Vector2(near, far) },
    },
    vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D art,depthMap;uniform vec2 pixel,clip;varying vec2 coord;
      float linearZ(vec2 uv){float z=texture2D(depthMap,uv).r;return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));}
      void main(){
        vec4 color=texture2D(art,coord);float center=linearZ(coord),ao=0.;
        if(center<90.){
          for(int i=0;i<12;i++){
            float angle=float(i)*2.39996;
            float radius=(2.+float(i)*1.45)*15./max(5.,center);
            float d=center-linearZ(coord+vec2(cos(angle),sin(angle))*pixel*radius);
            ao+=smoothstep(.018,.22,d)*(1.-smoothstep(.4,2.6,d));
          }
        }
        gl_FragColor=vec4(color.rgb*(1.-ao*.062),color.a);
      }`,
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  return {
    resize(w, h) {
      target.setSize(w, h);
      material.uniforms.pixel.value.set(1 / w, 1 / h);
    },
    capture(assembly, eye) {
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(assembly, eye);
      renderer.setRenderTarget(null);
    },
    draw() {
      renderer.render(scene, camera);
    },
  };
}
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.09, 150);
  const apparatus = createApparatus(),
    flash = vertexLight(),
    eventScene = new T.Scene();
  const chamber = chamberPass(renderer, camera.near, camera.far);
  renderer.autoClear = false;
  scene.add(ground(), apparatus);
  eventScene.add(flash);
  let tracks = null,
    bars = null,
    dirty = true,
    geometryDirty = true,
    moving = false,
    pose = "hero",
    width = 1,
    height = 1;
  let current = [...poses.hero],
    target = [...current],
    time = 22;
  const labels = [
    document.querySelector("#coil-label"),
    document.querySelector("#calo-label"),
  ];
  const axes = document.querySelector("#axes"),
    ctx = axes.getContext("2d");
  const pointers = new Map();
  let separation = null;
  function orbit(dx, dy) {
    target[0] -= dx * 0.008;
    target[1] = clamp(target[1] + dy * 0.007, -1.28, 1.28);
    free();
  }
  function zoom(ratio) {
    target[2] = clamp(target[2] * ratio, 3, 26);
    free();
  }
  function free() {
    pose = "custom";
    moving = true;
    document.querySelector("#camera").value = "custom";
  }
  function place() {
    geometryDirty = true;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const [yaw, pitch, d, x, y, z] = current;
    const distance = d * Math.max(1, 1.53 / aspect);
    camera.position.set(
      x + distance * Math.sin(yaw) * Math.cos(pitch),
      y + distance * Math.sin(pitch),
      z + distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(x, y, z);
    camera.updateMatrixWorld();
    const anchors = [
      [-1.55, 3.72, -3.55],
      [-1.96, -1.2, 4.69],
    ];
    for (const [i, v] of anchors.entries()) {
      const q = new T.Vector3(...v).project(camera);
      const label = labels[i];
      const px = (q.x * 0.5 + 0.5) * width + (i ? -30 - label.offsetWidth : 30),
        py = (0.5 - q.y * 0.5) * height;
      label.hidden =
        pose !== "hero" ||
        px < 6 ||
        px + label.offsetWidth > width - 6 ||
        py < 55 ||
        py > height - 42;
      label.style.transform =
        "translate(" +
        Math.round(px) +
        "px," +
        Math.round(py - label.offsetHeight / 2) +
        "px)";
    }
    ctx.clearRect(0, 0, 62, 55);
    for (const [i, v] of [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ].entries()) {
      const dir = new T.Vector3(...v).transformDirection(
        camera.matrixWorldInverse,
      );
      ctx.strokeStyle = ["#e69272", "#81c1a3", "#83b7d2"][i];
      ctx.fillStyle = ctx.strokeStyle;
      const ex = 28 + dir.x * 20,
        ey = 29 - dir.y * 20;
      ctx.beginPath();
      ctx.moveTo(28, 29);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.font = "9px monospace";
      ctx.fillText("xyz"[i], ex + 1, ey - 1);
    }
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    chamber.resize(canvas.width, canvas.height);
    flash.material.uniforms.pixelRatio.value = dpr;
    place();
    dirty = true;
  }
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    canvas.setPointerCapture(e.pointerId);
    separation = null;
  });
  canvas.addEventListener("pointermove", (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) {
      const [a, b] = pointers.values();
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (separation && d > 0) zoom(separation / d);
      separation = d;
    } else orbit(e.clientX - prev[0], e.clientY - prev[1]);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(type, (e) => {
      pointers.delete(e.pointerId);
      separation = null;
    });
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0015));
    },
    { passive: false },
  );
  canvas.addEventListener("keydown", (e) => {
    const actions = {
      ArrowLeft: () => orbit(-8, 0),
      ArrowRight: () => orbit(8, 0),
      ArrowUp: () => orbit(0, 8),
      ArrowDown: () => orbit(0, -8),
      "+": () => zoom(0.9),
      "=": () => zoom(0.9),
      "-": () => zoom(1.1),
    };
    if (actions[e.key]) {
      e.preventDefault();
      actions[e.key]();
    }
  });
  const freeOption = document.createElement("option");
  freeOption.value = "custom";
  freeOption.textContent = "Free orbit";
  freeOption.hidden = true;
  document.querySelector("#camera").append(freeOption);
  resize();
  return {
    setEvent(traces, met) {
      for (const m of [tracks, bars?.mesh, bars?.glow])
        if (m) {
          eventScene.remove(m);
          m.geometry.dispose();
          m.material.dispose();
          if (m.isInstancedMesh) m.dispose();
        }
      tracks = ribbons(traces, met);
      bars = hitBars(traces);
      eventScene.add(tracks, bars.mesh, bars.glow);
      dirty = true;
    },
    setTime(t) {
      time = t;
      dirty = true;
    },
    setCut(v) {
      apparatus.material.uniforms.cut.value = v;
      geometryDirty = true;
      dirty = true;
    },
    setCamera(key) {
      if (!poses[key]) return;
      pose = key;
      target = [...poses[key]];
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        current = [...target];
      moving = true;
      dirty = true;
    },
    render(dt) {
      if (moving) {
        let gap = 0;
        const step = 1 - Math.exp(-dt * 0.011);
        for (let i = 0; i < current.length; i++) {
          const diff = target[i] - current[i];
          gap += Math.abs(diff);
          current[i] += diff * step;
        }
        if (gap < 0.001) {
          current = [...target];
          moving = false;
        }
        place();
        dirty = true;
      }
      if (!dirty) return;
      if (tracks) {
        tracks.material.uniforms.time.value = time;
        tracks.material.uniforms.viewport.value.set(width, height);
        bars.at(time);
      }
      flash.material.uniforms.time.value = time;
      if (geometryDirty) {
        chamber.capture(scene, camera);
        geometryDirty = false;
      }
      chamber.draw();
      renderer.render(eventScene, camera);
      dirty = false;
    },
  };
}
