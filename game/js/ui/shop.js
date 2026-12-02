// Compact Market Stall & Shop modal covering all 12 crops, supplies, Copper Brazier, and upgrades over visible raised beds.

import { getAllCrops } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { SUPPLY_ITEMS, WATERING_CANS } from '../data/shopItems.js';
import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { buySeedPacket, buySupplyOrUpgrade, getNextBedCost, sellAllHarvest } from '../sim/economy.js';
import { pointInRect } from '../sim/layout.js';

export const SHOP_MODAL_RECT = { x: 266, y: 68, w: 742, h: 382 };

export function getShopHitRegions(state) {
  const { x, y, w, h } = SHOP_MODAL_RECT;
  const closeBtn = { x: x + w - 84, y: y + 10, w: 72, h: 28 };
  const sellBtn = { x: x + w - 238, y: y + 10, w: 146, h: 28 };

  const crops = getAllCrops();
  const seedButtons = [];
  const colW = 222;
  const rowH = 46;
  for (let i = 0; i < crops.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    seedButtons.push({
      cropId: crops[i].id,
      x: x + 14 + col * (colW + 8),
      y: y + 66 + row * (rowH + 5),
      w: colW,
      h: rowH,
    });
  }

  const supplyButtons = [];
  const rightX = x + 476;
  const supplyW = 252;
  const allBedsOpen = state.beds.every((bed) => bed.unlocked);
  const barrelMaxed = state.wellCapacity >= 28;
  const brazierBuilt = Boolean(state.brazier && state.brazier.built);
  const entries = [
    ...SUPPLY_ITEMS.map((item) => ({
      id: item.id,
      name: item.name,
      cost: item.id === 'expand_bed'
        ? (allBedsOpen ? null : getNextBedCost(state))
        : item.id === 'rain_barrel'
          ? (barrelMaxed ? null : item.cost)
          : item.id === 'brazier'
            ? (brazierBuilt ? null : item.cost)
            : item.cost,
      note: item.summary,
    })),
    { id: 'can_upgrade', name: getNextCanLabel(state), cost: getNextCanCost(state), note: 'Larger capacity & mist' },
  ];
  for (let i = 0; i < entries.length; i++) {
    supplyButtons.push({
      ...entries[i],
      x: rightX,
      y: y + 66 + i * 51,
      w: supplyW,
      h: 46,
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
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText(`LOAMWICK MARKET STALL · ${season.name.toUpperCase()}`, x + 16, y + 30);

  drawButton(ctx, regions.sellBtn, 'Sell All Harvest', PALETTE.gold, PALETTE.ink);
  drawButton(ctx, regions.closeBtn, 'Close (B)', '#4a382c', '#fffaf0');

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText('12 SEED PACKETS (x2 PER BUY · ★ FAVOURED THIS SEASON)', x + 16, y + 59);
  ctx.fillText('SUPPLIES, BRAZIER & UPGRADES', x + 478, y + 59);

  // 12 Seed cards in a crisp 2x6 grid
  const crops = getAllCrops();
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const btn = regions.seedButtons[i];
    const packCost = crop.seedCost * 2;
    const canAfford = state.coins >= packCost;
    const favored = crop.favoredSeasons.includes(season.id);

    ctx.fillStyle = favored ? '#fff7dc' : '#faf4e6';
    ctx.strokeStyle = favored ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = favored ? 2 : 1.2;
    roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 7);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, btn.x + 19, btn.y + 24, 10);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${crop.shortName}${favored ? ' ★' : ''}`, btn.x + 36, btn.y + 18);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '10px "Trebuchet MS", sans-serif';
    const meta = crop.companionRole === 'pest_ward'
      ? `${crop.daysToMature}d · Wards Slugs!`
      : crop.companionRole === 'shade_cool'
        ? `${crop.daysToMature}d · -35% Drying`
        : crop.frostHardy
          ? `${crop.daysToMature}d · Frost-Hardy`
          : crop.regrowDays > 0
            ? `${crop.daysToMature}d · Regrows ${crop.regrowDays}d`
            : `${crop.daysToMature}d · Sells ~${crop.basePrice}g`;
    ctx.fillText(meta, btn.x + 36, btn.y + 35);

    ctx.fillStyle = canAfford ? PALETTE.sageDark : '#b8ad99';
    roundRectPath(ctx, btn.x + btn.w - 44, btn.y + 11, 38, 24, 5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`${packCost}g`, btn.x + btn.w - 25, btn.y + 27);
  }

  // Supplies & Upgrades column
  for (const btn of regions.supplyButtons) {
    const maxed = btn.cost === null;
    const canAfford = !maxed && state.coins >= btn.cost;

    ctx.fillStyle = maxed ? '#e8dfd0' : '#faf4e6';
    ctx.strokeStyle = PALETTE.parchmentEdge;
    ctx.lineWidth = 1.3;
    roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(btn.name, btn.x + 10, btn.y + 18);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '10.5px "Trebuchet MS", sans-serif';
    ctx.fillText(btn.note, btn.x + 10, btn.y + 35);

    ctx.fillStyle = maxed ? '#948977' : canAfford ? PALETTE.terracotta : '#b8ad99';
    roundRectPath(ctx, btn.x + btn.w - 50, btn.y + 10, 42, 26, 5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(maxed ? 'MAX' : `${btn.cost}g`, btn.x + btn.w - 29, btn.y + 27);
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
  return next ? next.name : 'Brass Rose Can';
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
