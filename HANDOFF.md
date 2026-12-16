## v0.9.46 — Deep Gameplay & Combat Integrity Fix
- **Fixed `damageEnemy()` Pipeline:** Weapon Accuracy roll now executes *before* Energy Shield absorption and Armor Crack so missed shots can't shatter shields or armor, and removed the legacy instant armor-break bypass.
- **Active RPG Skills & Ultimates Honor AP/ACC:** `AC-8 Burst` (AP3/85%), `Napalm Shot` (AP2/94%), `Arc Lightning` (AP3/92%), `Cluster Bomb` (AP1/90%), `Orbital Salvo` (AP3/95%), and all Signature Ultimates (AP3 True-Strike) now apply their advertised Armor Penetration and Accuracy instead of defaulting to AP1 Light.
- **Completed Missing Weapon Stats (`data.js`):** Added AP/ACC to `LAS-16 Sickle` (AP1/96%) and `JAR-5 Dominator` (AP2/85%); upgraded `ARC-3 Arc Thrower` (`1.05×`, AP3/96%) and `RS-422 Railgun` (`1.65×`, AP3/76%) to match single-action RPG scaling.
- **Tactical UX & State Integrity:** Enabled Experimental Infusion Stims at full HP, ticked active skill cooldowns on Resupply turns, emitted Stratagem tactical popups (`ARMOR SHATTERED!`, `INTERRUPTED!`), routed all remaining ally/proc hits through `damageEnemy()`, paused combat on Stratagem level-ups, and saved/restored `skillCds`, `dmgStats`, `acidStacks`, and `diveCd`.
- **RPG Enemy Scaling Recalibration:** Tuned `spawnWave()` (`1.08× HP / 1.06× ATK`) and Stage 1 Elite HP (`0.78×`) for single-action turn-based RPG pacing.

## v0.9.45 — Clean Battle Layout, Hidden Chosen Skills, 8T Resupply CD & Manual Stratagems
- **Clean Top Battle Bar:** Hid the War Map meta header (`#top-bar`: logo, slot, CP, stamina, samples) during active runs and consolidated compact `📊 SKILLS (N)`, `?`, `🔊`, and `🏠` buttons directly into the Stage/Day bar, reclaiming ~155px of vertical mobile screen space so the 4-Stratagem dock fits cleanly without clipping.
- **Capybara Go!-Style Hidden Skills:** Removed the multi-row `#run-skills-row` icon strip from the main battle screen; all Chosen Skills now appear at the top of the `📊 SKILLS / BUILD` modal in a clean 2-column rarity-coded icon grid.
- **Harder Supply Economy:** Increased Orbital Resupply cooldown from `3` turns to `8` turns (`+2` Support Ammo & `+1` Battle Stim, disabled when already full).
- **Manual-Only Stratagems in RPG Mode:** Stratagems never auto-fire while in `RPG` mode (`save.rpgTurnMode !== false`), and the redundant `AUTO | 1-TAP` toggle hides in RPG mode; Stratagems auto-fire only when the player explicitly switches to `AUTO` battle mode.

## GitHub Pages Deployment & Token Policy
- **Repository:** `raymondkortt-art/helldiver-go` (Public)
- **Live URL:** `https://raymondkortt-art.github.io/helldiver-go/`
- **PAT Expiration:** `2027-01-09 09:45:36 UTC` (scope: `repo`)
- **Rule:** Never commit the raw GitHub Personal Access Token into this repository or public ZIPs (GitHub Secret Scanning will expose/auto-revoke it). If a push fails due to an expired/revoked token (or after `2027-01-09`), ask Raymond for a new GitHub Personal Access Token.

## v0.9.44 — GitHub Pages Live Sync, Cache-Busting Service Worker & Dynamic Version Pill
- **Synced `v0.9.43` Main Menu Redesign + `v0.9.41` Playful Cartoon Sprites to GitHub Pages (`raymondkortt-art/helldiver-go`).**
- **Dynamic Version Pill:** `#offline-status-pill` now reads `window.HD_APP_VERSION` (`v0.9.44`) dynamically so UI version badges never drift behind the deployed build.
- **Anti-Stale Service Worker (`helldiver-go-v0.9.44`):** `sw.js` now fetches all precached files with `{ cache: 'reload' }` and per-file resilience (so Safari/iOS Home Screen PWAs never re-cache stale sprites or abort SW updates), plus an automatic boot-time cache sweep on version change.

