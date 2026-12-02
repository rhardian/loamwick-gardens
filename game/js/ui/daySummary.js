// Clean end-of-day ledger summary modal positioned over the top yard so beds remain visible.

import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { drawWeatherIcon } from '../render/weatherIcons.js';
import { pointInRect } from '../sim/layout.js';

export const SUMMARY_MODAL_RECT = { x: 356, y: 92, w: 562, h: 316 };

export function getSummaryContinueButton() {
  const { x, y, w, h } = SUMMARY_MODAL_RECT;
  return { x: x + w * 0.5 - 110, y: y + h - 52, w: 220, h: 38 };
}

export function drawDaySummaryModal(ctx, state) {
  if (state.modal !== 'summary' || !state.lastSummary) return;
  const s = state.lastSummary;
  const { x, y, w, h } = SUMMARY_MODAL_RECT;
  const btn = getSummaryContinueButton();

  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 10, 0.42)';
  roundRectPath(ctx, x + 6, y + 8, w, h, 14);
  ctx.fill();

  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Dusk-lilac header strip
  ctx.fillStyle = PALETTE.lilacDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 46, 11);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `DAY ${s.endedDay} COMPLETE · ${s.endedSeason.toUpperCase()} YR ${s.endedYear}`,
    x + w * 0.5,
    y + 33,
  );

  // Overnight report rows
  ctx.textAlign = 'left';
  let rowY = y + 78;
  drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Market Earnings Today', `+${s.earnedToday}g`, PALETTE.terracottaDark);
  rowY += 32;
  drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Beds Grown Overnight', `${s.grownCount} beds`, PALETTE.sageDark);
  rowY += 32;

  const ripeText = s.ripenedNames.length > 0 ? s.ripenedNames.join(', ') : 'None yet';
  drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Newly Ripe Crops', ripeText, PALETTE.ink);
  rowY += 32;

  if (s.hybridsDiscovered && s.hybridsDiscovered.length > 0) {
    drawSummaryRow(ctx, x + 24, rowY, w - 48, 'New Hybrid Bloom!', s.hybridsDiscovered.join(', '), PALETTE.lilacDark);
    rowY += 32;
  } else if (s.frostedNames.length > 0) {
    drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Frost Damage!', s.frostedNames.join(', '), PALETTE.danger);
    rowY += 32;
  } else if (s.stuntedCount > 0) {
    drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Dry Soil Stalled', `${s.stuntedCount} bed(s) need water`, PALETTE.terracottaDark);
    rowY += 32;
  } else if (s.guildGift) {
    drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Seed Guild Mail', s.guildGift, PALETTE.sageDark);
    rowY += 32;
  } else if (s.fairAward) {
    drawSummaryRow(ctx, x + 24, rowY, w - 48, 'Year-End Garden Fair!', `${s.fairAward.title} (${s.fairAward.score} pts)`, PALETTE.lilacDark);
    rowY += 32;
  }

  // Morning Forecast box
  const fx = x + 24;
  const fy = y + h - 108;
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, fx, fy, w - 48, 44, 8);
  ctx.fill();
  ctx.stroke();

  drawWeatherIcon(ctx, s.nextWeather.id, fx + 26, fy + 22, 13);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `Dawn: ${s.nextSeason} Day ${s.nextDay} · ${s.nextWeather.label} — ${s.nextWeather.note}`,
    fx + 48,
    fy + 27,
  );

  // Start Morning CTA button
  ctx.fillStyle = PALETTE.sageDark;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText('Begin Next Morning (Space)', btn.x + btn.w * 0.5, btn.y + 24);

  ctx.restore();
}

export function handleDaySummaryClick(state, px, py) {
  const btn = getSummaryContinueButton();
  if (pointInRect(px, py, btn) || !pointInRect(px, py, SUMMARY_MODAL_RECT)) {
    state.modal = null;
    return true;
  }
  return true;
}

function drawSummaryRow(ctx, x, y, w, label, value, valueColor) {
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = valueColor;
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w, y);
  ctx.strokeStyle = '#dfd3bd';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x + w, y + 8);
  ctx.stroke();
}
