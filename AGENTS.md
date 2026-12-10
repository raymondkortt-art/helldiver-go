# AGENTS.md — Helldiver_Dice

## Project Overview
`Helldiver_Dice` is a portrait mobile-first, retro pixel-art **Dicero-style Yahtzee dice roguelite WebApp** themed around Helldivers (Super Earth Galactic War). Players roll 5 dice (with hold/reroll) to trigger Yahtzee combos that fire Primary Weapons and charge a 4-slot Stratagem Deck (supporting both **AUTO** and **1-TAP Manual** firing modes) across multi-stage Planetary Liberation campaigns, with persistent `localStorage` progression (Super Destroyer **Skill Tree**, **Armory Weapon/Stratagem Deck**, and **5-Die Custom Dice Bag**).

## Token-Saving Read Map
Open **only** the single file needed for your task:

| Task | File to Open | Approx. Lines |
|---|---|---|
| Layout, screen markup, modals | `index.html` | ~140 |
| Retro pixel theme, mobile portrait CSS | `css/style.css` | ~470 |
| Planets, enemies, weapons, stratagems, skill tree, dice mods, drafts | `js/data.js` | ~225 |
| 8-bit Web Audio SFX | `js/audio.js` | ~105 |
| Pixel-art sprite matrices & Canvas VFX renderer | `js/sprites.js` | ~275 |
| Yahtzee evaluator, combat math, skill tree & save logic | `js/engine.js` | ~315 |
| Screen rendering & DOM event bindings | `js/ui.js` | ~405 |

## DO NOT READ
- Never read `Backup_Versions/` or `Trash_Superseded/` during normal sessions.
- Never load generated `*_preview.html` bundles when editing modular source files.

## Hard Engineering Invariants
1. **Zero External Dependencies:** Pure HTML/CSS/JS + Web Audio API + Canvas 2D (`image-rendering: pixelated`). Must run 100% offline in any modern mobile/desktop browser or Canvas preview.
2. **Portrait Mobile-First:** Keep `#app-shell` max-width `440px` centered on desktop and full-height on mobile with zero horizontal overflow.
3. **2-Mode Stratagems:** Preserve both `AUTO` and `1-TAP` Stratagem firing modes.
4. **Save Schema Compatibility:** `localStorage` key `helldiver_dice_save_v01` must always merge safely with `DEFAULT_SAVE` so existing players never lose progress on updates.
5. **Phase 2 i18n Ready:** Keep UI copy clean in English for `v0.1.x`; Traditional Chinese (繁體中文) toggle is planned for Phase 2 after gameplay testing.

## Semantic Versioning Policy (SemVer)
- Format: `vMAJOR.MINOR.PATCH` (started at `v0.1.0`).
- **PATCH (`vX.Y.Z+1`)**: Bug fixes, balance tweaks, CSS/VFX polish, or non-breaking refactors. Increment automatically and log in `HANDOFF.md`.
- **MINOR (`vX.Y+1.0`)**: New planets, weapons, stratagems, skill tree branches, dice mods, or Phase 2 Chinese localization. Increment automatically and log in `HANDOFF.md`.
- **MAJOR (`vX+1.0.0`)**: Breaking save-schema changes or full architectural rewrites. **Always ask the user for explicit approval before bumping `MAJOR`.**
