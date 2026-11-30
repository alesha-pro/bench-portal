// Run with Node 22 or later after building the portal. CHROME_PATH overrides the macOS Chrome path.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};
await stat(join(root, "games.json"));
const site = createServer(async (req, res) => {
  const path = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname,
  );
  const file = resolve(
    root,
    "." + path + (path.endsWith("/") ? "index.html" : ""),
  );
  try {
    if (!file.startsWith(resolve(root) + sep) || !(await stat(file)).isFile())
      throw new Error();
    res.writeHead(200, {
      "content-type": mime[extname(file)] || "application/octet-stream",
    });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
site.listen(0, "127.0.0.1");
await once(site, "listening");
const origin = "http://127.0.0.1:" + site.address().port;
const profile = await mkdtemp(join(tmpdir(), "schlieren-chrome-"));
const child = spawn(
  process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  [
    "--headless=new",
    "--use-gl=angle",
    "--use-angle=metal",
    "--enable-gpu",
    "--ignore-gpu-blocklist",
    "--remote-debugging-pipe",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--user-data-dir=" + profile,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
);
const pending = new Map(),
  faults = [],
  external = new Set(),
  requests = new Set(),
  results = [];
let serial = 0,
  buffer = "",
  exited = false;
function failPending(error) {
  for (const task of pending.values()) {
    clearTimeout(task.timeout);
    task.reject(error);
  }
  pending.clear();
}
child.on("error", (error) => {
  exited = true;
  failPending(error);
});
child.on("exit", () => {
  exited = true;
  failPending(new Error("Chrome exited"));
});
function cdp(method, params = {}, sessionId) {
  return new Promise((accept, reject) => {
    if (exited) return reject(new Error("Chrome unavailable"));
    const id = ++serial,
      timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error(method + " timed out"));
      }, 18000);
    pending.set(id, { accept, reject, timeout });
    child.stdio[3].write(
      JSON.stringify({ id, method, params, sessionId }) + "\0",
    );
  });
}
async function observe(id) {
  await Promise.all(
    ["Runtime.enable", "Network.enable", "Log.enable"].map((method) =>
      cdp(method, {}, id),
    ),
  );
}
function event(msg) {
  const e = msg.params;
  if (
    msg.method === "Target.attachedToTarget" &&
    e.targetInfo.type === "worker"
  ) {
    observe(e.sessionId)
      .then(() => cdp("Runtime.runIfWaitingForDebugger", {}, e.sessionId))
      .catch((err) => faults.push(err.message));
  } else if (msg.method === "Runtime.exceptionThrown")
    faults.push(
      e.exceptionDetails.exception?.description || e.exceptionDetails.text,
    );
  else if (msg.method === "Runtime.consoleAPICalled" && e.type === "error")
    faults.push(e.args.map((a) => a.description || a.value).join(" "));
  else if (msg.method === "Log.entryAdded" && e.entry.level === "error")
    faults.push(e.entry.text);
  else if (msg.method === "Network.loadingFailed") faults.push(e.errorText);
  else if (
    msg.method === "Network.responseReceived" &&
    e.response.status >= 400
  )
    faults.push(e.response.status + " " + e.response.url);
  else if (
    msg.method === "Network.requestWillBeSent" &&
    /^https?:/.test(e.request.url)
  ) {
    requests.add(e.request.url);
    if (new URL(e.request.url).origin !== origin) external.add(e.request.url);
  }
}
child.stdio[4].setEncoding("utf8");
child.stdio[4].on("data", (chunk) => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf("\0")) >= 0) {
    const msg = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (!msg.id) {
      event(msg);
      continue;
    }
    const task = pending.get(msg.id);
    if (!task) continue;
    clearTimeout(task.timeout);
    pending.delete(msg.id);
    if (msg.error) task.reject(new Error(msg.error.message));
    else task.accept(msg.result);
  }
});
try {
  const { product } = await cdp("Browser.getVersion");
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const send = (method, params = {}) => cdp(method, params, sessionId);
  await observe(sessionId);
  await send("Page.enable");
  await send("Target.setAutoAttach", {
    autoAttach: true,
    waitForDebuggerOnStart: true,
    flatten: true,
  });
  async function evaluate(expression) {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (r.exceptionDetails)
      throw new Error(
        r.exceptionDetails.exception?.description || r.exceptionDetails.text,
      );
    return r.result.value;
  }
  async function waitFor(expression) {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await delay(55);
    }
    throw new Error(
      "Condition not reached: " + expression + " " + faults.join(" "),
    );
  }
  const click = (s) =>
    evaluate("document.querySelector(" + JSON.stringify(s) + ").click()");
  const select = (id, v, type = "change") =>
    evaluate(
      "(()=>{const e=document.getElementById(" +
        JSON.stringify(id) +
        ");e.value=" +
        JSON.stringify(String(v)) +
        ";e.dispatchEvent(new Event(" +
        JSON.stringify(type) +
        ",{bubbles:true}));})()",
    );
  await send("Page.navigate", {
    url:
      origin + "/?q=shock-diamond&category=visuals&model=GPT-6.2-Astra+xhigh",
  });
  await waitFor(
    "document.querySelectorAll('.game-card').length===1 && !!document.querySelector('a[href*=schlieren-tunnel-astra]')",
  );
  await waitFor(
    "document.querySelector('.game-card img').complete && document.querySelector('.game-card img').naturalWidth>0",
  );
  let renderer;
  for (const [width, height, dpr] of [
    [1440, 960, 1],
    [390, 844, 2],
  ]) {
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: dpr,
      mobile: width < 500,
    });
    await send("Page.navigate", {
      url: origin + "/games/schlieren-tunnel-astra/",
    });
    await waitFor(
      "document.querySelector('#system')?.textContent==='Solver online'",
    );
    await evaluate("document.fonts.ready.then(()=>true)");
    assert.equal(await evaluate("document.documentElement.scrollWidth"), width);
    renderer = await evaluate(
      "(()=>{const gl=document.querySelector('#scene').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);})()",
    );
    assert.match(renderer, /ANGLE Metal Renderer: Apple/);
    if (width < 500) await click("#fold");
    await select("mach", 0.8, "input");
    await delay(100);
    assert.equal(
      await evaluate("document.querySelector('#m-val').textContent"),
      "0.80",
    );
    await select("mach", 3, "input");
    await delay(120);
    assert.equal(
      await evaluate("document.querySelector('#m-val').textContent"),
      "3.00",
    );
    await select("angle", 8, "input");
    await select("gas", 1.29);
    await delay(120);
    assert.equal(
      await evaluate("document.querySelector('#a-val').textContent"),
      "8.0°",
    );
    for (const [i, derivative] of [
      [1, "∂ρ/∂x"],
      [2, "∂ρ/∂r"],
      [0, "∂ρ/∂y"],
    ]) {
      await click('[data-knife="' + i + '"]');
      assert.equal(
        await evaluate("document.querySelector('#field-label').textContent"),
        derivative,
      );
    }
    await click("#mono");
    await click("#guides");
    await select("mode", 1);
    assert.equal(
      await evaluate("document.querySelector('#field-label').textContent"),
      "∇²ρ",
    );
    await select("mode", 3);
    assert.equal(
      await evaluate("document.querySelector('#field-label').textContent"),
      "p / p₀",
    );
    await click("#mono");
    await click("#guides");
    await select("gas", 1.4);
    await click("#bench");
    await click("#zoom-in");
    await click("#zoom-out");
    await click("#reset-view");
    assert.equal(
      await evaluate("document.querySelector('#view-label').textContent"),
      "Z-TYPE BENCH",
    );
    await click("#section");
    await click("#sound");
    await waitFor(
      "document.querySelector('#sound').getAttribute('aria-pressed')==='true'",
    );
    await click("#sound");
    await click("#pause");
    assert.equal(
      await evaluate("document.querySelector('#feed').textContent"),
      "Paused",
    );
    await click("#pause");
    await click("#guide");
    assert.equal(
      await evaluate("document.querySelector('#manual').open"),
      true,
    );
    await click("#close-guide");
    const cases = [
      ["wedge", "Diamond wedge", 0],
      ["nozzle", "De Laval bell", 1],
      ["capsule", "Reentry capsule", 3],
      ["buffet", "Tandem biplane", 2],
    ];
    for (const [id, article, mode] of cases) {
      await click('[data-preset="' + id + '"]');
      await select("mode", mode);
      await delay(650);
      assert.equal(
        await evaluate("document.querySelector('#article').textContent"),
        article,
      );
      assert.ok(
        await evaluate(
          "document.querySelector('#sample-state').textContent.includes('162 × 64')",
        ),
      );
      await evaluate("window.scrollTo(0,0)");
      const fps = await evaluate(
        "new Promise(done=>{let start,count=0;function frame(t){if(start===undefined)start=t;else count++;if(t-start>=3000)done(1000*count/(t-start));else requestAnimationFrame(frame);}requestAnimationFrame(frame)})",
      );
      results.push({ width, height, preset: id, fps: Number(fps.toFixed(3)) });
      if (id === "buffet") {
        assert.ok(
          await evaluate("Number(document.querySelector('#mach').value)>1"),
        );
      }
    }
  }
  console.log(
    JSON.stringify(
      {
        browser: product,
        renderer,
        requests: requests.size,
        external: [...external],
        faults,
        results,
      },
      null,
      2,
    ),
  );
  assert.deepEqual([...external], []);
  assert.deepEqual(faults, []);
  for (const sample of results)
    assert.ok(
      sample.fps >= 59.5,
      sample.width + " " + sample.preset + " " + sample.fps + " FPS",
    );
} finally {
  if (!exited) {
    const done = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([done, delay(2500)]);
    if (!exited) {
      child.kill("SIGKILL");
      await done;
    }
  }
  site.closeAllConnections();
  await new Promise((ok) => site.close(ok));
  await rm(profile, { recursive: true, force: true });
}
