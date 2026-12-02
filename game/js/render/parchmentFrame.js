// Illustrated botanical herbarium parchment card framing and crisp in-world callout tags.

import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function drawHerbariumCard(ctx, x, y, w, h, radius = 12) {
  // Warm parchment base + crisp espresso ink border
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();

  // Delicate inset double-rule ledger line (classic field-journal craft)
  ctx.strokeStyle = 'rgba(180, 156, 122, 0.55)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, x + 4.5, y + 4.5, w - 9, h - 9, Math.max(4, radius - 3));
  ctx.stroke();
}

export function drawCalloutTag(ctx, cx, cy, text, tone = 'info') {
  ctx.save();
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 18;
  const th = 21;
  const rx = cx - tw * 0.5;
  const ry = cy - th * 0.5;

  let bg = '#fff7e3';
  let border = PALETTE.ink;
  let fg = PALETTE.ink;
  if (tone === 'water') {
    bg = '#e4f5ff';
    border = PALETTE.waterDark;
    fg = '#184b70';
  } else if (tone === 'good') {
    bg = '#ebf7df';
    border = PALETTE.sageDark;
    fg = '#2c5422';
  } else if (tone === 'hybrid') {
    bg = '#f6edff';
    border = PALETTE.lilacDark;
    fg = '#463366';
  } else if (tone === 'warn') {
    bg = '#fde9e2';
    border = PALETTE.danger;
    fg = '#8a2323';
  }

  // Crisp drop shadow + parchment pill
  ctx.fillStyle = 'rgba(30, 20, 12, 0.28)';
  roundRectPath(ctx, rx + 2, ry + 2.5, tw, th, 6);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, rx, ry, tw, th, 6);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = fg;
  ctx.fillText(text, cx, cy + 4);
  ctx.restore();
}
