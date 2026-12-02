// Herbarium two-column End-of-Day Ledger positioned cleanly above the Limestone Terrace Wall & 5 Lower Terrace beds.

import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { drawHerbariumCard } from '../render/parchmentFrame.js';
import { drawWeatherIcon } from '../render/weatherIcons.js';
import { pointInRect } from '../sim/layout.js';

export const SUMMARY_MODAL_RECT = { x: 274, y: 68, w: 726, h: 334 };

export function getSummaryContinueButton() {
  const { x, y, w, h } = SUMMARY_MODAL_RECT;
  return { x: x + w - 232, y: y + h - 44, w: 216, h: 34 };
}

export function drawDaySummaryModal(ctx, state) {
  if (state.modal !== 'summary' || !state.lastSummary) return;
  const s = state.lastSummary;
  const { x, y, w, h } = SUMMARY_MODAL_RECT;
  const btn = getSummaryContinueButton();

  ctx.save();
  ctx.fillStyle = '#36291e';
  roundRectPath(ctx, x + 5, y + 6, w, h, 14);
  ctx.fill();

  drawHerbariumCard(ctx, x, y, w, h, 14);

  // Dusk-lilac header strip
  ctx.fillStyle = PALETTE.lilacDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 40, 11);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 16.5px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `DAY ${s.endedDay} COMPLETE · ${s.endedSeason.toUpperCase()} YR ${s.endedYear}`,
    x + 16,
    y + 28,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `${(s.liveRibbon ?? 'Bronze').toUpperCase()} RIBBON · ORDERS ${s.ordersDone ?? 0}/${s.ordersTotal ?? 3}`,
    x + w - 16,
    y + 28,
  );

  // Left Column: Overnight Growth, Loam-Wick Hydrology & Hybrid Ledger
  const col1X = x + 16;
  const col1W = 396;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText('OVERNIGHT TERRACE LEDGER (10 BEDS · 5 SLUICES)', col1X, y + 60);

  let rowY = y + 82;
  drawSummaryRow(ctx, col1X, rowY, col1W, 'Market Earnings Today', `+${s.earnedToday}g`, PALETTE.terracottaDark);
  rowY += 27;
  drawSummaryRow(
    ctx,
    col1X,
    rowY,
    col1W,
    'Overnight Growth',
    `${s.grownCount} beds · ${s.stageUpCount ?? 0} Stage-Ups`,
    PALETTE.sageDark,
  );
  rowY += 27;
  drawSummaryRow(
    ctx,
    col1X,
    rowY,
    col1W,
    'Loam-Wick Seepage ↓',
    s.wickFlowedCols > 0
      ? `${s.wickFlowedCols} sluices · +${s.wickTotalWater}% H2O${s.wickTeaCols > 0 ? ` · ${s.wickTeaCols} Tea` : ''}`
      : 'All sluices dry or dammed',
    PALETTE.waterDark,
  );
  rowY += 27;
  drawSummaryRow(
    ctx,
    col1X,
    rowY,
    col1W,
    'Newly Ripe (Stage 5)',
    s.ripenedNames.length > 0 ? s.ripenedNames.join(', ') : 'Maturing steadily',
    PALETTE.ink,
  );
  rowY += 27;

  if (s.hybridsDiscovered && s.hybridsDiscovered.length > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'New Hybrid Bloom ★', s.hybridsDiscovered.join(', '), PALETTE.lilacDark);
  } else if (s.frostedNames.length > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Frost Damage!', s.frostedNames.join(', '), PALETTE.danger);
  } else if (s.slugNibbled && s.slugNibbled.length > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Silver Slug Nibble!', s.slugNibbled.join(', '), PALETTE.danger);
  } else if (s.slugsWarded > 0) {
    drawSummaryRow(ctx, col1X, rowY, col1W, 'Night Pests Warded', `${s.slugsWarded} bed(s) shielded`, PALETTE.sageDark);
  } else {
    drawSummaryRow(
      ctx,
      col1X,
      rowY,
      col1W,
      'Soil Carryover (Avg)',
      `H2O ${s.avgMoisture ?? 60}% · Soil ${s.avgFertility ?? 75}%`,
      PALETTE.sageDark,
    );
  }

  // Right Column: Tomorrow's Stall Price Board
  const col2X = x + 430;
  const col2W = 280;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`DAWN MARKET BOARD · ${s.nextSeason.toUpperCase()} DAY ${s.nextDay}`, col2X, y + 60);

  const picks = Array.isArray(s.marketPicks) ? s.marketPicks : [];
  for (let i = 0; i < Math.min(4, picks.length); i++) {
    const pick = picks[i];
    const py = y + 68 + i * 36;
    ctx.fillStyle = pick.favored ? '#fff7dc' : '#faf4e6';
    ctx.strokeStyle = pick.favored ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = 1.3;
    roundRectPath(ctx, col2X, py, col2W, 31, 6);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, pick.id, col2X + 18, py + 16, 8.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(pick.name, col2X + 35, py + 20);

    ctx.textAlign = 'right';
    ctx.fillStyle = pick.favored ? PALETTE.terracottaDark : PALETTE.inkSoft;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`${pick.price}g${pick.favored ? ' ▲ IN SEASON' : ''}`, col2X + col2W - 10, py + 20);
  }

  // Dawn Forecast Strip (bottom left)
  const fx = x + 16;
  const fy = y + h - 48;
  const fw = w - 262;
  ctx.fillStyle = s.nextWeather.id === 'heat' || s.nextWeather.id === 'frost' ? '#fce8df' : PALETTE.parchmentDark;
  ctx.strokeStyle = s.nextWeather.id === 'heat' || s.nextWeather.id === 'frost' ? PALETTE.terracotta : PALETTE.parchmentEdge;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, fx, fy, fw, 38, 7);
  ctx.fill();
  ctx.stroke();

  drawWeatherIcon(ctx, s.nextWeather.id, fx + 20, fy + 19, 12);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`Dawn: ${s.nextSeason} Day ${s.nextDay} · ${s.nextWeather.label}`, fx + 40, fy + 15);
  ctx.fillStyle = s.nextWeather.frostRisk ? PALETTE.danger : PALETTE.inkSoft;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText(s.nextWeather.note, fx + 40, fy + 31);

  // Begin Next Morning button (bottom right)
  ctx.fillStyle = PALETTE.sageDark;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13.5px "Trebuchet MS", sans-serif';
  ctx.fillText('Begin Next Morning (Space)', btn.x + btn.w * 0.5, btn.y + 22);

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
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = valueColor;
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w, y);
  ctx.strokeStyle = '#dfd3bd';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x + w, y + 7);
  ctx.stroke();
}
