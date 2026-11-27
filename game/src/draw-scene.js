// The places: a sunset farmyard, the inside of the red barn and the farmhouse kitchen, each drawn in layers that
// scroll at their own speed, then the floor, the solid blocks, the hiding spots and the props.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE as P, STAGES, FINISH_X } from './config.js';

function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }

function ellipse(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }

/** The sky and far layers, by the stage the camera is in (blending across the barn and kitchen doors). */
export function drawBackdrop(g, camX, time) {
  const from = (i) => STAGES[i].from;
  if (camX + VIEW_W < from(1)) farmyardBackdrop(g, camX, time);
  else if (camX < from(1)) { farmyardBackdrop(g, camX, time); clipFrom(g, from(1) - camX, () => barnBackdrop(g, camX)); }
  else if (camX + VIEW_W < from(2)) barnBackdrop(g, camX);
  else if (camX < from(2)) { barnBackdrop(g, camX); clipFrom(g, from(2) - camX, () => kitchenBackdrop(g, camX, time)); }
  else kitchenBackdrop(g, camX, time);
}

function clipFrom(g, sx, draw) {
  g.save();
  g.beginPath();
  g.rect(sx, 0, VIEW_W - sx, VIEW_H);
  g.clip();
  draw();
  g.restore();
}

function farmyardBackdrop(g, camX, time) {
  const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#e76f51');
  sky.addColorStop(0.45, P.skyTop);
  sky.addColorStop(1, P.skyLow);
  g.fillStyle = sky;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // A low sun and drifting clouds.
  ellipse(g, 980 - camX * 0.02, 330, 90, 90, '#ffe8a3');
  ellipse(g, 980 - camX * 0.02, 330, 70, 70, '#fff3c4');
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 410 - camX * 0.08 + time * 8) % 1700 + 1700) % 1700 - 200;
    ellipse(g, cx, 110 + (i % 3) * 50, 90, 22, 'rgba(255,240,220,0.55)');
    ellipse(g, cx + 50, 100 + (i % 3) * 50, 60, 20, 'rgba(255,240,220,0.55)');
  }
  // Far hills, near hills with a farmhouse and a silo.
  g.fillStyle = P.hillFar;
  g.beginPath();
  g.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) g.lineTo(x, 400 + Math.sin((x + camX * 0.2) * 0.004) * 40);
  g.lineTo(VIEW_W, GROUND_Y);
  g.fill();
  const hx = 700 - camX * 0.25;
  rect(g, hx, 360, 120, 90, '#c97b4a');
  g.fillStyle = '#7a3b2e';
  g.beginPath(); g.moveTo(hx - 12, 362); g.lineTo(hx + 60, 312); g.lineTo(hx + 132, 362); g.fill();
  rect(g, hx + 20, 390, 24, 24, '#ffd98a');
  rect(g, hx + 76, 390, 24, 24, '#ffd98a');
  rect(g, hx + 150, 300, 50, 150, '#9aa4ad');
  ellipse(g, hx + 175, 300, 25, 16, '#7d868f');
  g.fillStyle = P.hill;
  g.beginPath();
  g.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 30) g.lineTo(x, 470 + Math.sin((x + camX * 0.45) * 0.006) * 26);
  g.lineTo(VIEW_W, GROUND_Y);
  g.fill();
  // Leaves drifting down.
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 97 + time * 30 - camX * 0.6) % VIEW_W + VIEW_W) % VIEW_W;
    const ly = (i * 53 + time * 40) % 520;
    g.fillStyle = i % 3 === 0 ? '#c8553d' : i % 3 === 1 ? '#e09f3e' : '#9e2a2b';
    g.save(); g.translate(lx, ly); g.rotate(time * 2 + i); g.fillRect(-5, -3, 10, 6); g.restore();
  }
}

