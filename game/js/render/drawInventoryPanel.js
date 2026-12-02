// Renders the left Inventory panel displaying SEEDS by crop, HARVEST by crop, live prices, and Sell All action.

import { getAllCrops } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getCropMarketPrice } from '../sim/economy.js';
import { INVENTORY_PANEL } from '../sim/layout.js';
import { drawCropIcon } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function getInventoryHitRegions(state) {
  const { x, y, w, h } = INVENTORY_PANEL;
  const crops = getAllCrops();
  const rowH = Math.min(34, Math.floor(244 / Math.max(1, crops.length)));
  const seedRows = [];
  let cursorY = y + 44;

  for (const crop of crops) {
    seedRows.push({
      cropId: crop.id,
      x: x + 10,
      y: cursorY,
      w: w - 20,
      h: rowH - 3,
    });
    cursorY += rowH;
  }

  const harvestStartY = y + 324;
  const harvestRowH = Math.min(34, Math.floor(252 / Math.max(1, crops.length)));
  const harvestRows = [];
  let hCursor = harvestStartY + 34;
  for (const crop of crops) {
    harvestRows.push({
      cropId: crop.id,
      x: x + 10,
      y: hCursor,
      w: w - 20,
      h: harvestRowH - 3,
    });
    hCursor += harvestRowH;
  }

  const sellAllBtn = {
    x: x + 12,
    y: y + h - 46,
    w: w - 24,
    h: 36,
  };

  return { seedRows, harvestRows, sellAllBtn, harvestStartY };
}

export function drawInventoryPanel(ctx, state) {
  const { x, y, w, h } = INVENTORY_PANEL;
  const crops = getAllCrops();
  const season = getSeasonInfo(state.seasonIndex);
  const regions = getInventoryHitRegions(state);

  // Parchment card frame
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // SEEDS section header
  ctx.fillStyle = PALETTE.sageDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 34, 9);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText('SEEDS POUCH', x + 14, y + 25);
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#dbeed2';
  ctx.fillText('Click to Plant', x + w - 12, y + 24);

  // Render seed rows
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const row = regions.seedRows[i];
    const count = state.seeds[crop.id] ?? 0;
    const selected = state.selectedSeedId === crop.id;
    const favored = crop.favoredSeasons.includes(season.id);

    ctx.fillStyle = selected ? '#fff4d9' : count > 0 ? '#faf5ea' : '#ece3d0';
    ctx.strokeStyle = selected ? PALETTE.terracotta : PALETTE.parchmentEdge;
    ctx.lineWidth = selected ? 2.4 : 1.2;
    roundRectPath(ctx, row.x, row.y, row.w, row.h, 7);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, row.x + 17, row.y + row.h * 0.5, 10);

    ctx.textAlign = 'left';
    ctx.fillStyle = count > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.shortName, row.x + 34, row.y + row.h * 0.5 + 4);

    if (favored) {
      ctx.fillStyle = PALETTE.sageDark;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText('★', row.x + row.w - 50, row.y + row.h * 0.5 + 4);
    }

    // Count pill badge
    ctx.fillStyle = count > 0 ? PALETTE.sageDark : '#bfb39b';
    roundRectPath(ctx, row.x + row.w - 36, row.y + 4, 30, row.h - 8, 6);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${count}`, row.x + row.w - 21, row.y + row.h * 0.5 + 4);
  }

  // HARVEST section header
  const hy = regions.harvestStartY;
  ctx.fillStyle = PALETTE.terracotta;
  roundRectPath(ctx, x + 3, hy, w - 6, 30, 8);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText('HARVEST BASKET', x + 14, hy + 20);
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fde2d4';
  ctx.fillText('Price / Qty', x + w - 12, hy + 19);

  // Render harvest rows + compute total sellable value
  let totalValue = 0;
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const row = regions.harvestRows[i];
    const count = state.harvest[crop.id] ?? 0;
    const { price } = getCropMarketPrice(state, crop.id);
    const favored = crop.favoredSeasons.includes(season.id);
    totalValue += count * price;

    ctx.fillStyle = count > 0 ? '#fffaf0' : '#ece3d0';
    ctx.strokeStyle = count > 0 ? PALETTE.parchmentEdge : '#d7cbb4';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, row.x, row.y, row.w, row.h, 7);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, row.x + 17, row.y + row.h * 0.5, 10);

    ctx.textAlign = 'left';
    ctx.fillStyle = count > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.shortName, row.x + 34, row.y + row.h * 0.5 + 4);

    // Market price tag
    ctx.textAlign = 'right';
    ctx.fillStyle = favored ? PALETTE.terracottaDark : PALETTE.inkSoft;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`${price}g${favored ? '▲' : ''}`, row.x + row.w - 40, row.y + row.h * 0.5 + 4);

    // Harvest quantity pill
    ctx.fillStyle = count > 0 ? PALETTE.terracotta : '#bfb39b';
    roundRectPath(ctx, row.x + row.w - 36, row.y + 4, 30, row.h - 8, 6);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${count}`, row.x + row.w - 21, row.y + row.h * 0.5 + 4);
  }

  // Sell All button at bottom of Inventory panel
  const btn = regions.sellAllBtn;
  ctx.fillStyle = totalValue > 0 ? PALETTE.terracotta : '#b9ad97';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText(totalValue > 0 ? `Sell Harvest (+${totalValue}g)` : 'Harvest Basket Empty', btn.x + btn.w * 0.5, btn.y + 23);
}
