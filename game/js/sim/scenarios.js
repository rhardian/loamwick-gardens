// Deterministic mid-game seasonal scenarios built purely from the simulation's own functions.
// Dev hotkeys: F5 Day Summary after Summer growth, F6 Summer, F7 Autumn, F8 Next Day, F9 Winter, F10 New Game.

import { getWateringCanTier } from '../data/shopItems.js';
import { advanceDay } from './calendar.js';
import { createGardenState } from './state.js';
import { createSeasonOrders } from './villageOrders.js';
import { generateSeasonForecast } from './weather.js';

export function buildSeasonalScenario(presetId) {
  if (presetId === 'summer') return buildSummerMidGame();
  if (presetId === 'summary') return buildSummerEndOfDaySummary();
  if (presetId === 'autumn') return buildAutumnHarvest();
  if (presetId === 'winter') return buildWinterFrost();
  return createGardenState();
}

function buildSummerMidGame() {
  const s = createGardenState();
  s.year = 1;
  s.seasonIndex = 1;
  s.day = 7;
  s.timeOfDay = 0.42;
  s.forecast = generateSeasonForecast(1, 1);
  s.forecast[7] = 'heat'; // Visible Heatwave forecast tomorrow (Day 8)
  s.coins = 148;
  s.todayEarned = 76;
  s.fairScore = 340;

  const copper = getWateringCanTier(1);
  s.wateringCan = { tier: copper.tier, capacity: copper.capacity, water: 7 };
  s.wellCapacity = 20;
  s.wellWater = 16;

  s.seeds = { radish: 4, snappea: 2, tomato: 3, pepper: 5, beetroot: 2, squash: 3, parsnip: 1, moonlily: 2 };
  s.harvest = { radish: 4, snappea: 3, tomato: 5, pepper: 2, beetroot: 0, squash: 0, parsnip: 0, moonlily: 1 };
  s.supplies = { compost: 3, cloche: 2 };
  s.selectedTool = 0;
  s.selectedSeedId = 'pepper';

  // All 8 beds built: 4 growth stages + adjacent Moonlily (Bed #4) & Tomato (Bed #8) cross-pollinating!
  const setups = [
    { cropId: 'tomato', growthDays: 6.0, moisture: 82, fertility: 86, cloche: false, rotated: true },
    { cropId: 'pepper', growthDays: 3.6, moisture: 58, fertility: 78, cloche: false, rotated: true },
    { cropId: 'radish', growthDays: 1.2, moisture: 42, fertility: 92, cloche: false, rotated: false },
    { cropId: 'moonlily', growthDays: 10.0, moisture: 88, fertility: 74, cloche: false, rotated: true },
    { cropId: 'snappea', growthDays: 4.0, moisture: 74, fertility: 96, cloche: false, rotated: false },
    { cropId: 'squash', growthDays: 0.4, moisture: 54, fertility: 80, cloche: false, rotated: false },
    { cropId: 'pepper', growthDays: 5.0, moisture: 79, fertility: 68, cloche: false, rotated: true },
    { cropId: 'tomato', growthDays: 4.6, moisture: 62, fertility: 76, cloche: false, rotated: false },
  ];
  applyBedSetups(s, setups);

  s.orders = createSeasonOrders(1);
  s.orders[0].progress = 4;
  s.orders[0].completed = true;
  s.orders[1].progress = 2;
  s.orders[1].completed = true;
  s.orders[2].progress = 0;

  s.gardener.x = 634;
  s.gardener.y = 338;
  s.gardener.facingX = -1;
  s.gardener.facingY = 0;
  s.gardener.actionType = 'water';
  s.gardener.actionTimer = 0.78;
  s.hoveredBedId = 1;
  s.actionCallout = { x: 545, y: 274, text: '+56% H2O · MIST ×2', tone: 'water', timer: 3.2 };
  s.almanac = { hybrids: {} };
  s.stats.cropsHarvestedTypes = { radish: 8, snappea: 6, tomato: 7, pepper: 4, moonlily: 1 };
  s.toast = { text: '', timer: 0, kind: 'info' };
  return s;
}

