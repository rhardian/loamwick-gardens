// Botanical Almanac, 12-Crop Reference, Companion Guild Key, and Flower Cross-Breeding encyclopedia overlay (H key).

import { getAllCrops } from '../data/crops.js';
import { getAllHybrids } from '../data/hybrids.js';
import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { getAlmanacProgress } from '../sim/breeding.js';
import { pointInRect } from '../sim/layout.js';

export const ALMANAC_MODAL_RECT = { x: 266, y: 68, w: 742, h: 382 };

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

  // Left: 12-Crop Herbarium Reference (2x6 grid)
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText('12-CROP ENCYCLOPEDIA (5 GROWTH STAGES)', x + 16, y + 59);
  ctx.fillText('CROSS-BREEDING HYBRIDS & COMPANION GUILD', x + 478, y + 59);

  const crops = getAllCrops();
  const harvested = state.stats?.cropsHarvestedTypes ?? {};
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + 14 + col * 230;
    const cy = y + 66 + row * 51;
    const count = harvested[crop.id] ?? 0;

    ctx.fillStyle = count > 0 ? '#fff9e8' : '#efe7d6';
    ctx.strokeStyle = count > 0 ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = 1.3;
    roundRectPath(ctx, cx, cy, 222, 46, 7);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, cx + 19, cy + 24, 10);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(crop.name, cx + 36, cy + 17);

    ctx.fillStyle = PALETTE.sageDark;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    const trait = crop.companionRole === 'pest_ward'
      ? 'Wards Slugs'
      : crop.companionRole === 'shade_cool'
        ? '-35% Dry'
        : crop.nitrogenFixer
          ? '+4% Soil/d'
          : crop.frostHardy
            ? 'Frost-Hardy'
            : `${crop.daysToMature}d`;
    ctx.fillText(`Best: ${crop.favoredSeasons.join('/')} · ${trait} · #${count}`, cx + 36, cy + 34);
  }

  // Right: 4 Cross-Bred Rare Hybrids + Companion Synergy Summary
  const hybrids = getAllHybrids();
  for (let i = 0; i < hybrids.length; i++) {
    const hy = hybrids[i];
    const hx = x + 476;
    const hyY = y + 66 + i * 57;
    const discovered = (state.almanac?.hybrids?.[hy.id] ?? 0) > 0;

    ctx.fillStyle = discovered ? '#fbf2ff' : '#ede4d5';
    ctx.strokeStyle = discovered ? PALETTE.lilac : PALETTE.parchmentEdge;
    ctx.lineWidth = discovered ? 2 : 1.2;
    roundRectPath(ctx, hx, hyY, 252, 52, 7);
    ctx.fill();
    ctx.stroke();

    drawHybridBlossomIcon(ctx, hx + 22, hyY + 26, hy, discovered);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(discovered ? `${hy.name} ★` : `${hy.name} (Locked)`, hx + 44, hyY + 18);

    ctx.fillStyle = PALETTE.lilacDark;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText(hy.recipeLabel, hx + 44, hyY + 34);

    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(discovered ? `Fair +${hy.fairBonus} · +${hy.sellBonus}g` : 'Grow adjacent Stage 4+ pair', hx + 44, hyY + 46);
  }

  // Companion Guild Key card (bottom right)
  const gx = x + 476;
  const gy = y + 298;
  ctx.fillStyle = '#ebf5e4';
  ctx.strokeStyle = PALETTE.sageDark;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, gx, gy, 252, 70, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.sageDark;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText('COMPANION PLANTING AURAS', gx + 10, gy + 16);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '10px "Trebuchet MS", sans-serif';
  ctx.fillText('• Marigold → Wards Silver Slugs nearby', gx + 10, gy + 33);
  ctx.fillText('• Chamomile → Cuts drying -35% nearby', gx + 10, gy + 47);
  ctx.fillText('• Snap-Pea → +4% daily soil to neighbors', gx + 10, gy + 61);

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
    ctx.ellipse(0, -7.5, 4, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = discovered ? hybrid.innerColor : '#d6ccbc';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
