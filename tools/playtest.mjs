// Dev tool: opens the real game, clicks PLAY, throws a stone, sweeps, and reports console errors plus a screenshot.
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';
const port = 8700 + Math.floor(Math.random() * 200);
const server = spawn(process.execPath, ['serve.ts', '--port', String(port)], { stdio: 'ignore' });
const browserPath = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => existsSync(p));
const dp = 9800 + Math.floor(Math.random() * 100);
const browser = spawn(browserPath, [`--remote-debugging-port=${dp}`, '--headless=new', '--disable-gpu', `--user-data-dir=${process.env.TEMP}/pt-${dp}`, '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 60; i += 1) { try { await fetch(`http://127.0.0.1:${dp}/json/version`); break; } catch { await sleep(250); } }
const page = (await (await fetch(`http://127.0.0.1:${dp}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') console.log('PAGE EXC', JSON.stringify(m.params.exceptionDetails).slice(0, 700)); else if (m.method === 'Runtime.consoleAPICalled') console.log('console', m.params.type, m.params.args.map((a) => a.value ?? a.description).join(' ')); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
await sleep(1500);
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await sleep(2500); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1000, y: 120 });
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 1000, y: 120, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 1000, y: 120, button: 'left', clickCount: 1 });
await sleep(3500); // intro
const snap = async (name) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(name, Buffer.from(r.result.data, 'base64')); };
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1010, y: 430 });
await sleep(600);
await snap(process.argv[2] + '/pt-aim.jpg');
await click(1010, 430); // throw and hold: sweeps
await snap(process.argv[2] + '/pt-slide.jpg');
await sleep(9000);
await snap(process.argv[2] + '/pt-after.jpg');
const state = await send('Runtime.evaluate', { expression: 'document.getElementById("status").textContent', returnByValue: true });
console.log('status', state.result.result.value);
ws.close(); browser.kill(); server.kill(); process.exit(0);
