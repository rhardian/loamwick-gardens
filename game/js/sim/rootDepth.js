// Shallow vs Deep root-depth ecology matching Loamwick's Upper Sun Terrace and Lower Wick Terrace.

const SHALLOW_ROOT_CROPS = new Set(['radish', 'snappea', 'marigold', 'chamomile']);

export function getCropRootProfile(cropId) {
  if (SHALLOW_ROOT_CROPS.has(cropId)) {
    return {
      depth: 'shallow',
      label: 'Shallow Root',
      shortTag: 'SHALLOW',
      idealRow: 0,
      summary: '+15% on Upper Sun Terrace',
    };
  }
  return {
    depth: 'deep',
    label: 'Deep Root',
    shortTag: 'DEEP',
    idealRow: 1,
    summary: '+22% on Lower Terrace w/ Wick',
  };
}

export function evaluateRootTerraceBonus(bed, incomingWickActive) {
  if (!bed || !bed.cropId || bed.withered) {
    return { bonus: 0, active: false, tag: '' };
  }
  const profile = getCropRootProfile(bed.cropId);
  if (profile.depth === 'shallow' && bed.row === 0) {
    return { bonus: 0.15, active: true, tag: 'Upper Sun +15%' };
  }
  if (profile.depth === 'deep' && bed.row === 1 && incomingWickActive) {
    return { bonus: 0.22, active: true, tag: 'Deep Wick +22%' };
  }
  return { bonus: 0, active: false, tag: '' };
}
