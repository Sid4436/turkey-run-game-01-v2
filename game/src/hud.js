// The heads-up display during a run: score, distance to the door, feathers (lives), dash
// stamina, how close the farmer is, and the banners and pop-up texts.
import { ESCAPE_M, PALETTE as P, STAGES, VIEW } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43,26,18,0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

function feather(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = filled ? P.pumpkin : 'rgba(255,243,220,0.2)';
  ctx.fill();
  ctx.strokeStyle = filled ? P.gold : 'rgba(255,243,220,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, world) {
  const { turkey, farmer } = world;
  panel(ctx, 12, 12, 300, 66);
  ctx.textAlign = 'left';
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`SCORE ${String(world.liveScore ?? 0).padStart(5, '0')}`, 26, 44);
  ctx.font = '15px sans-serif';
  ctx.fillText(`Corn ${world.corn}`, 26, 66);
  for (let i = 0; i < 4; i += 1) if (i < turkey.feathers || i < 3) feather(ctx, 130 + i * 22, 58, i < turkey.feathers);
  ctx.fillText('stamina', 220, 52);
  ctx.fillStyle = 'rgba(255,243,220,0.2)';
  ctx.fillRect(220, 58, 80, 9);
  ctx.fillStyle = turkey.stamina > 0.3 ? P.gold : P.danger;
  ctx.fillRect(220, 58, 80 * turkey.stamina, 9);

  // distance track: farmyard, barn, kitchen, door
  const trackX = 340;
  const trackW = 420;
  panel(ctx, trackX - 14, 12, trackW + 28, 66);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m`, trackX, 34);
  ctx.textAlign = 'right';
  ctx.fillText(`Door: ${Math.max(0, Math.ceil(ESCAPE_M - world.distance))} m`, trackX + trackW, 34);
  STAGES.forEach((stage, i) => {
    const from = trackX + (stage.from / ESCAPE_M) * trackW;
    const to = trackX + ((STAGES[i + 1]?.from ?? ESCAPE_M) / ESCAPE_M) * trackW;
    ctx.fillStyle = [P.moss, P.barnRed, P.steel][i];
    ctx.fillRect(from, 46, to - from - 2, 10);
  });
  const progress = trackX + Math.min(1, world.distance / ESCAPE_M) * trackW;
  ctx.fillStyle = P.gold;
  ctx.beginPath();
  ctx.arc(progress, 51, 8, 0, Math.PI * 2);
  ctx.fill();
  const farmerAt = trackX + Math.max(0, (world.distance - farmer.gap) / ESCAPE_M) * trackW;
  ctx.fillStyle = P.danger;
  ctx.fillRect(farmerAt - 3, 42, 6, 18);
  ctx.textAlign = 'center';
  ctx.font = '12px sans-serif';
  ctx.fillStyle = P.cream;
  ctx.fillText('farmer', farmerAt, 72);

  // farmer gap meter
  panel(ctx, VIEW.width - 182, 12, 170, 66);
  ctx.textAlign = 'left';
  ctx.fillStyle = farmer.gap < 5 ? P.danger : P.cream;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(farmer.gap < 5 ? 'HE IS RIGHT BEHIND YOU' : 'Farmer behind', VIEW.width - 170, 36);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`${farmer.gap.toFixed(1)} m`, VIEW.width - 170, 64);
  if (farmer.surge > 0) {
    ctx.fillStyle = P.danger;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SPRINTING!', VIEW.width - 86, 64);
  }

  if (world.banner.time > 0) {
    const alpha = Math.min(1, world.banner.time);
    ctx.globalAlpha = alpha;
    panel(ctx, VIEW.width / 2 - 170, 110, 340, 54);
    ctx.textAlign = 'center';
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(world.banner.text, VIEW.width / 2, 147);
    ctx.globalAlpha = 1;
  }
  if (world.hideHint) {
    panel(ctx, VIEW.width / 2 - 120, VIEW.height - 48, 240, 34);
    ctx.textAlign = 'center';
    ctx.fillStyle = P.cream;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Press E to hide', VIEW.width / 2, VIEW.height - 25);
  }
  ctx.textAlign = 'center';
  for (const t of world.texts) {
    ctx.globalAlpha = Math.min(1, t.life * 1.5);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = P.ink;
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}
