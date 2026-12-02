// Procedural botanical crop rendering at all 4 growth stages + harvest icons.

import { getCropById } from '../data/crops.js';
import { getGrowthStage } from '../sim/growth.js';
import { PALETTE } from './palette.js';

export function drawBedCrops(ctx, bed, elapsed) {
  if (!bed.unlocked || !bed.cropId) return;
  const crop = getCropById(bed.cropId);
  if (!crop) return;

  const stage = getGrowthStage(bed);
  const soilX = bed.x + 14;
  const soilY = bed.y + 14;
  const soilW = bed.w - 28;
  const soilH = bed.h - 46;

  // Squash-and-stretch pop when planted, watered, or newly grown
  const pop = bed.stagePopTimer > 0 ? Math.sin(bed.stagePopTimer * Math.PI * 3) * 0.16 : 0;
  const bounce = bed.bounceTimer > 0 ? Math.sin(bed.bounceTimer * Math.PI * 4) * 0.1 : 0;
  const scaleX = 1 - pop * 0.5 + bounce * 0.4;
  const scaleY = 1 + pop - bounce * 0.3;

  // Render a lush 2x2 botanical cluster in every raised bed
  const offsets = [
    [0.28, 0.34],
    [0.72, 0.34],
    [0.28, 0.76],
    [0.72, 0.76],
  ];

  for (let i = 0; i < offsets.length; i++) {
    const [ox, oy] = offsets[i];
    const px = soilX + soilW * ox;
    const py = soilY + soilH * oy;
    const sway = Math.sin(elapsed * 2.4 + bed.id * 1.1 + i * 0.9) * (stage >= 3 ? 2.4 : 1.1);

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scaleX, scaleY);
    drawCropAtStage(ctx, crop, stage, sway, elapsed + i * 0.5);
    ctx.restore();
  }

  // Golden harvest sparkle badge when fully ripe (Stage 4)
  if (stage === 4) {
    const pulse = 0.78 + Math.sin(elapsed * 5.2 + bed.id) * 0.22;
    ctx.save();
    ctx.globalAlpha = pulse;
    drawSparkleStar(ctx, bed.x + bed.w - 22, bed.y + 22, 8, PALETTE.goldLight);
    drawSparkleStar(ctx, bed.x + 24, bed.y + 26, 5.5, '#fff9d6');
    ctx.restore();
  }
}

