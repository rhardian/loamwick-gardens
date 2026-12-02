// Renders rare cross-bred heirloom blooms inside raised beds and golden pollination arcs between compatible pairs.

import { getAllHybrids } from '../data/hybrids.js';
import { getActivePollinationPairs } from '../sim/breeding.js';
import { rectCenter } from '../sim/layout.js';
import { PALETTE } from './palette.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawHybridBloomInBed(ctx, bed, elapsed) {
  if (!bed.unlocked || !bed.hybridBloomId || bed.withered) return;
  const hybrid = getAllHybrids().find((h) => h.id === bed.hybridBloomId);
  if (!hybrid) return;

  const cx = bed.x + bed.w * 0.5;
  const cy = bed.y + bed.h * 0.43;
  const pulse = 1 + Math.sin(elapsed * 3.8 + bed.id) * 0.06;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);

  // Crisp golden center halo behind the centerpiece rare bloom
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  // Layered 6-petal heirloom flower with crisp ink outlines
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6);
    ctx.fillStyle = i % 2 === 0 ? hybrid.petalColor : hybrid.innerColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, -10, 5.6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = PALETTE.goldLight;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crisp subtle heirloom name pill cleanly above the bed rim / cloche finial
  drawCalloutTag(ctx, cx, bed.y + 3, `★ ${hybrid.name}`, 'hybrid');
}

export function drawPollinationLinks(ctx, state, elapsed) {
  const pairs = getActivePollinationPairs(state);
  if (pairs.length === 0) return;

  const drawnHybrids = new Set();
  for (const { bedA, bedB, hybrid } of pairs) {
    // Skip duplicate arcs or beds already displaying a finished heirloom hybrid bloom
    if (bedA.hybridBloomId || bedB.hybridBloomId) continue;
    if (drawnHybrids.has(hybrid.id)) continue;
    drawnHybrids.add(hybrid.id);

    const a = rectCenter(bedA);
    const b = rectCenter(bedB);
    const vertical = bedA.col === bedB.col;
    const midX = (a.x + b.x) * 0.5;
    const midY = vertical ? Math.min(bedA.y, bedB.y) + bedA.h + 36 : (a.y + b.y) * 0.5 - 12;

    ctx.save();
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -elapsed * 18;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 10);
    ctx.quadraticCurveTo(midX + (vertical ? 18 : 0), midY, b.x, b.y - 10);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 3; i++) {
      const t = (elapsed * 0.45 + i * 0.33) % 1;
      const ctrlX = midX + (vertical ? 18 : 0);
      const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * ctrlX + t * t * b.x;
      const py = (1 - t) * (1 - t) * (a.y - 10) + 2 * (1 - t) * t * midY + t * t * (b.y - 10);
      ctx.fillStyle = '#fff5bd';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Place pill cleanly in the gravel walkway gap so bed bars stay 100% unobstructed
    drawCalloutTag(ctx, midX, midY, `CROSS → ${hybrid.name}`, 'hybrid');
  }
}
