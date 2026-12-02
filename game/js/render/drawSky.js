// Renders the garden ground, stone/gravel footpaths, picket perimeter, seasonal flora, and daylight mood.

import { getSeasonInfo } from '../data/seasons.js';
import { BED_SLOTS, GARDEN_BOUNDS } from '../sim/layout.js';
import { getTodayWeather } from '../sim/weather.js';
import { getSeasonTheme, PALETTE } from './palette.js';

export function drawGardenBackdrop(ctx, state, elapsed) {
  const season = getSeasonInfo(state.seasonIndex);
  const theme = getSeasonTheme(season.id);
  const { x, y, w, h } = GARDEN_BOUNDS;

  // Outer matte frame behind the three panels
  ctx.fillStyle = '#332820';
  ctx.fillRect(0, 0, 1280, 800);

  // Garden meadow base
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.clip();

  ctx.fillStyle = theme.grassBase;
  ctx.fillRect(x, y, w, h);

  // Subtle checkerboard meadow texture patches for handcrafted warmth
  ctx.fillStyle = theme.grassPatch;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 15; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillRect(x + col * 54, y + row * 56, 54, 56);
      }
    }
  }

  // Small grass tufts & seasonal wildflowers around borders
  drawMeadowTufts(ctx, x, y, w, h, theme, elapsed);

  // Gravel walkways: courtyard plaza + avenue between raised bed rows
  drawGravelPath(ctx, x + 24, y + 124, w - 48, 72, theme);
  drawGravelPath(ctx, x + 28, y + 372, w - 56, 46, theme);
  drawGravelPath(ctx, x + 28, y + 586, w - 56, 46, theme);
  for (let col = 0; col < 3; col++) {
    const gapX = BED_SLOTS[col].x + BED_SLOTS[col].w + 2;
    drawGravelPath(ctx, gapX, y + 186, 22, 412, theme);
  }

  // Stepping stones leading to well, stall, and compost bin
  drawSteppingStones(ctx, 344, 214, theme);
  drawSteppingStones(ctx, 634, 208, theme);
  drawSteppingStones(ctx, 922, 214, theme);

  // Cozy wooden garden border fence & hedgerow tufts
  drawPerimeterFence(ctx, x, y, w, h, theme, season.id === 'winter');

  ctx.restore();

  // Crisp garden viewport border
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

  // Seasonal color wash
  ctx.fillStyle = theme.ambientTint;
  ctx.fillRect(x, y, w, h);

  // Warm sunbeams in Sunny/Heatwave summer & spring
  if (weather.id === 'sun' || weather.id === 'heat') {
    const grad = ctx.createLinearGradient(x, y, x + w * 0.7, y + h * 0.7);
    grad.addColorStop(0, weather.id === 'heat' ? 'rgba(255, 200, 92, 0.16)' : 'rgba(255, 240, 185, 0.11)');
    grad.addColorStop(1, 'rgba(255, 240, 185, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  } else if (weather.id === 'rain') {
    ctx.fillStyle = 'rgba(42, 72, 102, 0.14)';
    ctx.fillRect(x, y, w, h);
  } else if (weather.id === 'frost') {
    const frostGrad = ctx.createRadialGradient(
      x + w * 0.5, y + h * 0.5, w * 0.25,
      x + w * 0.5, y + h * 0.5, w * 0.65,
    );
    frostGrad.addColorStop(0, 'rgba(220, 244, 255, 0)');
    frostGrad.addColorStop(1, 'rgba(186, 224, 250, 0.28)');
    ctx.fillStyle = frostGrad;
    ctx.fillRect(x, y, w, h);
  }

  // Smooth golden-hour to dusk-lilac progression across timeOfDay
  if (state.timeOfDay > 0.62) {
    const duskT = Math.min(1, (state.timeOfDay - 0.62) / 0.38);
    ctx.fillStyle = duskT < 0.5
      ? `rgba(224, 134, 62, ${(duskT * 0.22).toFixed(3)})`
      : `rgba(88, 66, 122, ${((duskT - 0.3) * 0.32).toFixed(3)})`;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

function drawGravelPath(ctx, x, y, w, h, theme) {
  ctx.fillStyle = theme.pathBase;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();

  ctx.fillStyle = theme.pathPebble;
  const cols = Math.floor(w / 24);
  const rows = Math.floor(h / 20);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = x + 8 + c * 24 + ((r * 7) % 9);
      const py = y + 6 + r * 20 + ((c * 5) % 7);
      ctx.fillRect(px, py, 5, 3);
    }
  }
}

function drawSteppingStones(ctx, cx, cy, theme) {
  ctx.fillStyle = theme.pathPebble;
  ctx.strokeStyle = 'rgba(52, 39, 31, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(cx + i * 24, cy + (i === 0 ? 4 : 0), 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMeadowTufts(ctx, x, y, w, h, theme, elapsed) {
  const sway = Math.sin(elapsed * 2.2) * 1.4;
  for (let i = 0; i < 28; i++) {
    const gx = x + 22 + ((i * 89) % (w - 44));
    const gy = y + 24 + ((i * 53) % (h - 48));
    ctx.fillStyle = theme.grassHighlight;
    ctx.fillRect(gx, gy, 3, 7);
    ctx.fillRect(gx + 4 + sway * 0.4, gy + 1, 3, 6);
    if (i % 4 === 0) {
      ctx.fillStyle = theme.flowerAccent;
      ctx.beginPath();
      ctx.arc(gx + 3, gy - 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPerimeterFence(ctx, x, y, w, h, theme, isWinter) {
  // Hedge bushes along corners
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

  // Timber rail posts along top and bottom border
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
