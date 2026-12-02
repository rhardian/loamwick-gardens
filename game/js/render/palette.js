// Cohesive botanical cottagecore palette and per-season color themes.

export const PALETTE = {
  ink: '#34271f',
  inkSoft: '#594638',
  inkMuted: '#7d6958',
  parchment: '#f6efe1',
  parchmentDark: '#e9dec8',
  parchmentEdge: '#cbb896',
  terracotta: '#c96240',
  terracottaDark: '#9e4529',
  terracottaLight: '#e58866',
  sage: '#7d9e6d',
  sageDark: '#557548',
  sageLight: '#adc69c',
  lilac: '#7e6b9c',
  lilacDark: '#574773',
  gold: '#e0a93b',
  goldLight: '#f8d878',
  water: '#3d9ad4',
  waterLight: '#8bd2f5',
  waterDark: '#266d9e',
  woodLight: '#c78c59',
  woodMid: '#a1683b',
  woodDark: '#754624',
  soilDry: '#916e4c',
  soilWet: '#473020',
  frost: '#9ccbe8',
  frostBright: '#e1f4ff',
  danger: '#c94141',
};

export const SEASON_THEMES = {
  spring: {
    id: 'spring',
    grassBase: '#87aa73',
    grassPatch: '#789b64',
    grassHighlight: '#9ec089',
    pathBase: '#d8ccb2',
    pathPebble: '#bfb093',
    hedgeBase: '#567f4c',
    hedgeHighlight: '#7ba668',
    flowerAccent: '#f2a2b5',
    bannerBg: '#6c9963',
    bannerText: '#fffaf0',
    ambientTint: 'rgba(255, 245, 224, 0.05)',
    particleType: 'petal',
    particleColors: ['#f8c6d4', '#fde8ef', '#f5a9bc'],
  },
  summer: {
    id: 'summer',
    grassBase: '#6f9c5b',
    grassPatch: '#5f8b4b',
    grassHighlight: '#88b870',
    pathBase: '#dfd0ad',
    pathPebble: '#c4b189',
    hedgeBase: '#3f6e39',
    hedgeHighlight: '#629954',
    flowerAccent: '#f2bd3f',
    bannerBg: '#c97b2b',
    bannerText: '#fffaf0',
    ambientTint: 'rgba(255, 218, 128, 0.08)',
    particleType: 'pollen',
    particleColors: ['#fff1a8', '#ffe066', '#d8f29b'],
  },
  autumn: {
    id: 'autumn',
    grassBase: '#a4935a',
    grassPatch: '#907f49',
    grassHighlight: '#bcab6e',
    pathBase: '#d6be9c',
    pathPebble: '#b89d79',
    hedgeBase: '#8e5130',
    hedgeHighlight: '#c4743b',
    flowerAccent: '#df6c37',
    bannerBg: '#b85a32',
    bannerText: '#fff8ec',
    ambientTint: 'rgba(222, 134, 62, 0.11)',
    particleType: 'leaf',
    particleColors: ['#d96932', '#e09a36', '#a84228'],
  },
  winter: {
    id: 'winter',
    grassBase: '#8ea39d',
    grassPatch: '#7e938f',
    grassHighlight: '#b9ccd0',
    pathBase: '#cbd5d6',
    pathPebble: '#aebbbd',
    hedgeBase: '#536c6e',
    hedgeHighlight: '#a5bec4',
    flowerAccent: '#d9effa',
    bannerBg: '#5c7896',
    bannerText: '#f4faff',
    ambientTint: 'rgba(162, 206, 242, 0.14)',
    particleType: 'snow',
    particleColors: ['#ffffff', '#e6f4ff', '#cce6fa'],
  },
};

export function getSeasonTheme(seasonId) {
  return SEASON_THEMES[seasonId] ?? SEASON_THEMES.spring;
}

export function lerpColorHex(hexA, hexB, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const bl = Math.round(ab + (bb - ab) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}
