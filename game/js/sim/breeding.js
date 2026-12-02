// Pure simulation logic for adjacent-bed flower cross-pollination, blooming hybrids, and Almanac tracking.

import { getAllCrops } from '../data/crops.js';
import { getAllHybrids, matchHybridPair } from '../data/hybrids.js';
import { getGrowthStage5 } from './cropStages.js';
import { recordOrderProgress } from './villageOrders.js';

export function getActivePollinationPairs(state) {
  const pairs = [];
  for (const bedA of state.beds) {
    if (!bedA.unlocked || !bedA.cropId || bedA.withered) continue;
    if (getGrowthStage5(bedA) < 4 || bedA.moisture < 35) continue;

    for (const bedB of state.beds) {
      if (bedB.id <= bedA.id || !bedB.unlocked || !bedB.cropId || bedB.withered) continue;
      const manhattan = Math.abs(bedA.row - bedB.row) + Math.abs(bedA.col - bedB.col);
      if (manhattan !== 1) continue;
      if (getGrowthStage5(bedB) < 4 || bedB.moisture < 35) continue;

      const hybrid = matchHybridPair(bedA.cropId, bedB.cropId);
      if (!hybrid) continue;
      pairs.push({ bedA, bedB, hybrid });
    }
  }
  return pairs;
}

export function runOvernightPollination(state) {
  const discoveredNow = [];
  if (!state.almanac) {
    state.almanac = createAlmanacState();
  }

  const pairs = getActivePollinationPairs(state);
  for (const { bedA, bedB, hybrid } of pairs) {
    const hostBed = bedA.cropId === 'moonlily' ? bedA : bedB;
    hostBed.hybridBloomId = hybrid.id;

    const alreadyFound = Boolean(state.almanac.hybrids[hybrid.id]);
    state.almanac.hybrids[hybrid.id] = (state.almanac.hybrids[hybrid.id] ?? 0) + 1;
    state.fairScore += alreadyFound ? 28 : hybrid.fairBonus;
    state.coins += alreadyFound ? 35 : hybrid.sellBonus;
    state.todayEarned += alreadyFound ? 35 : hybrid.sellBonus;
    recordOrderProgress(state, 'breed_hybrid', 1);
    recordOrderProgress(state, 'fair_score', 0);

    if (!alreadyFound) {
      discoveredNow.push(hybrid.name);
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
