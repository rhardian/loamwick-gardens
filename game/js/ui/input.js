// Keyboard and pointer input handling, gardener movement, and garden tool interactions.

import { getCropById } from '../data/crops.js';
import { getHotbarSlotRects, getTopBarButtons } from '../render/drawHud.js';
import { getInventoryHitRegions } from '../render/drawInventoryPanel.js';
import {
  spawnFloatingText,
  spawnHarvestBurst,
  spawnSoilPuff,
  spawnWaterSplash,
} from '../render/particles.js';
import { PALETTE } from '../render/palette.js';
import { advanceDay } from '../sim/calendar.js';
import { buySupplyOrUpgrade, sellAllHarvest, sellHarvestCrop } from '../sim/economy.js';
import {
  clearBedWithTrowel,
  harvestBed,
  isBedHarvestable,
  placeClocheOnBed,
  plantSeedInBed,
} from '../sim/growth.js';
import {
  COMPOST_RECT,
  pointInRect,
  rectCenter,
  STALL_RECT,
  WALK_BOUNDS,
  WELL_RECT,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../sim/layout.js';
import { applyCompost } from '../sim/soil.js';
import { refillWateringCan, waterBed } from '../sim/watering.js';
import { handleDaySummaryClick } from './daySummary.js';
import { cycleSeedSelection, selectHotbarSlot } from './hotbar.js';
import { handleShopClick } from './shop.js';

export function bindGardenInput(canvas, state, particles, callbacks) {
  const keys = new Set();

  function toWorldCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = WORLD_WIDTH / Math.max(1, rect.width);
    const scaleY = WORLD_HEIGHT / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    keys.add(code);

    if (code === 'KeyP') {
      state.paused = !state.paused;
      return;
    }
    if (code === 'KeyM') {
      callbacks.onToggleMute();
      return;
    }
    if (code === 'Escape') {
      if (state.modal) state.modal = null;
      else state.paused = !state.paused;
      return;
    }
    if (state.paused) return;

    if (code === 'Digit1') selectHotbarSlot(state, 0);
    else if (code === 'Digit2') selectHotbarSlot(state, 1);
    else if (code === 'Digit3') selectHotbarSlot(state, 2);
    else if (code === 'Digit4') selectHotbarSlot(state, 3);
    else if (code === 'Digit5') selectHotbarSlot(state, 4);
    else if (code === 'KeyQ') cycleSeedSelection(state, -1);
    else if (code === 'KeyE') cycleSeedSelection(state, 1);
    else if (code === 'KeyB') {
      state.modal = state.modal === 'shop' ? null : 'shop';
    } else if (code === 'Space') {
      event.preventDefault();
      if (state.modal === 'summary') {
        state.modal = null;
      } else if (!state.modal) {
        triggerEndDay(state, callbacks);
      }
    } else if (code === 'F8') {
      event.preventDefault();
      state.modal = null;
      advanceDay(state, { openSummary: false });
      callbacks.onNewDay();
      callbacks.onSave();
    }
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toWorldCoords(event.clientX, event.clientY);
    updateHoverState(state, x, y);
  });

  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const { x, y } = toWorldCoords(event.clientX, event.clientY);
    handleCanvasClick(state, particles, x, y, callbacks);
  });

  return { keys };
}

export function updateGardenerMovement(state, keys, dt) {
  if (state.paused || state.modal) {
    state.gardener.moving = false;
    return;
  }

  let dx = 0;
  let dy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;

  const g = state.gardener;
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    const speed = 225;
    g.x = clamp(g.x + (dx / len) * speed * dt, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
    g.y = clamp(g.y + (dy / len) * speed * dt, WALK_BOUNDS.minY, WALK_BOUNDS.maxY);
    g.facingX = dx / len;
    g.facingY = dy / len;
    g.moving = true;
    g.walkPhase += dt;
  } else {
    g.moving = false;
  }

  if (g.actionTimer > 0) {
    g.actionTimer = Math.max(0, g.actionTimer - dt);
  }
}

function updateHoverState(state, x, y) {
  state.hoveredBedId = -1;
  state.hoveredTarget = null;

  if (pointInRect(x, y, WELL_RECT)) {
    state.hoveredTarget = 'well';
    return;
  }
  if (pointInRect(x, y, STALL_RECT)) {
    state.hoveredTarget = 'stall';
    return;
  }
  if (pointInRect(x, y, COMPOST_RECT)) {
    state.hoveredTarget = 'compost';
    return;
  }
  for (const bed of state.beds) {
    if (pointInRect(x, y, bed)) {
      state.hoveredBedId = bed.id;
      return;
    }
  }
}