function barnBackdrop(g, camX) {
  rect(g, 0, 0, VIEW_W, VIEW_H, P.barnDark);
  // Plank wall with light leaking through the gaps.
  const off = -((camX * 0.5) % 64);
  for (let x = off; x < VIEW_W; x += 64) {
    rect(g, x, 0, 60, GROUND_Y, (Math.floor((x - off) / 64) % 2) ? '#7b3b2a' : '#86422f');
    rect(g, x + 60, 0, 4, GROUND_Y, '#f6c177');
  }
  // Beams and the loft's edge.
  const bo = -((camX * 0.7) % 420);
  for (let x = bo; x < VIEW_W + 420; x += 420) {
    rect(g, x, 0, 34, GROUND_Y, '#4a2418');
    g.strokeStyle = '#4a2418'; g.lineWidth = 18;
    g.beginPath(); g.moveTo(x, 260); g.lineTo(x + 180, 40); g.stroke();
  }
  rect(g, 0, 60, VIEW_W, 26, '#3b1c12');
  // Light shafts.
  g.fillStyle = 'rgba(255,214,140,0.10)';
  for (let i = 0; i < 4; i++) {
    const sx = ((i * 380 - camX * 0.3) % 1600 + 1600) % 1600 - 200;
    g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 80, 0); g.lineTo(sx + 260, GROUND_Y); g.lineTo(sx + 120, GROUND_Y); g.fill();
  }
}

function kitchenBackdrop(g, camX, time) {
  rect(g, 0, 0, VIEW_W, VIEW_H, P.wall);
  // Wallpaper stripes and a tiled splashback.
  const so = -((camX * 0.6) % 48);
  for (let x = so; x < VIEW_W; x += 48) rect(g, x, 0, 18, 330, '#e3b07a');
  rect(g, 0, 330, VIEW_W, 270, P.tile);
  g.strokeStyle = P.tileLine; g.lineWidth = 2;
  const to = -((camX * 0.6) % 40);
  for (let x = to; x < VIEW_W; x += 40) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, GROUND_Y); g.stroke(); }
  for (let y = 330; y < GROUND_Y; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(VIEW_W, y); g.stroke(); }
  // Upper cabinets and hanging pans.
  const co = -((camX * 0.6) % 360);
  for (let x = co; x < VIEW_W + 360; x += 360) {
    rect(g, x + 20, 120, 220, 130, '#8c5a3c');
    rect(g, x + 30, 130, 95, 110, '#a86f3e');
    rect(g, x + 135, 130, 95, 110, '#a86f3e');
    ellipse(g, x + 110, 186, 5, 5, '#f2c14e');
    ellipse(g, x + 150, 186, 5, 5, '#f2c14e');
    g.strokeStyle = '#555'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + 290, 90); g.lineTo(x + 290, 150); g.stroke();
    ellipse(g, x + 290, 175, 26, 26, '#3a3a3a');
  }
  // A garland of autumn leaves.
  for (let x = -((camX * 0.6) % 60); x < VIEW_W; x += 60) {
    g.fillStyle = (Math.floor(x / 60) % 2) ? '#c8553d' : '#e09f3e';
    g.beginPath(); g.moveTo(x, 40 + Math.sin(x * 0.02) * 6); g.lineTo(x + 20, 62); g.lineTo(x + 40, 40 + Math.sin(x * 0.02) * 6); g.fill();
  }
}

/** The floor of each stage, under the whole view. */
export function drawFloor(g, camX) {
  for (let s = 0; s < STAGES.length; s++) {
    const x0 = Math.max(STAGES[s].from, camX) - camX;
    const x1 = Math.min(s === STAGES.length - 1 ? FINISH_X + 2000 : STAGES[s].to, camX + VIEW_W) - camX;
    if (x1 <= x0) continue;
    if (s === 0) {
      rect(g, x0, GROUND_Y, x1 - x0, VIEW_H - GROUND_Y, P.dirt);
      rect(g, x0, GROUND_Y, x1 - x0, 12, P.grass);
      g.fillStyle = '#556b2f';
      for (let x = Math.ceil((camX + x0) / 18) * 18; x < camX + x1; x += 18) g.fillRect(x - camX, GROUND_Y - 6, 4, 8);
    } else if (s === 1) {
      rect(g, x0, GROUND_Y, x1 - x0, VIEW_H - GROUND_Y, '#5c3a21');
      g.fillStyle = '#4a2e1a';
      for (let x = Math.ceil((camX + x0) / 90) * 90; x < camX + x1; x += 90) g.fillRect(x - camX, GROUND_Y, 4, VIEW_H - GROUND_Y);
      g.fillStyle = P.hay;
      for (let x = Math.ceil((camX + x0) / 14) * 14; x < camX + x1; x += 14) g.fillRect(x - camX, GROUND_Y - 3 + (x % 3), 10, 3);
    } else {
      for (let x = Math.floor((camX + x0) / 40) * 40; x < camX + x1; x += 40) {
        for (let y = GROUND_Y; y < VIEW_H; y += 40) {
          rect(g, x - camX, y, 40, 40, ((x / 40 + (y - GROUND_Y) / 40) % 2) ? '#2f3e46' : '#e9e3d5');
        }
      }
    }
  }
}

