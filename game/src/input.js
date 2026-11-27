// Keyboard and mouse: held keys for running, presses (edge-triggered once per step) for jump, dash, hide, start,
// pause and mute, and the last click in screen pixels for throwing a cob.

const held = new Set();
const pressed = new Set();
let click = null;

const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['ArrowUp', 'KeyW', 'Space'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyK'],
  hide: ['ArrowDown', 'KeyS'],
  start: ['Enter', 'Space'],
  pause: ['KeyP', 'Escape'],
  mute: ['KeyM'],
};

export function bindInput(canvas, onFirst) {
  addEventListener('keydown', (e) => {
    if (Object.values(KEYS).some((ks) => ks.includes(e.code))) e.preventDefault();
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
    onFirst();
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    click = { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
    onFirst();
  });
}

const any = (names, set) => names.some((k) => set.has(k));

/** This step's input, then the presses are spent. */
export function readInput() {
  const input = {
    left: any(KEYS.left, held),
    right: any(KEYS.right, held),
    jump: any(KEYS.jump, held),
    jumpPressed: any(KEYS.jump, pressed),
    dashPressed: any(KEYS.dash, pressed),
    hidePressed: any(KEYS.hide, pressed),
    startPressed: any(KEYS.start, pressed),
    pausePressed: any(KEYS.pause, pressed),
    mutePressed: any(KEYS.mute, pressed),
    click,
  };
  pressed.clear();
  click = null;
  return input;
}
