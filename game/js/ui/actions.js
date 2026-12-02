// Executes player garden interactions on raised beds, well, copper brazier, stall, compost bin, and day end.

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
import {
  BRAZIER_RECT,
  COMPOST_RECT,
  rectCenter,
  SLUICE_RECTS,
  STALL_RECT,
  WALK_BOUNDS,
  WELL_RECT,
} from '../sim/layout.js';
import { toggleSluiceGate } from '../sim/hydrology.js';
import { toggleBrazierLight } from '../sim/microclimate.js';
import { applyCompost } from '../sim/soil.js';
import { refillWateringCan, waterBed } from '../sim/watering.js';

export function interactWithBed(state, bed, particles, callbacks) {
  const center = rectCenter(bed);
  const onLeft = state.gardener.x < center.x;
  const targetX = clamp(bed.x + (onLeft ? -16 : bed.w + 16), WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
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
      const tag = res.splashedNeighbors > 0
        ? `+${res.moistureBoost}% H2O · MIST ×${res.splashedNeighbors}`
        : `+${res.moistureBoost}% H2O`;
      state.actionCallout = { x: center.x, y: bed.y + 14, text: tag, tone: 'water', timer: 2.2 };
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
      state.actionCallout = {
        x: center.x,
        y: bed.y + 14,
        text: res.rotated ? 'ROTATED +12% SOIL' : 'SOWN IN LOAM',
        tone: 'good',
        timer: 2.2,
      };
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
      const bonus = res.crop.nitrogenFixer ? ' · +8% SOIL' : res.regrows ? ' · REGROWS' : '';
      state.actionCallout = {
        x: center.x,
        y: bed.y + 14,
        text: `+${res.amount} ${res.crop.shortName}${bonus}`,
        tone: 'good',
        timer: 2.4,
      };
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
      state.actionCallout = { x: center.x, y: bed.y + 14, text: 'CLEARED BED', tone: 'info', timer: 1.8 };
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
      return;
    }
    const res = applyCompost(state, bed);
    if (res.ok) {
      state.gardener.actionType = 'trowel';
      state.gardener.actionTimer = 0.45;
      spawnSoilPuff(particles, center.x, center.y, '#5c7c40');
      state.actionCallout = { x: center.x, y: bed.y + 14, text: 'COMPOST +45% SOIL', tone: 'good', timer: 2.2 };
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
      state.actionCallout = {
        x: center.x,
        y: bed.y + 14,
        text: res.removed ? 'CLOCHE LIFTED' : 'FROST & SLUG SHIELD',
        tone: 'water',
        timer: 2.2,
      };
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
  }
}

export function interactWithSluice(state, col, particles, callbacks) {
  const rect = SLUICE_RECTS[col];
  if (!rect) return;
  const c = rectCenter(rect);
  moveGardenerNear(state, c.x, rect.y + rect.h + 12);
  const res = toggleSluiceGate(state, col);
  callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? (res.opened ? 'water' : 'plant') : 'warn');
  if (res.ok) {
    if (res.opened) spawnWaterSplash(particles, c.x, c.y + 8, 12);
    else spawnSoilPuff(particles, c.x, c.y, PALETTE.woodMid);
    state.actionCallout = {
      x: c.x,
      y: rect.y - 4,
      text: res.opened ? `SLUICE #${col + 1} OPEN ↓` : `SLUICE #${col + 1} DAMMED`,
      tone: res.opened ? 'water' : 'info',
      timer: 2.0,
    };
    callbacks.onSave();
  }
}

export function interactWithBrazier(state, particles, callbacks) {
  const c = rectCenter(BRAZIER_RECT);
  moveGardenerNear(state, c.x, BRAZIER_RECT.y + BRAZIER_RECT.h + 18);
  if (!state.brazier || !state.brazier.built) {
    const bought = buySupplyOrUpgrade(state, 'brazier');
    if (bought.ok) {
      spawnHarvestBurst(particles, c.x, c.y, '#f59e1d');
      callbacks.onFeedback(bought.message, 'coin');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(bought.reason, 'warn');
    }
    return;
  }
  const res = toggleBrazierLight(state);
  callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'plant' : 'warn');
  if (res.ok) {
    spawnSoilPuff(particles, c.x, c.y - 6, res.lit ? '#f5a638' : '#7a726a');
    callbacks.onSave();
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
