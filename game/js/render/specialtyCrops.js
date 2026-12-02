// Botanical sprite renderers for v3 specialty crops: Marigold Ward, Sun Chamomile, Frost Blueberry, Glasswing Melon.

import { PALETTE } from './palette.js';

export function drawMarigoldPlant(ctx, crop, mature, sway, phase) {
  // Serrated fern-like sage foliage tuft
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(i * 3, -5);
    ctx.rotate(i * 0.3 + sway * 0.03);
    ctx.fillStyle = i % 2 === 0 ? crop.leafColor : '#66a656';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -10, 4.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (!mature) {
    // Stage 4: plump amber marigold flower buds
    const buds = [[-6 + sway * 0.4, -15], [6 + sway * 0.4, -14], [sway * 0.6, -21]];
    for (const [bx, by] of buds) {
      ctx.fillStyle = '#e88b1a';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  // Stage 5: ruffled bright marigold pom-pom blossoms
  const pulse = 1 + Math.sin(phase * 3.2) * 0.04;
  const blooms = [
    [-7 + sway * 0.5, -13, 6.2],
    [7 + sway * 0.5, -12, 6.2],
    [sway * 0.7, -21, 7.6],
  ];
  for (const [bx, by, r] of blooms) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e56f17';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.arc(-0.5, -1, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe275';
    ctx.beginPath();
    ctx.arc(0, -1, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawChamomilePlant(ctx, crop, mature, sway) {
  // Feathery cool-green herb cushion
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  const tufts = [[-8 + sway * 0.3, -7, 8], [8 + sway * 0.3, -7, 8], [sway * 0.4, -13, 9]];
  for (const [tx, ty, r] of tufts) {
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const heads = mature
    ? [[-8 + sway * 0.5, -18, 5.2], [8 + sway * 0.5, -17, 5.2], [sway * 0.7, -24, 5.8], [0 + sway * 0.4, -11, 4.8]]
    : [[-5 + sway * 0.4, -17, 3.2], [6 + sway * 0.4, -16, 3.2]];

  for (const [hx, hy, r] of heads) {
    if (!mature) {
      ctx.fillStyle = '#f5da67';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      continue;
    }
    // Crisp white chamomile daisy petals + honey-gold button center
    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.3;
    for (let p = 0; p < 5; p++) {
      const ang = (Math.PI * 2 * p) / 5;
      ctx.beginPath();
      ctx.arc(hx + Math.cos(ang) * (r * 0.62), hy + Math.sin(ang) * (r * 0.62), r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#f2b82e';
    ctx.beginPath();
    ctx.arc(hx, hy, r * 0.54, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawBlueberryPlant(ctx, crop, mature, sway) {
  // Frosted teal perennial berry bush
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  const canopy = [
    [-9 + sway * 0.35, -11, 9.5],
    [9 + sway * 0.35, -11, 9.5],
    [sway * 0.5, -20, 10.5],
    [-4 + sway * 0.3, -4, 8],
    [5 + sway * 0.3, -4, 8],
  ];
  for (const [cx, cy, r] of canopy) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (!mature) {
    // Pale icy-pink bell blossoms before berries set
    ctx.fillStyle = '#d9edff';
    ctx.beginPath();
    ctx.arc(-6 + sway * 0.4, -15, 3, 0, Math.PI * 2);
    ctx.arc(6 + sway * 0.4, -13, 3, 0, Math.PI * 2);
    ctx.arc(sway * 0.5, -22, 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Plump indigo frost-blueberries with bright sky-blue highlight dot
  const berries = [
    [-8 + sway * 0.4, -9], [-4 + sway * 0.4, -16],
    [7 + sway * 0.4, -10], [4 + sway * 0.4, -17],
    [sway * 0.5, -23], [0 + sway * 0.3, -6],
  ];
  for (const [bx, by] of berries) {
    ctx.fillStyle = crop.accentColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b9d8ff';
    ctx.beginPath();
    ctx.arc(bx - 1.4, by - 1.4, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawMelonPlant(ctx, crop, mature, sway) {
  // Broad emerald gourd leaves
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(-11 + sway * 0.3, -9, 10.5, 7.5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(11 + sway * 0.3, -9, 10.5, 7.5, 0.3, 0, Math.PI * 2);
  ctx.ellipse(sway * 0.4, -16, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!mature) {
    // Stage 4: sunny yellow gourd blossom + baby pale melon
    ctx.fillStyle = '#f5d24c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sway * 0.4, -9, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Stage 5: large jade-striped heirloom Glasswing Melon
  ctx.fillStyle = crop.accentColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -1, 13.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp emerald stripes + sunlit specular shine
  ctx.strokeStyle = '#2d6e47';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.quadraticCurveTo(-9, -1, -6, 8);
  ctx.moveTo(0, -11);
  ctx.lineTo(0, 9);
  ctx.moveTo(6, -10);
  ctx.quadraticCurveTo(9, -1, 6, 8);
  ctx.stroke();

  ctx.fillStyle = '#d7fae4';
  ctx.beginPath();
  ctx.ellipse(-4.5, -5, 3.2, 1.8, -0.4, 0, Math.PI * 2);
  ctx.fill();
}
