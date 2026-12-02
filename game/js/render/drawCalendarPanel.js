// Renders the right-side Season Calendar (with live forecast alert) and Watering Can / Trade-off Inspector card.

import { getCropById } from '../data/crops.js';
import { DAYS_PER_SEASON, getSeasonInfo } from '../data/seasons.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { getCalendarDays } from '../sim/calendar.js';
import { evaluateForecastAlerts } from '../sim/frostRisk.js';
import { getGrowthStage } from '../sim/growth.js';
import { CALENDAR_PANEL, INSPECTOR_PANEL } from '../sim/layout.js';
import { getSoilQuality } from '../sim/soil.js';
import { computeBedActionPreview } from '../sim/tradeoffPreview.js';
import { getTodayWeather } from '../sim/weather.js';
import { roundRectPath } from './drawSky.js';
import { getSeasonTheme, PALETTE } from './palette.js';
import { drawHerbariumCard } from './parchmentFrame.js';
import { drawWeatherIcon } from './weatherIcons.js';

export function drawCalendarPanel(ctx, state) {
  const { x, y, w, h } = CALENDAR_PANEL;
  const season = getSeasonInfo(state.seasonIndex);
  const theme = getSeasonTheme(season.id);
  const weather = getTodayWeather(state);
  const alert = evaluateForecastAlerts(state);

  drawHerbariumCard(ctx, x, y, w, h, 12);

  // Season banner header
  ctx.fillStyle = theme.bannerBg;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 48, 9);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.bannerText;
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText(`${season.name.toUpperCase()} · YR ${state.year}`, x + w * 0.5, y + 25);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
  ctx.fillText(`Day ${state.day} of ${DAYS_PER_SEASON} · ${season.subtitle}`, x + w * 0.5, y + 42);

  // Compact Today + Upcoming Alert strip
  const wx = x + 10;
  const wy = y + 57;
  const ww = w - 20;
  const alertBg = alert.severity === 'danger' ? '#fce5de' : alert.severity === 'warn' ? '#fdf1d8' : PALETTE.parchmentDark;
  const alertBorder = alert.severity === 'danger' ? PALETTE.danger : alert.severity === 'warn' ? PALETTE.terracotta : PALETTE.parchmentEdge;
  ctx.fillStyle = alertBg;
  ctx.strokeStyle = alertBorder;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, wx, wy, ww, 48, 8);
  ctx.fill();
  ctx.stroke();

  drawWeatherIcon(ctx, weather.id, wx + 22, wy + 24, 14);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`Today: ${weather.label}`, wx + 43, wy + 19);

  ctx.fillStyle = alert.severity === 'danger' ? PALETTE.danger : alert.severity === 'warn' ? PALETTE.terracottaDark : PALETTE.sageDark;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText(alert.headline, wx + 43, wy + 37);

  // 4x3 grid of crisp readable day cells
  const cells = getCalendarDays(state);
  const cellW = 48;
  const cellH = 66;
  const gapX = 6;
  const gapY = 6;
  const gridX = x + 11;
  const gridY = y + 114;

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = gridX + col * (cellW + gapX);
    const cy = gridY + row * (cellH + gapY);

    ctx.fillStyle = cell.isToday ? '#fff7dc' : cell.isPast ? '#e5dbc7' : '#fbf6eb';
    ctx.strokeStyle = cell.isToday ? PALETTE.terracotta : cell.isMarketEvent ? PALETTE.gold : PALETTE.parchmentEdge;
    ctx.lineWidth = cell.isToday ? 2.8 : 1.4;
    roundRectPath(ctx, cx, cy, cellW, cellH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = cell.isToday ? PALETTE.terracottaDark : cell.isPast ? PALETTE.inkMuted : PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${cell.day}`, cx + 5, cy + 15);

    if (cell.isMarketEvent) {
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'right';
      ctx.fillText('★', cx + cellW - 4, cy + 15);
    }

    ctx.save();
    if (cell.isPast) ctx.globalAlpha = 0.45;
    drawWeatherIcon(ctx, cell.weatherId, cx + cellW * 0.5, cy + 36, 11.5);
    ctx.restore();

    ctx.textAlign = 'center';
    if (cell.isToday) {
      ctx.fillStyle = PALETTE.terracotta;
      roundRectPath(ctx, cx + 3, cy + cellH - 15, cellW - 6, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#fff9ee';
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText('TODAY', cx + cellW * 0.5, cy + cellH - 6);
    } else if (cell.isMarketEvent) {
      ctx.fillStyle = PALETTE.terracottaDark;
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText(season.id === 'winter' ? 'FAIR' : 'MKT', cx + cellW * 0.5, cy + cellH - 5);
    }
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText(`★ Day ${season.marketEventDay}: ${season.marketEventLabel} (+25%)`, x + 12, y + h - 10);

  drawInspectorCard(ctx, state);
}

function drawInspectorCard(ctx, state) {
  const { x, y, w, h } = INSPECTOR_PANEL;
  const tier = getWateringCanTier(state.wateringCan.tier);

  drawHerbariumCard(ctx, x, y, w, h, 12);

  // Watering Can Header
  ctx.fillStyle = PALETTE.waterDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 25, 8);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2faff';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(tier.name.toUpperCase(), x + 12, y + 20);
  ctx.textAlign = 'right';
  ctx.fillText(`${state.wateringCan.water} / ${state.wateringCan.capacity}`, x + w - 12, y + 20);

  // Bright cerulean Water Meter Bar
  const barX = x + 11;
  const barY = y + 32;
  const barW = w - 22;
  const barH = 18;
  const ratio = state.wateringCan.capacity > 0 ? state.wateringCan.water / state.wateringCan.capacity : 0;
  ctx.fillStyle = '#26343e';
  roundRectPath(ctx, barX, barY, barW, barH, 5);
  ctx.fill();
  if (ratio > 0) {
    ctx.fillStyle = ratio <= 0.2 ? '#e06c4a' : PALETTE.water;
    roundRectPath(ctx, barX + 2, barY + 2, (barW - 4) * ratio, barH - 4, 3);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  const waterText = state.wateringCan.water === 0
    ? 'EMPTY — CLICK WELL!'
    : `CAN ${state.wateringCan.water}/${state.wateringCan.capacity} · WELL ${state.wellWater}/${state.wellCapacity}`;
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#1d2830';
  ctx.strokeText(waterText, x + w * 0.5, barY + 13);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(waterText, x + w * 0.5, barY + 13);

  // Active Bed Soil & Growth Readout
  const bed = state.beds.find((b) => b.id === state.hoveredBedId && b.unlocked)
    ?? state.beds.find((b) => b.unlocked && b.cropId)
    ?? state.beds[0];

  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  const stage = getGrowthStage(bed);
  const soil = getSoilQuality(bed);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  const bedTitle = crop
    ? `Bed #${bed.id + 1}: ${crop.shortName} · ${stage === 4 ? 'RIPE!' : stage === -1 ? 'FROST' : `S${stage}/4`}`
    : `Bed #${bed.id + 1}: Empty Loam`;
  ctx.fillText(bedTitle, x + 11, y + 68);

  // Compact side-by-side H2O & Soil bars
  const halfW = (w - 30) * 0.5;
  drawCompactBar(ctx, x + 11, y + 74, halfW, 'H2O', Math.round(bed.moisture), PALETTE.water);
  drawCompactBar(ctx, x + 19 + halfW, y + 74, halfW, soil.label.split(' ')[0], Math.round(bed.fertility), PALETTE.sage);

  // Quantified Before -> After Trade-off Preview Box!
  const preview = computeBedActionPreview(state, bed);
  const px = x + 10;
  const py = y + 108;
  const pw = w - 20;
  const ph = 66;
  ctx.fillStyle = preview.tone === 'water' ? '#e7f5fe' : preview.tone === 'warn' ? '#fce7df' : '#eef6e5';
  ctx.strokeStyle = preview.tone === 'water' ? PALETTE.water : preview.tone === 'warn' ? PALETTE.danger : PALETTE.sageDark;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, px, py, pw, ph, 7);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText(preview.title, px + 8, py + 16);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(preview.line1, px + 8, py + 36);

  ctx.fillStyle = preview.tone === 'warn' ? PALETTE.danger : PALETTE.sageDark;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(preview.line2, px + 8, py + 55);
}

function drawCompactBar(ctx, x, y, w, label, percent, fillColor) {
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 9);
  ctx.textAlign = 'right';
  ctx.fillText(`${percent}%`, x + w, y + 9);

  ctx.fillStyle = '#ddd0b6';
  roundRectPath(ctx, x, y + 13, w, 8, 4);
  ctx.fill();
  ctx.fillStyle = percent < 30 ? '#d96348' : fillColor;
  if (percent > 0) {
    roundRectPath(ctx, x + 1, y + 14, ((w - 2) * percent) / 100, 6, 3);
    ctx.fill();
  }
}
