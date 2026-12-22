// Loads a page in headless Chrome over the DevTools protocol (no npm
// dependencies; Node 22+ for the built-in WebSocket), optionally scrolls or
// clicks a slider, writes one PNG per scroll position, and prints the page's
// console errors and uncaught exceptions.
//
//   node shot.mjs --url=http://localhost:3000/page --out=<file.png>
//                 [--scroll=0.11[,0.2,...]] [--slider=0.35] [--size=1400x900]
//                 [--load=8000] [--after=2000] [--lang=en-GB] [--scale=1]
//                 [--webgl] [--debug]
//
// --scroll  page scroll as a fraction of the scrollable height. A comma list
//           takes several shots in one page load, named `<out>-<scroll>.png`.
// --slider  click the first slider's track at this fraction of its width
//           (keyboard keys often do not move it in headless Chrome; a click does)
// --load    ms to wait after navigating; --after, ms to wait after each scroll
// --webgl   use SwiftShader (software WebGL) and raise the default --load to
//           25000, since the first 3D frame can take that long
// --size    any width under 600 counts as a phone (mobile emulation)
// --lang    Accept-Language for the fresh profile
// --scale   device pixel ratio (2 for screenshots a person will look at)
// CHROME=<path> picks the browser; REDUCE=1 emulates prefers-reduced-motion;
// PORT changes the debugging port.
//
// Leave a few seconds between two runs: back-to-back launches fight over the
// port and the second one fails without writing a PNG.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, "").split("=");
    return [key, rest.join("=")];
  }),
);
const { url, out } = args;
if (!url || !out) {
  console.error("--url=<address> and --out=<file.png> are required");
  process.exit(1);
}

const candidates = [
  process.env.CHROME,
  "/opt/pw-browsers/chromium/chrome-linux64/chrome",
  "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const browser = candidates.find((path) => existsSync(path));
if (!browser) {
  console.error("No Chrome found; set CHROME=<path to the browser binary>");
  process.exit(1);
}

const webgl = args.webgl !== undefined;
const load = Number(args.load || (webgl ? 25000 : 8000));
const after = Number(args.after || (webgl ? 8000 : 2000));
const [width, height] = (args.size || "1400x900").split("x").map(Number);
const port = process.env.PORT || "9483";
const profile = mkdtempSync(join(tmpdir(), "shot-profile-"));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chrome = spawn(
  browser,
  [
    "--headless=new",
    "--no-sandbox",
    "--hide-scrollbars",
    ...(webgl ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : []),
    `--window-size=${width},${height}`,
    `--accept-lang=${args.lang || "en-GB"}`,
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);
const finish = (code) => {
  chrome.kill();
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {}
  process.exit(code);
};

const scrolls = args.scroll ? args.scroll.split(",").map(Number) : [null];
const watchdog = setTimeout(() => {
  console.error("timed out");
  finish(1);
}, load + after * scrolls.length + 60000);
watchdog.unref();

let targets;
for (let i = 0; i < 40; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    if (targets.length) break;
  } catch {}
  await sleep(300);
}
const page = targets?.find((target) => target.type === "page");
if (!page) {
  console.error("Chrome did not start; try again in a few seconds");
  finish(1);
}

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve) => {
  ws.onopen = resolve;
});
let nextId = 0;
const pending = new Map();
const problems = [];
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message.result);
    pending.delete(message.id);
    return;
  }
  if (message.method === "Runtime.consoleAPICalled") {
    const { type, args: values } = message.params;
    if (type === "error" || type === "warning" || type === "assert") {
      problems.push(
        `console.${type}: ${values.map((v) => v.value ?? v.description ?? "").join(" ")}`,
      );
    }
  } else if (message.method === "Runtime.exceptionThrown") {
    const detail = message.params.exceptionDetails;
    problems.push(`exception: ${detail.exception?.description ?? detail.text}`);
  } else if (message.method === "Log.entryAdded") {
    const { level, text, url: source } = message.params.entry;
    if (level === "error") problems.push(`log: ${text}${source ? ` (${source})` : ""}`);
  }
};
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true })).result
    ?.value;
const scrollTo = (fraction) =>
  evaluate(
    `window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * ${fraction})`,
  );

await send("Runtime.enable");
await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width,
  height,
  deviceScaleFactor: Number(args.scale || 1),
  mobile: width < 600,
});
if (process.env.REDUCE) {
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
}

await send("Page.navigate", { url });
await sleep(load);

if (args.debug !== undefined) {
  console.error(
    await evaluate(
      "location.href + ' | ' + document.readyState + ' | ' + document.body.innerText.slice(0, 120)",
    ),
  );
}

const fileFor = (scroll) =>
  scrolls.length > 1 ? out.replace(/\.png$/, `-${scroll}.png`) : out;

// Scroll first, so a click lands on the slider where it ends up.
if (scrolls[0] !== null) await scrollTo(scrolls[0]);

if (args.slider) {
  const box = await evaluate(`(() => {
    let el = document.querySelector('[data-slot=slider-track]');
    if (!el) {
      const thumb = document.querySelector('[role=slider], input[type=range]');
      if (!thumb) return null;
      const own = thumb.getBoundingClientRect().width;
      el = thumb.parentElement;
      while (el && el.getBoundingClientRect().width < own * 5) el = el.parentElement;
      if (!el) return null;
    }
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y + r.height / 2, width: r.width };
  })()`);
  if (!box) {
    console.error("no slider on the page");
  } else {
    const x = box.x + box.width * Number(args.slider);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await send("Input.dispatchMouseEvent", {
        type,
        x,
        y: box.y,
        button: "left",
        clickCount: 1,
      });
    }
  }
}

for (const scroll of scrolls) {
  if (scroll !== null) await scrollTo(scroll);
  await sleep(after);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const file = fileFor(scroll);
  writeFileSync(file, Buffer.from(shot.data, "base64"));
  console.log("wrote", file);
}

console.log(
  problems.length
    ? `console problems (${problems.length}):\n${problems.join("\n")}`
    : "console problems: none",
);
ws.close();
finish(0);
