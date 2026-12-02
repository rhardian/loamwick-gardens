// Compact Market Stall & Shop modal positioned cleanly so surrounding raised beds stay visible.

import { getAllCrops } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { SUPPLY_ITEMS, WATERING_CANS } from '../data/shopItems.js';
import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { buySeedPacket, buySupplyOrUpgrade, getNextBedCost, sellAllHarvest } from '../sim/economy.js';
import { pointInRect } from '../sim/layout.js';

export const SHOP_MODAL_RECT = { x: 286, y: 74, w: 702, h: 374 };

export function getShopHitRegions(state) {
  const { x, y, w, h } = SHOP_MODAL_RECT;
  const closeBtn = { x: x + w - 84, y: y + 10, w: 72, h: 28 };
  const sellBtn = { x: x + w - 238, y: y + 10, w: 146, h: 28 };

  const crops = getAllCrops();
  const seedButtons = [];
  const colW = 212;
  const rowH = 54;
  for (let i = 0; i < crops.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    seedButtons.push({
      cropId: crops[i].id,
      x: x + 16 + col * (colW + 10),
      y: y + 66 + row * (rowH + 8),
      w: colW,
      h: rowH,
    });
  }

  const supplyButtons = [];
  const rightX = x + 462;
  const supplyW = 224;
  const entries = [
    ...SUPPLY_ITEMS.map((item) => ({ id: item.id, name: item.name, cost: item.id === 'expand_bed' ? getNextBedCost(state) : item.cost, note: item.summary })),
    { id: 'can_upgrade', name: getNextCanLabel(state), cost: getNextCanCost(state), note: 'Larger capacity & splash mist' },
  ];
  for (let i = 0; i < entries.length; i++) {
    supplyButtons.push({
      ...entries[i],
      x: rightX,
      y: y + 66 + i * 68,
      w: supplyW,
      h: 60,
    });
  }

  return { closeBtn, sellBtn, seedButtons, supplyButtons, modalRect: { x, y, w, h } };
}

export function drawShopModal(ctx, state) {
  if (state.modal !== 'shop') return;
  const { x, y, w, h } = SHOP_MODAL_RECT;
  const regions = getShopHitRegions(state);
  const season = getSeasonInfo(state.seasonIndex);

  ctx.save();
  // Soft shadow behind floating shop ledger (leaves lower beds completely visible!)
  ctx.fillStyle = 'rgba(24, 16, 10, 0.38)';
  roundRectPath(ctx, x + 6, y + 8, w, h, 14);
  ctx.fill();

  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Header strip
  ctx.fillStyle = PALETTE.terracotta;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 42, 11);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText(`LOAMWICK MARKET STALL · ${season.name.toUpperCase()}`, x + 16, y + 30);

  // Quick Sell & Close buttons
  drawButton(ctx, regions.sellBtn, 'Sell All Harvest', PALETTE.gold, PALETTE.ink);
  drawButton(ctx, regions.closeBtn, 'Close (B)', '#4a382c', '#fffaf0');

  // Column captions
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('SEED PACKETS (x2 PER BUY · ★ FAVOURED THIS SEASON)', x + 18, y + 60);
  ctx.fillText('SUPPLIES & UPGRADES', x + 464, y + 60);

  // Seed cards (2 columns)
  const crops = getAllCrops();
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const btn = regions.seedButtons[i];
    const packCost = crop.seedCost * 2;
    const canAfford = state.coins >= packCost;
    const favored = crop.favoredSeasons.includes(season.id);

    ctx.fillStyle = favored ? '#fff8e2' : '#faf4e6';
    ctx.strokeStyle = favored ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = favored ? 2.2 : 1.4;
    roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, btn.x + 22, btn.y + 28, 12);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`${crop.shortName}${favored ? ' ★' : ''}`, btn.x + 42, btn.y + 20);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '11px "Trebuchet MS", sans-serif';
    const meta = crop.regrowDays > 0
      ? `${crop.daysToMature}d · regrows ${crop.regrowDays}d`
      : `${crop.daysToMature}d · sells ~${crop.basePrice}g`;
    ctx.fillText(meta, btn.x + 42, btn.y + 39);

    // Price pill
    ctx.fillStyle = canAfford ? PALETTE.sageDark : '#b8ad99';
    roundRectPath(ctx, btn.x + btn.w - 50, btn.y + 13, 42, 26, 6);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${packCost}g`, btn.x + btn.w - 29, btn.y + 30);
  }

  // Supplies & Upgrades column
  for (const btn of regions.supplyButtons) {
    const maxed = btn.cost === null;
    const canAfford = !maxed && state.coins >= btn.cost;

    ctx.fillStyle = maxed ? '#e8dfd0' : '#faf4e6';
    ctx.strokeStyle = PALETTE.parchmentEdge;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(btn.name, btn.x + 10, btn.y + 22);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '11px "Trebuchet MS", sans-serif';
    ctx.fillText(btn.note.slice(0, 31), btn.x + 10, btn.y + 42);

    ctx.fillStyle = maxed ? '#948977' : canAfford ? PALETTE.terracotta : '#b8ad99';
    roundRectPath(ctx, btn.x + btn.w - 54, btn.y + 16, 46, 28, 6);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(maxed ? 'MAX' : `${btn.cost}g`, btn.x + btn.w - 31, btn.y + 34);
  }

  ctx.restore();
}

export function handleShopClick(state, px, py, callbacks) {
  const regions = getShopHitRegions(state);
  if (pointInRect(px, py, regions.closeBtn) || !pointInRect(px, py, regions.modalRect)) {
    state.modal = null;
    return true;
  }
  if (pointInRect(px, py, regions.sellBtn)) {
    const res = sellAllHarvest(state);
    callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'coin' : 'warn');
    return true;
  }
  for (const btn of regions.seedButtons) {
    if (pointInRect(px, py, btn)) {
      const res = buySeedPacket(state, btn.cropId, 2);
      callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'coin' : 'warn');
      return true;
    }
  }
  for (const btn of regions.supplyButtons) {
    if (pointInRect(px, py, btn)) {
      const res = buySupplyOrUpgrade(state, btn.id);
      callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'coin' : 'warn');
      return true;
    }
  }
  return true;
}

function getNextCanLabel(state) {
  const next = WATERING_CANS[state.wateringCan.tier + 1];
  return next ? next.name : 'Brass Rose Can (Max)';
}

function getNextCanCost(state) {
  const next = WATERING_CANS[state.wateringCan.tier + 1];
  return next ? next.cost : null;
}

function drawButton(ctx, rect, label, bg, fg) {
  ctx.fillStyle = bg;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = fg;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + 19);
}
