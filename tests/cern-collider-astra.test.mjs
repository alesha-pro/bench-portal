import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  C,
  TAU,
  detector,
  channels,
  species,
  generateEvent,
  helix,
  trace,
  mass4,
} from "../games/cern-collider-astra/physics.js";

const near = (a, b, tolerance = 1e-7) =>
  assert.ok(Math.abs(a - b) < tolerance, `${a} differs from ${b}`);

test("collider phase space conserves transverse momentum and daughter mass shells", () => {
  for (const key of Object.keys(channels))
    for (let seed = 1; seed <= 8; seed++) {
      const ev = generateEvent(key, seed);
      for (const p of ev.particles)
        near(mass4(p), species[p.kind].mass, 0.00001);
      const nu = ev.particles.filter((p) => p.kind === "neutrino");
      near(
        ev.met.x,
        nu.reduce((sum, p) => sum + p.px, 0),
      );
      near(
        ev.met.y,
        nu.reduce((sum, p) => sum + p.py, 0),
      );
      if (key === "higgs") near(ev.mass, 125);
      if (key === "top") near(ev.mass, 80.38);
      if (key === "dijet") assert.ok(ev.mass >= 90 && ev.mass <= 320);
      if (key === "lead") {
        assert.equal(ev.mass, null);
        assert.ok(ev.multiplicity >= 60);
      }
    }
});
test("relativistic tracks follow the signed rigidity law and neutral particles propagate straight", () => {
  const p = { e: 1, px: 1, py: 0, pz: 0, q: 1 };
  const b = 4,
    r = 1 / (C * b),
    quarter = TAU / (4 * C * C * b);
  near(helix(p, b, quarter).x, r);
  near(helix(p, b, quarter).y, -r);
  near(helix({ ...p, q: -1 }, b, quarter).y, r);
  near(helix(p, b / 2, quarter * 2).x, r * 2);
  near(helix({ ...p, q: 0 }, b, 12).x, 12 * C);
  near(helix({ ...p, q: 0 }, b, 12).y, 0);
  assert.ok(
    Math.abs(helix({ ...p, e: 50, px: 50 }, b, 1).y) <
      Math.abs(helix(p, b, 1).y) / 45,
  );
});
test("the same frozen event changes curvature with B and deposits exactly on barrel or endcap surfaces", () => {
  const electron = { e: 1, px: 1, py: 0, pz: 0, q: -1, kind: "electron" };
  const low = trace(electron, 0.5),
    high = trace(electron, 4);
  assert.notDeepEqual(low.points, high.points);
  for (const tr of [low, high]) {
    near(Math.hypot(tr.hit.x, tr.hit.y), detector.ecal.r, 0.000001);
    near(tr.hit.energy, 1);
    near(tr.points.at(-1).t, tr.hit.time);
    assert.equal(tr.hit.endcap, false);
  }
  const cap = trace(
    { e: Math.hypot(1, 0.3), px: 0.3, py: 0, pz: 1, q: 0, kind: "photon" },
    2,
  );
  near(cap.hit.z, detector.ecal.z, 0.000001);
  assert.equal(cap.hit.endcap, true);
  assert.equal(trace({ ...electron, e: 0.35, px: 0.35 }, 4).hit, null);
  assert.equal(trace({ ...electron, kind: "muon" }, 4).hit, null);
  assert.equal(
    trace({ e: 1, px: 0, py: 0, pz: 1, q: 0, kind: "photon" }, 2).hit,
    null,
  );
});
test("all four detector channels yield finite, ordered 25 ns trajectories", () => {
  for (const key of Object.keys(channels)) {
    const ev = generateEvent(key, 3);
    for (const b of [0.5, 4])
      for (const p of ev.visible) {
        const { points, end, hit } = trace(p, b);
        near(points[0].t, 0);
        near(points.at(-1).t, end);
        assert.ok(end > 0 && end <= 25);
        for (const [i, v] of points.entries()) {
          assert.ok([v.x, v.y, v.z, v.t].every(Number.isFinite));
          if (i) assert.ok(v.t > points[i - 1].t);
        }
        if (hit) assert.equal(hit.layer, p.kind === "hadron" ? "hcal" : "ecal");
      }
  }
});
test("the collider entry point has unique ids and its offline dependencies resolve", async () => {
  const root = new URL("../games/cern-collider-astra/", import.meta.url);
  const html = await readFile(new URL("index.html", root), "utf8");
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const ref of html.matchAll(/<use href="#([^"]+)"/g))
    assert.ok(ids.includes(ref[1]));
  for (const file of [
    "main.js",
    "style.css",
    "apparatus.js",
    "view.js",
    "instruments.js",
    "physics.js",
    "assets/three.js",
    "assets/inter-tight.woff2",
    "assets/jetbrains-mono.woff2",
    "cover.webp",
  ])
    assert.ok((await readFile(new URL(file, root))).length > 0);
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\//);
});
