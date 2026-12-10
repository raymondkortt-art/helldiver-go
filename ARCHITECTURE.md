# ARCHITECTURE.md — Helldiver_Dice

## Folder Tree
```text
Helldiver_Dice/
├── index.html          # Portrait app shell, 4 screens + 2 modals
├── css/
│   └── style.css       # Retro pixel-art Super Earth tactical theme
├── js/
│   ├── data.js         # Static catalogs (HD_DATA)
│   ├── audio.js        # 8-bit chiptune Web Audio SFX (HD_AUDIO)
│   ├── sprites.js      # Pixel matrices + 180x110 Canvas renderer (HD_SPRITES)
│   ├── engine.js       # Yahtzee evaluator, combat, Skill Tree, save (HD_ENGINE)
│   └── ui.js           # DOM controller & rAF loop (HD_UI)
├── AGENTS.md
├── ARCHITECTURE.md
├── DESIGN.md
└── HANDOFF.md
```

## Runtime Assembly Flow
1. `index.html` loads `css/style.css` and scripts in strict global order: `data.js` -> `audio.js` -> `sprites.js` -> `engine.js` -> `ui.js`.
2. `HD_ENGINE` loads persistent player state from `localStorage` (`helldiver_dice_save_v01`).
3. `HD_UI.init()` initializes `HD_SPRITES` on `#battle-canvas`, binds all navigation/battle/armory/skill-tree events, renders the Galactic War Hub, and starts the `requestAnimationFrame` canvas loop.
4. For Canvas live previews, a build script inlines `css/style.css` and all 5 `js/*.js` files into a single standalone `Helldiver_Dice_vX.Y.Z_preview.html`.

## Local Setup & Verification
No build step or server required — open `index.html` directly in any browser, or run syntax checks before upload:
```bash
node --check js/data.js js/audio.js js/sprites.js js/engine.js js/ui.js
```