function handleCanvasClick(state, particles, x, y, callbacks) {
  const topButtons = getTopBarButtons();
  if (pointInRect(x, y, topButtons.pause)) {
    state.paused = !state.paused;
    return;
  }
  if (pointInRect(x, y, topButtons.mute)) {
    callbacks.onToggleMute();
    return;
  }
  if (state.paused) return;

  if (pointInRect(x, y, topButtons.shop)) {
    state.modal = state.modal === 'shop' ? null : 'shop';
    return;
  }
  if (pointInRect(x, y, topButtons.endDay)) {
    if (state.modal === 'summary') state.modal = null;
    else triggerEndDay(state, callbacks);
    return;
  }

  if (state.modal === 'shop') {
    handleShopClick(state, x, y, callbacks);
    callbacks.onSave();
    return;
  }
  if (state.modal === 'summary') {
    handleDaySummaryClick(state, x, y);
    return;
  }

  // Hotbar slot click
  for (const slot of getHotbarSlotRects()) {
    if (pointInRect(x, y, slot)) {
      selectHotbarSlot(state, slot.index);
      return;
    }
  }

  // Left Inventory Panel click (select seed or sell harvest)
  const inv = getInventoryHitRegions(state);
  if (pointInRect(x, y, inv.sellAllBtn)) {
    const res = sellAllHarvest(state);
    callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'coin' : 'warn');
    if (res.ok) {
      spawnFloatingText(particles, 634, 150, `+${res.earned}g`, PALETTE.goldLight);
      callbacks.onSave();
    }
    return;
  }
  for (const row of inv.seedRows) {
    if (pointInRect(x, y, row)) {
      state.selectedSeedId = row.cropId;
      state.selectedTool = 1;
      return;
    }
  }
  for (const row of inv.harvestRows) {
    if (pointInRect(x, y, row)) {
      const res = sellHarvestCrop(state, row.cropId, 1);
      if (res.ok) {
        callbacks.onFeedback(res.message, 'coin');
        spawnFloatingText(particles, 634, 155, `+${res.earned}g`, PALETTE.goldLight);
        callbacks.onSave();
      }
      return;
    }
  }

  // World yard structure interactions
  if (pointInRect(x, y, WELL_RECT)) {
    moveGardenerNear(state, WELL_RECT.x + 62, WELL_RECT.y + WELL_RECT.h + 20);
    const res = refillWateringCan(state);
    state.selectedTool = 0;
    callbacks.onFeedback(res.ok ? res.message : res.reason, res.ok ? 'water' : 'warn');
    if (res.ok) {
      spawnWaterSplash(particles, WELL_RECT.x + 48, WELL_RECT.y + 56, 14);
      spawnFloatingText(particles, WELL_RECT.x + 64, WELL_RECT.y + 28, `+${res.drawn} Water`, PALETTE.waterLight);
      callbacks.onSave();
    }
    return;
  }

  if (pointInRect(x, y, STALL_RECT)) {
    moveGardenerNear(state, STALL_RECT.x + STALL_RECT.w * 0.5, STALL_RECT.y + STALL_RECT.h + 24);
    state.modal = 'shop';
    return;
  }

  if (pointInRect(x, y, COMPOST_RECT)) {
    moveGardenerNear(state, COMPOST_RECT.x + 68, COMPOST_RECT.y + COMPOST_RECT.h + 22);
    state.selectedTool = 3;
    callbacks.onFeedback('Compost & Trowel ready — click a raised bed to enrich soil.', 'info');
    return;
  }

  // Raised bed interactions
  for (const bed of state.beds) {
    if (pointInRect(x, y, bed)) {
      interactWithBed(state, bed, particles, callbacks);
      return;
    }
  }
}

function interactWithBed(state, bed, particles, callbacks) {
  const center = rectCenter(bed);
  // Step gardener cleanly beside the bed so tool action and pouring look natural
  const targetX = clamp(bed.x + (state.gardener.x < center.x ? -16 : bed.w + 16), WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  const targetY = clamp(bed.y + bed.h * 0.58, WALK_BOUNDS.minY, WALK_BOUNDS.maxY);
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
    // Watering Can (smart assist: if ripe and already wet, hint to harvest)
    const res = waterBed(state, bed);
    if (res.ok) {
      state.gardener.actionType = 'water';
      state.gardener.actionTimer = 0.72;
      spawnWaterSplash(particles, center.x, center.y - 6, 18);
      spawnFloatingText(particles, center.x, bed.y + 18, '+Water', PALETTE.waterLight);
      callbacks.onFeedback(res.message, 'water');
      callbacks.onSave();
    } else if (isBedHarvestable(bed)) {
      callbacks.onFeedback('This bed is soaked and RIPE! Press 3 (Harvest Basket) to pick.', 'info');
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
  } else if (tool === 1) {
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
  } else if (tool === 2) {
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
  } else if (tool === 3) {
    if (bed.withered) {
      const res = clearBedWithTrowel(bed);
      spawnSoilPuff(particles, center.x, center.y, '#6f5c4d');
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
    } else {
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
    }
  } else if (tool === 4) {
    const res = placeClocheOnBed(state, bed);
    if (res.ok) {
      spawnWaterSplash(particles, center.x, center.y - 12, 10);
      spawnFloatingText(particles, center.x, bed.y + 18, res.removed ? 'Cloche Removed' : 'Frost Shield!', PALETTE.frostBright);
      callbacks.onFeedback(res.message, 'plant');
      callbacks.onSave();
    } else {
      callbacks.onFeedback(res.reason, 'warn');
    }
  }
}

function triggerEndDay(state, callbacks) {
  advanceDay(state, { openSummary: true });
  callbacks.onNewDay();
  callbacks.onSave();
}

function moveGardenerNear(state, targetX, targetY) {
  const g = state.gardener;
  const dist = Math.hypot(targetX - g.x, targetY - g.y);
  if (dist > 40) {
    g.x = g.x + (targetX - g.x) * 0.72;
    g.y = g.y + (targetY - g.y) * 0.72;
    g.walkPhase += 0.4;
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
