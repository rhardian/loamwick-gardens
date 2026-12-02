// Pure game state factory for Loamwick Gardens (10 raised beds, 12 crops, brazier, companions, and almanac).

import { getAllCrops } from '../data/crops.js';
import { getWateringCanTier } from '../data/shopItems.js';
import { createAlmanacState } from './breeding.js';
import { BED_SLOTS } from './layout.js';
import { createSeasonOrders } from './villageOrders.js';
import { generateSeasonForecast } from './weather.js';

export function createGardenState() {
  const seeds = {};
  const harvest = {};
  for (const crop of getAllCrops()) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
  }
  // Welcoming starter pouch with quick crops + companion flowers/herbs
  seeds.radish = 4;
  seeds.snappea = 3;
  seeds.marigold = 2;
  seeds.chamomile = 2;
  seeds.tomato = 2;
  seeds.pepper = 1;
  harvest.radish = 2;
  harvest.snappea = 1;

  const beds = BED_SLOTS.map((slot, index) => ({
    id: slot.id,
    row: slot.row,
    col: slot.col,
    x: slot.x,
    y: slot.y,
    w: slot.w,
    h: slot.h,
    unlocked: index < 6,
    cropId: null,
    growthDays: 0,
    moisture: 64,
    fertility: 84,
    hasCloche: false,
    withered: false,
    slugNibbled: false,
    wateredToday: false,
    lastCropId: null,
    rotationBonus: false,
    hybridBloomId: null,
    justGrewStage: false,
    bounceTimer: 0,
    stagePopTimer: 0,
    compostGlow: 0,
  }));

  // Seed 4 starter beds at varied growth stages across the 5-stage lifecycle
  beds[0].cropId = 'radish';
  beds[0].growthDays = 2.4;
  beds[0].moisture = 74;

  beds[1].cropId = 'marigold';
  beds[1].growthDays = 2.2;
  beds[1].moisture = 42;

  beds[2].cropId = 'tomato';
  beds[2].growthDays = 3.2;
  beds[2].moisture = 68;

  beds[3].cropId = 'radish';
  beds[3].growthDays = 3.0;
  beds[3].moisture = 78;

  const can = getWateringCanTier(0);

  return {
    version: 3,
    year: 1,
    seasonIndex: 0,
    day: 1,
    timeOfDay: 0.16,
    forecast: generateSeasonForecast(0, 1),
    coins: 38,
    todayEarned: 0,
    fairScore: 45,
    selectedTool: 0,
    selectedSeedId: 'radish',
    seeds,
    harvest,
    supplies: {
      compost: 2,
      cloche: 1,
    },
    brazier: {
      built: false,
      lit: false,
    },
    wateringCan: {
      tier: can.tier,
      capacity: can.capacity,
      water: can.capacity,
    },
    wellCapacity: 14,
    wellWater: 14,
    beds,
    gardener: {
      x: 565,
      y: 446,
      facingX: -0.7,
      facingY: -0.5,
      walkPhase: 0,
      moving: false,
      actionTimer: 0,
      actionType: 'none',
      pourTargetX: 545,
      pourTargetY: 360,
    },
    hoveredBedId: -1,
    hoveredTarget: null,
    modal: null,
    paused: false,
    muted: false,
    toast: {
      text: 'Welcome to Loamwick Gardens! Water dry beds, plant companion wards, or press H for the Almanac.',
      timer: 6.5,
      kind: 'info',
    },
    lastSummary: null,
    orders: createSeasonOrders(0),
    actionCallout: null,
    almanac: createAlmanacState(),
    stats: {
      bedsWatered: 0,
      cropsPlanted: 0,
      totalHarvested: 0,
      totalEarned: 0,
      cropsHarvestedTypes: {},
    },
  };
}
