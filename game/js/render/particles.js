// Visual particle effects: water splashes, harvest bursts, soil puffs, floating text, and ambient motes.

import { GARDEN_BOUNDS } from '../sim/layout.js';
import { getSeasonTheme, PALETTE } from './palette.js';

export function createParticleSystem() {
  const ambient = [];
  for (let i = 0; i < 24; i++) {
    ambient.push({
      x: GARDEN_BOUNDS.x + ((i * 97) % GARDEN_BOUNDS.w),
      y: GARDEN_BOUNDS.y + ((i * 61) % GARDEN_BOUNDS.h),
      vx: 10 + (i % 5) * 4,
      vy: 14 + (i % 4) * 5,
      size: 3 + (i % 3),
      phase: i * 0.7,
      colorIndex: i % 3,
    });
  }
  return {
    bursts: [],
    ripples: [],
    popups: [],
    ambient,
  };
}

export function spawnWaterSplash(particles, x, y, count = 16) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.18;
    const speed = 28 + (i % 5) * 14;
    particles.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 42,
      gravity: 165,
      size: 2.5 + (i % 3) * 1.1,
      life: 0.45 + (i % 4) * 0.08,
      maxLife: 0.7,
      color: i % 2 === 0 ? PALETTE.waterLight : PALETTE.water,
      kind: 'drop',
    });
  }
  particles.ripples.push({
    x,
    y,
    radius: 6,
    maxRadius: 34,
    life: 0.5,
    maxLife: 0.5,
    color: PALETTE.waterLight,
  });
}

export function spawnSoilPuff(particles, x, y, color = '#755336') {
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12;
    const speed = 22 + (i % 4) * 10;
    particles.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      gravity: 120,
      size: 3 + (i % 3),
      life: 0.42 + (i % 3) * 0.08,
      maxLife: 0.6,
      color: i % 3 === 0 ? '#a88055' : color,
      kind: 'crumb',
    });
  }
}

export function spawnHarvestBurst(particles, x, y, accentColor) {
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 * i) / 18;
    const speed = 35 + (i % 5) * 15;
    particles.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 54,
      gravity: 130,
      size: 3.5 + (i % 3),
      life: 0.65 + (i % 4) * 0.09,
      maxLife: 0.95,
      color: i % 3 === 0 ? PALETTE.goldLight : accentColor,
      kind: 'star',
    });
  }
}

export function spawnFloatingText(particles, x, y, text, color = PALETTE.parchment) {
  particles.popups.push({
    x,
    y,
    vy: -32,
    text,
    color,
    life: 1.35,
    maxLife: 1.35,
  });
}

export function updateAndDrawParticles(ctx, particles, dt, seasonId, weatherId) {
  const theme = getSeasonTheme(seasonId);

  // Clip ambient motes cleanly inside the central garden viewport
  ctx.save();
  ctx.beginPath();
  ctx.rect(GARDEN_BOUNDS.x, GARDEN_BOUNDS.y, GARDEN_BOUNDS.w, GARDEN_BOUNDS.h);
  ctx.clip();

  for (const mote of particles.ambient) {
    mote.phase += dt * 2.1;
    const driftSpeed = weatherId === 'rain' ? 1.8 : 1.0;
    mote.x += (mote.vx + Math.sin(mote.phase) * 14) * dt * driftSpeed;
    mote.y += mote.vy * dt * driftSpeed;

    if (mote.x > GARDEN_BOUNDS.x + GARDEN_BOUNDS.w + 10) mote.x = GARDEN_BOUNDS.x - 6;
    if (mote.y > GARDEN_BOUNDS.y + GARDEN_BOUNDS.h + 10) {
      mote.y = GARDEN_BOUNDS.y - 6;
      mote.x = GARDEN_BOUNDS.x + ((mote.x * 1.37) % GARDEN_BOUNDS.w);
    }

    const color = theme.particleColors[mote.colorIndex % theme.particleColors.length];
    ctx.fillStyle = color;
    ctx.globalAlpha = theme.particleType === 'snow' ? 0.78 : 0.62;
    if (theme.particleType === 'leaf') {
      ctx.save();
      ctx.translate(mote.x, mote.y);
      ctx.rotate(Math.sin(mote.phase) * 0.8);
      ctx.fillRect(-mote.size, -mote.size * 0.5, mote.size * 2, mote.size);
      ctx.restore();
    } else if (theme.particleType === 'petal') {
      ctx.beginPath();
      ctx.ellipse(mote.x, mote.y, mote.size * 1.1, mote.size * 0.65, mote.phase, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Rain streaks or subtle frost sparkles
  if (weatherId === 'rain') {
    ctx.strokeStyle = 'rgba(176, 224, 255, 0.45)';
    ctx.lineWidth = 1.6;
    const t = performance.now() * 0.25;
    for (let i = 0; i < 36; i++) {
      const rx = GARDEN_BOUNDS.x + ((i * 73 + t * 0.35) % GARDEN_BOUNDS.w);
      const ry = GARDEN_BOUNDS.y + ((i * 59 + t * 2.1) % GARDEN_BOUNDS.h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
  }

  // Ground water ripples
  for (let i = particles.ripples.length - 1; i >= 0; i--) {
    const r = particles.ripples[i];
    r.life -= dt;
    if (r.life <= 0) {
      particles.ripples.splice(i, 1);
      continue;
    }
    const p = 1 - r.life / r.maxLife;
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = (1 - p) * 0.7;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius + (r.maxRadius - r.radius) * p, (r.radius + (r.maxRadius - r.radius) * p) * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Burst particles
  for (let i = particles.bursts.length - 1; i >= 0; i--) {
    const b = particles.bursts[i];
    b.life -= dt;
    if (b.life <= 0) {
      particles.bursts.splice(i, 1);
      continue;
    }
    b.vy += b.gravity * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    ctx.globalAlpha = Math.min(1, b.life / (b.maxLife * 0.5));
    ctx.fillStyle = b.color;
    if (b.kind === 'drop') {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === 'star') {
      ctx.fillRect(b.x - b.size * 0.5, b.y - b.size * 0.5, b.size, b.size);
    } else {
      ctx.fillRect(b.x - b.size * 0.5, b.y - b.size * 0.5, b.size, b.size);
    }
  }
  ctx.globalAlpha = 1;

  // Floating feedback popups
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  for (let i = particles.popups.length - 1; i >= 0; i--) {
    const pop = particles.popups[i];
    pop.life -= dt;
    if (pop.life <= 0) {
      particles.popups.splice(i, 1);
      continue;
    }
    pop.y += pop.vy * dt;
    ctx.globalAlpha = Math.min(1, pop.life / 0.45);
    ctx.lineWidth = 4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
