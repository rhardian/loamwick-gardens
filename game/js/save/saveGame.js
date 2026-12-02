// Safe localStorage autosave and restore wrapped in try/catch (v4: 2-tier terrace, 5 sluices, 10 beds, 12 crops).

const SAVE_KEY = 'loamwick_gardens_save_v4';

export function saveGardenState(state) {
  try {
    const payload = {
      version: state.version,
      year: state.year,
      seasonIndex: state.seasonIndex,
      day: state.day,
      timeOfDay: state.timeOfDay,
      forecast: state.forecast,
      coins: state.coins,
      todayEarned: state.todayEarned,
      fairScore: state.fairScore,
      selectedTool: state.selectedTool,
      selectedSeedId: state.selectedSeedId,
      seeds: state.seeds,
      harvest: state.harvest,
      supplies: state.supplies,
      brazier: state.brazier,
      sluices: state.sluices,
      wateringCan: state.wateringCan,
      wellCapacity: state.wellCapacity,
      wellWater: state.wellWater,
      beds: state.beds,
      orders: state.orders,
      almanac: state.almanac,
      stats: state.stats,
      muted: state.muted,
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadGardenState(baseState) {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return baseState;
    const saved = JSON.parse(raw);
    if (!saved || saved.version !== baseState.version || !Array.isArray(saved.beds)) {
      return baseState;
    }
    Object.assign(baseState, {
      year: saved.year ?? baseState.year,
      seasonIndex: saved.seasonIndex ?? baseState.seasonIndex,
      day: saved.day ?? baseState.day,
      timeOfDay: saved.timeOfDay ?? baseState.timeOfDay,
      forecast: Array.isArray(saved.forecast) ? saved.forecast : baseState.forecast,
      coins: saved.coins ?? baseState.coins,
      todayEarned: saved.todayEarned ?? 0,
      fairScore: saved.fairScore ?? baseState.fairScore,
      selectedTool: saved.selectedTool ?? 0,
      selectedSeedId: saved.selectedSeedId ?? baseState.selectedSeedId,
      seeds: { ...baseState.seeds, ...(saved.seeds ?? {}) },
      harvest: { ...baseState.harvest, ...(saved.harvest ?? {}) },
      supplies: { ...baseState.supplies, ...(saved.supplies ?? {}) },
      brazier: saved.brazier ? { ...baseState.brazier, ...saved.brazier } : baseState.brazier,
      sluices: Array.isArray(saved.sluices) ? saved.sluices.slice(0, 5) : baseState.sluices,
      wateringCan: { ...baseState.wateringCan, ...(saved.wateringCan ?? {}) },
      wellCapacity: saved.wellCapacity ?? baseState.wellCapacity,
      wellWater: saved.wellWater ?? baseState.wellWater,
      orders: Array.isArray(saved.orders) ? saved.orders : baseState.orders,
      almanac: saved.almanac ? { hybrids: { ...(saved.almanac.hybrids ?? {}) } } : baseState.almanac,
      stats: { ...baseState.stats, ...(saved.stats ?? {}) },
      muted: Boolean(saved.muted),
    });
    for (let i = 0; i < baseState.beds.length && i < saved.beds.length; i++) {
      Object.assign(baseState.beds[i], saved.beds[i], {
        x: baseState.beds[i].x,
        y: baseState.beds[i].y,
        w: baseState.beds[i].w,
        h: baseState.beds[i].h,
      });
    }
    return baseState;
  } catch {
    return baseState;
  }
}

export function clearSavedGarden() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage restriction
  }
}
