// Crop catalogue for Loamwick Gardens.
// Each crop defines growth schedule, seasonal affinity, soil draw, and market value.

export const CROPS = [
  {
    id: 'radish',
    name: 'Crisp Radish',
    shortName: 'Radish',
    family: 'root',
    daysToMature: 3,
    regrowDays: 0,
    seedCost: 6,
    basePrice: 15,
    harvestYield: 2,
    fertilityDrain: 14,
    waterNeed: 22,
    favoredSeasons: ['spring'],
    hostileSeasons: ['winter'],
    frostHardy: false,
    fairPoints: 12,
    accentColor: '#d94d5c',
    leafColor: '#5d9b52',
    description: 'Brisk 3-day root crop. Thrives in Spring; freezes in Winter.',
  },
  {
    id: 'tomato',
    name: 'Sunburst Tomato',
    shortName: 'Tomato',
    family: 'vine',
    daysToMature: 6,
    regrowDays: 3,
    seedCost: 22,
    basePrice: 24,
    harvestYield: 2,
    fertilityDrain: 20,
    waterNeed: 28,
    favoredSeasons: ['summer'],
    hostileSeasons: ['winter'],
    frostHardy: false,
    fairPoints: 24,
    accentColor: '#e85b35',
    leafColor: '#488444',
    description: 'Perennial summer vine that regrows every 3 days after first harvest.',
  },
  {
    id: 'squash',
    name: 'Amber Butternut',
    shortName: 'Butternut',
    family: 'gourd',
    daysToMature: 7,
    regrowDays: 0,
    seedCost: 24,
    basePrice: 60,
    harvestYield: 1,
    fertilityDrain: 24,
    waterNeed: 24,
    favoredSeasons: ['autumn'],
    hostileSeasons: ['spring'],
    frostHardy: false,
    fairPoints: 34,
    accentColor: '#e09132',
    leafColor: '#567c3e',
    description: 'Rich autumn gourd prized at market. Slow in chilly Spring soil.',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

export function getCropById(cropId) {
  return CROP_BY_ID[cropId] ?? null;
}

export function getAllCrops() {
  return CROPS;
}
