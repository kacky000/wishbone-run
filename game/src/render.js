// One frame: the camera follows the turkey, then backdrop, floor, props, blocks, hiding spots, hazards, corn,
// farmer, turkey, effects, HUD, and the title or ending screen on top.

import { VIEW_W, VIEW_H, FINISH_X } from './config.js';
import { drawBackdrop, drawFloor, drawBlock, drawHide, drawProp } from './draw-scene.js';
import { drawTurkey, drawFarmer, drawCorn, drawDecoy, drawHazard } from './draw-actors.js';
import { drawHud } from './hud.js';
import { drawTitle, drawCaught, drawEscaped } from './screens.js';
import { drawFx } from './fx.js';

/** The play view is the world at 1.25x: 1024 by 576 world pixels, the floor near the bottom of the screen. */
export const ZOOM = 1.25;
const WORLD_TOP = VIEW_H - VIEW_H / ZOOM;
const SEEN_W = VIEW_W / ZOOM;

/** The camera's left edge: the turkey a little left of centre, held inside the course. */
export function cameraX(w) {
  const target = w.turkey.x - SEEN_W * 0.42;
  return Math.max(0, Math.min(FINISH_X + 300 - SEEN_W, target));
}

/** A screen point (a click) in world x. */
export function screenToWorldX(sx, camX) {
  return sx / ZOOM + camX;
}

export function render(g, w, fx, camX) {
  g.save();
  if (w.shake > 0) g.translate((Math.random() - 0.5) * 14 * w.shake, (Math.random() - 0.5) * 14 * w.shake);
  if (w.screen === 'escaped') {
    drawEscaped(g, w);
    g.restore();
    return;
  }
  g.save();
  g.scale(ZOOM, ZOOM);
  g.translate(0, -WORLD_TOP);
  drawWorld(g, w, fx, camX);
  g.restore();
  if (w.screen === 'play') drawHud(g, w);
  if (w.paused) {
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, 0, VIEW_W, VIEW_H);
    g.fillStyle = '#fff'; g.font = 'bold 60px Georgia'; g.fillText('PAUSED', VIEW_W / 2 - 120, VIEW_H / 2);
  }
  if (w.screen === 'title') drawTitle(g, w);
  if (w.screen === 'caught') drawCaught(g, w);
  g.restore();
}

function drawWorld(g, w, fx, camX) {
  const visible = (x0, x1) => x1 > camX - 50 && x0 < camX + VIEW_W + 50;
  drawBackdrop(g, camX, w.time);
  drawFloor(g, camX);
  for (const p of w.course.props) drawProp(g, p, camX, w.time);
  for (const s of w.course.hides) if (visible(s.x, s.x + s.w)) drawHide(g, s, camX, w.turkey.hidden === s, w.time);
  for (const b of w.course.blocks) if (visible(b.x, b.x + b.w)) drawBlock(g, b, camX);
  for (const h of w.course.hazards) if (visible(h.x - 60, h.x + (h.span ?? h.w ?? 120) + 360)) drawHazard(g, h, camX, w.time);
  for (const c of w.course.corn) if (visible(c.x, c.x)) drawCorn(g, c, camX, w.time);
  for (const d of w.decoys) drawDecoy(g, d, camX);
  w.turkey.panic = w.turkey.x - w.farmer.x < 300;
  if (w.screen === 'play') {
    drawFarmer(g, w.farmer, camX, w.time);
    drawTurkey(g, w.turkey, camX, w.time);
  }
  drawFx(g, fx, camX);
}