/** A solid block: fences, crates, the cart, hay bales, the loft, the trough, counters, a stool and a shelf. */
export function drawBlock(g, b, camX) {
  const x = b.x - camX;
  const { y, w, h } = b;
  switch (b.kind) {
    case 'fence':
      for (let i = 0; i <= w; i += 30) rect(g, x + i, y - 6, 10, h + 6, '#e8d3b0');
      rect(g, x, y + 8, w + 10, 9, '#d8bf98');
      rect(g, x, y + 30, w + 10, 9, '#d8bf98');
      break;
    case 'crate':
      rect(g, x, y, w, h, P.plank);
      g.strokeStyle = P.plankDark; g.lineWidth = 5;
      g.strokeRect(x + 3, y + 3, w - 6, h - 6);
      g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + w - 4, y + h - 4); g.stroke();
      break;
    case 'cart':
      rect(g, x, y, w, h - 30, '#b5562e');
      rect(g, x, y, w, 10, '#7a3418');
      ellipse(g, x + 36, y + h - 24, 26, 26, '#4a2418');
      ellipse(g, x + 36, y + h - 24, 10, 10, '#d9a066');
      ellipse(g, x + w - 36, y + h - 24, 26, 26, '#4a2418');
      ellipse(g, x + w - 36, y + h - 24, 10, 10, '#d9a066');
      for (let i = 0; i < 5; i++) ellipse(g, x + 24 + i * 30, y - 6, 18, 12, i % 2 ? '#e07a1f' : '#f0a030');
      break;
    case 'bale':
    case 'loft':
      rect(g, x, y, w, h, P.hay);
      g.fillStyle = P.hayDark;
      for (let i = 6; i < h; i += 9) g.fillRect(x + 3, y + i, w - 6, 2);
      rect(g, x + w * 0.3, y, 6, h, '#8b5a2b');
      rect(g, x + w * 0.66, y, 6, h, '#8b5a2b');
      if (b.kind === 'loft') for (let i = 20; i < w; i += 80) rect(g, x + i, y + h, 12, GROUND_Y - y - h, '#4a2418');
      break;
    case 'trough':
      rect(g, x, y, w, h, '#7d848f');
      rect(g, x + 8, y + 6, w - 16, 12, '#5aa0c8');
      break;
    case 'counter':
      rect(g, x, y, w, h, '#8c5a3c');
      rect(g, x - 6, y, w + 12, 14, '#efe3c8');
      for (let i = 10; i + 80 <= w; i += 90) { rect(g, x + i, y + 24, 80, h - 34, '#a86f3e'); rect(g, x + i + 34, y + 44, 12, 5, '#f2c14e'); }
      break;
    case 'stool':
      rect(g, x, y, w, 14, '#a86f3e');
      rect(g, x + 8, y + 14, 8, h - 14, '#6e4426');
      rect(g, x + w - 16, y + 14, 8, h - 14, '#6e4426');
      break;
    case 'shelf':
      rect(g, x, y, w, h, '#8c5a3c');
      for (let i = 0; i < 4; i++) rect(g, x + 14 + i * 36, y - 34, 24, 34, ['#e07a1f', '#c8553d', '#f2c14e', '#6b7f3a'][i]);
      break;
  }
}

