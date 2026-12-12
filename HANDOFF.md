# Helldiver Go! (`Helldiver_Dice`) — Handoff (`v0.9.20`)

- **Current Version**: `v0.9.19` (Unit Art Priority + Weapon-Driven Helldiver Art + 4 Tactical Sentry Types)
- **Live URL**: `https://raymondkortt-art.github.io/helldiver-go/`
- **What's New in `v0.9.19`**:
  1. **Explicit Unit Art Priority (`UNIT_ART_PRIORITY`)**: Deterministic z-layering queue (`seaf: 10`, `rover: 20`, `helldiver: 30`, `helldiver_weapon: 35`, `sentry: 40`, `prop: 45`, `enemy_normal: 50`, `enemy_heavy: 55`, `enemy_boss: 60`) in `js/data.js` & `js/sprites.js`.
  2. **Weapon-Driven Helldiver Art & VFX**: Added 4 Carbot 2D primary weapon sprites (`wp_liberator`, `wp_breaker`, `wp_scorcher`, `wp_railgun`) anchored to the Helldiver's hands with synced recoil, muzzle flash, and unique projectile VFX (yellow tracers, 3-pellet orange spread, cyan plasma bolts, crimson rail beam) + Armory sprite tiles.
  3. **4 Distinct Tactical Sentry Stratagems**:
     - **Gatling Sentry** (`ally_sentry`, `GAT`, SPD 125): Rapid rotary fire, 2× Energy Shield Shred.
     - **Autocannon Sentry** (`sentry_ac`, `AC`, SPD 95): Heavy twin AP shells, permanently Breaks Heavy Armor + Interrupts.
     - **Tesla Tower** (`sentry_tesla`, `TSL`, SPD 115, High HP): Chains lightning to up to 3 enemies + Reveals Optical Cloak.
     - **Flame Sentry** (`sentry_flame`, `FLM`, SPD 105): AoE flame cone + Heavy Burn halting Auto-Repair.
  4. **Offline-First PWA**: `sw.js` bumped to `helldiver-go-v0.9.19` with all 42 runtime assets precached.

### v0.9.20 — 5 Dedicated Planetary Battle Backgrounds (Stages 4–8)
- Generated 5 bespoke CarbotAnimations × Capybara Go! 2D cartoon planetary battlegrounds (`660×372` optimized WebP, 20–45 KB each):
  - Stage 4 **Cyberstan Citadel** (`assets/bg_cyberstan.webp`): snowy crimson Automaton industrial fortress & searchlights.
  - Stage 5 **Meridia Supercolony** (`assets/bg_meridia.webp`): dark-fluid violet fissures & alien Terminid mega-hive spires.
  - Stage 6 **Vernen Wells Foundry** (`assets/bg_vernen.webp`): volcanic steel foundry with molten smelting channels.
  - Stage 7 **Oshaune Spore Abyss** (`assets/bg_oshaune.webp`): bioluminescent toxic emerald-violet alien fungal canyon.
  - Stage 8 **Super Earth Final Stand** (`assets/bg_superearth.webp`): futuristic white-and-gold orbital metropolis skyline under siege with cyan defense domes & streaking golden Hellpods.
- Embedded all 5 backgrounds into `js/assets.js`, mapped all 8 `STAGES[*].bgKey` to unique planets in `js/data.js`, and bumped `sw.js` offline precache to `helldiver-go-v0.9.20` (51 precached files).
