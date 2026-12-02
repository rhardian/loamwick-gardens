// Renders spatial companion planting aura links cleanly in the central gravel aisle and Brazier thermal zones.

import { getSeasonInfo } from '../data/seasons.js';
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
  ctx.strokeStyle = '#f5a638';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -elapsed * 16;
  roundRectPath(ctx, zx, zy, zw, zh, 14);
  ctx.stroke();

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

export function drawCompanionAuraLinks(ctx, state) {
  const links = evaluateCompanionAuras(state);
  if (links.length === 0) return;

  const isWinter = getSeasonInfo(state.seasonIndex).id === 'winter';
  const taggedRoles = new Set();

  for (const { sourceBed, targetBed, role } of links) {
    // Only draw clean rim-to-rim vertical aisle connectors so horizontal crops stay 100% unobstructed
    if (sourceBed.col !== targetBed.col) continue;
    if (isWinter && role.id === 'pest_ward') continue;
    if (taggedRoles.has(role.id)) continue;
    taggedRoles.add(role.id);

    const topBed = sourceBed.y < targetBed.y ? sourceBed : targetBed;
    const botBed = sourceBed.y < targetBed.y ? targetBed : sourceBed;
    const cx = topBed.x + topBed.w * 0.5;
    const topRim = topBed.y + topBed.h;
    const botRim = botBed.y;
    const midY = (topRim + botRim) * 0.5;

    ctx.save();
    ctx.strokeStyle = role.color;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx, topRim + 1);
    ctx.lineTo(cx, botRim - 1);
    ctx.stroke();

    ctx.fillStyle = role.color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, topRim + 3, 3.6, 0, Math.PI * 2);
    ctx.arc(cx, botRim - 3, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const pillLabel = role.id === 'pest_ward'
      ? 'MARIGOLD WARDS'
      : role.id === 'shade_cool'
        ? 'CHAMOMILE -35% DRY'
        : 'PEA +4% SOIL/d';
    drawCalloutTag(ctx, cx, midY, pillLabel, role.tone);
  }
}
