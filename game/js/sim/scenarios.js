// Deterministic mid-game terraced scenarios built purely from the simulation's own functions.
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
  s.forecast[7] = 'heat'; // Heatwave tomorrow (Day 8)
  s.coins = 154;
  s.todayEarned = 82;
  s.fairScore = 365;

  const copper = getWateringCanTier(1);
  s.wateringCan = { tier: copper.tier, capacity: copper.capacity, water: 7 };
  s.wellCapacity = 20;
  s.wellWater = 16;
  s.brazier = { built: false, lit: false };
  // Sluices: Col 0 TEA, Col 1 WICK (+8% -> +16% on pour), Col 2 DAMMED, Col 3 WICK, Col 4 OPEN+CROSS
  s.sluices = [true, true, false, true, true];

  s.seeds = {
    radish: 4, snappea: 2, marigold: 3, chamomile: 3, tomato: 3, pepper: 5,
    melon: 2, beetroot: 2, squash: 3, parsnip: 1, blueberry: 1, moonlily: 2,
  };
  s.harvest = {
    radish: 4, snappea: 3, marigold: 2, chamomile: 2, tomato: 5, pepper: 2,
    melon: 1, beetroot: 0, squash: 0, parsnip: 0, blueberry: 0, moonlily: 1,
  };
  s.supplies = { compost: 3, cloche: 2 };
  s.selectedTool = 0;
  s.selectedSeedId = 'pepper';

  // Upper Terrace (Shallow Roots feeding wicks & companions ↓) + Lower Terrace (Deep Roots tapping wick seepage!)
  const setups = [
    // Upper Row (cols 0..4)
    { cropId: 'snappea', growthDays: 4.0, moisture: 82, fertility: 96, cloche: false, rotated: true },
    { cropId: 'chamomile', growthDays: 4.0, moisture: 52, fertility: 82, cloche: false, rotated: true },
    { cropId: 'radish', growthDays: 0.9, moisture: 58, fertility: 90, cloche: false, rotated: false },
    { cropId: 'marigold', growthDays: 2.3, moisture: 76, fertility: 78, cloche: false, rotated: true },
    { cropId: 'moonlily', growthDays: 10.0, moisture: 86, fertility: 74, cloche: false, rotated: true },
    // Lower Row (cols 0..4)
    { cropId: 'tomato', growthDays: 6.0, moisture: 80, fertility: 88, cloche: false, rotated: true },
    { cropId: 'pepper', growthDays: 3.9, moisture: 64, fertility: 78, cloche: false, rotated: true },
    { cropId: 'squash', growthDays: 0.5, moisture: 54, fertility: 80, cloche: false, rotated: false },
    { cropId: 'melon', growthDays: 9.0, moisture: 82, fertility: 82, cloche: false, rotated: true },
    { cropId: 'tomato', growthDays: 4.7, moisture: 68, fertility: 76, cloche: false, rotated: false },
  ];
  applyBedSetups(s, setups);

  s.orders = createSeasonOrders(1);
  s.orders[0].progress = 4;
  s.orders[0].completed = true;
  s.orders[1].progress = 2;
  s.orders[1].completed = true;
  s.orders[2].progress = 0;

  // Gardener standing cleanly beside Upper Bed #2 (Chamomile), pouring Copper Can so water cascades ↓!
  s.gardener.x = 561;
  s.gardener.y = 316;
  s.gardener.facingX = -1;
  s.gardener.facingY = 0;
  s.gardener.actionType = 'water';
  s.gardener.actionTimer = 0.78;
  s.hoveredBedId = 1;
  s.hoveredSluiceCol = -1;
  s.actionCallout = { x: 485, y: 242, text: '+56% H2O · WICKS +16% ↓', tone: 'water', timer: 3.2 };
  s.almanac = { hybrids: {} };
  s.stats.cropsHarvestedTypes = { radish: 8, snappea: 6, marigold: 3, chamomile: 4, tomato: 7, pepper: 4, melon: 1, moonlily: 1 };
  s.toast = { text: '', timer: 0, kind: 'info' };
  return s;
}

