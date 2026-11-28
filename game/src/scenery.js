// The three backdrops, farmyard, barn and kitchen, each with parallax layers that scroll at
// their own pace, plus the woods beyond the kitchen door for the escape.
import { GROUND_Y, PALETTE as P, VIEW } from './config.js';

const wrap = (value, period) => ((value % period) + period) % period;

function sky(ctx, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
}

function hills(ctx, scroll, color, height, period, speed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width + 20; x += 20) {
    const t = (x + scroll * speed) / period;
    ctx.lineTo(x, GROUND_Y - height - Math.sin(t * Math.PI * 2) * height * 0.35 - Math.sin(t * 5.3) * 10);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.fill();
}

function autumnTree(ctx, x, base, size) {
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(x - size * 0.08, base - size * 0.9, size * 0.16, size * 0.9);
  [[0, -1.1, 0.55, P.pumpkin], [-0.35, -0.85, 0.42, P.rust], [0.35, -0.85, 0.42, P.gold]].forEach(([dx, dy, r, c]) => {
    ctx.beginPath();
    ctx.arc(x + dx * size, base + dy * size, r * size, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
}

function drawFarmyard(ctx, scroll) {
  sky(ctx, '#f7b267', '#fde4b8');
  ctx.beginPath();
  ctx.arc(760, 120, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#fff1c9';
  ctx.fill();
  hills(ctx, scroll, '#d98c4a', 120, 900, 0.1);
  hills(ctx, scroll, '#b5652f', 70, 600, 0.25);
  const barnX = 620 - wrap(scroll * 0.25, 1400);
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(barnX, GROUND_Y - 190, 170, 150);
  ctx.beginPath();
  ctx.moveTo(barnX - 14, GROUND_Y - 188);
  ctx.lineTo(barnX + 85, GROUND_Y - 250);
  ctx.lineTo(barnX + 184, GROUND_Y - 188);
  ctx.fillStyle = '#6e1f18';
  ctx.fill();
  ctx.strokeStyle = P.cream;
  ctx.lineWidth = 4;
  ctx.strokeRect(barnX + 55, GROUND_Y - 120, 60, 80);
  ctx.beginPath();
  ctx.moveTo(barnX + 55, GROUND_Y - 120);
  ctx.lineTo(barnX + 115, GROUND_Y - 40);
  ctx.moveTo(barnX + 115, GROUND_Y - 120);
  ctx.lineTo(barnX + 55, GROUND_Y - 40);
  ctx.stroke();
  for (let i = 0; i < 6; i += 1) autumnTree(ctx, wrap(i * 230 - scroll * 0.45, 1380) - 60, GROUND_Y - 30, 70 + (i % 3) * 14);
  ctx.fillStyle = '#8c5a2b';
  ctx.fillRect(0, GROUND_Y - 34, VIEW.width, 34);
  ground(ctx, scroll, '#a8743f', '#8c5a2b');
}

function drawBarn(ctx, scroll) {
  ctx.fillStyle = '#4a2018';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  for (let x = -wrap(scroll * 0.6, 48); x < VIEW.width; x += 48) {
    ctx.fillStyle = (Math.floor((x + scroll * 0.6) / 48) % 2 === 0) ? '#5a2a1f' : '#52261c';
    ctx.fillRect(x, 0, 46, GROUND_Y);
  }
  for (let x = -wrap(scroll * 0.6, 320); x < VIEW.width; x += 320) {
    ctx.fillStyle = '#3a1812';
    ctx.fillRect(x, 60, 26, GROUND_Y - 60);
    ctx.fillRect(x - 160, 60, 360, 22);
    ctx.fillStyle = 'rgba(255,214,110,0.16)';
    ctx.beginPath();
    ctx.moveTo(x + 150, 90);
    ctx.lineTo(x + 210, 90);
    ctx.lineTo(x + 250, GROUND_Y);
    ctx.lineTo(x + 110, GROUND_Y);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(30,12,20,0.35)';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ground(ctx, scroll, '#c9a24f', '#a07c33');
}

function drawKitchen(ctx, scroll) {
  ctx.fillStyle = '#f3e1c0';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  for (let y = 250; y < GROUND_Y; y += 34) {
    for (let x = -wrap(scroll * 0.7, 34); x < VIEW.width; x += 34) {
      ctx.fillStyle = ((x + y) / 34) % 2 === 0 ? '#e7cfa3' : '#eedbb5';
      ctx.fillRect(x, y, 33, 33);
    }
  }
  for (let x = -wrap(scroll * 0.5, 420); x < VIEW.width; x += 420) {
    ctx.fillStyle = '#7a4b2a';
    ctx.fillRect(x + 20, 104, 160, 90);
    ctx.fillStyle = '#8fd0ff';
    ctx.fillRect(x + 250, 100, 110, 110);
    ctx.strokeStyle = '#7a4b2a';
    ctx.lineWidth = 8;
    ctx.strokeRect(x + 250, 100, 110, 110);
    ctx.beginPath();
    ctx.moveTo(x + 305, 100);
    ctx.lineTo(x + 305, 210);
    ctx.stroke();
    ctx.fillStyle = P.cream;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MENU', x + 100, 132);
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Roast Turkey', x + 100, 154);
    ctx.fillText('(if caught)', x + 100, 174);
  }
  ground(ctx, scroll, '#b98a5a', '#9c7046', true);
}

function ground(ctx, scroll, top, bottom, tiles = false) {
  ctx.fillStyle = top;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = bottom;
  for (let x = -wrap(scroll, tiles ? 64 : 90); x < VIEW.width; x += tiles ? 64 : 90) {
    if (tiles) ctx.fillRect(x, GROUND_Y, 2, VIEW.height - GROUND_Y);
    else ctx.fillRect(x, GROUND_Y + 22, 40, 6);
  }
  ctx.fillStyle = P.ink;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 3);
}

/** The woods past the kitchen door, under the moon: where a free turkey ends up. */
export function drawWoods(ctx, time) {
  sky(ctx, '#1d1838', '#4b2d55');
  ctx.beginPath();
  ctx.arc(780, 110, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3dc';
  ctx.fill();
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = `rgba(255,243,220,${0.4 + 0.4 * Math.sin(time * 2 + i)})`;
    ctx.fillRect((i * 173) % VIEW.width, (i * 61) % 220, 2, 2);
  }
  hills(ctx, 0, '#2c2442', 110, 700, 0);
  for (let i = 0; i < 9; i += 1) autumnTree(ctx, 40 + i * 115, GROUND_Y - 10, 60 + (i % 3) * 18);
  ground(ctx, 0, '#3a2d2a', '#2b211f');
}

export function drawBackdrop(ctx, stageId, scroll) {
  if (stageId === 'farmyard') drawFarmyard(ctx, scroll);
  else if (stageId === 'barn') drawBarn(ctx, scroll);
  else drawKitchen(ctx, scroll);
}
