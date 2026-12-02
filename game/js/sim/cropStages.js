// Pure 5-stage botanical lifecycle math: Seeded -> Cotyledon -> Leafy -> Budding -> Ripe Harvest.

import { getCropById } from '../data/crops.js';

export const MAX_GROWTH_STAGE = 5;

export const STAGE_LABELS = {
  [-1]: 'Frost-Withered',
  0: 'Empty Loam',
  1: 'Seeded',
  2: 'Cotyledon',
  3: 'Leafy Shoot',
  4: 'Budding',
  5: 'Ripe Harvest',
};

export function getGrowthStage5(bed) {
  if (!bed || !bed.cropId) return 0;
  if (bed.withered) return -1;
  const crop = getCropById(bed.cropId);
  if (!crop) return 0;
  const ratio = bed.growthDays / Math.max(1, crop.daysToMature);
  if (ratio >= 1) return 5;
  if (ratio >= 0.72) return 4;
  if (ratio >= 0.44) return 3;
  if (ratio >= 0.18) return 2;
  return 1;
}

export function getStageShortTag(stage) {
  if (stage === 5) return 'RIPE!';
  if (stage === -1) return 'FROST';
  if (stage <= 0) return '';
  return `S${stage}/${MAX_GROWTH_STAGE}`;
}

export function getStageLabel(stage) {
  return STAGE_LABELS[stage] ?? 'Growing';
}

export function getDaysRemaining(bed) {
  if (!bed || !bed.cropId || bed.withered) return 0;
  const crop = getCropById(bed.cropId);
  if (!crop) return 0;
  return Math.max(0, Number((crop.daysToMature - bed.growthDays).toFixed(1)));
}
