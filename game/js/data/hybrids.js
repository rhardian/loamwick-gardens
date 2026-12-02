// Rare cross-bred heirloom blooms discovered by planting adjacent companion crops beside Moonbloom Lily.

export const HYBRID_FLOWERS = [
  {
    id: 'solaris',
    name: 'Solaris Lily',
    parents: ['moonlily', 'tomato'],
    recipeLabel: 'Moonlily + Tomato',
    petalColor: '#f5b841',
    innerColor: '#fff2b2',
    fairBonus: 110,
    sellBonus: 95,
    note: 'Radiant summer-gold petals prized by fair judges.',
  },
  {
    id: 'glacier',
    name: 'Glacier Orchid',
    parents: ['moonlily', 'parsnip'],
    recipeLabel: 'Moonlily + Parsnip',
    petalColor: '#7fd0f5',
    innerColor: '#ebfbff',
    fairBonus: 130,
    sellBonus: 115,
    note: 'Frost-kissed winter blossom with crystalline sheen.',
  },
  {
    id: 'dahlia',
    name: 'Velvet Dahlia',
    parents: ['moonlily', 'beetroot'],
    recipeLabel: 'Moonlily + Beetroot',
    petalColor: '#b53f75',
    innerColor: '#f5a6cb',
    fairBonus: 120,
    sellBonus: 105,
    note: 'Rich burgundy-plum autumn bloom with velvety layers.',
  },
  {
    id: 'iris',
    name: 'Saffron Iris',
    parents: ['moonlily', 'pepper'],
    recipeLabel: 'Moonlily + Pepper',
    petalColor: '#e0723b',
    innerColor: '#ffd485',
    fairBonus: 115,
    sellBonus: 100,
    note: 'Warm terracotta-spiced iris favoured at market.',
  },
];

export function getAllHybrids() {
  return HYBRID_FLOWERS;
}

export function matchHybridPair(cropA, cropB) {
  if (!cropA || !cropB || cropA === cropB) return null;
  for (const hybrid of HYBRID_FLOWERS) {
    const [p1, p2] = hybrid.parents;
    if ((cropA === p1 && cropB === p2) || (cropA === p2 && cropB === p1)) {
      return hybrid;
    }
  }
  return null;
}
