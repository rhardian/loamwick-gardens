// Procedural crisp weather icons (Sun, Overcast, Rain, Heatwave, Frost) shared by Calendar and Day Summary.

import { PALETTE } from './palette.js';

export function drawWeatherIcon(ctx, weatherId, cx, cy, r = 14) {
  ctx.save();
  ctx.translate(cx, cy);

  if (weatherId === 'sun' || weatherId === 'heat') {
    const isHeat = weatherId === 'heat';
    ctx.strokeStyle = isHeat ? '#d94826' : '#df9822';
    ctx.lineWidth = isHeat ? 2.4 : 2.1;
    const rays = isHeat ? 10 : 8;
    for (let i = 0; i < rays; i++) {
      const a = (Math.PI * 2 * i) / rays;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.56), Math.sin(a) * (r * 0.56));
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = isHeat ? '#f26430' : '#f7c948';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (weatherId === 'cloud') {
    ctx.fillStyle = '#9aaab5';
    ctx.strokeStyle = '#5d6d78';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-r * 0.28, 2, r * 0.42, 0, Math.PI * 2);
    ctx.arc(r * 0.26, 2, r * 0.36, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.22, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (weatherId === 'rain') {
    ctx.fillStyle = '#6b8599';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.14, r * 0.35, 0, Math.PI * 2);
    ctx.arc(r * 0.24, -r * 0.14, r * 0.33, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.35, r * 0.37, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.water;
    ctx.lineWidth = 2.2;
    for (const dx of [-r * 0.36, 0, r * 0.36]) {
      ctx.beginPath();
      ctx.moveTo(dx, r * 0.25);
      ctx.lineTo(dx - 2.2, r * 0.8);
      ctx.stroke();
    }
  } else if (weatherId === 'frost') {
    ctx.strokeStyle = '#478ec4';
    ctx.lineWidth = 2.1;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      const ex = Math.cos(a) * r * 0.9;
      const ey = Math.sin(a) * r * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      // Little crystal chevrons
      const mx = Math.cos(a) * r * 0.56;
      const my = Math.sin(a) * r * 0.56;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(a + 0.9) * r * 0.22, my + Math.sin(a + 0.9) * r * 0.22);
      ctx.lineTo(mx, my);
      ctx.lineTo(mx + Math.cos(a - 0.9) * r * 0.22, my + Math.sin(a - 0.9) * r * 0.22);
      ctx.stroke();
    }
    ctx.fillStyle = '#e6f6ff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
