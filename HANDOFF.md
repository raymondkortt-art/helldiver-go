# HANDOFF — Helldiver Go! (`Helldiver_Dice`)

- **Current Version:** `v0.9.10`
- **Last Updated:** 2026-12-10
- **Core Mode:** Pure *Capybara Go!* × *CarbotAnimations* Smooth HD 2D Roguelite (Zero Dice)

## What Changed in `v0.9.10`
1. **Removed Dice Completely:** Transitioned to pure *Capybara Go!* gameplay — top smooth 540×310 side-scrolling Carbot 2D stage + bottom scrolling Expedition Log, 2-choice *Helldivers 2* field encounters, `NEXT DAY ▶` progression, and turn-based **Auto-Battle** with `1× / 2×` speed toggle and 4-slot `AUTO / 1-TAP` Stratagems.
2. **1 Stage = 1 Level Progression:** 4 unlockable planetary stages (`Stage 1: Crimsica Outskirts`, `Stage 2: Malevelon Creek`, `Stage 3: Hellmire Caldera`, `Stage 4: Cyberstan Citadel`). Clearing a stage's final Boss unlocks the next stage.
3. **4 Playable Helldiver Skins (Unique Sprites, Passives & 100-Rage Ultimates):**
   - `B-01 Tactical` (*Democracy Protects* / *Liberator Barrage*)
   - `TR-117 Alpha Medic` (*Combat Triage* / *Stim Overdose*) — new `skin_medic.webp`
   - `I-09 Heatseeker` (*Scorched Earth* / *Napalm Torch*) — new `skin_pyro.webp`
   - `EX-03 Prototype Arc` (*Arc Conduit* / *Tesla Overload*) — new `skin_arc.webp`
4. **Full 5-Tab Super Destroyer Armory:** `SKINS`, `WEAPON` (4), `ARMOR` (4), `CAPE` (4), and `STRATS` (7 unlockable, 4 equipped).
5. **EXP-Based In-Run Level-Up:** Defeating enemies and completing field events award **EXP**; filling the visible **In-Run LVL & EXP Bar** triggers an immediate **LEVEL UP! 1-of-3 Skill Draft** (independent of day count).
6. **New Branding:** Replaced title logo with smooth Carbot × *Capybara Go!* `HELLDIVER GO!` emblem (`logo_title.webp`).

## Verification Status (`v0.9.10`)
- `node --check`: PASS across all 7 `js/*.js` files.
- DOM ID & Asset Key Audit: PASS (0 missing IDs; all 15 HD WebP assets & 8 enemy mappings verified).
- Headless Engine Simulation: PASS across Starter `B-01` Stage 1, Upgraded `EX-03 Arc` Stage 1 (unlocked Stage 2), and `TR-117 Medic` Stage 2 with multi-level EXP drafts.

## Next Recommended Steps
- Tune Stage 3 (`Hellmire Caldera`) & Stage 4 (`Cyberstan Citadel`) boss balance after user playtest.
- Add optional weapon/cape visual flair on the stage or new enemy variants if requested.
- Bump to `v1.0.0` only upon explicit user sign-off.

## Hotfix in `v0.9.10`
- Split `stepAutoCombat()` into true alternating `player` -> `enemy` turns so enemies visibly take their own attack turn.
- Added enemy attack projectiles (Terminid neon acid globs & Automaton crimson laser bolts), 56px lunge arc, and balanced enemy HP/ATK so every wave has genuine back-and-forth tension.

## Upgrade in `v0.9.10` (RPG Branching Skill Tree)
- Replaced 3×3 flat columns with a 15-node interactive RPG Talent Tree (`Super Earth Core` -> 3 branches with diamond forks/convergence -> 3 octagonal Tier-4 **KEYSTONE** Ultimate Talents).
- Added glowing SVG Bezier talent conduits (locked/available/active), circular & diamond RPG medallions with rank badges, and 1-click 100% REQ refund `RESPEC`.

## Upgrade in `v0.9.10` (2-Pick-1 Switchable Branches, Sentry Unit & Speed Turn Queue)
- **Exclusive 2-Pick-1 RPG Branches**: 3 Tier-2 fork pairs (`Weakpoint Optics` vs `Heavy Caliber`, `Expanded Salvo` vs `Turret Mastery`, `Titanium Plating` vs `Recon Thrusters`) — once unlocked, players can freely switch active branch anytime (`SWITCH ACTIVE`).
- **Gatling Sentry Battlefield Unit**: Deploying Gatling Sentry places a live Carbot turret unit on the battlefield with its own HP, ATK, 120+ SPD, auto-fire tracer bursts, and frontline enemy tanking.
- **Speed (`SPD`) Turn Order & Extra Moves**: Default Helldiver SPD `100`, heavy Hulks `30`, Hunters `125`, Sentry `120`. Every +50 SPD (`150, 200, 250...`) grants an extra move per round at `×0.5` initiative (`150 -> 150, 75`; `200 -> 200, 100, 50`), displayed live on the battlefield Turn Order Bar.

## Bug Audit & Polish (`v0.9.10`)
- Fixed event REQ/Sample double-counting between `chooseEventOption` and `finishRun`.
- Guarded `completeCurrentWave` & `handleStratagemTap` against double wave-clear race conditions.
- Added legacy save normalization for `activeBranches` so 2-Pick-1 forks never activate both siblings simultaneously.
- Picking `sk_speed` (+50 SPD) mid-combat now immediately rebuilds `turnQueue` so the extra turn appears right away.
- Repositioned `2選1` fork labels above Tier-2 pairs (`y: 41.5%`) and tightened fork medallions (`42px`) for zero overlap on narrow mobile screens.
- Assigned crisp deploy chime (`playReady`) to Gatling Sentry deployment.

## UI Overhaul (`v0.9.10` — Capybara Go! Signature Mobile UI)
- Redesigned the entire UI palette & framing into warm Capybara Go! parchment cards (`#fbf6ea` / `#fffdf7`), cozy cocoa-wood top/bottom bars (`#3e3127`), thick rounded cartoon borders (`3px solid #2b221b`), tactile 3D button shadows, giant emerald `NEXT DAY ▶` CTA, and popped-up golden bottom dock tabs.
