// Draws the top-down-3/4 gardener character visibly holding the active tool + pouring water stream.

import { getCropById } from '../data/crops.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function drawGardener(ctx, state, elapsed) {
  const g = state.gardener;
  const bob = g.moving ? Math.abs(Math.sin(g.walkPhase * 8)) * 4.5 : Math.sin(elapsed * 2.6) * 1.2;
  const stride = g.moving ? Math.sin(g.walkPhase * 8) * 5.5 : 0;
  const faceRight = g.facingX >= -0.05;
  const dir = faceRight ? 1 : -1;

  ctx.save();
  ctx.translate(g.x, g.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(26, 18, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 20, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stepping boots
  ctx.fillStyle = '#5a3b26';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-7, 11 + stride * 0.4, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 11 - stride * 0.4, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sage gardener tunic & warm linen apron
  ctx.translate(0, -bob);
  ctx.fillStyle = '#587c52';
  roundRectPath(ctx, -14, -18, 28, 28, 9);
  ctx.fill();
  ctx.stroke();

  // Front cream apron with terracotta pocket
  ctx.fillStyle = PALETTE.parchment;
  roundRectPath(ctx, -9, -12, 18, 21, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(-5, -2, 10, 7);

  // Head + warm cheeks + bright eyes
  ctx.fillStyle = '#f2caa6';
  ctx.beginPath();
  ctx.arc(0, -25, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(dir * 3 - 3, -24, 1.8, 0, Math.PI * 2);
  ctx.arc(dir * 3 + 3.5, -24, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(217, 110, 96, 0.45)';
  ctx.beginPath();
  ctx.arc(dir * 3 - 6, -21, 2.2, 0, Math.PI * 2);
  ctx.arc(dir * 3 + 6.5, -21, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Wide woven straw sunhat with sage ribbon & sprout sprig
  ctx.fillStyle = '#e7c574';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -32, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#deb45b';
  ctx.beginPath();
  ctx.arc(0, -34, 12.5, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat sage ribbon
  ctx.fillStyle = PALETTE.sageDark;
  ctx.fillRect(-12, -35, 24, 4);
  ctx.fillStyle = '#9fd96f';
  ctx.beginPath();
  ctx.ellipse(10, -40, 5, 2.5, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Visibly held tool in front hand!
  drawHeldTool(ctx, state, dir, elapsed);

  ctx.restore();

  // Compact floating water-level pill right below the gardener when holding the watering can
  if (state.selectedTool === 0) {
    drawFloatingWaterGauge(ctx, state, g.x, g.y + 27);
  }
}

export function drawHeldTool(ctx, state, dir, elapsed) {
  const g = state.gardener;
  const pouring = g.actionType === 'water' && g.actionTimer > 0;
  const swing = g.actionTimer > 0 ? Math.sin(g.actionTimer * Math.PI * 3) * 0.4 : 0;

  ctx.save();
  ctx.translate(dir * 17, -6);

  if (state.selectedTool === 0) {
    // ICONIC WATERING CAN — bold, unmistakable silhouette, angled mid-pour!
    const tier = getWateringCanTier(state.wateringCan.tier);
    const tilt = pouring ? dir * 0.48 : dir * 0.14;
    ctx.rotate(tilt);

    // Curved top handle
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(-dir * 3, -6, 11, Math.PI * 0.88, Math.PI * 2.12);
    ctx.stroke();

    // Long spout + rose sprinkler head
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo(dir * 8, 2);
    ctx.lineTo(dir * 24, -8);
    ctx.stroke();

    ctx.strokeStyle = tier.bodyColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(dir * 8, 2);
    ctx.lineTo(dir * 24, -8);
    ctx.stroke();

    // Sprinkler rose tip
    ctx.fillStyle = tier.trimColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(dir * 26, -9, 5, 7.2, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Main can canister body
    ctx.fillStyle = tier.bodyColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, -12, -8, 22, 19, 5);
    ctx.fill();
    ctx.stroke();

    // Metallic rim highlight + live water window on can
    ctx.fillStyle = tier.trimColor;
    ctx.fillRect(-10, -7, 18, 4.5);
    const fillRatio = state.wateringCan.capacity > 0
      ? state.wateringCan.water / state.wateringCan.capacity
      : 0;
    ctx.fillStyle = '#213340';
    ctx.fillRect(-4, -1, 8, 10);
    ctx.fillStyle = PALETTE.waterLight;
    const waterPx = Math.round(8 * fillRatio);
    ctx.fillRect(-3, 8 - waterPx, 6, waterPx);

    // Animated glistening water stream arcing out of the rose while pouring!
    if (pouring) {
      drawPourStream(ctx, dir * 29, -7, dir, elapsed);
    }
  } else if (state.selectedTool === 1) {
    // SEED BAG — burlap packet colored for the selected crop
    const crop = getCropById(state.selectedSeedId);
    ctx.rotate(swing * dir);
    ctx.fillStyle = '#d4b483';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    roundRectPath(ctx, -8, -8, 16, 19, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop ? crop.accentColor : PALETTE.sage;
    ctx.beginPath();
    ctx.arc(0, 2, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.selectedTool === 2) {
    // HARVEST BASKET — woven wicker trug
    ctx.rotate(swing * 0.4);
    ctx.fillStyle = '#b98249';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    roundRectPath(ctx, -10, -4, 22, 13, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#754b25';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(1, -4, 9, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#68a852';
    ctx.beginPath();
    ctx.arc(-2, -4, 4, 0, Math.PI * 2);
    ctx.arc(5, -5, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.selectedTool === 3) {
    // GARDEN TROWEL — steel scoop + cedar handle
    ctx.rotate(dir * 0.4 + swing);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, -4, -2, 8, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bfc8cc';
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(6, -2);
    ctx.lineTo(0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // GLASS CLOCHE held in hand
    ctx.fillStyle = 'rgba(204, 238, 255, 0.65)';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, -10, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPourStream(ctx, startX, startY, dir, elapsed) {
  ctx.save();
  for (let lane = -1; lane <= 1; lane++) {
    ctx.strokeStyle = lane === 0 ? '#c4ecff' : PALETTE.waterLight;
    ctx.lineWidth = lane === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY + lane * 2);
    ctx.quadraticCurveTo(
      startX + dir * (18 + lane * 4),
      startY + 6 + lane * 2,
      startX + dir * (30 + lane * 6),
      startY + 28 + lane * 3,
    );
    ctx.stroke();
  }
  // Sparkling droplets along the pour arc
  for (let i = 0; i < 7; i++) {
    const t = ((elapsed * 5 + i * 0.16) % 1);
    const dx = startX + dir * (t * 34 + (i % 3 - 1) * 4);
    const dy = startY + t * t * 30 + (i % 2) * 3;
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : PALETTE.waterLight;
    ctx.beginPath();
    ctx.arc(dx, dy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloatingWaterGauge(ctx, state, cx, cy) {
  const { water, capacity } = state.wateringCan;
  const ratio = capacity > 0 ? water / capacity : 0;
  const w = 52;
  const h = 11;
  ctx.save();
  ctx.fillStyle = 'rgba(36, 26, 20, 0.88)';
  ctx.strokeStyle = PALETTE.parchment;
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, cx - w * 0.5, cy, w, h, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ratio <= 0.2 ? '#e06c4a' : PALETTE.waterLight;
  if (ratio > 0) {
    roundRectPath(ctx, cx - w * 0.5 + 2, cy + 2, (w - 4) * ratio, h - 4, 3);
    ctx.fill();
  }
  ctx.restore();
}
