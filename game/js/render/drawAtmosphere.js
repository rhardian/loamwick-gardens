// Renders the Copper Smudge-Brazier heater and ivy-draped Loamwick Garden Archway with seasonal foliage.

import { getSeasonInfo } from '../data/seasons.js';
import { ARCH_RECT, BRAZIER_RECT } from '../sim/layout.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function drawAtmosphereFixtures(ctx, state, elapsed) {
  const season = getSeasonInfo(state.seasonIndex);
  drawCopperBrazier(ctx, state, season.id, elapsed);
  drawGardenArchway(ctx, state, season.id);
}

export function drawCopperBrazier(ctx, state, seasonId, elapsed) {
  const { x, y, w, h } = BRAZIER_RECT;
  const cx = x + w * 0.5;
  const cy = y + 40;
  const hovered = state.hoveredTarget === 'brazier';
  const built = Boolean(state.brazier && state.brazier.built);
  const lit = Boolean(built && state.brazier.lit);

  // Flagstone circular hearth pad
  ctx.fillStyle = seasonId === 'winter' ? '#cad9e0' : '#b7ad9a';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 2.8 : 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!built) {
    // Unbuilt hearth socket with crisp label
    ctx.strokeStyle = '#7c7262';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawFixtureBadge(ctx, cx, y + h - 4, 'BRAZIER (60g)', '#615447');
    return;
  }

  // Wrought-iron tripod legs
  ctx.strokeStyle = '#36322f';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + 6);
  ctx.lineTo(cx - 19, cy + 22);
  ctx.moveTo(cx + 14, cy + 6);
  ctx.lineTo(cx + 19, cy + 22);
  ctx.moveTo(cx, cy + 8);
  ctx.lineTo(cx, cy + 24);
  ctx.stroke();

  // Hammered copper firebowl
  ctx.fillStyle = '#c86f46';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3 : 2.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 22, 11, 0, 0, Math.PI);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = lit ? '#7a2c16' : '#4a3d34';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (lit) {
    // Crisp layered cel-shaded hearth flames + golden embers
    const flicker = Math.sin(elapsed * 9) * 2.4;
    ctx.fillStyle = '#eb6726';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 2);
    ctx.quadraticCurveTo(cx - 10, cy - 18, cx + flicker * 0.4, cy - 26 + flicker);
    ctx.quadraticCurveTo(cx + 12, cy - 16, cx + 14, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd554';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 1);
    ctx.quadraticCurveTo(cx - 4, cy - 12, cx - flicker * 0.3, cy - 17);
    ctx.quadraticCurveTo(cx + 6, cy - 11, cx + 8, cy + 1);
    ctx.closePath();
    ctx.fill();

    // Two bright crisp rising ember dots
    const emY = (elapsed * 18) % 16;
    ctx.fillStyle = '#fff099';
    ctx.fillRect(cx - 6, cy - 24 - emY * 0.6, 3, 3);
    ctx.fillRect(cx + 5, cy - 20 - ((emY + 8) % 16) * 0.6, 3, 3);
  }

  drawFixtureBadge(
    ctx,
    cx,
    y + h - 4,
    lit ? 'BRAZIER +4°C' : 'BRAZIER (OFF)',
    lit ? '#b54d20' : '#574a40',
  );
}

export function drawGardenArchway(ctx, state, seasonId) {
  const { x, y, w, h } = ARCH_RECT;
  const cx = x + w * 0.5;
  const isWinter = seasonId === 'winter';

  // Cobblestone entrance path under arch
  ctx.fillStyle = isWinter ? '#cad8e0' : '#cbbd9f';
  roundRectPath(ctx, x + 14, y + 36, w - 28, h - 22, 8);
  ctx.fill();

  // Left & right cedar lattice arch posts
  ctx.fillStyle = PALETTE.woodMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.fillRect(x + 8, y + 32, 10, h - 38);
  ctx.strokeRect(x + 8, y + 32, 10, h - 38);
  ctx.fillRect(x + w - 18, y + 32, 10, h - 38);
  ctx.strokeRect(x + w - 18, y + 32, 10, h - 38);

  // Arched cedar header beam
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(cx, y + 36, w * 0.5 - 13, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, y + 36, w * 0.5 - 13, Math.PI, 0);
  ctx.stroke();

  // Seasonal climbing ivy clusters + flowers along the arch
  const leafColor = seasonId === 'autumn' ? '#c96f32' : isWinter ? '#4c756c' : '#4a8546';
  const bloomColor = seasonId === 'spring'
    ? '#f7a8b8'
    : seasonId === 'summer'
      ? '#f4d35e'
      : seasonId === 'autumn'
        ? '#e89d3a'
        : '#ebf6ff';

  const tufts = [
    [x + 12, y + 32], [x + 22, y + 16], [cx, y + 10],
    [x + w - 22, y + 16], [x + w - 12, y + 32],
  ];
  for (const [tx, ty] of tufts) {
    ctx.fillStyle = leafColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(tx, ty, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bloomColor;
    ctx.beginPath();
    ctx.arc(tx + 2, ty - 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging brass garden lantern under center of arch
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, y + 16);
  ctx.lineTo(cx, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#fae07a';
  roundRectPath(ctx, cx - 4.5, y + 26, 9, 11, 2);
  ctx.fill();
  ctx.stroke();
}

function drawFixtureBadge(ctx, cx, cy, text, bgColor) {
  ctx.save();
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 14;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, cx - tw * 0.5, cy - 9, tw, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9ee';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 3.5);
  ctx.restore();
}
