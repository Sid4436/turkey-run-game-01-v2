# Wishbone Breakout

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Sid4436/turkey-run-game-01-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Sid4436/turkey-run-game-01-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

The night before Thanksgiving, one turkey makes a break for it. Run from the farmer through the
farmyard, the barn at dusk and the kitchen, 1,060 m to the back door and the autumn woods.

Entry for [make.fun](https://make.fun)'s turkey escape game bounty. Plain static files, no
build step, no network: open `game/index.html` through any static server (`node serve.ts`, then
http://localhost:8080).

## How to play

| Key | What it does |
| --- | --- |
| Space / W / Up / left click | jump hay bales, fences, crates and oven fire, or hop a low knife |
| S / Down / right click | duck a high knife (fast-fall in the air) |
| Shift | dash, burns stamina |
| E | hide in a haystack or kitchen cupboard while the farmer searches |
| M | sound on or off |

- **The farmer chases.** The gap meter shows how close he is; mud, stumbles and hiding let him
  close in. Reach 0 m and he grabs you.
- **He searches.** In the barn and kitchen he stops and sweeps his lantern. Get caught in the beam
  and he sprints after you. Hide in time and he walks right past.
- **Knives and ovens.** He throws carving knives, high or low. Ovens blast fire across the floor on
  a timer; watch the door glow, then jump.
- **Three feathers.** Every hit costs one. Pumpkin pie gives one back. Corn is points.
- Score is metres run, corn, close shaves, and a bonus for escaping with feathers left.

## Code

`game/src/`: `config.js` tuning, `world.js` the run rules, `turkey.js` and `farmer.js` the two
characters, `hazards.js` obstacles and knives, `characters.js`, `scenery.js`, `props.js`, `hud.js`,
`screens.js` the drawing, `render.js` the frame, `audio.js` Web Audio sound and music,
`input.js` keyboard and mouse, `autopilot.js` and `shots.js` the screenshot scenes
(`?shot=kitchen|title|barn|escaped&seed=1`). `tools/shots.sh` retakes the screenshots;
`tools/simulate.mjs` plays many seeded runs headless to tune difficulty.

All art is drawn in code and all sound is synthesised; nothing is borrowed. MIT licensed.
