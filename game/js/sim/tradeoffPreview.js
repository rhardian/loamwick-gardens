// Computes live quantified before->after action tradeoffs, Loam-Wick terrace cascades, and root-depth fit.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { getBedCompanionBuffs } from './companions.js';
import { getCropMarketPrice } from './economy.js';
import { computeBedGrowthRate } from './frostRisk.js';
import { isBedHarvestable } from './growth.js';
import { getColumnWickFlow, isLowerBedWickFed } from './hydrology.js';
import { isBedBrazierWarmed, isBedThawedByWarmSluice } from './microclimate.js';
import { evaluateRootTerraceBonus, getCropRootProfile } from './rootDepth.js';

export function computeSluiceActionPreview(state, col) {
  const flow = getColumnWickFlow(state, col);
  if (!flow.open) {
    return {
      title: `SLUICE GATE #${col + 1} · DAMMED`,
      line1: `Holds water on Upper Bed #${col + 1}`,
      line2: `Click to OPEN & wick +16% ↓ Bed #${col + 6}`,
      tone: 'warn',
    };
  }
  if (flow.status === 'frozen') {
    return {
      title: `SLUICE GATE #${col + 1} · FROZEN`,
      line1: 'Frost sealed limestone spout',
      line2: 'Light Copper Brazier to thaw flow ↓',
      tone: 'warn',
    };
  }
  return {
    title: `SLUICE GATE #${col + 1} · ${flow.tag}`,
    line1: flow.active
      ? `Wicks +${flow.waterTransfer}% H2O${flow.soilTransfer > 0 ? ` · +${flow.soilTransfer}% Soil ↓` : ' ↓'}`
      : `Water Upper Bed #${col + 1} ≥68% to wick`,
    line2: 'Click to DAM & block runoff / slugs',
    tone: 'water',
  };
}

export function computeBedActionPreview(state, bed) {
  if (state.hoveredSluiceCol >= 0) {
    return computeSluiceActionPreview(state, state.hoveredSluiceCol);
  }
  if (!bed || !bed.unlocked) {
    return {
      title: 'ACTION PREVIEW',
      line1: 'Click plot to expand terrace',
      line2: 'Adds fertile raised oak bed',
      tone: 'info',
    };
  }

  const buffs = getBedCompanionBuffs(state, bed);
  const warmed = isBedBrazierWarmed(state, bed) || isBedThawedByWarmSluice(state, bed);
  const rootFit = evaluateRootTerraceBonus(bed, isLowerBedWickFed(state, bed));
  const auraNote = warmed
    ? ' · +4°C Warm'
    : rootFit.active
      ? ` · ${rootFit.tag}`
      : buffs.shadeCooled
        ? ' · -35% Dry'
        : buffs.pestWarded
          ? ' · Slug Ward'
          : '';

  const tool = state.selectedTool;
  if (tool === 0) {
    const tier = getWateringCanTier(state.wateringCan.tier);
    const beforeH2O = Math.round(bed.moisture);
    const afterH2O = Math.min(100, beforeH2O + tier.moistureBoost);
    const beforeRate = computeBedGrowthRate(state, bed);
    const afterRate = computeBedGrowthRate(state, bed, { moisture: afterH2O });

    // Show cascading Loam-Wick transfer when watering an Upper Terrace bed!
    let cascadeTag = tier.splashBonus > 0 ? ` · Mist +${tier.splashBonus}%` : '';
    if (bed.row === 0) {
      const afterFlow = getColumnWickFlow(state, bed.col, afterH2O);
      if (afterFlow.active) {
        cascadeTag = ` · Wicks +${afterFlow.waterTransfer}% ↓`;
      } else if (!afterFlow.open) {
        cascadeTag = ' · Dammed ↑';
      }
    }
    return {
      title: `WATER (${bed.row === 0 ? 'UPPER' : 'LOWER'} · ${tier.name.toUpperCase()})`,
      line1: `H2O ${beforeH2O}% → ${afterH2O}%${cascadeTag}`,
      line2: bed.cropId
        ? `Growth ${beforeRate.toFixed(1)}x → ${afterRate.toFixed(1)}x${auraNote}`
        : `Moist loam feeds terrace${auraNote}`,
      tone: state.wateringCan.water > 0 ? 'water' : 'warn',
    };
  }

  if (tool === 1) {
    const crop = getCropById(state.selectedSeedId);
    if (!crop) return { title: 'SEED PREVIEW', line1: 'Select a seed packet', line2: '', tone: 'info' };
    const { price } = getCropMarketPrice(state, crop.id);
    const root = getCropRootProfile(crop.id);
    const prev = bed.lastCropId ? getCropById(bed.lastCropId) : null;
    const rotated = prev && prev.family !== crop.family;
    const monocrop = prev && prev.id === crop.id;
    const rotNote = rotated ? 'Rotation +12% Soil' : monocrop ? 'Same crop -10%' : `${crop.daysToMature}d · ~${price}g`;
    const terraceFit = root.idealRow === bed.row
      ? `${root.shortTag} FIT ✓ (${root.idealRow === 0 ? '+15% Sun' : '+22% Wick'})`
      : `${root.label} · Best ${root.idealRow === 0 ? 'Upper' : 'Lower'}`;
    return {
      title: `PLANT ${crop.shortName.toUpperCase()}`,
      line1: rotNote,
      line2: terraceFit,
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
      line1: 'Wait for Stage 5 (RIPE!)',
      line2: 'Golden stars mark ripe beds',
      tone: 'info',
    };
  }

  if (tool === 3) {
    const beforeSoil = Math.round(bed.fertility);
    const afterSoil = Math.min(100, beforeSoil + 45);
    const teaHint = bed.row === 0 ? ' · Feeds Tea +8% ↓' : '';
    return {
      title: 'COMPOST PREVIEW',
      line1: `Soil ${beforeSoil}% → ${afterSoil}%${teaHint}`,
      line2: bed.row === 0 ? 'Open sluice wicks Compost Tea ↓' : 'Rich loam grants +1 bonus yield',
      tone: 'good',
    };
  }

  return {
    title: bed.hasCloche ? 'LIFT GLASS CLOCHE' : 'PLACE GLASS CLOCHE',
    line1: bed.hasCloche ? 'Returns cloche to inventory' : 'Blocks Frost, Slugs · -50% Dry',
    line2: bed.hasCloche ? 'Bed exposed to frost & slugs' : 'Shields tender blooms year-round',
    tone: 'water',
  };
}
