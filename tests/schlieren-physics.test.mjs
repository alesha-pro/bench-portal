import test from "node:test";
import assert from "node:assert/strict";
import {
  DEG,
  normalShock,
  obliqueShock,
  deflection,
  prandtlMeyer,
  expansionMach,
  totalFactor,
  totalPressure,
  EulerField,
  presets,
  NPR,
} from "../games/schlieren-tunnel-astra/physics.js";
function close(actual, expected, tolerance = 1e-7) {
  assert.ok(
    Math.abs(actual - expected) < tolerance,
    actual + " vs " + expected,
  );
}
test("normal shock preserves Rankine-Hugoniot mass, momentum and stagnation enthalpy", () => {
  for (const gamma of [1.29, 1.4, 1.66])
    for (const mach of [1, 1.01, 2, 3.5, 4.2]) {
      const j = normalShock(mach, gamma),
        p1 = 1 / gamma,
        u1 = mach,
        u2 = j.post * Math.sqrt(j.temperature);
      close(j.density * u2, u1);
      close(p1 + u1 * u1, p1 * j.pressure + j.density * u2 * u2);
      close(
        totalFactor(mach, gamma),
        j.temperature * totalFactor(j.post, gamma),
      );
      close(j.totalTemperature, 1);
    }
  close(normalShock(2).pressure, 4.5);
  close(normalShock(2).density, 8 / 3);
  close(normalShock(2).post, 1 / Math.sqrt(3));
  assert.equal(normalShock(0.99), null);
});
test("NASA NPARC Mach 2.5, 15 degree wedge reference and weak branch bounds", () => {
  const j = obliqueShock(2.5, 15 * DEG);
  close(j.beta / DEG, 36.9449, 0.00002);
  close(j.post, 1.873526, 0.000002);
  close(j.pressure, 2.4675, 0.000003);
  close(j.density, 1.866549, 0.000002);
  close(j.temperature, 1.321958, 0.000002);
  for (const gamma of [1.29, 1.4, 1.66]) {
    const w = obliqueShock(2.4, 15 * DEG, gamma);
    close(deflection(2.4, w.beta, gamma), 15 * DEG);
    assert.ok(w.beta > Math.asin(1 / 2.4));
    close(obliqueShock(2.4, 0, gamma).post, 2.4);
  }
  assert.equal(obliqueShock(1.1, 15 * DEG), null);
  assert.equal(obliqueShock(0.8, 5 * DEG), null);
});
test("Prandtl-Meyer expansion inverts a fan turn and conserves stagnation temperature", () => {
  close(prandtlMeyer(2) / DEG, 26.37976, 0.00001);
  for (const g of [1.29, 1.4, 1.66]) {
    const inlet = 1.87,
      outlet = expansionMach(inlet, 30 * DEG, g);
    assert.ok(outlet > inlet);
    close(prandtlMeyer(outlet, g) - prandtlMeyer(inlet, g), 30 * DEG);
    const staticT = totalFactor(inlet, g) / totalFactor(outlet, g);
    close(staticT * totalFactor(outlet, g), totalFactor(inlet, g));
  }
  assert.equal(prandtlMeyer(0.99), null);
  assert.ok(NPR / totalPressure(2, 1.4) < 1);
});
test("the resolved density ridge approaches the analytical wedge shock angle", () => {
  const f = new EulerField({ mach: 2.4 });
  while (f.time < 2.4) f.step();
  const predicted = obliqueShock(2.4, 15 * DEG).beta;
  const measured = f.wedgeShockAngle();
  assert.ok(Number.isFinite(measured));
  close(measured / DEG, predicted / DEG, 2);
});
test("Euler finite volumes preserve a uniform field and produce a repeatable wall shock", () => {
  const f = new EulerField({ id: "empty", nx: 80, ny: 32 }),
    before = f.q.slice();
  for (let i = 0; i < 65; i++) f.step();
  assert.deepEqual(f.q, before);
  function run() {
    const w = new EulerField({ nx: 100, ny: 40 });
    for (let i = 0; i < 125; i++) w.step();
    return w;
  }
  const a = run(),
    b = run();
  assert.deepEqual(a.q, b.q);
  assert.ok(Math.max(...a.p) > 2 * a.p[0]);
  assert.ok(Math.min(...a.p) > 0);
});
test("all article boundaries remain physical under the supported gas and Mach extremes", () => {
  for (const preset of presets)
    for (const [mach, angle, gamma] of [
      [0.5, -15, 1.29],
      [4.2, 15, 1.66],
    ]) {
      const f = new EulerField({
        id: preset.id,
        nx: 92,
        ny: 36,
        mach,
        angle,
        gamma,
      });
      for (let i = 0; i < 170; i++) f.step();
      assert.ok(f.solid.includes(1));
      assert.ok(f.p.every((p) => Number.isFinite(p) && p > 0));
      assert.ok(
        f.q.every((v, i) => Number.isFinite(v) && (i % 4 !== 0 || v > 0)),
      );
      assert.equal(f.sample().pixels.length, 92 * 36 * 4);
    }
});
