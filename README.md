# Prospecting! Build Combination Optimizer (Miraheze Data-Powered)

Bilingual (**EN / ID**) Build Combination Calculator & Stat Optimizer for Roblox **Prospecting!**, powered by **376 live-synced records from [prospecting.miraheze.org](https://prospecting.miraheze.org)** and implementing the verified Golden Rule formulas from the Miraheze **Stat Systems Guide**.

## Features

- **3 Optimization Modes:**
  1. **Stat Max (Single or Multi-Stat)** — pick 1 stat for pure max optimization or toggle multiple stats at once across all 9 core stats (`Luck`, `Capacity`, `Dig Strength`, `Dig Speed`, `Shake Strength`, `Shake Speed`, `Size Boost`, `Sell Boost`, `Modifier Boost`) with equal priority and zero percentage sliders
  2. **Threshold Goal** — enforce minimum stat constraints (e.g., Size Boost ≥ 500%, Toughness ≥ 10, Inventory Size ≥ 1000) while maximizing your target stat(s)
  3. **Lock & Auto-Fill** — pin any owned Pan, Shovel, Enchant, Necklace, Charm, or Ring slots and let the solver optimize every remaining slot
- **Area Progression Filtering (Starter → Endgame):** Filter gear, recipes, Museum Ores, Runes, Trinkets, and area-gated game systems (Pan Enchant, Shovel Enchant, 6★ Forge, Mutations) across 10 progression stages + The Void.
- **Top 5 Distinct Recommendations:** `#1 Optimal Meta`, `#2 Unique Rings Only`, `#3 Alt Pan Archetype`, `#4 Budget Progression`, `#5 Alternative Combo` (responsive grid on desktop, horizontal snap carousel on mobile).
- **Complete Miraheze Systems (376 Records):**
  - 23 Pans + 23 Pan Enchants + 9 Pan Trinkets
  - 24 Shovels + 15 Shovel Enchants
  - 73 Craftable Equipment items (up to 8 Rings with duplicate toggle + automatic `1-Only` enforcement for unique rings, 1 Necklace, 1 Charm) with **Quality Tiers (1★ Min → 6★ Merged)** & **9 Equipment Mutations**
  - **18-Slot Museum Optimizer** (122 Museum Ores + 24 Modifiers with exact rarity riders & Minimum KG Weight Gates)
  - **5 Rune Slots**, **20 Potions**, **4 Totems**, **8 Permanent Buffs / Weekly MVPs**, Friends Online, XP Cookie, Meteor Shower (×2), Weather Events (×1.5)
- **Exact In-Game Diagnostics:** Live `Total (Base)` panel matching `Settings → Stats`, **Dig Cliff (Digs/Pan)**, **Shake Speed 1000–1700% Slow Bug Warning**, Ores/Pan, Weight Multiplier, Sell Multiplier, and Modifier Job 1 & 2 readout.
- **Interactive Onboarding & User Guide (`/guide`):** Built-in 7-step Spotlight Interactive Tour (`/?tour=1`), dismissible first-time welcome banner, full bilingual user guide, and FAQ accordion.
- **Presets, Compare A vs B, Owned Inventory Mode, Share Link & Discord Copy.**
- **Miraheze Data Catalog (`/catalog`):** Searchable read-only browser of all 376 synced Miraheze entries with step-by-step obtainment guides and 1-click "Use in Optimizer".

## Syncing Fresh Data from Miraheze (Sync + Admin Overrides)

```bash
# Re-fetch latest data from https://prospecting.miraheze.org/w/api.php
npm run sync-wiki
```

Admin manual patches live in `src/data/miraheze-overrides.json` and automatically merge on top of `src/data/miraheze-synced.json`.

## Running Locally

```bash
npm install
npm run typecheck
npm test
npm run dev
```

Open [http://localhost:3000/id](http://localhost:3000/id) or [http://localhost:3000/en](http://localhost:3000/en).

## Deploying to Vercel

No external database or required environment variables are needed.

```bash
npm run build
```

Deploy via Vercel Git integration (auto-detects Next.js) or `vercel --prod`.
