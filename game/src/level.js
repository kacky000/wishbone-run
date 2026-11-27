// The course, laid out by hand: three stages from the farmyard to the kitchen, each a list of solid blocks to
// climb, hiding spots, hazards and corn. Pure data built once per run, so the world can copy it fresh.

import { GROUND_Y, STAGES, FINISH_X } from './config.js';

/** A solid block the turkey stands on and bumps into; the farmer vaults it, a little slower. */
function block(kind, x, w, h, y = GROUND_Y - h) {
  return { kind, x, y, w, h };
}

/** A place to hide (press Down): the farmer must search it. */
function hide(kind, x, w = 110) {
  return { kind, x, w };
}

/** Corn in a little arc or line. */
function cornRow(out, x, n, y = GROUND_Y - 40, arc = 0) {
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5;
    out.push({ kind: 'corn', x: x + i * 46, y: y - Math.sin(t * Math.PI) * arc, taken: false, gold: false });
  }
}

export function buildCourse() {
  const blocks = [];
  const hides = [];
  const hazards = [];
  const corn = [];
  const props = [];

  // ---------------------------------------------------------------- the farmyard: fences, mud, rakes, haystacks
  props.push({ kind: 'coop', x: 40 }, { kind: 'windmill', x: 1500 }, { kind: 'scarecrow', x: 820 }, { kind: 'pumpkins', x: 1960 });
  blocks.push(block('fence', 420, 120, 54), block('crate', 980, 90, 80), block('crate', 1070, 90, 160), block('fence', 1640, 120, 54));
  blocks.push(block('cart', 2120, 170, 96));
  hides.push(hide('haystack', 640), hide('haystack', 1300, 130), hide('barrel', 1840, 90));
  hazards.push({ kind: 'mud', x: 760, w: 150 }, { kind: 'rake', x: 1210 }, { kind: 'mud', x: 1480, w: 120 }, { kind: 'rake', x: 1760 }, { kind: 'rake', x: 2310 });
  cornRow(corn, 300, 5, GROUND_Y - 40, 40);
  cornRow(corn, 990, 4, GROUND_Y - 220, 30);
  cornRow(corn, 1560, 6, GROUND_Y - 120, 60);
  cornRow(corn, 2140, 3, GROUND_Y - 140, 0);

  // ---------------------------------------------------------------- the barn: hay bales fall from the loft
  props.push({ kind: 'barnDoor', x: STAGES[1].from - 60 }, { kind: 'lantern', x: 2900 }, { kind: 'lantern', x: 3700 }, { kind: 'cow', x: 3740 });
  blocks.push(block('bale', 2700, 100, 70), block('bale', 2800, 100, 140), block('bale', 2900, 100, 70));
  blocks.push(block('loft', 3420, 260, 26, GROUND_Y - 190), block('crate', 3400, 80, 80));
  blocks.push(block('bale', 4060, 110, 90), block('trough', 4320, 160, 50));
  hides.push(hide('haystack', 2540, 120), hide('stall', 3160, 130), hide('barrel', 3860, 90), hide('haystack', 4470, 120));
  hazards.push({ kind: 'baleDrop', x: 3020, period: 2.4, phase: 0 }, { kind: 'baleDrop', x: 3600, period: 2.0, phase: 0.8 });
  hazards.push({ kind: 'pitchfork', x: 3960 }, { kind: 'baleDrop', x: 4200, period: 1.8, phase: 0.4 }, { kind: 'mud', x: 4560, w: 90 });
  cornRow(corn, 2720, 6, GROUND_Y - 200, 50);
  cornRow(corn, 3440, 5, GROUND_Y - 240, 20);
  cornRow(corn, 4080, 4, GROUND_Y - 150, 30);
  corn.push({ kind: 'corn', x: 3560, y: GROUND_Y - 300, taken: false, gold: true });

  // ---------------------------------------------------------------- the kitchen: ovens, carving knives, steam
  props.push({ kind: 'kitchenDoor', x: STAGES[2].from - 40 }, { kind: 'window', x: 5000 }, { kind: 'window', x: 6200 }, { kind: 'table', x: 5560 });
  blocks.push(block('counter', 4820, 300, 96), block('counter', 5420, 220, 96), block('stool', 5780, 70, 70));
  blocks.push(block('counter', 6300, 320, 96), block('shelf', 6650, 160, 20, GROUND_Y - 230));
  hides.push(hide('cupboard', 5250, 110), hide('basket', 5920, 100), hide('cupboard', 6880, 110));
  hazards.push({ kind: 'oven', x: 5140, period: 3.0, phase: 0, burst: 1.1 });
  hazards.push({ kind: 'knife', x: 5480, y: GROUND_Y - 150, span: 420, period: 1.6, phase: 0 });
  hazards.push({ kind: 'steam', x: 5700, period: 1.8, phase: 0.5 });
  hazards.push({ kind: 'oven', x: 6080, period: 2.6, phase: 1.2, burst: 1.0 });
  hazards.push({ kind: 'knife', x: 6420, y: GROUND_Y - 170, span: 520, period: 1.3, phase: 0.6 });
  hazards.push({ kind: 'knife', x: 6760, y: GROUND_Y - 60, span: 360, period: 1.1, phase: 0.2 });
  hazards.push({ kind: 'gravy', x: 7000, w: 110 });
  cornRow(corn, 4840, 6, GROUND_Y - 160, 30);
  cornRow(corn, 5440, 4, GROUND_Y - 170, 10);
  cornRow(corn, 6320, 6, GROUND_Y - 170, 40);
  corn.push({ kind: 'corn', x: 6720, y: GROUND_Y - 290, taken: false, gold: true });

  props.push({ kind: 'gate', x: FINISH_X });
  return { blocks, hides, hazards, corn, props };
}

/** Which stage a world x is in (0, 1 or 2). */
export function stageAt(x) {
  for (let i = STAGES.length - 1; i >= 0; i--) if (x >= STAGES[i].from) return i;
  return 0;
}
