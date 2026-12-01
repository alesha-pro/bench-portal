import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateManifest } from "../src/catalog-data.js";
import {
  workloads,
  solveLoop,
  fanResponse,
  spikeEnvelope,
  fillTileGrid,
  tileColumns,
  tileRows,
} from "../games/liquid-cooled-gpu-terrarium-astra/simulation.js";

test("pump flow intersects the pressure loss curve across all workload presets", () => {
  for (const { load } of Object.values(workloads)) {
    for (const resistance of [0.3, 0.78, 1.7]) {
      const { pump, flow, temperature } = solveLoop(load, 0, resistance);
      const pumpHead = 8.6 * pump ** 2 - 0.49 * flow ** 2;
      assert.ok(Math.abs(pumpHead - resistance * flow ** 2) < 1e-10);
      assert.ok(temperature > 23);
    }
  }
  const idle = solveLoop(workloads.idle.load),
    hot = solveLoop(workloads.sass.load);
  assert.ok(
    hot.flow > idle.flow && hot.targetRPM > idle.targetRPM && hot.temperature > idle.temperature,
  );
  assert.ok(solveLoop(0.85, 1).temperature < solveLoop(0.85).temperature);
  assert.ok(solveLoop(0.85, 0, 2).flow < solveLoop(0.85, 0, 0.5).flow);
});

test("fan inertia is frame rate independent and slower on coast down", () => {
  const rpm = fanResponse(500, 2000, 0.5);
  assert.ok(rpm > 500 && rpm < 2000);
  assert.ok(Math.abs(fanResponse(rpm, 2000, 0.5) - fanResponse(500, 2000, 1)) < 1e-10);
  assert.ok(2000 - fanResponse(2000, 500, 0.5) < rpm - 500);
  assert.equal(fanResponse(680, 1500, 0), 680);
  assert.ok(Math.abs(fanResponse(700, 2100, 40) - 2100) < 1e-9);
});

test("benchmark envelope ramps in, holds and returns to the selected baseline", () => {
  assert.equal(spikeEnvelope(-1), 0);
  assert.equal(spikeEnvelope(0), 0);
  assert.ok(spikeEnvelope(0.3) > 0 && spikeEnvelope(0.3) < 1);
  assert.equal(spikeEnvelope(1), 1);
  assert.ok(spikeEnvelope(5) < 1 && spikeEnvelope(5) > 0);
  assert.equal(spikeEnvelope(8), 0);
  assert.equal(spikeEnvelope(30), 0);
});

test("tensor texture encodes four animated banks and monotonic activation at a fixed tick", () => {
  const grid = (load, tick) => fillTileGrid(new Uint8Array(tileColumns * tileRows), load, tick);
  const idle = grid(0.14, 4),
    high = grid(0.94, 4);
  assert.deepEqual(idle, grid(0.14, 4));
  assert.notDeepEqual(high, grid(0.94, 5));
  assert.ok(grid(0, 4).every((v) => v === 13));
  assert.ok(grid(1, 4).every((v) => v >= 120));
  for (let bank = 0; bank < 4; bank += 1) {
    const active = (g) =>
      g.filter((v, i) => v >= 120 && Math.floor((i % tileColumns) / 8) === bank).length;
    assert.ok(active(high) > active(idle));
  }
  for (let i = 0; i < idle.length; i += 1) assert.ok(high[i] >= idle[i]);
});

test("the terrarium manifest validates and its catalog cover is a WebP", async () => {
  const dir = new URL("../games/liquid-cooled-gpu-terrarium-astra/", import.meta.url);
  const game = JSON.parse(await readFile(new URL("game.json", dir), "utf8"));
  assert.equal(validateManifest(game, "liquid-cooled-gpu-terrarium-astra"), game);
  assert.equal(game.model, "GPT-6.2-Astra xhigh");
  assert.equal(game.category, "visuals");
  const bytes = await readFile(new URL(game.cover, dir));
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
});
