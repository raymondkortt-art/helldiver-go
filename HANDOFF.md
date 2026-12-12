# Helldiver Go! (`Helldiver_Dice`) — Handoff (`v0.9.18`)

## v0.9.18 — Full Art Audit & Nano Banana HD Carbot 2D Sprite Overhaul
- **Allies Upgraded from Procedural Shapes to HD Carbot 2D Sprites**:
  - `assets/ally_seaf.webp`: SEAF Infantry Soldier (blue helmet, cyan visor, yellow trim, assault rifle).
  - `assets/ally_rover.webp`: Guard Dog Rover (hovering gunmetal/yellow drone, cyan laser optic & twin thrusters).
  - `assets/ally_sentry.webp`: Gatling Sentry (yellow-black hazard tripod turret with 6-barrel rotary minigun).
- **Enemies & Props Upgraded (Zero Shared/Missing Sprites)**:
  - `assets/bug_heavy.webp`: Terminid Charger / Bile Guard (dedicated sprite, no longer reusing `bug_titan`).
  - `assets/bot_heavy.webp`: Automaton Heavy Hulk (dedicated buzzsaw + flamer mech, no longer reusing `bot_mech`).
  - `assets/boss_strider.webp`: Automaton Factory Strider Boss (dedicated quadruped walker boss, no longer reusing `bot_mech`).
  - `assets/prop_pod.webp`: Super Earth Supply Drop Pod / Hellpod for Adventure Encounters.
- **Offline-First PWA**: `sw.js` bumped to `helldiver-go-v0.9.18` precaching all 35 files; `js/assets.js` embeds all 22 WebP assets.

## Current Version
- **Version**: `v0.9.16` (Tactical Enemy Abilities & Counterplay System + Interactive `🛡️ DIVE / BRACE` Defense & Counter-Shot)
- **Live URL**: `https://raymondkortt-art.github.io/helldiver-go/`

## What Changed in `v0.9.16`
1. **Replaced Pure Stat-Sponge Scaling**: Dialed back Stage 2–8 raw `stageHpMult`/`stageAtkMult` (`1.25×/1.18×` up to `1.95×/1.66×`) so tactical enemy abilities and counterplay—not bloated HP—drive mid/late-game difficulty.
2. **6 Tactical Enemy Abilities & Counterplay Mechanics (`assignEnemyTraits` + unified `damageEnemy`)**:
   - **Heavy Armor Plating (`armor`)**: 32–40% damage reduction; bypassed by Armor-Piercing weapons (`Railgun`, `Scorcher`) or permanently shattered (`ARMOR BROKEN!`) by Explosive/Beam Stratagems (`500kg`, `Orbital Laser`, `Railcannon`).
   - **Energy Aegis Shield (`shield`)**: Cyan barrier above HP; takes `2×` shred damage from Rapid/Multi-hit attacks (`SMG`, `Turret`, `Bulletstorm`) and triggers `SHIELD SHATTER` + `STUN` when broken.
   - **Optical Cloak (`cloak`)**: 50% evasion vs. standard single-target shots; immediately revealed by AoE, Explosives, Lightning, or Guard Dog Rover laser.
   - **Acid Corrosion (`acid`)**: Stacks `run.acidStacks` (`-3 DEF` per stack); purged cleanly by `DIVE / BRACE`, `Stim`, or Shield refills.
   - **Auto-Repair (`regen`)**: Recovers `5%` Max HP per enemy turn; completely halted while enemy is Burning (`BURN`).
   - **Telegraphed Super Charge (`charge`) & Boss Enrage (`<40% HP`)**: Bosses/Elites telegraph `⚠ CHARGING!` with pulsing crimson aura; players can interrupt + Stun with Stratagem/Heavy Burst or mitigate with `DIVE / BRACE`.
3. **Interactive `🛡️ DIVE / BRACE` Combat Action (`triggerDiveBrace`)**: 3-turn cooldown button beside Rage bar (pulses red-gold `⚠ DIVE!` when Boss is charging); grants `50%` DR on next hit, `+25 + 8% MaxHP` Shield, purges all Acid stacks, and fires an automatic `105% ATK` Counter-Shot.
4. **Canvas Tactical Visuals & Bugfix (`js/sprites.js`)**: Added Energy Shield Dome + cyan bar, Optical Cloak ghost transparency (`0.40`), Crimson Charging Aura, overhead tactical status badges, and fixed the `dogLaser` VFX loop early-return bug.
5. **Offline-First Cache Bumped (`helldiver-go-v0.9.16`)**.
### v0.9.17 — Super Destroyer Orbital Talent Matrix (Skill Tree 100x Redesign)
- **Expanded 22-Node 5-Tier Matrix (`js/data.js`)**: Preserved all 16 legacy node IDs and added 6 high-impact nodes:
  - **2 Cross-Wing Hybrid Bridges**: `x_cyber` (*Tactical Uplink*: +8% Crit & Stratagems can CRIT 1.5x) and `x_aegis` (*Exo-Thrusters*: +18 SPD & +18 Shield on Stratagem fire).
  - **3 Tier-3.5 Tactical Counterplay Nodes**: `b_pierce` (*Armor Shredder*: +10% ATK & +22% DMG vs Heavy Armor/Shields), `o_rover` (*Drone Overlink*: Rover & Sentry +25% ATK / +15 SPD), `l_squad` (*SEAF Command*: SEAF +30% HP/ATK & DIVE/BRACE Shield +25%).
  - **1 Tier-5 Supreme Apex**: `apex_superearth` (*SUPER DESTROYER*: +15% ALL STATS ATK/HP/DEF/SPD + Day-0 FREE Level-Up Skill Draft on every run; unlocked by any 1 Keystone).
- **Wing Mastery Auto-Perks (`BRANCH_MASTERIES`)**: Investing 5 pts / 10 pts into Assault, Orbital, or Vanguard automatically unlocks escalating passive bonuses (Crit, Wave-Start Rage, Wave-Start Shield, +DMG/+HP).
- **Live Upgrade Preview & Wing Focus UI (`js/ui.js`, `js/engine.js`, `index.html`, `css/style.css`)**: Added 4-tab Wing Focus bar (`ALL` / `ASSAULT` / `ORBITAL` / `VANGUARD`), live Branch Mastery milestone strip, animated flowing plasma SVG conduits, visual rank pips, node labels, and `previewSkillUpgrade(id)` showing exact `+CP` and stat deltas before spending REQ.
