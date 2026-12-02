// Draws the top status ribbon, bottom 1-5 hotbar, toast notifications, and pause overlay.

import { getCropById } from '../data/crops.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { getDaylightLabel } from '../sim/calendar.js';
import { HOTBAR_PANEL } from '../sim/layout.js';
import { TOOLS } from '../ui/hotbar.js';
import { drawCropIcon } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function getTopBarButtons() {
  return {
    endDay: { x: 742, y: 10, w: 136, h: 36 },
    shop: { x: 886, y: 10, w: 92, h: 36 },
    almanac: { x: 986, y: 10, w: 108, h: 36 },
    mute: { x: 1102, y: 10, w: 80, h: 36 },
    pause: { x: 1190, y: 10, w: 80, h: 36 },
  };
}

export function getHotbarSlotRects() {
  const rects = [];
  const slotW = 136;
  const slotH = 58;
  const gap = 12;
  const totalW = TOOLS.length * slotW + (TOOLS.length - 1) * gap;
  const startX = HOTBAR_PANEL.x + (HOTBAR_PANEL.w - totalW) * 0.5;
  const y = HOTBAR_PANEL.y + 7;
  for (let i = 0; i < TOOLS.length; i++) {
    rects.push({ index: i, x: startX + i * (slotW + gap), y, w: slotW, h: slotH });
  }
  return rects;
}

export function drawTopHud(ctx, state) {
  const buttons = getTopBarButtons();

  // Top wood-and-parchment bar
  ctx.fillStyle = '#3f3026';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 54, 1280, 3);

  // Title emblem
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, 12, 9, 224, 38, 9);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
  ctx.fillText('LOAMWICK GARDENS', 24, 34);

  // Gold Coins pill
  drawMetricPill(ctx, 246, 10, 114, 36, 'GOLD', `${state.coins}g`, PALETTE.gold);

  // Garden Fair Score pill
  drawMetricPill(ctx, 368, 10, 122, 36, 'FAIR', `★ ${state.fairScore}`, PALETTE.lilac);

  // Smooth daylight progress bar
  const dlX = 500;
  const dlY = 12;
  const dlW = 232;
  const dlH = 32;
  ctx.fillStyle = '#2a2019';
  ctx.strokeStyle = '#6e5746';
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, dlX, dlY, dlW, dlH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = state.timeOfDay > 0.72 ? PALETTE.lilac : PALETTE.gold;
  const fillW = Math.max(12, Math.round((dlW - 6) * Math.min(1, state.timeOfDay)));
  roundRectPath(ctx, dlX + 3, dlY + 3, fillW, dlH - 6, 5);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`☀ ${getDaylightLabel(state.timeOfDay)}`, dlX + dlW * 0.5, dlY + 21);

  // Action buttons
  drawTopButton(ctx, buttons.endDay, 'End Day (Space)', PALETTE.terracotta);
  drawTopButton(ctx, buttons.shop, 'Shop (B)', state.modal === 'shop' ? PALETTE.gold : PALETTE.sageDark);
  drawTopButton(ctx, buttons.almanac, 'Almanac (H)', state.modal === 'almanac' ? PALETTE.gold : PALETTE.lilacDark);
  drawTopButton(ctx, buttons.mute, state.muted ? 'Muted' : 'Audio (M)', '#594a40');
  drawTopButton(ctx, buttons.pause, state.paused ? 'Resume' : 'Pause (P)', state.paused ? PALETTE.terracotta : '#594a40');
}

