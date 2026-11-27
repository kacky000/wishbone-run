// The heads-up display: lives as tail feathers, score, corn (and what a thrown cob costs), the stamina bar, a run
// map from the coop to the gate with the farmer's marker, the stage banner and the latest message.

import { VIEW_W, VIEW_H, PALETTE as P, STAGES, FINISH_X, LIVES } from './config.js';
import { distance, courseLength, stageName } from './world.js';

function panel(g, x, y, w, h) {
  g.fillStyle = 'rgba(43,26,16,0.72)';
  g.beginPath(); g.roundRect(x, y, w, h, 12); g.fill();
}

function feather(g, x, y, on) {
  g.save(); g.translate(x, y); g.rotate(-0.4);
  g.fillStyle = on ? P.turkeyFan1 : 'rgba(255,255,255,0.18)';
  g.beginPath(); g.ellipse(0, 0, 9, 20, 0, 0, Math.PI * 2); g.fill();
  if (on) { g.fillStyle = P.turkeyFan3; g.beginPath(); g.ellipse(0, -6, 4, 10, 0, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

export function drawHud(g, w) {
  const t = w.turkey;
  // Lives and score.
  panel(g, 16, 14, 330, 70);
  for (let i = 0; i < LIVES; i++) feather(g, 44 + i * 30, 50, i < w.lives);
  g.fillStyle = P.cream; g.font = 'bold 30px Georgia';
  g.fillText(String(w.score).padStart(6, '0'), 150, 60);
  g.font = '13px Georgia'; g.fillStyle = '#f6c177';
  g.fillText('LIVES', 30, 30); g.fillText('SCORE', 150, 30);

  // Corn and stamina.
  panel(g, 360, 14, 250, 70);
  g.fillStyle = P.corn; g.beginPath(); g.ellipse(386, 48, 9, 14, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = P.cream; g.font = 'bold 26px Georgia'; g.fillText(`× ${w.corn}`, 402, 58);
  g.font = '12px Georgia'; g.fillStyle = '#f6c177'; g.fillText('CLICK: throw a cob (3)', 476, 34);
  g.fillText('DASH', 476, 56);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(516, 46, 80, 12);
  g.fillStyle = t.stamina >= 34 ? P.safe : '#e9c46a'; g.fillRect(516, 46, 80 * (t.stamina / 100), 12);

  // The run map: coop to gate, three stages, the turkey and the farmer.
  const mx = 630;
  const mw = VIEW_W - mx - 16;
  panel(g, mx - 6, 14, mw + 6, 70);
  const toMap = (x) => mx + 14 + Math.max(0, Math.min(1, x / FINISH_X)) * (mw - 36);
  STAGES.forEach((s, i) => {
    g.fillStyle = ['#6b7f3a', '#9b2c2c', '#d9a066'][i];
    g.fillRect(toMap(s.from), 52, toMap(s.to) - toMap(s.from) - 2, 10);
    g.fillStyle = '#f6c177'; g.font = '11px Georgia';
    g.fillText(s.name.replace('THE ', ''), toMap(s.from) + 4, 44);
  });
  g.fillStyle = P.safe; g.fillRect(toMap(FINISH_X) - 2, 40, 6, 28);
  const fx = toMap(w.farmer.x);
  g.fillStyle = P.farmerHat; g.fillRect(fx - 6, 62, 12, 12);
  g.fillStyle = P.danger; g.font = 'bold 11px Georgia'; g.fillText('FARMER', fx - 20, 82);
  g.fillStyle = P.turkeyFan2; g.beginPath(); g.arc(toMap(t.x), 57, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = P.cream; g.font = 'bold 13px Georgia';
  g.fillText(`${distance(w)} / ${courseLength()} m`, mx + mw - 110, 34);

  // How close is he?
  const lead = t.x - w.farmer.x;
  if (lead < 260 && !t.hidden) {
    g.fillStyle = `rgba(230,57,70,${0.35 + Math.sin(w.time * 12) * 0.15})`;
    g.fillRect(0, 0, 10, VIEW_H);
    g.fillStyle = P.danger; g.font = 'bold 22px Georgia'; g.fillText('HE’S RIGHT BEHIND YOU!', 24, 120);
  }
  if (t.hidden) {
    panel(g, VIEW_W / 2 - 170, 104, 340, 44);
    g.fillStyle = P.cream; g.font = 'bold 20px Georgia';
    g.fillText(`HIDING in the ${t.hidden.kind}...  hold still`, VIEW_W / 2 - 154, 133);
    g.fillStyle = t.hideTime > 2.6 ? P.danger : P.safe;
    g.fillRect(VIEW_W / 2 - 150, 142, Math.max(0, 300 * (1 - t.hideTime / 3.6)), 4);
  }

  if (w.stageBanner > 0) {
    const a = Math.min(1, w.stageBanner);
    g.globalAlpha = a;
    panel(g, VIEW_W / 2 - 230, 200, 460, 90);
    g.fillStyle = '#f6c177'; g.font = '16px Georgia'; g.fillText(`STAGE ${w.stage + 1} OF 3`, VIEW_W / 2 - 52, 228);
    g.fillStyle = P.cream; g.font = 'bold 40px Georgia';
    const name = stageName(w.stage);
    g.fillText(name, VIEW_W / 2 - g.measureText(name).width / 2, 272);
    g.globalAlpha = 1;
  }
  if (w.message && w.messageTime > 0) {
    g.font = 'bold 26px Georgia';
    const mw2 = g.measureText(w.message).width;
    panel(g, VIEW_W / 2 - mw2 / 2 - 18, VIEW_H - 92, mw2 + 36, 46);
    g.fillStyle = P.cream; g.fillText(w.message, VIEW_W / 2 - mw2 / 2, VIEW_H - 60);
  }
}
