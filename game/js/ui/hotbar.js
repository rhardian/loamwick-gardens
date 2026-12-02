// Hotbar tool definitions and seed cycling controls.

import { getAllCrops } from '../data/crops.js';

export const TOOLS = [
  { id: 'water', key: '1', label: 'Water Can' },
  { id: 'seed', key: '2', label: 'Seed Bag' },
  { id: 'harvest', key: '3', label: 'Harvest' },
  { id: 'trowel', key: '4', label: 'Compost' },
  { id: 'cloche', key: '5', label: 'Cloche' },
];

export function selectHotbarSlot(state, index) {
  if (index < 0 || index >= TOOLS.length) return;
  state.selectedTool = index;
}

export function cycleSeedSelection(state, direction = 1) {
  const crops = getAllCrops();
  if (crops.length === 0) return;
  const currentIdx = Math.max(0, crops.findIndex((c) => c.id === state.selectedSeedId));
  const nextIdx = (currentIdx + direction + crops.length) % crops.length;
  state.selectedSeedId = crops[nextIdx].id;
  state.selectedTool = 1;
}
