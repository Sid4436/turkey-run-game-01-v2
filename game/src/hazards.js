// Everything the turkey runs into: obstacles to jump, mud that slows, ovens that blast fire,
// hiding spots, corn and pie, and the carving knives the farmer throws.
import { FARMER, GROUND_Y, TURKEY } from './config.js';

export const KIND = {
  HAY: 'hay',
  FENCE: 'fence',
  MUD: 'mud',
  CRATE: 'crate',
  PAIL: 'pail',
  HAYSTACK: 'haystack',
  POTS: 'pots',
  OVEN: 'oven',
  CUPBOARD: 'cupboard',
  CORN: 'corn',
  PIE: 'pie',
};

const SHAPES = {
  [KIND.HAY]: { width: 64, height: 48, solid: true },
  [KIND.FENCE]: { width: 28, height: 64, solid: true },
  [KIND.MUD]: { width: 150, height: 10, slows: true },
  [KIND.CRATE]: { width: 56, height: 56, solid: true },
  [KIND.PAIL]: { width: 40, height: 40, solid: true },
  [KIND.HAYSTACK]: { width: 120, height: 96, hide: true },
  [KIND.POTS]: { width: 54, height: 52, solid: true },
  [KIND.OVEN]: { width: 110, height: 120, flameLength: 120, flameHeight: 56 },
  [KIND.CUPBOARD]: { width: 96, height: 128, hide: true },
  [KIND.CORN]: { width: 26, height: 30, pickup: true },
  [KIND.PIE]: { width: 34, height: 22, pickup: true },
};

const STAGE_MIX = {
  farmyard: [KIND.HAY, KIND.HAY, KIND.FENCE, KIND.MUD, KIND.FENCE],
  barn: [KIND.CRATE, KIND.PAIL, KIND.HAY, KIND.HAYSTACK, KIND.CRATE],
  kitchen: [KIND.POTS, KIND.OVEN, KIND.OVEN, KIND.CUPBOARD, KIND.POTS],
};

export function createHazards() {
  return { items: [], knives: [], nextSpawnX: 700 };
}

export function makeItem(kind, x, extra = {}) {
  return { kind, x, ...SHAPES[kind], phase: 0, taken: false, passed: false, ...extra };
}

/** Screen x of a world item, given how far the world has scrolled. */
export const screenX = (item, scroll) => TURKEY.screenX + (item.x - scroll);

/** Lays out what comes next ahead of the turkey, from the current stage's mix. */
export function spawnAhead(hazards, stage, scroll, rng, view) {
  while (hazards.nextSpawnX < scroll + view.width + 200) {
    const kind = rng.pick(STAGE_MIX[stage.id]);
    const x = hazards.nextSpawnX;
    hazards.items.push(makeItem(kind, x, kind === KIND.OVEN ? { phase: rng.range(0, 2.2) } : {}));
    const pickupX = x + rng.range(130, 220);
    if (rng.chance(0.7)) {
      const pie = stage.id !== 'farmyard' && rng.chance(0.12);
      hazards.items.push(makeItem(pie ? KIND.PIE : KIND.CORN, pickupX, { lift: rng.pick([0, 0, 90, 120]) }));
    }
    hazards.nextSpawnX = x + rng.range(stage.spawnGap[0], stage.spawnGap[1]) + (kind === KIND.OVEN ? 120 : 0);
  }
  hazards.items = hazards.items.filter((item) => item.x > scroll - 500);
}

/** An oven blasts fire across the floor for 0.8 s of every 2.2 s. */
export function ovenFlaming(item) {
  return item.phase % 2.2 > 1.4;
}

export function throwKnife(hazards, fromX, high) {
  hazards.knives.push({ x: fromX, lift: high ? 54 : 18, vx: FARMER.knifeSpeed, spin: 0, passed: false });
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/** The parts of an item that can hurt, as screen boxes. */
export function dangerBoxes(item, scroll) {
  const sx = screenX(item, scroll);
  if (item.solid) return [{ x: sx + 6, y: GROUND_Y - item.height + 6, width: item.width - 12, height: item.height - 6 }];
  if (item.kind === KIND.OVEN && ovenFlaming(item)) {
    return [{ x: sx + item.width - 10, y: GROUND_Y - item.flameHeight, width: item.flameLength, height: item.flameHeight }];
  }
  return [];
}

export const knifeBox = (knife) => ({ x: knife.x - 30, y: GROUND_Y - knife.lift - 8, width: 60, height: 14 });

/** What the turkey is standing in right now: a hiding spot it can duck into, and mud. */
export function groundUnder(hazards, scroll, box) {
  const found = { hideSpot: null, mud: false };
  for (const item of hazards.items) {
    const sx = screenX(item, scroll);
    const across = sx < box.x + box.width - 10 && sx + item.width > box.x + 10;
    if (item.hide && across) found.hideSpot = item;
    if (item.slows && across && box.y + box.height >= GROUND_Y - 2) found.mud = true;
  }
  return found;
}

/**
 * Moves knives and ovens, then tests them against the turkey's box.
 * Returns { hit, mud, hideSpot, pickups, nearMisses }.
 */
export function stepHazards(hazards, scroll, box, dt, view) {
  const result = { hit: false, mud: false, hideSpot: null, pickups: [], nearMisses: 0 };
  for (const item of hazards.items) {
    if (item.kind === KIND.OVEN) item.phase += dt;
    if (item.taken) continue;
    const sx = screenX(item, scroll);
    if (item.pickup) {
      const pick = { x: sx, y: GROUND_Y - 40 - (item.lift || 0), width: item.width, height: item.height };
      if (overlaps(pick, box)) {
        item.taken = true;
        result.pickups.push(item.kind);
      }
      continue;
    }
    if (item.slows && box.y + box.height >= GROUND_Y - 2 && sx < box.x + box.width && sx + item.width > box.x) result.mud = true;
    if (item.hide && sx < box.x + box.width - 10 && sx + item.width > box.x + 10) result.hideSpot = item;
    for (const danger of dangerBoxes(item, scroll)) if (overlaps(danger, box)) result.hit = true;
  }
  for (const knife of hazards.knives) {
    knife.x += knife.vx * dt;
    knife.spin += dt * 20;
    if (overlaps(knifeBox(knife), box)) {
      result.hit = true;
      knife.x = view.width + 999;
    } else if (!knife.passed && knife.x > box.x + box.width) {
      knife.passed = true;
      result.nearMisses += 1;
    }
  }
  hazards.knives = hazards.knives.filter((knife) => knife.x < view.width + 80);
  return result;
}
