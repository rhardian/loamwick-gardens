// Animated garden honeybees visiting blooming beds and live quantified in-world action callout pills.

import { getSeasonInfo } from '../data/seasons.js';
import { getActivePollinationPairs } from '../sim/breeding.js';
import { getGrowthStage } from '../sim/growth.js';
import { rectCenter } from '../sim/layout.js';
import { PALETTE } from './palette.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawGardenBees(ctx, state, elapsed) {
  const season = getSeasonInfo(state.seasonIndex);
  if (season.id === 'winter') return;

  const pairs = getActivePollinationPairs(state);
  const targets = [];

  for (const { bedA, bedB } of pairs) {
    const a = rectCenter(bedA);
    const b = rectCenter(bedB);
    const t = 0.5 + Math.sin(elapsed * 1.9 + bedA.id) * 0.42;
    targets.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y - 16 + (b.y - a.y) * t + Math.cos(elapsed * 5.2 + bedA.id) * 6,
      dir: Math.cos(elapsed * 1.9 + bedA.id) >= 0 ? 1 : -1,
    });
  }

  // Always add two cheerful bees hovering over blooming Stage 3/4 beds
  const blooming = state.beds.filter((bed) => bed.unlocked && bed.cropId && !bed.withered && getGrowthStage(bed) >= 3);
  for (let i = 0; i < Math.min(2, blooming.length); i++) {
    const c = rectCenter(blooming[i]);
    const angle = elapsed * (1.7 + i * 0.4) + i * 2.1;
    targets.push({
      x: c.x + Math.cos(angle) * 34,
      y: c.y - 22 + Math.sin(angle * 2) * 14,
      dir: -Math.sin(angle) >= 0 ? 1 : -1,
    });
  }

  for (let i = 0; i < targets.length; i++) {
    drawHoneybee(ctx, targets[i].x, targets[i].y, targets[i].dir, elapsed + i);
  }
}

export function drawActionCallout(ctx, state) {
  const callout = state.actionCallout;
  if (!callout || callout.timer <= 0 || !callout.text) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, callout.timer / 0.5);
  drawCalloutTag(ctx, callout.x, callout.y, callout.text, callout.tone);
  ctx.restore();
}

function drawHoneybee(ctx, x, y, dir, phase) {
  const flap = Math.sin(phase * 28) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Fluttering translucent cream wings
  ctx.fillStyle = 'rgba(255, 252, 240, 0.85)';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(-1, -6 - flap * 0.25, 4.5, 2.8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(2, -5 + flap * 0.25, 3.8, 2.4, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden plump striped body
  ctx.fillStyle = '#f5c23b';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-3, -3.5, 2, 7);
  ctx.fillRect(1, -3.5, 2, 7);

  ctx.restore();
}
