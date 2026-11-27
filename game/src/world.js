// The run's state and its rules: screens (title, play, caught, escaped), score, lives, distance, corn decoys,
// hazards and the farmer. No drawing and no DOM here, so a run can be stepped in Node to test it.

import { LIVES, STAGES, FINISH_X, GROUND_Y, PHYSICS } from './config.js';
import { buildCourse, stageAt } from './level.js';
import { makeTurkey, stepTurkey, TURKEY_W } from './turkey.js';
import { makeFarmer, stepFarmer, farmerReaches, FARMER_W } from './farmer.js';
import { hazardContact, hazardLine } from './hazards.js';

export function newWorld() {
  return {
    screen: 'title',
    time: 0,
    runTime: 0,
    course: buildCourse(),
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    decoys: [],
    events: [],
    lives: LIVES,
    corn: 0,
    score: 0,
    stage: 0,
    stageBanner: 2.2,
    best: 0,
    caughtBy: null,
    message: null,
    messageTime: 0,
    shake: 0,
    paused: false,
  };
}

export function startRun(w) {
  const best = w.best;
  Object.assign(w, newWorld(), { screen: 'play', best });
}

/** Distance run, in metres (the course is 40 pixels a metre). */
export function distance(w) {
  return Math.max(0, Math.floor((w.turkey.x - 260) / 40));
}

export function courseLength() {
  return Math.floor((FINISH_X - 260) / 40);
}

function flash(w, text, time = 1.6) {
  w.message = text;
  w.messageTime = time;
}

/** Throw a cob toward a world x (a mouse click): it costs 3 corn and turns the farmer's head where it lands. */
export function throwDecoy(w, targetX) {
  if (w.screen !== 'play' || w.corn < 3 || w.turkey.hidden) return false;
  w.corn -= 3;
  const t = w.turkey;
  const from = t.x + TURKEY_W / 2;
  const dx = Math.max(-520, Math.min(520, targetX - from));
  w.decoys.push({ x: from, y: t.y + 10, vx: dx / 0.7, vy: -560, landed: false, eaten: false, life: 4 });
  w.events.push({ type: 'throw', x: from });
  return true;
}

function loseLife(w, cause, events) {
  const t = w.turkey;
  w.lives--;
  w.shake = 0.4;
  if (w.lives <= 0) {
    w.screen = 'caught';
    w.caughtBy = cause;
    events.push({ type: 'caught', x: t.x });
    w.best = Math.max(w.best, w.score);
    return;
  }
  t.invuln = PHYSICS.hurtInvuln;
  t.stun = 0.35;
  t.vy = -520;
  t.vx = 260;
  events.push({ type: 'hurt', x: t.x, y: t.y, cause });
}

/** One fixed step of the run. */
export function stepWorld(w, input, dt) {
  w.time += dt;
  const events = w.events;
  if (w.messageTime > 0) w.messageTime -= dt;
  if (w.shake > 0) w.shake -= dt;
  if (w.screen !== 'play' || w.paused) return;
  w.runTime += dt;
  if (w.stageBanner > 0) w.stageBanner -= dt;

  const t = w.turkey;
  const contact = hazardContact(t, w.course, w.time);
  stepTurkey(t, input, w.course, dt, events, contact.slow);

  const stage = stageAt(t.x);
  if (stage !== w.stage) {
    w.stage = stage;
    w.stageBanner = 2.2;
    events.push({ type: 'stage', stage });
    // The farmer cuts through the side door: he is never left too far behind.
    const f = w.farmer;
    if (t.x - f.x > 700) f.x = t.x - 700;
  }

  if (contact.hit && t.invuln <= 0) {
    flash(w, hazardLine(contact.hit.kind));
    loseLife(w, contact.hit.kind, events);
    if (w.screen !== 'play') return;
  }

  // Corn.
  for (const c of w.course.corn) {
    if (c.taken) continue;
    if (Math.abs(c.x - (t.x + TURKEY_W / 2)) < 34 && Math.abs(c.y - (t.y + 30)) < 40) {
      c.taken = true;
      w.corn += c.gold ? 5 : 1;
      w.score += c.gold ? 250 : 25;
      events.push({ type: 'corn', x: c.x, y: c.y, gold: c.gold });
    }
  }

  // Decoys fly, land and are eaten.
  for (const d of w.decoys) {
    if (!d.landed) {
      d.vy += 1600 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y >= GROUND_Y - 10) { d.y = GROUND_Y - 10; d.landed = true; events.push({ type: 'decoyLand', x: d.x }); }
    } else d.life -= dt;
  }
  w.decoys = w.decoys.filter((d) => d.life > 0 && !d.eaten);

  stepFarmer(w.farmer, t, w, dt, events);
  if (farmerReaches(w.farmer, t)) {
    flash(w, w.lives > 1 ? 'Grabbed! You wriggle free...' : 'Caught!');
    w.farmer.x = t.x - 420;
    w.farmer.state = 'recover';
    w.farmer.timer = 0.8;
    loseLife(w, 'farmer', events);
    if (w.screen !== 'play') return;
  }

  // Score: distance and a bonus for running close to the farmer.
  const lead = t.x - (w.farmer.x + FARMER_W);
  w.score = Math.max(w.score, distance(w) * 10 + w.corn * 25) + (lead < 220 && !t.hidden ? Math.round(dt * 60) : 0);

  if (t.x >= FINISH_X) {
    w.screen = 'escaped';
    w.score += w.lives * 500 + Math.max(0, Math.round(1500 - w.runTime * 10));
    w.best = Math.max(w.best, w.score);
    events.push({ type: 'escaped', x: t.x });
  }
}

export function stageName(i) {
  return STAGES[i].name;
}