function buildSummerEndOfDaySummary() {
  // Starts from the exact Summer Day 7 state and runs real advanceDay() so Beds #6 & #8 visibly grow overnight!
  const s = buildSummerMidGame();
  s.beds[5].growthDays = 1.7; // Ensures Stage 1 -> Stage 2 jump overnight!
  s.beds[7].growthDays = 5.2; // Ensures Stage 3 -> Stage 4 (RIPE!) jump overnight!
  advanceDay(s, { openSummary: true });
  s.gardener.x = 634;
  s.gardener.y = 550;
  s.gardener.facingX = -1;
  s.gardener.actionType = 'none';
  s.gardener.actionTimer = 0;
  s.hoveredBedId = 7;
  s.actionCallout = null;
  return s;
}

function buildAutumnHarvest() {
  const s = createGardenState();
  s.year = 1;
  s.seasonIndex = 2;
  s.day = 10;
  s.timeOfDay = 0.66;
  s.forecast = generateSeasonForecast(2, 1);
  s.forecast[10] = 'frost'; // Frost alert tomorrow (Day 11)!
  s.coins = 236;
  s.todayEarned = 118;
  s.fairScore = 560;

  const copper = getWateringCanTier(1);
  s.wateringCan = { tier: copper.tier, capacity: copper.capacity, water: 6 };
  s.wellCapacity = 26;
  s.wellWater = 20;

  s.seeds = { radish: 2, snappea: 1, tomato: 1, pepper: 1, beetroot: 4, squash: 3, parsnip: 4, moonlily: 2 };
  s.harvest = { radish: 2, snappea: 2, tomato: 3, pepper: 2, beetroot: 4, squash: 3, parsnip: 0, moonlily: 2 };
  s.supplies = { compost: 4, cloche: 3 };
  s.selectedTool = 0;
  s.selectedSeedId = 'squash';

  const setups = [
    { cropId: 'squash', growthDays: 7.0, moisture: 78, fertility: 76, cloche: false, rotated: true },
    { cropId: 'beetroot', growthDays: 5.0, moisture: 84, fertility: 82, cloche: false, rotated: true },
    { cropId: 'moonlily', growthDays: 10.0, moisture: 80, fertility: 78, cloche: true, hybrid: 'dahlia', rotated: true },
    { cropId: 'parsnip', growthDays: 5.5, moisture: 70, fertility: 88, cloche: false, rotated: false },
    { cropId: 'beetroot', growthDays: 2.1, moisture: 46, fertility: 90, cloche: false, rotated: false },
    { cropId: 'squash', growthDays: 4.8, moisture: 66, fertility: 64, cloche: false, rotated: true },
    { cropId: 'radish', growthDays: 0.4, moisture: 58, fertility: 94, cloche: false, rotated: false },
    { cropId: 'tomato', growthDays: 6.0, moisture: 74, fertility: 52, cloche: true, rotated: false },
  ];
  applyBedSetups(s, setups);

  s.orders = createSeasonOrders(2);
  s.orders[0].progress = 3;
  s.orders[0].completed = true;
  s.orders[1].progress = 2;
  s.orders[1].completed = true;
  s.orders[2].progress = 2;
  s.orders[2].completed = true;

  s.gardener.x = 452;
  s.gardener.y = 550;
  s.gardener.facingX = 1;
  s.gardener.facingY = 0;
  s.gardener.actionType = 'water';
  s.gardener.actionTimer = 0.72;
  s.hoveredBedId = 5;
  s.actionCallout = { x: 545, y: 492, text: 'ROTATED +12% SOIL', tone: 'good', timer: 3.2 };
  s.almanac = { hybrids: { solaris: 1, dahlia: 1 } };
  s.stats.cropsHarvestedTypes = { radish: 10, snappea: 8, tomato: 9, pepper: 6, beetroot: 5, squash: 4, moonlily: 2 };
  s.toast = { text: '', timer: 0, kind: 'info' };
  return s;
}

