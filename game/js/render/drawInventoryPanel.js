// Renders the left Inventory panel displaying all 12 SEEDS and 12 HARVEST crops in a crisp flat botanical ledger.

import { getAllCrops } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getCropMarketPrice } from '../sim/economy.js';
import { INVENTORY_PANEL } from '../sim/layout.js';
import { drawCropMiniBadge } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';
import { drawHerbariumCard } from './parchmentFrame.js';

export function getInventoryHitRegions() {
  const { x, y, w, h } = INVENTORY_PANEL;
  const crops = getAllCrops();
  const rowStep = 22;
  const rowH = 21;
  const seedRows = [];
  let cursorY = y + 31;

  for (const crop of crops) {
    seedRows.push({
      cropId: crop.id,
      x: x + 6,
      y: cursorY,
      w: w - 12,
      h: rowH,
    });
    cursorY += rowStep;
  }

  const harvestStartY = y + 300;
  const harvestRows = [];
  let hCursor = harvestStartY + 28;
  for (const crop of crops) {
    harvestRows.push({
      cropId: crop.id,
      x: x + 6,
      y: hCursor,
      w: w - 12,
      h: rowH,
    });
    hCursor += rowStep;
  }

  const sellAllBtn = {
    x: x + 10,
    y: y + h - 42,
    w: w - 20,
    h: 34,
  };

  return { seedRows, harvestRows, sellAllBtn, harvestStartY };
}

export function drawInventoryPanel(ctx, state) {
  const { x, y, w, h } = INVENTORY_PANEL;
  const crops = getAllCrops();
  const season = getSeasonInfo(state.seasonIndex);
  const regions = getInventoryHitRegions();

  drawHerbariumCard(ctx, x, y, w, h, 12);

  // SEEDS header
  ctx.fillStyle = PALETTE.sageDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 26, 8);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('SEEDS (12)', x + 12, y + 20);
  ctx.textAlign = 'right';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#dbeed2';
  ctx.fillText('★ In Season', x + w - 11, y + 20);

  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const row = regions.seedRows[i];
    const count = state.seeds[crop.id] ?? 0;
    const selected = state.selectedSeedId === crop.id;
    const favored = crop.favoredSeasons.includes(season.id);

    ctx.fillStyle = selected ? '#fff0c7' : i % 2 === 0 ? '#faf4e6' : '#f1e8d4';
    ctx.fillRect(row.x, row.y, row.w, row.h);
    if (selected) {
      ctx.strokeStyle = PALETTE.terracotta;
      ctx.lineWidth = 2;
      ctx.strokeRect(row.x + 1, row.y + 1, row.w - 2, row.h - 2);
    }

    drawCropMiniBadge(ctx, crop.id, row.x + 14, row.y + 10.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = count > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.shortName, row.x + 27, row.y + 14);

    if (favored) {
      ctx.fillStyle = PALETTE.sageDark;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText('★', row.x + row.w - 42, row.y + 14);
    }

    ctx.fillStyle = count > 0 ? PALETTE.sageDark : '#bfb39b';
    ctx.fillRect(row.x + row.w - 28, row.y + 2, 24, row.h - 4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`${count}`, row.x + row.w - 16, row.y + 14);
  }

  // HARVEST header
  const hy = regions.harvestStartY;
  ctx.fillStyle = PALETTE.terracotta;
  roundRectPath(ctx, x + 3, hy, w - 6, 26, 8);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('HARVEST', x + 12, hy + 18);
  ctx.textAlign = 'right';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fde2d4';
  ctx.fillText('Price / Qty', x + w - 11, hy + 17);

  let totalValue = 0;
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const row = regions.harvestRows[i];
    const count = state.harvest[crop.id] ?? 0;
    const { price } = getCropMarketPrice(state, crop.id);
    const favored = crop.favoredSeasons.includes(season.id);
    totalValue += count * price;

    ctx.fillStyle = i % 2 === 0 ? '#faf4e6' : '#f1e8d4';
    ctx.fillRect(row.x, row.y, row.w, row.h);

    drawCropMiniBadge(ctx, crop.id, row.x + 14, row.y + 10.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = count > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.shortName, row.x + 27, row.y + 14);

    ctx.textAlign = 'right';
    ctx.fillStyle = favored ? PALETTE.terracottaDark : PALETTE.inkSoft;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(`${price}g${favored ? '▲' : ''}`, row.x + row.w - 32, row.y + 14);

    ctx.fillStyle = count > 0 ? PALETTE.terracotta : '#bfb39b';
    ctx.fillRect(row.x + row.w - 28, row.y + 2, 24, row.h - 4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`${count}`, row.x + row.w - 16, row.y + 14);
  }

  // Sell Harvest CTA
  const btn = regions.sellAllBtn;
  ctx.fillStyle = totalValue > 0 ? PALETTE.terracotta : '#b9ad97';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(
    totalValue > 0 ? `Sell Harvest (+${totalValue}g)` : 'Harvest Basket Empty',
    btn.x + btn.w * 0.5,
    btn.y + 22,
  );
}
