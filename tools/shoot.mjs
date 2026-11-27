// Takes the screenshots: serves game/ on a local port, drives headless Chrome over the DevTools protocol, opens
// index.html?shot=<scene> for each scene, waits for "shot-ready" and saves a 1280x720 JPEG.
// node tools/shoot.mjs <chrome.exe> <out dir> name=scene [name=scene ...]

import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

const [chrome, outDir, ...pairs] = process.argv.slice(2);
const root = resolve(new URL('../game', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = createServer((req, res) => {
  const path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!path.startsWith(root) || !existsSync(path) || statSync(path).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
  res.end(readFileSync(path));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const profile = join(tmpdir(), `wishbone-shoot-${process.pid}`);
const debugPort = 9300 + (process.pid % 500);
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });

async function json(url) {
  for (let i = 0; i < 60; i++) {
    try { return await (await fetch(url)).json(); } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  throw new Error('no devtools');
}
const targets = await json(`http://127.0.0.1:${debugPort}/json`);
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const waiting = new Map();
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
});
const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
mkdirSync(outDir, { recursive: true });
for (const pair of pairs) {
  const at = pair.indexOf('=');
  const name = pair.slice(0, at);
  const scene = pair.slice(at + 1);
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?shot=${scene}&n=${id}` });
  let ready = false;
  for (let i = 0; i < 80 && !ready; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const r = await send('Runtime.evaluate', { expression: 'document.title' });
    ready = r.result?.result?.value === 'shot-ready';
  }
  const errs = await send('Runtime.evaluate', { expression: 'String(window.__err ?? "")' });
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 } });
  const bytes = Buffer.from(shot.result.data, 'base64');
  writeFileSync(join(outDir, `${name}.jpg`), bytes);
  console.log(name, scene, ready ? 'ready' : 'NOT READY', bytes.length, errs.result?.result?.value ?? '');
}
ws.close();
proc.kill();
server.close();
