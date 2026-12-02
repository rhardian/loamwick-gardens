// Renders the right-side Season Calendar panel (12-day forecast grid) and Watering Can / Bed Inspector card.

import { getCropById } from '../data/crops.js';
import { DAYS_PER_SEASON, getSeasonInfo } from '../data/seasons.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { getCalendarDays } from '../sim/calendar.js';
import { getGrowthStage } from '../sim/growth.js';
import { CALENDAR_PANEL, INSPECTOR_PANEL } from '../sim/layout.js';
import { getSoilQuality } from '../sim/soil.js';
import { getTodayWeather } from '../sim/weather.js';
import { roundRectPath } from './drawSky.js';
import { getSeasonTheme, PALETTE } from './palette.js';

export function drawCalendarPanel(ctx, state) {
  const { x, y, w, h } = CALENDAR_PANEL;
  const season = getSeasonInfo(state.seasonIndex);
  const theme = getSeasonTheme(season.id);
  const weather = getTodayWeather(state);

  // Parchment card frame
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // Season banner header
  ctx.fillStyle = theme.bannerBg;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 58, 9);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.bannerText;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`${season.name.toUpperCase()} · YR ${state.year}`, x + w * 0.5, y + 29);
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
  ctx.fillText(`Day ${state.day} of ${DAYS_PER_SEASON} · ${season.subtitle}`, x + w * 0.5, y + 49);

  // Today's weather readout strip
  const wx = x + 12;
  const wy = y + 70;
  const ww = w - 24;
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, wx, wy, ww, 58, 8);
  ctx.fill();
  ctx.stroke();

  drawWeatherIcon(ctx, weather.id, wx + 28, wy + 29, 17);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`Today: ${weather.label}`, wx + 54, wy + 24);
  ctx.fillStyle = weather.frostRisk ? PALETTE.danger : PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(weather.note, wx + 54, wy + 44);

  // Section caption for 12-day calendar grid
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('SEASON CALENDAR & FORECAST', x + 14, y + 148);

  // 4x3 grid of big readable day cells
  const cells = getCalendarDays(state);
  const cellW = 48;
  const cellH = 66;
  const gapX = 6;
  const gapY = 8;
  const gridX = x + 11;
  const gridY = y + 158;

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = gridX + col * (cellW + gapX);
    const cy = gridY + row * (cellH + gapY);

    ctx.fillStyle = cell.isToday
      ? '#fff7dc'
      : cell.isPast
        ? '#e5dbc7'
        : '#fbf6eb';
    ctx.strokeStyle = cell.isToday
      ? PALETTE.terracotta
      : cell.isMarketEvent
        ? PALETTE.gold
        : PALETTE.parchmentEdge;
    ctx.lineWidth = cell.isToday ? 3 : 1.6;
    roundRectPath(ctx, cx, cy, cellW, cellH, 7);
    ctx.fill();
    ctx.stroke();

    // Day number
    ctx.textAlign = 'left';
    ctx.fillStyle = cell.isToday ? PALETTE.terracottaDark : cell.isPast ? PALETTE.inkMuted : PALETTE.ink;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`${cell.day}`, cx + 5, cy + 16);

    // Market/Fair star badge
    if (cell.isMarketEvent) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('★', cx + cellW - 4, cy + 16);
    }

    // Weather forecast icon inside day tile
    ctx.save();
    if (cell.isPast) ctx.globalAlpha = 0.45;
    drawWeatherIcon(ctx, cell.weatherId, cx + cellW * 0.5, cy + 37, 12);
    ctx.restore();

    // TODAY ribbon or event indicator along bottom of tile
    ctx.textAlign = 'center';
    if (cell.isToday) {
      ctx.fillStyle = PALETTE.terracotta;
      roundRectPath(ctx, cx + 3, cy + cellH - 16, cellW - 6, 13, 4);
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

  // Calendar legend footer
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(`★ Day ${season.marketEventDay}: ${season.marketEventLabel}`, x + 14, y + h - 14);

  // Draw the Watering Can + Bed Inspector card right below the calendar
  drawInspectorCard(ctx, state);
}

