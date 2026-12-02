// Seasonal Loamwick Village Orders: 3 concrete mid-term goals per season with gold and Garden Fair rewards.

import { getSeasonInfo } from '../data/seasons.js';

const ORDER_POOLS = {
  spring: [
    { id: 'sp_radish', label: 'Harvest 4 Radishes', metric: 'harvest_radish', target: 4, coins: 28, fair: 40 },
    { id: 'sp_pea', label: 'Harvest 2 Snap-Peas', metric: 'harvest_snappea', target: 2, coins: 32, fair: 45 },
    { id: 'sp_water', label: 'Water 5 Raised Beds', metric: 'water_beds', target: 5, coins: 22, fair: 30 },
  ],
  summer: [
    { id: 'su_tomato', label: 'Harvest 4 Tomatoes', metric: 'harvest_tomato', target: 4, coins: 42, fair: 55 },
    { id: 'su_pepper', label: 'Harvest 2 Peppers', metric: 'harvest_pepper', target: 2, coins: 38, fair: 50 },
    { id: 'su_hybrid', label: 'Breed 1 Hybrid Bloom', metric: 'breed_hybrid', target: 1, coins: 65, fair: 85 },
  ],
  autumn: [
    { id: 'au_squash', label: 'Harvest 3 Butternuts', metric: 'harvest_squash', target: 3, coins: 58, fair: 70 },
    { id: 'au_rotate', label: 'Rotate 2 Soil Beds', metric: 'rotate_soil', target: 2, coins: 36, fair: 45 },
    { id: 'au_cloche', label: 'Shield 2 Cloche Beds', metric: 'place_cloche', target: 2, coins: 44, fair: 55 },
  ],
  winter: [
    { id: 'wi_parsnip', label: 'Harvest 3 Parsnips', metric: 'harvest_parsnip', target: 3, coins: 64, fair: 80 },
    { id: 'wi_cloche', label: 'Protect 4 Beds w/ Cloche', metric: 'place_cloche', target: 4, coins: 52, fair: 65 },
    { id: 'wi_fair', label: 'Reach 800 Fair Score', metric: 'fair_score', target: 800, coins: 90, fair: 100 },
  ],
};

export function createSeasonOrders(seasonIndex) {
  const season = getSeasonInfo(seasonIndex);
  const templates = ORDER_POOLS[season.id] ?? ORDER_POOLS.spring;
  return templates.map((tpl) => ({
    ...tpl,
    progress: 0,
    completed: false,
  }));
}

export function recordOrderProgress(state, metric, delta = 1) {
  if (!Array.isArray(state.orders)) return [];
  const completedNow = [];

  for (const order of state.orders) {
    if (order.completed) continue;
    if (order.metric === 'fair_score') {
      order.progress = Math.min(order.target, state.fairScore);
    } else if (order.metric === metric) {
      order.progress = Math.min(order.target, order.progress + delta);
    } else {
      continue;
    }

    if (order.progress >= order.target) {
      order.completed = true;
      state.coins += order.coins;
      state.todayEarned += order.coins;
      state.fairScore += order.fair;
      completedNow.push(order);
    }
  }

  return completedNow;
}

export function getOrderSummary(state) {
  const list = Array.isArray(state.orders) ? state.orders : [];
  const done = list.filter((o) => o.completed).length;
  return { done, total: list.length, list };
}
