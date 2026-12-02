// Spatial layout constants for the 1280x800 terraced allotment: Upper Terrace (5 beds), Limestone Sluice Wall, and Lower Terrace (5 beds).

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 800;

export const GARDEN_BOUNDS = {
  x: 246,
  y: 62,
  w: 782,
  h: 650,
};

export const WALK_BOUNDS = {
  minX: 264,
  maxX: 1008,
  minY: 168,
  maxY: 682,
};

export const WELL_RECT = { x: 268, y: 84, w: 124, h: 108 };
export const BRAZIER_RECT = { x: 408, y: 108, w: 86, h: 84 };
export const STALL_RECT = { x: 512, y: 78, w: 244, h: 114 };
export const ARCH_RECT = { x: 768, y: 72, w: 76, h: 112 };
export const COMPOST_RECT = { x: 856, y: 86, w: 142, h: 106 };

export const SPRING_RUNNEL_RECT = { x: 356, y: 196, w: 636, h: 14 };
export const TERRACE_WALL_RECT = { x: 254, y: 408, w: 766, h: 56 };

export const INVENTORY_PANEL = { x: 10, y: 62, w: 226, h: 650 };
export const CALENDAR_PANEL = { x: 1038, y: 62, w: 232, h: 356 };
export const ORDERS_PANEL = { x: 1038, y: 424, w: 232, h: 98 };
export const INSPECTOR_PANEL = { x: 1038, y: 528, w: 232, h: 184 };
export const HOTBAR_PANEL = { x: 246, y: 720, w: 782, h: 72 };

export const BED_SLOTS = buildBedSlots();
export const SLUICE_RECTS = buildSluiceRects(BED_SLOTS);

function buildBedSlots() {
  const slots = [];
  const startX = 264;
  const upperY = 232;
  const lowerY = 472;
  const width = 138;
  const height = 168;
  const gapX = 14;
  let id = 0;
  for (let row = 0; row < 2; row++) {
    const y = row === 0 ? upperY : lowerY;
    for (let col = 0; col < 5; col++) {
      slots.push({
        id,
        row,
        col,
        terrace: row === 0 ? 'upper' : 'lower',
        x: startX + col * (width + gapX),
        y,
        w: width,
        h: height,
      });
      id += 1;
    }
  }
  return slots;
}

function buildSluiceRects(slots) {
  const rects = [];
  for (let col = 0; col < 5; col++) {
    const topBed = slots[col];
    const cx = topBed.x + topBed.w * 0.5;
    rects.push({
      col,
      x: Math.round(cx - 32),
      y: TERRACE_WALL_RECT.y + 4,
      w: 64,
      h: TERRACE_WALL_RECT.h - 4,
    });
  }
  return rects;
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function rectCenter(rect) {
  return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.5 };
}
