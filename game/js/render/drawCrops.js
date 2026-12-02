// 5-stage botanical dispatcher, squash-and-stretch bed clusters, and 12-species crop icon renderer.

import { getCropById } from '../data/crops.js';
import { getGrowthStage5, MAX_GROWTH_STAGE } from '../sim/cropStages.js';
import { drawBeetrootPlant, drawMoonlilyPlant, drawParsnipPlant, drawSquashPlant } from './coolCrops.js';
import { PALETTE } from './palette.js';
import {
  drawBlueberryPlant,
  drawChamomilePlant,
  drawMarigoldPlant,
  drawMelonPlant,
} from './specialtyCrops.js';
import { drawPepperPlant, drawRadishPlant, drawSnapPeaPlant, drawTomatoPlant } from './warmCrops.js';

export function drawBedCrops(ctx, bed, elapsed) {
  if (!bed.unlocked || !bed.cropId) return;
  const crop = getCropById(bed.cropId);
  if (!crop) return;

  const stage = getGrowthStage5(bed);
  const soilX = bed.x + 12;
  const soilY = bed.y + 13;
  const soilW = bed.w - 24;
  const soilH = bed.h - 46;

  // Squash-and-stretch pop on planting, watering, or overnight stage-up
  const pop = bed.stagePopTimer > 0 ? Math.sin(bed.stagePopTimer * Math.PI * 3) * 0.16 : 0;
  const bounce = bed.bounceTimer > 0 ? Math.sin(bed.bounceTimer * Math.PI * 4) * 0.1 : 0;
  const scaleX = (1 - pop * 0.5 + bounce * 0.4) * 0.92;
  const scaleY = (1 + pop - bounce * 0.3) * 0.92;

  const offsets = [
    [0.27, 0.36],
    [0.73, 0.36],
    [0.27, 0.78],
    [0.73, 0.78],
  ];

  for (let i = 0; i < offsets.length; i++) {
    const [ox, oy] = offsets[i];
    const px = soilX + soilW * ox;
    const py = soilY + soilH * oy;
    const sway = Math.sin(elapsed * 2.4 + bed.id * 1.1 + i * 0.9) * (stage >= 3 ? 2.1 : 1.0);

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scaleX, scaleY);
    drawCropAtStage(ctx, crop, stage, sway, elapsed + i * 0.5);
    ctx.restore();
  }

  // Golden harvest sparkle badge when fully ripe (Stage 5)
  if (stage === MAX_GROWTH_STAGE) {
    const pulse = 0.78 + Math.sin(elapsed * 5.2 + bed.id) * 0.22;
    ctx.save();
    ctx.globalAlpha = pulse;
    drawSparkleStar(ctx, bed.x + bed.w - 20, bed.y + 21, 7.5, PALETTE.goldLight);
    drawSparkleStar(ctx, bed.x + 22, bed.y + 25, 5, '#fff9d6');
    ctx.restore();
  }
}