function drawInspectorCard(ctx, state) {
  const { x, y, w, h } = INSPECTOR_PANEL;
  const tier = getWateringCanTier(state.wateringCan.tier);

  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // Prominent WATERING CAN meter block
  ctx.fillStyle = PALETTE.waterDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 30, 9);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2faff';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`${tier.name.toUpperCase()}`, x + 14, y + 23);
  ctx.textAlign = 'right';
  ctx.fillText(`${state.wateringCan.water} / ${state.wateringCan.capacity}`, x + w - 14, y + 23);

  // Big bright water-level bar
  const barX = x + 14;
  const barY = y + 42;
  const barW = w - 28;
  const barH = 18;
  const ratio = state.wateringCan.capacity > 0
    ? state.wateringCan.water / state.wateringCan.capacity
    : 0;
  ctx.fillStyle = '#26343e';
  roundRectPath(ctx, barX, barY, barW, barH, 6);
  ctx.fill();
  if (ratio > 0) {
    const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    grad.addColorStop(0, PALETTE.water);
    grad.addColorStop(1, PALETTE.waterLight);
    ctx.fillStyle = ratio <= 0.2 ? '#e06c4a' : grad;
    roundRectPath(ctx, barX + 2, barY + 2, (barW - 4) * ratio, barH - 4, 4);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(
    state.wateringCan.water === 0 ? 'EMPTY — CLICK WELL!' : `WATER LEVEL · WELL ${state.wellWater}/${state.wellCapacity}`,
    x + w * 0.5,
    barY + 13,
  );

  // Divider
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 72);
  ctx.lineTo(x + w - 12, y + 72);
  ctx.stroke();

  // Bed Inspector details (hovered bed or nearest unlocked bed)
  const bed = state.beds.find((b) => b.id === state.hoveredBedId && b.unlocked)
    ?? state.beds.find((b) => b.unlocked && b.cropId)
    ?? state.beds[0];

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(`BED #${bed.id + 1} SOIL & CROP`, x + 14, y + 90);

  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  const stage = getGrowthStage(bed);
  const soil = getSoilQuality(bed);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  if (crop) {
    const stageText = stage === 4 ? 'Ripe — Harvest!' : stage === -1 ? 'Frost-Bitten' : `Stage ${stage}/4`;
    ctx.fillText(`${crop.shortName} · ${stageText}`, x + 14, y + 111);
  } else {
    ctx.fillText('Empty Loam — Plant Seed', x + 14, y + 111);
  }

  // Moisture & Fertility readout bars
  drawMiniStatBar(ctx, x + 14, y + 124, w - 28, 'Moisture', Math.round(bed.moisture), PALETTE.water);
  drawMiniStatBar(ctx, x + 14, y + 152, w - 28, `Soil (${soil.label})`, Math.round(bed.fertility), PALETTE.sage);

  ctx.textAlign = 'left';
  ctx.fillStyle = bed.hasCloche ? PALETTE.waterDark : PALETTE.inkMuted;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  const extras = [];
  if (bed.hasCloche) extras.push('Glass Cloche Active');
  if (bed.rotationBonus) extras.push('Rotation Bonus');
  ctx.fillText(extras.length > 0 ? extras.join(' · ') : 'Rotate crops for +12% soil', x + 14, y + 191);
}

function drawMiniStatBar(ctx, x, y, w, label, percent, fillColor) {
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 9);
  ctx.textAlign = 'right';
  ctx.fillText(`${percent}%`, x + w, y + 9);

  ctx.fillStyle = '#ddd0b6';
  roundRectPath(ctx, x, y + 13, w, 9, 4);
  ctx.fill();
  ctx.fillStyle = percent < 30 ? '#d96348' : fillColor;
  if (percent > 0) {
    roundRectPath(ctx, x + 1, y + 14, ((w - 2) * percent) / 100, 7, 3);
    ctx.fill();
  }
}

export function drawWeatherIcon(ctx, weatherId, cx, cy, r = 14) {
  ctx.save();
  ctx.translate(cx, cy);
  if (weatherId === 'sun' || weatherId === 'heat') {
    const isHeat = weatherId === 'heat';
    ctx.strokeStyle = isHeat ? '#d9532b' : '#e09a24';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.58), Math.sin(a) * (r * 0.58));
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = isHeat ? '#f26a36' : '#f7c948';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
  } else if (weatherId === 'cloud') {
    ctx.fillStyle = '#9aaab5';
    ctx.beginPath();
    ctx.arc(-r * 0.28, 2, r * 0.42, 0, Math.PI * 2);
    ctx.arc(r * 0.24, 2, r * 0.38, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.22, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
  } else if (weatherId === 'rain') {
    ctx.fillStyle = '#6c8599';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.12, r * 0.36, 0, Math.PI * 2);
    ctx.arc(r * 0.22, -r * 0.12, r * 0.34, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.34, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.water;
    ctx.lineWidth = 2.2;
    for (const dx of [-r * 0.35, 0, r * 0.35]) {
      ctx.beginPath();
      ctx.moveTo(dx, r * 0.28);
      ctx.lineTo(dx - 2, r * 0.8);
      ctx.stroke();
    }
  } else if (weatherId === 'frost') {
    ctx.strokeStyle = '#4e96c9';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
      ctx.stroke();
    }
    ctx.fillStyle = '#dff3ff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
