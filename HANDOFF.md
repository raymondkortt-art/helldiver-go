# Helldiver Go! (`Helldiver_Dice`) — Handoff (`v0.9.16`)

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
