// Tuning and palette for Wishbone Run. Every number the game feels through lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600; // the floor line, in world pixels

export const PHYSICS = {
  gravity: 2300,
  runAccel: 2600,
  runMax: 290,
  dashMax: 540,
  friction: 2200,
  jumpSpeed: 820,
  doubleJumpSpeed: 700,
  coyoteTime: 0.1,
  jumpBuffer: 0.12,
  dashTime: 0.32,
  dashCost: 34,
  staminaRegen: 22,
  hurtInvuln: 1.4,
};

export const FARMER = {
  baseSpeed: 225,
  speedPerStage: 28,
  catchReach: 46,
  searchTime: 2.6,
  giveUpLead: 900, // a farmer this far behind jogs to catch up
  catchUpSpeed: 470,
  lungeRange: 170,
  lungeSpeed: 640,
};

export const STAGES = [
  { key: 'farmyard', name: 'THE FARMYARD', from: 0, to: 2400 },
  { key: 'barn', name: 'THE BARN', from: 2400, to: 4600 },
  { key: 'kitchen', name: 'THE KITCHEN', from: 4600, to: 7200 },
];
export const FINISH_X = 7200; // the garden gate past the kitchen's back door

export const LIVES = 3;

export const PALETTE = {
  skyTop: '#f4a259',
  skyLow: '#fbd38d',
  dusk: '#c8553d',
  hill: '#8c5a3c',
  hillFar: '#b5784f',
  grass: '#6b7f3a',
  dirt: '#7a4b2a',
  barnRed: '#9b2c2c',
  barnDark: '#5e1a1a',
  plank: '#a0673f',
  plankDark: '#6e4426',
  hay: '#e2b54a',
  hayDark: '#b88a2b',
  tile: '#efe3c8',
  tileLine: '#cdbb94',
  wall: '#d9a066',
  wallDark: '#a86f3e',
  steel: '#c9ced6',
  steelDark: '#7d848f',
  ovenGlow: '#ff7a1a',
  turkeyBody: '#6b3e26',
  turkeyWing: '#4e2b19',
  turkeyFan1: '#b5462a',
  turkeyFan2: '#e0913a',
  turkeyFan3: '#f2c14e',
  wattle: '#d7263d',
  beak: '#f2a541',
  farmerShirt: '#3f6e8c',
  farmerOveralls: '#2f4858',
  farmerSkin: '#e8b48f',
  farmerHat: '#d9b45b',
  ink: '#2b1a10',
  cream: '#fff4dc',
  corn: '#ffd23f',
  danger: '#e63946',
  safe: '#5fb36a',
};
