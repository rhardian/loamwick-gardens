// Executes player garden interactions on raised beds, well, stall, compost bin, and day end.

import {
  spawnFloatingText,
  spawnHarvestBurst,
  spawnSoilPuff,
  spawnWaterSplash,
} from '../render/particles.js';
import { PALETTE } from '../render/palette.js';
import { advanceDay } from '../sim/calendar.js';
import { buySupplyOrUpgrade } from '../sim/economy.js';
import {
  clearBedWithTrowel,
  harvestBed,
  isBedHarvestable,
  placeClocheOnBed,
  plantSeedInBed,
} from '../sim/growth.js';
import { COMPOST_RECT, rectCenter, STALL_RECT, WALK_BOUNDS, WELL_RECT } from '../sim/layout.js';
import { applyCompost } from '../sim/soil.js';
import { refillWateringCan, waterBed } from '../sim/watering.js';

export function interactWithBed(state, bed, particles, callbacks) {
  const center = rectCenter(bed);
  // Step gardener cleanly into the side footpath so bottom H2O/SOIL bars stay visible
  const onLeft = state.gardener.x < center.x;
  const targetX = clamp(bed.x + (onLeft ? -18 : bed.w + 18), WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  const targetY = clamp(bed.y + bed.h * 0.44, WALK_BOUNDS.minY, WALK_BOUNDS.maxY);
  moveGardenerNear(state, targetX, targetY);
  state.gardener.facingX = center.x >= state.gardener.x ? 1 : -1;

  if (!bed.unlocked) {
    const res = buySupplyOrUpgrade(state, 'expand_bed');
    callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'coin' : 'warn');
    if (res.ok) {
      spawnSoilPuff(particles, center.x, center.y, PALETTE.woodLight);
      spawnFloatingText(particles, center.x, center.y - 24, 'New Bed Built!', PALETTE.goldLight);
      callbacks.onSave();
    }
    return;
  }

  const tool = state.selectedTool;
  if (tool === 0) {
    const res = waterBed(state, bed);
    if (res.ok) {
      state.gardener.actionType = 'water';
      state.gardener.actionTimer = 0.78;
      spawnWaterSplash(particles, center.x, center.y - 6, 18);
      spawnFloatingText(particles, center.x, bed.y + 18, '+Water', PALETTE.waterLight);
      callbacks.onFeedback(res.message, 'water');
      callbacks.onSave();
    } else if (isBedHarvestable(bed)) {
      callbacks.onFeedback('Bed is soaked and RIPE! Press 3 (Harvest Basket) to pick.', 'info');
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
    return;
  }

  if (tool === 1) {
    const res = plantSeedInBed(state, bed, state.selectedSeedId);
    if (res.ok) {
      state.gardener.actionType = 'plant';
      state.gardener.actionTimer = 0.45;
      spawnSoilPuff(particles, center.x, center.y, '#6d4c30');
      spawnFloatingText(particles, center.x, bed.y + 18, res.rotated ? 'Rotated! +12% Soil' : 'Planted!', '#d9f2a8');
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
    return;
  }

  if (tool === 2) {
    const res = harvestBed(state, bed);
    if (res.ok) {
      state.gardener.actionType = 'harvest';
      state.gardener.actionTimer = 0.5;
      spawnHarvestBurst(particles, center.x, center.y - 10, res.crop.accentColor);
      spawnFloatingText(particles, center.x, bed.y + 16, `+${res.amount} ${res.crop.shortName}`, PALETTE.goldLight);
      callbacks.onFeedback(res.message, 'harvest');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
    return;
  }

  if (tool === 3) {
    if (bed.withered) {
      const res = clearBedWithTrowel(bed);
      spawnSoilPuff(particles, center.x, center.y, '#6f5c4d');
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
      return;
    }
    const res = applyCompost(state, bed);
    if (res.ok) {
      state.gardener.actionType = 'trowel';
      state.gardener.actionTimer = 0.45;
      spawnSoilPuff(particles, center.x, center.y, '#5c7c40');
      spawnFloatingText(particles, center.x, bed.y + 18, '+45% Fertility', '#b7eb88');
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
    return;
  }

  if (tool === 4) {
    const res = placeClocheOnBed(state, bed);
    if (res.ok) {
      spawnWaterSplash(particles, center.x, center.y - 12, 10);
      spawnFloatingText(particles, center.x, bed.y + 18, res.removed ? 'Cloche Lifted' : 'Frost Shield!', PALETTE.frostBright);
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
  }
}

export function interactWithWell(state, particles, callbacks) {
  moveGardenerNear(state, WELL_RECT.x + 62, WELL_RECT.y + WELL_RECT.h + 18);
  const res = refillWateringCan(state);
  state.selectedTool = 0;
  callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'water' : 'warn');
  if (res.ok) {
    spawnWaterSplash(particles, WELL_RECT.x + 48, WELL_RECT.y + 56, 14);
    spawnFloatingText(particles, WELL_RECT.x + 64, WELL_RECT.y + 28, `+${res.drawn} Water`, PALETTE.waterLight);
    callbacks.onSave();
  }
}

export function interactWithStall(state) {
  moveGardenerNear(state, STALL_RECT.x + STALL_RECT.w * 0.5, STALL_RECT.y + STALL_RECT.h + 22);
  state.modal = 'shop';
}

export function interactWithCompostBin(state, callbacks) {
  moveGardenerNear(state, COMPOST_RECT.x + 68, COMPOST_RECT.y + COMPOST_RECT.h + 20);
  state.selectedTool = 3;
  callbacks.onFeedback('Compost & Trowel ready — click a bed to enrich soil.', 'info');
}

export function triggerEndDay(state, callbacks) {
  advanceDay(state, { openSummary: true });
  callbacks.onNewDay();
  callbacks.onSave();
}

export function applyScenarioIntoState(state, nextState, particles) {
  Object.assign(state, nextState);
  particles.bursts.length = 0;
  particles.ripples.length = 0;
  particles.popups.length = 0;
  if (state.gardener.actionType === 'water') {
    const bed = state.beds.find((b) => b.id === state.hoveredBedId) ?? state.beds[1];
    if (bed) {
      const c = rectCenter(bed);
      spawnWaterSplash(particles, c.x, c.y - 6, 16);
    }
  }
}

function moveGardenerNear(state, targetX, targetY) {
  const g = state.gardener;
  const dist = Math.hypot(targetX - g.x, targetY - g.y);
  if (dist > 30) {
    g.x = g.x + (targetX - g.x) * 0.78;
    g.y = g.y + (targetY - g.y) * 0.78;
    g.walkPhase += 0.4;
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
