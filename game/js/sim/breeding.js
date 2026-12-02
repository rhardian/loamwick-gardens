// Pure simulation logic for overnight flower cross-breeding and Botanical Almanac tracking.

import { getAllCrops } from '../data/crops.js';
import { getAllHybrids, matchHybridPair } from '../data/hybrids.js';
import { getGrowthStage } from './growth.js';

export function runOvernightPollination(state) {
  const discoveredNow = [];
  if (!state.almanac) {
    state.almanac = createAlmanacState();
  }

  for (const bedA of state.beds) {
    if (!bedA.unlocked || !bedA.cropId || bedA.withered) continue;
    if (getGrowthStage(bedA) < 3 || bedA.moisture < 35) continue;

    for (const bedB of state.beds) {
      if (bedB.id <= bedA.id || !bedB.unlocked || !bedB.cropId || bedB.withered) continue;
      const manhattan = Math.abs(bedA.row - bedB.row) + Math.abs(bedA.col - bedB.col);
      if (manhattan !== 1) continue;
      if (getGrowthStage(bedB) < 3 || bedB.moisture < 35) continue;

      const hybrid = matchHybridPair(bedA.cropId, bedB.cropId);
      if (!hybrid) continue;

      const alreadyFound = Boolean(state.almanac.hybrids[hybrid.id]);
      state.almanac.hybrids[hybrid.id] = (state.almanac.hybrids[hybrid.id] ?? 0) + 1;
      state.fairScore += alreadyFound ? 25 : hybrid.fairBonus;
      state.coins += alreadyFound ? 35 : hybrid.sellBonus;
      state.todayEarned += alreadyFound ? 35 : hybrid.sellBonus;
      if (!alreadyFound) {
        discoveredNow.push(hybrid.name);
      }
    }
  }

  return discoveredNow;
}

export function createAlmanacState() {
  return {
    hybrids: {},
  };
}

export function getAlmanacProgress(state) {
  const crops = getAllCrops();
  const hybrids = getAllHybrids();
  const harvestedTypes = state.stats?.cropsHarvestedTypes ?? {};
  const knownCrops = crops.filter((c) => (harvestedTypes[c.id] ?? 0) > 0).length;
  const knownHybrids = hybrids.filter((h) => (state.almanac?.hybrids?.[h.id] ?? 0) > 0).length;
  return {
    knownCrops,
    totalCrops: crops.length,
    knownHybrids,
    totalHybrids: hybrids.length,
  };
}
