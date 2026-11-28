// A simple pilot that plays the real rules: it jumps what is ahead, ducks or hops thrown knives,
// times the ovens, dashes when the farmer gets close and hides when the lantern comes out.
// The screenshot scenes use it, so each picture is a frame of an actual run.
import { TURKEY } from './config.js';
import { KIND, dangerBoxes, ovenFlaming, screenX } from './hazards.js';
import { turkeyBox } from './turkey.js';
import { SEARCH_LOOKING } from './farmer.js';

export function autopilot(world, skill = 1) {
  const { turkey, hazards, farmer } = world;
  const box = turkeyBox({ ...turkey, ducking: false });
  const front = box.x + box.width;
  const controls = { jumpPressed: false, duck: false, dash: false, hidePressed: false };
  const reach = 70 * skill + (turkey.dashing ? 25 : 0);

  for (const item of hazards.items) {
    const sx = screenX(item, world.scroll);
    if (item.solid && sx > front - 4 && sx < front + reach) controls.jumpPressed = true;
    if (item.kind === KIND.OVEN) {
      const flameFrom = sx + item.width - 10;
      const soon = (item.phase + 0.25) % 2.2 > 1.4;
      if (flameFrom > front - 10 && flameFrom < front + reach + 20 && (ovenFlaming(item) || soon)) {
        controls.jumpPressed = true;
        controls.dash = true;
      }
    }
    if (item.hide && farmer.search === SEARCH_LOOKING && sx < box.x && sx + item.width > front) controls.hidePressed = true;
    for (const danger of dangerBoxes(item, world.scroll)) if (danger.x < front && danger.x + danger.width > box.x && turkey.y < 20) controls.jumpPressed = true;
  }
  for (const knife of hazards.knives) {
    const tail = knife.x - 30;
    const tip = knife.x + 30;
    if (tail < front + 20 && tip > box.x - 170 * skill) {
      if (knife.lift > 40 && !controls.jumpPressed && turkey.y < 5) controls.duck = turkey.onGround;
      else if (knife.lift <= 40) controls.jumpPressed = true;
    }
  }
  if (farmer.gap < 9 && turkey.stamina > 0.25) controls.dash = true;
  if (controls.duck) controls.jumpPressed = false;
  return controls;
}

export const PILOT_SPEED = TURKEY.runSpeed;
