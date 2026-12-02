// Computes live quantified before->after action tradeoffs for the hovered raised bed and active tool.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { getCropMarketPrice } from './economy.js';
import { computeBedGrowthRate } from './frostRisk.js';
import { isBedHarvestable } from './growth.js';

export function computeBedActionPreview(state, bed) {
  if (!bed || !bed.unlocked) {
    return {
      title: 'ACTION PREVIEW',
      line1: 'Click plot to expand garden',
      line2: 'Adds new fertile oak raised bed',
      tone: 'info',
    };
  }

  const tool = state.selectedTool;
  if (tool === 0) {
    const tier = getWateringCanTier(state.wateringCan.tier);
    const beforeH2O = Math.round(bed.moisture);
    const afterH2O = Math.min(100, beforeH2O + tier.moistureBoost);
    const beforeRate = computeBedGrowthRate(state, bed);
    const afterRate = computeBedGrowthRate(state, bed, { moisture: afterH2O });
    const mistNote = tier.splashBonus > 0 ? ` · Mist +${tier.splashBonus}%` : '';
    return {
      title: `WATER PREVIEW (${tier.name.toUpperCase()})`,
      line1: `H2O ${beforeH2O}% → ${afterH2O}%${mistNote}`,
      line2: bed.cropId
        ? `Growth ${beforeRate.toFixed(1)}x → ${afterRate.toFixed(1)}x/day`
        : 'Moist loam speeds sprout start',
      tone: state.wateringCan.water > 0 ? 'water' : 'warn',
    };
  }

  if (tool === 1) {
    const crop = getCropById(state.selectedSeedId);
    if (!crop) return { title: 'SEED PREVIEW', line1: 'Select a seed packet', line2: '', tone: 'info' };
    const season = getSeasonInfo(state.seasonIndex);
    const { price } = getCropMarketPrice(state, crop.id);
    const prev = bed.lastCropId ? getCropById(bed.lastCropId) : null;
    const rotated = prev && prev.family !== crop.family;
    const monocrop = prev && prev.id === crop.id;
    const rotNote = rotated ? 'Rotation +12% Soil' : monocrop ? 'Same crop -10% Soil' : `${crop.daysToMature}d maturity`;
    const affinity = crop.favoredSeasons.includes(season.id)
      ? 'Favoured +35%'
      : crop.hostileSeasons.includes(season.id)
        ? 'Hostile season!'
        : 'Neutral season';
    return {
      title: `PLANT ${crop.shortName.toUpperCase()}`,
      line1: `${rotNote} · ~${price}g/ea`,
      line2: `${affinity}${crop.nitrogenFixer ? ' · +8% Soil' : ''}`,
      tone: monocrop ? 'warn' : 'good',
    };
  }

  if (tool === 2) {
    if (isBedHarvestable(bed)) {
      const crop = getCropById(bed.cropId);
      const { price } = getCropMarketPrice(state, bed.cropId);
      return {
        title: `HARVEST ${crop ? crop.shortName.toUpperCase() : ''}`,
        line1: `Yield ${crop.harvestYield}+ · ~${price * crop.harvestYield}g`,
        line2: crop.regrowDays > 0 ? `Perennial regrows in ${crop.regrowDays}d` : `Fair +${crop.fairPoints * crop.harvestYield} pts`,
        tone: 'good',
      };
    }
    return {
      title: 'HARVEST BASKET',
      line1: 'Wait for Stage 4 (RIPE!)',
      line2: 'Golden stars mark ripe beds',
      tone: 'info',
    };
  }

  if (tool === 3) {
    const beforeSoil = Math.round(bed.fertility);
    const afterSoil = Math.min(100, beforeSoil + 45);
    const beforeRate = computeBedGrowthRate(state, bed);
    const afterRate = computeBedGrowthRate(state, bed, { fertility: afterSoil });
    return {
      title: 'COMPOST PREVIEW',
      line1: `Soil ${beforeSoil}% → ${afterSoil}% (+45%)`,
      line2: bed.cropId ? `Growth ${beforeRate.toFixed(1)}x → ${afterRate.toFixed(1)}x` : 'Rich loam grants +1 bonus yield',
      tone: 'good',
    };
  }

  return {
    title: bed.hasCloche ? 'LIFT GLASS CLOCHE' : 'PLACE GLASS CLOCHE',
    line1: bed.hasCloche ? 'Returns cloche to inventory' : 'Blocks Frost · Drying -50%',
    line2: bed.hasCloche ? 'Bed exposed to overnight frost' : 'Protects tender blooms in Winter',
    tone: 'water',
  };
}
