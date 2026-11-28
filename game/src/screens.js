// The title screen and the two endings: caught (dinner is served) or escaped (free bird).
import { GROUND_Y, PALETTE as P, VIEW } from './config.js';
import { drawFarmer, drawTurkey } from './characters.js';
import { drawBackdrop, drawWoods } from './scenery.js';

export const BUTTON = { x: VIEW.width / 2 - 130, y: 398, width: 260, height: 54 };

function button(ctx, label, pulse) {
  const grow = 1 + Math.sin(pulse * 4) * 0.03;
  ctx.save();
  ctx.translate(BUTTON.x + BUTTON.width / 2, BUTTON.y + BUTTON.height / 2);
  ctx.scale(grow, grow);
  ctx.fillStyle = P.pumpkin;
  ctx.beginPath();
  ctx.roundRect(-BUTTON.width / 2, -BUTTON.height / 2, BUTTON.width, BUTTON.height, 14);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = P.ink;
  ctx.stroke();
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 9);
  ctx.restore();
}

function shadowText(ctx, text, x, y, size, color) {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = size / 6;
  ctx.strokeStyle = P.ink;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawTitle(ctx, time, best) {
  drawBackdrop(ctx, 'farmyard', time * 60);
  ctx.fillStyle = 'rgba(43,26,18,0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  shadowText(ctx, 'WISHBONE', VIEW.width / 2, 108, 76, P.gold);
  shadowText(ctx, 'BREAKOUT', VIEW.width / 2, 178, 76, P.pumpkin);
  shadowText(ctx, 'The night before Thanksgiving. One turkey. One very hungry farmer.', VIEW.width / 2, 216, 18, P.cream);
  drawFarmer(ctx, 250, GROUND_Y, { runPhase: time * 9, pose: 'run' });
  drawTurkey(ctx, 690, GROUND_Y, { runPhase: time * 11, scared: true, scale: 1.25 });
  ctx.fillStyle = 'rgba(43,26,18,0.8)';
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 200, 236, 400, 148, 12);
  ctx.fill();
  ctx.fillStyle = P.cream;
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'left';
  [
    ['Space / W / click', 'jump hay, fences and oven fire'],
    ['S / Down / right-click', 'duck thrown knives'],
    ['Shift', 'dash (uses stamina)'],
    ['E', 'hide in a haystack or cupboard'],
    ['M', 'sound on or off'],
  ].forEach(([key, what], i) => {
    ctx.fillStyle = P.gold;
    ctx.fillText(key, VIEW.width / 2 - 184, 264 + i * 26);
    ctx.fillStyle = P.cream;
    ctx.fillText(what, VIEW.width / 2 - 8, 264 + i * 26);
  });
  button(ctx, 'RUN FOR IT!', time);
  ctx.textAlign = 'center';
  ctx.font = '15px sans-serif';
  ctx.fillStyle = P.cream;
  ctx.fillText(`Farmyard, barn, kitchen, door: 1,060 m to freedom.   Best: ${best}`, VIEW.width / 2, 478);
}

export function drawCaught(ctx, world) {
  drawBackdrop(ctx, world.stageIndex === 0 ? 'farmyard' : world.stageIndex === 1 ? 'barn' : 'kitchen', world.scroll);
  ctx.fillStyle = 'rgba(60,10,10,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawFarmer(ctx, 400, GROUND_Y, { runPhase: 0, pose: 'grab', kitchen: world.stageIndex === 2 });
  drawTurkey(ctx, 470, GROUND_Y - 100 - Math.abs(Math.sin(world.endTime * 8)) * 6, { runPhase: world.endTime * 30, scared: true });
  shadowText(ctx, 'CAUGHT!', VIEW.width / 2, 110, 80, P.danger);
  shadowText(ctx, world.cause, VIEW.width / 2, 152, 20, P.cream);
  endStats(ctx, world, 'Dinner is served... unless you run again.');
  button(ctx, 'TRY AGAIN', world.endTime);
}

export function drawEscaped(ctx, world) {
  drawWoods(ctx, world.endTime);
  const run = Math.min(1, world.endTime / 2);
  drawTurkey(ctx, 300 + run * 520, GROUND_Y, { runPhase: world.endTime * 12, scale: 1.2 });
  drawFarmer(ctx, 120, GROUND_Y, { runPhase: 0, pose: 'sulk' });
  shadowText(ctx, 'ESCAPED!', VIEW.width / 2, 110, 80, P.gold);
  shadowText(ctx, 'Out the kitchen door and into the autumn woods. Free bird!', VIEW.width / 2, 152, 20, P.cream);
  endStats(ctx, world, 'The farmer orders a pizza instead.');
  button(ctx, 'RUN AGAIN', world.endTime);
}

function endStats(ctx, world, line) {
  ctx.fillStyle = 'rgba(43,26,18,0.82)';
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 210, 178, 420, 200, 12);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(`Score ${world.final}`, VIEW.width / 2, 226);
  ctx.font = '18px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m run   ·   ${world.corn} corn   ·   ${world.turkey.feathers} feathers left`, VIEW.width / 2, 262);
  ctx.fillText(`Best ${world.best}`, VIEW.width / 2, 292);
  ctx.fillStyle = P.gold;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(line, VIEW.width / 2, 330);
  ctx.fillStyle = P.cream;
  ctx.font = '14px sans-serif';
  ctx.fillText('Space, Enter or click to restart', VIEW.width / 2, 362);
}
