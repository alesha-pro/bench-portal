import test from "node:test";
import assert from "node:assert/strict";
import {
  critical,
  dispersion,
  equilibrium,
  resonantK,
  createState,
  choosePreset,
  advance,
  presets,
  fluid,
} from "../games/ferrofluid-rosensweig-astra/physics.js";

test("the short wavelength AC branch stays bracketed at maximum bias", () => {
  const f = 30,
    bias = 30 * 0.74,
    sigma = 16;
  const k = resonantK(f, bias, sigma);
  assert.ok(Math.abs(dispersion(k, bias, sigma) - (Math.PI * f) ** 2) < 10);
  assert.ok(dispersion(k + 1, bias, sigma) > dispersion(k, bias, sigma));
});

test("zero induction recovers gravity and capillary dispersion in SI units", () => {
  assert.equal(dispersion(0, 22, 30), 0);
  const k = 425;
  assert.equal(
    dispersion(k, 0, 30),
    fluid.gravity * k + (0.03 / fluid.density) * k ** 3,
  );
  assert.equal(dispersion(k, -16, 30), dispersion(k, 16, 30));
});

test("the critical mode touches zero and changes stability at the critical field", () => {
  for (const sigma of [16, 28, 48]) {
    const { k, field } = critical(sigma);
    assert.ok(Math.abs(dispersion(k, field, sigma)) < 1e-8);
    assert.ok(dispersion(k, field * 0.995, sigma) > 0);
    assert.ok(dispersion(k, field * 1.005, sigma) < 0);
    assert.ok(
      dispersion(k * 0.92, field, sigma) > 0 &&
        dispersion(k * 1.08, field, sigma) > 0,
    );
  }
  assert.ok(critical(48).field > critical(16).field);
  assert.ok(critical(48).k < critical(16).k);
});

test("nonlinear equilibrium saturates and retains a return branch below onset", () => {
  const bc = critical(28).field;
  assert.equal(equilibrium(bc * 0.95, bc, false).height, 0);
  assert.ok(equilibrium(bc * 0.95, bc, true).height > 0);
  assert.equal(equilibrium(bc * 0.89, bc, true).active, false);
  assert.ok(equilibrium(200, bc, true).height <= 17);
});

test("a field drop releases damped waves and ends at a flat surface", () => {
  const s = createState();
  choosePreset(s, presets[3]);
  for (let i = 0; i < 35; i += 1) advance(s, 1 / 60);
  assert.ok(s.ring > 0.25 && s.height > 0 && !s.active);
  for (let i = 0; i < 600; i += 1) advance(s, 1 / 60);
  assert.ok(s.peak < 0.001 && s.induction < 0.001);
});

test("higher viscosity slows collapse and parametric waves repeat every two drive periods", () => {
  const quick = createState(),
    slow = createState();
  quick.viscosity = 4;
  slow.viscosity = 80;
  for (const s of [quick, slow]) {
    choosePreset(s, presets[3]);
    for (let i = 0; i < 36; i += 1) advance(s, 1 / 60);
  }
  assert.ok(slow.height > quick.height);
  const s = createState();
  choosePreset(s, presets[2]);
  s.field = s.command;
  const f = s.frequency,
    t = 1 / f;
  advance(s, t / 4);
  const first = s.wave,
    induction = s.induction;
  advance(s, t);
  assert.ok(
    Math.abs(s.wave + first) < 1e-8 && Math.abs(s.induction - induction) < 1e-8,
  );
  advance(s, t);
  assert.ok(Math.abs(s.wave - first) < 1e-8);
  const k = resonantK(f, s.field * 0.74, s.tension);
  assert.ok(
    Math.abs(dispersion(k, s.field * 0.74, s.tension) - (Math.PI * f) ** 2) <
      0.1,
  );
});
