# Helldiver Go! (`Helldiver_Dice`) — Handoff (`v0.9.14`)

## Current Version
- **Version**: `v0.9.14` (100% True Offline-First PWA: Full 28-Asset Service Worker Precache + Automatic Mid-Run Auto-Save & Resume + Airplane-Mode Ready)
- **Live URL**: `https://raymondkortt-art.github.io/helldiver-go/`

## What Changed in `v0.9.14`
1. **Offline-First Service Worker (`sw.js`)**: Precaches all 28 runtime files (HTML, CSS, 7 JS modules, 15 Carbot HD WebP sprites/backgrounds, and PWA icons) using Cache-First + Stale-While-Revalidate so the game launches and plays at full speed with zero signal / Airplane Mode.
2. **Automatic Mid-Run Auto-Save & Resume**: Snapshots the active Expedition / Endless / Daily run to localStorage per slot at every Day, Event, Level-Up, and Wave clear. If Safari closes the tab offline, a 1-tap `RESUME ACTIVE RUN` banner restores your exact Day, HP, Skills, Synergies, and Enemies.
3. **Offline Status Indicator & PWA Manifest Upgrade**: Added `"id"`, `"scope"`, and maskable icons in `manifest.json`, plus live `OFFLINE CACHE READY ✓` / `OFFLINE MODE ACTIVE ✓` indicator inside Save Slots.