function buildWinterFrost() {
  const s = createGardenState();
  s.year = 1;
  s.seasonIndex = 3;
  s.day = 8;
  s.timeOfDay = 0.34;
  s.forecast = generateSeasonForecast(3, 1);
  s.coins = 328;
  s.todayEarned = 94;
  s.fairScore = 790;

  const brass = getWateringCanTier(2);
  s.wateringCan = { tier: brass.tier, capacity: brass.capacity, water: 11 };
  s.wellCapacity = 28;
  s.wellWater = 24;

  s.seeds = { radish: 3, snappea: 2, tomato: 2, pepper: 1, beetroot: 2, squash: 1, parsnip: 5, moonlily: 3 };
  s.harvest = { radish: 1, snappea: 0, tomato: 2, pepper: 1, beetroot: 3, squash: 2, parsnip: 4, moonlily: 2 };
  s.supplies = { compost: 3, cloche: 2 };
  s.selectedTool = 0;
  s.selectedSeedId = 'parsnip';

  const setups = [
    { cropId: 'parsnip', growthDays: 8.0, moisture: 82, fertility: 86, cloche: false, rotated: true },
    { cropId: 'moonlily', growthDays: 10.0, moisture: 86, fertility: 82, cloche: true, hybrid: 'glacier', rotated: true },
    { cropId: 'parsnip', growthDays: 5.5, moisture: 74, fertility: 90, cloche: false, rotated: false },
    { cropId: 'tomato', growthDays: 6.0, moisture: 80, fertility: 72, cloche: true, rotated: true },
    { cropId: 'beetroot', growthDays: 3.5, moisture: 78, fertility: 84, cloche: true, rotated: false },
    { cropId: 'parsnip', growthDays: 2.6, moisture: 68, fertility: 92, cloche: false, rotated: true },
    { cropId: 'radish', growthDays: 0.3, moisture: 72, fertility: 88, cloche: true, rotated: false },
    { cropId: 'pepper', growthDays: 2.0, moisture: 30, fertility: 44, cloche: false, withered: true },
  ];
  applyBedSetups(s, setups);

  s.orders = createSeasonOrders(3);
  s.orders[0].progress = 3;
  s.orders[0].completed = true;
  s.orders[1].progress = 4;
  s.orders[1].completed = true;
  s.orders[2].progress = 790;

  s.gardener.x = 634;
  s.gardener.y = 550;
  s.gardener.facingX = -1;
  s.gardener.facingY = 0;
  s.gardener.actionType = 'water';
  s.gardener.actionTimer = 0.72;
  s.hoveredBedId = 5;
  s.actionCallout = { x: 545, y: 492, text: 'FROST-HARDY · +72% H2O', tone: 'water', timer: 3.2 };
  s.almanac = { hybrids: { solaris: 1, dahlia: 1, glacier: 1 } };
  s.stats.cropsHarvestedTypes = { radish: 10, snappea: 8, tomato: 11, pepper: 6, beetroot: 7, squash: 6, parsnip: 4, moonlily: 3 };
  s.toast = { text: '', timer: 0, kind: 'info' };
  return s;
}

function applyBedSetups(state, setups) {
  for (let i = 0; i < state.beds.length && i < setups.length; i++) {
    const bed = state.beds[i];
    const cfg = setups[i];
    bed.unlocked = true;
    bed.cropId = cfg.cropId;
    bed.growthDays = cfg.growthDays;
    bed.moisture = cfg.moisture;
    bed.fertility = cfg.fertility;
    bed.hasCloche = Boolean(cfg.cloche);
    bed.withered = Boolean(cfg.withered);
    bed.hybridBloomId = cfg.hybrid ?? null;
    bed.rotationBonus = Boolean(cfg.rotated);
  }
}
