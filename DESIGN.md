# DESIGN.md — Helldiver_Dice

## Visual Direction
- **Style:** Retro 8-bit/16-bit Pixel-Art Arcade meets Super Earth Tactical HUD (inspired by *Dicero!* + *Helldivers II*).
- **Layout:** Portrait mobile-first (`max-width: 440px`, `max-height: 880px`), Battlefield Canvas on top, 4-slot Stratagem Deck in the middle, 5-Die Yahtzee Tray & Controls at the bottom.
- **Pixel Crispness:** Internal Canvas resolution `180×110` rendered with `image-rendering: pixelated` and `ctx.imageSmoothingEnabled = false`.

## Color Tokens (`css/style.css`)
- `--bg-void`: `#0b0d10` (outer dark backdrop)
- `--bg-chassis`: `#151921` (main frame steel)
- `--bg-panel`: `#1d232e` (tactical card surface)
- `--se-yellow`: `#ffe81f` (primary Super Earth accent, borders, CTAs, ready glow)
- `--se-amber`: `#ff9e1b` (Ballistics branch, Terminids, explosions)
- `--se-red`: `#ff3b3b` (Automatons, enemy HP, danger)
- `--se-green`: `#38e54d` (Helldiver HP, Samples, Logistics branch, maxed nodes)
- `--se-cyan`: `#2de2e6` (Shields, Liberation progress, Orbital branch)

## Typography & Controls
- Monospace pixel stack (`"Courier New", "Lucida Console", ui-monospace, monospace`) with bold uppercase headers and hard pixel drop shadows (`2px 2px 0 #000`).
- Chunky tactile pixel buttons (`.px-btn`) with top highlight bevel, bottom shadow inset, and active press displacement (`translateY(2px)`).
- Hazard-stripe top and bottom framing bars (`.hazard-bar`).
