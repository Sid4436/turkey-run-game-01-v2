// Draws one frame of whatever the world is showing: title, the run, or an ending.
import { GROUND_Y, TURKEY, VIEW } from './config.js';
import { MODE_CAUGHT, MODE_ESCAPED, MODE_PLAY, MODE_TITLE, currentStage } from './world.js';
import { beamSpan, farmerScreenX, SEARCH_LOOKING } from './farmer.js';
import { screenX } from './hazards.js';
import { drawBeam, drawFarmer, drawKnife, drawTurkey } from './characters.js';
import { drawBackdrop } from './scenery.js';
import { drawProp } from './props.js';
import { drawHud } from './hud.js';
import { drawCaught, drawEscaped, drawTitle } from './screens.js';

function drawRun(ctx, world) {
  const stage = currentStage(world);
  const { turkey, farmer, hazards } = world;
  ctx.save();
  if (world.shake > 0) ctx.translate((Math.sin(world.time * 90) * 8) * world.shake, (Math.cos(world.time * 70) * 5) * world.shake);
  drawBackdrop(ctx, stage.id, world.scroll);
  if (stage.id !== 'farmyard') {
    ctx.fillStyle = stage.id === 'barn' ? 'rgba(20,10,30,0.25)' : 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  for (const item of hazards.items) {
    const x = screenX(item, world.scroll);
    if (x > -200 && x < VIEW.width + 50) drawProp(ctx, item, x, { hiddenIn: world.hiddenIn, time: world.time });
  }
  const beam = beamSpan(farmer);
  if (beam) drawBeam(ctx, beam, GROUND_Y, GROUND_Y - 150);
  const fx = farmerScreenX(farmer);
  const pose = farmer.search === SEARCH_LOOKING ? 'search' : farmer.windup > 0 ? 'throw' : 'run';
  if (fx > -60) drawFarmer(ctx, fx, GROUND_Y, { runPhase: farmer.runPhase, pose, kitchen: stage.id === 'kitchen' });
  else drawFarmerArrow(ctx, farmer.gap);
  for (const knife of hazards.knives) drawKnife(ctx, knife.x, GROUND_Y - knife.lift, Math.sin(knife.spin) * 0.15, 1.1);
  if (turkey.hiding === 0) {
    drawTurkey(ctx, TURKEY.screenX, GROUND_Y - turkey.y, {
      ducking: turkey.ducking,
      runPhase: turkey.runPhase,
      invuln: turkey.invuln,
      dashing: turkey.dashing,
      scared: world.spotted > 0 || farmer.gap < 5,
    });
  }
  ctx.restore();
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,77,61,${world.flash * 0.25})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (farmer.gap < 5) {
    const pulse = 0.25 + 0.2 * Math.sin(world.time * 10);
    const edge = ctx.createLinearGradient(0, 0, 160, 0);
    edge.addColorStop(0, `rgba(255,77,61,${pulse})`);
    edge.addColorStop(1, 'rgba(255,77,61,0)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, 160, VIEW.height);
  }
  drawHud(ctx, world);
}

function drawFarmerArrow(ctx, gap) {
  ctx.fillStyle = 'rgba(43,26,18,0.75)';
  ctx.beginPath();
  ctx.roundRect(10, GROUND_Y - 120, 120, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3dc';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`< farmer ${gap.toFixed(0)} m`, 20, GROUND_Y - 94);
}

export function drawFrame(ctx, world) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.mode === MODE_TITLE) drawTitle(ctx, world.time, world.best);
  else if (world.mode === MODE_PLAY) drawRun(ctx, world);
  else if (world.mode === MODE_CAUGHT) drawCaught(ctx, world);
  else if (world.mode === MODE_ESCAPED) drawEscaped(ctx, world);
}