/** A hiding spot; it rustles while the turkey is inside. */
export function drawHide(g, s, camX, occupied, time) {
  const x = s.x - camX;
  const wob = occupied ? Math.sin(time * 18) * 2 : 0;
  switch (s.kind) {
    case 'haystack':
      g.fillStyle = P.hay;
      g.beginPath(); g.moveTo(x + wob, GROUND_Y); g.quadraticCurveTo(x + s.w / 2, GROUND_Y - 190, x + s.w - wob, GROUND_Y); g.fill();
      g.strokeStyle = P.hayDark; g.lineWidth = 3;
      for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x + 15 + i * 11, GROUND_Y - 10); g.lineTo(x + 30 + i * 9 + wob, GROUND_Y - 70 - (i % 3) * 18); g.stroke(); }
      break;
    case 'barrel':
      rect(g, x, GROUND_Y - 100, s.w, 100, '#8b5a2b');
      rect(g, x, GROUND_Y - 84, s.w, 8, '#555');
      rect(g, x, GROUND_Y - 26, s.w, 8, '#555');
      ellipse(g, x + s.w / 2, GROUND_Y - 100 + wob, s.w / 2, 10, '#5e3b1e');
      break;
    case 'stall':
      rect(g, x, GROUND_Y - 130, s.w, 130, '#6e3a24');
      g.strokeStyle = '#4a2418'; g.lineWidth = 8;
      g.strokeRect(x + 4, GROUND_Y - 126, s.w - 8, 122);
      g.beginPath(); g.moveTo(x + 4, GROUND_Y - 4); g.lineTo(x + s.w - 4, GROUND_Y - 126); g.stroke();
      break;
    case 'cupboard':
    case 'basket':
      if (s.kind === 'cupboard') {
        rect(g, x, GROUND_Y - 140, s.w, 140, '#7a4b2a');
        rect(g, x + 8, GROUND_Y - 132, s.w / 2 - 12, 124, '#a86f3e');
        rect(g, x + s.w / 2 + 4 + wob, GROUND_Y - 132, s.w / 2 - 12, 124, '#a86f3e');
      } else {
        g.fillStyle = '#c49a6c';
        g.beginPath(); g.moveTo(x, GROUND_Y - 80); g.lineTo(x + s.w, GROUND_Y - 80); g.lineTo(x + s.w - 12, GROUND_Y); g.lineTo(x + 12, GROUND_Y); g.fill();
        g.strokeStyle = '#8b5a2b'; g.lineWidth = 3;
        for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + 4, GROUND_Y - 80 + i * 16); g.lineTo(x + s.w - 4, GROUND_Y - 80 + i * 16); g.stroke(); }
        rect(g, x - 4, GROUND_Y - 92 + wob, s.w + 8, 14, '#f4f1de');
      }
      break;
  }
  if (occupied) {
    // A tail feather pokes out, and two nervous eyes peek through a gap: the only clues.
    g.fillStyle = P.turkeyFan1;
    g.beginPath(); g.ellipse(x + s.w - 10, GROUND_Y - 60, 7, 18, 0.6, 0, Math.PI * 2); g.fill();
    const ey = GROUND_Y - 78;
    const look = Math.sin(time * 1.5) > 0 ? -3 : 3;
    for (const ex of [x + s.w / 2 - 12, x + s.w / 2 + 12]) {
      ellipse(g, ex, ey, 9, 11, '#fff');
      ellipse(g, ex + look, ey + 2, 4, 5, '#111');
    }
  }
}

