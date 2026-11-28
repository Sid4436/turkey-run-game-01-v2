// The things on the ground: hay, fences, mud, crates, pails, haystacks, pot stacks, ovens with
// their fire, cupboards, corn and pie.
import { GROUND_Y, PALETTE as P } from './config.js';
import { KIND, ovenFlaming } from './hazards.js';

function box(ctx, x, y, w, h, fill, line = 3) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = line;
  ctx.strokeStyle = P.ink;
  ctx.strokeRect(x, y, w, h);
}

function hay(ctx, x, w, h) {
  box(ctx, x, GROUND_Y - h, w, h, P.straw);
  ctx.strokeStyle = '#b8892f';
  ctx.lineWidth = 2;
  for (let i = 8; i < w; i += 9) {
    ctx.beginPath();
    ctx.moveTo(x + i, GROUND_Y - h + 4);
    ctx.lineTo(x + i - 4, GROUND_Y - 4);
    ctx.stroke();
  }
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(x + w * 0.3, GROUND_Y - h, 5, h);
  ctx.fillRect(x + w * 0.65, GROUND_Y - h, 5, h);
}

function fence(ctx, x, w, h) {
  box(ctx, x, GROUND_Y - h, w, h, '#e9dcc0');
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - h);
  ctx.lineTo(x + w / 2, GROUND_Y - h - 12);
  ctx.lineTo(x + w, GROUND_Y - h);
  ctx.fillStyle = '#e9dcc0';
  ctx.fill();
  ctx.stroke();
}

function mud(ctx, x, w) {
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, GROUND_Y + 6, w / 2, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5434';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.4, GROUND_Y + 4, w / 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function crate(ctx, x, w, h) {
  box(ctx, x, GROUND_Y - h, w, h, P.wood);
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - h);
  ctx.lineTo(x + w, GROUND_Y);
  ctx.moveTo(x + w, GROUND_Y - h);
  ctx.lineTo(x, GROUND_Y);
  ctx.stroke();
}

function pail(ctx, x, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - h);
  ctx.lineTo(x + w, GROUND_Y - h);
  ctx.lineTo(x + w - 6, GROUND_Y);
  ctx.lineTo(x + 6, GROUND_Y);
  ctx.closePath();
  ctx.fillStyle = '#9aa3aa';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = P.ink;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, GROUND_Y - h, w / 2, Math.PI, 0);
  ctx.stroke();
}

function haystack(ctx, x, w, h, occupied, time) {
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.quadraticCurveTo(x + w / 2, GROUND_Y - h * 1.7, x + w, GROUND_Y);
  ctx.closePath();
  ctx.fillStyle = '#e2b450';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = P.ink;
  ctx.stroke();
  ctx.strokeStyle = '#b8892f';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 14 + i * 14, GROUND_Y - 10);
    ctx.lineTo(x + 22 + i * 12, GROUND_Y - h * 0.6);
    ctx.stroke();
  }
  if (occupied) peekingEyes(ctx, x + w / 2, GROUND_Y - h * 0.45, time);
}

function peekingEyes(ctx, x, y, time) {
  const look = Math.sin(time * 3) * 3;
  [-9, 9].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(x + dx, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + dx + look, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = P.ink;
    ctx.fill();
  });
}

function pots(ctx, x, w, h) {
  box(ctx, x + 4, GROUND_Y - h * 0.55, w - 8, h * 0.55, '#3d3d46');
  box(ctx, x + 10, GROUND_Y - h, w - 20, h * 0.45, '#b4471f');
  ctx.fillStyle = '#cfd6dc';
  ctx.fillRect(x - 4, GROUND_Y - h * 0.55, 8, 5);
  ctx.fillRect(x + w - 4, GROUND_Y - h * 0.55, 8, 5);
}

