// Tuning for Wishbone Breakout: one place for every number the game runs on.

/** The logical canvas; the page scales it to fit the window. */
export const VIEW = { width: 960, height: 540 };
/** Fixed simulation step, seconds. */
export const STEP = 1 / 120;
/** Ground line, in canvas pixels from the top. */
export const GROUND_Y = 452;
/** Pixels of world scroll per metre on the distance meter. */
export const PX_PER_M = 40;

export const TURKEY = {
  screenX: 380,
  width: 58,
  height: 70,
  duckHeight: 36,
  runSpeed: 330,
  dashSpeed: 480,
  stumbleSpeed: 150,
  mudSpeed: 205,
  jumpVelocity: 760,
  gravity: 2100,
  fastFall: 2600,
  stumbleTime: 0.6,
  invulnTime: 1.3,
  feathers: 3,
  maxFeathers: 4,
  stamina: 1,
  dashDrain: 0.45,
  staminaRegen: 0.16,
  hideTime: 1.6,
};

export const FARMER = {
  startGap: 12,
  maxGap: 30,
  /** Pixels on screen per metre of gap. */
  pxPerGap: 15,
  surgeSpeed: 135,
  surgeTime: 3,
  knifeSpeed: 620,
};

/**
 * The run, farmyard to kitchen door. Each stage starts at `from` metres; the escape is at
 * ESCAPE_M. farmerSpeed is the farmer's run speed there, so the chase tightens each stage.
 */
export const STAGES = [
  { id: 'farmyard', name: 'The Farmyard', from: 0, farmerSpeed: 300, knifeEvery: [5.5, 8], spawnGap: [330, 520] },
  { id: 'barn', name: 'The Barn at Dusk', from: 340, farmerSpeed: 318, knifeEvery: [3.6, 5.4], spawnGap: [300, 470] },
  { id: 'kitchen', name: 'The Kitchen', from: 700, farmerSpeed: 334, knifeEvery: [2.8, 4.2], spawnGap: [280, 430] },
];
export const ESCAPE_M = 1060;

export const SCORE = {
  perMetre: 1,
  corn: 50,
  pie: 150,
  nearMiss: 25,
  escapeBonus: 1000,
  perFeatherLeft: 250,
};

/** The autumn palette shared by every drawing. */
export const PALETTE = {
  ink: '#2b1a12',
  cream: '#fff3dc',
  pumpkin: '#e8772e',
  rust: '#b4471f',
  gold: '#f2b632',
  leaf: '#c8582a',
  plum: '#5b2a4a',
  dusk: '#3a2346',
  moss: '#6f7d3a',
  straw: '#e9c46a',
  barnRed: '#9c2f24',
  wood: '#8a5a33',
  steel: '#cfd6dc',
  fire: '#ff9d2e',
  danger: '#ff4d3d',
};
