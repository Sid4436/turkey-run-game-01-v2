// Starts the game: sizes the canvas, runs the fixed-step loop, and wires input to the title,
// the run and the endings. ?shot=NAME&seed=N shows a screenshot scene instead (see shots.js).
import { STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { sfx, startMusic, stopMusic, toggleMute } from './audio.js';
import { createWorld, MODE_CAUGHT, MODE_ESCAPED, MODE_PLAY, MODE_TITLE, startRun, stepWorld } from './world.js';
import { drawFrame } from './render.js';
import { BUTTON } from './screens.js';
import { sceneFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const scene = sceneFromQuery(window.location.search);
if (scene) {
  drawFrame(ctx, scene);
  document.body.dataset.ready = 'shot';
} else {
  runGame();
}

function runGame() {
  const input = createInput(canvas);
  let best = 0;
  try {
    best = Number(window.localStorage.getItem('wishbone-best') || 0);
  } catch {
    best = 0;
  }
  let world = createWorld(Date.now() % 100000, best);
  let last = performance.now();
  let carry = 0;
  let lastStage = -1;

  const clickedButton = () =>
    input.pointer.clicked &&
    input.pointer.x > BUTTON.x && input.pointer.x < BUTTON.x + BUTTON.width &&
    input.pointer.y > BUTTON.y && input.pointer.y < BUTTON.y + BUTTON.height;

  function begin() {
    sfx.unlock();
    world = startRun(world);
    lastStage = -1;
    sfx.gobble();
    status.textContent = 'Run! The farmer is right behind you.';
  }

  function frame(now) {
    carry = Math.min(0.25, carry + (now - last) / 1000);
    last = now;
    if (input.mutePressed) status.textContent = toggleMute() ? 'Sound off' : 'Sound on';

    const ended = world.mode === MODE_CAUGHT || world.mode === MODE_ESCAPED;
    if (world.mode === MODE_TITLE && (input.confirmPressed || input.jumpPressed || clickedButton())) begin();
    else if (ended && world.endTime > 0.8 && (input.confirmPressed || clickedButton())) begin();

    while (carry >= STEP) {
      const before = world.mode;
      const sounds = stepWorld(world, input, STEP);
      sounds.forEach((name) => sfx[name] && sfx[name]());
      input.jumpPressed = false;
      input.hidePressed = false;
      if (before === MODE_PLAY && world.mode !== MODE_PLAY) {
        stopMusic();
        status.textContent = world.mode === MODE_ESCAPED ? `Escaped! Score ${world.final}` : `Caught! Score ${world.final}`;
        try {
          window.localStorage.setItem('wishbone-best', String(world.best));
        } catch {
          /* private mode: the best score lives for this visit only */
        }
      }
      carry -= STEP;
    }
    if (world.mode === MODE_PLAY && world.stageIndex !== lastStage) {
      lastStage = world.stageIndex;
      startMusic(lastStage);
    }
    drawFrame(ctx, world);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
