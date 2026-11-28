// The screenshot scenes behind ?shot=NAME&seed=N. Each plays a real run forward with the
// autopilot and stops on the first frame that shows the moment named, so the same seed always
// gives the same picture. Without ?shot the game plays normally.
import { STEP } from './config.js';
import { autopilot } from './autopilot.js';
import { createWorld, MODE_ESCAPED, MODE_PLAY, startRun, stepWorld } from './world.js';
import { KIND, ovenFlaming, screenX } from './hazards.js';
import { SEARCH_LOOKING } from './farmer.js';

const LIMIT_SECONDS = 400;

function play(world, until, skill = 1) {
  for (let t = 0; t < LIMIT_SECONDS && world.mode === MODE_PLAY; t += STEP) {
    stepWorld(world, autopilot(world, skill), STEP);
    if (until(world)) return true;
  }
  return false;
}

const onScreen = (world, kind, test = () => true) =>
  world.hazards.items.some((item) => item.kind === kind && screenX(item, world.scroll) > 420 && screenX(item, world.scroll) < 820 && test(item));

const SCENES = {
  title: (seed) => {
    const world = createWorld(seed);
    world.time = 1.3;
    return world;
  },
  kitchen: (seed) => firstRun(seed, (w) => w.stageIndex === 2 && w.distance > 760 && w.hazards.knives.length > 0 && w.farmer.gap < 16 && onScreen(w, KIND.OVEN, ovenFlaming)),
  barn: (seed) => firstRun(seed, (w) => w.stageIndex === 1 && w.farmer.search === SEARCH_LOOKING && w.farmer.beamAngle > 0.2 && w.farmer.gap < 16),
  farmyard: (seed) => firstRun(seed, (w) => w.distance > 120 && w.hazards.knives.length > 0 && onScreen(w, KIND.HAY)),
  caught: (seed) => {
    const world = firstRun(seed, (w) => w.mode !== MODE_PLAY && w.mode !== MODE_ESCAPED && w.stageIndex === 2);
    for (let t = 0; t < 1.2; t += STEP) stepWorld(world, {}, STEP);
    return world;
  },
  escaped: (seed) => {
    const world = firstRun(seed, (w) => w.mode === MODE_ESCAPED);
    for (let t = 0; t < 2.2; t += STEP) stepWorld(world, {}, STEP);
    return world;
  },
};

/** The first run from this seed onward whose autopilot reaches the moment wanted. */
function firstRun(seed, until) {
  let world = null;
  for (let s = seed; s < seed + 60; s += 1) {
    world = startRun(createWorld(s - 1));
    if (play(world, until)) return world;
  }
  return world;
}

/** The world a ?shot= query asks for, or null to play normally. */
export function sceneFromQuery(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  if (!name || !SCENES[name]) return null;
  return SCENES[name](Number(params.get('seed') || 1));
}

export { MODE_ESCAPED };
