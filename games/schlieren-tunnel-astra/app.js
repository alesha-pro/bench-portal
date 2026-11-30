import {
  presets,
  DEG,
  obliqueShock,
  normalShock,
  totalPressure,
  totalFactor,
  deflection,
  expansionMach,
  prandtlMeyer,
  WIDTH,
  NPR,
} from "./physics.js";
import { createBench } from "./bench.js";
import { icon, prepareInterface, diagnostics } from "./panels.js";
import { TunnelSound } from "./audio.js";
const $ = (id) => document.getElementById(id);
const sound = new TunnelSound(),
  cfg = { id: "wedge", mach: 2.4, angle: 0, gamma: 1.4 };
let index = 0,
  mode = 0,
  knife = 0,
  generation = 0,
  playing = true,
  sweep = false,
  time = 0,
  sweepStart = 0;
let turbulence = 0,
  lastImage,
  delta = null,
  bench,
  worker,
  charts,
  lastMetrics = -1,
  lastTime,
  lastSweep = -1,
  resetTimer;
let guides = true,
  mono = false;
function status() {
  $("feed").textContent = playing ? "Live feed" : "Paused";
  $("system").textContent = playing
    ? lastImage
      ? "Solver online"
      : "Initializing"
    : "Solver paused";
  for (const n of document.querySelectorAll(".dot"))
    n.style.background = playing ? "" : "#baaba0";
  const name = playing ? "Pause simulation" : "Resume simulation";
  $("pause").setAttribute("aria-label", name);
  $("pause").title = name;
  $("pause").setAttribute("aria-pressed", String(!playing));
  $("pause").innerHTML = icon(playing ? "pause" : "play");
  sound.update(cfg.mach, turbulence, playing && !document.hidden);
}
function knobs() {
  $("mach").value = cfg.mach;
  $("angle").value = cfg.angle;
  $("gas").value = String(cfg.gamma);
  $("m-val").textContent = cfg.mach.toFixed(2);
  $("a-val").textContent = cfg.angle.toFixed(1) + "°";
  for (const id of ["mach", "angle"]) {
    const s = $(id);
    s.style.setProperty(
      "--fill",
      (100 * (Number(s.value) - Number(s.min))) /
        (Number(s.max) - Number(s.min)) +
        "%",
    );
  }
}
function diagnosticsState() {
  const g = cfg.gamma,
    m = cfg.mach;
  const up = obliqueShock(m, (15 + cfg.angle) * DEG, g),
    down = obliqueShock(m, (15 - cfg.angle) * DEG, g);
  let jump = up,
    label = "Predicted upper β";
  function normal(mach) {
    const values = normalShock(mach, g);
    return values ? { ...values, beta: Math.PI / 2, theta: 0 } : null;
  }
  const info = [];
  let refMach = m;
  if (cfg.id === "nozzle") {
    const ratio = totalPressure(m, g) / NPR;
    const mn = Math.sqrt(1 + ((ratio - 1) * (g + 1)) / (2 * g));
    jump = null;
    label = "Exit compression";
    if (ratio >= 1 && m >= mn && mn >= 1) {
      const beta = Math.asin(mn / m),
        theta = deflection(m, beta, g),
        j = normalShock(mn, g);
      jump = { ...j, beta, theta, post: j.post / Math.sin(beta - theta) };
    }
    info.push(
      ["Nozzle pressure ratio", NPR.toFixed(2)],
      ["Exit p / ambient p", (1 / ratio).toFixed(3)],
    );
  } else if (cfg.id === "capsule") {
    jump = normal(m);
    label = "Stagnation streamline";
    info.push(
      [
        "Standoff δ / R",
        m <= 1
          ? "N/A"
          : delta === null
            ? "Sampling"
            : (delta / 0.57).toFixed(2),
      ],
      ["T₀ at T∞ = 288 K", (288 * totalFactor(m, g)).toFixed(0) + " K"],
    );
  } else if (cfg.id === "buffet") {
    let max = 0;
    if (lastImage) {
      const { pixels, nx, ny } = lastImage;
      for (let j = Math.floor(ny * 0.57); j < ny * 0.8; j++)
        for (let i = Math.floor(nx * 0.3); i < nx * 0.54; i++) {
          const k = (j * nx + i) * 4;
          if (!pixels[k + 3]) max = Math.max(max, (pixels[k + 1] * 6) / 255);
        }
    }
    refMach = max || m;
    jump = normal(refMach);
    label = "Local normal reference";
    info.push(
      ["Upper pocket Mach", max ? max.toFixed(2) : "Sampling"],
      ["Mach sweep", sweep ? "0.88 to 1.15" : "Manual"],
    );
  } else {
    const out = up ? expansionMach(up.post, 30 * DEG, g) : null;
    const turn = out
      ? (prandtlMeyer(out, g) - prandtlMeyer(up.post, g)) / DEG
      : null;
    info.push(
      ["Expansion outlet M", out?.toFixed(3) ?? "N/A"],
      ["Prandtl-Meyer turn", turn === null ? "N/A" : turn.toFixed(1) + "°"],
      [
        "Euler upper β",
        !up
          ? "N/A"
          : lastImage?.wedgeBeta == null
            ? "Sampling"
            : (lastImage.wedgeBeta / DEG).toFixed(2) + "°",
      ],
    );
  }
  return { up, down, jump, info, label, refMach };
}
function updateReadouts() {
  const s = diagnosticsState();
  bench.optics.set(
    cfg,
    index,
    s.up,
    s.down,
    mode,
    knife,
    guides,
    mono,
    delta ?? 0.16,
  );
  bench.plume(index, cfg.mach, cfg.angle, guides, mode, mono);
  charts.update({ ...cfg, mach: s.refMach }, s.jump, time);
  const rows = [
    [
      s.label,
      s.jump
        ? (s.jump.beta / DEG).toFixed(2) + "°"
        : cfg.mach < 1
          ? "Subsonic"
          : "No attached shock",
    ],
    ["Post-shock Mach", s.jump ? s.jump.post.toFixed(3) : "N/A"],
    ...s.info,
  ];
  const view = $("readouts");
  if (view.childElementCount !== rows.length) {
    view.replaceChildren();
    for (const row of rows) {
      const item = document.createElement("div");
      item.append(
        document.createElement("span"),
        document.createElement("strong"),
      );
      view.append(item);
    }
  }
  rows.forEach(([k, v], i) => {
    const n = view.children[i];
    n.firstChild.textContent = k;
    n.lastChild.textContent = v;
  });
  const field = [
    "Density gradient",
    "Density Laplacian",
    "Local Mach number",
    "Static / total pressure",
  ][mode];
  $("legend").textContent = mono ? "Monochrome · " + field : field;
  $("field-label").textContent =
    mode === 0
      ? ["∂ρ/∂y", "∂ρ/∂x", "∂ρ/∂r"][knife]
      : ["", "∇²ρ", "M(x, y)", "p / p₀"][mode];
  $("swatch").style.background =
    mono || mode === 1
      ? "linear-gradient(90deg,#24292c,#ddd)"
      : mode === 0
        ? ""
        : "linear-gradient(90deg,#284a79,#389a9f,#f2a971)";
  $("sample-state").textContent = lastImage
    ? "EULER GRID · " + lastImage.nx + " × " + lastImage.ny
    : "AWAITING FIELD";
  sound.update(cfg.mach, turbulence, playing && !document.hidden);
}
function restart() {
  clearTimeout(resetTimer);
  generation++;
  lastImage = null;
  delta = null;
  turbulence = 0;
  worker.postMessage({
    config: { ...cfg },
    generation,
    active: playing && !document.hidden,
  });
}
function choose(i) {
  index = i;
  const p = presets[i];
  cfg.id = p.id;
  cfg.angle = p.angle;
  cfg.mach = p.mach;
  sweep = p.id === "buffet";
  sweepStart = time;
  lastSweep = -1;
  charts.reset();
  knobs();
  for (const [j, b] of Array.from($("cases").children).entries())
    b.setAttribute("aria-pressed", String(i === j));
  $("fig").textContent = "0" + (i + 1);
  $("article").textContent = p.article;
  $("mach").labels[0].textContent =
    p.id === "nozzle" ? "Nozzle exit Mach" : "Freestream Mach";
  bench.configure(i, cfg.angle);
  restart();
  updateReadouts();
}
function setCamera(id) {
  bench.view(id);
  $("view-label").textContent =
    id === "bench" ? "Z-TYPE BENCH" : "TEST SECTION";
  for (const k of ["section", "bench"])
    $(k).setAttribute("aria-pressed", String(id === k));
}
function folded(v) {
  $("controls").hidden = v;
  document.querySelector(".control").classList.toggle("folded", v);
  $("fold").setAttribute("aria-expanded", String(!v));
  $("fold").setAttribute(
    "aria-label",
    v ? "Expand flow controls" : "Collapse flow controls",
  );
}
function fail(error) {
  $("system").textContent = "Instrument offline";
  $("failure").hidden = false;
  $("failure").textContent = "The instrument could not start. " + error;
}
prepareInterface(presets, choose);
$("guide").onclick = () => $("manual").showModal();
$("close-guide").onclick = () => $("manual").close();
$("manual").onclick = (e) => {
  if (e.target === $("manual")) {
    const r = $("manual").getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      $("manual").close();
  }
};
$("workbench").onclick = () => window.scrollTo({ top: 0, behavior: "instant" });
$("fold").onclick = () => folded(!$("controls").hidden);
folded(matchMedia("(max-width:720px)").matches);
try {
  bench = createBench($("scene"));
  charts = diagnostics();
  worker = new Worker(new URL("./solver-worker.js", import.meta.url), {
    type: "module",
  });
  worker.onerror = (e) => fail(e.message);
  worker.onmessage = ({ data }) => {
    if (data.generation !== generation) return;
    const first = !lastImage;
    lastImage = data;
    turbulence = data.turbulence;
    bench.optics.update(data);
    if (cfg.id === "capsule" && cfg.mach > 1) {
      const j = Math.floor(data.ny / 2),
        limit = Math.floor((-0.99 / WIDTH + 0.5) * data.nx);
      let ix = 0,
        highest = 1;
      for (let i = 2; i <= limit; i++) {
        const k = (j * data.nx + i) * 4;
        if (data.pixels[k + 3]) break;
        const d = data.pixels[k] - data.pixels[k - 4];
        if (d > highest) {
          ix = i;
          highest = d;
        }
      }
      delta = ix
        ? Math.max(0, -1.03 - ((ix + 0.5) / data.nx - 0.5) * WIDTH)
        : null;
    }
    if (first) {
      status();
      updateReadouts();
    }
  };
  for (const [id, type] of [
    ["mach", "input"],
    ["angle", "input"],
    ["gas", "change"],
  ])
    $(id).addEventListener(type, () => {
      cfg[id === "gas" ? "gamma" : id] = Number($(id).value);
      if (id === "mach") sweep = false;
      knobs();
      bench.configure(index, cfg.angle);
      clearTimeout(resetTimer);
      resetTimer = setTimeout(restart, 38);
      updateReadouts();
    });
  $("mode").onchange = () => {
    mode = Number($("mode").value);
    for (const b of $("knife").children) b.disabled = mode !== 0;
    updateReadouts();
  };
  for (const b of $("knife").children)
    b.onclick = () => {
      knife = Number(b.dataset.knife);
      for (const k of $("knife").children)
        k.setAttribute("aria-pressed", String(k === b));
      updateReadouts();
    };
  $("guides").onchange = () => {
    guides = $("guides").checked;
    updateReadouts();
  };
  $("mono").onchange = () => {
    mono = $("mono").checked;
    updateReadouts();
  };
  $("section").onclick = () => setCamera("section");
  $("bench").onclick = () => setCamera("bench");
  $("zoom-in").onclick = () => bench.magnify(0.9);
  $("zoom-out").onclick = () => bench.magnify(1.1);
  $("reset-view").onclick = () => bench.reset();
  $("pause").onclick = () => {
    playing = !playing;
    worker.postMessage({ active: playing && !document.hidden });
    status();
  };
  $("sound").onclick = async () => {
    const on = await sound.toggle();
    $("sound").setAttribute("aria-pressed", String(on));
    $("sound").innerHTML =
      icon(on ? "sound" : "sound-off") +
      "<span>Sound " +
      (on ? "on" : "off") +
      "</span>";
    $("sound").setAttribute(
      "aria-label",
      on ? "Mute tunnel sound" : "Enable tunnel sound",
    );
    status();
  };
  $("sound").setAttribute("aria-label", "Enable tunnel sound");
  document.addEventListener("visibilitychange", () => {
    lastTime = undefined;
    worker.postMessage({ active: playing && !document.hidden });
    status();
  });
  choose(0);
  status();
  function frame(now) {
    const dt =
      lastTime === undefined ? 0 : Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    if (playing && !document.hidden) {
      time += dt;
      if (sweep && time - lastSweep > 0.09) {
        lastSweep = time;
        cfg.mach = 0.88 + 0.135 * (1 - Math.cos((time - sweepStart) * 0.67));
        worker.postMessage({ mach: cfg.mach, active: true });
        knobs();
      }
      if (time - lastMetrics > 0.25) {
        lastMetrics = time;
        updateReadouts();
      }
    }
    bench.render(time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} catch (error) {
  fail(error.message);
  console.error(error);
}
