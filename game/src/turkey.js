// The turkey: running, jumping, ducking, dashing and hiding, and what a hit does to it.
import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    y: 0, // height above the ground, pixels
    vy: 0,
    ducking: false,
    dashing: false,
    hiding: 0, // seconds left in a hiding spot
    stamina: TURKEY.stamina,
    feathers: TURKEY.feathers,
    stumble: 0,
    invuln: 0,
    onGround: true,
    runPhase: 0,
  };
}

/** The turkey's box in canvas pixels: x is fixed on screen, the world scrolls past it. */
export function turkeyBox(turkey) {
  const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
  const width = turkey.ducking ? TURKEY.width + 14 : TURKEY.width;
  const top = GROUND_Y - turkey.y - height;
  return { x: TURKEY.screenX - width / 2, y: top, width, height };
}

/** How fast the turkey covers ground this step, pixels per second. */
export function turkeySpeed(turkey, inMud) {
  if (turkey.hiding > 0) return 0;
  if (turkey.stumble > 0) return TURKEY.stumbleSpeed;
  const base = turkey.dashing ? TURKEY.dashSpeed : TURKEY.runSpeed;
  return inMud ? Math.min(base, TURKEY.mudSpeed) : base;
}

/** One step of the turkey's own moves from the controls; returns the sounds it made. */
export function stepTurkey(turkey, controls, dt) {
  const sounds = [];
  turkey.stumble = Math.max(0, turkey.stumble - dt);
  turkey.invuln = Math.max(0, turkey.invuln - dt);

  if (turkey.hiding > 0) {
    turkey.hiding = Math.max(0, turkey.hiding - dt);
    turkey.stamina = Math.min(1, turkey.stamina + TURKEY.staminaRegen * 2 * dt);
    return sounds;
  }

  if (controls.jumpPressed && turkey.onGround && turkey.stumble === 0) {
    turkey.vy = TURKEY.jumpVelocity;
    turkey.onGround = false;
    sounds.push('jump');
  }
  const wantsDuck = controls.duck;
  if (wantsDuck && !turkey.ducking && turkey.onGround) sounds.push('duck');
  turkey.ducking = wantsDuck && turkey.onGround;

  const canDash = controls.dash && turkey.stamina > 0.05 && turkey.stumble === 0;
  if (canDash && !turkey.dashing) sounds.push('dash');
  turkey.dashing = canDash;
  turkey.stamina = turkey.dashing
    ? Math.max(0, turkey.stamina - TURKEY.dashDrain * dt)
    : Math.min(1, turkey.stamina + TURKEY.staminaRegen * dt);

  if (!turkey.onGround) {
    const gravity = wantsDuck ? TURKEY.fastFall : TURKEY.gravity;
    turkey.vy -= gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y <= 0) {
      turkey.y = 0;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }
  turkey.runPhase += dt * (turkey.dashing ? 16 : 11);
  return sounds;
}

/** A hazard connects: lose a feather, stumble, and blink for a moment. */
export function hurtTurkey(turkey) {
  if (turkey.invuln > 0 || turkey.hiding > 0) return false;
  turkey.feathers -= 1;
  turkey.stumble = TURKEY.stumbleTime;
  turkey.invuln = TURKEY.invulnTime;
  turkey.dashing = false;
  return true;
}
