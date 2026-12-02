// Deterministic daily weather generator and daily weather effects (Chamomile shade + Lower Terrace moisture retention).

import { DAYS_PER_SEASON, getSeasonInfo } from '../data/seasons.js';
import { getBedCompanionBuffs } from './companions.js';

export const WEATHER_TYPES = {
  sun: {
    id: 'sun',
    label: 'Sunny',
    shortLabel: 'Sun',
    moistureDelta: -24,
    growthMultiplier: 1.05,
    frostRisk: false,
    note: 'Warm light aids growth',
  },
  cloud: {
    id: 'cloud',
    label: 'Overcast',
    shortLabel: 'Cloud',
    moistureDelta: -14,
    growthMultiplier: 0.95,
    frostRisk: false,
    note: 'Damp air — watch for Silver Slugs',
  },
  rain: {
    id: 'rain',
    label: 'Rainy',
    shortLabel: 'Rain',
    moistureDelta: 52,
    growthMultiplier: 1.0,
    frostRisk: false,
    note: 'Soaks every bed + refills well',
  },
  heat: {
    id: 'heat',
    label: 'Heatwave',
    shortLabel: 'Heat',
    moistureDelta: -42,
    growthMultiplier: 1.15,
    frostRisk: false,
    note: 'Fast evaporation! Lower terrace & Chamomile cool',
  },
  frost: {
    id: 'frost',
    label: 'Frost',
    shortLabel: 'Frost',
    moistureDelta: -12,
    growthMultiplier: 0.7,
    frostRisk: true,
    note: 'Freezes unprotected beds & unheated sluices',
  },
};

export function generateSeasonForecast(seasonIndex, year) {
  const season = getSeasonInfo(seasonIndex);
  const forecast = [];
  let seed = (year * 7919 + seasonIndex * 104729 + 31337) >>> 0;

  for (let day = 1; day <= DAYS_PER_SEASON; day++) {
    seed = nextSeed(seed);
    let weatherId = pickWeightedWeather(season.weatherWeights, seed % 100);
    if (year === 1 && seasonIndex === 0 && day === 1) weatherId = 'sun';
    if (year === 1 && seasonIndex === 0 && day === 3) weatherId = 'rain';
    if (season.id === 'summer' && day === 6) weatherId = 'heat';
    if (season.id === 'autumn' && day === 9) weatherId = 'frost';
    if (season.id === 'winter' && (day === 4 || day === 8 || day === 11)) weatherId = 'frost';
    forecast.push(weatherId);
  }
  return forecast;
}

export function getTodayWeather(state) {
  const index = Math.max(0, Math.min(state.day - 1, state.forecast.length - 1));
  const weatherId = state.forecast[index] ?? 'sun';
  return WEATHER_TYPES[weatherId] ?? WEATHER_TYPES.sun;
}

export function applyDailyWeather(state) {
  const weather = getTodayWeather(state);
  const season = getSeasonInfo(state.seasonIndex);
  let soakedBeds = 0;

  for (const bed of state.beds) {
    if (!bed.unlocked) continue;
    if (weather.id === 'rain') {
      bed.moisture = Math.min(100, bed.moisture + weather.moistureDelta);
      soakedBeds += 1;
    } else {
      const buffs = getBedCompanionBuffs(state, bed);
      const clocheFactor = bed.hasCloche ? 0.5 : 1.0;
      const shadeFactor = buffs.shadeCooled ? 0.65 : 1.0;
      const terraceFactor = bed.row === 1 ? 0.8 : 1.0;
      const loss = Math.round(
        Math.abs(weather.moistureDelta) * season.evaporationScale * clocheFactor * shadeFactor * terraceFactor,
      );
      bed.moisture = Math.max(0, bed.moisture - loss);
    }
  }

  if (weather.id === 'rain') {
    state.wellWater = state.wellCapacity;
  } else {
    state.wellWater = Math.min(state.wellCapacity, state.wellWater + Math.ceil(state.wellCapacity * 0.65));
  }

  return { weather, soakedBeds };
}

function nextSeed(current) {
  return (Math.imul(current, 1664525) + 1013904223) >>> 0;
}

function pickWeightedWeather(weights, roll) {
  let cursor = 0;
  for (const [id, weight] of Object.entries(weights)) {
    cursor += weight;
    if (roll < cursor) return id;
  }
  return 'sun';
}