export function drawHotbar(ctx, state) {
  // Bottom panel backdrop
  ctx.fillStyle = '#3d2f25';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, HOTBAR_PANEL.x, HOTBAR_PANEL.y, HOTBAR_PANEL.w, HOTBAR_PANEL.h, 12);
  ctx.fill();
  ctx.stroke();

  const slots = getHotbarSlotRects();
  const tier = getWateringCanTier(state.wateringCan.tier);

  for (const slot of slots) {
    const tool = TOOLS[slot.index];
    const active = state.selectedTool === slot.index;

    ctx.fillStyle = active ? '#fff6de' : PALETTE.parchmentDark;
    ctx.strokeStyle = active ? PALETTE.terracotta : PALETTE.ink;
    ctx.lineWidth = active ? 3.2 : 1.8;
    roundRectPath(ctx, slot.x, slot.y, slot.w, slot.h, 9);
    ctx.fill();
    ctx.stroke();

    // Hotkey badge 1-5
    ctx.fillStyle = active ? PALETTE.terracotta : PALETTE.inkSoft;
    roundRectPath(ctx, slot.x + 5, slot.y + 5, 19, 19, 5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${slot.index + 1}`, slot.x + 14.5, slot.y + 19);

    // Tool name & dynamic sublabel
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(tool.label, slot.x + 30, slot.y + 21);

    if (slot.index === 0) {
      // Watering can mini fill bar inside slot 1
      const ratio = state.wateringCan.capacity > 0
        ? state.wateringCan.water / state.wateringCan.capacity
        : 0;
      ctx.fillStyle = '#2d3b45';
      roundRectPath(ctx, slot.x + 30, slot.y + 30, 94, 10, 4);
      ctx.fill();
      ctx.fillStyle = ratio <= 0.2 ? '#e06c4a' : PALETTE.waterLight;
      if (ratio > 0) {
        roundRectPath(ctx, slot.x + 31, slot.y + 31, 92 * ratio, 8, 3);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(`${tier.name} (${state.wateringCan.water}/${state.wateringCan.capacity})`, slot.x + 30, slot.y + 52);
    } else if (slot.index === 1) {
      const crop = getCropById(state.selectedSeedId);
      const count = state.seeds[state.selectedSeedId] ?? 0;
      drawCropIcon(ctx, state.selectedSeedId, slot.x + 40, slot.y + 40, 8);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText(`${crop ? crop.shortName : 'None'} x${count}`, slot.x + 54, slot.y + 44);
    } else if (slot.index === 2) {
      const totalHarvest = Object.values(state.harvest).reduce((sum, n) => sum + (n ?? 0), 0);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText(`Basket: ${totalHarvest} ripe`, slot.x + 30, slot.y + 43);
    } else if (slot.index === 3) {
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText(`Compost x${state.supplies.compost}`, slot.x + 30, slot.y + 43);
    } else if (slot.index === 4) {
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText(`Cloches x${state.supplies.cloche}`, slot.x + 30, slot.y + 43);
    }
  }

  // Controls hint strip left & right of hotbar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d9ccb6';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('WASD / Arrows: Walk', 18, 748);
  ctx.fillText('Click Bed: Use Tool', 18, 770);

  ctx.textAlign = 'right';
  ctx.fillText('1-5 Tools · Q/E Seed', 1262, 748);
  ctx.fillText('F8 Next Day · B Shop', 1262, 770);
}

export function drawToastBanner(ctx, state) {
  if (!state.toast || state.toast.timer <= 0 || !state.toast.text) return;
  const alpha = Math.min(1, state.toast.timer / 0.6);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  const tw = Math.min(680, ctx.measureText(state.toast.text).width + 32);
  const bx = 637 - tw * 0.5;
  const by = 672;
  ctx.fillStyle = state.toast.kind === 'warn' ? '#8c3726' : '#3a2b22';
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 2;
  roundRectPath(ctx, bx, by, tw, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff9ee';
  ctx.fillText(state.toast.text, 637, by + 19);
  ctx.restore();
}

export function getPauseMenuButtons() {
  return {
    resume: { x: 515, y: 392, w: 118, h: 38 },
    reset: { x: 647, y: 392, w: 118, h: 38 },
  };
}

export function drawPauseOverlay(ctx, state) {
  if (!state.paused) return;
  const btns = getPauseMenuButtons();
  ctx.save();
  ctx.fillStyle = 'rgba(28, 20, 14, 0.58)';
  ctx.fillRect(0, 56, 1280, 744);
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 464, 298, 352, 160, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText('GARDEN PAUSED', 640, 348);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('Press P to resume or start a fresh allotment', 640, 376);

  drawTopButton(ctx, btns.resume, 'Resume (P)', PALETTE.sageDark);
  drawTopButton(ctx, btns.reset, 'New Game', PALETTE.terracotta);
  ctx.restore();
}

function drawMetricPill(ctx, x, y, w, h, label, value, accent) {
  ctx.fillStyle = '#2a2019';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ccbba4';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(label, x + 10, y + 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText(value, x + w - 10, y + 24);
}

function drawTopButton(ctx, rect, label, bgColor) {
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + 23);
}
