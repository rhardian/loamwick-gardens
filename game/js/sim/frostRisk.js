// Computes upcoming frost/heatwave alerts, exposed-bed counts, and exact per-bed growth multipliers.

import { getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { getSoilQuality } from './soil.js';
import { getTodayWeather, WEATHER_TYPES } from './weather.js';

export function countExposedBeds(state) {
  let exposed = 0;
  for (const bed of state.beds) {
    if (!bed.unlocked || !bed.cropId || bed.withered || bed.hasCloche) continue;
    const crop = getCropById(bed.cropId);
    if (crop && !crop.frostHardy) exposed += 1;
  }
  return exposed;
}

export function evaluateForecastAlerts(state) {
  const season = getSeasonInfo(state.seasonIndex);
  const exposed = countExposedBeds(state);
  const todayWeather = getTodayWeather(state);

  if (todayWeather.frostRisk) {
    const cloched = state.beds.filter((b) => b.unlocked && b.hasCloche).length;
    return {
      severity: exposed > 0 ? 'danger' : 'safe',
      headline: exposed > 0 ? `FROST TODAY · ${exposed} EXPOSED` : `FROST TODAY · ${cloched} CLOCHED`,
      detail: exposed > 0 ? 'Place Glass Cloche before dusk!' : 'Cloches & hardy crops hold',
    };
  }

  // Scan the next 3 upcoming days in the season forecast
  for (let offset = 1; offset <= 3; offset++) {
    const idx = state.day - 1 + offset;
    if (idx >= state.forecast.length) break;
    const wId = state.forecast[idx];
    if (wId === 'frost') {
      return {
        severity: exposed > 0 ? 'danger' : 'warn',
        headline: `FROST IN ${offset}d · ${exposed} EXPOSED`,
        detail: exposed > 0 ? 'Cloche tender beds in time' : 'Hardy & cloched beds ready',
      };
    }
    if (wId === 'heat') {
      return {
        severity: 'warn',
        headline: `HEATWAVE IN ${offset}d · -42% H2O`,
        detail: 'Keep well full & water deeply',
      };
    }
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

  let rate = 1.0 * weather.growthMultiplier * soil.multiplier;
  if (moisture >= 55) rate += 0.15;
  if (favored) rate += 0.28;
  if (hostile && !hasCloche) rate *= 0.45;
  if (hasCloche && weather.frostRisk) rate = Math.max(rate, 0.75);
  return Number(rate.toFixed(2));
}
