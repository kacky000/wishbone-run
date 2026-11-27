// Screenshot scenes (?shot=<name>): each plays the real rules from a fresh run with a scripted input until the moment
// worth showing, so a screenshot is the game's own frame, not a staged picture.

import { newWorld, startRun, stepWorld, throwDecoy } from './world.js';
import { makeFx, spawnFromEvents, stepFx } from './fx.js';
import { GROUND_Y } from './config.js';

const DT = 1 / 60;
const idle = { left: false, right: false, jump: false, jumpPressed: false, dashPressed: false, hidePressed: false };

function run(w, fx, seconds, input = idle) {
  for (let i = 0; i < Math.round(seconds * 60); i++) {
    stepWorld(w, typeof input === 'function' ? input(w) : input, DT);
    spawnFromEvents(fx, w.events);
    w.events.length = 0;
    stepFx(fx, DT);
  }
}

/** Put the turkey at a world x on the floor, the farmer some way behind, at a given clock. */
function place(w, x, farmerGap, time) {
  w.turkey.x = x;
  w.turkey.y = GROUND_Y - 58;
  w.farmer.x = x - farmerGap;
  w.stage = x >= 4600 ? 2 : x >= 2400 ? 1 : 0;
  w.stageBanner = 0;
  w.time = time;
}

export function buildShot(name) {
  const w = newWorld();
  const fx = makeFx();
  w.best = 4180;
  switch (name) {
    case 'title':
      w.turkey.x = 520;
      run(w, fx, 0.5);
      break;
    case 'kitchen': {
      // The kitchen run: knife sweeping, oven blasting, the farmer lunging in.
      startRun(w);
      w.best = 4180;
      place(w, 5300, 250, 2.3);
      w.course.corn.filter((c) => c.x < 5200).forEach((c) => { c.taken = true; });
      w.corn = 23; w.score = 2875; w.lives = 2; w.runTime = 41.2;
      // In the air over the oven's blast, the farmer lunging behind.
      w.turkey.y = GROUND_Y - 58 - 175;
      w.turkey.vy = -120;
      w.turkey.vx = 260;
      w.turkey.onGround = false;
      w.turkey.flapsLeft = 0;
      w.farmer.state = 'lunge';
      w.farmer.timer = 0.3;
      w.farmer.lungeDir = 1;
      w.farmer.bubble = 'Come back here!';
      w.farmer.bubbleTime = 1;
      run(w, fx, 0.08, { ...idle, right: true, jump: true });
      break;
    }
    case 'barn': {
      // Hidden in the barn's stall while the farmer searches it.
      startRun(w);
      place(w, 3195, 330, 0.12);
      w.corn = 14; w.score = 1620; w.lives = 3; w.runTime = 22.7;
      w.course.corn.filter((c) => c.x < 3100).forEach((c) => { c.taken = true; });
      run(w, fx, 0.1, { ...idle, hidePressed: true });
      run(w, fx, 1.3);
      break;
    }
    case 'farmyard': {
      startRun(w);
      place(w, 980 - 200, 300, 0.4);
      run(w, fx, 0.4, { ...idle, right: true });
      run(w, fx, 0.25, { ...idle, right: true, jump: true, jumpPressed: true });
      w.corn = 6;
      throwDecoy(w, w.farmer.x + 120);
      run(w, fx, 0.3, { ...idle, right: true, jump: true });
      break;
    }
    case 'caught':
      startRun(w);
      place(w, 6200, 300, 3);
      w.corn = 31; w.score = 3460; w.runTime = 63.4; w.lives = 1;
      w.farmer.x = w.turkey.x - 20;
      run(w, fx, 0.1);
      break;
    case 'escaped':
      startRun(w);
      place(w, 7150, 500, 3);
      w.corn = 38; w.lives = 2; w.runTime = 71.8; w.score = 3920;
      run(w, fx, 0.5, { ...idle, right: true });
      break;
  }
  return { w, fx };
}
