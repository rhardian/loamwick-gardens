// Renders the left Inventory panel displaying all 8 SEEDS and HARVEST crops with icons, counts, and live prices.

import { getAllCrops } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getCropMarketPrice } from '../sim/economy.js';
import { INVENTORY_PANEL } from '../sim/layout.js';
import { drawCropIcon } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';

export function getInventoryHitRegions() {
  const { x, y, w, h } = INVENTORY_PANEL;
  const crops = getAllCrops();
  const rowStep = Math.min(31, Math.floor(252 / Math.max(1, crops.length)));
  const seedRows = [];
  let cursorY = y + 40;

  for (const crop of crops) {
    seedRows.push({
      cropId: crop.id,
      x: x + 9,
      y: cursorY,
      w: w - 18,
      h: rowStep - 3,
    });
    cursorY += rowStep;
  }

  const harvestStartY = y + 300;
  const harvestStep = Math.min(31, Math.floor(252 / Math.max(1, crops.length)));
  const harvestRows = [];
  let hCursor = harvestStartY + 33;
  for (const crop of crops) {
    harvestRows.push({
      cropId: crop.id,
      x: x + 9,
      y: hCursor,
      w: w - 18,
      h: harvestStep - 3,
    });
    hCursor += harvestStep;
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

  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // SEEDS header
  ctx.fillStyle = PALETTE.sageDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 32, 9);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('SEEDS', x + 12, y + 24);
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#dbeed2';
  ctx.fillText('★ In Season', x + w - 12, y + 23);

  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const row = regions.seedRows[i];
    const count = state.seeds[crop.id] ?? 0;
    const selected = state.selectedSeedId === crop.id;
    const favored = crop.favoredSeasons.includes(season.id);

    ctx.fillStyle = selected ? '#fff3d4' : count > 0 ? '#fbf6eb' : '#ece3d0';
    ctx.strokeStyle = selected ? PALETTE.terracotta : PALETTE.parchmentEdge;
    ctx.lineWidth = selected ? 2.4 : 1.1;
    roundRectPath(ctx, row.x, row.y, row.w, row.h, 6);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, row.x + 15, row.y + row.h * 0.52, 8.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = count > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.shortName, row.x + 30, row.y + row.h * 0.5 + 4);

    if (favored) {
      ctx.fillStyle = PALETTE.sageDark;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText('★', row.x + row.w - 46, row.y + row.h * 0.5 + 4);
    }

    ctx.fillStyle = count > 0 ? PALETTE.sageDark : '#bfb39b';
    roundRectPath(ctx, row.x + row.w - 32, row.y + 3, 27, row.h - 6, 5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${count}`, row.x + row.w - 18.5, row.y + row.h * 0.5 + 4);
  }

  // HARVEST header
  const hy = regions.harvestStartY;
  ctx.fillStyle = PALETTE.terracotta;
  roundRectPath(ctx, x + 3, hy, w - 6, 28, 8);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('HARVEST', x + 12, hy + 19);
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fde2d4';
  ctx.fillText('Price / Qty', x + w - 12, hy + 18);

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
    ctx.lineWidth = 1.1;
    roundRectPath(ctx, row.x, row.y, row.w, row.h, 6);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, row.x + 15, row.y + row.h * 0.52, 8.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = count > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.shortName, row.x + 30, row.y + row.h * 0.5 + 4);

    ctx.textAlign = 'right';
    ctx.fillStyle = favored ? PALETTE.terracottaDark : PALETTE.inkSoft;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`${price}g${favored ? '▲' : ''}`, row.x + row.w - 36, row.y + row.h * 0.5 + 4);

    ctx.fillStyle = count > 0 ? PALETTE.terracotta : '#bfb39b';
    roundRectPath(ctx, row.x + row.w - 32, row.y + 3, 27, row.h - 6, 5);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${count}`, row.x + row.w - 18.5, row.y + row.h * 0.5 + 4);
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
