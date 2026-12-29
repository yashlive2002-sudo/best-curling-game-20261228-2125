// Dev tool: serves game/ and takes the screenshots with a headless Edge/Chrome over the DevTools protocol.
// usage: node tools/shoot.mjs <outDir> name=query [name=query ...]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
const jobs = process.argv.slice(3).map((arg) => [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)]);
mkdirSync(out, { recursive: true });
const port = 8123 + Math.floor(Math.random() * 500);
const server = spawn(process.execPath, ['serve.ts', '--port', String(port)], { stdio: 'ignore' });
const browserPath = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const debugPort = 9300 + Math.floor(Math.random() * 500);
const browser = spawn(browserPath, [`--remote-debugging-port=${debugPort}`, '--headless=new', '--no-first-run', '--disable-gpu', `--user-data-dir=${join(process.env.TEMP ?? '/tmp', 'shoot-' + debugPort)}`, '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let version;
for (let i = 0; i < 60; i += 1) {
  try { version = await (await fetch(`http://127.0.0.1:${debugPort}/json/version`)).json(); break; } catch { await sleep(250); }
}
const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') console.log('PAGE EXC', JSON.stringify(m.params.exceptionDetails).slice(0, 600)); else if (m.method === 'Runtime.consoleAPICalled') console.log('console', m.params.args.map((a) => a.value ?? a.description).join(' ')); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
for (const [name, query] of jobs) {
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html${query}` });
  let ready = false;
  for (let i = 0; i < 240 && !ready; i += 1) {
    await sleep(250);
    const r = await send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
    ready = r.result?.result?.value === true;
  }
  const shotFmt = name.endsWith('.png') ? 'png' : 'jpeg';
  const r = await send('Page.captureScreenshot', { format: shotFmt, quality: 88 });
  writeFileSync(join(out, name), Buffer.from(r.result.data, 'base64'));
  console.log('shot', name, ready);
}
ws.close(); browser.kill(); server.kill();
process.exit(0);
