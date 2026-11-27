// The cast and the dangers: the turkey (fan, wattle, running legs), Farmer Hollis with his roasting pan, corn, thrown
// cobs, and each hazard drawn in its current state (an oven mid-blast, a knife mid-sweep, a bale mid-fall).

import { GROUND_Y, PALETTE as P } from './config.js';
import { TURKEY_W, TURKEY_H } from './turkey.js';
import { FARMER_W, FARMER_H } from './farmer.js';
import { ovenFlame, knifeAt, baleAt, steamOn, cycle } from './hazards.js';

function ellipse(g, x, y, rx, ry, c, rot = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); }
function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }

/** The turkey at its position; `scale` lets the title and end screens draw it large. */
export function drawTurkey(g, t, camX, time, scale = 1) {
  if (t.hidden) return;
  if (t.invuln > 0 && Math.floor(time * 16) % 2 === 0) g.globalAlpha = 0.45;
  const cx = t.x - camX + TURKEY_W / 2;
  const base = t.y + TURKEY_H;
  g.save();
  g.translate(cx, base);
  g.scale(t.facing * scale, scale * (1 - t.squash * 0.12));
  const run = t.onGround ? Math.sin(t.runPhase) : 0.6;
  // Legs.
  g.strokeStyle = P.beak; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-4, -18); g.lineTo(-4 + run * 12, 0); g.stroke();
  g.beginPath(); g.moveTo(6, -18); g.lineTo(6 - run * 12, 0); g.stroke();
  // Tail fan, three rings of feathers.
  const fan = [P.turkeyFan1, P.turkeyFan2, P.turkeyFan3];
  for (let r = 0; r < 3; r++) {
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 - 0.9 + i * 0.3 + Math.sin(time * 6) * 0.03;
      ellipse(g, -16 + Math.cos(a - 0.6) * (34 - r * 9), -40 + Math.sin(a - 0.6) * (34 - r * 9), 10 - r * 2, 20 - r * 5, fan[r], a);
    }
  }
  // Body and wing.
  ellipse(g, 0, -36, 24, 22, P.turkeyBody);
  ellipse(g, -4, -34, 15, 12, P.turkeyWing, -0.3 + (t.onGround ? 0 : Math.sin(time * 30) * 0.5));
  // Neck and head.
  ellipse(g, 16, -58, 8, 14, '#b08968');
  ellipse(g, 20, -70, 11, 11, '#c9a27e');
  ellipse(g, 24, -73, 3, 3, '#111');
  g.fillStyle = P.beak; g.beginPath(); g.moveTo(30, -72); g.lineTo(40, -68); g.lineTo(30, -65); g.fill();
  ellipse(g, 30, -60, 4, 9, P.wattle);
  // A sweat drop when the farmer is near, set by the caller.
  if (t.panic) ellipse(g, 6, -86, 4, 6, '#8ecae6');
  g.restore();
  g.globalAlpha = 1;
}

