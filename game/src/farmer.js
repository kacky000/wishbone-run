// Farmer Hollis, who wants a turkey for dinner: he chases, lunges when close, searches the spot the turkey hid in,
// stops for thrown corn and slips in mud and gravy. A small state machine.

import { FARMER, GROUND_Y } from './config.js';
import { TURKEY_W } from './turkey.js';

export const FARMER_W = 60;
export const FARMER_H = 110;

export function makeFarmer(x = -420) {
  return { x, y: GROUND_Y - FARMER_H, vx: 0, state: 'chase', timer: 0, lungeDir: 1, searchSpot: null, bubble: null, bubbleTime: 0, walkPhase: 0, vault: 0 };
}

function say(f, text, time = 1.2) {
  f.bubble = text;
  f.bubbleTime = time;
}

/** One step of the farmer's mind and legs. */
export function stepFarmer(f, turkey, world, dt, events) {
  const stage = world.stage;
  const speed = FARMER.baseSpeed + stage * FARMER.speedPerStage;
  const tx = turkey.x + TURKEY_W / 2;
  const fx = f.x + FARMER_W / 2;
  const gap = tx - fx;
  f.timer -= dt;
  if (f.bubbleTime > 0) f.bubbleTime -= dt;
  f.vault = Math.max(0, f.vault - dt);

  // A thrown cob nearby turns his head.
  const decoy = world.decoys.find((d) => d.landed && Math.abs(d.x - fx) < 260 && !d.eaten);
  if (decoy && f.state !== 'distracted' && f.state !== 'slipped') {
    f.state = 'distracted';
    f.timer = 1.3;
    f.target = decoy;
    say(f, 'Ooh, corn!');
    events.push({ type: 'distracted', x: fx });
  }

  switch (f.state) {
    case 'chase': {
      if (turkey.hidden && Math.abs(gap) < 420) {
        f.state = 'search';
        f.searchSpot = turkey.hidden;
        f.timer = FARMER.searchTime + stage * 0.6;
        say(f, 'Where are you, bird?', 1.6);
        events.push({ type: 'search', x: fx });
        break;
      }
      const run = gap > FARMER.giveUpLead ? FARMER.catchUpSpeed : speed;
      f.vx = Math.sign(gap) * run;
      if (!turkey.hidden && Math.abs(gap) < FARMER.lungeRange && Math.abs(gap) > 50 && turkey.invuln <= 0) {
        f.state = 'windup';
        f.timer = 0.38;
        f.lungeDir = Math.sign(gap) || 1;
        say(f, '!', 0.5);
        events.push({ type: 'spotted', x: fx });
      }
      break;
    }
    case 'windup':
      f.vx = 0;
      if (f.timer <= 0) { f.state = 'lunge'; f.timer = 0.32; events.push({ type: 'lunge', x: fx }); }
      break;
    case 'lunge':
      f.vx = f.lungeDir * FARMER.lungeSpeed;
      if (f.timer <= 0) { f.state = 'recover'; f.timer = 0.45; }
      break;
    case 'recover':
      f.vx *= 0.85;
      if (f.timer <= 0) f.state = 'chase';
      break;
    case 'search': {
      const spot = f.searchSpot;
      const sx = spot.x + spot.w / 2;
      f.vx = Math.abs(sx - fx) > 20 ? Math.sign(sx - fx) * speed * 0.55 : 0;
      if (Math.abs(sx - fx) <= 20 && f.timer < 1.0 && turkey.hidden === spot && turkey.hideTime > 3.6) {
        // He hears a gobble: the spot has been held too long.
        turkey.hidden = null;
        say(f, 'GOTCHA!', 1);
        events.push({ type: 'found', x: fx });
        f.state = 'windup';
        f.timer = 0.25;
        f.lungeDir = Math.sign(gap) || 1;
        break;
      }
      if (f.timer <= 0 || turkey.hidden !== spot) {
        if (turkey.hidden === spot) {
          say(f, 'Hmph. Must be the barn cat.', 1.6);
          events.push({ type: 'fooled', x: fx });
          f.state = 'giveup';
          f.timer = 1.6;
        } else f.state = 'chase';
      }
      break;
    }
    case 'giveup':
      // He wanders back the way he came, and the turkey gets its head start.
      f.vx = -speed * 0.7;
      if (f.timer <= 0) f.state = 'chase';
      break;
    case 'distracted': {
      const d = f.target;
      if (d && !d.eaten) {
        f.vx = Math.abs(d.x - fx) > 12 ? Math.sign(d.x - fx) * speed * 0.7 : 0;
        if (Math.abs(d.x - fx) <= 12) d.eaten = true;
      } else f.vx = 0;
      if (f.timer <= 0) f.state = 'chase';
      break;
    }
    case 'slipped':
      f.vx *= 0.9;
      if (f.timer <= 0) f.state = 'chase';
      break;
  }

  // Mud and gravy put him on his back.
  if (f.state === 'chase' || f.state === 'lunge') {
    for (const h of world.course.hazards) {
      if ((h.kind === 'mud' || h.kind === 'gravy') && fx > h.x && fx < h.x + h.w && !h.slipped) {
        h.slipped = true;
        f.state = 'slipped';
        f.timer = 1.1;
        say(f, 'Whoa-oa!', 0.9);
        events.push({ type: 'slip', x: fx });
      }
    }
  }

  // Blocks slow him as he climbs over them.
  const over = world.course.blocks.some((b) => fx > b.x - 10 && fx < b.x + b.w + 10 && b.h < 200);
  if (over && f.vault <= 0) f.vault = 0.25;
  const climb = f.vault > 0 ? 0.6 : 1;
  f.x += f.vx * climb * dt;
  f.walkPhase += Math.abs(f.vx) * dt * 0.04;
}

/** Whether the farmer has his hands on the turkey. */
export function farmerReaches(f, turkey) {
  if (turkey.hidden || turkey.invuln > 0) return false;
  const fx = f.x + FARMER_W / 2;
  const tx = turkey.x + TURKEY_W / 2;
  const reach = f.state === 'lunge' ? 70 : FARMER.catchReach;
  return Math.abs(tx - fx) < reach && turkey.y + 40 > f.y + 10;
}
