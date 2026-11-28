// Character art, drawn with canvas shapes: the turkey, the farmer and his lantern, the knives.
import { PALETTE as P } from './config.js';

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function outline(ctx, width = 3) {
  ctx.lineWidth = width;
  ctx.strokeStyle = P.ink;
  ctx.stroke();
}

/** The turkey, feet on (x, groundY - lift). Facing right, tail fanned behind. */
export function drawTurkey(ctx, x, footY, { ducking, runPhase, invuln, dashing, scared, scale = 1 }) {
  if (invuln > 0 && Math.floor(invuln * 12) % 2 === 0) return;
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, ducking ? scale * 0.62 : scale);
  const bob = Math.sin(runPhase) * 3;

  if (dashing) {
    ctx.strokeStyle = 'rgba(255,243,220,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-70 - i * 12, -40 + i * 14);
      ctx.lineTo(-40 - i * 12, -40 + i * 14);
      ctx.stroke();
    }
  }
  // tail fan
  const fan = [P.rust, P.gold, P.wood, P.pumpkin, P.rust, P.gold, P.wood];
  fan.forEach((color, i) => {
    const angle = -2.6 + i * 0.32 + Math.sin(runPhase * 0.5) * 0.03;
    ctx.save();
    ctx.translate(-14, -44 + bob);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -30, 11, 32, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    outline(ctx, 2.5);
    ctx.beginPath();
    ctx.ellipse(0, -52, 5, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = P.cream;
    ctx.fill();
    ctx.restore();
  });
  // legs
  const stride = Math.sin(runPhase) * 9;
  ctx.strokeStyle = P.pumpkin;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  [stride, -stride].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(-2, -22 + bob);
    ctx.lineTo(s, -2);
    ctx.lineTo(s + 9, 0);
    ctx.stroke();
  });
  // body
  ellipse(ctx, 0, -40 + bob, 30, 25, '#7a4a2a');
  outline(ctx);
  ellipse(ctx, 6, -36 + bob, 17, 15, '#9a6238');
  // wing
  ellipse(ctx, -6, -40 + bob, 16, 11, '#5e3820', -0.3);
  outline(ctx, 2);
  // neck and head
  ctx.beginPath();
  ctx.moveTo(14, -54 + bob);
  ctx.quadraticCurveTo(30, -64 + bob, 26, -82 + bob);
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#c8d7e6';
  ctx.stroke();
  ellipse(ctx, 28, -86 + bob, 12, 11, '#c8d7e6');
  outline(ctx, 2.5);
  // snood and wattle
  ellipse(ctx, 37, -84 + bob, 4, 9, P.danger, 0.3);
  ellipse(ctx, 32, -73 + bob, 6, 8, P.danger);
  // beak
  ctx.beginPath();
  ctx.moveTo(37, -90 + bob);
  ctx.lineTo(48, -86 + bob);
  ctx.lineTo(37, -82 + bob);
  ctx.closePath();
  ctx.fillStyle = P.gold;
  ctx.fill();
  outline(ctx, 2);
  // eye: wide when scared
  ellipse(ctx, 30, -90 + bob, scared ? 5 : 3.6, scared ? 5 : 3.6, '#fff');
  ellipse(ctx, 31, -90 + bob, 2, 2, P.ink);
  ctx.restore();
}

