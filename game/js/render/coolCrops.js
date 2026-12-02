// Botanical sprite renderers for Autumn, Winter & Heirloom crops: Velvet Beetroot, Amber Butternut, Frostglow Parsnip, Moonbloom Lily.

import { PALETTE } from './palette.js';

export function drawBeetrootPlant(ctx, crop, mature, sway) {
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(i * 2.5, -5);
    ctx.rotate(i * 0.28 + sway * 0.025);
    ctx.fillStyle = i % 2 === 0 ? '#4d7a47' : '#658f53';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -13, 5.2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#b84276';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -18);
    ctx.stroke();
    ctx.restore();
  }
  const r = mature ? 11.5 : 6.5;
  ctx.fillStyle = crop.accentColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 1, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (mature) {
    ctx.fillStyle = '#c4588a';
    ctx.beginPath();
    ctx.arc(-3.5, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSquashPlant(ctx, crop, mature, sway) {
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
    ctx.fillStyle = '#f7be38';
    ctx.beginPath();
    ctx.arc(sway * 0.5, -8, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = crop.accentColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -1, 13.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5b754';
    ctx.beginPath();
    ctx.ellipse(0, -1, 7, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3c5e2c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(5, -17, 9, -14);
    ctx.stroke();
  }
}

export function drawParsnipPlant(ctx, crop, mature, sway, phase) {
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(0, -6);
    ctx.rotate(i * 0.32 + sway * 0.03);
    ctx.fillStyle = i % 2 === 0 ? '#5a918b' : '#85bab3';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -13, 4.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  const r = mature ? 11 : 6;
  ctx.fillStyle = mature ? '#f2f9ff' : '#c9dce3';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r, -3);
  ctx.quadraticCurveTo(0, -8, r, -3);
  ctx.quadraticCurveTo(r * 0.6, 9, 0, 11);
  ctx.quadraticCurveTo(-r * 0.6, 9, -r, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (mature) {
    const glow = 0.55 + Math.sin(phase * 4) * 0.25;
    ctx.fillStyle = `rgba(140, 218, 255, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawMoonlilyPlant(ctx, crop, mature, sway, phase) {
  ctx.strokeStyle = '#3c6e5b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.quadraticCurveTo(sway * 0.5, -10, sway * 0.8, -22);
  ctx.stroke();

  ctx.fillStyle = crop.leafColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-9 + sway * 0.3, -8, 4.5, 12, -0.5, 0, Math.PI * 2);
  ctx.ellipse(9 + sway * 0.3, -8, 4.5, 12, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const bx = sway * 0.8;
  const by = -22;
  if (!mature) {
    ctx.fillStyle = '#8b6ec4';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(bx, by, 5.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const pulse = 1 + Math.sin(phase * 3.5) * 0.06;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pulse, pulse);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 6);
      ctx.fillStyle = i % 2 === 0 ? '#a989e6' : '#d5c2f7';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -8.5, 4.8, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#fae078';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
