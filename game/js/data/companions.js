// Companion planting guild rules connecting adjacent raised beds.

export const COMPANION_ROLES = {
  pest_ward: {
    id: 'pest_ward',
    sourceCropId: 'marigold',
    label: 'Pest Ward',
    shortTag: 'WARDS SLUGS',
    color: '#f59e1d',
    tone: 'good',
    summary: 'Marigold blocks Silver Slugs in adjacent beds',
  },
  shade_cool: {
    id: 'shade_cool',
    sourceCropId: 'chamomile',
    label: 'Shade Cooling',
    shortTag: '-35% DRY',
    color: '#6ec49c',
    tone: 'water',
    summary: 'Chamomile cuts moisture evaporation by 35% in adjacent beds',
  },
  nitrogen_halo: {
    id: 'nitrogen_halo',
    sourceCropId: 'snappea',
    label: 'Nitrogen Halo',
    shortTag: '+4% SOIL/d',
    color: '#7dbf54',
    tone: 'good',
    summary: 'Snap-Pea shares +4% daily soil fertility with adjacent beds',
  },
};

export function getCompanionRoleInfo(roleId) {
  return COMPANION_ROLES[roleId] ?? null;
}

export function getAllCompanionRoles() {
  return Object.values(COMPANION_ROLES);
}
