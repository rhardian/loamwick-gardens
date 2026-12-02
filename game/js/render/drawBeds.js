// Renders the 10 central raised cedar beds (5x2), wood grain, soil bars, hybrid blooms, cloches, and 5-stage tags.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getGrowthStage5, getStageShortTag, MAX_GROWTH_STAGE } from '../sim/cropStages.js';
import { getNextBedCost } from '../sim/economy.js';
import { isBedHarvestable } from '../sim/growth.js';
import { isBedBrazierWarmed } from '../sim/microclimate.js';
import { drawBedCrops } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { drawHybridBloomInBed } from './hybridBlooms.js';
import { lerpColorHex, PALETTE } from './palette.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawRaisedBeds(ctx, state, elapsed) {
  const isWinter = getSeasonInfo(state.seasonIndex).id === 'winter';
  for (const bed of state.beds) {
    if (!bed.unlocked) {
      drawLockedBedPlot(ctx, state, bed);
      continue;
    }
    drawUnlockedBed(ctx, state, bed, elapsed, isWinter);
  }
}

function drawUnlockedBed(ctx, state, bed, elapsed, isWinter) {
  const { x, y, w, h } = bed;
  const hovered = state.hoveredBedId === bed.id;
  const ripe = isBedHarvestable(bed);
  const warmed = isBedBrazierWarmed(state, bed);

  // Crisp solid ground shadow beneath raised timber frame
  ctx.fillStyle = '#4f4332';
  roundRectPath(ctx, x + 4, y + 7, w, h, 10);
  ctx.fill();

  // Outer cedar timber box with crisp sunlit top bevel
  ctx.fillStyle = PALETTE.woodLight;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = warmed ? '#f2b866' : '#d7a170';
  ctx.fillRect(x + 12, y + 2, w - 24, 3);

  // Front 3D wooden plank face
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, x, y + h - 34, w, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 3, y + h - 34, w - 6, 4);
  ctx.fillRect(x + 12, y + h - 18, w - 24, 1.5);

  // Corner timber posts + iron nail studs
  const postPositions = [
    [x + 2, y + 2], [x + w - 13, y + 2],
    [x + 2, y + h - 43], [x + w - 13, y + h - 43],
  ];
  for (const [px, py] of postPositions) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(px, py, 11, 11);
    ctx.fillStyle = '#d4c3a7';
    ctx.fillRect(px + 4, py + 4, 3, 3);
  }

  // Soil interior tinted dynamically by moisture
  const soilX = x + 11;
  const soilY = y + 11;
  const soilW = w - 22;
  const soilH = h - 46;
  ctx.fillStyle = lerpColorHex(PALETTE.soilDry, PALETTE.soilWet, bed.moisture / 100);
  roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
  ctx.fill();

  // Clean hand-raked center furrow row
  ctx.fillStyle = lerpColorHex('#7a593b', '#382417', bed.moisture / 100);
  ctx.fillRect(soilX + 10, soilY + 56, soilW - 20, 3);

  if (isWinter && !bed.hasCloche && !warmed) {
    ctx.fillStyle = '#b9cdd6';
    ctx.fillRect(soilX + 4, soilY + 3, soilW - 8, 4);
    ctx.fillRect(soilX + 4, soilY + soilH - 7, soilW - 8, 4);
  }

  if (bed.compostGlow > 0) {
    ctx.fillStyle = `rgba(184, 224, 118, ${(bed.compostGlow * 0.35).toFixed(3)})`;
    roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
    ctx.fill();
  }

  ctx.strokeStyle = hovered ? PALETTE.goldLight : ripe ? '#f5d26b' : warmed ? '#eb8f34' : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.4 : ripe || warmed ? 2.8 : 2.3;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.stroke();

  // Crops + rare cross-bred hybrid bloom
  drawBedCrops(ctx, bed, elapsed);
  drawHybridBloomInBed(ctx, bed, elapsed);

  // Shimmering glass cloche dome
  if (bed.hasCloche) {
    drawGlassCloche(ctx, soilX, soilY, soilW, soilH);
  }

  // Small crisp status badges (rotation leaf, stage-up growth badge, frost alert, thirsty drop)
  if (bed.rotationBonus && !bed.withered) {
    ctx.fillStyle = PALETTE.sageDark;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + 19, y + 19, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8fadc';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↻', x + 19, y + 23);
  }

  if (bed.justGrewStage && !bed.withered) {
    drawCalloutTag(ctx, x + w * 0.5, y + 9, 'STAGE UP!', 'good');
  } else if (bed.withered) {
    drawCalloutTag(ctx, x + w * 0.5, y + 22, 'FROST-KILLED', 'warn');
  }

  if (bed.cropId && !bed.withered && bed.moisture < 30) {
    const bob = Math.sin(elapsed * 5) * 2.4;
    ctx.fillStyle = PALETTE.waterLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    const dx = x + w - 20;
    const dy = y + 21 + bob;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 8.5);
    ctx.quadraticCurveTo(dx + 7.5, dy + 2, dx, dy + 7.5);
    ctx.quadraticCurveTo(dx - 7.5, dy + 2, dx, dy - 8.5);
    ctx.fill();
    ctx.stroke();
  }

  drawBedFrontBars(ctx, bed);
}

