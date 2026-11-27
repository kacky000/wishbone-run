// The dangers on the course and when each one bites: rakes, mud and gravy, falling hay bales, a pitchfork, ovens
// that blast their door open, carving knives that sweep along the counters, and steam from the pots.

import { GROUND_Y } from './config.js';
import { TURKEY_W, TURKEY_H } from './turkey.js';

/** A cycle's phase in [0, 1) for a hazard with a period, at world time `time`. */
export function cycle(h, time) {
  const p = (time / h.period + (h.phase ?? 0)) % 1;
  return p < 0 ? p + 1 : p;
}

/** The oven's flame: active in the last `burst` seconds of its cycle, reaching out to the right of its door. */
export function ovenFlame(h, time) {
  const t = cycle(h, time) * h.period;
  const start = h.period - h.burst;
  if (t < start - 0.6) return { warn: false, on: false, reach: 0 };
  if (t < start) return { warn: true, on: false, reach: 0 };
  const k = (t - start) / h.burst;
  return { warn: false, on: true, reach: 70 + 230 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (k > 0.85 ? (1 - k) / 0.15 : 1) };
}

/** The carving knife's blade position: it slides along its track and back. */
export function knifeAt(h, time) {
  const c = cycle(h, time);
  const s = c < 0.5 ? c * 2 : 2 - c * 2;
  const eased = s * s * (3 - 2 * s);
  return { x: h.x + eased * h.span, y: h.y, dir: c < 0.5 ? 1 : -1 };
}

/** A bale falling from the loft: its height above the floor (null when resting up top). */
export function baleAt(h, time) {
  const c = cycle(h, time);
  if (c < 0.55) return { y: GROUND_Y - 520, shadow: c > 0.3, falling: false };
  const k = Math.min(1, (c - 0.55) / 0.2);
  return { y: GROUND_Y - 520 + k * k * 450, shadow: true, falling: k < 1, landed: k >= 1 };
}

/** Steam from a pot: on for the second half of its cycle. */
export function steamOn(h, time) {
  return cycle(h, time) > 0.55;
}

function hitBox(t, x, y, w, h) {
  return t.x + 8 < x + w && t.x + TURKEY_W - 8 > x && t.y + 6 < y + h && t.y + TURKEY_H > y;
}

/**
 * What the course does to the turkey this instant: { slow, hit } where slow scales its speed and hit names the
 * hazard that struck it (or null).
 */
export function hazardContact(t, course, time) {
  let slow = 1;
  let hit = null;
  if (t.hidden) return { slow, hit };
  for (const h of course.hazards) {
    switch (h.kind) {
      case 'mud':
      case 'gravy':
        if (t.onGround && t.x + TURKEY_W / 2 > h.x && t.x + TURKEY_W / 2 < h.x + h.w) slow = 0.5;
        break;
      case 'rake':
        if (t.onGround && hitBox(t, h.x, GROUND_Y - 14, 60, 14)) hit = hit ?? h;
        break;
      case 'pitchfork':
        if (hitBox(t, h.x, GROUND_Y - 70, 26, 70)) hit = hit ?? h;
        break;
      case 'baleDrop': {
        const b = baleAt(h, time);
        if (b.falling && hitBox(t, h.x, b.y, 100, 70)) hit = hit ?? h;
        break;
      }
      case 'oven': {
        const f = ovenFlame(h, time);
        if (f.on && hitBox(t, h.x + 110, GROUND_Y - 70, f.reach, 46)) hit = hit ?? h;
        break;
      }
      case 'knife': {
        const k = knifeAt(h, time);
        if (hitBox(t, k.x - 50, k.y - 10, 100, 20)) hit = hit ?? h;
        break;
      }
      case 'steam':
        if (steamOn(h, time) && hitBox(t, h.x + 10, GROUND_Y - 230, 60, 230)) hit = hit ?? h;
        break;
    }
  }
  return { slow, hit };
}

/** The line the game says when a hazard lands a hit. */
export function hazardLine(kind) {
  return {
    rake: 'THWACK! Rake to the beak',
    pitchfork: 'Ow! Pitchfork',
    baleDrop: 'Bonk! Hay bale',
    oven: 'Singed by the oven!',
    knife: 'Nicked by the carving knife!',
    steam: 'Steamed!',
  }[kind] ?? 'Ouch!';
}
