// Telegraphed Silver Slug pest simulation: creeps toward damp unwarded beds on cool or damp nights.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getBedCompanionBuffs } from './companions.js';
import { getGrowthStage5 } from './cropStages.js';
import { getTodayWeather } from './weather.js';

export function isSlugActiveWeather(state) {
  const season = getSeasonInfo(state.seasonIndex);
  const weather = getTodayWeather(state);
  if (weather.id === 'frost' || season.id === 'winter') return false;
  return weather.id === 'rain' || weather.id === 'cloud' || season.id === 'autumn';
}

export function getActivePestThreats(state) {
  if (!isSlugActiveWeather(state)) return [];
  const threats = [];

  for (const bed of state.beds) {
    if (!bed.unlocked || !bed.cropId || bed.withered) continue;
    const crop = getCropById(bed.cropId);
    if (!crop || crop.companionRole === 'pest_ward') continue;
    if (getGrowthStage5(bed) < 2) continue;
    if (bed.moisture < 42) continue;

    const buffs = getBedCompanionBuffs(state, bed);
    const warded = buffs.pestWarded || bed.hasCloche;
    threats.push({
      bed,
      crop,
      warded,
      wardReason: bed.hasCloche ? 'Glass Cloche' : buffs.pestWarded ? 'Marigold Ward' : null,
    });
  }

  return threats;
}

export function applyOvernightPestCheck(state) {
  const threats = getActivePestThreats(state);
  const nibbledNames = [];
  let wardedCount = 0;

  for (const threat of threats) {
    if (threat.warded) {
      wardedCount += 1;
      continue;
    }
    // Unwarded damp beds lose a bit of growth to Silver Slugs overnight
    const bed = threat.bed;
    bed.growthDays = Math.max(0.2, Number((bed.growthDays - 0.55).toFixed(2)));
    bed.slugNibbled = true;
    nibbledNames.push(threat.crop.shortName);
  }

  return {
    nibbledNames,
    wardedCount,
    threatCount: threats.length,
  };
}

export function countSlugRisks(state) {
  const threats = getActivePestThreats(state);
  let exposed = 0;
  let warded = 0;
  for (const item of threats) {
    if (item.warded) warded += 1;
    else exposed += 1;
  }
  return { exposed, warded, total: threats.length };
}
