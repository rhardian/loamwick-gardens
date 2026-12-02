// Pure Loam-Wick terrace hydrology: gravity seepage through 5 stone sluice gates, compost-tea runoff, and winter thawing.

import { getCropById } from '../data/crops.js';
import { isBedBrazierWarmed } from './microclimate.js';
import { getTodayWeather } from './weather.js';

export const SLUICE_COUNT = 5;

export function createSluiceStates() {
  return [true, true, true, true, true];
}

export function toggleSluiceGate(state, col) {
  if (!Array.isArray(state.sluices)) {
    state.sluices = createSluiceStates();
  }
  if (col < 0 || col >= state.sluices.length) {
    return { ok: false, reason: 'Invalid terrace sluice gate.' };
  }
  state.sluices[col] = !state.sluices[col];
  const opened = state.sluices[col];
  return {
    ok: true,
    opened,
    col,
    message: opened
      ? `Opened Sluice #${col + 1} — excess water & compost tea wick downhill!`
      : `Dammed Sluice #${col + 1} — holding moisture in Upper Bed #${col + 1}.`,
  };
}

export function getColumnWickFlow(state, col, moistureOverride = null) {
  const sluices = Array.isArray(state.sluices) ? state.sluices : createSluiceStates();
  const open = Boolean(sluices[col]);
  const upperBed = state.beds[col] ?? null;
  const lowerBed = state.beds[col + 5] ?? null;
  const weather = getTodayWeather(state);
  const frostActive = Boolean(weather && weather.frostRisk);
  const brazierThawed = upperBed ? isBedBrazierWarmed(state, upperBed) : false;

  if (!open) {
    return {
      col,
      open: false,
      status: 'dammed',
      waterTransfer: 0,
      soilTransfer: 0,
      upperDrain: 0,
      isCompostTea: false,
      thawedRunoff: false,
      active: false,
      tag: 'DAMMED',
    };
  }

  if (frostActive && !brazierThawed) {
    return {
      col,
      open: true,
      status: 'frozen',
      waterTransfer: 0,
      soilTransfer: 0,
      upperDrain: 0,
      isCompostTea: false,
      thawedRunoff: false,
      active: false,
      tag: 'FROZEN',
    };
  }

  if (!upperBed || !upperBed.unlocked || !lowerBed || !lowerBed.unlocked) {
    return {
      col,
      open: true,
      status: 'idle',
      waterTransfer: 0,
      soilTransfer: 0,
      upperDrain: 0,
      isCompostTea: false,
      thawedRunoff: false,
      active: false,
      tag: 'OPEN',
    };
  }

  const upperMoisture = moistureOverride !== null ? moistureOverride : upperBed.moisture;
  const upperCrop = upperBed.cropId ? getCropById(upperBed.cropId) : null;
  const isCompostTea = Boolean(
    upperBed.fertility >= 85 || (upperCrop && upperCrop.nitrogenFixer && !upperBed.withered),
  );

  if (upperMoisture >= 68) {
    const thawedRunoff = frostActive && brazierThawed;
    return {
      col,
      open: true,
      status: thawedRunoff ? 'thawed' : isCompostTea ? 'tea' : 'flowing',
      waterTransfer: 16,
      soilTransfer: isCompostTea ? 8 : 3,
      upperDrain: 6,
      isCompostTea,
      thawedRunoff,
      active: true,
      tag: thawedRunoff ? 'THAW +4°C ↓' : isCompostTea ? 'TEA +8% ↓' : 'WICK +16% ↓',
    };
  }

  if (upperMoisture >= 48) {
    return {
      col,
      open: true,
      status: 'trickle',
      waterTransfer: 8,
      soilTransfer: isCompostTea ? 4 : 0,
      upperDrain: 3,
      isCompostTea,
      thawedRunoff: false,
      active: true,
      tag: 'WICK +8% ↓',
    };
  }

  return {
    col,
    open: true,
    status: 'idle',
    waterTransfer: 0,
    soilTransfer: 0,
    upperDrain: 0,
    isCompostTea: false,
    thawedRunoff: false,
    active: false,
    tag: 'OPEN',
  };
}

export function evaluateAllTerraceFlows(state) {
  const flows = [];
  for (let col = 0; col < SLUICE_COUNT; col++) {
    flows.push(getColumnWickFlow(state, col));
  }
  return flows;
}

export function isLowerBedWickFed(state, bed) {
  if (!bed || bed.row !== 1) return false;
  return getColumnWickFlow(state, bed.col).active;
}

export function isLowerBedThawedByRunoff(state, bed) {
  if (!bed || bed.row !== 1) return false;
  return getColumnWickFlow(state, bed.col).thawedRunoff;
}

export function applyOvernightHydrology(state) {
  const flows = evaluateAllTerraceFlows(state);
  let flowedCols = 0;
  let teaCols = 0;
  let totalWaterWicked = 0;

  for (const flow of flows) {
    if (!flow.active) continue;
    const upperBed = state.beds[flow.col];
    const lowerBed = state.beds[flow.col + 5];
    if (!upperBed || !lowerBed || !upperBed.unlocked || !lowerBed.unlocked) continue;

    upperBed.moisture = Math.max(12, upperBed.moisture - flow.upperDrain);
    lowerBed.moisture = Math.min(100, lowerBed.moisture + flow.waterTransfer);
    if (flow.soilTransfer > 0) {
      lowerBed.fertility = Math.min(100, lowerBed.fertility + flow.soilTransfer);
      if (flow.isCompostTea) teaCols += 1;
    }
    flowedCols += 1;
    totalWaterWicked += flow.waterTransfer;
  }

  return { flowedCols, teaCols, totalWaterWicked };
}