## v0.9.41 — True Tactical RPG: Light/Med/Heavy Armor Pen, Weapon Accuracy & Active Skill Selection
- **Helldivers 2 Armor Penetration (AP1 Light · AP2 Med · AP3 Heavy):** Enemies carry explicit armor tiers (`Unarmored`, `🛡 LIGHT`, `🛡 MED`, `🛡 HEAVY`) visible on the battlefield. Light AP bounces off Heavy Armor (`12%` DMG) and ricochets off Medium (`35%` DMG); Heavy AP penetrates for full damage and can **CRACK / SHATTER** enemy armor (`-1` tier).
- **Weapon Accuracy & Miss Mechanics:** Every Primary & Support weapon has distinct accuracy (`74%–96%`). Heavy weapons like Railgun/Sniper hit harder but can miss—use **Target Lock (`+15% ACC`)** to stabilize shots, especially vs. Airborne enemies (`-12%` if unlocked).
- **True RPG Weapon & Skill Selection:** On your turn, choose exclusively between **Primary `[L/M/H · ACC%]`**, **Support `[M/H · ammo]`**, **Active Tactical Skills / Ultimate** (with 2–4T cooldowns—no more passive proc spam in RPG mode!), free-action **Stim**, or **Resupply**.

## v0.9.40 — Unlocked Ultra-Rare Mythic Skills & Special Event Mythic Rewards
- **No Level Lock, Ultra-Low Base Rate:** Removed the LV.5 lock on `MYTHIC` skills so they can appear anytime—at a thrilling ultra-low base roll rate (`~1.2%` per card, weight `0.05` vs. `COMMON 1.60`).
- **Special Event & Elite Raid Mythic Rewards:** Winning a Jackpot Drop Pod, Rare Skill Shrine, Orbital Roulette Level-Up, or High-Risk Elite Raid now grants a **Special Mythic Draft** (`mythicBonusDrafts`) guaranteeing 1 `MYTHIC` skill option.

## v0.9.39 — Hardcore Tactical Balance: Rare Mythic Skills & AoE Rebalance
- **Truly Rare Legendary (`MYTHIC`) Skills:** Locked `MYTHIC` skills behind Run Level 5+ (or Stage 5+), cut Mythic draft weight from `0.55 → 0.14` (true weighted sampling without replacement vs. `COMMON 1.50`), and required combined Lv.3+ across paired skills to awaken Build Synergies.
- **Cut Excess AoE & Enforced Armor/Shields:** Routed ALL proc skills (`sk_orbital_rain`, `sk_cluster`, `sk_arc`, `sk_ac`, `sk_napalm`) and Skin Ultimates through `damageEnemy()` so Enemy Armor & Illuminate Shields actually mitigate them. Capped Cluster/Arc/Flamethrower/Arc-Thrower/Pyro/Arc Ult to max **2 targets**, set Cluster to every 2nd turn and Orbital Rain to every 4th turn.
- **Tighter Attrition & Enemy Pressure:** Removed free daily `+6 HP` march regen, slowed Rage (`36→24/turn`) and Stratagem charge (`22→18/turn`), and raised baseline enemy scaling (`+35% HP / +28% ATK`).

## v0.9.38 — Full Art Cohesion & Tactical RPG Readability Pass
- **Cohesive Hero & Ally Art:** Overhauled B-01 Helldiver, Medic, Pyro, Arc skins, SEAF Trooper, and Automaton Raider Trooper to match the unified bold-inked Carbot 2D proportions (eliminating chibi head clashes).
- **Stage Backgrounds Upgraded:** Added dedicated Stage 7 Illuminate night-city `bg_calypso.webp` and upgraded Stage 1 `bg_crimsica.webp` to match the rich comic-ink painterly depth of late-game stages; pruned duplicate `helldiver_camp.webp` and unused `bot_mech.webp`.
- **Per-Enemy RPG Intent Badges:** Each enemy now displays live intent & trait indicators (`⚔ ATK`, `⚠ CHG`, `✈ AIR`, `☣ ACID`) directly above its sprite.
- **Starter Support Weapon on Drop:** Helldivers now deploy with a starter **MG-43 Machine Gun (3/6 ammo; 4/8 with Hellpod/Ammo boosters)** so the `SUPPORT` RPG button is immediately active from Wave 1.

