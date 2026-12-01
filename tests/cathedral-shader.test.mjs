import assert from "node:assert/strict";
import test from "node:test";
import { access, mkdtemp, rm, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import {
  vertex,
  fragment,
  uniforms,
} from "../games/raymarched-infinite-cathedral-astra/shaders.js";
import {
  compileProgram,
  createRenderer,
} from "../games/raymarched-infinite-cathedral-astra/engine.js";

test("the cathedral renderer binds every declared GLSL uniform with the expected type", () => {
  const declarations = [
    ...fragment.matchAll(/uniform\s+(\w+)\s+([^;]+);/g),
  ].flatMap(([, type, names]) =>
    names.split(",").map((name) => [name.trim(), type]),
  );
  assert.deepEqual(Object.fromEntries(declarations), uniforms);
  const calls = [
    ...createRenderer.toString().matchAll(/gl\.uniform(\w+)\(\s*loc\.(\w+)/g),
  ];
  const types = { "1f": "float", "2f": "vec2", "3f": "vec3", "3fv": "vec3" };
  assert.deepEqual(
    Object.fromEntries(calls.map(([, fn, name]) => [name, types[fn]])),
    uniforms,
  );
});

test("WebGL2 compiles, links and draws the actual cathedral shader", async (t) => {
  const candidates = [
    process.env.CHROME_BIN,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    process.env.PROGRAMFILES &&
      path.join(
        process.env.PROGRAMFILES,
        "Google/Chrome/Application/chrome.exe",
      ),
  ].filter(Boolean);
  let chrome;
  for (const candidate of candidates) {
    try {
      await access(candidate);
      chrome = candidate;
      break;
    } catch {}
  }
  if (!chrome) {
    t.skip("Set CHROME_BIN to run the WebGL2 compiler test on this host");
    return;
  }
  const scratch = await mkdtemp(path.join(tmpdir(), "cathedral-shader-"));
  try {
    const fixture = path.join(scratch, "test.html");
    const harness = `<canvas width="48" height="32"></canvas><output id="result"></output><script>
      const vertex=${JSON.stringify(vertex)}, fragment=${JSON.stringify(fragment)}, uniforms=${JSON.stringify(uniforms)};
      ${compileProgram.toString()}
      ${createRenderer.toString()}
      try {
        const canvas=document.querySelector("canvas"), gl=canvas.getContext("webgl2",{preserveDrawingBuffer:true});
        const draw=createRenderer(canvas);
        const program=gl.getParameter(gl.CURRENT_PROGRAM);
        const count=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);
        if(count!==Object.keys(uniforms).length)throw Error("Incorrect active uniform count");
        const types={vec2:gl.FLOAT_VEC2,vec3:gl.FLOAT_VEC3,float:gl.FLOAT};
        for(let i=0;i<count;i++){
          const u=gl.getActiveUniform(program,i);
          if(types[uniforms[u.name]]!==u.type || u.size!==1)throw Error("Uniform mismatch: "+u.name);
        }
        const camera={eye:{x:0,y:1.8,z:-10},look:{x:0,y:3.5,z:4},focal:1.72};
        draw(48,32,camera,0,.6,.5,[[1.5,.82,.31],[.12,.9,.86],[1.15,.23,.13]]);
        const pixels=new Uint8Array(48*32*4);
        gl.readPixels(0,0,48,32,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        const reds=pixels.filter((value,i)=>i%4===0);
        if(gl.getError()!==gl.NO_ERROR || new Set(reds).size<30)throw Error("Draw produced no valid scene");
        document.querySelector("output").textContent="PASS";
      } catch(e) {document.querySelector("output").textContent=e.message;}
    </script>`;
    await writeFile(fixture, harness);
    const flags = [
      "--headless=new",
      "--disable-background-networking",
      "--no-first-run",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--dump-dom",
    ];
    if (process.getuid?.() === 0) flags.push("--no-sandbox");
    const { stdout } = await promisify(execFile)(
      chrome,
      [
        ...flags,
        "--user-data-dir=" + path.join(scratch, "profile"),
        pathToFileURL(fixture).href,
      ],
      { timeout: 45000, maxBuffer: 1024 * 1024 },
    );
    assert.equal(
      stdout.match(/<output id="result">([^<]*)<\/output>/)?.[1],
      "PASS",
    );
  } finally {
    await rm(scratch, {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 100,
    });
  }
});
