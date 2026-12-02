// Shop items: supplies, smudge-brazier heater, rain barrel upgrade, watering can tiers, and bed expansions.

export const WATERING_CANS = [
  {
    tier: 0,
    id: 'tin_can',
    name: 'Tin Can',
    capacity: 6,
    moistureBoost: 42,
    splashBonus: 0,
    cost: 0,
    bodyColor: '#8d9ca3',
    trimColor: '#c3ced4',
  },
  {
    tier: 1,
    id: 'copper_can',
    name: 'Copper Can',
    capacity: 10,
    moistureBoost: 56,
    splashBonus: 10,
    cost: 45,
    bodyColor: '#c97149',
    trimColor: '#f0b689',
  },
  {
    tier: 2,
    id: 'brass_can',
    name: 'Brass Rose Can',
    capacity: 16,
    moistureBoost: 72,
    splashBonus: 18,
    cost: 95,
    bodyColor: '#cfa144',
    trimColor: '#fae091',
  },
];

export const SUPPLY_ITEMS = [
  {
    id: 'compost',
    name: 'Leaf Compost (x2)',
    cost: 12,
    qty: 2,
    summary: '+45% soil fertility per bed',
  },
  {
    id: 'cloche',
    name: 'Glass Cloche',
    cost: 26,
    qty: 1,
    summary: 'Blocks frost, slugs & -50% dry',
  },
  {
    id: 'brazier',
    name: 'Copper Brazier',
    cost: 60,
    qty: 1,
    summary: 'Warms 3 top beds vs Frost',
  },
  {
    id: 'expand_bed',
    name: 'Raised Bed Plot',
    cost: 45,
    qty: 1,
    summary: 'Adds raised oak bed (up to 10)',
  },
  {
    id: 'rain_barrel',
    name: 'Oak Rain Barrel',
    cost: 55,
    qty: 1,
    summary: '+12 daily well water reserve',
  },
];

export function getWateringCanTier(tier) {
  return WATERING_CANS[Math.max(0, Math.min(tier, WATERING_CANS.length - 1))];
}