export function drawCropAtStage(ctx, crop, stage, sway, phase) {
  ctx.fillStyle = '#362216';
  ctx.beginPath();
  ctx.ellipse(0, 5, stage >= 4 ? 15 : stage === 3 ? 12 : 9, stage >= 4 ? 5 : 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (stage === -1) {
    drawWitheredStems(ctx);
    return;
  }
  if (stage === 1) {
    drawSeededMound(ctx, sway);
    return;
  }
  if (stage === 2) {
    drawCotyledonSprout(ctx, crop, sway);
    return;
  }
  if (stage === 3) {
    drawLeafyShoot(ctx, crop, sway);
    return;
  }

  // Stage 4 = Budding / Blossom (mature=false), Stage 5 = Prize Harvest (mature=true)
  drawSpeciesById(ctx, crop, stage >= MAX_GROWTH_STAGE, sway, phase);
}

export function drawCropIcon(ctx, cropId, cx, cy, radius = 12) {
  const crop = getCropById(cropId);
  if (!crop) return;
  ctx.save();
  ctx.translate(cx, cy + radius * 0.42);
  const scale = radius / 17;
  ctx.scale(scale, scale);
  drawSpeciesById(ctx, crop, true, 0, 0);
  ctx.restore();
}

export function drawCropMiniBadge(ctx, cropId, cx, cy) {
  const crop = getCropById(cropId);
  if (!crop) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2;

  if (crop.family === 'flower' || crop.family === 'herb') {
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.id === 'chamomile' ? '#f2b82e' : crop.id === 'moonlily' ? '#fae078' : '#ffe275';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.family === 'berry') {
    ctx.fillStyle = crop.leafColor;
    ctx.fillRect(-5, -5, 10, 4);
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.arc(-2.6, 1.5, 2.8, 0, Math.PI * 2);
    ctx.arc(2.6, 1.5, 2.8, 0, Math.PI * 2);
    ctx.arc(0, -1.6, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Crisp colored root / gourd / vine / pod silhouette + green leaf crown
    ctx.fillStyle = crop.leafColor;
    ctx.beginPath();
    ctx.ellipse(-2.5, -4.5, 3, 1.8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(2.5, -4.5, 3, 1.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.ellipse(0, 1.2, crop.family === 'gourd' ? 5.6 : 4.6, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpeciesById(ctx, crop, mature, sway, phase) {
  switch (crop.id) {
    case 'radish': drawRadishPlant(ctx, crop, mature, sway); break;
    case 'snappea': drawSnapPeaPlant(ctx, crop, mature, sway); break;
    case 'marigold': drawMarigoldPlant(ctx, crop, mature, sway, phase); break;
    case 'chamomile': drawChamomilePlant(ctx, crop, mature, sway); break;
    case 'tomato': drawTomatoPlant(ctx, crop, mature, sway); break;
    case 'pepper': drawPepperPlant(ctx, crop, mature, sway); break;
    case 'melon': drawMelonPlant(ctx, crop, mature, sway); break;
    case 'beetroot': drawBeetrootPlant(ctx, crop, mature, sway); break;
    case 'squash': drawSquashPlant(ctx, crop, mature, sway); break;
    case 'parsnip': drawParsnipPlant(ctx, crop, mature, sway, phase); break;
    case 'blueberry': drawBlueberryPlant(ctx, crop, mature, sway); break;
    case 'moonlily': drawMoonlilyPlant(ctx, crop, mature, sway, phase); break;
    default: drawRadishPlant(ctx, crop, mature, sway);
  }
}

function drawSeededMound(ctx, sway) {
  ctx.fillStyle = '#5c3f29';
  ctx.beginPath();
  ctx.ellipse(0, 3, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0cb92';
  ctx.fillRect(-5, 0, 3, 3);
  ctx.fillRect(2, 1, 3, 3);
  ctx.fillStyle = '#a4d975';
  ctx.beginPath();
  ctx.ellipse(sway * 0.3, -3.5, 4.2, 2.4, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawCotyledonSprout(ctx, crop, sway) {
  ctx.strokeStyle = '#3f6e34';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.quadraticCurveTo(sway * 0.4, -4, sway * 0.7, -10);
  ctx.stroke();

  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-6.5 + sway * 0.5, -9, 6.8, 3.8, -0.45, 0, Math.PI * 2);
  ctx.ellipse(6.5 + sway * 0.5, -9, 6.8, 3.8, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLeafyShoot(ctx, crop, sway) {
  // Stage 3: distinct mid-sized species foliage silhouette before flowers/buds appear
  if (crop.family === 'legume' || crop.family === 'vine') {
    ctx.strokeStyle = '#926f43';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -19);
    ctx.stroke();
  }
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  const blades = [
    [-9 + sway * 0.4, -7, 8, 5, -0.4],
    [9 + sway * 0.4, -7, 8, 5, 0.4],
    [-6 + sway * 0.5, -14, 7.5, 4.6, -0.25],
    [6 + sway * 0.5, -14, 7.5, 4.6, 0.25],
    [sway * 0.6, -18, 6.5, 5.2, 0],
  ];
  for (const [bx, by, rx, ry, rot] of blades) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#a9de7d';
  ctx.beginPath();
  ctx.ellipse(sway * 0.6, -15, 3.4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWitheredStems(ctx) {
  ctx.strokeStyle = '#6f5c4d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.quadraticCurveTo(-10, -8, -4, -15);
  ctx.moveTo(4, 4);
  ctx.quadraticCurveTo(10, -6, 6, -13);
  ctx.stroke();
  ctx.fillStyle = '#c4e4f7';
  ctx.fillRect(-7, -15, 5, 3);
  ctx.fillRect(4, -13, 5, 3);
}

function drawSparkleStar(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.3, y - size * 0.3);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + size * 0.3, y + size * 0.3);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size * 0.3, y + size * 0.3);
  ctx.lineTo(x - size, y);
  ctx.lineTo(x - size * 0.3, y - size * 0.3);
  ctx.closePath();
  ctx.fill();
}
