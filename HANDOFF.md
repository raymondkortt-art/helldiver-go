# Helldiver Go! (`Helldiver_Dice`) — Handoff (`v0.9.23`)

## Current Version
- **Version**: `v0.9.23` (True Auto-Updating Offline-First PWA + Authentic 3-Tier Sample Economy: Common 🟢 / Rare 🟠 / Super 🟣)
- **Live URL**: `https://raymondkortt-art.github.io/helldiver-go/`

## What Changed in `v0.9.23`
1. **True Auto-Updating Offline-First PWA (`sw.js` + `index.html`)**:
   - Switched `sw.js` (`helldiver-go-v0.9.23`) to **Network-First (`cache: 'no-store'`) with Instant Cache Fallback** for HTML/JS/CSS/JSON so online launches ALWAYS pull the latest code immediately while keeping Cache-First for all WebP/PNG art assets in Airplane Mode.
   - Added `updateViaCache: 'none'`, automatic `reg.update()` on foreground resume (`visibilitychange`), automatic 1-time reload on `controllerchange`, visible `v0.9.23` badge, and a 1-tap `UPDATE` button inside Save Slots.
2. **3-Tier Helldivers Sample System (Common 🟢 / Rare 🟠 / Super 🟣)**:
   - **Drops**: 🟢 Common everywhere; 🟠 Rare in **Stage 3+ / HARD+ / Endless W6+ / Daily Op**; 🟣 Super in **Stage 6+ / Stage 3+ HELLDIVE / Endless W12+ / Daily Op**.
   - **Gates**: Gear `+1..+4` uses Common, `+5..+7` requires Rare, `+8..+10` requires Super; Talent Tier 3/3.5 requires Rare, Tier 4 Keystones & Tier 5 Supreme Apex require Rare + Super (`RESPEC` refunds 100% of REQ, Rare & Super!).
