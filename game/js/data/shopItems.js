// Shop items: supplies, watering can tiers, and allotment upgrades.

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
    splashBonus: 8,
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
    name: 'Leaf Compost',
    cost: 12,
    qty: 2,
    summary: 'Restores +45% soil fertility on a raised bed.',
  },
  {
    id: 'cloche',
    name: 'Glass Cloche',
    cost: 28,
    qty: 1,
    summary: 'Shields a bed from frost and cuts evaporation in half.',
  },
  {
    id: 'expand_bed',
    name: 'Raised Bed Plot',
    cost: 50,
    qty: 1,
    summary: 'Builds an extra raised oak bed in your allotment.',
  },
];

export function getWateringCanTier(tier) {
  return WATERING_CANS[Math.max(0, Math.min(tier, WATERING_CANS.length - 1))];
}
