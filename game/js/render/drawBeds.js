// Renders the central raised oak beds, soil indicators, cloches, stone well, market stall, and compost bin.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getNextBedCost } from '../sim/economy.js';
import { getGrowthStage, isBedHarvestable } from '../sim/growth.js';
import { COMPOST_RECT, STALL_RECT, WELL_RECT } from '../sim/layout.js';
import { drawBedCrops } from './drawCrops.js';
import { roundRectPath } from './drawSky.js';
import { lerpColorHex, PALETTE } from './palette.js';

export function drawYardStructures(ctx, state, elapsed) {
  const isWinter = getSeasonInfo(state.seasonIndex).id === 'winter';
  drawWaterWell(ctx, state, isWinter, elapsed);
  drawMarketStall(ctx, state, isWinter);
  drawCompostStation(ctx, state, isWinter);
}

export function drawRaisedBeds(ctx, state, elapsed) {
  const isWinter = getSeasonInfo(state.seasonIndex).id === 'winter';
  for (const bed of state.beds) {
    if (!bed.unlocked) {
      drawLockedBedPlot(ctx, state, bed);
      continue;
    }
    drawUnlockedBed(ctx, state, bed, elapsed, isWinter);
  }
}

export function drawWaterWell(ctx, state, isWinter, elapsed) {
  const { x, y, w, h } = WELL_RECT;
  const hovered = state.hoveredTarget === 'well';

  // Soft ground shadow
  ctx.fillStyle = 'rgba(28, 20, 14, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.44, y + h - 8, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stone well base cylinder
  const cx = x + 46;
  const cy = y + 66;
  ctx.fillStyle = '#8d918e';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.2 : 2.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a4a8a3';
  ctx.fillRect(cx - 36, cy - 10, 72, 26);
  ctx.beginPath();
  ctx.moveTo(cx - 36, cy - 10);
  ctx.lineTo(cx - 36, cy + 16);
  ctx.moveTo(cx + 36, cy - 10);
  ctx.lineTo(cx + 36, cy + 16);
  ctx.stroke();

  // Well rim + shimmering blue water inside
  ctx.fillStyle = '#b9bdb7';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 38, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const wellRatio = state.wellCapacity > 0 ? state.wellWater / state.wellCapacity : 0;
  ctx.fillStyle = wellRatio > 0 ? '#2b7bb0' : '#4a4e52';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 27, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (wellRatio > 0) {
    const shimmer = Math.sin(elapsed * 3.5) * 3;
    ctx.strokeStyle = PALETTE.waterLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + shimmer, cy - 10, 12, 0.2, 2.2);
    ctx.stroke();
  }

  // Timber roof posts & shingled little canopy
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - 28, y + 18, 6, 36);
  ctx.fillRect(cx + 22, y + 18, 6, 36);

  ctx.fillStyle = isWinter ? '#eef7ff' : PALETTE.terracotta;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 40, y + 26);
  ctx.lineTo(cx, y + 2);
  ctx.lineTo(cx + 40, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Oak rain barrel right beside the well with live blue level gauge
  const bx = x + 90;
  const by = y + 48;
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, bx, by, 30, 44, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4e4c49';
  ctx.fillRect(bx, by + 10, 30, 4);
  ctx.fillRect(bx, by + 30, 30, 4);

  // Barrel water meter
  const fillH = Math.round(32 * wellRatio);
  ctx.fillStyle = '#25313a';
  ctx.fillRect(bx + 11, by + 6, 8, 32);
  ctx.fillStyle = PALETTE.waterLight;
  ctx.fillRect(bx + 12, by + 6 + (32 - fillH), 6, fillH);

  // Clean readable label pill
  drawYardBadge(ctx, x + w * 0.5, y + h - 4, `WELL ${state.wellWater}/${state.wellCapacity}`, PALETTE.waterDark);
}

export function drawMarketStall(ctx, state, isWinter) {
  const { x, y, w, h } = STALL_RECT;
  const hovered = state.hoveredTarget === 'stall';

  // Shadow
  ctx.fillStyle = 'rgba(28, 20, 14, 0.25)';
  roundRectPath(ctx, x + 8, y + h - 18, w - 16, 20, 8);
  ctx.fill();

  // Timber stall posts & counter
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 14, y + 36, 10, 56);
  ctx.fillRect(x + w - 24, y + 36, 10, 56);

  // Wooden counter front
  ctx.fillStyle = PALETTE.woodMid;
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.2 : 2.4;
  roundRectPath(ctx, x + 10, y + 58, w - 20, 38, 6);
  ctx.fill();
  ctx.stroke();

  // Decorative crates of colorful garden produce on counter
  const crateColors = ['#d94d5c', '#e85b35', '#e0a93b', '#6cb05a'];
  for (let i = 0; i < 4; i++) {
    const cx = x + 28 + i * 48;
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(cx, y + 48, 36, 16);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx, y + 48, 36, 16);
    ctx.fillStyle = crateColors[i];
    ctx.beginPath();
    ctx.arc(cx + 10, y + 48, 5, 0, Math.PI * 2);
    ctx.arc(cx + 20, y + 46, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 28, y + 49, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Striped terracotta & cream awning
  const stripes = 6;
  const stripeW = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.terracotta : PALETTE.parchment;
    ctx.fillRect(x + i * stripeW, y + 10, stripeW, 30);
    ctx.beginPath();
    ctx.arc(x + i * stripeW + stripeW * 0.5, y + 40, stripeW * 0.5, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, x, y + 8, w, 34, 6);
  ctx.stroke();

  if (isWinter) {
    ctx.fillStyle = 'rgba(240, 249, 255, 0.85)';
    ctx.fillRect(x + 4, y + 8, w - 8, 8);
  }

  drawYardBadge(ctx, x + w * 0.5, y + h - 4, 'SEED & MARKET STALL (B)', PALETTE.terracottaDark);
}