function oven(ctx, item, x) {
  const h = item.height;
  box(ctx, x, GROUND_Y - h, item.width, h, '#3d3d46');
  box(ctx, x + 10, GROUND_Y - h + 10, item.width - 20, 18, '#2a2a30', 2);
  [0, 1, 2].forEach((i) => {
    ctx.beginPath();
    ctx.arc(x + 26 + i * 28, GROUND_Y - h + 19, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#cfd6dc';
    ctx.fill();
  });
  const flaming = ovenFlaming(item);
  const warming = !flaming && item.phase % 2.2 > 1.0;
  box(ctx, x + 12, GROUND_Y - h + 40, item.width - 24, h - 52, flaming ? '#ff7a1a' : warming ? '#a8442a' : '#1d1d22', 2);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('450°F', x + item.width / 2, GROUND_Y - h + 58);
  if (flaming) flames(ctx, x + item.width - 10, item.flameLength, item.flameHeight, item.phase);
  else if (warming) {
    ctx.fillStyle = 'rgba(255,120,40,0.5)';
    ctx.fillRect(x + item.width - 6, GROUND_Y - 10, 18, 8);
  }
}

function flames(ctx, x, length, height, phase) {
  for (let i = 0; i < 6; i += 1) {
    const flicker = Math.sin(phase * 30 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.ellipse(x + 20 + i * (length / 6), GROUND_Y - height / 2 + flicker * 0.3, length / 6 + 6, height / 2 + flicker, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? 'rgba(255,157,46,0.9)' : 'rgba(255,77,61,0.85)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(x + length / 2, GROUND_Y - height / 2, length / 2, height / 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,236,150,0.9)';
  ctx.fill();
}

function cupboard(ctx, x, w, h, occupied, time) {
  box(ctx, x, GROUND_Y - h, w, h, '#a8693c');
  box(ctx, x + 8, GROUND_Y - h + 8, w / 2 - 12, h - 16, '#bf7d4a', 2);
  box(ctx, x + w / 2 + 4, GROUND_Y - h + 8, w / 2 - 12, h - 16, '#bf7d4a', 2);
  if (occupied) {
    ctx.fillStyle = '#1d1208';
    ctx.fillRect(x + w / 2 - 6, GROUND_Y - h + 10, 12, h - 20);
    peekingEyes(ctx, x + w / 2, GROUND_Y - h * 0.55, time);
  }
}

function corn(ctx, x, y) {
  ctx.beginPath();
  ctx.ellipse(x + 13, y + 15, 8, 14, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = P.gold;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = P.ink;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 28);
  ctx.quadraticCurveTo(x - 4, y + 10, x + 4, y + 2);
  ctx.strokeStyle = P.moss;
  ctx.lineWidth = 4;
  ctx.stroke();
}

function pie(ctx, x, y) {
  ctx.beginPath();
  ctx.ellipse(x + 17, y + 14, 18, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d98c4a';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = P.ink;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 17, y + 11, 13, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = P.pumpkin;
  ctx.fill();
}

/** Draws one ground item whose left edge is at screen x. */
export function drawProp(ctx, item, x, { hiddenIn, time }) {
  const occupied = hiddenIn === item;
  switch (item.kind) {
    case KIND.HAY: return hay(ctx, x, item.width, item.height);
    case KIND.FENCE: return fence(ctx, x, item.width, item.height);
    case KIND.MUD: return mud(ctx, x, item.width);
    case KIND.CRATE: return crate(ctx, x, item.width, item.height);
    case KIND.PAIL: return pail(ctx, x, item.width, item.height);
    case KIND.HAYSTACK: return haystack(ctx, x, item.width, item.height, occupied, time);
    case KIND.POTS: return pots(ctx, x, item.width, item.height);
    case KIND.OVEN: return oven(ctx, item, x);
    case KIND.CUPBOARD: return cupboard(ctx, x, item.width, item.height, occupied, time);
    case KIND.CORN: return item.taken ? null : corn(ctx, x, GROUND_Y - 40 - (item.lift || 0));
    case KIND.PIE: return item.taken ? null : pie(ctx, x, GROUND_Y - 40 - (item.lift || 0));
    default: return null;
  }
}
