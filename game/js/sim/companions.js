// Pure companion planting simulation: spatial pest wards, shade evaporation reduction, and nitrogen sharing.

import { getCompanionRoleInfo } from '../data/companions.js';
import { getCropById } from '../data/crops.js';
import { getGrowthStage5 } from './cropStages.js';

export function getBedCompanionBuffs(state, bed) {
  const buffs = {
    pestWarded: false,
    shadeCooled: false,
    nitrogenBoost: false,
    sources: [],
  };
  if (!bed || !bed.unlocked) return buffs;

  for (const neighbor of state.beds) {
    if (!neighbor.unlocked || neighbor.id === bed.id || !neighbor.cropId || neighbor.withered) continue;
    const dist = Math.abs(neighbor.row - bed.row) + Math.abs(neighbor.col - bed.col);
    if (dist !== 1) continue;
    if (getGrowthStage5(neighbor) < 3) continue;

    const crop = getCropById(neighbor.cropId);
    if (!crop || !crop.companionRole) continue;

    if (crop.companionRole === 'pest_ward') {
      buffs.pestWarded = true;
      buffs.sources.push({ fromBed: neighbor, roleId: 'pest_ward' });
    } else if (crop.companionRole === 'shade_cool') {
      buffs.shadeCooled = true;
      buffs.sources.push({ fromBed: neighbor, roleId: 'shade_cool' });
    } else if (crop.companionRole === 'nitrogen_halo') {
      buffs.nitrogenBoost = true;
      buffs.sources.push({ fromBed: neighbor, roleId: 'nitrogen_halo' });
    }
  }
  return buffs;
}

export function evaluateCompanionAuras(state) {
  const links = [];
  for (const sourceBed of state.beds) {
    if (!sourceBed.unlocked || !sourceBed.cropId || sourceBed.withered) continue;
    if (getGrowthStage5(sourceBed) < 3) continue;
    const crop = getCropById(sourceBed.cropId);
    if (!crop || !crop.companionRole) continue;
    const role = getCompanionRoleInfo(crop.companionRole);
    if (!role) continue;

    for (const targetBed of state.beds) {
      if (!targetBed.unlocked || targetBed.id === sourceBed.id || !targetBed.cropId || targetBed.withered) continue;
      const dist = Math.abs(sourceBed.row - targetBed.row) + Math.abs(sourceBed.col - targetBed.col);
      if (dist !== 1) continue;
      links.push({
        sourceBed,
        targetBed,
        role,
      });
    }
  }
  return links;
}

export function applyCompanionOvernightSoil(state) {
  let enrichedBeds = 0;
  for (const bed of state.beds) {
    if (!bed.unlocked) continue;
    const buffs = getBedCompanionBuffs(state, bed);
    if (buffs.nitrogenBoost) {
      bed.fertility = Math.min(100, bed.fertility + 4);
      enrichedBeds += 1;
    }
  }
  return enrichedBeds;
}