export function drawCompostStation(ctx, state, isWinter) {
  const { x, y, w, h } = COMPOST_RECT;
  const hovered = state.hoveredTarget === 'compost';

  ctx.fillStyle = 'rgba(28, 20, 14, 0.24)';
  roundRectPath(ctx, x + 8, y + h - 20, w - 16, 18, 8);
  ctx.fill();

  // Slatted oak compost bin
  ctx.fillStyle = PALETTE.woodMid;
  ctx.strokeStyle = hovered ? PALETTE.goldLight : PALETTE.ink;
  ctx.lineWidth = hovered ? 3 : 2.4;
  roundRectPath(ctx, x + 16, y + 26, w - 32, 62, 6);
  ctx.fill();
  ctx.stroke();

  // Rich compost mound visible inside top
  ctx.fillStyle = '#4a3322';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + 32, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isWinter ? '#e6f3fc' : '#739c57';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5 - 10, y + 28, 12, 5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.5 + 14, y + 30, 10, 4.5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal plank seams
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 48);
  ctx.lineTo(x + w - 18, y + 48);
  ctx.moveTo(x + 18, y + 66);
  ctx.lineTo(x + w - 18, y + 66);
  ctx.stroke();

  drawYardBadge(ctx, x + w * 0.5, y + h - 4, `COMPOST x${state.supplies.compost}`, PALETTE.sageDark);
}

function drawUnlockedBed(ctx, state, bed, elapsed, isWinter) {
  const { x, y, w, h } = bed;
  const hovered = state.hoveredBedId === bed.id;
  const ripe = isBedHarvestable(bed);

  // Drop shadow underneath raised timber frame
  ctx.fillStyle = 'rgba(26, 18, 12, 0.32)';
  roundRectPath(ctx, x + 4, y + 10, w, h, 10);
  ctx.fill();

  // Outer cedar timber box
  ctx.fillStyle = PALETTE.woodLight;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();

  // Front 3D wooden plank face (holds Moisture + Fertility gauges!)
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, x, y + h - 34, w, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 3, y + h - 34, w - 6, 4);

  // Corner timber posts
  const postPositions = [
    [x + 2, y + 2], [x + w - 14, y + 2],
    [x + 2, y + h - 44], [x + w - 14, y + h - 44],
  ];
  ctx.fillStyle = PALETTE.woodDark;
  for (const [px, py] of postPositions) {
    ctx.fillRect(px, py, 12, 12);
  }

  // Rich soil interior tinted dynamically by moisture (dry ochre -> deep moist cocoa)
  const soilX = x + 12;
  const soilY = y + 12;
  const soilW = w - 24;
  const soilH = h - 48;
  const wetness = bed.moisture / 100;
  ctx.fillStyle = lerpColorHex(PALETTE.soilDry, PALETTE.soilWet, wetness);
  roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
  ctx.fill();

  // Furrow lines and soil humus texture
  ctx.fillStyle = 'rgba(32, 18, 10, 0.24)';
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(soilX + 8, soilY + 14 + row * 28, soilW - 16, 4);
  }
  if (bed.fertility >= 70) {
    // Organic golden-humus compost flecks when soil is fertile
    ctx.fillStyle = 'rgba(182, 152, 86, 0.45)';
    for (let i = 0; i < 10; i++) {
      const fx = soilX + 12 + ((bed.id * 31 + i * 29) % (soilW - 24));
      const fy = soilY + 10 + ((bed.id * 17 + i * 23) % (soilH - 20));
      ctx.fillRect(fx, fy, 4, 3);
    }
  }
  if (isWinter && !bed.hasCloche && bed.moisture < 50) {
    ctx.fillStyle = 'rgba(225, 244, 255, 0.22)';
    roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
    ctx.fill();
  }

  // Highlight glow for compost applied or ripe bed
  if (bed.compostGlow > 0) {
    ctx.fillStyle = `rgba(184, 224, 118, ${(bed.compostGlow * 0.35).toFixed(3)})`;
    roundRectPath(ctx, soilX, soilY, soilW, soilH, 6);
    ctx.fill();
  }

  // Frame outline (terracotta/gold highlight on hover or ripe!)
  ctx.strokeStyle = hovered ? PALETTE.goldLight : ripe ? '#f5d26b' : PALETTE.ink;
  ctx.lineWidth = hovered ? 3.5 : ripe ? 3 : 2.4;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.stroke();

  // Draw the crops growing in this bed
  drawBedCrops(ctx, bed, elapsed);

  // Shimmering glass cloche dome over frost-protected beds!
  if (bed.hasCloche) {
    drawGlassCloche(ctx, soilX, soilY, soilW, soilH);
  }

  // Dry bed alert droplet icon when crop is thirsty
  if (bed.cropId && !bed.withered && bed.moisture < 30) {
    const bob = Math.sin(elapsed * 5) * 2.5;
    ctx.fillStyle = PALETTE.waterLight;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    const dx = x + w - 22;
    const dy = y + 22 + bob;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 9);
    ctx.quadraticCurveTo(dx + 8, dy + 2, dx, dy + 8);
    ctx.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 9);
    ctx.fill();
    ctx.stroke();
  }

  // Front wooden rim bars: Moisture (left) and Fertility (right) + stage tag
  drawBedFrontBars(ctx, bed);
}

