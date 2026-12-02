// Renders the garden ground, gravel paths around all 10 beds (5x2), picket perimeter, and crisp daylight mood.

import { getSeasonInfo } from '../data/seasons.js';
import { BED_SLOTS, GARDEN_BOUNDS } from '../sim/layout.js';
import { getTodayWeather } from '../sim/weather.js';
import { getSeasonTheme, PALETTE } from './palette.js';

export function drawGardenBackdrop(ctx, state) {
  const season = getSeasonInfo(state.seasonIndex);
  const theme = getSeasonTheme(season.id);
  const { x, y, w, h } = GARDEN_BOUNDS;

  ctx.fillStyle = '#332820';
  ctx.fillRect(0, 0, 1280, 800);

  ctx.save();
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.clip();

  ctx.fillStyle = theme.grassBase;
  ctx.fillRect(x, y, w, h);

  // Clean gravel walkways & avenues framing the 5x2 raised beds
  drawGravelPath(ctx, x + 18, y + 124, w - 36, 72, theme);
  drawGravelPath(ctx, x + 20, y + 368, w - 40, 48, theme);
  drawGravelPath(ctx, x + 20, y + 584, w - 40, 46, theme);
  for (let col = 0; col < 4; col++) {
    const gapX = BED_SLOTS[col].x + BED_SLOTS[col].w + 1;
    drawGravelPath(ctx, gapX, y + 186, 12, 412, theme);
  }

  drawPerimeterFence(ctx, x, y, w, h, theme, season.id === 'winter');

  ctx.restore();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.stroke();
}

export function drawDaylightOverlay(ctx, state) {
  const weather = getTodayWeather(state);
  const { x, y, w, h } = GARDEN_BOUNDS;

  ctx.save();
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.clip();

  if (weather.id === 'heat') {
    ctx.fillStyle = 'rgba(255, 198, 96, 0.08)';
    ctx.fillRect(x, y, w, h);
  } else if (weather.id === 'rain') {
    ctx.fillStyle = 'rgba(46, 78, 108, 0.13)';
    ctx.fillRect(x, y, w, h);
  } else if (weather.id === 'frost') {
    ctx.strokeStyle = '#d6effc';
    ctx.lineWidth = 8;
    roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 12);
    ctx.stroke();
  }

  // Smooth dusk-lilac progression across late dusk
  if (state.timeOfDay > 0.72) {
    const duskT = Math.min(1, (state.timeOfDay - 0.72) / 0.28);
    ctx.fillStyle = `rgba(88, 66, 122, ${(duskT * 0.2).toFixed(3)})`;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

function drawGravelPath(ctx, x, y, w, h, theme) {
  ctx.fillStyle = theme.pathBase;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();

  ctx.strokeStyle = theme.pathPebble;
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, 6);
  ctx.stroke();
}

function drawPerimeterFence(ctx, x, y, w, h, theme, isWinter) {
  const corners = [
    [x + 16, y + 18], [x + w - 16, y + 18],
    [x + 16, y + h - 16], [x + w - 16, y + h - 16],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = theme.hedgeBase;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.hedgeHighlight;
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 5, 13, 0, Math.PI * 2);
    ctx.fill();
    if (isWinter) {
      ctx.fillStyle = '#edf7ff';
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 12, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = theme.flowerAccent;
      ctx.beginPath();
      ctx.arc(cx + 5, cy - 3, 3.5, 0, Math.PI * 2);
      ctx.arc(cx - 7, cy + 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 8, y + 6, w - 16, 6);
  ctx.fillRect(x + 8, y + h - 12, w - 16, 6);
  for (let px = x + 20; px < x + w - 16; px += 92) {
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(px, y + 2, 10, 14);
    ctx.fillRect(px, y + h - 16, 10, 14);
    if (isWinter) {
      ctx.fillStyle = '#f2f9ff';
      ctx.fillRect(px - 1, y + 1, 12, 4);
      ctx.fillRect(px - 1, y + h - 17, 12, 4);
    }
  }
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
