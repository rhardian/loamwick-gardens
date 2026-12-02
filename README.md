# Loamwick Gardens

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/rhardian/loamwick-gardens/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/rhardian/loamwick-gardens/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original 2D top-down gardening game built in plain offline static files (HTML5 Canvas 2D + Web Audio API + vanilla ES modules, zero dependencies and zero network requests) for [make.fun's "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

## Play Locally

Requires Node.js 22.18+.

```bash
node serve.ts
```

Then open `http://localhost:8080` in desktop Chrome.

## Controls

- **Move:** `WASD` or Arrow keys
- **Use Tool / Interact:** Left-click a raised bed, the Stone Well (refill water), the Market Stall (shop & sell), or the Compost Bin
- **Hotbar Tools:** `1` Watering Can · `2` Seed Bag · `3` Harvest Basket · `4` Compost / Trowel · `5` Glass Cloche
- **Cycle Seeds:** `Q` / `E` (or click any crop row in the left `SEEDS` panel)
- **Menus & Flow:** `B` Market Shop · `H` Botanical Almanac & Cross-Breeding · `Space` End Day / Close Summary · `P` Pause · `M` Mute Audio
- **Playtest & Seasonal Dev Hotkeys:** `F5` End-of-Day Summary (after Summer growth) · `F6` Summer Mid-Game · `F7` Autumn Harvest · `F8` Skip 1 Day · `F9` Winter Frost · `F10` Fresh Spring Allotment

## Features

- **8 Original Crops & 4 Cross-Bred Hybrids:** Crisp Radish, Honey Snap-Pea (nitrogen-fixing perennial), Sunburst Tomato (perennial vine), Saffron Pepper, Velvet Beetroot, Amber Butternut, Frostglow Parsnip (frost-hardy), and Moonbloom Lily — plus animated honeybees and golden pollination arcs producing 4 blooming rare hybrids (`Solaris Lily`, `Glacier Orchid`, `Velvet Dahlia`, `Saffron Iris`).
- **4 Seasons × 12 Days, Forecast Alerts & Village Orders:** Dynamic seasonal palettes, 12-day weather forecasts with upcoming Frost/Heatwave alerts, 3 seasonal Village Orders per season, Market Event days, and a Year-End Garden Fair award.
- **Persistent Soil, Live Trade-Off Math & Water Economy:** Per-bed moisture and fertility carry across days with a real-time before→after action preview (`H2O`, growth multiplier, rotation bonus); protect tender crops with Glass Cloches; upgrade Tin → Copper → Brass Rose watering cans, Oak Rain Barrel, and 8 raised beds.
- **Herbarium Day Summary & Botanical Almanac (`H`):** Two-column end-of-day ledger tracking overnight growth, stage-ups, soil carryover, hybrid blooms, and dawn market shifts, plus a complete crop & cross-breeding encyclopedia.
- **Procedural Art & Audio:** All sprites, seasonal foliage, weather icons, particles, and Web Audio sound effects are generated purely in code, with `localStorage` autosave wrapped in `try/catch`.

## Hand-In Bundle Check

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
