// Renders spatial companion aura tags on source companion beds (keeping the Limestone Terrace Wall clean) and Brazier warmth zones.

import { getSeasonInfo } from '../data/seasons.js';
import { evaluateCompanionAuras } from '../sim/companions.js';
import { BRAZIER_RECT, rectCenter } from '../sim/layout.js';
import { getThermalSummary } from '../sim/microclimate.js';
import { roundRectPath } from './drawSky.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawBrazierThermalZone(ctx, state, elapsed) {
  const thermal = getThermalSummary(state);
  if (!thermal.lit || thermal.warmedBeds.length === 0) return;

  const first = thermal.warmedBeds[0];
  const last = thermal.warmedBeds[thermal.warmedBeds.length - 1];
  const pad = 5;
  const zx = first.x - pad;
  const zy = first.y - pad;
  const zw = (last.x + last.w) - first.x + pad * 2;
  const zh = first.h + pad * 2;

  ctx.save();
  ctx.strokeStyle = '#f5a638';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -elapsed * 16;
  roundRectPath(ctx, zx, zy, zw, zh, 12);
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

  drawCalloutTag(ctx, zx + zw * 0.5, zy - 10, `BRAZIER +4°C · THAWS 3 SLUICES ↓`, 'good');
}

export function drawCompanionAuraLinks(ctx, state) {
  const links = evaluateCompanionAuras(state);
  if (links.length === 0) return;

  const isWinter = getSeasonInfo(state.seasonIndex).id === 'winter';
  const taggedRoles = new Set();

  for (const { sourceBed, role } of links) {
    if (isWinter && role.id === 'pest_ward') continue;
    if (taggedRoles.has(role.id)) continue;
    if (sourceBed.hybridBloomId || sourceBed.justGrewStage) continue;
    // Skip badge on the exact bed currently showing an active action callout
    if (state.actionCallout && state.actionCallout.timer > 0 && state.hoveredBedId === sourceBed.id) continue;
    taggedRoles.add(role.id);

    const cx = sourceBed.x + sourceBed.w * 0.5;
    const pillLabel = role.id === 'pest_ward'
      ? 'MARIGOLD WARDS'
      : role.id === 'shade_cool'
        ? 'CHAMOMILE -35% DRY'
        : 'PEA +4% SOIL/d';
    drawCalloutTag(ctx, cx, sourceBed.y + 4, pillLabel, role.tone);
  }
}