/** Scenery that does nothing: the coop, the windmill, a scarecrow, pumpkins, doors, a cow, windows, the gate. */
export function drawProp(g, p, camX, time) {
  const x = p.x - camX;
  if (x < -400 || x > VIEW_W + 400) return;
  switch (p.kind) {
    case 'coop':
      rect(g, x, GROUND_Y - 150, 160, 150, '#b5562e');
      g.fillStyle = '#6e2b1a'; g.beginPath(); g.moveTo(x - 14, GROUND_Y - 150); g.lineTo(x + 80, GROUND_Y - 210); g.lineTo(x + 174, GROUND_Y - 150); g.fill();
      rect(g, x + 55, GROUND_Y - 80, 50, 80, '#3b1c12');
      g.fillStyle = P.cream; g.font = 'bold 18px Georgia'; g.fillText('COOP', x + 54, GROUND_Y - 110);
      break;
    case 'windmill': {
      rect(g, x - 10, GROUND_Y - 330, 20, 330, '#8d99ae');
      g.save(); g.translate(x, GROUND_Y - 330); g.rotate(time * 0.8);
      for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); rect(g, 0, -6, 90, 12, '#dfe3e8'); }
      g.restore();
      break;
    }
    case 'scarecrow':
      rect(g, x - 4, GROUND_Y - 200, 8, 200, '#6e4426');
      rect(g, x - 60, GROUND_Y - 160, 120, 8, '#6e4426');
      rect(g, x - 30, GROUND_Y - 170, 60, 70, '#5b7f3a');
      ellipse(g, x, GROUND_Y - 190, 22, 22, '#e9c46a');
      rect(g, x - 30, GROUND_Y - 216, 60, 10, '#6e4426');
      rect(g, x - 18, GROUND_Y - 240, 36, 26, '#6e4426');
      break;
    case 'pumpkins':
      for (let i = 0; i < 3; i++) { ellipse(g, x + i * 54, GROUND_Y - 22, 30 - i * 4, 22 - i * 2, '#e07a1f'); rect(g, x + i * 54 - 3, GROUND_Y - 48 + i * 2, 6, 10, '#556b2f'); }
      break;
    case 'barnDoor':
    case 'kitchenDoor': {
      const barn = p.kind === 'barnDoor';
      rect(g, x, GROUND_Y - 300, 140, 300, barn ? P.barnRed : '#7a4b2a');
      rect(g, x + 14, GROUND_Y - 280, 112, 280, barn ? '#2b1208' : '#3b2414');
      g.strokeStyle = barn ? P.cream : '#f2c14e'; g.lineWidth = 6;
      g.strokeRect(x + 14, GROUND_Y - 280, 112, 280);
      g.fillStyle = P.cream; g.font = 'bold 20px Georgia';
      g.fillText(barn ? 'BARN' : 'KITCHEN', x + (barn ? 42 : 24), GROUND_Y - 300 - 10);
      break;
    }
    case 'lantern':
      ellipse(g, x, 170, 60, 60, 'rgba(255,200,90,0.18)');
      rect(g, x - 2, 60, 4, 90, '#222');
      rect(g, x - 14, 150, 28, 36, '#f6c177');
      break;
    case 'cow':
      ellipse(g, x, GROUND_Y - 90, 90, 50, '#f4f1de');
      ellipse(g, x - 30, GROUND_Y - 100, 26, 18, '#2b2b2b');
      ellipse(g, x + 40, GROUND_Y - 80, 20, 16, '#2b2b2b');
      ellipse(g, x + 100, GROUND_Y - 120, 32, 26, '#f4f1de');
      ellipse(g, x + 116, GROUND_Y - 110, 14, 10, '#e5989b');
      for (const lx of [-60, -30, 30, 60]) rect(g, x + lx, GROUND_Y - 50, 12, 50, '#f4f1de');
      break;
    case 'window':
      rect(g, x, 150, 200, 150, '#5e3b1e');
      rect(g, x + 10, 160, 180, 130, '#2b3a67');
      ellipse(g, x + 140, 200, 22, 22, '#fff3c4');
      rect(g, x + 96, 160, 8, 130, '#5e3b1e');
      rect(g, x + 10, 222, 180, 8, '#5e3b1e');
      break;
    case 'table':
      rect(g, x, GROUND_Y - 120, 260, 16, '#7a4b2a');
      rect(g, x - 10, GROUND_Y - 132, 280, 14, '#f4f1de');
      rect(g, x + 20, GROUND_Y - 104, 12, 104, '#6e4426');
      rect(g, x + 228, GROUND_Y - 104, 12, 104, '#6e4426');
      // An empty roasting pan, waiting.
      ellipse(g, x + 130, GROUND_Y - 140, 70, 14, '#7d848f');
      rect(g, x + 60, GROUND_Y - 150, 140, 12, '#c9ced6');
      g.fillStyle = P.ink; g.font = 'italic 16px Georgia'; g.fillText('reserved for: YOU', x + 70, GROUND_Y - 160);
      break;
    case 'gate':
      rect(g, x, GROUND_Y - 160, 14, 160, '#6e4426');
      rect(g, x + 150, GROUND_Y - 160, 14, 160, '#6e4426');
      for (let i = 0; i < 5; i++) rect(g, x + 20 + i * 26, GROUND_Y - 140, 10, 140, '#d8bf98');
      g.fillStyle = P.safe; g.font = 'bold 24px Georgia'; g.fillText('FREEDOM', x + 22, GROUND_Y - 176);
      break;
  }
}
