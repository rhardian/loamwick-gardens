// Botanical sprite renderers for Spring & Summer crops: Crisp Radish, Honey Snap-Pea, Sunburst Tomato, Saffron Pepper.

import { PALETTE } from './palette.js';

export function drawRadishPlant(ctx, crop, mature, sway) {
  const leafCount = mature ? 5 : 4;
  for (let i = 0; i < leafCount; i++) {
    const angle = -Math.PI * 0.84 + (i / (leafCount - 1)) * Math.PI * 0.68;
    ctx.save();
    ctx.translate(0, -6);
    ctx.rotate(angle + sway * 0.03);
    ctx.fillStyle = i % 2 === 0 ? crop.leafColor : '#78bc69';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -11, 5.4, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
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
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.arc(-4, -3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSnapPeaPlant(ctx, crop, mature, sway) {
  // Bamboo A-frame climbing trellis
  ctx.strokeStyle = '#9c7847';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, 5);
  ctx.lineTo(0, -28);
  ctx.lineTo(11, 5);
  ctx.moveTo(-7, -8);
  ctx.lineTo(7, -8);
  ctx.stroke();

  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  const leaves = [
    [-8 + sway * 0.4, -6], [8 + sway * 0.4, -10],
    [-6 + sway * 0.6, -18], [6 + sway * 0.6, -20],
    [sway * 0.7, -27],
  ];
  for (const [lx, ly] of leaves) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 6.5, 4.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (!mature) {
    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.arc(-5 + sway * 0.5, -15, 3.2, 0, Math.PI * 2);
    ctx.arc(5 + sway * 0.5, -22, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const pods = [
      [-7 + sway * 0.4, -11, 0.5],
      [6 + sway * 0.5, -14, -0.45],
      [sway * 0.6, -21, 0.2],
    ];
    ctx.fillStyle = crop.accentColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    for (const [px, py, rot] of pods) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawTomatoPlant(ctx, crop, mature, sway) {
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
    ctx.fillStyle = '#fae16b';
    ctx.beginPath();
    ctx.arc(-6 + sway * 0.5, -18, 3.4, 0, Math.PI * 2);
    ctx.arc(7 + sway * 0.5, -11, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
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

export function drawPepperPlant(ctx, crop, mature, sway) {
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-9 + sway * 0.4, -12, 9, 7, -0.3, 0, Math.PI * 2);
  ctx.ellipse(9 + sway * 0.4, -12, 9, 7, 0.3, 0, Math.PI * 2);
  ctx.ellipse(sway * 0.6, -21, 10, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!mature) {
    ctx.fillStyle = '#fff5d4';
    ctx.beginPath();
    ctx.arc(-4 + sway * 0.5, -17, 3, 0, Math.PI * 2);
    ctx.arc(6 + sway * 0.5, -13, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const peppers = [
      [-7 + sway * 0.4, -8, -0.2],
      [7 + sway * 0.4, -11, 0.2],
      [sway * 0.5, -16, 0],
    ];
    for (const [px, py, rot] of peppers) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = crop.accentColor;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5, -4);
      ctx.quadraticCurveTo(0, -7, 5, -4);
      ctx.quadraticCurveTo(6, 5, 0, 10);
      ctx.quadraticCurveTo(-6, 5, -5, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff0a6';
      ctx.fillRect(-2, -3, 2, 6);
      ctx.restore();
    }
  }
}
