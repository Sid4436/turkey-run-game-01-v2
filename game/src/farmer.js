// The farmer: runs after the turkey, stops to search with his lantern, surges when he spots it,
// and throws carving knives. The chase is a gap in metres between him and the turkey.
import { FARMER, PX_PER_M, TURKEY } from './config.js';

export const SEARCH_IDLE = 'idle';
export const SEARCH_LOOKING = 'looking';

export function createFarmer(rng) {
  return {
    gap: FARMER.startGap,
    surge: 0,
    runPhase: 0,
    knifeTimer: rng.range(3, 5),
    windup: 0, // seconds left in the throwing pose
    search: SEARCH_IDLE,
    searchTimer: rng.range(5, 7),
    beamAngle: 0,
    caughtPose: 0,
  };
}

/** Where the farmer stands on screen, pixels; off the left edge when far behind. */
export function farmerScreenX(farmer) {
  return TURKEY.screenX - 70 - farmer.gap * FARMER.pxPerGap;
}

/** The farmer's run speed this step: stopped while searching, faster while surging. */
export function farmerSpeed(farmer, stage) {
  if (farmer.search === SEARCH_LOOKING) return 0;
  return stage.farmerSpeed + (farmer.surge > 0 ? FARMER.surgeSpeed : 0);
}

/**
 * Advances the chase one step. turkeyPx is how far the turkey ran this second (px/s).
 * Returns the events it raised: 'throw', 'search', 'searchEnd'.
 */
export function stepFarmer(farmer, stage, turkeyPx, rng, dt, canSearch) {
  const events = [];
  farmer.surge = Math.max(0, farmer.surge - dt);
  farmer.gap += ((turkeyPx - farmerSpeed(farmer, stage)) / PX_PER_M) * dt;
  farmer.gap = Math.min(FARMER.maxGap, farmer.gap);
  farmer.runPhase += dt * (farmer.search === SEARCH_LOOKING ? 0 : 9 + (farmer.surge > 0 ? 5 : 0));

  if (farmer.windup > 0) farmer.windup = Math.max(0, farmer.windup - dt);
  farmer.knifeTimer -= dt;
  if (farmer.knifeTimer <= 0 && farmer.search === SEARCH_IDLE) {
    farmer.knifeTimer = rng.range(stage.knifeEvery[0], stage.knifeEvery[1]);
    if (farmer.gap < 24) {
      farmer.windup = 0.35;
      events.push('throw');
    }
  }

  farmer.searchTimer -= dt;
  if (farmer.search === SEARCH_IDLE && canSearch && farmer.searchTimer <= 0) {
    farmer.search = SEARCH_LOOKING;
    farmer.searchTimer = 2.4;
    farmer.beamAngle = -0.5;
    events.push('search');
  } else if (farmer.search === SEARCH_LOOKING) {
    farmer.beamAngle += dt * 0.55;
    if (farmer.searchTimer <= 0) {
      farmer.search = SEARCH_IDLE;
      farmer.searchTimer = rng.range(6, 9);
      events.push('searchEnd');
    }
  }
  return events;
}

/** The lantern beam's reach along the ground, as screen x from..to; null when not searching. */
export function beamSpan(farmer) {
  if (farmer.search !== SEARCH_LOOKING) return null;
  const origin = farmerScreenX(farmer) + 30;
  const centre = origin + 260 + Math.sin(farmer.beamAngle * 2.4) * 230;
  return { origin, from: centre - 85, to: centre + 85 };
}

export function surgeFarmer(farmer) {
  farmer.surge = FARMER.surgeTime;
}
