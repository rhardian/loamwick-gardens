// Seasonal & Year-End Garden Fair Ribbon judging tiers and live milestone progress.

export const FAIR_RIBBONS = [
  { id: 'seedling', title: 'Seedling Commendation', shortTitle: 'Seedling', minScore: 0, color: '#7a9e66' },
  { id: 'bronze', title: 'Bronze Trowel Ribbon', shortTitle: 'Bronze', minScore: 260, color: '#c47b4b' },
  { id: 'silver', title: 'Silver Rose Ribbon', shortTitle: 'Silver', minScore: 550, color: '#9aaec2' },
  { id: 'golden', title: 'Golden Loamwick Crown', shortTitle: 'Golden', minScore: 900, color: '#e5b84b' },
];

export function computeLiveFairTotal(state) {
  const variety = Object.keys(state.stats?.cropsHarvestedTypes ?? {}).length;
  const hybridCount = Object.values(state.almanac?.hybrids ?? {}).filter((n) => n > 0).length;
  const unlockedBeds = state.beds.filter((bed) => bed.unlocked);
  const avgFertility = unlockedBeds.length > 0
    ? Math.round(unlockedBeds.reduce((sum, b) => sum + b.fertility, 0) / unlockedBeds.length)
    : 50;
  const total = state.fairScore + variety * 32 + hybridCount * 45 + avgFertility;
  return { total, variety, hybridCount, avgFertility };
}

export function evaluateSeasonRibbon(state) {
  const metrics = computeLiveFairTotal(state);
  let current = FAIR_RIBBONS[0];
  let next = null;

  for (let i = 0; i < FAIR_RIBBONS.length; i++) {
    if (metrics.total >= FAIR_RIBBONS[i].minScore) {
      current = FAIR_RIBBONS[i];
      next = FAIR_RIBBONS[i + 1] ?? null;
    }
  }

  return {
    ribbon: current,
    nextRibbon: next,
    pointsToNext: next ? Math.max(0, next.minScore - metrics.total) : 0,
    ...metrics,
  };
}

export function computeYearEndFairAward(state) {
  const result = evaluateSeasonRibbon(state);
  return {
    title: result.ribbon.title,
    shortTitle: result.ribbon.shortTitle,
    color: result.ribbon.color,
    score: result.total,
    variety: result.variety,
    hybridCount: result.hybridCount,
    avgFertility: result.avgFertility,
  };
}
