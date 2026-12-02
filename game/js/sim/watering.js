// Watering can usage, bed soaking, and stone-well refilling.

import { getWateringCanTier } from '../data/shopItems.js';
import { recordOrderProgress } from './villageOrders.js';

export function canWaterBed(state, bed) {
  if (!bed || !bed.unlocked) return { ok: false, reason: 'Unlock this bed first.' };
  if (state.wateringCan.water <= 0) {
    return { ok: false, reason: 'Watering can empty — refill at the stone well!' };
  }
  if (bed.moisture >= 98) {
    return { ok: false, reason: 'This bed is already thoroughly soaked.' };
  }
  return { ok: true };
}

export function waterBed(state, bed) {
  const check = canWaterBed(state, bed);
  if (!check.ok) return check;

  const tier = getWateringCanTier(state.wateringCan.tier);
  state.wateringCan.water = Math.max(0, state.wateringCan.water - 1);
  bed.moisture = Math.min(100, bed.moisture + tier.moistureBoost);
  bed.wateredToday = true;
  bed.bounceTimer = 0.35;

  // Upgraded cans gently mist adjacent unlocked beds
  let splashedNeighbors = 0;
  if (tier.splashBonus > 0) {
    for (const other of state.beds) {
      if (!other.unlocked || other.id === bed.id) continue;
      const dist = Math.abs(other.row - bed.row) + Math.abs(other.col - bed.col);
      if (dist === 1) {
        other.moisture = Math.min(100, other.moisture + tier.splashBonus);
        splashedNeighbors += 1;
      }
    }
  }

  state.stats.bedsWatered += 1;
  recordOrderProgress(state, 'water_beds', 1);
  return {
    ok: true,
    moistureBoost: tier.moistureBoost,
    moisture: bed.moisture,
    splashedNeighbors,
    splashBonus: tier.splashBonus,
    message: splashedNeighbors > 0
      ? `Watered bed (+${tier.moistureBoost}% H2O, mist to ${splashedNeighbors} neighbors).`
      : `Watered raised bed (+${tier.moistureBoost}% H2O).`,
  };
}

export function refillWateringCan(state) {
  const need = state.wateringCan.capacity - state.wateringCan.water;
  if (need <= 0) {
    return { ok: false, reason: 'Watering can is already full.' };
  }
  if (state.wellWater <= 0) {
    return { ok: false, reason: 'Well reserve is dry until tomorrow dawn.' };
  }
  const drawn = Math.min(need, state.wellWater);
  state.wateringCan.water += drawn;
  state.wellWater -= drawn;
  return {
    ok: true,
    drawn,
    message: `Refilled watering can (+${drawn} pours).`,
  };
}
