// Botanical Almanac & Flower Cross-Breeding encyclopedia overlay (toggle with A key or top bar).

import { getAllCrops } from '../data/crops.js';
import { getAllHybrids } from '../data/hybrids.js';
import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { getAlmanacProgress } from '../sim/breeding.js';
import { pointInRect } from '../sim/layout.js';

export const ALMANAC_MODAL_RECT = { x: 274, y: 74, w: 726, h: 374 };

export function drawAlmanacModal(ctx, state) {
  if (state.modal !== 'almanac') return;
  const { x, y, w, h } = ALMANAC_MODAL_RECT;
  const progress = getAlmanacProgress(state);
  const closeBtn = { x: x + w - 84, y: y + 10, w: 72, h: 28 };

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

  // Dusk-lilac Almanac banner
  ctx.fillStyle = PALETTE.lilacDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 42, 11);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `BOTANICAL ALMANAC · CROPS ${progress.knownCrops}/${progress.totalCrops} · HYBRIDS ${progress.knownHybrids}/${progress.totalHybrids}`,
    x + 16,
    y + 30,
  );

  // Close button
  ctx.fillStyle = '#4a382c';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('Close (H)', closeBtn.x + closeBtn.w * 0.5, closeBtn.y + 19);

  // Left: 8-Crop Herbarium Reference (2x4 grid)
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('LOAMWICK CROP ENCYCLOPEDIA', x + 16, y + 59);
  ctx.fillText('CROSS-BREEDING HYBRIDS (ADJACENT BEDS)', x + 468, y + 59);

  const crops = getAllCrops();
  const harvested = state.stats?.cropsHarvestedTypes ?? {};
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + 14 + col * 224;
    const cy = y + 66 + row * 72;
    const count = harvested[crop.id] ?? 0;

    ctx.fillStyle = count > 0 ? '#fff9e8' : '#efe7d6';
    ctx.strokeStyle = count > 0 ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, cx, cy, 216, 64, 8);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, cx + 22, cy + 34, 12);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.name, cx + 42, cy + 20);

    ctx.fillStyle = PALETTE.sageDark;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(`Best: ${crop.favoredSeasons.join('/')} · Avoid: ${crop.hostileSeasons.join('/')}`, cx + 42, cy + 37);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '10px "Trebuchet MS", sans-serif';
    const trait = crop.nitrogenFixer ? 'Fixes Soil +8%' : crop.frostHardy ? 'Frost-Hardy' : crop.regrowDays > 0 ? `Regrows ${crop.regrowDays}d` : `${crop.daysToMature}d cycle`;
    ctx.fillText(`${trait} · Harvested: ${count}`, cx + 42, cy + 53);
  }

  // Right: 4 Cross-Bred Rare Hybrids
  const hybrids = getAllHybrids();
  for (let i = 0; i < hybrids.length; i++) {
    const hy = hybrids[i];
    const hx = x + 468;
    const hyY = y + 66 + i * 72;
    const discovered = (state.almanac?.hybrids?.[hy.id] ?? 0) > 0;

    ctx.fillStyle = discovered ? '#fbf2ff' : '#ede4d5';
    ctx.strokeStyle = discovered ? PALETTE.lilac : PALETTE.parchmentEdge;
    ctx.lineWidth = discovered ? 2 : 1.3;
    roundRectPath(ctx, hx, hyY, 244, 64, 8);
    ctx.fill();
    ctx.stroke();

    drawHybridBlossomIcon(ctx, hx + 24, hyY + 32, hy, discovered);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(discovered ? `${hy.name} ★` : `${hy.name} (Undiscovered)`, hx + 46, hyY + 21);

    ctx.fillStyle = PALETTE.lilacDark;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(hy.recipeLabel, hx + 46, hyY + 39);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '10px "Trebuchet MS", sans-serif';
    ctx.fillText(discovered ? `Fair +${hy.fairBonus} · Bloom +${hy.sellBonus}g` : 'Grow healthy pair side-by-side', hx + 46, hyY + 54);
  }

  ctx.restore();
}

export function handleAlmanacClick(state, px, py) {
  const { x, y, w } = ALMANAC_MODAL_RECT;
  const closeBtn = { x: x + w - 84, y: y + 10, w: 72, h: 28 };
  if (pointInRect(px, py, closeBtn) || !pointInRect(px, py, ALMANAC_MODAL_RECT)) {
    state.modal = null;
  }
  return true;
}

function drawHybridBlossomIcon(ctx, cx, cy, hybrid, discovered) {
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6);
    ctx.fillStyle = discovered ? hybrid.petalColor : '#b5aa98';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, -8, 4.2, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = discovered ? hybrid.innerColor : '#d6ccbc';
  ctx.beginPath();
  ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