function drawBedFrontBars(ctx, bed) {
  const barY = bed.y + bed.h - 23;
  const barW = 52;
  const barH = 9;
  const leftX = bed.x + 9;
  const rightX = bed.x + bed.w - 9 - barW;

  ctx.fillStyle = '#2d1c12';
  roundRectPath(ctx, leftX, barY, barW, barH, 4);
  ctx.fill();
  const moistFill = Math.max(0, Math.min(1, bed.moisture / 100));
  ctx.fillStyle = bed.moisture < 25 ? '#e06c4a' : PALETTE.waterLight;
  if (moistFill > 0) {
    roundRectPath(ctx, leftX + 1, barY + 1, (barW - 2) * moistFill, barH - 2, 3);
    ctx.fill();
  }

  ctx.fillStyle = '#2d1c12';
  roundRectPath(ctx, rightX, barY, barW, barH, 4);
  ctx.fill();
  const fertFill = Math.max(0, Math.min(1, bed.fertility / 100));
  ctx.fillStyle = bed.fertility < 40 ? '#d98c4a' : '#a8d977';
  if (fertFill > 0) {
    roundRectPath(ctx, rightX + 1, barY + 1, (barW - 2) * fertFill, barH - 2, 3);
    ctx.fill();
  }

  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e6cf';
  ctx.fillText('H2O', leftX + 1, barY + 19);

  ctx.textAlign = 'right';
  ctx.fillText('SOIL', rightX + barW - 1, barY + 19);

  if (bed.cropId) {
    const stage = getGrowthStage5(bed);
    const crop = getCropById(bed.cropId);
    ctx.textAlign = 'center';
    ctx.fillStyle = stage === MAX_GROWTH_STAGE ? PALETTE.goldLight : stage === -1 ? '#f2a4a4' : '#e8d9bd';
    ctx.fillText(crop ? getStageShortTag(stage) : '', bed.x + bed.w * 0.5, barY + 19);
  }
}

function drawGlassCloche(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = '#dff4ff';
  ctx.lineWidth = 3;
  roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, 22);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 10);
  ctx.lineTo(x + w - 20, y + 10);
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + 7, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLockedBedPlot(ctx, state, bed) {
  const { x, y, w, h } = bed;
  const hovered = state.hoveredBedId === bed.id;
  const cost = getNextBedCost(state);

  ctx.save();
  ctx.fillStyle = 'rgba(62, 46, 33, 0.28)';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : 'rgba(246, 239, 225, 0.55)';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.setLineDash([8, 6]);
  roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 10);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + w * 0.5 - 4, y + h * 0.5 + 8, 8, 24);
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x + 16, y + h * 0.5 - 24, w - 32, 38, 6);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('Build Bed', x + w * 0.5, y + h * 0.5 - 7);
  ctx.fillStyle = PALETTE.terracottaDark;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`${cost}g`, x + w * 0.5, y + h * 0.5 + 8);
  ctx.restore();
}
