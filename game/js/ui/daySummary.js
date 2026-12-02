// Herbarium two-column End-of-Day Ledger showing 5-stage growth, slugs warded, hybrids, Fair Ribbon, and dawn prices.

import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { drawHerbariumCard } from '../render/parchmentFrame.js';
import { drawWeatherIcon } from '../render/weatherIcons.js';
import { pointInRect } from '../sim/layout.js';

export const SUMMARY_MODAL_RECT = { x: 274, y: 72, w: 726, h: 364 };

export function getSummaryContinueButton() {
  const { x, y, w, h } = SUMMARY_MODAL_RECT;
  return { x: x + w - 236, y: y + h - 48, w: 220, h: 36 };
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

  drawHerbariumCard(ctx, x, y, w, h, 14);

  // Dusk-lilac header strip
  ctx.fillStyle = PALETTE.lilacDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 44, 11);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `DAY ${s.endedDay} COMPLETE · ${s.endedSeason.toUpperCase()} YR ${s.endedYear}`,
    x + 18,
    y + 31,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `${(s.liveRibbon ?? 'Bronze').toUpperCase()} RIBBON · ORDERS ${s.ordersDone ?? 0}/${s.ordersTotal ?? 3}`,
    x + w - 18,
    y + 30,
  );

  // Left Column: Overnight Growth, Soil, Hybrids & Pest Ledger
  const col1X = x + 18;
  const col1W = 390;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('OVERNIGHT GARDEN LEDGER (10 BEDS · 5 STAGES)', col1X, y + 66);

  let rowY = y + 90;
  drawSummaryRow(ctx, col1X, rowY, col1W, 'Market Earnings Today', `+${s.earnedToday}g`, PALETTE.terracottaDark);
  rowY += 29;
  drawSummaryRow(
    ctx,
    col1X,
    rowY,
    col1W,
    'Overnight Growth',
    `${s.grownCount} beds · ${s.stageUpCount ?? 0} Stage-Ups`,
    PALETTE.sageDark,
  );
  rowY += 29;
  drawSummaryRow(
    ctx,
    col1X,
    rowY,
    col1W,
    'Newly Ripe (Stage 5)',
    s.ripenedNames.length > 0 ? s.ripenedNames.join(', ') : 'Maturing steadily',
    PALETTE.ink,
  );
  rowY += 29;
  drawSummaryRow(
    ctx,
    col1X,
    rowY,
    col1W,
    'Soil & Companion Aura',
    `H2O ${s.avgMoisture ?? 60}% · Soil ${s.avgFertility ?? 75}%${s.companionEnriched > 0 ? ` (+${s.companionEnriched} Pea)` : ''}`,
    PALETTE.waterDark,
  );
  rowY += 29;

  if (s.hybridsDiscovered && s.hybridsDiscovered.length > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'New Hybrid Bloom ★', s.hybridsDiscovered.join(', '), PALETTE.lilacDark);
  } else if (s.frostedNames.length > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Frost Damage!', s.frostedNames.join(', '), PALETTE.danger);
  } else if (s.slugNibbled && s.slugNibbled.length > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Silver Slug Nibble!', s.slugNibbled.join(', '), PALETTE.danger);
  } else if (s.slugsWarded > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Night Pests Warded', `${s.slugsWarded} bed(s) shielded by Marigold`, PALETTE.sageDark);
  } else if (s.fairAward) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Year-End Garden Fair!', s.fairAward.title, PALETTE.lilacDark);
  } else if (s.guildGift) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Seed Guild Mail', s.guildGift, PALETTE.sageDark);
  } else {
    drawSummaryRow(
      ctx,
      col1X,
      rowY,
      col1W,
      'Dry Soil Stalled',
      s.stuntedCount > 0 ? `${s.stuntedCount} bed(s) need water` : 'None — all beds hydrated',
      s.stuntedCount > 0 ? PALETTE.danger : PALETTE.sageDark,
    );
  }

  // Right Column: Tomorrow's Stall Price Board
  const col2X = x + 428;
  const col2W = 280;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(`DAWN MARKET BOARD · ${s.nextSeason.toUpperCase()} DAY ${s.nextDay}`, col2X, y + 66);

  const picks = Array.isArray(s.marketPicks) ? s.marketPicks : [];
  for (let i = 0; i < Math.min(4, picks.length); i++) {
    const pick = picks[i];
    const py = y + 76 + i * 38;
    ctx.fillStyle = pick.favored ? '#fff7dc' : '#faf4e6';
    ctx.strokeStyle = pick.favored ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, col2X, py, col2W, 33, 7);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, pick.id, col2X + 18, py + 17, 9);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(pick.name, col2X + 36, py + 21);

    ctx.textAlign = 'right';
    ctx.fillStyle = pick.favored ? PALETTE.terracottaDark : PALETTE.inkSoft;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${pick.price}g${pick.favored ? ' ▲ IN SEASON' : ''}`, col2X + col2W - 10, py + 21);
  }

  // Dawn Forecast Strip (bottom left)
  const fx = x + 18;
  const fy = y + h - 54;
  const fw = w - 270;
  ctx.fillStyle = s.nextWeather.id === 'heat' || s.nextWeather.id === 'frost' ? '#fce8df' : PALETTE.parchmentDark;
  ctx.strokeStyle = s.nextWeather.id === 'heat' || s.nextWeather.id === 'frost' ? PALETTE.terracotta : PALETTE.parchmentEdge;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, fx, fy, fw, 42, 8);
  ctx.fill();
  ctx.stroke();

  drawWeatherIcon(ctx, s.nextWeather.id, fx + 22, fy + 21, 13);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`Dawn: ${s.nextSeason} Day ${s.nextDay} · ${s.nextWeather.label}`, fx + 44, fy + 17);
  ctx.fillStyle = s.nextWeather.frostRisk ? PALETTE.danger : PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(s.nextWeather.note, fx + 44, fy + 34);

  // Begin Next Morning button (bottom right)
  ctx.fillStyle = PALETTE.sageDark;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('Begin Next Morning (Space)', btn.x + btn.w * 0.5, btn.y + 23);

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
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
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
