// Renders telegraphed Silver Slugs creeping toward damp unwarded beds and crisp Marigold Ward shields.

import { getActivePestThreats } from '../sim/pests.js';
import { PALETTE } from './palette.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawSilverSlugThreats(ctx, state, elapsed) {
  const threats = getActivePestThreats(state);
  if (threats.length === 0) return;

  let drewExposedLabel = false;

  for (const item of threats) {
    const { bed, warded } = item;
    if (warded) {
      // Compact marigold shield gem on top-left rim of warded bed
      drawWardShieldPip(ctx, bed.x + bed.w - 18, bed.y + 18);
      continue;
    }

    // Telegraphed Silver Slug creeping onto the bottom-right timber rim of exposed damp bed
    const inch = Math.sin(elapsed * 3.2 + bed.id) * 4;
    const sx = bed.x + bed.w - 22 + inch;
    const sy = bed.y + bed.h - 40;
    drawSilverSlugSprite(ctx, sx, sy, elapsed + bed.id);

    if (!drewExposedLabel) {
      drewExposedLabel = true;
      drawCalloutTag(ctx, bed.x + bed.w * 0.5, bed.y + 8, 'SLUG TONIGHT · ADD MARIGOLD', 'warn');
    }
  }
}

function drawSilverSlugSprite(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y);
  const stretch = 1 + Math.sin(phase * 4) * 0.08;
  ctx.scale(stretch, 1 / stretch);

  // Silvery-lavender slug body with crisp dark ink outline
  ctx.fillStyle = '#c8d2de';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft dorsal saddle stripe
  ctx.fillStyle = '#9aa6ba';
  ctx.beginPath();
  ctx.ellipse(-2, -1, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Antennae stalks pointing left toward the bed soil
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(-16, -8);
  ctx.moveTo(-10, 0);
  ctx.lineTo(-17, -3);
  ctx.stroke();

  ctx.fillStyle = '#2d241e';
  ctx.beginPath();
  ctx.arc(-16, -8, 1.8, 0, Math.PI * 2);
  ctx.arc(-17, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWardShieldPip(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#f59e1d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 8);
  ctx.lineTo(cx + 7, cy - 4);
  ctx.lineTo(cx + 5.5, cy + 4);
  ctx.lineTo(cx, cy + 8);
  ctx.lineTo(cx - 5.5, cy + 4);
  ctx.lineTo(cx - 7, cy - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(cx, cy - 0.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
