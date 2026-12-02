// Renders the Upper Spring Runnel, Mossy Limestone Retaining Wall, stone steps, and 5 clickable Sluice Gates with live Wick/Tea cascades.

import { getSeasonInfo } from '../data/seasons.js';
import { getActivePollinationPairs } from '../sim/breeding.js';
import { evaluateAllTerraceFlows } from '../sim/hydrology.js';
import { SLUICE_RECTS, SPRING_RUNNEL_RECT, TERRACE_WALL_RECT } from '../sim/layout.js';
import { isBrazierActive } from '../sim/microclimate.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';
import { drawCalloutTag } from './parchmentFrame.js';

export function drawSpringRunnel(ctx, state, elapsed) {
  const { x, y, w, h } = SPRING_RUNNEL_RECT;
  const seasonId = getSeasonInfo(state.seasonIndex).id;
  const isWinter = seasonId === 'winter';
  const brazierLit = isBrazierActive(state);

  // Carved stone irrigation channel fed from the Stone Well
  ctx.fillStyle = isWinter ? '#8e9fa8' : '#857b6b';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  // Spring water surface (icy unless thawed near brazier)
  ctx.fillStyle = isWinter && !brazierLit ? '#b4dbf0' : '#4aa3d6';
  ctx.fillRect(x + 2, y + 3, w - 4, h - 6);

  // Crisp animated current ripples sliding rightward from the well
  const drift = (elapsed * 34) % 44;
  ctx.fillStyle = isWinter ? '#ebf8ff' : '#a9e2ff';
  for (let rx = x + 12 + drift; rx < x + w - 20; rx += 44) {
    ctx.fillRect(Math.round(rx), y + 5, 16, 2.5);
  }

  // Subtle carved terrace labels right above the beds
  ctx.save();
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = isWinter ? '#233c4a' : '#3a2d22';
  ctx.fillText('▲ UPPER SUN TERRACE (SHALLOW ROOTS FEED WICKS ↓)', 266, 224);
  ctx.restore();
}

export function drawTerraceWallAndSluices(ctx, state, elapsed) {
  const { x, y, w, h } = TERRACE_WALL_RECT;
  const seasonId = getSeasonInfo(state.seasonIndex).id;
  const isWinter = seasonId === 'winter';
  const isAutumn = seasonId === 'autumn';
  const flows = evaluateAllTerraceFlows(state);
  const pollCols = new Set(
    getActivePollinationPairs(state)
      .filter((p) => p.bedA.col === p.bedB.col && !p.bedA.hybridBloomId && !p.bedB.hybridBloomId)
      .map((p) => p.bedA.col),
  );

  // Shaded terrace drop shadow casting depth onto Lower Terrace
  ctx.fillStyle = isWinter ? '#5a6b75' : '#4a3d2e';
  ctx.fillRect(x, y + h - 8, w, 14);

  // Limestone ashlar retaining wall body
  const wallFill = isWinter ? '#9fb2bd' : isAutumn ? '#bda689' : '#b8ad97';
  const capFill = isWinter ? '#e5f3fa' : isAutumn ? '#d9c5a8' : '#d6ccb8';
  const mortarColor = isWinter ? '#6c7f8a' : '#7a6f5d';

  ctx.fillStyle = wallFill;
  ctx.fillRect(x, y + 8, w, h - 14);

  // Crisp 2-course staggered limestone block joints (low-entropy horizontal & vertical lines)
  ctx.fillStyle = mortarColor;
  ctx.fillRect(x, y + 26, w, 2);
  ctx.fillRect(x, y + 44, w, 2);
  for (let bx = x + 38; bx < x + w - 24; bx += 64) {
    ctx.fillRect(bx, y + 8, 2, 18);
    ctx.fillRect(bx - 28, y + 28, 2, 16);
  }

  // Sunlit top coping stones along retaining wall rim
  ctx.fillStyle = capFill;
  ctx.fillRect(x, y, w, 9);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h - 6);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(x, y + 9, w, 1.6);

  // Seasonal moss / autumn ivy / snow caps tucked cleanly on stone joints
  const mossColor = isWinter ? '#edf7ff' : isAutumn ? '#b5672c' : '#588c4b';
  for (let mx = x + 20; mx < x + w - 24; mx += 152) {
    ctx.fillStyle = mossColor;
    ctx.fillRect(mx, y + 8, 18, 5);
    ctx.fillRect(mx + 6, y + 13, 10, 4);
  }

  // Carved stone stair treads on left edge of terrace wall
  drawStoneSteps(ctx, x + 2, y + 10, capFill, mortarColor);

  // 5 Clickable Arched Weep-Spouts & Sluice Gates
  for (let col = 0; col < SLUICE_RECTS.length; col++) {
    const rect = SLUICE_RECTS[col];
    const flow = flows[col];
    const hovered = state.hoveredSluiceCol === col;
    drawSluiceSpout(ctx, rect, flow, hovered, isWinter, elapsed, pollCols.has(col));
  }
}

