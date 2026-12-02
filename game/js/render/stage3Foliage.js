// Species-distinct Stage 3 (Leafy Shoot) botanical sprites for all 12 crops so every species is unmistakable at every growth stage.

import { PALETTE } from './palette.js';

export function drawSpeciesStage3(ctx, crop, sway) {
  switch (crop.id) {
    case 'radish': drawRadishStage3(ctx, crop, sway); break;
    case 'snappea': drawPeaStage3(ctx, crop, sway); break;
    case 'marigold': drawMarigoldStage3(ctx, crop, sway); break;
    case 'chamomile': drawChamomileStage3(ctx, crop, sway); break;
    case 'tomato': drawTomatoStage3(ctx, crop, sway); break;
    case 'pepper': drawPepperStage3(ctx, crop, sway); break;
    case 'melon': drawMelonStage3(ctx, crop, sway); break;
    case 'beetroot': drawBeetrootStage3(ctx, crop, sway); break;
    case 'squash': drawSquashStage3(ctx, crop, sway); break;
    case 'parsnip': drawParsnipStage3(ctx, crop, sway); break;
    case 'blueberry': drawBlueberryStage3(ctx, crop, sway); break;
    case 'moonlily': drawMoonlilyStage3(ctx, crop, sway); break;
    default: drawRadishStage3(ctx, crop, sway);
  }
}

function drawRadishStage3(ctx, crop, sway) {
  // Rosette of 4 upright crisp greens + peeking tiny pink shoulder
  for (let i = -1.5; i <= 1.5; i += 1) {
    ctx.save();
    ctx.translate(0, -3);
    ctx.rotate(i * 0.34 + sway * 0.025);
    ctx.fillStyle = crop.leafColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -9, 4.2, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#e06c7a';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 1, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPeaStage3(ctx, crop, sway) {
  // Short bamboo trellis + climbing twin pea vines
  ctx.strokeStyle = '#9c7847';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(0, -19);
  ctx.lineTo(8, 4);
  ctx.stroke();
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  for (const [lx, ly] of [[-6 + sway * 0.4, -5], [6 + sway * 0.4, -9], [-4 + sway * 0.5, -14], [4 + sway * 0.5, -16]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 5.2, 3.4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMarigoldStage3(ctx, crop, sway) {
  // Feathery dark-sage serrated fern rosette
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(i * 2.5, -4);
    ctx.rotate(i * 0.32 + sway * 0.03);
    ctx.fillStyle = i % 2 === 0 ? crop.leafColor : '#67a855';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -8, 3.8, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawChamomileStage3(ctx, crop, sway) {
  // Soft rounded pale-sage chamomile herb tuft
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  for (const [tx, ty, r] of [[-7 + sway * 0.3, -6, 6.5], [7 + sway * 0.3, -6, 6.5], [sway * 0.4, -12, 7.2]]) {
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawTomatoStage3(ctx, crop, sway) {
  // Wooden stake + lush mid-height tomato foliage
  ctx.fillStyle = '#8b5d38';
  ctx.fillRect(-2, -21, 4, 25);
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  for (const [px, py, r] of [[-7 + sway * 0.4, -9, 7.5], [7 + sway * 0.4, -10, 7.5], [sway * 0.5, -17, 8]]) {
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawPepperStage3(ctx, crop, sway) {
  // Forked woody stem + pointed glossy pepper leaves
  ctx.strokeStyle = '#3f6938';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -10);
  ctx.lineTo(-6, -16);
  ctx.moveTo(0, -10);
  ctx.lineTo(6, -16);
  ctx.stroke();
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-8 + sway * 0.4, -13, 6.5, 4.2, -0.35, 0, Math.PI * 2);
  ctx.ellipse(8 + sway * 0.4, -13, 6.5, 4.2, 0.35, 0, Math.PI * 2);
  ctx.ellipse(sway * 0.5, -19, 6, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawMelonStage3(ctx, crop, sway) {
  // Broad emerald gourd vine leaves + coiled spring tendril
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-9 + sway * 0.3, -6, 9, 6, -0.25, 0, Math.PI * 2);
  ctx.ellipse(9 + sway * 0.3, -6, 9, 6, 0.25, 0, Math.PI * 2);
  ctx.ellipse(sway * 0.4, -12, 8.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#6ec274';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(10 + sway * 0.4, -15, 4, 0, Math.PI * 1.5);
  ctx.stroke();
}

function drawBeetrootStage3(ctx, crop, sway) {
  // Upright emerald leaves veined with unmistakable ruby beetroot stems!
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(i * 3.5, -3);
    ctx.rotate(i * 0.3 + sway * 0.025);
    ctx.fillStyle = crop.leafColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -10, 4.8, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c43e78';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -15);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSquashStage3(ctx, crop, sway) {
  // Wide scalloped amber-olive squash leaf fan
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-10 + sway * 0.3, -6, 10, 6.5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(10 + sway * 0.3, -6, 10, 6.5, 0.35, 0, Math.PI * 2);
  ctx.ellipse(sway * 0.4, -13, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawParsnipStage3(ctx, crop, sway) {
  // Feathery frost-teal winter parsnip frond spray
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(0, -4);
    ctx.rotate(i * 0.32 + sway * 0.025);
    ctx.fillStyle = i % 2 === 0 ? '#5a918b' : '#85bab3';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -10, 3.6, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawBlueberryStage3(ctx, crop, sway) {
  // Woody teal perennial bush frame before flowers set
  ctx.strokeStyle = '#5e4632';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(-5, -8);
  ctx.moveTo(0, 4);
  ctx.lineTo(5, -8);
  ctx.stroke();
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  for (const [cx, cy, r] of [[-7 + sway * 0.3, -10, 7], [7 + sway * 0.3, -10, 7], [sway * 0.4, -17, 7.5]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMoonlilyStage3(ctx, crop, sway) {
  // Tall arching emerald-teal lily sword blades
  ctx.strokeStyle = '#3c6e5b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.quadraticCurveTo(sway * 0.4, -9, sway * 0.7, -20);
  ctx.stroke();
  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-7 + sway * 0.3, -9, 3.8, 10.5, -0.45, 0, Math.PI * 2);
  ctx.ellipse(7 + sway * 0.3, -9, 3.8, 10.5, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}
