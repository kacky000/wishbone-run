// Sound, all synthesised with Web Audio (no files): gobbles, flaps, corn blips, the farmer's shout, the oven's roar,
// and a plucked banjo-ish tune that speeds up in the kitchen. Starts on the first key or click.

let ctx = null;
let master = null;
let musicTimer = 0;
let step = 0;
export let muted = false;

export function unlockAudio() {
  if (ctx) return;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.35;
}

function tone(freq, dur, type = 'square', vol = 0.3, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur);
}

function noise(dur, vol = 0.3) {
  if (!ctx) return;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.value = vol;
  s.buffer = buf; s.connect(g); g.connect(master); s.start();
}

function gobble() {
  for (let i = 0; i < 4; i++) setTimeout(() => tone(320 - i * 30, 0.07, 'sawtooth', 0.2, -80), i * 70);
}

/** Play the sounds for this step's world events. */
export function playEvents(events) {
  if (!ctx || muted) return;
  for (const e of events) {
    switch (e.type) {
      case 'jump': tone(420, 0.12, 'square', 0.15, 300); break;
      case 'flap': tone(600, 0.1, 'triangle', 0.18, 400); noise(0.08, 0.1); break;
      case 'dash': noise(0.18, 0.2); tone(200, 0.2, 'sawtooth', 0.1, 500); break;
      case 'corn': tone(880, 0.07, 'square', 0.12); tone(1320, 0.09, 'square', 0.1); break;
      case 'hide': tone(180, 0.2, 'triangle', 0.2, -60); break;
      case 'hurt': gobble(); noise(0.2, 0.25); break;
      case 'spotted': tone(700, 0.15, 'square', 0.2, 200); break;
      case 'lunge': noise(0.25, 0.2); break;
      case 'fooled': tone(523, 0.12, 'triangle', 0.2); setTimeout(() => tone(784, 0.2, 'triangle', 0.2), 120); break;
      case 'slip': tone(300, 0.4, 'sine', 0.25, -220); break;
      case 'throw': tone(500, 0.12, 'triangle', 0.12, -200); break;
      case 'caught': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sawtooth', 0.2), i * 220)); break;
      case 'escaped': [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'square', 0.18), i * 150)); gobble(); break;
      case 'stage': tone(523, 0.15, 'triangle', 0.2); setTimeout(() => tone(659, 0.2, 'triangle', 0.2), 140); break;
    }
  }
}

const TUNE = [392, 0, 440, 494, 587, 0, 494, 440, 392, 330, 392, 0, 294, 330, 392, 440];

/** The plucked tune, ticked from the frame loop; `stage` makes it quicker. */
export function tickMusic(dt, playing, stage) {
  if (!ctx || muted || !playing) return;
  musicTimer -= dt;
  if (musicTimer > 0) return;
  musicTimer = 0.2 - stage * 0.025;
  const f = TUNE[step % TUNE.length];
  if (f) tone(f * (stage === 2 ? 1.06 : 1), 0.16, 'triangle', 0.07);
  if (step % 4 === 0) tone(98 * (1 + (step % 8 === 0 ? 0 : 0.5)), 0.2, 'sine', 0.12);
  step++;
}