/** Farmer Hollis: straw hat, overalls, and a roasting pan he means to fill. */
export function drawFarmer(g, f, camX, time, scale = 1) {
  const x = f.x - camX;
  const y = f.y;
  const dir = f.vx < -1 ? -1 : 1;
  const walk = Math.sin(f.walkPhase);
  g.save();
  g.translate(x + FARMER_W / 2, y + FARMER_H);
  g.scale(dir * scale, scale);
  if (f.state === 'slipped') { g.rotate(-1.2); g.translate(20, -10); }
  if (f.state === 'lunge') g.rotate(0.35);
  // Boots and legs.
  rect(g, -18 + walk * 8, -40, 14, 40, P.farmerOveralls);
  rect(g, 4 - walk * 8, -40, 14, 40, P.farmerOveralls);
  rect(g, -22 + walk * 8, -8, 22, 10, '#3b2414');
  rect(g, 0 - walk * 8, -8, 22, 10, '#3b2414');
  // Body: shirt, overalls bib, straps.
  rect(g, -24, -88, 48, 50, P.farmerShirt);
  rect(g, -18, -74, 36, 40, P.farmerOveralls);
  rect(g, -16, -88, 6, 16, P.farmerOveralls);
  rect(g, 10, -88, 6, 16, P.farmerOveralls);
  // Head, beard, hat.
  ellipse(g, 0, -100, 15, 16, P.farmerSkin);
  ellipse(g, 2, -92, 13, 9, '#8d6e63');
  ellipse(g, 6, -104, 2.5, 2.5, '#111');
  rect(g, -26, -116, 52, 6, P.farmerHat);
  rect(g, -14, -132, 28, 18, P.farmerHat);
  rect(g, -14, -120, 28, 4, '#b5462a');
  // Arms, reaching with the pan.
  const reach = f.state === 'lunge' || f.state === 'windup' ? 1 : 0.4 + Math.sin(time * 8) * 0.1;
  g.strokeStyle = P.farmerShirt; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(14, -80); g.lineTo(14 + 34 * reach, -70 + 10 * (1 - reach)); g.stroke();
  ellipse(g, 30 + 34 * reach, -66, 30, 8, '#7d848f');
  rect(g, 6 + 34 * reach, -76, 50, 8, '#c9ced6');
  g.restore();
  // His speech bubble.
  if (f.bubble && f.bubbleTime > 0) {
    g.font = 'bold 20px Georgia';
    const w = g.measureText(f.bubble).width + 24;
    const bx = x + FARMER_W / 2 - w / 2;
    const by = y + FARMER_H - FARMER_H * scale - 64 * scale;
    g.fillStyle = f.bubble === '!' ? P.danger : P.cream;
    g.beginPath(); g.roundRect(bx, by, w, 36, 10); g.fill();
    g.beginPath(); g.moveTo(bx + w / 2 - 8, by + 36); g.lineTo(bx + w / 2, by + 48); g.lineTo(bx + w / 2 + 8, by + 36); g.fill();
    g.fillStyle = f.bubble === '!' ? P.cream : P.ink;
    g.fillText(f.bubble, bx + 12, by + 25);
  }
  if (f.state === 'search') {
    g.fillStyle = P.cream; g.font = 'bold 34px Georgia';
    g.fillText('?', x + FARMER_W / 2 - 8 + Math.sin(time * 5) * 6, y - 76);
  }
}

export function drawCorn(g, c, camX, time) {
  if (c.taken) return;
  const x = c.x - camX;
  const bob = Math.sin(time * 4 + c.x) * 3;
  ellipse(g, x, c.y + bob, c.gold ? 11 : 8, c.gold ? 17 : 13, c.gold ? '#fff3a0' : P.corn);
  g.fillStyle = c.gold ? '#f2c14e' : '#d9a514';
  for (let i = -1; i <= 1; i++) g.fillRect(x - 5, c.y + bob + i * 6 - 1, 10, 2);
  ellipse(g, x - 6, c.y + bob + 10, 4, 9, '#6b7f3a', -0.4);
  if (c.gold) ellipse(g, x, c.y + bob, 22, 26, 'rgba(255,240,160,0.25)');
}

export function drawDecoy(g, d, camX) {
  ellipse(g, d.x - camX, d.y, 8, 12, P.corn, d.landed ? Math.PI / 2 : 0);
}

