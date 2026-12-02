// Season and day progression, end-of-day summaries, and anti-soft-lock seed grant.

import { DAYS_PER_SEASON, getSeasonInfo } from '../data/seasons.js';
import { runOvernightPollination } from './breeding.js';
import { computeGardenFairRibbon } from './economy.js';
import { growCropsForDay } from './growth.js';
import { applyDailyWeather, generateSeasonForecast, getTodayWeather } from './weather.js';

export function advanceDay(state, { openSummary = true } = {}) {
  const prevSeason = getSeasonInfo(state.seasonIndex);
  const prevDay = state.day;
  const prevYear = state.year;

  const hybridsDiscovered = runOvernightPollination(state);
  const growthReport = growCropsForDay(state);
  let fairAward = null;
  let seasonChanged = false;

  if (state.day >= DAYS_PER_SEASON) {
    if (prevSeason.id === 'winter') {
      fairAward = computeGardenFairRibbon(state);
      state.year += 1;
    }
    state.seasonIndex = (state.seasonIndex + 1) % 4;
    state.day = 1;
    state.forecast = generateSeasonForecast(state.seasonIndex, state.year);
    seasonChanged = true;
  } else {
    state.day += 1;
  }

  state.timeOfDay = 0.08;
  const weatherReport = applyDailyWeather(state);
  const guildGift = grantAntiSoftLockSeeds(state);

  const summary = {
    endedDay: prevDay,
    endedSeason: prevSeason.name,
    endedYear: prevYear,
    nextDay: state.day,
    nextSeason: getSeasonInfo(state.seasonIndex).name,
    nextYear: state.year,
    seasonChanged,
    earnedToday: state.todayEarned,
    grownCount: growthReport.grownCount,
    ripenedNames: growthReport.ripenedNames,
    frostedNames: growthReport.frostedNames,
    stuntedCount: growthReport.stuntedCount,
    hybridsDiscovered,
    nextWeather: weatherReport.weather,
    guildGift,
    fairAward,
  };

  state.todayEarned = 0;
  state.lastSummary = summary;
  if (openSummary) {
    state.modal = 'summary';
  }
  return summary;
}

export function getCalendarDays(state) {
  const season = getSeasonInfo(state.seasonIndex);
  const cells = [];
  for (let day = 1; day <= DAYS_PER_SEASON; day++) {
    cells.push({
      day,
      weatherId: state.forecast[day - 1] ?? 'sun',
      isToday: day === state.day,
      isPast: day < state.day,
      isMarketEvent: day === season.marketEventDay,
      eventLabel: day === season.marketEventDay ? season.marketEventLabel : '',
    });
  }
  return cells;
}

export function getDaylightLabel(timeOfDay) {
  if (timeOfDay < 0.3) return 'Morning';
  if (timeOfDay < 0.62) return 'Midday';
  if (timeOfDay < 0.85) return 'Golden Hour';
  return 'Dusk';
}

function grantAntiSoftLockSeeds(state) {
  const totalSeeds = Object.values(state.seeds).reduce((sum, n) => sum + (n ?? 0), 0);
  const totalHarvest = Object.values(state.harvest).reduce((sum, n) => sum + (n ?? 0), 0);
  const activeCrops = state.beds.some((bed) => bed.unlocked && bed.cropId && !bed.withered);

  if (state.coins < 6 && totalSeeds === 0 && totalHarvest === 0 && !activeCrops) {
    state.seeds.radish = (state.seeds.radish ?? 0) + 2;
    state.selectedSeedId = 'radish';
    return 'Loamwick Seed Guild gifted 2 Crisp Radish packets!';
  }
  return null;
}

export function getCurrentWeatherSummary(state) {
  return getTodayWeather(state);
}
