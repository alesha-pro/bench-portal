import test from "node:test";
import assert from "node:assert/strict";
import { Pulse } from "../games/tokamak-fusion-astra/physics.js";

function advance(pulse, seconds) {
  for (let i = 0; i < Math.round(seconds / 0.05); i++) pulse.advance(0.05);
}

test("the reference discharge reaches a high gain burning plasma and produces edge bursts", () => {
  const pulse = new Pulse();
  assert.equal(pulse.regime, "L-MODE");
  assert.ok(pulse.q95 > 3 && pulse.q95 < 3.1);
  pulse.inputs.heating = 50;
  let burst = false;
  for (let i = 0; i < 1000; i++) {
    pulse.advance(0.05);
    if (pulse.regime === "ELM") burst = true;
  }
  assert.ok(burst);
  assert.ok(pulse.gain >= 10 && pulse.gain < 12);
  assert.equal(pulse.gain, pulse.fusion / pulse.powerIn);
  assert.equal(
    pulse.triple,
    (pulse.inputs.density * pulse.temperature * pulse.tau) / 10,
  );
});

test("confinement hysteresis retains H-mode in the power interval between thresholds", () => {
  const pulse = new Pulse();
  pulse.inputs.heating = 32;
  pulse.advance(0.05);
  assert.equal(pulse.high, false);
  pulse.inputs.heating = 46;
  pulse.advance(0.05);
  assert.equal(pulse.high, true);
  pulse.inputs.heating = 32;
  pulse.advance(0.05);
  assert.equal(pulse.high, true);
  pulse.inputs.heating = 0;
  pulse.advance(0.05);
  assert.equal(pulse.regime, "OHMIC");
});

test("a low safety factor or an over-dense plasma quenches heat before current and resets safely", () => {
  for (const [key, value, reason] of [
    ["field", 2.5, "Low safety factor"],
    ["density", 1.35, "Greenwald limit"],
  ]) {
    const p = new Pulse();
    const initial = p.core;
    p.inputs[key] = value;
    advance(p, 0.5);
    assert.equal(p.reason, reason);
    assert.equal(p.phase, "thermal");
    assert.ok(p.core < 0.1 * initial);
    assert.equal(p.current, 15);
    advance(p, 1.5);
    assert.equal(p.phase, "current");
    assert.ok(p.current < 5);
    advance(p, 3);
    assert.equal(p.phase, "shutdown");
    assert.equal(p.current, 0);
    assert.equal(p.fusion, 0);
    p.reset();
    assert.equal(p.phase, "running");
    assert.equal(p.regime, "L-MODE");
    assert.ok(p.greenwald < 1);
  }
});
