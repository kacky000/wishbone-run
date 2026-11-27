// The title screen and the two endings (caught, escaped), each with its art and the key to run again.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE as P } from './config.js';
import { drawTurkey, drawFarmer } from './draw-actors.js';
import { distance, courseLength } from './world.js';

function shadowText(g, text, x, y, font, color, shadow = P.ink) {
  g.font = font;
  g.fillStyle = shadow; g.fillText(text, x + 4, y + 4);
  g.fillStyle = color; g.fillText(text, x, y);
}

function centred(g, text, y, font, color) {
  g.font = font;
  shadowText(g, text, VIEW_W / 2 - g.measureText(text).width / 2, y, font, color);
}

function dim(g, a) { g.fillStyle = `rgba(30,15,8,${a})`; g.fillRect(0, 0, VIEW_W, VIEW_H); }

export function drawTitle(g, w) {
  dim(g, 0.45);
  centred(g, 'WISHBONE RUN', 140, 'bold 104px Georgia', '#ffd166');
  centred(g, 'One turkey. One farmer. One very hot oven. Run before Thursday.', 188, 'italic 26px Georgia', P.cream);
  // The cast, big: the farmer and his pan close behind the turkey.
  drawFarmer(g, { x: 110, y: 560 - 110, vx: 1, state: 'windup', walkPhase: 0.6, bubble: null, bubbleTime: 0 }, 0, w.time, 2.6);
  drawTurkey(g, { x: 470, y: 560 - 58, facing: 1, squash: 0, onGround: true, runPhase: w.time * 10, invuln: 0, hidden: null, panic: true }, 0, w.time, 3.0);
  g.fillStyle = 'rgba(43,26,16,0.82)';
  g.beginPath(); g.roundRect(860, 300, 360, 220, 16); g.fill();
  g.fillStyle = '#f6c177'; g.font = 'bold 20px Georgia'; g.fillText('HOW TO ESCAPE', 884, 334);
  g.fillStyle = P.cream; g.font = '18px Georgia';
  const lines = ['← → / A D   run', '↑ / W / Space   jump, flap again', 'Shift   feather dash', '↓ / S   hide in hay, barrels, cupboards', 'Click   throw a cob to distract him', 'Farmyard → Barn → Kitchen → FREEDOM'];
  lines.forEach((l, i) => g.fillText(l, 884, 366 + i * 26));
  const blink = Math.floor(w.time * 2) % 2 === 0;
  if (blink) centred(g, 'PRESS ENTER OR CLICK TO RUN', 600, 'bold 34px Georgia', '#ffffff');
  if (w.best > 0) centred(g, `BEST ESCAPE: ${w.best}`, 650, '20px Georgia', '#f6c177');
}

export function drawCaught(g, w) {
  dim(g, 0.62);
  centred(g, 'CAUGHT!', 180, 'bold 120px Georgia', P.danger);
  const why = {
    farmer: 'Farmer Hollis tucks you under one arm. The oven is already warm.',
    oven: 'Too close to the oven. You smell faintly of rosemary.',
    knife: 'The carving knife wins this round.',
  }[w.caughtBy] ?? 'Dazed, you sit down. Hollis picks you up.';
  centred(g, why, 236, 'italic 26px Georgia', P.cream);
  // The farmer, triumphant, the turkey in the pan.
  drawFarmer(g, { x: 470, y: 474 - 110, vx: 1, state: 'windup', walkPhase: 0, bubble: null, bubbleTime: 0 }, 0, w.time, 1.6);
  drawTurkey(g, { x: 578, y: 362 - 58, facing: -1, squash: 0, onGround: true, runPhase: 0, invuln: 0, hidden: null }, 0, w.time, 1.1);
  stats(g, w, 478);
  centred(g, 'PRESS ENTER OR CLICK TO TRY AGAIN', 650, 'bold 30px Georgia', '#ffffff');
}

export function drawEscaped(g, w) {
  // A moonlit field past the gate.
  const sky = g.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#1d2d50'); sky.addColorStop(1, '#5c3a6e');
  g.fillStyle = sky; g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(1050, 140, 70, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 40; i++) { g.fillStyle = '#fff'; g.fillRect((i * 151) % VIEW_W, (i * 67) % 300, 2, 2); }
  g.fillStyle = '#2d4a2b'; g.fillRect(0, 560, VIEW_W, 160);
  centred(g, 'ESCAPED!', 180, 'bold 120px Georgia', '#8ce99a');
  centred(g, 'Pardoned by the moon. Somebody else is having tofu this year.', 236, 'italic 26px Georgia', P.cream);
  drawTurkey(g, { x: 560, y: 300, facing: 1, squash: 0, onGround: true, runPhase: w.time * 6, invuln: 0, hidden: null }, 0, w.time, 2.2);
  stats(g, w, 470);
  centred(g, 'PRESS ENTER OR CLICK TO RUN AGAIN', 650, 'bold 30px Georgia', '#ffffff');
}

function stats(g, w, y) {
  g.fillStyle = 'rgba(43,26,16,0.82)';
  g.beginPath(); g.roundRect(VIEW_W / 2 - 330, y, 660, 120, 16); g.fill();
  const cells = [['SCORE', String(w.score)], ['DISTANCE', `${distance(w)}/${courseLength()} m`], ['CORN', String(w.corn)], ['TIME', `${w.runTime.toFixed(1)} s`], ['BEST', String(w.best)]];
  const xs = [-305, -175, 5, 115, 235];
  cells.forEach(([k, v], i) => {
    const x = VIEW_W / 2 + xs[i];
    g.fillStyle = '#f6c177'; g.font = '15px Georgia'; g.fillText(k, x, y + 40);
    g.fillStyle = P.cream; g.font = 'bold 26px Georgia'; g.fillText(v, x, y + 84);
  });
}
