// Boot and the frame loop: a fixed 60 Hz step of the world, input from keys and mouse, sound and drawing.
// ?shot=<name> builds a screenshot scene instead and marks the page "shot-ready" once it is drawn.

import { VIEW_W, VIEW_H } from './config.js';
import { newWorld, startRun, stepWorld, throwDecoy } from './world.js';
import { bindInput, readInput } from './input.js';
import { render, cameraX, screenToWorldX } from './render.js';
import { makeFx, spawnFromEvents, stepFx } from './fx.js';
import { unlockAudio, playEvents, tickMusic, toggleMute } from './audio.js';
import { loadBest, saveBest } from './storage.js';
import { buildShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const g = canvas.getContext('2d');

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const { w, fx } = buildShot(shot);
  render(g, w, fx, cameraX(w));
  document.title = 'shot-ready';
} else {
  const w = newWorld();
  w.best = loadBest();
  const fx = makeFx();
  bindInput(canvas, unlockAudio);
  const DT = 1 / 60;
  let acc = 0;
  let last = performance.now();
  const frame = (now) => {
    acc += Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    while (acc >= DT) {
      acc -= DT;
      const input = readInput();
      if (input.mutePressed) toggleMute();
      if (w.screen !== 'play') {
        if (input.startPressed || input.click) { startRun(w); w.events.push({ type: 'stage', stage: 0 }); }
      } else {
        if (input.pausePressed) w.paused = !w.paused;
        if (input.click) throwDecoy(w, screenToWorldX(input.click.x, cameraX(w)));
      }
      const before = w.screen;
      stepWorld(w, input, DT);
      if (before === 'play' && w.screen !== 'play') saveBest(w.best);
      spawnFromEvents(fx, w.events);
      playEvents(w.events);
      w.events.length = 0;
      stepFx(fx, DT);
      tickMusic(DT, w.screen === 'play' && !w.paused, w.stage);
    }
    render(g, w, fx, cameraX(w));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
