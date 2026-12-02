// Renders the garden ground, gravel paths, picket perimeter, seasonal foliage, and crisp daylight mood.

import { getSeasonInfo } from '../data/seasons.js';
import { BED_SLOTS, GARDEN_BOUNDS } from '../sim/layout.js';
import { getTodayWeather } from '../sim/weather.js';
import { getSeasonTheme, PALETTE } from './palette.js';

export function drawGardenBackdrop(ctx, state, elapsed) {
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

  // Clean alternating meadow turf bands for warm storybook depth
  ctx.fillStyle = theme.grassPatch;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 15; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillRect(x + col * 54, y + row * 56, 54, 56);
      }
    }
  }

  // Seasonal perimeter wildflowers & tufts
  drawMeadowTufts(ctx, x, y, w, h, theme, elapsed);

  // Clean gravel walkways & avenues framing the 8 raised beds
  drawGravelPath(ctx, x + 24, y + 124, w - 48, 72, theme);
  drawGravelPath(ctx, x + 28, y + 372, w - 56, 46, theme);
  drawGravelPath(ctx, x + 28, y + 586, w - 56, 46, theme);
  for (let col = 0; col < 3; col++) {
    const gapX = BED_SLOTS[col].x + BED_SLOTS[col].w + 2;
    drawGravelPath(ctx, gapX, y + 186, 22, 412, theme);
  }

  drawSteppingStones(ctx, 344, 214, theme);
  drawSteppingStones(ctx, 634, 208, theme);
  drawSteppingStones(ctx, 922, 214, theme);

  drawPerimeterFence(ctx, x, y, w, h, theme, season.id === 'winter');

  ctx.restore();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.stroke();
}

export function drawDaylightOverlay(ctx, state) {
  const season = getSeasonInfo(state.seasonIndex);
  const theme = getSeasonTheme(season.id);
  const weather = getTodayWeather(state);
  const { x, y, w, h } = GARDEN_BOUNDS;

  ctx.save();
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.clip();

  // Flat clean seasonal atmosphere wash (crisp silhouette contrast, zero muddiness)
  ctx.fillStyle = theme.ambientTint;
  ctx.fillRect(x, y, w, h);

  if (weather.id === 'heat') {
    ctx.fillStyle = 'rgba(255, 198, 96, 0.11)';
    ctx.fillRect(x, y, w, h);
  } else if (weather.id === 'rain') {
    ctx.fillStyle = 'rgba(46, 78, 108, 0.14)';
    ctx.fillRect(x, y, w, h);
  } else if (weather.id === 'frost') {
    // Crisp frosted ice border frame inside viewport edges
    ctx.strokeStyle = 'rgba(220, 244, 255, 0.55)';
    ctx.lineWidth = 14;
    roundRectPath(ctx, x + 7, y + 7, w - 14, h - 14, 10);
    ctx.stroke();
  }

  // Smooth golden-hour to dusk-lilac progression across the day
  if (state.timeOfDay > 0.62) {
    const duskT = Math.min(1, (state.timeOfDay - 0.62) / 0.38);
    ctx.fillStyle = duskT < 0.5
      ? `rgba(224, 134, 62, ${(duskT * 0.18).toFixed(3)})`
      : `rgba(88, 66, 122, ${((duskT - 0.3) * 0.28).toFixed(3)})`;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

function drawGravelPath(ctx, x, y, w, h, theme) {
  ctx.fillStyle = theme.pathBase;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();

  ctx.strokeStyle = theme.pathPebble;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, 8);
  ctx.stroke();

  // Subtle sparse flagstone accents
  ctx.fillStyle = theme.pathPebble;
  const cols = Math.floor(w / 56);
  const rows = Math.floor(h / 36);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = x + 16 + c * 56 + ((r * 13) % 14);
      const py = y + 10 + r * 36 + ((c * 7) % 10);
      ctx.fillRect(px, py, 8, 4);
    }
  }
}

function drawSteppingStones(ctx, cx, cy, theme) {
  ctx.fillStyle = theme.pathPebble;
  ctx.strokeStyle = 'rgba(52, 39, 31, 0.24)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(cx + i * 24, cy + (i === 0 ? 4 : 0), 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMeadowTufts(ctx, x, y, w, h, theme, elapsed) {
  const sway = Math.sin(elapsed * 2.2) * 1.2;
  const spots = [
    [32, 40], [180, 32], [430, 34], [740, 38], [56, 210], [728, 210],
    [30, 420], [748, 420], [42, 622], [380, 628], [734, 622],
  ];
  for (let i = 0; i < spots.length; i++) {
    const gx = x + spots[i][0];
    const gy = y + spots[i][1];
    ctx.fillStyle = theme.grassHighlight;
    ctx.fillRect(gx, gy, 3, 7);
    ctx.fillRect(gx + 4 + sway * 0.4, gy + 1, 3, 6);
    if (i % 2 === 0) {
      ctx.fillStyle = theme.flowerAccent;
      ctx.beginPath();
      ctx.arc(gx + 3, gy - 1, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPerimeterFence(ctx, x, y, w, h, theme, isWinter) {
  const corners = [
    [x + 16, y + 18], [x + w - 16, y + 18],
    [x + 16, y + h - 16], [x + w - 16, y + h - 16],
    [x + 448, y + 16], [x + 812, y + 16],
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
  for (let px = x + 16; px < x + w - 12; px += 46) {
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
