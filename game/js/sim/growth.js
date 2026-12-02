// Crop planting, 5-stage overnight growth with root-depth terrace bonuses, frost/brazier checks, and harvesting.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getGrowthStage5, MAX_GROWTH_STAGE } from './cropStages.js';
import { isLowerBedWickFed } from './hydrology.js';
import { isBedBrazierWarmed, isBedFrostProtected, isBedThawedByWarmSluice } from './microclimate.js';
import { evaluateRootTerraceBonus } from './rootDepth.js';
import { drainSoilDaily, getSoilQuality, recordCropRotation } from './soil.js';
import { recordOrderProgress } from './villageOrders.js';
import { getTodayWeather } from './weather.js';

export function getGrowthStage(bed) {
  return getGrowthStage5(bed);
}

export function isBedHarvestable(bed) {
  return Boolean(bed && bed.unlocked && bed.cropId && !bed.withered && getGrowthStage5(bed) >= MAX_GROWTH_STAGE);
}

export function plantSeedInBed(state, bed, cropId) {
  if (!bed || !bed.unlocked) {
    return { ok: false, reason: 'Unlock this raised bed first.' };
  }
  if (bed.cropId && !bed.withered) {
    return { ok: false, reason: 'This bed already holds a growing crop.' };
  }
  const crop = getCropById(cropId);
  if (!crop) {
    return { ok: false, reason: 'Select a seed packet first.' };
  }
  const owned = state.seeds[cropId] ?? 0;
  if (owned <= 0) {
    return { ok: false, reason: `Out of ${crop.shortName} seeds — visit the stall.` };
  }

  state.seeds[cropId] = owned - 1;
  const rotation = recordCropRotation(bed, cropId);
  bed.cropId = cropId;
  bed.growthDays = 0;
  bed.withered = false;
  bed.slugNibbled = false;
  bed.hybridBloomId = null;
  bed.justGrewStage = false;
  bed.bounceTimer = 0.4;
  bed.stagePopTimer = 0.45;
  state.stats.cropsPlanted += 1;
  if (rotation.rotated) recordOrderProgress(state, 'rotate_soil', 1);

  const bonusNote = rotation.rotated ? ' (Crop rotation +12% soil!)' : '';
  return {
    ok: true,
    rotated: rotation.rotated,
    message: `Planted ${crop.name}${bonusNote}`,
  };
}

export function clearBedWithTrowel(bed) {
  if (!bed || !bed.unlocked) {
    return { ok: false, reason: 'This plot is not built yet.' };
  }
  if (!bed.cropId) {
    return { ok: false, reason: 'Nothing to clear in this bed.' };
  }
  const wasWithered = bed.withered;
  bed.lastCropId = bed.cropId;
  bed.cropId = null;
  bed.growthDays = 0;
  bed.withered = false;
  bed.slugNibbled = false;
  bed.bounceTimer = 0.3;
  return {
    ok: true,
    message: wasWithered ? 'Cleared frost-bitten stems.' : 'Dug up bed and loosened loam.',
  };
}

export function placeClocheOnBed(state, bed) {
  if (!bed || !bed.unlocked) {
    return { ok: false, reason: 'Unlock this raised bed first.' };
  }
  if (bed.hasCloche) {
    bed.hasCloche = false;
    state.supplies.cloche += 1;
    bed.bounceTimer = 0.3;
    return { ok: true, removed: true, message: 'Lifted glass cloche back into storage.' };
  }
  if (state.supplies.cloche <= 0) {
    return { ok: false, reason: 'No glass cloches left — buy one at the stall.' };
  }
  state.supplies.cloche -= 1;
  bed.hasCloche = true;
  bed.bounceTimer = 0.35;
  recordOrderProgress(state, 'place_cloche', 1);
  return { ok: true, removed: false, message: 'Placed glass cloche (blocks frost & slugs).' };
}