/** The farmer, feet at (x, footY), running right. Pose: 'run', 'throw', 'search', 'grab', 'sulk'. */
export function drawFarmer(ctx, x, footY, { runPhase, pose, kitchen }) {
  ctx.save();
  ctx.translate(x, footY);
  const stride = pose === 'search' || pose === 'sulk' ? 0 : Math.sin(runPhase) * 14;
  const bob = Math.abs(Math.sin(runPhase)) * 4;
  // boots and legs
  ctx.lineCap = 'round';
  [stride, -stride].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(0, -60 - bob);
    ctx.lineTo(s, -10);
    ctx.lineWidth = 15;
    ctx.strokeStyle = '#2f4f7a';
    ctx.stroke();
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(s - 8, -14, 24, 14);
  });
  // body: plaid shirt under overalls, apron in the kitchen
  ctx.fillStyle = '#b8352a';
  ctx.fillRect(-22, -128 - bob, 44, 70);
  ctx.strokeStyle = 'rgba(43,26,18,0.45)';
  ctx.lineWidth = 2;
  for (let i = -18; i < 22; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, -128 - bob);
    ctx.lineTo(i, -58 - bob);
    ctx.stroke();
  }
  ctx.fillStyle = kitchen ? '#f4ead8' : '#35598a';
  ctx.fillRect(-20, -100 - bob, 40, 46);
  ctx.fillRect(-16, -124 - bob, 6, 26);
  ctx.fillRect(10, -124 - bob, 6, 26);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(-22, -128 - bob, 44, 72);
  // head, beard, nose, hat
  ellipse(ctx, 2, -146 - bob, 18, 20, '#f0c19a');
  outline(ctx, 2.5);
  ctx.beginPath();
  ctx.arc(4, -140 - bob, 17, 0.1, Math.PI - 0.1);
  ctx.fillStyle = '#d9d2c5';
  ctx.fill();
  ellipse(ctx, 18, -148 - bob, 6, 5, '#e59a7a');
  ellipse(ctx, 9, -154 - bob, 2.4, 2.4, P.ink);
  ctx.fillStyle = P.straw;
  ctx.fillRect(-28, -166 - bob, 60, 7);
  ctx.beginPath();
  ctx.moveTo(-14, -166 - bob);
  ctx.lineTo(-10, -186 - bob);
  ctx.lineTo(16, -186 - bob);
  ctx.lineTo(20, -166 - bob);
  ctx.closePath();
  ctx.fill();
  outline(ctx, 2.5);
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(-12, -172 - bob, 30, 5);

  // arms by pose
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#b8352a';
  ctx.beginPath();
  if (pose === 'throw') {
    ctx.moveTo(10, -118 - bob);
    ctx.lineTo(-8, -170 - bob);
  } else if (pose === 'search') {
    ctx.moveTo(10, -118 - bob);
    ctx.lineTo(40, -138 - bob);
  } else if (pose === 'grab') {
    ctx.moveTo(10, -118 - bob);
    ctx.lineTo(46, -112 - bob);
  } else {
    ctx.moveTo(10, -118 - bob);
    ctx.lineTo(30 + stride * 0.6, -84 - bob);
  }
  ctx.stroke();
  if (pose === 'search') drawLantern(ctx, 46, -138 - bob);
  if (pose === 'throw') drawKnife(ctx, -10, -176 - bob, -0.8, 1);
  if (pose === 'run') drawFork(ctx, 30 + stride * 0.6, -84 - bob);
  ctx.restore();
}

function drawLantern(ctx, x, y) {
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(x - 9, y - 4, 18, 4);
  ellipse(ctx, x, y + 10, 9, 12, '#ffd36b');
  outline(ctx, 2.5);
}

function drawFork(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.9);
  ctx.fillStyle = P.wood;
  ctx.fillRect(-3, -70, 6, 90);
  ctx.strokeStyle = '#9aa3aa';
  ctx.lineWidth = 3;
  [-8, 0, 8].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(dx, -70);
    ctx.lineTo(dx, -92);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(-8, -70);
  ctx.lineTo(8, -70);
  ctx.stroke();
  ctx.restore();
}

/** A carving knife at (x, y), rotated, blade to the right. */
export function drawKnife(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(-30, -5, 22, 10);
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(30, -2);
  ctx.lineTo(34, 2);
  ctx.lineTo(-8, 6);
  ctx.closePath();
  ctx.fillStyle = P.steel;
  ctx.fill();
  outline(ctx, 2);
  ctx.restore();
}

/** The lantern's light cone on the ground, from the farmer's hand to the searched span. */
export function drawBeam(ctx, beam, groundY, handY) {
  const gradient = ctx.createLinearGradient(beam.origin, 0, beam.to, 0);
  gradient.addColorStop(0, 'rgba(255,214,110,0.55)');
  gradient.addColorStop(1, 'rgba(255,214,110,0.18)');
  ctx.beginPath();
  ctx.moveTo(beam.origin + 16, handY);
  ctx.lineTo(beam.to, groundY);
  ctx.lineTo(beam.from, groundY);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
}