function buildSummerEndOfDaySummary() {
  // Runs real advanceDay() from Summer Day 7 so Loam-Wick seepage flows overnight & Lower Terrace beds visibly Stage Up!
  const s = buildSummerMidGame();
  s.beds[6].growthDays = 4.2; // Pepper S4/5 -> RIPE!
  s.beds[7].growthDays = 0.8; // Squash S1/5 -> S2/5
  s.beds[9].growthDays = 5.1; // Tomato S4/5 -> RIPE!
  advanceDay(s, { openSummary: true });
  s.gardener.x = 561;
  s.gardener.y = 556;
  s.gardener.facingX = -1;
  s.gardener.actionType = 'none';
  s.gardener.actionTimer = 0;
  s.hoveredBedId = 9;
  s.hoveredSluiceCol = -1;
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
  s.forecast[9] = 'cloud'; // Damp Autumn evening -> Silver Slugs active!
  s.forecast[10] = 'frost'; // Frost alert tomorrow (Day 11)!
  s.coins = 248;
  s.todayEarned = 124;
  s.fairScore = 585;

  const copper = getWateringCanTier(1);
  s.wateringCan = { tier: copper.tier, capacity: copper.capacity, water: 6 };
  s.wellCapacity = 26;
  s.wellWater = 20;
  s.brazier = { built: true, lit: false };
  // Col 0 TEA + Marigold Ward, Col 1 DAMMED, Col 2 OPEN (wets lower beetroot -> Silver Slug!), Col 3 OPEN, Col 4 WICK
  s.sluices = [true, false, true, true, true];

  s.seeds = {
    radish: 2, snappea: 1, marigold: 4, chamomile: 2, tomato: 1, pepper: 1,
    melon: 1, beetroot: 4, squash: 3, parsnip: 4, blueberry: 3, moonlily: 2,
  };
  s.harvest = {
    radish: 2, snappea: 2, marigold: 3, chamomile: 2, tomato: 3, pepper: 2,
    melon: 1, beetroot: 4, squash: 3, parsnip: 0, blueberry: 2, moonlily: 2,
  };
  s.supplies = { compost: 4, cloche: 3 };
  s.selectedTool = 0;
  s.selectedSeedId = 'squash';

  const setups = [
    // Upper Row
    { cropId: 'marigold', growthDays: 4.0, moisture: 78, fertility: 90, cloche: false, rotated: true },
    { cropId: 'radish', growthDays: 0.4, moisture: 70, fertility: 92, cloche: false, rotated: false },
    { cropId: 'moonlily', growthDays: 10.0, moisture: 80, fertility: 78, cloche: true, hybrid: 'dahlia', rotated: true },
    { cropId: 'beetroot', growthDays: 2.9, moisture: 38, fertility: 86, cloche: false, rotated: true },
    { cropId: 'parsnip', growthDays: 4.4, moisture: 72, fertility: 80, cloche: false, rotated: false },
    // Lower Row
    { cropId: 'squash', growthDays: 7.0, moisture: 80, fertility: 84, cloche: false, rotated: true },
    { cropId: 'squash', growthDays: 5.4, moisture: 32, fertility: 66, cloche: false, rotated: true },
    { cropId: 'beetroot', growthDays: 2.1, moisture: 76, fertility: 88, cloche: false, rotated: false },
    { cropId: 'blueberry', growthDays: 5.4, moisture: 36, fertility: 86, cloche: false, rotated: false },
    { cropId: 'tomato', growthDays: 6.0, moisture: 76, fertility: 62, cloche: true, rotated: false },
  ];
  applyBedSetups(s, setups);

  s.orders = createSeasonOrders(2);
  s.orders[0].progress = 3;
  s.orders[0].completed = true;
  s.orders[1].progress = 2;
  s.orders[1].completed = true;
  s.orders[2].progress = 2;
  s.orders[2].completed = true;

  s.gardener.x = 409;
  s.gardener.y = 556;
  s.gardener.facingX = 1;
  s.gardener.facingY = 0;
  s.gardener.actionType = 'water';
  s.gardener.actionTimer = 0.72;
  s.hoveredBedId = 6;
  s.hoveredSluiceCol = -1;
  s.actionCallout = { x: 485, y: 488, text: 'DAMMED · SAFE FROM SLUG', tone: 'good', timer: 3.2 };
  s.almanac = { hybrids: { solaris: 1, dahlia: 1 } };
  s.stats.cropsHarvestedTypes = {
    radish: 10, snappea: 8, marigold: 5, chamomile: 4, tomato: 9,
    pepper: 6, melon: 2, beetroot: 5, squash: 4, blueberry: 2, moonlily: 2,
  };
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
  s.coins = 342;
  s.todayEarned = 98;
  s.fairScore = 810;

  const brass = getWateringCanTier(2);
  s.wateringCan = { tier: brass.tier, capacity: brass.capacity, water: 11 };
  s.wellCapacity = 28;
  s.wellWater = 24;
  s.brazier = { built: true, lit: true }; // Lit Brazier thaws Upper Beds #1-#3 & Sluices #1-#2!
  s.sluices = [true, true, false, true, true];

  s.seeds = {
    radish: 3, snappea: 2, marigold: 2, chamomile: 2, tomato: 2, pepper: 1,
    melon: 1, beetroot: 2, squash: 1, parsnip: 5, blueberry: 4, moonlily: 3,
  };
  s.harvest = {
    radish: 1, snappea: 0, marigold: 2, chamomile: 1, tomato: 2, pepper: 1,
    melon: 1, beetroot: 3, squash: 2, parsnip: 4, blueberry: 5, moonlily: 2,
  };
  s.supplies = { compost: 3, cloche: 2 };
  s.selectedTool = 0;
  s.selectedSeedId = 'parsnip';

  // Col 0 & 1: Lit Brazier thaws Upper + warm THAW +4°C ↓ runoff saves Lower! Col 2: DAMMED; Col 3 & 4: FROZEN icicles!
  const setups = [
    // Upper Row
    { cropId: 'moonlily', growthDays: 10.0, moisture: 86, fertility: 82, cloche: false, hybrid: 'glacier', rotated: true },
    { cropId: 'tomato', growthDays: 6.0, moisture: 80, fertility: 78, cloche: false, rotated: true },
    { cropId: 'marigold', growthDays: 3.1, moisture: 74, fertility: 84, cloche: false, rotated: false },
    { cropId: 'blueberry', growthDays: 7.0, moisture: 82, fertility: 88, cloche: false, rotated: true },
    { cropId: 'parsnip', growthDays: 8.0, moisture: 80, fertility: 86, cloche: false, rotated: true },
    // Lower Row
    { cropId: 'beetroot', growthDays: 3.0, moisture: 78, fertility: 84, cloche: false, rotated: false },
    { cropId: 'parsnip', growthDays: 2.3, moisture: 26, fertility: 92, cloche: false, rotated: true },
    { cropId: 'blueberry', growthDays: 5.5, moisture: 76, fertility: 86, cloche: false, rotated: false },
    { cropId: 'radish', growthDays: 0.4, moisture: 72, fertility: 88, cloche: true, rotated: false },
    { cropId: 'pepper', growthDays: 2.0, moisture: 30, fertility: 44, cloche: false, withered: true },
  ];
  applyBedSetups(s, setups);

  s.orders = createSeasonOrders(3);
  s.orders[0].progress = 3;
  s.orders[0].completed = true;
  s.orders[1].progress = 4;
  s.orders[1].completed = true;
  s.orders[2].progress = 800;
  s.orders[2].completed = true;

  s.gardener.x = 561;
  s.gardener.y = 556;
  s.gardener.facingX = -1;
  s.gardener.facingY = 0;
  s.gardener.actionType = 'water';
  s.gardener.actionTimer = 0.72;
  s.hoveredBedId = 6;
  s.hoveredSluiceCol = -1;
  s.actionCallout = { x: 485, y: 488, text: 'THAWED +4°C · +72% H2O', tone: 'water', timer: 3.2 };
  s.almanac = { hybrids: { solaris: 1, dahlia: 1, glacier: 1 } };
  s.stats.cropsHarvestedTypes = {
    radish: 10, snappea: 8, marigold: 6, chamomile: 5, tomato: 11, pepper: 6,
    melon: 3, beetroot: 7, squash: 6, parsnip: 4, blueberry: 5, moonlily: 3,
  };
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