function drawStoneSteps(ctx, x, y, stepColor, shadowColor) {
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = stepColor;
    ctx.fillRect(x, y + i * 12, 14, 10);
    ctx.fillStyle = shadowColor;
    ctx.fillRect(x, y + i * 12 + 10, 14, 2);
  }
}

function drawSluiceSpout(ctx, rect, flow, hovered, isWinter, elapsed, suppressTag) {
  const cx = rect.x + rect.w * 0.5;
  const archX = cx - 17;
  const archY = rect.y + 7;
  const archW = 34;
  const archH = 29;

  // Carved stone culvert arch
  ctx.fillStyle = '#332b24';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.beginPath();
  ctx.moveTo(archX, archY + archH);
  ctx.lineTo(archX, archY + 11);
  ctx.arc(cx, archY + 11, archW * 0.5, Math.PI, 0);
  ctx.lineTo(archX + archW, archY + archH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (flow.status === 'dammed') {
    // Solid cedar sluice gate plank + iron handle slotted across culvert
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(archX + 3, archY + 6, archW - 6, archH - 6);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(archX + 3, archY + 6, archW - 6, archH - 6);
    ctx.fillStyle = '#524b46';
    ctx.fillRect(archX + 1, archY + 14, archW - 2, 4);
    ctx.fillRect(cx - 3, archY + 2, 6, 8);
    if (!suppressTag) drawSpoutPill(ctx, cx, rect.y + rect.h - 2, 'DAMMED', '#69442c', '#fff4e0');
    return;
  }

  if (flow.status === 'frozen') {
    // Icy frozen culvert with 3 sharp cel-shaded icicles
    ctx.fillStyle = '#a9daf5';
    ctx.fillRect(archX + 3, archY + 10, archW - 6, archH - 10);
    ctx.fillStyle = '#edf8ff';
    ctx.strokeStyle = '#3c6e8c';
    ctx.lineWidth = 1.3;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx - 4, archY + 14);
      ctx.lineTo(cx + dx, archY + 34);
      ctx.lineTo(cx + dx + 4, archY + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (!suppressTag) drawSpoutPill(ctx, cx, rect.y + rect.h - 2, 'FROZEN', '#366887', '#e8f7ff');
    return;
  }

  if (flow.active) {
    // Animated cascading Loam-Wick water / golden Compost-Tea / warm Thawed stream
    const streamMain = flow.status === 'tea'
      ? '#dba135'
      : flow.status === 'thawed'
        ? '#58cfc4'
        : '#4eb2eb';
    const streamHi = flow.status === 'tea'
      ? '#fae08c'
      : flow.status === 'thawed'
        ? '#c7faf3'
        : '#c2ecff';
    const streamW = flow.waterTransfer >= 16 ? 16 : 11;

    ctx.fillStyle = streamMain;
    ctx.fillRect(cx - streamW * 0.5, archY + 10, streamW, 34);
    ctx.fillStyle = streamHi;
    const dropOff = Math.round((elapsed * 26) % 14);
    ctx.fillRect(cx - streamW * 0.25, archY + 12 + dropOff * 0.5, 4, 8);
    ctx.fillRect(cx + 1, archY + 22 + ((dropOff + 7) % 14) * 0.5, 3, 7);

    // Crisp splash foam where wick feeds the Lower Terrace bed rim
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, archY + 44, streamW * 0.72, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!suppressTag) {
      const tone = flow.status === 'tea' ? 'good' : 'water';
      drawCalloutTag(ctx, cx, rect.y + rect.h - 3, flow.tag, tone);
    }
    return;
  }

  // Open idle spout waiting for upper moisture >= 48%
  if (!suppressTag && !isWinter) {
    drawSpoutPill(ctx, cx, rect.y + rect.h - 2, 'OPEN', '#4d463e', '#efe5d3');
  }
}

function drawSpoutPill(ctx, cx, cy, text, bg, fg) {
  ctx.save();
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 12;
  const rx = cx - tw * 0.5;
  const ry = cy - 8;
  ctx.fillStyle = bg;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, rx, ry, tw, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = fg;
  ctx.fillText(text, cx, cy + 3.5);
  ctx.restore();
}
