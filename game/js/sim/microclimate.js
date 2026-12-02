// Thermal microclimate simulation for the Copper Smudge-Brazier and frost defense zones.

import { getCropById } from '../data/crops.js';

export const BRAZIER_WARMED_BED_IDS = [0, 1, 2];

export function isBrazierActive(state) {
  return Boolean(state?.brazier?.built && state?.brazier?.lit);
}

export function isBedBrazierWarmed(state, bed) {
  if (!bed || !bed.unlocked || !isBrazierActive(state)) return false;
  return BRAZIER_WARMED_BED_IDS.includes(bed.id);
}

export function isBedFrostProtected(state, bed) {
  if (!bed || !bed.unlocked) return false;
  if (bed.hasCloche) return true;
  if (isBedBrazierWarmed(state, bed)) return true;
  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  return Boolean(crop && crop.frostHardy);
}

export function toggleBrazierLight(state) {
  if (!state.brazier || !state.brazier.built) {
    return { ok: false, reason: 'Buy the Copper Brazier at the stall (60g) first.' };
  }
  state.brazier.lit = !state.brazier.lit;
  return {
    ok: true,
    lit: state.brazier.lit,
    message: state.brazier.lit
      ? 'Lit Copper Brazier! Beds #1-#3 warmed (+4°C Frost-Safe).'
      : 'Banked Copper Brazier embers for warmer weather.',
  };
}

export function getThermalSummary(state) {
  const active = isBrazierActive(state);
  const warmedBeds = active
    ? state.beds.filter((b) => b.unlocked && BRAZIER_WARMED_BED_IDS.includes(b.id))
    : [];
  return {
    built: Boolean(state?.brazier?.built),
    lit: active,
    warmedCount: warmedBeds.length,
    warmedBeds,
  };
}
