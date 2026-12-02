// Four-season calendar definitions: 4 seasons x 12 days per year.

export const DAYS_PER_SEASON = 12;

export const SEASONS = [
  {
    id: 'spring',
    name: 'Spring',
    index: 0,
    subtitle: 'Blossom Thaw',
    evaporationScale: 0.9,
    weatherWeights: { sun: 38, cloud: 28, rain: 30, heat: 4, frost: 0 },
    marketEventDay: 6,
    marketEventLabel: 'Sprout Market',
  },
  {
    id: 'summer',
    name: 'Summer',
    index: 1,
    subtitle: 'High Sun',
    evaporationScale: 1.3,
    weatherWeights: { sun: 44, cloud: 14, rain: 14, heat: 28, frost: 0 },
    marketEventDay: 9,
    marketEventLabel: 'Solstice Stall',
  },
  {
    id: 'autumn',
    name: 'Autumn',
    index: 2,
    subtitle: 'Amber Harvest',
    evaporationScale: 0.95,
    weatherWeights: { sun: 28, cloud: 30, rain: 26, heat: 0, frost: 16 },
    marketEventDay: 10,
    marketEventLabel: 'Harvest Festival',
  },
  {
    id: 'winter',
    name: 'Winter',
    index: 3,
    subtitle: 'Frosttide',
    evaporationScale: 0.7,
    weatherWeights: { sun: 18, cloud: 26, rain: 10, heat: 0, frost: 46 },
    marketEventDay: 12,
    marketEventLabel: 'Garden Fair',
  },
];

export function getSeasonInfo(seasonIndex) {
  const idx = ((seasonIndex % SEASONS.length) + SEASONS.length) % SEASONS.length;
  return SEASONS[idx];
}

export function getSeasonById(seasonId) {
  return SEASONS.find((s) => s.id === seasonId) ?? SEASONS[0];
}
