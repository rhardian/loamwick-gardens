// Spatial layout constants for the 1280x800 allotment and UI panels.

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 800;

export const GARDEN_BOUNDS = {
  x: 246,
  y: 62,
  w: 782,
  h: 650,
};

export const WALK_BOUNDS = {
  minX: 274,
  maxX: 1000,
  minY: 168,
  maxY: 682,
};

export const WELL_RECT = { x: 282, y: 92, w: 126, h: 112 };
export const STALL_RECT = { x: 514, y: 82, w: 242, h: 118 };
export const COMPOST_RECT = { x: 854, y: 94, w: 136, h: 108 };

export const INVENTORY_PANEL = { x: 10, y: 62, w: 226, h: 650 };
export const CALENDAR_PANEL = { x: 1038, y: 62, w: 232, h: 356 };
export const ORDERS_PANEL = { x: 1038, y: 424, w: 232, h: 98 };
export const INSPECTOR_PANEL = { x: 1038, y: 528, w: 232, h: 184 };
export const HOTBAR_PANEL = { x: 246, y: 720, w: 782, h: 72 };

export const BED_SLOTS = buildBedSlots();

function buildBedSlots() {
  const slots = [];
  const startX = 282;
  const startY = 258;
  const width = 158;
  const height = 174;
  const gapX = 26;
  const gapY = 42;
  let id = 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      slots.push({
        id,
        row,
        col,
        x: startX + col * (width + gapX),
        y: startY + row * (height + gapY),
        w: width,
        h: height,
      });
      id += 1;
    }
  }
  return slots;
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function rectCenter(rect) {
  return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.5 };
}
