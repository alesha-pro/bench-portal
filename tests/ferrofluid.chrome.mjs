// Run with a built portal preview. Pass its local origin as the first argument.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const origin = new URL(process.argv[2] || "http://127.0.0.1:4176").origin;
const slug = "ferrofluid-rosensweig-astra";
const profile = await mkdtemp(path.join(tmpdir(), "ferrofluid-chrome-"));
const capture = process.env.FERROFLUID_CAPTURE_DIR;
const chrome =
  process.env.CHROME_BIN ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = spawn(
  chrome,
  [
    "--headless=new",
    "--enable-gpu",
    "--use-angle=metal",
    "--no-first-run",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-background-timer-throttling",
    "--remote-debugging-port=0",
    "--user-data-dir=" + profile,
    "about:blank",
  ],
  { stdio: "ignore" },
);
const closed = once(browser, "exit");
const findings = [],
  results = [];
let ws;
try {
  let port;
  for (let i = 0; i < 120 && !port; i += 1) {
    try {
      port = (
        await readFile(path.join(profile, "DevToolsActivePort"), "utf8")
      ).split("\n")[0];
    } catch {
      await delay(100);
    }
  }
  assert.ok(port, "Chrome must expose its debugging port");
  const [page] = await (
    await fetch("http://127.0.0.1:" + port + "/json/list")
  ).json();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await once(ws, "open");
  const pending = new Map();
  let seq = 0;
  ws.addEventListener("message", (event) => {
    const m = JSON.parse(event.data);
    if (m.id) {
      const [resolve, reject] = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) reject(new Error(m.error.message));
      else resolve(m.result);
      return;
    }
    const p = m.params;
    if (m.method === "Runtime.exceptionThrown")
      findings.push(
        p.exceptionDetails.exception?.description || p.exceptionDetails.text,
      );
    if (m.method === "Runtime.consoleAPICalled" && p.type === "error")
      findings.push(p.args.map((x) => x.value || x.description).join(" "));
    if (m.method === "Network.loadingFailed") findings.push(p.errorText);
    if (m.method === "Network.responseReceived" && p.response.status >= 400)
      findings.push(p.response.status + " " + p.response.url);
    if (
      m.method === "Network.requestWillBeSent" &&
      /^https?:/.test(p.request.url) &&
      new URL(p.request.url).origin !== origin
    )
      findings.push(p.request.url);
  });
  function call(method, params = {}) {
    seq += 1;
    const id = seq;
    return new Promise((res, rej) => {
      pending.set(id, [res, rej]);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const r = await call("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    assert.ok(
      !r.exceptionDetails,
      r.exceptionDetails?.exception?.description || "Browser evaluation failed",
    );
    return r.result.value;
  }
  async function waitFor(expression) {
    for (let i = 0; i < 100; i += 1) {
      if (await evaluate(expression)) return;
      await delay(70);
    }
    assert.fail(
      "Timed out waiting for " + expression + " " + JSON.stringify(findings),
    );
  }
  async function takeShot(name, clip) {
    if (!capture) return;
    const shot = await call("Page.captureScreenshot", {
      format: "png",
      ...(clip ? { clip } : {}),
    });
    await writeFile(
      path.join(capture, name + ".png"),
      Buffer.from(shot.data, "base64"),
    );
  }
  const click = (id) =>
    evaluate("document.getElementById(" + JSON.stringify(id) + ").click()");
  const range = (id, val) =>
    evaluate(
      "(()=>{const e=document.getElementById(" +
        JSON.stringify(id) +
        ");e.value=" +
        val +
        ";e.dispatchEvent(new Event('input',{bubbles:true}));})()",
    );
  const preset = (i) =>
    evaluate("document.querySelectorAll('.preset')[" + i + "].click()");
  const fps = () =>
    evaluate(`new Promise(resolve=>requestAnimationFrame(start=>{
    let frames=0;function sample(now){frames+=1;if(now-start>=3000)resolve(frames*1000/(now-start));else requestAnimationFrame(sample);}requestAnimationFrame(sample);
  }))`);
  await Promise.all(
    ["Page.enable", "Network.enable", "Runtime.enable"].map((name) =>
      call(name),
    ),
  );
  for (const [width, height] of [
    [1440, 960],
    [390, 844],
  ]) {
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 500,
    });
    await call("Page.navigate", { url: origin + "/games/" + slug + "/" });
    await waitFor(
      "document.querySelectorAll('.preset').length===4 && Number(document.getElementById('height').textContent)>3",
    );
    await evaluate("document.fonts.ready.then(()=>true)");
    await delay(700);
    const renderer =
      await evaluate(`(()=>{const gl=document.querySelector('#scene').getContext('webgl2');
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);})()`);
    assert.match(renderer, /Metal.*Apple|Apple.*Metal/i);
    assert.equal(
      await evaluate("document.documentElement.scrollWidth<=innerWidth"),
      true,
    );
    await takeShot("lab-" + width);
    if (width === 1440 && capture) {
      await evaluate(`(()=>{const sheet=document.createElement('style');sheet.id='cover-framing';sheet.textContent=
        '#viewport{position:fixed;inset:0;width:1280px;height:720px;border-radius:0;z-index:5}#viewport>*:not(canvas){visibility:hidden}';document.head.append(sheet);})()`);
      await delay(200);
      await takeShot("apparatus", {
        x: 0,
        y: 0,
        width: 1280,
        height: 720,
        scale: 1,
      });
      await evaluate("document.getElementById('cover-framing').remove()");
    }
    await range("field", 0);
    await waitFor(
      "Number(document.getElementById('height').textContent)<0.9 && document.getElementById('regime').textContent==='Subcritical'",
    );
    await range("field", 22);
    await waitFor(
      "Number(document.getElementById('height').textContent)>8 && document.getElementById('regime').textContent==='Supercritical'",
    );
    results.push({ width, height, renderer, lattice: await fps() });
    const result = results.at(-1);
    await preset(1);
    await waitFor(
      "document.getElementById('probe').checked && document.getElementById('sweep').checked",
    );
    await click("lines");
    await click("cutaway");
    await delay(350);
    result.swipe = await fps();
    if (width === 1440) await takeShot("swipe-section");
    const point = await evaluate(
      "(()=>{const r=document.getElementById('scene').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()",
    );
    await call("Input.dispatchMouseEvent", {
      type: "mousePressed",
      ...point,
      button: "left",
      clickCount: 1,
    });
    await call("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: point.x + 22,
      y: point.y,
      buttons: 1,
    });
    await call("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: point.x + 22,
      y: point.y,
      button: "left",
    });
    assert.equal(
      await evaluate("document.getElementById('sweep').checked"),
      false,
    );
    await range("offset", 12);
    assert.equal(
      await evaluate("document.getElementById('sweep').checked"),
      false,
    );
    await click("cutaway");
    await click("lines");
    await preset(2);
    await waitFor(
      "document.getElementById('frequency').value==='12' && !document.getElementById('probe').checked",
    );
    result.faraday = await fps();
    if (width === 1440 && capture) {
      await evaluate(`new Promise(resolve=>{
        const read=()=>{if(Number(document.getElementById('height').textContent)>3.9){
          document.getElementById('pause').click();resolve(true);
        }else requestAnimationFrame(read)};requestAnimationFrame(read);
      })`);
      await takeShot("faraday");
      await click("pause");
    }
    await preset(3);
    await waitFor("Number(document.getElementById('height').textContent)<0.9");
    await click("view");
    assert.equal(
      await evaluate(
        "document.getElementById('view').getAttribute('aria-pressed')",
      ),
      "true",
    );
    await click("home-view");
    await click("audio");
    await waitFor(
      "document.getElementById('audio').getAttribute('aria-pressed')==='true'",
    );
    await click("audio");
    await click("pause");
    assert.equal(
      await evaluate("document.getElementById('live').textContent.trim()"),
      "Paused",
    );
    await click("panel-toggle");
    assert.equal(
      await evaluate("document.getElementById('control-body').hidden"),
      true,
    );
    console.log(JSON.stringify(result));
  }
  await call("Page.navigate", {
    url: origin + "/?q=Rosensweig&category=visuals&model=GPT-6.2-Astra+xhigh",
  });
  await waitFor(
    "document.querySelector('a[href*=\"ferrofluid-rosensweig-astra\"]')!==null",
  );
  await evaluate(
    "document.querySelector('[data-slug=ferrofluid-rosensweig-astra]').scrollIntoView()",
  );
  await waitFor(
    "document.querySelector('[data-slug=ferrofluid-rosensweig-astra] img')?.naturalWidth>0",
  );
  assert.equal(
    await evaluate(
      "document.querySelector('[data-category=visuals]').getAttribute('aria-pressed')",
    ),
    "true",
  );
  assert.equal(
    await evaluate("document.getElementById('model').value"),
    "GPT-6.2-Astra xhigh",
  );
  assert.deepEqual(findings, []);
  for (const r of results)
    for (const mode of ["lattice", "swipe", "faraday"])
      assert.ok(r[mode] >= 59.5, r.width + " " + mode + " " + r[mode] + " FPS");
  console.log(
    "Catalog, threshold ramp, presets, overlays, probe, camera, audio, pause and HUD passed. No external requests, failed requests or console errors.",
  );
} finally {
  ws?.close();
  browser.kill("SIGTERM");
  await closed;
  await rm(profile, { recursive: true, force: true });
}