export function harvestBed(state, bed) {
  if (!isBedHarvestable(bed)) {
    return { ok: false, reason: 'Crop is not ripe (Stage 5) for harvest yet.' };
  }
  const crop = getCropById(bed.cropId);
  if (!crop) return { ok: false, reason: 'Unknown crop.' };

  const soil = getSoilQuality(bed);
  const season = getSeasonInfo(state.seasonIndex);
  const favored = crop.favoredSeasons.includes(season.id);
  const extraYield = (soil.multiplier >= 1.2 && (favored || bed.rotationBonus)) ? 1 : 0;
  const amount = crop.harvestYield + extraYield;

  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + amount;
  state.stats.totalHarvested += amount;
  state.stats.cropsHarvestedTypes[crop.id] = (state.stats.cropsHarvestedTypes[crop.id] ?? 0) + amount;
  state.fairScore += crop.fairPoints * amount + (favored ? 6 : 0);
  recordOrderProgress(state, `harvest_${crop.id}`, amount);
  recordOrderProgress(state, 'fair_score', 0);

  bed.lastCropId = crop.id;
  bed.hybridBloomId = null;
  bed.justGrewStage = false;
  bed.slugNibbled = false;
  bed.bounceTimer = 0.5;
  if (crop.nitrogenFixer) {
    bed.fertility = Math.min(100, bed.fertility + 8);
  } else {
    bed.fertility = Math.max(12, bed.fertility - Math.round(crop.fertilityDrain * 0.45));
  }

  if (crop.regrowDays > 0) {
    bed.growthDays = Math.max(0, crop.daysToMature - crop.regrowDays);
    bed.stagePopTimer = 0.4;
  } else {
    bed.cropId = null;
    bed.growthDays = 0;
    bed.rotationBonus = false;
  }

  const suffix = crop.nitrogenFixer
    ? ' (regrows +8% soil!)'
    : crop.regrowDays > 0
      ? ' (regrowing!)'
      : '';
  return {
    ok: true,
    crop,
    amount,
    regrows: crop.regrowDays > 0,
    message: `Harvested ${amount}x ${crop.name}${suffix}`,
  };
}

export function growCropsForDay(state) {
  const season = getSeasonInfo(state.seasonIndex);
  const weather = getTodayWeather(state);
  const report = {
    grownCount: 0,
    stageUpCount: 0,
    ripenedNames: [],
    frostedNames: [],
    stuntedCount: 0,
  };

  for (const bed of state.beds) {
    if (!bed.unlocked) continue;
    drainSoilDaily(bed);
    bed.wateredToday = false;
    bed.justGrewStage = false;
    bed.slugNibbled = false;

    if (!bed.cropId || bed.withered) continue;
    const crop = getCropById(bed.cropId);
    if (!crop) continue;

    if (weather.frostRisk && !isBedFrostProtected(state, bed)) {
      bed.withered = true;
      report.frostedNames.push(crop.shortName);
      continue;
    }

    const prevStage = getGrowthStage5(bed);
    const hostile = crop.hostileSeasons.includes(season.id);
    const favored = crop.favoredSeasons.includes(season.id);
    const soil = getSoilQuality(bed);
    const warmed = isBedBrazierWarmed(state, bed) || isBedThawedByWarmSluice(state, bed);
    const rootBonus = evaluateRootTerraceBonus(bed, isLowerBedWickFed(state, bed));

    if (bed.moisture < 15) {
      report.stuntedCount += 1;
      continue;
    }

    let delta = 1.0 * weather.growthMultiplier * soil.multiplier;
    if (bed.moisture >= 55) delta += 0.15;
    if (favored) delta += 0.28;
    delta += rootBonus.bonus;
    if (hostile && !bed.hasCloche && !warmed) delta *= 0.45;
    if ((bed.hasCloche || warmed) && weather.frostRisk) delta = Math.max(delta, 0.85);

    bed.growthDays = Math.min(crop.daysToMature, Number((bed.growthDays + delta).toFixed(2)));
    const nextStage = getGrowthStage5(bed);

    if (nextStage > prevStage) {
      bed.stagePopTimer = 0.85;
      bed.justGrewStage = true;
      report.stageUpCount += 1;
    }
    report.grownCount += 1;
    if (prevStage < MAX_GROWTH_STAGE && nextStage >= MAX_GROWTH_STAGE) {
      report.ripenedNames.push(crop.shortName);
    }
  }

  return report;
}