function drawBedFrontBars(ctx, bed) {
  const barY = bed.y + bed.h - 23;
  const barW = 60;
  const barH = 9;
  const leftX = bed.x + 12;
  const rightX = bed.x + bed.w - 12 - barW;

  // Moisture bar (blue)
  ctx.fillStyle = '#2d1c12';
  roundRectPath(ctx, leftX, barY, barW, barH, 4);
  ctx.fill();
  const moistFill = Math.max(0, Math.min(1, bed.moisture / 100));
  ctx.fillStyle = bed.moisture < 25 ? '#e06c4a' : PALETTE.waterLight;
  if (moistFill > 0) {
    roundRectPath(ctx, leftX + 1, barY + 1, (barW - 2) * moistFill, barH - 2, 3);
    ctx.fill();
  }

  // Fertility bar (golden-sage)
  ctx.fillStyle = '#2d1c12';
  roundRectPath(ctx, rightX, barY, barW, barH, 4);
  ctx.fill();
  const fertFill = Math.max(0, Math.min(1, bed.fertility / 100));
  ctx.fillStyle = bed.fertility < 40 ? '#d98c4a' : '#a8d977';
  if (fertFill > 0) {
    roundRectPath(ctx, rightX + 1, barY + 1, (barW - 2) * fertFill, barH - 2, 3);
    ctx.fill();
  }

  // Crisp tiny labels under the bars
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e6cf';
  ctx.fillText('H2O', leftX + 2, barY + 19);

  ctx.textAlign = 'right';
  ctx.fillText('SOIL', rightX + barW - 2, barY + 19);

  // Center stage indicator dot or ripe label
  if (bed.cropId) {
    const stage = getGrowthStage(bed);
    const crop = getCropById(bed.cropId);
    ctx.textAlign = 'center';
    ctx.fillStyle = stage === 4 ? PALETTE.goldLight : '#e8d9bd';
    const tag = stage === 4 ? 'RIPE!' : stage === -1 ? 'FROST' : `S${stage}/4`;
    ctx.fillText(crop ? tag : '', bed.x + bed.w * 0.5, barY + 19);
  }
}

function drawGlassCloche(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(210, 242, 255, 0.24)';
  ctx.strokeStyle = 'rgba(242, 252, 255, 0.88)';
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, x + 2, y + 2, w - 4, h - 4, 24);
  ctx.fill();
  ctx.stroke();

  // Specular glass highlight arc + brass knob
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 14);
  ctx.quadraticCurveTo(x + w * 0.5, y + 6, x + w - 26, y + 16);
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + 7, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLockedBedPlot(ctx, state, bed) {
  const { x, y, w, h } = bed;
  const hovered = state.hoveredBedId === bed.id;
  const cost = getNextBedCost(state);

  ctx.save();
  ctx.fillStyle = 'rgba(62, 46, 33, 0.28)';
  ctx.strokeStyle = hovered ? PALETTE.goldLight : 'rgba(246, 239, 225, 0.55)';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.setLineDash([8, 6]);
  roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 10);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // Wooden build signpost in center
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + w * 0.5 - 4, y + h * 0.5 + 8, 8, 26);
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x + 24, y + h * 0.5 - 24, w - 48, 38, 6);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('Build Bed', x + w * 0.5, y + h * 0.5 - 7);
  ctx.fillStyle = PALETTE.terracottaDark;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`${cost}g`, x + w * 0.5, y + h * 0.5 + 8);
  ctx.restore();
}

function drawYardBadge(ctx, cx, cy, text, bgColor) {
  ctx.save();
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width + 16;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, cx - tw * 0.5, cy - 10, tw, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff9ee';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 4);
  ctx.restore();
}
