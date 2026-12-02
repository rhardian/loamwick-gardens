// Season and day progression, overnight terrace hydrology, pests/companions pass, and end-of-day summary ledger.

import { getAllCrops } from '../data/crops.js';
import { DAYS_PER_SEASON, getSeasonInfo } from '../data/seasons.js';
import { runOvernightPollination } from './breeding.js';
import { applyCompanionOvernightSoil } from './companions.js';
import { computeGardenFairRibbon, getCropMarketPrice } from './economy.js';
import { evaluateSeasonRibbon } from './fairJudging.js';
import { growCropsForDay } from './growth.js';
import { applyOvernightHydrology } from './hydrology.js';
import { applyOvernightPestCheck } from './pests.js';
import { createSeasonOrders, getOrderSummary } from './villageOrders.js';
import { applyDailyWeather, generateSeasonForecast, getTodayWeather } from './weather.js';

export function advanceDay(state, { openSummary = true } = {}) {
  const prevSeason = getSeasonInfo(state.seasonIndex);
  const prevDay = state.day;
  const prevYear = state.year;

  // 1. Overnight Loam-Wick terrace gravity seepage & compost-tea runoff feed lower beds first
  const wickReport = applyOvernightHydrology(state);
  const companionEnriched = applyCompanionOvernightSoil(state);
  const hybridsDiscovered = runOvernightPollination(state);
  const growthReport = growCropsForDay(state);
  const pestReport = applyOvernightPestCheck(state);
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
    state.orders = createSeasonOrders(state.seasonIndex);
    seasonChanged = true;
  } else {
    state.day += 1;
  }

  state.timeOfDay = 0.08;
  const weatherReport = applyDailyWeather(state);
  const guildGift = grantAntiSoftLockSeeds(state);

  const unlocked = state.beds.filter((b) => b.unlocked);
  const avgMoisture = unlocked.length > 0
    ? Math.round(unlocked.reduce((s, b) => s + b.moisture, 0) / unlocked.length)
    : 0;
  const avgFertility = unlocked.length > 0
    ? Math.round(unlocked.reduce((s, b) => s + b.fertility, 0) / unlocked.length)
    : 0;

  const nextSeasonInfo = getSeasonInfo(state.seasonIndex);
  const marketPicks = getAllCrops()
    .map((crop) => {
      const info = getCropMarketPrice(state, crop.id);
      return {
        id: crop.id,
        name: crop.shortName,
        price: info.price,
        favored: crop.favoredSeasons.includes(nextSeasonInfo.id),
      };
    })
    .sort((a, b) => (b.favored ? 1 : 0) - (a.favored ? 1 : 0) || b.price - a.price)
    .slice(0, 4);

  const orderStatus = getOrderSummary(state);
  const liveRibbon = evaluateSeasonRibbon(state);

  const summary = {
    endedDay: prevDay,
    endedSeason: prevSeason.name,
    endedYear: prevYear,
    nextDay: state.day,
    nextSeason: nextSeasonInfo.name,
    nextYear: state.year,
    seasonChanged,
    earnedToday: state.todayEarned,
    grownCount: growthReport.grownCount,
    stageUpCount: growthReport.stageUpCount,
    ripenedNames: growthReport.ripenedNames,
    frostedNames: growthReport.frostedNames,
    stuntedCount: growthReport.stuntedCount,
    hybridsDiscovered,
    wickFlowedCols: wickReport.flowedCols,
    wickTeaCols: wickReport.teaCols,
    wickTotalWater: wickReport.totalWaterWicked,
    companionEnriched,
    slugsWarded: pestReport.wardedCount,
    slugNibbled: pestReport.nibbledNames,
    liveRibbon: liveRibbon.ribbon.shortTitle,
    avgMoisture,
    avgFertility,
    ordersDone: orderStatus.done,
    ordersTotal: orderStatus.total,
    marketPicks,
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
