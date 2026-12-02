# Loamwick Gardens

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/rhardian/loamwick-gardens/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/rhardian/loamwick-gardens/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original 2D top-down terraced gardening game built in plain offline static files (HTML5 Canvas 2D + Web Audio API + vanilla ES modules, zero dependencies and zero network requests) for [make.fun's "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

## Play Locally

Requires Node.js 22.18+.

```bash
node serve.ts
```

Then open `http://localhost:8080` in desktop Chrome.

## Controls

- **Move:** `WASD` or Arrow keys
- **Use Tool / Interact:** Left-click a raised bed, any of the **5 Limestone Sluice Gates** (Open/Dam downhill wicking), the Stone Well (refill water), the Copper Brazier (build/toggle warmth), the Market Stall (shop & sell), or the Compost Bin
- **Hotbar Tools:** `1` Watering Can · `2` Seed Bag · `3` Harvest Basket · `4` Compost / Trowel · `5` Glass Cloche
- **Cycle Seeds:** `Q` / `E` (or click any crop row in the left `SEEDS` panel)
- **Menus & Flow:** `B` Market Shop · `H` Botanical Almanac & Terrace Guide · `Space` End Day / Close Summary · `P` Pause · `M` Mute Audio
- **Playtest & Seasonal Dev Hotkeys:** `F5` End-of-Day Summary (after Summer Loam-Wick growth) · `F6` Summer Mid-Game · `F7` Autumn Harvest · `F8` Skip 1 Day · `F9` Winter Frost · `F10` Fresh Spring Allotment

## Features

- **2-Tier Limestone Terrace & 5 Clickable Sluice Gates (Loam-Wick Hydrology):** An Upper Sun Terrace (5 raised beds) feeds a recessed Lower Wick Terrace (5 raised beds) through 5 carved stone weep-spouts. Open sluices wick excess moisture (`+16% H2O ↓`) and rich **Compost Tea (`+8% Soil ↓`)** overnight from Snap-Pea or composted upper beds; dam sluices to hold water on top during Heatwaves or prevent damp lower beds from attracting Silver Slugs; light the Copper Brazier in Winter to thaw frozen sluices (`THAW +4°C ↓`).
- **Shallow vs Deep Root Ecology & 12 Crops × 5 Distinct Drawn Stages (60 Sprites):** Shallow-rooted crops (Radish, Snap-Pea, Marigold, Chamomile) gain `+15%` Upper Sun growth while feeding downhill wicks; deep-rooted prize crops (Tomato, Pepper, Glasswing Melon, Beetroot, Butternut, Frostglow Parsnip, Frost Blueberry, Moonbloom Lily) gain `+22%` Lower Terrace seepage growth. Every crop features 5 species-specific drawn botanical stages (`Seeded → Cotyledon → Species Leafy Shoot → Budding → Ripe Harvest`), plus 4 cross-bred heirloom hybrids (`Solaris Lily`, `Glacier Orchid`, `Velvet Dahlia`, `Saffron Iris`).
- **Companion Guilds, Night Slugs, Copper Brazier & Fair Judging Ribbons:** Marigold Wards block telegraphed Silver Slugs on damp nights; Sun Chamomile cuts evaporation `-35%`; Snap-Peas enrich neighboring soil; dynamic 12-day forecasts warn of Heatwaves, Frost, and Slugs; 3 seasonal Village Orders and live `Seedling → Bronze → Silver → Golden` Garden Fair ribbons guide year-round mastery.
- **Persistent Soil, Live Cascading Trade-Off Preview & Herbarium Modals:** Per-bed moisture and fertility carry across days with live before→after previews (including downhill wick cascades and root-terrace fit), compact Shop/Almanac/Summary modals cleanly positioned above the Limestone Retaining Wall, procedural Web Audio SFX, and `try/catch` `localStorage` autosave.

## Hand-In Bundle Check

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
