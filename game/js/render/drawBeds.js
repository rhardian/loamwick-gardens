// Renders the 8 central raised cedar beds, dynamic moisture/fertility soil tints, cloches, and rim gauges.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getNextBedCost } from '../sim/economy.js';
import { getGrowthStage, isBedHarvestable } from '../sim/growth.js';
import { drawBedCrops } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { lerpColorHex, PALETTE } from './palette.js';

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

  ctx.fillStyle = 'rgba(26, 18, 12, 0.34)';
  roundRectPath(ctx, x + 4, y + 10, w, h, 10);
  ctx.fill();

  ctx.fillStyle = PALETTE.woodLight;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();

  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, x, y + h - 34, w, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 3, y + h - 34, w - 6, 4);

  // Corner timber posts with tiny wrought-iron nail studs
  const postPositions = [
    [x + 2, y + 2], [x + w - 14, y + 2],
    [x + 2, y + h - 44], [x + w - 14, y + h - 44],
  ];
  for (const [px, py] of postPositions) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(px, py, 12, 12);
    ctx.fillStyle = '#cbbba2';
    ctx.fillRect(px + 4, py + 4, 3, 3);
  }

  // Soil interior dynamically tinted by moisture level
  const soilX = x + 12;
  const soilY = y + 12;
  const soilW = w - 24;
  const soilH = h - 48;
  ctx.fillStyle = lerpColorHex(PALETTE.soilDry, PALETTE.soilWet, bed.moisture / 100);
  roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
  ctx.fill();

  // Hand-raked furrow lines
  ctx.fillStyle = 'rgba(32, 18, 10, 0.25)';
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(soilX + 8, soilY + 14 + row * 28, soilW - 16, 4);
  }

  // Humus flecks in rich loam soil
  if (bed.fertility >= 68) {
    ctx.fillStyle = 'rgba(186, 158, 92, 0.45)';
    for (let i = 0; i < 10; i++) {
      const fx = soilX + 12 + ((bed.id * 31 + i * 29) % (soilW - 24));
      const fy = soilY + 10 + ((bed.id * 17 + i * 23) % (soilH - 20));
      ctx.fillRect(fx, fy, 4, 3);
    }
  }

  // Subtle frost rim inside unprotected winter beds
  if (isWinter && !bed.hasCloche) {
    ctx.fillStyle = 'rgba(222, 244, 255, 0.26)';
    roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
    ctx.fill();
  }

  if (bed.compostGlow > 0) {
    ctx.fillStyle = `rgba(184, 224, 118, ${(bed.compostGlow * 0.35).toFixed(3)})`;
    roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
    ctx.fill();
  }

  // Crisp outer outline highlighting hovered or harvest-ready beds
  ctx.strokeStyle = hovered ? PALETTE.goldLight : ripe ? '#f5d26b' : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.5 : ripe ? 3 : 2.4;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.stroke();

  // Botanical crops in this bed
  drawBedCrops(ctx, bed, elapsed);

  // Shimmering glass frost cloche dome over protected beds
  if (bed.hasCloche) {
    drawGlassCloche(ctx, soilX, soilY, soilW, soilH);
  }

  // Thirsty droplet indicator
  if (bed.cropId && !bed.withered && bed.moisture < 30) {
    const bob = Math.sin(elapsed * 5) * 2.5;
    ctx.fillStyle = PALETTE.waterLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    const dx = x + w - 22;
    const dy = y + 22 + bob;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 9);
    ctx.quadraticCurveTo(dx + 8, dy + 2, dx, dy + 8);
    ctx.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 9);
    ctx.fill();
    ctx.stroke();
  }

  drawBedFrontBars(ctx, bed);
}

function drawBedFrontBars(ctx, bed) {
  const barY = bed.y + bed.h - 23;
  const barW = 58;
  const barH = 9;
  const leftX = bed.x + 11;
  const rightX = bed.x + bed.w - 11 - barW;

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
  ctx.fillText('H2O', leftX + 2, barY + 19);

  ctx.textAlign = 'right';
  ctx.fillText('SOIL', rightX + barW - 2, barY + 19);

  if (bed.cropId) {
    const stage = getGrowthStage(bed);
    const crop = getCropById(bed.cropId);
    ctx.textAlign = 'center';
    ctx.fillStyle = stage === 4 ? PALETTE.goldLight : stage === -1 ? '#f2a4a4' : '#e8d9bd';
    const tag = stage === 4 ? 'RIPE!' : stage === -1 ? 'FROST' : `S${stage}/4`;
    ctx.fillText(crop ? tag : '', bed.x + bed.w * 0.5, barY + 19);
  }
}

function drawGlassCloche(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(210, 244, 255, 0.25)';
  ctx.strokeStyle = 'rgba(244, 252, 255, 0.92)';
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, 26);
  ctx.fill();
  ctx.stroke();

  // Diagonal crystal panes & specular glass arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 15);
  ctx.quadraticCurveTo(x + w * 0.5, y + 6, x + w - 24, y + 17);
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + 7, 5.2, 0, Math.PI * 2);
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
  ctx.fillRect(x + w * 0.5 - 4, y + h * 0.5 + 8, 8, 26);
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x + 24, y + h * 0.5 - 24, w - 48, 38, 6);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('Build Bed', x + w * 0.5, y + h * 0.5 - 7);
  ctx.fillStyle = PALETTE.terracottaDark;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`${cost}g`, x + w * 0.5, y + h * 0.5 + 8);
  ctx.restore();
}
