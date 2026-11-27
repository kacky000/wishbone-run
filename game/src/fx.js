// Feedback you can see: flying feathers when hit, dust on landing, corn sparkles, floating score text and camera
// shake. Fed by the world's events, owned by the renderer.

export function makeFx() {
  return { parts: [], texts: [] };
}

function burst(fx, x, y, n, make) {
  for (let i = 0; i < n; i++) fx.parts.push(make(i));
}

/** Turn this step's world events into particles and floating text. */
export function spawnFromEvents(fx, events) {
  for (const e of events) {
    const y = e.y ?? 560;
    switch (e.type) {
      case 'hurt':
      case 'caught':
        burst(fx, e.x, y, 18, (i) => ({ x: e.x + 26, y: y + 20, vx: Math.cos(i) * 260, vy: -200 - (i % 5) * 60, life: 1.4, kind: 'feather', c: ['#b5462a', '#e0913a', '#f2c14e'][i % 3], r: i }));
        break;
      case 'land':
        burst(fx, e.x, y, 6, (i) => ({ x: e.x + 26, y: y + 58, vx: (i - 3) * 40, vy: -40, life: 0.4, kind: 'dust', c: 'rgba(180,140,100,0.7)', r: 0 }));
        break;
      case 'corn':
        burst(fx, e.x, y, 8, (i) => ({ x: e.x, y: e.y, vx: Math.cos(i * 0.8) * 120, vy: Math.sin(i * 0.8) * 120, life: 0.5, kind: 'spark', c: '#fff3a0', r: 0 }));
        fx.texts.push({ x: e.x, y: e.y - 20, text: e.gold ? '+250' : '+25', life: 0.8, c: '#ffd166' });
        break;
      case 'dash':
        burst(fx, e.x, y, 10, (i) => ({ x: e.x + 20, y: y + 20 + i * 3, vx: -200 - i * 20, vy: 0, life: 0.3, kind: 'dust', c: 'rgba(255,255,255,0.6)', r: 0 }));
        break;
      case 'fooled':
        fx.texts.push({ x: e.x, y: 420, text: 'FOOLED HIM!', life: 1.4, c: '#8ce99a' });
        break;
      case 'slip':
        fx.texts.push({ x: e.x, y: 440, text: 'SPLAT!', life: 1.0, c: '#f6c177' });
        break;
    }
  }
}

export function stepFx(fx, dt) {
  for (const p of fx.parts) { p.life -= dt; p.vy += (p.kind === 'feather' ? 300 : 0) * dt; p.vx *= p.kind === 'feather' ? 0.97 : 1; p.x += p.vx * dt; p.y += p.vy * dt; }
  for (const t of fx.texts) { t.life -= dt; t.y -= 50 * dt; }
  fx.parts = fx.parts.filter((p) => p.life > 0);
  fx.texts = fx.texts.filter((t) => t.life > 0);
}

export function drawFx(g, fx, camX) {
  for (const p of fx.parts) {
    g.globalAlpha = Math.min(1, p.life * 2);
    g.fillStyle = p.c;
    if (p.kind === 'feather') { g.save(); g.translate(p.x - camX, p.y); g.rotate(p.life * 6 + p.r); g.beginPath(); g.ellipse(0, 0, 4, 11, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    else { g.beginPath(); g.arc(p.x - camX, p.y, p.kind === 'spark' ? 3 : 6, 0, Math.PI * 2); g.fill(); }
  }
  g.globalAlpha = 1;
  g.font = 'bold 26px Georgia';
  for (const t of fx.texts) {
    g.globalAlpha = Math.min(1, t.life * 2);
    g.fillStyle = '#2b1a10'; g.fillText(t.text, t.x - camX + 2, t.y + 2);
    g.fillStyle = t.c; g.fillText(t.text, t.x - camX, t.y);
  }
  g.globalAlpha = 1;
}
