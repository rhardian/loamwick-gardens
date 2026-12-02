// Per-bed soil moisture, fertility, compost restoration, and crop rotation logic.

import { getCropById } from '../data/crops.js';

export function drainSoilDaily(bed) {
  if (!bed.unlocked) return;
  if (bed.cropId && !bed.withered) {
    const crop = getCropById(bed.cropId);
    const draw = crop ? Math.max(2, Math.round(crop.fertilityDrain / Math.max(1, crop.daysToMature))) : 3;
    bed.fertility = Math.max(10, bed.fertility - draw);
  } else {
    // Fallow beds naturally recover a touch of humus each night
    bed.fertility = Math.min(100, bed.fertility + 4);
  }
}

export function applyCompost(state, bed) {
  if (!bed || !bed.unlocked) {
    return { ok: false, reason: 'Build this raised bed first.' };
  }
  if (state.supplies.compost <= 0) {
    return { ok: false, reason: 'No compost left — buy more at the stall.' };
  }
  if (bed.fertility >= 98 && !bed.withered) {
    return { ok: false, reason: 'Soil fertility is already rich.' };
  }
  state.supplies.compost -= 1;
  bed.fertility = Math.min(100, bed.fertility + 45);
  bed.compostGlow = 1.0;
  return { ok: true, message: 'Compost worked into the loam (+45% fertility).' };
}

export function recordCropRotation(bed, newCropId) {
  const nextCrop = getCropById(newCropId);
  const prevCrop = bed.lastCropId ? getCropById(bed.lastCropId) : null;
  if (!nextCrop) return { rotated: false, fertilityDelta: 0 };

  if (prevCrop && prevCrop.family !== nextCrop.family) {
    bed.fertility = Math.min(100, bed.fertility + 12);
    bed.rotationBonus = true;
    return { rotated: true, fertilityDelta: 12 };
  }
  if (prevCrop && prevCrop.id === nextCrop.id) {
    bed.fertility = Math.max(10, bed.fertility - 10);
    bed.rotationBonus = false;
    return { rotated: false, fertilityDelta: -10 };
  }
  bed.rotationBonus = false;
  return { rotated: false, fertilityDelta: 0 };
}

export function getSoilQuality(bed) {
  if (bed.fertility >= 75) return { label: 'Rich Loam', multiplier: 1.2 };
  if (bed.fertility >= 45) return { label: 'Balanced', multiplier: 1.0 };
  return { label: 'Depleted', multiplier: 0.72 };
}
