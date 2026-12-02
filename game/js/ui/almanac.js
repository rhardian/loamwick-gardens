// Botanical Almanac, 12-Crop Root-Depth Reference, Terrace Hydrology Guide, and Cross-Breeding encyclopedia (H key).

import { getAllCrops } from '../data/crops.js';
import { getAllHybrids } from '../data/hybrids.js';
import { drawCropIcon } from '../render/drawCrops.js';
import { roundRectPath } from '../render/drawSky.js';
import { PALETTE } from '../render/palette.js';
import { getAlmanacProgress } from '../sim/breeding.js';
import { pointInRect } from '../sim/layout.js';
import { getCropRootProfile } from '../sim/rootDepth.js';

export const ALMANAC_MODAL_RECT = { x: 266, y: 64, w: 742, h: 342 };

export function drawAlmanacModal(ctx, state) {
  if (state.modal !== 'almanac') return;
  const { x, y, w, h } = ALMANAC_MODAL_RECT;
  const progress = getAlmanacProgress(state);
  const closeBtn = { x: x + w - 84, y: y + 9, w: 72, h: 26 };

  ctx.save();
  ctx.fillStyle = '#36291e';
  roundRectPath(ctx, x + 5, y + 6, w, h, 14);
  ctx.fill();

  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.lilacDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 38, 11);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `BOTANICAL ALMANAC · CROPS ${progress.knownCrops}/${progress.totalCrops} · HYBRIDS ${progress.knownHybrids}/${progress.totalHybrids}`,
    x + 16,
    y + 27,
  );

  ctx.fillStyle = '#4a382c';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText('Close (H)', closeBtn.x + closeBtn.w * 0.5, closeBtn.y + 17);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('12-CROP HERBARIUM (60 DRAWN STAGES · SHALLOW/DEEP ROOTS)', x + 16, y + 54);
  ctx.fillText('4 HYBRIDS & TERRACE HYDROLOGY', x + 478, y + 54);

  const crops = getAllCrops();
  const harvested = state.stats?.cropsHarvestedTypes ?? {};
  for (let i = 0; i < crops.length; i++) {
    const crop = crops[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + 14 + col * 230;
    const cy = y + 60 + row * 46;
    const count = harvested[crop.id] ?? 0;
    const root = getCropRootProfile(crop.id);

    ctx.fillStyle = count > 0 ? '#fff9e8' : '#efe7d6';
    ctx.strokeStyle = count > 0 ? PALETTE.sage : PALETTE.parchmentEdge;
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, cx, cy, 222, 41, 6);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, crop.id, cx + 18, cy + 22, 9);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`${crop.name} (${root.shortTag})`, cx + 34, cy + 16);

    ctx.fillStyle = PALETTE.sageDark;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`Best: ${crop.favoredSeasons.join('/')} · Harvested: ${count}`, cx + 34, cy + 32);
  }

  const hybrids = getAllHybrids();
  for (let i = 0; i < hybrids.length; i++) {
    const hy = hybrids[i];
    const hx = x + 476;
    const hyY = y + 60 + i * 50;
    const discovered = (state.almanac?.hybrids?.[hy.id] ?? 0) > 0;

    ctx.fillStyle = discovered ? '#fbf2ff' : '#ede4d5';
    ctx.strokeStyle = discovered ? PALETTE.lilac : PALETTE.parchmentEdge;
    ctx.lineWidth = discovered ? 1.8 : 1.1;
    roundRectPath(ctx, hx, hyY, 252, 45, 6);
    ctx.fill();
    ctx.stroke();

    drawHybridBlossomIcon(ctx, hx + 20, hyY + 23, hy, discovered);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(discovered ? `${hy.name} ★` : `${hy.name} (Locked)`, hx + 40, hyY + 17);

    ctx.fillStyle = PALETTE.lilacDark;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(hy.recipeLabel, hx + 40, hyY + 34);
  }

  // Terrace Hydrology & Companion Guild Key card (bottom right)
  const gx = x + 476;
  const gy = y + 263;
  ctx.fillStyle = '#e7f4fb';
  ctx.strokeStyle = PALETTE.waterDark;
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, gx, gy, 252, 68, 7);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.waterDark;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('LOAM-WICK TERRACE RULES', gx + 10, gy + 16);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '9.5px "Trebuchet MS", sans-serif';
  ctx.fillText('• Open Sluice: Wicks +16% H2O & Tea ↓', gx + 10, gy + 32);
  ctx.fillText('• Shallow (Upper) +15% · Deep (Lower) +22%', gx + 10, gy + 46);
  ctx.fillText('• Dam Sluice to hold water or block Slugs', gx + 10, gy + 60);

  ctx.restore();
}

export function handleAlmanacClick(state, px, py) {
  const { x, y, w } = ALMANAC_MODAL_RECT;
  const closeBtn = { x: x + w - 84, y: y + 9, w: 72, h: 26 };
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
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -6.5, 3.6, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = discovered ? hybrid.innerColor : '#d6ccbc';
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