## v0.9.37 — Complete Carbot 2D Enemy Art Overhaul, New Archetypes & Illuminate Faction
- **Unified Carbot 2D Art Style (13 Sprites Replaced/Added):** Overhauled Charger (`bug_heavy.webp`), Scavenger, Hunter/Stalker, and Bile Titan in the bold dark-inked cel-shaded Carbot 2D style, eliminating googly-eye mismatches and boss recycling.
- **New Terminid & Automaton Units:** Added **Bile Spewer** (`bug_spewer`), flying **Shrieker** (`bug_shrieker`), **Stalker** (`bug_stalker`), **Rocket Devastator** (`bot_devastator`), dedicated **Hulk Scorcher** boss (`bot_scorcher`), flying **Automaton Gunship** (`bot_gunship`), and unique Stage 8 Final Boss **Cyber-Titan Overlord** (`boss_overlord`).
- **3rd Faction — ILLUMINATE (Stage 7 & Stage 8):** Added **Voteless** (`ill_voteless`), flying **Elevated Overseer** (`ill_overseer`), and **Harvester Tripod Boss** (`ill_harvester`) with heavy Energy Aegis Shields (34–42% Max HP) that reward Rapid/Multi-Hit & Support Weapons.
- **Airborne RPG Mechanic:** Flying enemies (`bug_shrieker`, `bot_gunship`, `ill_overseer`) hover dynamically on the battlefield and evade 25% of unlocked single-target shots (bypassed by Target Lock, Rapid/Multi-Hit, Arc, AoE, or Stratagems).

## v0.9.36 — Tactical Turn-Based RPG, Rebalanced Difficulty & Helldivers 2 Mission Boosters
- **Shorter Mission Days:** Cut stage lengths roughly in half (`stage_1` 15d → `stage_8` 30d) with rescaled `combatDays`, `eliteDays`, and route forks.
- **Turn-Based RPG Combat + AUTO Toggle:** Combat pauses on every Player Turn with explicit RPG controls (`PRIMARY`, `SUPPORT [ammo]`, `STIM [free action]`, `RESUPPLY [3T CD]`) while enemies/allies auto-resolve between player turns; toggle `RPG` / `AUTO` anytime in the top HUD.
- **Nerfed Overpowered Buffs & Tougher Enemies:** Baseline enemy HP +25% / ATK +20%; rebalanced `sk_vamp`, `syn_immortal`, `sk_counter`, `sk_orbital_rain`, `sk_speed`, `sk_double`, `sk_exec`, `sk_thorns`, `sk_atk`, `sk_strat`.
- **Limited-Use Heavy Stratagems:** Added per-mission `maxUses` (`2–4` uses) with live `X/Y` counters and depleted lockouts.
- **Support Weapon Ammo & Battle Stims (`2/4` start):** Support weapons carry finite rounds (`4–6`), refillable via Supply/Camp events, Support Pod recall, or in-battle `RESUPPLY` (+3 Ammo, +1 Stim, 3T CD). Stims start at `2/4` (`3/4` with Hellpod Space Opt), heal 35% Max HP + purge Acid as a free action.
- **Helldivers 2 Pre-Drop Hellpod Boosters:** Added 6 selectable squad passives (`MISSION_PASSIVES`) on the Hub pre-drop screen (`Hellpod Space Opt`, `Vitality Enhancement`, `Experimental Infusion`, `UAV Recon Booster`, `Stamina Enhancement`, `Loaded Magazines`).

# Helldiver Go! — Handoff (v0.9.35)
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

- **v0.9.42 (2026-12-15):** Full mobile layout & HUD audit across all screens:
  - Fixed War Map Hub Planetary Hazard pill clipping (now wraps cleanly) and Hellpod Booster raw icon keys (now renders real SVG icons via `HD_ICONS.get` with full readable passive descriptions).
  - Fixed Battle Combat top-right HUD overflow (`LOCK` + `RPG` + `1×` + `AUTO|1-TAP` + Enemy Intent now fit cleanly inside 390px viewports with zero clipping).
  - Lifted battlefield ground plane (`HERO_Y = 248`, `SENTRY_Y = 246`) and clamped floating callout X so Hero/Enemy HP bars and `HELLPOD DEPLOYED!` never clip off canvas edges.
  - Upgraded RPG Action Bar to 2-line 44px+ buttons (zero truncation on Support Weapon ammo/AP/ACC), restored visible Rage bar track, centered `AUTO` march button, fixed Talents `2px` overflow + replaced `2選1` with English `PICK 1`, and synced `HD_APP_VERSION` / `sw.js` to `v0.9.42`.

- **v0.9.43 (2026-12-15):** Main Menu Redesign — unified single title bar (moved CP + `?` Field Guide into header, removed duplicate logo row), airy hero showcase with smooth scale response, and tap-to-expand Mission Details (`CADET 1× • Details`), Loadout & Stats (`Loadout ▾`), and Hellpod Booster drawers.
