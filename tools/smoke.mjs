// Plays the real page for a few seconds in headless Chrome (Enter, hold Right, jump, click to throw, Down to hide)
// and reports any page exception: a check of the live loop, input and audio paths the shot scenes do not take.
// node tools/smoke.mjs <chrome.exe>

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

const chrome = process.argv[2];
const root = resolve(new URL('../game', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const server = createServer((req, res) => {
  const path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!path.startsWith(root) || !existsSync(path) || statSync(path).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': extname(path) === '.html' ? 'text/html' : 'text/javascript' });
  res.end(readFileSync(path));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const debugPort = 9800 + (process.pid % 150);
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${join(tmpdir(), `wishbone-smoke-${process.pid}`)}`, '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; i < 60 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json(); } catch { await new Promise((r) => setTimeout(r, 250)); } }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const waiting = new Map();
const errors = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
});
const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const key = async (type, code, keyName) => send('Input.dispatchKeyEvent', { type, code, key: keyName, windowsVirtualKeyCode: { Enter: 13, ArrowRight: 39, ArrowUp: 38, ArrowDown: 40 }[keyName] ?? 0 });

await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/index.html` });
await sleep(1500);
await key('keyDown', 'Enter', 'Enter'); await key('keyUp', 'Enter', 'Enter');
await key('keyDown', 'ArrowRight', 'ArrowRight');
for (let i = 0; i < 6; i++) { await sleep(500); await key('keyDown', 'ArrowUp', 'ArrowUp'); await sleep(120); await key('keyUp', 'ArrowUp', 'ArrowUp'); }
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 200, y: 500, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 200, y: 500, button: 'left', clickCount: 1 });
await key('keyUp', 'ArrowRight', 'ArrowRight');
await key('keyDown', 'ArrowDown', 'ArrowDown'); await key('keyUp', 'ArrowDown', 'ArrowDown');
await sleep(1500);
console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page exceptions');
ws.close();
proc.kill();
server.close();
