// Renders allotment yard fixtures: stone well & oak rain barrel, striped market stall, and compost station.

import { getSeasonInfo } from '../data/seasons.js';
import { COMPOST_RECT, STALL_RECT, WELL_RECT } from '../sim/layout.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function drawYardStructures(ctx, state, elapsed) {
  const isWinter = getSeasonInfo(state.seasonIndex).id === 'winter';
  drawWaterWell(ctx, state, isWinter, elapsed);
  drawMarketStall(ctx, state, isWinter);
  drawCompostStation(ctx, state, isWinter);
}

export function drawWaterWell(ctx, state, isWinter, elapsed) {
  const { x, y, w, h } = WELL_RECT;
  const hovered = state.hoveredTarget === 'well';

  ctx.fillStyle = 'rgba(28, 20, 14, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.44, y + h - 8, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const cx = x + 46;
  const cy = y + 66;
  ctx.fillStyle = '#8b908d';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.2 : 2.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a4a8a3';
  ctx.fillRect(cx - 36, cy - 10, 72, 26);
  // Subtle masonry mortar lines
  ctx.strokeStyle = 'rgba(52, 39, 31, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 35, cy + 3);
  ctx.lineTo(cx + 35, cy + 3);
  ctx.moveTo(cx - 12, cy - 10);
  ctx.lineTo(cx - 12, cy + 3);
  ctx.moveTo(cx + 14, cy + 3);
  ctx.lineTo(cx + 14, cy + 16);
  ctx.stroke();

  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.2 : 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 36, cy - 10);
  ctx.lineTo(cx - 36, cy + 16);
  ctx.moveTo(cx + 36, cy - 10);
  ctx.lineTo(cx + 36, cy + 16);
  ctx.stroke();

  ctx.fillStyle = '#b9bdb7';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 38, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const wellRatio = state.wellCapacity > 0 ? state.wellWater / state.wellCapacity : 0;
  ctx.fillStyle = wellRatio > 0 ? '#2b7bb0' : '#4a4e52';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 27, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (wellRatio > 0) {
    const shimmer = Math.sin(elapsed * 3.5) * 3;
    ctx.strokeStyle = PALETTE.waterLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + shimmer, cy - 10, 12, 0.2, 2.2);
    ctx.stroke();
  }

  // Timber roof posts & shingled canopy
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - 28, y + 18, 6, 36);
  ctx.fillRect(cx + 22, y + 18, 6, 36);

  ctx.fillStyle = isWinter ? '#eef7ff' : PALETTE.terracotta;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 40, y + 26);
  ctx.lineTo(cx, y + 2);
  ctx.lineTo(cx + 40, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Oak rain barrel right beside the well with live blue level meter
  const bx = x + 90;
  const by = y + 48;
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, bx, by, 30, 44, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4e4c49';
  ctx.fillRect(bx, by + 10, 30, 4);
  ctx.fillRect(bx, by + 30, 30, 4);

  const fillH = Math.round(32 * wellRatio);
  ctx.fillStyle = '#25313a';
  ctx.fillRect(bx + 11, by + 6, 8, 32);
  ctx.fillStyle = PALETTE.waterLight;
  ctx.fillRect(bx + 12, by + 6 + (32 - fillH), 6, fillH);

  drawYardBadge(ctx, x + w * 0.5, y + h - 4, `WELL ${state.wellWater}/${state.wellCapacity}`, PALETTE.waterDark);
}

export function drawMarketStall(ctx, state, isWinter) {
  const { x, y, w, h } = STALL_RECT;
  const hovered = state.hoveredTarget === 'stall';

  ctx.fillStyle = 'rgba(28, 20, 14, 0.25)';
  roundRectPath(ctx, x + 8, y + h - 18, w - 16, 20, 8);
  ctx.fill();

  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 14, y + 36, 10, 56);
  ctx.fillRect(x + w - 24, y + 36, 10, 56);

  ctx.fillStyle = PALETTE.woodMid;
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.2 : 2.4;
  roundRectPath(ctx, x + 10, y + 58, w - 20, 38, 6);
  ctx.fill();
  ctx.stroke();

  // Vibrant crates of garden produce on display
  const crateColors = ['#dc4b5c', '#eb5a34', '#f2b129', '#9f82d6'];
  for (let i = 0; i < 4; i++) {
    const cx = x + 28 + i * 48;
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(cx, y + 48, 36, 16);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx, y + 48, 36, 16);
    ctx.fillStyle = crateColors[i];
    ctx.beginPath();
    ctx.arc(cx + 10, y + 48, 5, 0, Math.PI * 2);
    ctx.arc(cx + 20, y + 46, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 28, y + 49, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Striped terracotta & cream scalloped awning
  const stripes = 6;
  const stripeW = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.terracotta : PALETTE.parchment;
    ctx.fillRect(x + i * stripeW, y + 10, stripeW, 30);
    ctx.beginPath();
    ctx.arc(x + i * stripeW + stripeW * 0.5, y + 40, stripeW * 0.5, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, x, y + 8, w, 34, 6);
  ctx.stroke();

  if (isWinter) {
    ctx.fillStyle = 'rgba(240, 249, 255, 0.88)';
    ctx.fillRect(x + 4, y + 8, w - 8, 8);
  }

  drawYardBadge(ctx, x + w * 0.5, y + h - 4, 'SEED & MARKET STALL (B)', PALETTE.terracottaDark);
}

export function drawCompostStation(ctx, state, isWinter) {
  const { x, y, w, h } = COMPOST_RECT;
  const hovered = state.hoveredTarget === 'compost';

  ctx.fillStyle = 'rgba(28, 20, 14, 0.24)';
  roundRectPath(ctx, x + 8, y + h - 20, w - 16, 18, 8);
  ctx.fill();

  ctx.fillStyle = PALETTE.woodMid;
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3 : 2.4;
  roundRectPath(ctx, x + 16, y + 26, w - 32, 62, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4a3322';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + 32, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isWinter ? '#e6f3fc' : '#739c57';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5 - 10, y + 28, 12, 5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.5 + 14, y + 30, 10, 4.5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 48);
  ctx.lineTo(x + w - 18, y + 48);
  ctx.moveTo(x + 18, y + 66);
  ctx.lineTo(x + w - 18, y + 66);
  ctx.stroke();

  drawYardBadge(ctx, x + w * 0.5, y + h - 4, `COMPOST x${state.supplies.compost}`, PALETTE.sageDark);
}

function drawYardBadge(ctx, cx, cy, text, bgColor) {
  ctx.save();
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 16;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, cx - tw * 0.5, cy - 10, tw, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9ee';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 4);
  ctx.restore();
}
