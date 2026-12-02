// Renders spatial companion planting aura links (Marigold ward, Chamomile cooling, Snap-Pea nitrogen) and Brazier warmth zones.

import { evaluateCompanionAuras } from '../sim/companions.js';
import { BRAZIER_RECT, rectCenter } from '../sim/layout.js';
import { getThermalSummary } from '../sim/microclimate.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawBrazierThermalZone(ctx, state, elapsed) {
  const thermal = getThermalSummary(state);
  if (!thermal.lit || thermal.warmedBeds.length === 0) return;

  const first = thermal.warmedBeds[0];
  const last = thermal.warmedBeds[thermal.warmedBeds.length - 1];
  const pad = 6;
  const zx = first.x - pad;
  const zy = first.y - pad;
  const zw = (last.x + last.w) - first.x + pad * 2;
  const zh = first.h + pad * 2;

  ctx.save();
  // Crisp dashed warm copper perimeter framing the 3 heated raised beds (no heavy alpha haze!)
  ctx.strokeStyle = '#f5a638';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -elapsed * 16;
  roundRectPath(ctx, zx, zy, zw, zh, 14);
  ctx.stroke();

  // Warm thermal tether from Copper Brazier hearth down into the heated bed zone
  const bCenter = rectCenter(BRAZIER_RECT);
  ctx.strokeStyle = '#f8c35c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(bCenter.x, BRAZIER_RECT.y + BRAZIER_RECT.h - 4);
  ctx.lineTo(bCenter.x, zy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  drawCalloutTag(ctx, zx + zw * 0.5, zy - 16, `BRAZIER +4°C · ${thermal.warmedCount} BEDS SAFE`, 'good');
}

export function drawCompanionAuraLinks(ctx, state, elapsed) {
  const links = evaluateCompanionAuras(state);
  if (links.length === 0) return;

  // Render at most one crisp representative badge per companion role so walkways stay tidy
  const taggedRoles = new Set();
  for (const { sourceBed, targetBed, role } of links) {
    const a = rectCenter(sourceBed);
    const b = rectCenter(targetBed);
    const vertical = sourceBed.col === targetBed.col;
    const midX = (a.x + b.x) * 0.5;
    const midY = vertical ? Math.min(sourceBed.y, targetBed.y) + sourceBed.h + 22 : (a.y + b.y) * 0.5;

    ctx.save();
    ctx.strokeStyle = role.color;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -elapsed * 14;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small crisp aura pip at source rim
    ctx.fillStyle = role.color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(midX, midY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (!taggedRoles.has(role.id) && vertical) {
      taggedRoles.add(role.id);
      const pillLabel = role.id === 'pest_ward'
        ? 'MARIGOLD WARDS'
        : role.id === 'shade_cool'
          ? 'CHAMOMILE -35% DRY'
          : 'PEA +4% SOIL/d';
      drawCalloutTag(ctx, midX, midY, pillLabel, role.tone);
    }
  }
}