export function drawCropAtStage(ctx, crop, stage, sway, phase) {
  // Ground shadow under every plant
  ctx.fillStyle = 'rgba(28, 18, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 5, stage >= 3 ? 18 : 11, stage >= 3 ? 7 : 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (stage === -1) {
    drawWitheredStems(ctx);
    return;
  }

  if (stage === 1) {
    // Stage 1: fresh seeded soil mound + tiny pale cotyledon
    ctx.fillStyle = '#5c3f29';
    ctx.beginPath();
    ctx.ellipse(0, 3, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9c58e';
    ctx.fillRect(-5, 0, 3, 3);
    ctx.fillRect(2, 1, 3, 3);
    ctx.fillStyle = '#9fd174';
    ctx.beginPath();
    ctx.ellipse(sway * 0.3, -4, 4.5, 2.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (stage === 2) {
    // Stage 2: vigorous leafy sprout with twin leaves
    ctx.strokeStyle = '#3f6e34';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(sway * 0.5, -5, sway * 0.8, -11);
    ctx.stroke();

    ctx.fillStyle = crop.leafColor;
    ctx.beginPath();
    ctx.ellipse(-7 + sway * 0.6, -10, 8, 4.5, -0.45, 0, Math.PI * 2);
    ctx.ellipse(7 + sway * 0.6, -10, 8, 4.5, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b4e08a';
    ctx.beginPath();
    ctx.ellipse(sway * 0.7, -14, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Stage 3 (budding/leafy) & Stage 4 (ripe harvest!) drawn distinctively per crop
  const mature = stage >= 4;
  drawDistinctSpecies(ctx, crop, mature, sway, phase);
}

export function drawCropIcon(ctx, cropId, cx, cy, radius = 12) {
  const crop = getCropById(cropId);
  if (!crop) return;
  ctx.save();
  ctx.translate(cx, cy + radius * 0.32);
  const scale = radius / 16;
  ctx.scale(scale, scale);
  drawDistinctSpecies(ctx, crop, true, 0, 0);
  ctx.restore();
}

function drawDistinctSpecies(ctx, crop, mature, sway, phase) {
  const id = crop.id;
  if (id === 'radish') {
    drawRadishPlant(ctx, crop, mature, sway);
  } else if (id === 'tomato') {
    drawTomatoPlant(ctx, crop, mature, sway);
  } else if (id === 'squash') {
    drawSquashPlant(ctx, crop, mature, sway);
  } else {
    drawGenericBotanical(ctx, crop, mature, sway, phase);
  }
}

function drawRadishPlant(ctx, crop, mature, sway) {
  // Lush scalloped radish leaf rosette
  const leafCount = mature ? 5 : 4;
  for (let i = 0; i < leafCount; i++) {
    const angle = -Math.PI * 0.85 + (i / (leafCount - 1)) * Math.PI * 0.7;
    ctx.save();
    ctx.translate(0, -6);
    ctx.rotate(angle + sway * 0.03);
    ctx.fillStyle = i % 2 === 0 ? crop.leafColor : '#74b566';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -11, 5.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Plump crimson-and-white radish bulb poking cleanly out of the soil!
  const bulbR = mature ? 11 : 6.5;
  ctx.fillStyle = crop.accentColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, bulbR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (mature) {
    ctx.fillStyle = '#fff5ee';
    ctx.beginPath();
    ctx.arc(0, 6, 5.5, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(-4, -3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTomatoPlant(ctx, crop, mature, sway) {
  // Cedar garden stake + bushy tomato vine
  ctx.fillStyle = '#8b5d38';
  ctx.fillRect(-2.5, -28, 5, 32);

  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  const puffs = [
    [-9 + sway * 0.5, -14, 10],
    [9 + sway * 0.5, -15, 10],
    [sway * 0.7, -24, 11],
    [-6 + sway * 0.4, -6, 9],
    [6 + sway * 0.4, -6, 9],
  ];
  for (const [px, py, r] of puffs) {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (!mature) {
    // Yellow tomato blossoms in stage 3
    ctx.fillStyle = '#fae16b';
    ctx.beginPath();
    ctx.arc(-6 + sway * 0.5, -18, 3.2, 0, Math.PI * 2);
    ctx.arc(7 + sway * 0.5, -11, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Plump glossy sunburst tomatoes hanging on the vine!
    const fruits = [
      [-8 + sway * 0.5, -9, 6.5],
      [8 + sway * 0.5, -15, 6.5],
      [sway * 0.6, -22, 6],
    ];
    for (const [fx, fy, fr] of fruits) {
      ctx.fillStyle = crop.accentColor;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffbe8a';
      ctx.beginPath();
      ctx.arc(fx - 2, fy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSquashPlant(ctx, crop, mature, sway) {
  // Broad sprawling pumpkin/butternut leaves
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-11 + sway * 0.4, -8, 12, 8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(11 + sway * 0.4, -9, 12, 8, 0.35, 0, Math.PI * 2);
  ctx.ellipse(sway * 0.5, -16, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!mature) {
    // Golden trumpet gourd flower in Stage 3
    ctx.fillStyle = '#f7be38';
    ctx.beginPath();
    ctx.arc(sway * 0.5, -8, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ribbed golden-amber butternut gourd
    ctx.fillStyle = crop.accentColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -1, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2b150';
    ctx.beginPath();
    ctx.ellipse(0, -1, 7, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Curly green stem
    ctx.strokeStyle = '#3c5e2c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(5, -17, 9, -14);
    ctx.stroke();
  }
}

function drawGenericBotanical(ctx, crop, mature, sway) {
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(sway * 0.5, -12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (mature) {
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.arc(sway * 0.5, -14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawWitheredStems(ctx) {
  ctx.strokeStyle = '#6f5c4d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.quadraticCurveTo(-10, -8, -4, -14);
  ctx.moveTo(4, 4);
  ctx.quadraticCurveTo(10, -6, 6, -12);
  ctx.stroke();
  ctx.fillStyle = '#b4d8f0';
  ctx.fillRect(-7, -14, 4, 3);
  ctx.fillRect(4, -12, 4, 3);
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
