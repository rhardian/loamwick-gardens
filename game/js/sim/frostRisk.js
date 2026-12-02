// Computes upcoming frost/heatwave/slug alerts, exposed-bed counts, and exact per-bed growth multipliers.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { isLowerBedWickFed } from './hydrology.js';
import {
  getThermalSummary,
  isBedBrazierWarmed,
  isBedFrostProtected,
  isBedThawedByWarmSluice,
} from './microclimate.js';
import { countSlugRisks } from './pests.js';
import { evaluateRootTerraceBonus } from './rootDepth.js';
import { getSoilQuality } from './soil.js';
import { getTodayWeather, WEATHER_TYPES } from './weather.js';

export function countExposedBeds(state) {
  let exposed = 0;
  for (const bed of state.beds) {
    if (!bed.unlocked || !bed.cropId || bed.withered) continue;
    if (!isBedFrostProtected(state, bed)) exposed += 1;
  }
  return exposed;
}

export function evaluateForecastAlerts(state) {
  const season = getSeasonInfo(state.seasonIndex);
  const exposed = countExposedBeds(state);
  const todayWeather = getTodayWeather(state);
  const thermal = getThermalSummary(state);
  const slugRisk = countSlugRisks(state);

  if (todayWeather.frostRisk) {
    const cloched = state.beds.filter((b) => b.unlocked && b.hasCloche).length;
    const defLabel = thermal.lit ? `BRAZIER + ${cloched} CLOCHE` : `${cloched} CLOCHED`;
    return {
      severity: exposed > 0 ? 'danger' : 'safe',
      headline: exposed > 0 ? `FROST TODAY · ${exposed} EXPOSED` : `FROST SAFE · ${defLabel}`,
      detail: exposed > 0 ? 'Light Brazier or place Cloche!' : 'Brazier, cloches & hardy crops hold',
    };
  }

  for (let offset = 1; offset <= 3; offset++) {
    const idx = state.day - 1 + offset;
    if (idx >= state.forecast.length) break;
    const wId = state.forecast[idx];
    if (wId === 'frost') {
      const slugHint = slugRisk.exposed > 0 ? ` · ${slugRisk.exposed} SLUG` : '';
      return {
        severity: exposed > 0 ? 'danger' : 'warn',
        headline: `FROST ${offset}d · ${exposed} EXPOSED${slugHint}`,
        detail: exposed > 0 ? 'Cloche or Brazier before freeze' : 'Hardy & shielded beds ready',
      };
    }
    if (wId === 'heat') {
      return {
        severity: 'warn',
        headline: `HEATWAVE IN ${offset}d · -42% H2O`,
        detail: 'Lower Terrace & Chamomile cool',
      };
    }
  }

  if (slugRisk.exposed > 0) {
    return {
      severity: 'warn',
      headline: `SLUGS TONIGHT · ${slugRisk.exposed} AT RISK`,
      detail: 'Dam sluice or plant Marigold',
    };
  }

  if (slugRisk.warded > 0) {
    return {
      severity: 'safe',
      headline: `SLUGS WARDED · ${slugRisk.warded} SAFE`,
      detail: 'Marigold & cloches keep slugs out',
    };
  }

  const daysToMarket = season.marketEventDay - state.day;
  if (daysToMarket > 0 && daysToMarket <= 3) {
    return {
      severity: 'info',
      headline: `${season.marketEventLabel.toUpperCase()} IN ${daysToMarket}d`,
      detail: '+25% stall prices on event day',
    };
  }

  const tomorrowId = state.forecast[state.day] ?? null;
  if (tomorrowId === 'rain') {
    return {
      severity: 'safe',
      headline: 'RAIN TOMORROW · +52% SOAK',
      detail: 'Free watering & full well refill',
    };
  }

  const wInfo = tomorrowId ? WEATHER_TYPES[tomorrowId] : todayWeather;
  return {
    severity: 'info',
    headline: `TOMORROW: ${(wInfo?.label ?? 'Sunny').toUpperCase()}`,
    detail: wInfo?.note ?? 'Steady growing weather',
  };
}

export function computeBedGrowthRate(state, bed, override = {}) {
  if (!bed || !bed.unlocked || !bed.cropId || bed.withered) return 0;
  const crop = getCropById(bed.cropId);
  if (!crop) return 0;

  const moisture = override.moisture ?? bed.moisture;
  const fertility = override.fertility ?? bed.fertility;
  const hasCloche = override.hasCloche ?? bed.hasCloche;

  if (moisture < 15) return 0;

  const season = getSeasonInfo(state.seasonIndex);
  const weather = getTodayWeather(state);
  const soil = getSoilQuality({ fertility });
  const favored = crop.favoredSeasons.includes(season.id);
  const hostile = crop.hostileSeasons.includes(season.id);
  const warmed = isBedBrazierWarmed(state, bed) || isBedThawedByWarmSluice(state, bed);
  const rootBonus = evaluateRootTerraceBonus(bed, isLowerBedWickFed(state, bed));

  let rate = 1.0 * weather.growthMultiplier * soil.multiplier;
  if (moisture >= 55) rate += 0.15;
  if (favored) rate += 0.28;
  rate += rootBonus.bonus;
  if (hostile && !hasCloche && !warmed) rate *= 0.45;
  if ((hasCloche || warmed) && weather.frostRisk) rate = Math.max(rate, 0.85);
  return Number(rate.toFixed(2));
}
