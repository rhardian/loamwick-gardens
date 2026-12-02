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

  // Soft sunlit halo behind the centerpiece rare bloom
  ctx.fillStyle = 'rgba(255, 245, 200, 0.42)';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  // Layered 8-petal heirloom flower with crisp ink outlines
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 8 + Math.sin(elapsed * 1.4) * 0.05);
    ctx.fillStyle = i % 2 === 0 ? hybrid.petalColor : hybrid.innerColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, -11, 5.2, 10.5, 0, 0, Math.PI * 2);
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

  // Crisp subtle heirloom name pill at top of bed
  drawCalloutTag(ctx, cx, bed.y + 11, `★ ${hybrid.name}`, 'hybrid');
}

export function drawPollinationLinks(ctx, state, elapsed) {
  const pairs = getActivePollinationPairs(state);
  if (pairs.length === 0) return;

  for (const { bedA, bedB, hybrid } of pairs) {
    const a = rectCenter(bedA);
    const b = rectCenter(bedB);
    const midX = (a.x + b.x) * 0.5;
    const midY = (a.y + b.y) * 0.5 - 10;

    ctx.save();
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -elapsed * 18;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 12);
    ctx.quadraticCurveTo(midX, midY - 22, b.x, b.y - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Floating golden pollen motes along the curve
    for (let i = 0; i < 3; i++) {
      const t = (elapsed * 0.45 + i * 0.33) % 1;
      const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * midX + t * t * b.x;
      const py = (1 - t) * (1 - t) * (a.y - 12) + 2 * (1 - t) * t * (midY - 22) + t * t * (b.y - 12);
      ctx.fillStyle = '#fff5bd';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Crisp pill announcing the live cross-pollination!
    drawCalloutTag(ctx, midX, midY - 6, `CROSS → ${hybrid.name}`, 'hybrid');
  }
}
