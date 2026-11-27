// Steps a run in Node with a simple autopilot (run right, jump at blocks and hazards, hide when the farmer is close
// and a hiding spot is underfoot) and prints what happened: a quick check that the course can be finished.
// node tools/autoplay.mjs [seconds]

import { newWorld, startRun, stepWorld, distance } from '../game/src/world.js';
import { knifeAt, ovenFlame } from '../game/src/hazards.js';

const w = newWorld();
startRun(w);
const dt = 1 / 60;
const limit = Number(process.argv[2] ?? 120);
let jumpHeld = 0;
const log = [];
for (let i = 0; i < limit * 60 && w.screen === 'play'; i++) {
  const t = w.turkey;
  const ahead = (x0, x1) => x0 < t.x + 200 && x1 > t.x + 40;
  let jump = false;
  for (const b of w.course.blocks) if (ahead(b.x, b.x + 20) && t.y + 58 > b.y) jump = true;
  for (const h of w.course.hazards) {
    if (['rake', 'pitchfork'].includes(h.kind) && ahead(h.x - 40, h.x)) jump = true;
    if (h.kind === 'knife') { const k = knifeAt(h, w.time); if (Math.abs(k.x - t.x) < 160 && k.y > t.y - 20) jump = true; }
    if (h.kind === 'oven' && ovenFlame(h, w.time).on && ahead(h.x + 100, h.x + 140)) jump = true;
  }
  const input = { left: false, right: true, jump: jump || jumpHeld > 0, jumpPressed: jump && jumpHeld <= 0, dashPressed: false, hidePressed: false };
  if (jump && jumpHeld <= 0) jumpHeld = 0.3;
  jumpHeld -= dt;
  stepWorld(w, input, dt);
  for (const e of w.events) if (!['land', 'jump', 'flap', 'corn'].includes(e.type)) log.push(`${w.time.toFixed(1)}s ${e.type}${e.cause ? ' ' + e.cause : ''} x=${Math.round(e.x)}`);
  w.events.length = 0;
}
console.log(log.slice(0, 40).join('\n'));
console.log('screen', w.screen, 'distance', distance(w), 'lives', w.lives, 'corn', w.corn, 'score', w.score, 'time', w.runTime.toFixed(1), 'farmer', w.farmer.state, Math.round(w.farmer.x));
