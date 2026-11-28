// Plays the rules headless in Node with the autopilot, many seeds, to tune the difficulty:
//   node tools/simulate.mjs
import { STEP } from '../game/src/config.js';
import { autopilot } from '../game/src/autopilot.js';
import { createWorld, MODE_PLAY, startRun, stepWorld } from '../game/src/world.js';

for (const skill of [0.8, 1, 1.15]) {
  let escaped = 0;
  const distances = [];
  for (let seed = 1; seed <= 30; seed += 1) {
    const world = startRun(createWorld(seed));
    for (let t = 0; t < 400 && world.mode === MODE_PLAY; t += STEP) stepWorld(world, autopilot(world, skill), STEP);
    if (world.mode === 'escaped') escaped += 1;
    distances.push(Math.floor(world.distance));
  }
  distances.sort((a, b) => a - b);
  console.log(`skill ${skill}: escaped ${escaped}/30, median ${distances[15]} m, min ${distances[0]} m`);
}
