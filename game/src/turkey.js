// The turkey: running, jumping (a second flap in the air), a feather-dash on stamina, and hiding.

import { PHYSICS, GROUND_Y } from './config.js';

export const TURKEY_W = 52;
export const TURKEY_H = 58;

export function makeTurkey(x = 260) {
  return {
    x, y: GROUND_Y - TURKEY_H, vx: 0, vy: 0,
    facing: 1, onGround: true, coyote: 0, jumpBuffer: 0, flapsLeft: 1,
    dashTimer: 0, stamina: 100, hidden: null, hideTime: 0, invuln: 0, stun: 0,
    runPhase: 0, squash: 0,
  };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + TURKEY_W > b.x && a.y < b.y + b.h && a.y + TURKEY_H > b.y;
}

/** One step of the turkey's movement under the input, resolving the course's solid blocks. */
export function stepTurkey(t, input, course, dt, events, slowFactor) {
  if (t.invuln > 0) t.invuln -= dt;
  if (t.stun > 0) t.stun -= dt;
  t.squash = Math.max(0, t.squash - dt * 4);

  // Hiding: hold still inside a hiding spot. Moving or jumping leaves it.
  if (t.hidden) {
    t.hideTime += dt;
    t.stamina = Math.min(100, t.stamina + PHYSICS.staminaRegen * 1.5 * dt);
    if (input.left || input.right || input.jumpPressed) {
      t.hidden = null;
      events.push({ type: 'unhide', x: t.x });
    } else return;
  }

  const controlled = t.stun <= 0;
  let dir = 0;
  if (controlled) dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) t.facing = dir;

  if (controlled && input.dashPressed && t.dashTimer <= 0 && t.stamina >= PHYSICS.dashCost) {
    t.dashTimer = PHYSICS.dashTime;
    t.stamina -= PHYSICS.dashCost;
    t.vx = t.facing * PHYSICS.dashMax;
    events.push({ type: 'dash', x: t.x, y: t.y });
  }
  if (t.dashTimer > 0) t.dashTimer -= dt;
  else t.stamina = Math.min(100, t.stamina + PHYSICS.staminaRegen * dt);

  const max = (t.dashTimer > 0 ? PHYSICS.dashMax : PHYSICS.runMax) * slowFactor;
  if (dir !== 0) t.vx += dir * PHYSICS.runAccel * dt;
  else if (t.dashTimer <= 0) {
    const f = PHYSICS.friction * dt;
    t.vx = Math.abs(t.vx) <= f ? 0 : t.vx - Math.sign(t.vx) * f;
  }
  t.vx = Math.max(-max, Math.min(max, t.vx));

  // Jumps: a buffered press, coyote time off ledges, and one flap in the air.
  if (input.jumpPressed) t.jumpBuffer = PHYSICS.jumpBuffer;
  else t.jumpBuffer -= dt;
  if (t.onGround) { t.coyote = PHYSICS.coyoteTime; t.flapsLeft = 1; } else t.coyote -= dt;
  if (controlled && t.jumpBuffer > 0) {
    if (t.coyote > 0) {
      t.vy = -PHYSICS.jumpSpeed;
      t.coyote = 0;
      t.jumpBuffer = 0;
      events.push({ type: 'jump', x: t.x, y: t.y });
    } else if (t.flapsLeft > 0) {
      t.vy = -PHYSICS.doubleJumpSpeed;
      t.flapsLeft--;
      t.jumpBuffer = 0;
      events.push({ type: 'flap', x: t.x, y: t.y });
    }
  }
  if (!input.jump && t.vy < -300) t.vy += PHYSICS.gravity * dt * 0.9; // a short hop when the key is let go
  t.vy += PHYSICS.gravity * dt;

  // Move on x, then y, pushing out of blocks.
  t.x += t.vx * dt;
  if (t.x < 0) { t.x = 0; t.vx = 0; }
  for (const b of course.blocks) {
    if (!overlaps(t, b)) continue;
    if (t.vx > 0) t.x = b.x - TURKEY_W;
    else if (t.vx < 0) t.x = b.x + b.w;
    t.vx = 0;
  }
  const wasOnGround = t.onGround;
  t.onGround = false;
  t.y += t.vy * dt;
  for (const b of course.blocks) {
    if (!overlaps(t, b)) continue;
    if (t.vy > 0) { t.y = b.y - TURKEY_H; t.onGround = true; }
    else if (t.vy < 0) t.y = b.y + b.h;
    t.vy = 0;
  }
  if (t.y + TURKEY_H >= GROUND_Y) { t.y = GROUND_Y - TURKEY_H; t.vy = 0; t.onGround = true; }
  if (t.onGround && !wasOnGround) { t.squash = 1; events.push({ type: 'land', x: t.x, y: t.y }); }

  t.runPhase += Math.abs(t.vx) * dt * 0.05;

  // Hide: press Down over a hiding spot, on the ground.
  if (controlled && input.hidePressed && t.onGround) {
    const spot = course.hides.find((h) => t.x + TURKEY_W / 2 > h.x && t.x + TURKEY_W / 2 < h.x + h.w);
    if (spot) {
      t.hidden = spot;
      t.hideTime = 0;
      t.vx = 0;
      t.x = spot.x + spot.w / 2 - TURKEY_W / 2;
      events.push({ type: 'hide', x: t.x, spot: spot.kind });
    }
  }
}
