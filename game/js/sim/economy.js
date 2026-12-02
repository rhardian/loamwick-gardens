// Market stall pricing, selling harvests, purchasing items, and Garden Fair scoring.

import { getAllCrops, getCropById } from '../data/crops.js';
import { getSeasonInfo } from '../data/seasons.js';
import { SUPPLY_ITEMS, WATERING_CANS } from '../data/shopItems.js';

export function getCropMarketPrice(state, cropId) {
  const crop = getCropById(cropId);
  if (!crop) return { price: 0, bonusTag: '' };

  const season = getSeasonInfo(state.seasonIndex);
  let multiplier = 1.0;
  let bonusTag = '';

  if (crop.favoredSeasons.includes(season.id)) {
    multiplier += 0.35;
    bonusTag = 'In Season +35%';
  } else if (crop.hostileSeasons.includes(season.id)) {
    multiplier -= 0.15;
    bonusTag = 'Off Season';
  }

  if (state.day === season.marketEventDay) {
    multiplier += 0.25;
    bonusTag = season.marketEventLabel + ' +25%';
  }

  // Gentle daily market wave per crop so selling timing matters
  const wave = ((state.day * 7 + crop.id.length * 13 + state.seasonIndex * 5) % 5) - 2;
  const price = Math.max(4, Math.round(crop.basePrice * multiplier + wave));
  return { price, bonusTag };
}

export function sellHarvestCrop(state, cropId, count = null) {
  const owned = state.harvest[cropId] ?? 0;
  if (owned <= 0) return { ok: false, earned: 0, sold: 0, reason: 'None in basket.' };

  const qty = count === null ? owned : Math.min(owned, count);
  const { price } = getCropMarketPrice(state, cropId);
  const earned = qty * price;
  const crop = getCropById(cropId);

  state.harvest[cropId] = owned - qty;
  state.coins += earned;
  state.stats.totalEarned += earned;
  state.todayEarned += earned;
  state.fairScore += Math.round(earned * 0.4);

  return {
    ok: true,
    sold: qty,
    earned,
    message: `Sold ${qty}x ${crop ? crop.shortName : cropId} for ${earned}g!`,
  };
}

export function sellAllHarvest(state) {
  let totalEarned = 0;
  let totalSold = 0;
  for (const crop of getAllCrops()) {
    const owned = state.harvest[crop.id] ?? 0;
    if (owned > 0) {
      const res = sellHarvestCrop(state, crop.id, owned);
      if (res.ok) {
        totalEarned += res.earned;
        totalSold += res.sold;
      }
    }
  }
  if (totalSold === 0) {
    return { ok: false, earned: 0, sold: 0, reason: 'Harvest basket is empty.' };
  }
  return {
    ok: true,
    earned: totalEarned,
    sold: totalSold,
    message: `Sold ${totalSold} produce at the stall for +${totalEarned}g!`,
  };
}

export function buySeedPacket(state, cropId, qty = 2) {
  const crop = getCropById(cropId);
  if (!crop) return { ok: false, reason: 'Unknown seed.' };
  const totalCost = crop.seedCost * qty;
  if (state.coins < totalCost) {
    return { ok: false, reason: `Need ${totalCost}g (have ${state.coins}g).` };
  }
  state.coins -= totalCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + qty;
  state.selectedSeedId = cropId;
  return {
    ok: true,
    cost: totalCost,
    message: `Bought ${qty}x ${crop.shortName} seeds (-${totalCost}g).`,
  };
}

export function buySupplyOrUpgrade(state, itemId) {
  if (itemId === 'can_upgrade') {
    const nextTier = WATERING_CANS[state.wateringCan.tier + 1];
    if (!nextTier) return { ok: false, reason: 'Watering can is already top tier.' };
    if (state.coins < nextTier.cost) {
      return { ok: false, reason: `Need ${nextTier.cost}g for ${nextTier.name}.` };
    }
    state.coins -= nextTier.cost;
    state.wateringCan.tier = nextTier.tier;
    state.wateringCan.capacity = nextTier.capacity;
    state.wateringCan.water = nextTier.capacity;
    state.wellCapacity = Math.max(state.wellCapacity, nextTier.capacity * 2);
    state.wellWater = state.wellCapacity;
    state.fairScore += 30;
    return { ok: true, message: `Upgraded to ${nextTier.name} (holds ${nextTier.capacity})!` };
  }

  const item = SUPPLY_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, reason: 'Item not found.' };

  if (item.id === 'expand_bed') {
    const lockedBed = state.beds.find((bed) => !bed.unlocked);
    if (!lockedBed) return { ok: false, reason: 'All 8 raised beds are built!' };
    const bedCost = getNextBedCost(state);
    if (state.coins < bedCost) {
      return { ok: false, reason: `Need ${bedCost}g to build another bed.` };
    }
    state.coins -= bedCost;
    lockedBed.unlocked = true;
    lockedBed.moisture = 68;
    lockedBed.fertility = 90;
    lockedBed.bounceTimer = 0.6;
    state.fairScore += 40;
    return { ok: true, message: `Built Raised Bed #${lockedBed.id + 1}!` };
  }

  if (item.id === 'rain_barrel') {
    if (state.wellCapacity >= 28) {
      return { ok: false, reason: 'Oak Rain Barrel already installed.' };
    }
    if (state.coins < item.cost) {
      return { ok: false, reason: `Need ${item.cost}g for ${item.name}.` };
    }
    state.coins -= item.cost;
    state.wellCapacity = Math.min(28, state.wellCapacity + 12);
    state.wellWater = state.wellCapacity;
    state.fairScore += 25;
    return { ok: true, message: `Installed Oak Rain Barrel (Well holds ${state.wellCapacity})!` };
  }

  if (state.coins < item.cost) {
    return { ok: false, reason: `Need ${item.cost}g for ${item.name}.` };
  }
  state.coins -= item.cost;
  state.supplies[item.id] = (state.supplies[item.id] ?? 0) + item.qty;
  return {
    ok: true,
    message: `Bought ${item.qty}x ${item.name} (-${item.cost}g).`,
  };
}

export function getNextBedCost(state) {
  const unlockedCount = state.beds.filter((bed) => bed.unlocked).length;
  return 45 + Math.max(0, unlockedCount - 6) * 30;
}

export function computeGardenFairRibbon(state) {
  const variety = Object.keys(state.stats.cropsHarvestedTypes).length;
  const unlockedBeds = state.beds.filter((bed) => bed.unlocked);
  const avgFertility = unlockedBeds.length > 0
    ? Math.round(unlockedBeds.reduce((sum, b) => sum + b.fertility, 0) / unlockedBeds.length)
    : 50;
  const total = state.fairScore + variety * 35 + avgFertility;

  if (total >= 900) return { title: 'Golden Loamwick Crown', score: total, variety, avgFertility };
  if (total >= 550) return { title: 'Silver Trowel Ribbon', score: total, variety, avgFertility };
  if (total >= 260) return { title: 'Bronze Sprout Ribbon', score: total, variety, avgFertility };
  return { title: 'Seedling Commendation', score: total, variety, avgFertility };
}