/** A hazard in its state at `time`. */
export function drawHazard(g, h, camX, time) {
  const x = h.x - camX;
  switch (h.kind) {
    case 'mud':
      ellipse(g, x + h.w / 2, GROUND_Y + 2, h.w / 2, 10, '#4a2e1a');
      ellipse(g, x + h.w / 2 - 20, GROUND_Y, 14, 4, '#6b4630');
      break;
    case 'gravy':
      ellipse(g, x + h.w / 2, GROUND_Y + 2, h.w / 2, 10, '#8b5a2b');
      ellipse(g, x + h.w / 2 + 10, GROUND_Y, 16, 4, '#b07a45');
      break;
    case 'rake':
      rect(g, x, GROUND_Y - 6, 60, 6, '#6e4426');
      for (let i = 0; i < 6; i++) rect(g, x + 46 + (i % 2) * 4, GROUND_Y - 14 + i * 2, 14, 2, '#9aa4ad');
      break;
    case 'pitchfork':
      rect(g, x + 11, GROUND_Y - 120, 5, 120, '#6e4426');
      for (let i = 0; i < 3; i++) rect(g, x + 2 + i * 9, GROUND_Y - 150, 4, 34, '#9aa4ad');
      rect(g, x + 2, GROUND_Y - 120, 24, 5, '#9aa4ad');
      break;
    case 'baleDrop': {
      const b = baleAt(h, time);
      rect(g, x - 30, GROUND_Y - 540, 160, 20, '#4a2418');
      if (b.shadow) ellipse(g, x + 50, GROUND_Y - 2, 56, 8, 'rgba(0,0,0,0.35)');
      rect(g, x, b.y, 100, 70, P.hay);
      g.fillStyle = P.hayDark; for (let i = 6; i < 70; i += 9) g.fillRect(x + 3, b.y + i, 94, 2);
      if (b.shadow && !b.landed) { g.fillStyle = P.danger; g.font = 'bold 30px Georgia'; g.fillText('!', x + 44, GROUND_Y - 90); }
      break;
    }
    case 'oven': {
      const f = ovenFlame(h, time);
      rect(g, x, GROUND_Y - 170, 110, 170, P.steelDark);
      rect(g, x + 6, GROUND_Y - 164, 98, 30, '#3a3f47');
      for (let i = 0; i < 4; i++) ellipse(g, x + 20 + i * 24, GROUND_Y - 149, 6, 6, f.on || f.warn ? '#ff9f1c' : '#9aa4ad');
      // The door swings down when it blasts.
      const glow = f.on ? 1 : f.warn ? 0.5 + Math.sin(time * 30) * 0.3 : 0.25;
      rect(g, x + 10, GROUND_Y - 120, 90, 90, `rgba(255,${Math.round(120 + 60 * glow)},40,${0.4 + glow * 0.6})`);
      g.strokeStyle = '#2b2b2b'; g.lineWidth = 6; g.strokeRect(x + 10, GROUND_Y - 120, 90, 90);
      if (f.on) {
        const grad = g.createLinearGradient(x + 110, 0, x + 110 + f.reach, 0);
        grad.addColorStop(0, 'rgba(255,240,150,0.95)');
        grad.addColorStop(0.5, 'rgba(255,122,26,0.85)');
        grad.addColorStop(1, 'rgba(200,40,20,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(x + 104, GROUND_Y - 100);
        for (let i = 0; i <= 8; i++) g.lineTo(x + 110 + (f.reach * i) / 8, GROUND_Y - 96 + Math.sin(time * 40 + i) * 12 - (i * 3));
        for (let i = 8; i >= 0; i--) g.lineTo(x + 110 + (f.reach * i) / 8, GROUND_Y - 40 + Math.cos(time * 37 + i) * 10 + i * 2);
        g.fill();
      }
      if (f.warn) { g.fillStyle = P.danger; g.font = 'bold 22px Georgia'; g.fillText('HOT!', x + 30, GROUND_Y - 186); }
      g.fillStyle = P.cream; g.font = 'bold 14px Georgia'; g.fillText('425°', x + 40, GROUND_Y - 6);
      break;
    }
    case 'knife': {
      const k = knifeAt(h, time);
      // The rail it rides.
      rect(g, x - 40, h.y - 3, h.span + 80, 6, 'rgba(90,60,40,0.55)');
      const kx = k.x - camX;
      g.save(); g.translate(kx, k.y); g.scale(k.dir, 1);
      rect(g, -60, -8, 34, 16, '#3b2414');
      ellipse(g, -50, 0, 3, 3, '#c9ced6'); ellipse(g, -36, 0, 3, 3, '#c9ced6');
      g.fillStyle = '#e8ecf1';
      g.beginPath(); g.moveTo(-26, -10); g.lineTo(46, -6); g.quadraticCurveTo(64, 0, 46, 10); g.lineTo(-26, 10); g.fill();
      g.strokeStyle = '#9aa4ad'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, 6); g.lineTo(48, 6); g.stroke();
      // Motion lines.
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-70 - i * 12, -8 + i * 8); g.lineTo(-90 - i * 18, -8 + i * 8); g.stroke(); }
      g.restore();
      break;
    }
    case 'steam': {
      rect(g, x, GROUND_Y - 8, 80, 8, '#3a3f47');
      ellipse(g, x + 40, GROUND_Y - 40, 46, 30, '#5a6470');
      rect(g, x + 2, GROUND_Y - 70, 76, 34, '#7d848f');
      if (steamOn(h, time)) {
        for (let i = 0; i < 6; i++) {
          const k = (cycle(h, time) * 3 + i / 6) % 1;
          ellipse(g, x + 40 + Math.sin(i * 2 + time * 5) * 14, GROUND_Y - 80 - k * 160, 18 + k * 20, 14 + k * 14, `rgba(255,255,255,${0.75 - k * 0.6})`);
        }
      }
      break;
    }
  }
}
