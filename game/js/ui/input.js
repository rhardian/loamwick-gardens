// Keyboard, mouse, hover tracking (beds, 5 sluice gates, yard fixtures), and continuous gardener movement bindings.

import { getHotbarSlotRects, getPauseMenuButtons, getTopBarButtons } from '../render/drawHud.js';
import { getInventoryHitRegions } from '../render/drawInventoryPanel.js';
import { spawnFloatingText } from '../render/particles.js';
import { PALETTE } from '../render/palette.js';
import { advanceDay } from '../sim/calendar.js';
import { sellAllHarvest, sellHarvestCrop } from '../sim/economy.js';
import {
  BRAZIER_RECT,
  COMPOST_RECT,
  pointInRect,
  SLUICE_RECTS,
  STALL_RECT,
  WALK_BOUNDS,
  WELL_RECT,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../sim/layout.js';
import { buildSeasonalScenario } from '../sim/scenarios.js';
import {
  applyScenarioIntoState,
  interactWithBed,
  interactWithBrazier,
  interactWithCompostBin,
  interactWithSluice,
  interactWithStall,
  interactWithWell,
  triggerEndDay,
} from './actions.js';
import { handleAlmanacClick } from './almanac.js';
import { handleDaySummaryClick } from './daySummary.js';
import { cycleSeedSelection, selectHotbarSlot } from './hotbar.js';
import { handleShopClick } from './shop.js';

export function bindGardenInput(canvas, state, particles, callbacks) {
  const keys = new Set();

  function toWorldCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (WORLD_WIDTH / Math.max(1, rect.width)),
      y: (clientY - rect.top) * (WORLD_HEIGHT / Math.max(1, rect.height)),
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
    } else if (code === 'KeyH') {
      state.modal = state.modal === 'almanac' ? null : 'almanac';
    } else if (code === 'Space') {
      event.preventDefault();
      if (state.modal === 'summary') state.modal = null;
      else if (!state.modal) triggerEndDay(state, callbacks);
    } else if (code === 'F5') {
      event.preventDefault();
      applyScenarioIntoState(state, buildSeasonalScenario('summary'), particles);
      callbacks.onSave();
    } else if (code === 'F6') {
      event.preventDefault();
      applyScenarioIntoState(state, buildSeasonalScenario('summer'), particles);
      callbacks.onSave();
    } else if (code === 'F7') {
      event.preventDefault();
      applyScenarioIntoState(state, buildSeasonalScenario('autumn'), particles);
      callbacks.onSave();
    } else if (code === 'F8') {
      event.preventDefault();
      state.modal = null;
      advanceDay(state, { openSummary: false });
      callbacks.onNewDay();
      callbacks.onSave();
    } else if (code === 'F9') {
      event.preventDefault();
      applyScenarioIntoState(state, buildSeasonalScenario('winter'), particles);
      callbacks.onSave();
    } else if (code === 'F10') {
      event.preventDefault();
      applyScenarioIntoState(state, buildSeasonalScenario('spring'), particles);
      callbacks.onResetSave();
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
    const speed = 228;
    g.x = Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, g.x + (dx / len) * speed * dt));
    g.y = Math.max(WALK_BOUNDS.minY, Math.min(WALK_BOUNDS.maxY, g.y + (dy / len) * speed * dt));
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
  state.hoveredSluiceCol = -1;
  state.hoveredTarget = null;
  if (pointInRect(x, y, WELL_RECT)) {
    state.hoveredTarget = 'well';
  } else if (pointInRect(x, y, BRAZIER_RECT)) {
    state.hoveredTarget = 'brazier';
  } else if (pointInRect(x, y, STALL_RECT)) {
    state.hoveredTarget = 'stall';
  } else if (pointInRect(x, y, COMPOST_RECT)) {
    state.hoveredTarget = 'compost';
  } else {
    for (const sluice of SLUICE_RECTS) {
      if (pointInRect(x, y, sluice)) {
        state.hoveredSluiceCol = sluice.col;
        return;
      }
    }
    for (const bed of state.beds) {
      if (pointInRect(x, y, bed)) {
        state.hoveredBedId = bed.id;
        return;
      }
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
  if (state.paused) {
    const pauseBtns = getPauseMenuButtons();
    if (pointInRect(x, y, pauseBtns.resume)) {
      state.paused = false;
    } else if (pointInRect(x, y, pauseBtns.reset)) {
      applyScenarioIntoState(state, buildSeasonalScenario('spring'), particles);
      state.paused = false;
      callbacks.onResetSave();
    }
    return;
  }

  if (pointInRect(x, y, topButtons.shop)) {
    state.modal = state.modal === 'shop' ? null : 'shop';
    return;
  }
  if (pointInRect(x, y, topButtons.almanac)) {
    state.modal = state.modal === 'almanac' ? null : 'almanac';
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
  if (state.modal === 'almanac') {
    handleAlmanacClick(state, x, y);
    return;
  }
  if (state.modal === 'summary') {
    handleDaySummaryClick(state, x, y);
    return;
  }

  for (const slot of getHotbarSlotRects()) {
    if (pointInRect(x, y, slot)) {
      selectHotbarSlot(state, slot.index);
      return;
    }
  }

  const inv = getInventoryHitRegions();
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

  if (pointInRect(x, y, WELL_RECT)) {
    interactWithWell(state, particles, callbacks);
  } else if (pointInRect(x, y, BRAZIER_RECT)) {
    interactWithBrazier(state, particles, callbacks);
  } else if (pointInRect(x, y, STALL_RECT)) {
    interactWithStall(state);
  } else if (pointInRect(x, y, COMPOST_RECT)) {
    interactWithCompostBin(state, callbacks);
  } else {
    for (const sluice of SLUICE_RECTS) {
      if (pointInRect(x, y, sluice)) {
        interactWithSluice(state, sluice.col, particles, callbacks);
        return;
      }
    }
    for (const bed of state.beds) {
      if (pointInRect(x, y, bed)) {
        interactWithBed(state, bed, particles, callbacks);
        return;
      }
    }
  }
}
