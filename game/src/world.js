// The run itself: one step of the chase, from the controls to the score, and how it ends.
import { ESCAPE_M, PX_PER_M, SCORE, STAGES, TURKEY, VIEW } from './config.js';
import { makeRng } from './rng.js';
import { createTurkey, hurtTurkey, stepTurkey, turkeyBox, turkeySpeed } from './turkey.js';
import { beamSpan, createFarmer, farmerScreenX, stepFarmer, surgeFarmer } from './farmer.js';
import { createHazards, groundUnder, spawnAhead, stepHazards, throwKnife } from './hazards.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_CAUGHT = 'caught';
export const MODE_ESCAPED = 'escaped';

export function createWorld(seed, best = 0) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    mode: MODE_TITLE,
    time: 0,
    scroll: 0,
    distance: 0,
    score: 0,
    corn: 0,
    best,
    stageIndex: 0,
    turkey: createTurkey(),
    farmer: createFarmer(rng),
    hazards: createHazards(),
    texts: [],
    shake: 0,
    flash: 0,
    banner: { text: STAGES[0].name, time: 2.2 },
    spotted: 0,
    spottedThisSearch: false,
    hideHint: false,
    endTime: 0,
    cause: '',
  };
}

export const currentStage = (world) => STAGES[world.stageIndex];

function stageAt(distance) {
  let index = 0;
  STAGES.forEach((stage, i) => {
    if (distance >= stage.from) index = i;
  });
  return index;
}

function popText(world, text, x, y, color) {
  world.texts.push({ text, x, y, color, life: 1.1 });
}

export function startRun(world) {
  const fresh = createWorld(world.seed + 1, world.best);
  fresh.mode = MODE_PLAY;
  return fresh;
}

/** Advances a run by dt seconds. Returns the sound names to play. */
export function stepWorld(world, controls, dt) {
  const sounds = [];
  world.time += dt;
  world.texts.forEach((t) => {
    t.life -= dt;
    t.y -= 40 * dt;
  });
  world.texts = world.texts.filter((t) => t.life > 0);
  world.shake = Math.max(0, world.shake - dt * 2.5);
  world.flash = Math.max(0, world.flash - dt * 2);
  if (world.banner.time > 0) world.banner.time -= dt;
  if (world.mode !== MODE_PLAY) {
    world.endTime += dt;
    world.farmer.caughtPose += dt;
    return sounds;
  }

  const { turkey, farmer, hazards, rng } = world;
  const stage = currentStage(world);
  const box0 = turkeyBox(turkey);
  const probe = groundUnder(hazards, world.scroll, box0);
  world.hideHint = Boolean(probe.hideSpot) && turkey.hiding === 0;
  if (controls.hidePressed && probe.hideSpot && turkey.onGround && turkey.hiding === 0) {
    turkey.hiding = TURKEY.hideTime;
    turkey.ducking = false;
    sounds.push('hide');
    popText(world, 'Hidden!', TURKEY.screenX, box0.y - 10, '#fff3dc');
  }
  sounds.push(...stepTurkey(turkey, controls, dt));
  if (turkey.hiding > 0 && probe.hideSpot) world.hiddenIn = world.hiddenIn || probe.hideSpot;
  if (turkey.hiding === 0) world.hiddenIn = null;

  const speed = turkeySpeed(turkey, probe.mud);
  world.scroll += speed * dt;
  world.distance = world.scroll / PX_PER_M;
  const nextStage = stageAt(world.distance);
  if (nextStage !== world.stageIndex) {
    world.stageIndex = nextStage;
    world.banner = { text: STAGES[nextStage].name, time: 2.4 };
    sounds.push('stage');
  }
  spawnAhead(hazards, currentStage(world), world.scroll, rng, VIEW);

  const canSearch = world.stageIndex > 0;
  for (const event of stepFarmer(farmer, stage, speed, rng, dt, canSearch)) {
    if (event === 'throw') {
      throwKnife(hazards, farmerScreenX(farmer) + 40, rng.chance(0.6));
      sounds.push('whoosh');
    }
    if (event === 'search') world.spottedThisSearch = false;
  }

  const box = turkeyBox(turkey);
  const beam = beamSpan(farmer);
  if (beam && !world.spottedThisSearch && turkey.hiding === 0) {
    const centre = box.x + box.width / 2;
    if (centre > beam.from && centre < beam.to) {
      world.spottedThisSearch = true;
      world.spotted = 1.6;
      surgeFarmer(farmer);
      sounds.push('spotted');
      popText(world, 'SPOTTED!', centre, box.y - 24, '#ff4d3d');
    }
  }
  world.spotted = Math.max(0, world.spotted - dt);

  const contact = stepHazards(hazards, world.scroll, box, dt, VIEW);
  if (contact.hit && hurtTurkey(turkey)) {
    world.shake = 1;
    world.flash = 1;
    sounds.push('hit', 'gobble');
    popText(world, '-1 feather', box.x + box.width / 2, box.y - 12, '#ff4d3d');
  }
  for (const pickup of contact.pickups) {
    if (pickup === 'corn') {
      world.corn += 1;
      world.score += SCORE.corn;
      sounds.push('corn');
      popText(world, '+50', box.x + box.width, box.y, '#f2b632');
    } else {
      world.score += SCORE.pie;
      turkey.feathers = Math.min(TURKEY.maxFeathers, turkey.feathers + 1);
      sounds.push('pie');
      popText(world, 'Pie! +1 feather', box.x + box.width, box.y, '#fff3dc');
    }
  }
  if (contact.nearMisses && turkey.invuln === 0) {
    world.score += SCORE.nearMiss * contact.nearMisses;
    popText(world, 'Close shave!', box.x + box.width / 2, box.y - 30, '#cfd6dc');
  }

  const total = Math.floor(world.distance) * SCORE.perMetre + world.score;
  if (farmer.gap <= 0 || turkey.feathers <= 0) {
    world.mode = MODE_CAUGHT;
    world.cause = turkey.feathers <= 0 ? 'Out of feathers: the farmer scooped you up.' : 'The farmer closed the gap and grabbed your tail.';
    world.final = total;
    world.best = Math.max(world.best, total);
    farmer.gap = Math.max(0, farmer.gap);
    sounds.push('caught');
  } else if (world.distance >= ESCAPE_M) {
    world.mode = MODE_ESCAPED;
    world.final = total + SCORE.escapeBonus + turkey.feathers * SCORE.perFeatherLeft;
    world.best = Math.max(world.best, world.final);
    sounds.push('escaped');
  }
  world.liveScore = total;
  return sounds;
}
