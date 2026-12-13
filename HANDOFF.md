# Helldiver Go! — Handoff (v0.9.32)
- **Live GitHub Pages**: `https://raymondkortt-art.github.io/helldiver-go/`
- **Latest Update (v0.9.28)**:
  - **Authentic Helldivers 2 Support Weapon System**: Support Weapons (`MG-43`, `AC-8`, `FLAM-40`, `ARC-3`, `RS-422 Railgun`) are no longer equipped in the Primary slot at mission start — they MUST be called down mid-run via **Support Weapon Stratagem Pods** (`call_mg43` free from start + 4 unlockable pods) OR discovered in **3 Battlefield Support Weapon Events** (`CRASHED SUPPORT POD`, `FALLEN HELLDIVER CACHE`, `SEAF ORDNANCE CARRIER`).
  - Calling or finding the same Support Weapon again **Overclocks** it up to **Lv.3 (+22% DMG/lv)**; calling via Stratagem fires an immediate 1.35× Drop Salvo; equipped Support Weapons render slung on the Helldiver's back, display a glowing `SUP·<NAME> L<LV>` HUD pill, and persist across mid-run auto-saves.

## v0.9.29 — Tiered Unlock Pacing Economy (1–3 Games per 1–2 Unlocks)
- **Stratagems (11 unlockable)**: Split into BASIC (380–520R + 8–12 Common), TACTICAL (950–1,400R + 15–20 Common + 4–8 Rare), and EXPERT (1,850–2,800R + 12–20 Rare + 3–6 Super).
- **Skins (3 unlockable)**: BASIC Medic (650R + 15 Common), TACTICAL Pyro (1,500R + 10 Rare), EXPERT Arc (2,800R + 18 Rare + 6 Super).
- **Orbital Talent Matrix (22 nodes)**: Tier 0–2 now scale 260–1,460R + 4–12 Common; Tier 3–3.5 scale 1,050–3,200R + 6–10 Rare (+2 Super at Tier 3.5); Tier 4 Keystones cost 2,800R + 18 Rare + 6 Super; Tier 5 Apex costs 4,800R + 30 Rare + 14 Super. RESPEC refunds 100% REQ + Common + Rare + Super Samples.
- **Armory Slot Enhancement (+1..+10)**: Scaled to Basic (+1..+3), Tactical (+4..+6, Rare), and Expert (+7..+10, Rare + Super).
- **Crates**: Shop prices scaled to 850R (Std) / 2,400R (Super); Stage clear drops tuned to 1–2 crates per clear (up to 4 only on Stage 8 Helldive).

## v0.9.33 (Hotfix & Instant Image Loading)
- Fixed critical `init()` crash (`ReferenceError: run is not defined`) caused by misplaced `result-dmg-chart`/`result-coach` block in `js/ui.js`, which prevented `#btn-deploy` (`DROP IN`) and Hub listeners from binding.
- Moved `result-dmg-chart` and `result-coach` properly into `showResultModal(victory)` and fixed `armorySubTab` -> `armoryTab`.
- Fixed `renderHub()` undefined variable bugs (`gmode` -> `gMode`, `stage` -> `st`) for Planetary Effect pill and CP Readiness badge.
- Shrunk `js/assets.js` from 1.1 MB inline base64 to a 1.5 KB Cache-First WebP manifest (`assets/*.webp`), added `<link rel="preload" as="image" href="assets/helldiver.webp" fetchpriority="high">`, and set immediate `src` attributes on `#hub-hero-img` and `#hub-logo-img` for instant image paint.
