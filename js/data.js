// Helldiver Go! v0.9.5 — Capybara Go! × Carbot 2D Data (Stages, Helldiver Skins, Equipment, Stratagems & EXP Skills)

window.HD_DATA = {
  // Explicit Battlefield Unit Art Priority (Z-Layering: Lower = Back, Higher = Front)
  UNIT_ART_PRIORITY: {
    seaf: 10,
    rover: 20,
    helldiver: 30,
    helldiver_weapon: 35,
    sentry: 40,
    prop: 45,
    enemy_normal: 50,
    enemy_heavy: 55,
    enemy_boss: 60
  },

  // 1 Stage = 1 Level Progression

  PLANET_EFFECTS: {
    ion_storm: {
      id: 'ion_storm',
      icon: '⚡',
      name: 'ION STORM',
      color: '#38bdf8',
      shortTag: 'Strat Charge -15% · Crit & Arc +20% DMG',
      hazard: 'Stratagem charge rate reduced by 15% due to atmospheric interference.',
      buff: 'Static-charged air boosts Critical Hits & Arc/Tesla damage by +20%.',
      counter: 'Build Crit or Arc/Tesla synergies to turn the storm into free burst DPS.'
    },
    jungle_mist: {
      id: 'jungle_mist',
      icon: '🌫️',
      name: 'JUNGLE MIST',
      color: '#818cf8',
      shortTag: '12% Fog Miss (0% Locked) · Player +12% Dodge',
      hazard: 'Dense twilight fog gives unlocked primary shots a 12% miss chance.',
      buff: 'Helldiver gains +12% Dodge against enemy attacks; Stratagems & Arc never miss.',
      counter: 'Tap any enemy or press LOCK to engage Target Lock and bypass fog miss completely.'
    },
    fire_tornado: {
      id: 'fire_tornado',
      icon: '🔥',
      name: 'FIRE TORNADOES',
      color: '#f97316',
      shortTag: 'Flame Sweep /3T · All Burn & Fire +30%',
      hazard: 'Every 3rd turn a Fire Tornado scorches both sides for 6% Max HP.',
      buff: 'All Burn, Flamethrower & Napalm damage is amplified by +30% and ignites enemies.',
      counter: 'Use Shields or tap DIVE / BRACE on Tornado turns to cut scorch damage by 70%.'
    },
    extreme_cold: {
      id: 'extreme_cold',
      icon: '❄️',
      name: 'EXTREME COLD',
      color: '#67e8f9',
      shortTag: 'All Units -15 SPD · Strat & Support +22%',
      hazard: 'Sub-zero blizzards slow both Helldiver and enemies by -15 SPD.',
      buff: 'Optimal weapon cooling grants +22% Stratagem & Support Weapon DMG and +15% Charge.',
      counter: 'Bring heavy Support Weapons & Stratagems—enemies move slower while your ordnance hits harder.'
    },
    meteor_storm: {
      id: 'meteor_storm',
      icon: '☄️',
      name: 'METEOR STORM',
      color: '#c084fc',
      shortTag: 'Meteor Stun /3T · +15% Crit Rate',
      hazard: 'Every 3rd turn tremors jolt unshielded Helldivers for glancing impact damage.',
      buff: 'Meteors slam a random enemy for 10% Max HP + STUN every 3rd turn, plus +15% Crit Rate.',
      counter: 'Keep any Shield active to negate tremor chip damage while capitalizing on +15% Crit.'
    },
    acid_rain: {
      id: 'acid_rain',
      icon: '🧪',
      name: 'ACID RAIN',
      color: '#a3e635',
      shortTag: 'Armor/DEF -25% Both · +10% ATK Both',
      hazard: 'Corrosive rain melts 25% of Helldiver DEF and boosts enemy ATK by +10%.',
      buff: 'Enemy Heavy Armor reduction is cut in half and Helldiver gains +10% ATK.',
      counter: 'High-stakes glass-cannon fights—lean on Shields, DIVE/BRACE, and fast burst eliminations.'
    },
    toxic_spores: {
      id: 'toxic_spores',
      icon: '🍄',
      name: 'TOXIC SPORES',
      color: '#34d399',
      shortTag: 'Healing -25% Both · +25 Wave Shield · +15% AoE',
      hazard: 'Choking spore clouds reduce all HP healing & enemy Auto-Repair by 25%.',
      buff: 'Pressurized filters grant +25 Shield every wave and boost AoE/Skill/Burn DMG by +15%.',
      counter: 'Rely on Shields over raw HP healing and bring AoE/Burn to shred spore swarms.'
    },
    democratic_fervor: {
      id: 'democratic_fervor',
      icon: '🌟',
      name: 'ORBITAL DEFENSE',
      color: '#ffe81f',
      shortTag: 'Strat +20% & +25% Chg · SEAF +25% · Foes +12%',
      hazard: 'Invading forces enter Total War with +12% ATK and +15% SPD.',
      buff: 'Super Earth orbital grid grants +25% Stratagem Charge, +20% Strat DMG, and +25% SEAF ATK.',
      counter: 'Unleash rapid Stratagem Chains and SEAF allies to overwhelm the invasion fleet.'
    }
  },

  STAGES: [
    {
      id: 'stage_1',
      planetEffect: 'ion_storm',
      level: 1,
      stageHpMult: 1.0,
      stageAtkMult: 1.0,
      name: 'Crimsica Outskirts',
      faction: 'TERMINIDS',
      factionColor: '#fb923c',
      bgKey: 'bg_crimsica',
      days: 15,
      combatDays: { 3: 0, 6: 1, 9: 2, 12: 3, 15: 4 },
      eliteDays: [8, 13],
      reqReward: 120,
      sampleReward: 5,
      unlockReq: null,
      waves: [
        { name: 'Scavenger Pack', rewardReq: 18, rewardSmp: 1, units: [
          { name: 'Scavenger', sprite: 'bug_scavenger', spd: 85, hp: 92, atk: 11, exp: 20 },
          { name: 'Scavenger', sprite: 'bug_scavenger', spd: 85, hp: 92, atk: 11, exp: 20 }
        ]},
        { name: 'Hunter Ambush', rewardReq: 24, rewardSmp: 1, units: [
          { name: 'Hunter', sprite: 'bug_hunter', spd: 125, hp: 131, atk: 16, exp: 28 },
          { name: 'Scavenger', sprite: 'bug_scavenger', spd: 85, hp: 99, atk: 12, exp: 20 }
        ]},
        { name: 'Brood Swarm', rewardReq: 30, rewardSmp: 1, units: [
          { name: 'Hunter', sprite: 'bug_hunter', spd: 125, hp: 144, atk: 17, exp: 30 },
          { name: 'Hunter', sprite: 'bug_hunter', spd: 125, hp: 144, atk: 17, exp: 30 }
        ]},
        { name: 'Heavy Charger Wave', rewardReq: 36, rewardSmp: 2, units: [
          { name: 'Charger', sprite: 'bug_heavy', spd: 60, hp: 270, atk: 23, exp: 50 },
          { name: 'Bile Spewer', sprite: 'bug_spewer', spd: 55, hp: 195, atk: 20, exp: 38 }
        ]},
        { name: 'Bile Titan Alpha', rewardReq: 60, rewardSmp: 3, isBoss: true, units: [
          { name: 'Bile Titan', sprite: 'boss_titan', spd: 40, hp: 496, atk: 31, exp: 90, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_2',
      planetEffect: 'jungle_mist',
      level: 2,
      stageHpMult: 1.25,
      stageAtkMult: 1.15,
      name: 'Malevelon Creek',
      faction: 'AUTOMATONS',
      factionColor: '#f87171',
      bgKey: 'bg_malevelon',
      days: 18,
      combatDays: { 3: 0, 7: 1, 11: 2, 14: 3, 18: 4 },
      eliteDays: [9, 16],
      reqReward: 185,
      sampleReward: 8,
      unlockReq: 'stage_1',
      waves: [
        { name: 'Raider Patrol', rewardReq: 26, rewardSmp: 1, units: [
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 138, atk: 16, exp: 26 },
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 138, atk: 16, exp: 26 }
        ]},
        { name: 'Laser Firing Line', rewardReq: 34, rewardSmp: 2, units: [
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 150, atk: 17, exp: 28 },
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 150, atk: 17, exp: 28 },
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 150, atk: 17, exp: 28 }
        ]},
        { name: 'Devastator Recon', rewardReq: 42, rewardSmp: 2, units: [
          { name: 'Rocket Devastator', sprite: 'bot_devastator', spd: 58, hp: 290, atk: 24, exp: 52 },
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 154, atk: 19, exp: 28 }
        ]},
        { name: 'Armored Assault', rewardReq: 52, rewardSmp: 2, units: [
          { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 30, hp: 376, atk: 26, exp: 60 },
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 168, atk: 19, exp: 30 }
        ]},
        { name: 'Hulk Scorcher', rewardReq: 85, rewardSmp: 4, isBoss: true, units: [
          { name: 'Hulk Scorcher', sprite: 'bot_scorcher', spd: 42, hp: 720, atk: 38, exp: 125, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_3',
      planetEffect: 'fire_tornado',
      level: 3,
      stageHpMult: 1.35,
      stageAtkMult: 1.22,
      name: 'Hellmire Caldera',
      faction: 'TERMINIDS',
      factionColor: '#fb923c',
      bgKey: 'bg_hellmire',
      days: 20,
      combatDays: { 4: 0, 8: 1, 12: 2, 16: 3, 20: 4 },
      eliteDays: [10, 18],
      reqReward: 260,
      sampleReward: 12,
      unlockReq: 'stage_2',
      waves: [
        { name: 'Ash Stalkers', rewardReq: 36, rewardSmp: 2, units: [
          { name: 'Stalker', sprite: 'bug_stalker', spd: 132, hp: 220, atk: 24, exp: 40 },
          { name: 'Shrieker', sprite: 'bug_shrieker', spd: 140, hp: 185, atk: 21, exp: 36 }
        ]},
        { name: 'Magma Swarm', rewardReq: 46, rewardSmp: 2, units: [
          { name: 'Charger', sprite: 'bug_heavy', spd: 62, hp: 390, atk: 27, exp: 60 },
          { name: 'Bile Spewer', sprite: 'bug_spewer', spd: 58, hp: 295, atk: 25, exp: 46 }
        ]},
        { name: 'Volcanic Brood', rewardReq: 56, rewardSmp: 3, units: [
          { name: 'Bile Spewer', sprite: 'bug_spewer', spd: 58, hp: 395, atk: 29, exp: 62 },
          { name: 'Charger', sprite: 'bug_heavy', spd: 62, hp: 425, atk: 28, exp: 62 }
        ]},
        { name: 'Titan Vanguard', rewardReq: 68, rewardSmp: 3, units: [
          { name: 'Young Titan', sprite: 'boss_titan', spd: 40, hp: 544, atk: 34, exp: 84 },
          { name: 'Hunter', sprite: 'bug_hunter', spd: 125, hp: 232, atk: 25, exp: 40 }
        ]},
        { name: 'Apex Bile Titan', rewardReq: 115, rewardSmp: 6, isBoss: true, units: [
          { name: 'Apex Titan', sprite: 'boss_titan', spd: 40, hp: 992, atk: 46, exp: 160, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_4',
      planetEffect: 'extreme_cold',
      level: 4,
      stageHpMult: 1.40,
      stageAtkMult: 1.25,
      name: 'Cyberstan Citadel',
      faction: 'AUTOMATONS',
      factionColor: '#ef4444',
      bgKey: 'bg_cyberstan',
      days: 22,
      combatDays: { 4: 0, 9: 1, 13: 2, 18: 3, 22: 4 },
      eliteDays: [11, 15, 20],
      reqReward: 360,
      sampleReward: 16,
      unlockReq: 'stage_3',
      waves: [
        { name: 'Citadel Guard', rewardReq: 48, rewardSmp: 3, units: [
          { name: 'Gunship', sprite: 'bot_gunship', spd: 115, hp: 310, atk: 28, exp: 54 },
          { name: 'Rocket Devastator', sprite: 'bot_devastator', spd: 62, hp: 420, atk: 30, exp: 66 }
        ]},
        { name: 'Iron Phalanx', rewardReq: 58, rewardSmp: 3, units: [
          { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 30, hp: 496, atk: 33, exp: 76 },
          { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 30, hp: 496, atk: 33, exp: 76 }
        ]},
        { name: 'Orbital Defense', rewardReq: 70, rewardSmp: 4, units: [
          { name: 'Trooper', sprite: 'bot_trooper', spd: 90, hp: 272, atk: 28, exp: 48 },
          { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 30, hp: 544, atk: 36, exp: 82 }
        ]},
        { name: 'Siege Hulks', rewardReq: 85, rewardSmp: 4, units: [
          { name: 'Hulk Scorcher', sprite: 'bot_scorcher', spd: 46, hp: 680, atk: 40, exp: 105 },
          { name: 'Gunship', sprite: 'bot_gunship', spd: 118, hp: 390, atk: 32, exp: 72 }
        ]},
        { name: 'Hulk Obliterator', rewardReq: 150, rewardSmp: 8, isBoss: true, units: [
          { name: 'Obliterator', sprite: 'boss_strider', spd: 30, hp: 1312, atk: 56, exp: 220, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_5',
      planetEffect: 'meteor_storm',
      level: 5,
      stageHpMult: 1.35,
      stageAtkMult: 1.20,
      name: 'Meridia Supercolony',
      faction: 'TERMINIDS',
      factionColor: '#fb923c',
      bgKey: 'bg_meridia',
      days: 24,
      combatDays: { 4: 0, 9: 1, 14: 2, 19: 3, 24: 4 },
      eliteDays: [11, 17, 22],
      reqReward: 480,
      sampleReward: 22,
      unlockReq: 'stage_4',
      waves: [
        { name: 'Spore Stalkers', rewardReq: 62, rewardSmp: 4, units: [
          { name: 'Stalker', sprite: 'bug_stalker', spd: 136, hp: 340, atk: 28, exp: 62 },
          { name: 'Shrieker', sprite: 'bug_shrieker', spd: 145, hp: 295, atk: 26, exp: 56 },
          { name: 'Shrieker', sprite: 'bug_shrieker', spd: 145, hp: 295, atk: 26, exp: 56 }
        ]},
        { name: 'Bile Phalanx', rewardReq: 74, rewardSmp: 4, units: [
          { name: 'Charger', sprite: 'bug_heavy', spd: 65, hp: 700, atk: 41, exp: 86 },
          { name: 'Bile Spewer', sprite: 'bug_spewer', spd: 60, hp: 640, atk: 42, exp: 86 }
        ]},
        { name: 'Supercolony Surge', rewardReq: 88, rewardSmp: 5, units: [
          { name: 'Young Titan', sprite: 'boss_titan', spd: 45, hp: 920, atk: 46, exp: 115 },
          { name: 'Hunter', sprite: 'bug_hunter', spd: 135, hp: 420, atk: 36, exp: 64 }
        ]},
        { name: 'Twin Titans', rewardReq: 105, rewardSmp: 5, units: [
          { name: 'Bile Titan', sprite: 'boss_titan', spd: 45, hp: 1050, atk: 50, exp: 130 },
          { name: 'Bile Guard', sprite: 'bug_heavy', spd: 60, hp: 740, atk: 42, exp: 92 }
        ]},
        { name: 'Hive Lord Matriarch', rewardReq: 195, rewardSmp: 10, isBoss: true, units: [
          { name: 'Hive Matriarch', sprite: 'boss_titan', spd: 55, hp: 2150, atk: 72, exp: 310, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_6',
      planetEffect: 'acid_rain',
      level: 6,
      stageHpMult: 1.30,
      stageAtkMult: 1.18,
      name: 'Vernen Wells Foundry',
      faction: 'AUTOMATONS',
      factionColor: '#f87171',
      bgKey: 'bg_vernen',
      days: 26,
      combatDays: { 5: 0, 10: 1, 15: 2, 21: 3, 26: 4 },
      eliteDays: [12, 18, 24],
      reqReward: 620,
      sampleReward: 28,
      unlockReq: 'stage_5',
      waves: [
        { name: 'Foundry Sentinels', rewardReq: 76, rewardSmp: 5, units: [
          { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 35, hp: 820, atk: 46, exp: 98 },
          { name: 'Trooper', sprite: 'bot_trooper', spd: 95, hp: 440, atk: 38, exp: 68 }
        ]},
        { name: 'Steel Firing Squad', rewardReq: 92, rewardSmp: 5, units: [
          { name: 'Rocket Devastator', sprite: 'bot_devastator', spd: 65, hp: 780, atk: 45, exp: 95 },
          { name: 'Gunship', sprite: 'bot_gunship', spd: 125, hp: 690, atk: 46, exp: 100 }
        ]},
        { name: 'Furnace Bruisers', rewardReq: 110, rewardSmp: 6, units: [
          { name: 'Hulk Scorcher', sprite: 'bot_scorcher', spd: 50, hp: 1180, atk: 55, exp: 145 },
          { name: 'Rocket Devastator', sprite: 'bot_devastator', spd: 68, hp: 760, atk: 46, exp: 92 }
        ]},
        { name: 'Strider Escort', rewardReq: 130, rewardSmp: 6, units: [
          { name: 'Siege Hulk', sprite: 'boss_strider', spd: 35, hp: 1340, atk: 58, exp: 155 },
          { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 35, hp: 940, atk: 50, exp: 112 }
        ]},
        { name: 'Factory Strider Prime', rewardReq: 245, rewardSmp: 12, isBoss: true, units: [
          { name: 'Strider Prime', sprite: 'boss_strider', spd: 40, hp: 2950, atk: 86, exp: 400, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_7',
      planetEffect: 'toxic_spores',
      level: 7,
      stageHpMult: 1.25,
      stageAtkMult: 1.15,
      name: 'Calypso Warp Breach',
      faction: 'ILLUMINATE',
      factionColor: '#38bdf8',
      bgKey: 'bg_calypso',
      days: 28,
      combatDays: { 5: 0, 11: 1, 17: 2, 22: 3, 28: 4 },
      eliteDays: [14, 20, 25],
      reqReward: 780,
      sampleReward: 34,
      unlockReq: 'stage_6',
      waves: [
        { name: 'Voteless Horde', rewardReq: 95, rewardSmp: 6, units: [
          { name: 'Voteless', sprite: 'ill_voteless', spd: 120, hp: 640, atk: 46, exp: 90 },
          { name: 'Voteless', sprite: 'ill_voteless', spd: 120, hp: 640, atk: 46, exp: 90 },
          { name: 'Elevated Overseer', sprite: 'ill_overseer', spd: 110, hp: 920, atk: 54, exp: 125 }
        ]},
        { name: 'Warp Vanguard', rewardReq: 115, rewardSmp: 6, units: [
          { name: 'Elevated Overseer', sprite: 'ill_overseer', spd: 115, hp: 1180, atk: 58, exp: 140 },
          { name: 'Elevated Overseer', sprite: 'ill_overseer', spd: 115, hp: 1180, atk: 58, exp: 140 }
        ]},
        { name: 'Harvester Scout', rewardReq: 135, rewardSmp: 7, units: [
          { name: 'Voteless', sprite: 'ill_voteless', spd: 125, hp: 720, atk: 50, exp: 98 },
          { name: 'Harvester', sprite: 'ill_harvester', spd: 58, hp: 1760, atk: 68, exp: 195 }
        ]},
        { name: 'Dual Overseer Escort', rewardReq: 165, rewardSmp: 8, units: [
          { name: 'Harvester', sprite: 'ill_harvester', spd: 60, hp: 1950, atk: 70, exp: 215 },
          { name: 'Elevated Overseer', sprite: 'ill_overseer', spd: 120, hp: 1350, atk: 62, exp: 165 }
        ]},
        { name: 'Archon Harvester', rewardReq: 310, rewardSmp: 15, isBoss: true, units: [
          { name: 'Archon Harvester', sprite: 'ill_harvester', spd: 66, hp: 4100, atk: 102, exp: 520, isBoss: true }
        ]}
      ]
    },
    {
      id: 'stage_8',
      planetEffect: 'democratic_fervor',
      level: 8,
      stageHpMult: 1.20,
      stageAtkMult: 1.12,
      name: 'Super Earth Final Stand',
      faction: 'INVASION',
      factionColor: '#ffe81f',
      bgKey: 'bg_superearth',
      days: 30,
      combatDays: { 5: 0, 11: 1, 17: 2, 24: 3, 30: 4 },
      eliteDays: [8, 14, 21, 27],
      reqReward: 1050,
      sampleReward: 48,
      unlockReq: 'stage_7',
      waves: [
        { name: 'Orbital Vanguard', rewardReq: 120, rewardSmp: 7, units: [
          { name: 'Stalker', sprite: 'bug_stalker', spd: 150, hp: 920, atk: 60, exp: 125 },
          { name: 'Elevated Overseer', sprite: 'ill_overseer', spd: 120, hp: 1450, atk: 64, exp: 165 }
        ]},
        { name: 'Combined Onslaught', rewardReq: 145, rewardSmp: 8, units: [
          { name: 'Bile Titan', sprite: 'boss_titan', spd: 55, hp: 2250, atk: 76, exp: 230 },
          { name: 'Siege Hulk', sprite: 'boss_strider', spd: 40, hp: 2100, atk: 74, exp: 220 }
        ]},
        { name: 'Citadel Breachers', rewardReq: 175, rewardSmp: 9, units: [
          { name: 'Harvester', sprite: 'ill_harvester', spd: 62, hp: 2450, atk: 80, exp: 255 },
          { name: 'Gunship', sprite: 'bot_gunship', spd: 135, hp: 1150, atk: 64, exp: 145 }
        ]},
        { name: 'Twin Warlords', rewardReq: 210, rewardSmp: 10, units: [
          { name: 'Apex Titan', sprite: 'boss_titan', spd: 55, hp: 2700, atk: 84, exp: 280 },
          { name: 'Strider Prime', sprite: 'boss_strider', spd: 45, hp: 2700, atk: 84, exp: 280 }
        ]},
        { name: 'Cyber-Titan Overlord', rewardReq: 450, rewardSmp: 22, isBoss: true, units: [
          { name: 'Cyber-Titan Overlord', sprite: 'boss_overlord', spd: 68, hp: 5900, atk: 125, exp: 780, isBoss: true }
        ]}
      ]
    }
  ],

  // Daily Operation Rotating Mutators (Same Worldwide Seed Each Day!)
  DAILY_MUTATORS: [
    { id: 'mut_hyper',  name: 'HYPER-SPEED',  desc: '+50 Base SPD for Helldiver! Extra moves everywhere.', spdBonus: 50, atkMult: 1.0, hpMult: 1.0, rageMult: 1.0 },
    { id: 'mut_glass',  name: 'GLASS CANNON', desc: '+45% Weapon ATK, -20% Max HP! High-stakes burst.',   spdBonus: 0,  atkMult: 1.45, hpMult: 0.80, rageMult: 1.15 },
    { id: 'mut_rage',   name: 'SUPER RAGE',   desc: '+65% Rage & Stratagem Charge speed! Ult spam.',      spdBonus: 0,  atkMult: 1.0, hpMult: 1.0, rageMult: 1.65 },
    { id: 'mut_titan',  name: 'IRON BASTION', desc: '+40% Max HP & +50 Starting Shield! Tanky brawl.',    spdBonus: 0,  atkMult: 1.0, hpMult: 1.40, rageMult: 1.0, shieldBonus: 50 }
  ],

  // Career Milestones & Bounties (50-Hour Progression Goals!)
  MISSIONS: [
    { id: 'm_s1',     title: 'First Drop',          desc: 'Clear Stage 1 (Crimsica Outskirts)',   reqReward: 120, smpReward: 5,  check: s => (s.clearedStages || []).includes('stage_1') },
    { id: 'm_syn',    title: 'Synergy Architect',   desc: 'Awaken any Build Synergy in a run',    reqReward: 150, smpReward: 6,  check: s => (s.synergiesAwakened || 0) >= 1 },
    { id: 'm_gear3',  title: 'Master Armorer',      desc: 'Upgrade any Weapon/Armor/Cape to +3',  reqReward: 180, smpReward: 8,  check: s => Object.values(s.slotLevels || s.gearLevels || {}).some(v => v >= 3) },
    { id: 'm_end10',  title: 'Endless Defender',    desc: 'Reach Wave 10 in Endless Defense',     reqReward: 260, smpReward: 12, check: s => (s.bestEndlessWave || 0) >= 10 },
    { id: 'm_daily',  title: 'Daily Patriot',       desc: 'Complete any Daily Operation',         reqReward: 220, smpReward: 10, check: s => !!s.dailyClearedDate },
    { id: 'm_hdive',  title: 'True Helldiver',      desc: 'Win any Stage on HELLDIVE difficulty', reqReward: 320, smpReward: 15, check: s => (s.helldiveWins || 0) >= 1 },
    { id: 'm_cp2500', title: 'Walking Superweapon', desc: 'Reach 2,500+ Combat Power (CP)',       reqReward: 350, smpReward: 16, check: (s, cp) => cp >= 2500 },
    { id: 'm_s8',     title: 'Savior of Super Earth',desc: 'Clear Stage 8 (Final Stand)',         reqReward: 800, smpReward: 40, check: s => (s.clearedStages || []).includes('stage_8') }
  ],

  // 4 Playable Helldiver Skins with Unique Sprite, Passive Ability & Ultimate Skill
  SKINS: [
    {
      id: 'b01',
      name: 'B-01 Tactical',
      short: 'B-01',
      spriteKey: 'helldiver',
      color: '#ffe81f',
      icon: 'skull',
      costReq: 0,
      passiveName: 'Democracy Protects',
      passiveDesc: '+12% Crit Chance & +15% EXP Gain',
      skillName: 'LIBERATOR BARRAGE',
      skillDesc: 'Fires 3 rapid piercing shots (3× 110% ATK)',
      bonusAtk: 0,
      bonusHp: 0,
      bonusCrit: 0.12,
      expMult: 1.15,
      regenPerTurn: 0,
      rageMult: 1.0,
      burnBonus: 1.0
    },
    {
      id: 'medic',
      name: 'TR-117 Alpha Medic',
      short: 'MEDIC',
      spriteKey: 'skin_medic',
      color: '#34d399',
      icon: 'stim',
      tierLabel: 'BASIC',
      costReq: 650, costSmp: 15, costRare: 0, costSuper: 0,
      passiveName: 'Combat Triage',
      passiveDesc: '+35 Max HP & Heals 7 HP every combat turn',
      skillName: 'STIM OVERDOSE',
      skillDesc: 'Restores 28% Max HP & grants +28 Shield',
      bonusAtk: 0,
      bonusHp: 35,
      bonusCrit: 0.05,
      expMult: 1.0,
      regenPerTurn: 7,
      rageMult: 1.05,
      burnBonus: 1.0
    },
    {
      id: 'pyro',
      name: 'I-09 Heatseeker',
      short: 'PYRO',
      spriteKey: 'skin_pyro',
      color: '#ff8a1e',
      icon: 'fire',
      tierLabel: 'TACTICAL',
      costReq: 1500, costSmp: 0, costRare: 10, costSuper: 0,
      passiveName: 'Scorched Earth',
      passiveDesc: '+8 Base ATK & +50% Burn DoT Damage',
      skillName: 'NAPALM TORCH',
      skillDesc: 'Burns ALL enemies for 130% ATK + heavy Burn',
      bonusAtk: 8,
      bonusHp: 15,
      bonusCrit: 0.08,
      expMult: 1.0,
      regenPerTurn: 0,
      rageMult: 1.05,
      burnBonus: 1.5
    },
    {
      id: 'arc',
      name: 'EX-03 Prototype Arc',
      short: 'ARC',
      spriteKey: 'skin_arc',
      color: '#22d3ee',
      icon: 'charge',
      tierLabel: 'EXPERT',
      costReq: 2800, costSmp: 0, costRare: 18, costSuper: 6,
      passiveName: 'Arc Conduit',
      passiveDesc: '+30% Rage & Stratagem Charge speed',
      skillName: 'TESLA OVERLOAD',
      skillDesc: 'Zaps up to 3 enemies with 145% ATK Lightning',
      bonusAtk: 5,
      bonusHp: 10,
      bonusCrit: 0.14,
      expMult: 1.05,
      regenPerTurn: 0,
      rageMult: 1.30,
      burnBonus: 1.0
    }
  ],

  // Mobile-RPG 5-Tier Equipment Rarity System (v0.9.24 Gacha & Merge)
  RARITIES: [
    { id: 'common',    name: 'COMMON',    short: 'C',   rank: 0, mult: 1.00, color: '#94a3b8', bg: 'rgba(148,163,184,0.14)', salvageReq: 25,  salvageSmp: 1, salvageRare: 0, salvageSuper: 0, perkLabel: '' },
    { id: 'rare',      name: 'RARE',      short: 'R',   rank: 1, mult: 1.30, color: '#38bdf8', bg: 'rgba(56,189,248,0.16)',  salvageReq: 55,  salvageSmp: 2, salvageRare: 1, salvageSuper: 0, perkLabel: '' },
    { id: 'epic',      name: 'EPIC',      short: 'E',   rank: 2, mult: 1.72, color: '#c084fc', bg: 'rgba(192,132,252,0.18)', salvageReq: 110, salvageSmp: 3, salvageRare: 2, salvageSuper: 0, perkLabel: 'EPIC PERK' },
    { id: 'legendary', name: 'LEGENDARY', short: 'L',   rank: 3, mult: 2.25, color: '#ffe81f', bg: 'rgba(255,232,31,0.20)',  salvageReq: 220, salvageSmp: 0, salvageRare: 5, salvageSuper: 1, perkLabel: 'LEGEND PERK' },
    { id: 'mythic',    name: 'MYTHIC',    short: 'M',   rank: 4, mult: 3.00, color: '#f43f5e', bg: 'rgba(244,63,94,0.22)',   salvageReq: 400, salvageSmp: 0, salvageRare: 8, salvageSuper: 3, perkLabel: 'MYTHIC PERK' }
  ],

  // 2 Supply Crate Types (Earned from Stage Clear Replays, Rare Events, Elites & Endless!)
  CRATES: {
    std: {
      id: 'std',
      name: 'STANDARD SUPPLY CRATE',
      short: 'STD CRATE',
      badge: '📦',
      color: '#38bdf8',
      costReq: 850,
      pityEvery: 15,
      pityMinRarity: 'epic',
      rates: { common: 0.58, rare: 0.31, epic: 0.095, legendary: 0.015, mythic: 0.0 },
      rateText: '58% Common · 31% Rare · 9.5% Epic · 1.5% Legendary',
      desc: 'Dropped by every Stage Clear (repeatable!), Rare Events & Elite Ambushes.'
    },
    super: {
      id: 'super',
      name: 'SUPER EARTH ARMORY CRATE',
      short: 'SUPER CRATE',
      badge: '🎁',
      color: '#ffe81f',
      costReq: 2400,
      pityEvery: 20,
      pityMinRarity: 'legendary',
      rates: { common: 0.0, rare: 0.44, epic: 0.38, legendary: 0.145, mythic: 0.035 },
      rateText: '44% Rare · 38% Epic · 14.5% Legendary · 3.5% Mythic',
      desc: 'Dropped by HARD/HELLDIVE clears, Stage 6+, Daily Op, Endless W10+ & Rare Vaults!'
    }
  },

  // Equipment Slot 1: Primary Weapons (Drives Helldiver's on-canvas Weapon Art & VFX!)
  WEAPONS: [
    { id: 'liberator', name: 'AR-23 Liberator', ap: 1, apLabel: 'LIGHT', acc: 0.92, short: 'LIBERATOR', icon: 'rifle',    spriteKey: 'wp_liberator', vfxType: 'liberator', muzzleColor: '#ffe81f', color: '#ffe81f', atk: 24, crit: 0.06, costReq: 0,   bonusText: 'Balanced assault rifle', epicPerk: '+10% Crit DMG', legPerk: '+12% ATK & +18% Crit DMG', mythicPerk: '+22% ATK, +25% Crit DMG & +15 SPD' },
    { id: 'breaker',   name: 'SG-225 Breaker',  ap: 1, apLabel: 'LIGHT', acc: 0.84,  short: 'BREAKER',   icon: 'shotgun',  spriteKey: 'wp_breaker',   vfxType: 'breaker',   muzzleColor: '#ff8a1e', color: '#ff8a1e', atk: 30, crit: 0.08, costReq: 110, bonusText: 'Heavy close-range 3-pellet spread', epicPerk: '+12% Armor Shred', legPerk: '+15% ATK & +20% Armor Shred', mythicPerk: '+25% ATK & +35% Armor Shred' },
    { id: 'scorcher',  name: 'PLAS-1 Scorcher', ap: 2, apLabel: 'MED',   acc: 0.88, short: 'SCORCHER',  icon: 'plasma',   spriteKey: 'wp_scorcher',  vfxType: 'scorcher',  muzzleColor: '#22d3ee', color: '#22d3ee', atk: 34, crit: 0.11, costReq: 220, bonusText: 'Plasma bolts +30% Strat charge', epicPerk: '+15% Strat Power', legPerk: '+25% Strat Power & +15% Charge', mythicPerk: '+40% Strat Power & +25% Charge' },
    { id: 'railgun',   name: 'R-63CS Sniper',   ap: 3, apLabel: 'HEAVY', acc: 0.78,   short: 'DILIGENCE', icon: 'laserGun', spriteKey: 'wp_railgun',   vfxType: 'railgun',   muzzleColor: '#f43f5e', color: '#f43f5e', atk: 39, crit: 0.16, costReq: 360, bonusText: 'Precision marksman rifle + high crit', epicPerk: '+15% Crit DMG & Shred', legPerk: '+28% Crit DMG & +12% ATK', mythicPerk: '+45% Crit DMG, +20% ATK & Piercing' },
    { id: 'sickle',    name: 'LAS-16 Sickle',   ap: 1, apLabel: 'LIGHT', acc: 0.96, short: 'SICKLE',    icon: 'laser',    spriteKey: 'wp_scorcher',  vfxType: 'scorcher',  muzzleColor: '#ffe81f', color: '#38bdf8', atk: 31, crit: 0.14, spdBonus: 18, costReq: 280, bonusText: 'Rapid laser pulse (+18 SPD & high Crit)', epicPerk: '+15 SPD', legPerk: '+25 SPD & +12% Crit', mythicPerk: '+40 SPD, +15% Crit & +18% ATK' },
    { id: 'dominator', name: 'JAR-5 Dominator', ap: 2, apLabel: 'MED', acc: 0.85, short: 'DOMINATOR', icon: 'rifle',    spriteKey: 'wp_railgun',   vfxType: 'breaker',   muzzleColor: '#ff8a1e', color: '#f59e0b', atk: 42, crit: 0.10, costReq: 340, bonusText: 'Jet-propelled heavy shells (+25% Shred)', epicPerk: '+14% ATK', legPerk: '+22% ATK & +20% Shred', mythicPerk: '+34% ATK & +35% Armor Shred' }
  ],

  // Equipment Slot 2: Tactical Armor
  ARMORS: [
    { id: 'arm_b01',   name: 'B-01 Plate',      short: 'B-01',      icon: 'shield', color: '#ffe81f', hp: 115, def: 3, costReq: 0,   bonusText: 'Standard Super Earth plating', epicPerk: '+15 Shield/fight', legPerk: '+30 Shield & +8% HP', mythicPerk: '+55 Shield & +18% Max HP' },
    { id: 'arm_hero',  name: 'DP-40 Hero',      short: 'DP-40',     icon: 'shield', color: '#22d3ee', hp: 145, def: 5, costReq: 120, bonusText: '+18 starting Shield per fight', epicPerk: '+20 Shield/fight', legPerk: '+40 Shield & +10% DEF', mythicPerk: '+70 Shield & +20% All DR' },
    { id: 'arm_heavy', name: 'FS-23 Fortress',  short: 'FS-23',     icon: 'shield', color: '#34d399', hp: 190, def: 7, costReq: 240, bonusText: 'Heavy blast-resistant armor', epicPerk: '+12% Max HP', legPerk: '+22% Max HP & +5 DEF', mythicPerk: '+35% Max HP & +10 DEF' },
    { id: 'arm_exo',   name: 'SA-32 Exo-Suit',  short: 'SA-32',     icon: 'shield', color: '#ff8a1e', hp: 215, def: 8, costReq: 380, bonusText: '+10% ATK & heavy plating', epicPerk: '+8% ATK', legPerk: '+15% ATK & +25 Shield', mythicPerk: '+25% ATK & +50 Shield' },
    { id: 'arm_medic', name: 'CM-09 Bonesnap',  short: 'BONESNAP',  icon: 'stim',   color: '#34d399', hp: 170, def: 5, waveHeal: 18, costReq: 260, bonusText: 'Heals +18 HP after every wave', epicPerk: '+14 Wave Heal', legPerk: '+28 Wave Heal & +15% HP', mythicPerk: '+50 Wave Heal & +25% HP' },
    { id: 'arm_scout', name: 'SC-30 Trailblz',  short: 'TRAILBLZ',  icon: 'charge', color: '#38bdf8', hp: 135, def: 4, spdBonus: 20, costReq: 250, bonusText: 'Recon stealth weave (+20 SPD)', epicPerk: '+15 SPD', legPerk: '+28 SPD & +8% Crit', mythicPerk: '+45 SPD & +15% Crit' }
  ],

  // Equipment Slot 3: Capes / Relics
  CAPES: [
    { id: 'cape_foe',  name: 'Foesmasher',      short: 'FOESMASH', icon: 'skull',  color: '#ffe81f', crit: 0.04, expMult: 1.05, costReq: 0,   bonusText: '+4% Crit & +5% EXP', epicPerk: '+10% Loot', legPerk: '+20% Loot & +6% Crit', mythicPerk: '+35% Loot & +12% Crit' },
    { id: 'cape_creek',name: 'Fallen Hero',     short: 'CREEK',    icon: 'sword',  color: '#f87171', crit: 0.09, expMult: 1.12, costReq: 130, bonusText: '+9% Crit & +12% EXP', epicPerk: '+15% Crit DMG', legPerk: '+28% Crit DMG & +8% ATK', mythicPerk: '+45% Crit DMG & +16% ATK' },
    { id: 'cape_bast', name: 'Bastion Cape',    short: 'BASTION',  icon: 'shield', color: '#22d3ee', crit: 0.06, expMult: 1.16, costReq: 230, bonusText: '+22 Shield/fight & +16% EXP', epicPerk: '+22 Shield/fight', legPerk: '+45 Shield & +10% HP', mythicPerk: '+75 Shield & +20% HP' },
    { id: 'cape_tyr',  name: 'Tyrant Hunter',   short: 'TYRANT',   icon: 'orbital',color: '#ff8a1e', crit: 0.13, expMult: 1.22, costReq: 350, bonusText: '+13% Crit & +22% EXP', epicPerk: '+12% Strat Power', legPerk: '+24% Strat Power & +10% ATK', mythicPerk: '+40% Strat Power & +18% ATK' },
    { id: 'cape_bot',  name: 'Botslayer',       short: 'BOTSLAY',  icon: 'laser',  color: '#c084fc', crit: 0.08, expMult: 1.15, stratBonus: 0.15, costReq: 260, bonusText: '+15% Strat Power & +8% Crit', epicPerk: '+18% Strat Power', legPerk: '+32% Strat Power', mythicPerk: '+50% Strat Power & +20% Charge' },
    { id: 'cape_eagle',name: "Eagle's Fury",    short: 'EAGLE',    icon: 'fire',   color: '#ffe81f', crit: 0.07, expMult: 1.14, spdBonus: 14, rageBonus: 0.15, costReq: 270, bonusText: '+14 SPD & +15% Rage Gain', epicPerk: '+15% Rage Gain', legPerk: '+28% Rage & +15 SPD', mythicPerk: '+45% Rage & +30 SPD' }
  ],

  // Equipment Slot 4: Super Destroyer Boosters (4th Mobile-RPG Gear Slot!)

  // v0.9.36 — Helldivers 2 Pre-Drop Mission Passive Boosters (Select 1 before Drop-In)
  MISSION_PASSIVES: [
    { id: 'mp_hellpod',  short: 'HELLPOD OPT', name: 'Hellpod Space Opt.',    icon: 'orbital', color: '#ffe81f', desc: 'Start with +1 Battle Stim (3/4) & +2 Max Support Ammo.' },
    { id: 'mp_vitality', short: 'VITALITY',    name: 'Vitality Enhancement',  icon: 'shield',  color: '#34d399', desc: '+15% Max HP & -12% incoming enemy damage.' },
    { id: 'mp_infusion', short: 'INFUSION',    name: 'Experimental Infusion', icon: 'stim',    color: '#f43f5e', desc: 'Using a Stim grants +25% ATK & +18% DR for 2 turns.' },
    { id: 'mp_recon',    short: 'UAV RECON',   name: 'UAV Recon Booster',     icon: 'crit',    color: '#c084fc', desc: '+10% Crit Chance & +20% REQ/Sample loot.' },
    { id: 'mp_stamina',  short: 'STAMINA',     name: 'Stamina Enhancement',   icon: 'charge',  color: '#22d3ee', desc: '+18 SPD & +15% EXP gain for faster turns.' },
    { id: 'mp_ammo',     short: 'LOGISTICS',   name: 'Ordnance Logistics',    icon: 'bomb',    color: '#ff8a1e', desc: '+1 Extra Use on all Stratagems & +15% Charge speed.' }
  ],

  BOOSTERS: [
    { id: 'bst_pod',    name: 'Hellpod Space Opt.', short: 'HELLPOD',  icon: 'orbital', color: '#ffe81f', atkPct: 0.08, startShield: 16, costReq: 0,   bonusText: '+8% ATK & +16 Starting Shield', epicPerk: '+10% Start Charge', legPerk: '+25% Start Charge & +10% ATK', mythicPerk: '+45% Start Charge & +18% ATK' },
    { id: 'bst_vit',    name: 'Vitality Booster',   short: 'VITALITY', icon: 'shield',  color: '#34d399', hpPct: 0.14,  def: 3,          costReq: 150, bonusText: '+14% Max HP & +3 DEF', epicPerk: '+12% Max HP', legPerk: '+24% Max HP & +5 DEF', mythicPerk: '+38% Max HP & +10 DEF' },
    { id: 'bst_stam',   name: 'Stamina Booster',    short: 'STAMINA',  icon: 'charge',  color: '#22d3ee', spdBonus: 20, expMult: 1.12,   costReq: 180, bonusText: '+20 SPD & +12% EXP Gain', epicPerk: '+16 SPD', legPerk: '+30 SPD & +15% EXP', mythicPerk: '+48 SPD & +25% EXP' },
    { id: 'bst_muscle', name: 'Muscle Enhance',     short: 'MUSCLE',   icon: 'sword',   color: '#ff8a1e', critDmg: 0.18, shred: 0.15,    costReq: 220, bonusText: '+18% Crit DMG & +15% Shred', epicPerk: '+12% ATK', legPerk: '+22% ATK & +20% Crit DMG', mythicPerk: '+35% ATK & +35% Crit DMG' },
    { id: 'bst_uav',    name: 'UAV Recon Booster',  short: 'UAV',      icon: 'crit',    color: '#c084fc', crit: 0.08,   lootBonus: 0.18, costReq: 200, bonusText: '+8% Crit & +18% REQ/Sample Loot', epicPerk: '+18% Loot', legPerk: '+35% Loot & +8% Crit', mythicPerk: '+55% Loot & +15% Crit' },
    { id: 'bst_infuse', name: 'Exp. Infusion',      short: 'INFUSION', icon: 'stim',    color: '#f43f5e', rageBonus: 0.20, waveHeal: 16, costReq: 260, bonusText: '+20% Rage Gain & +16 Wave Heal', epicPerk: '+18% Rage', legPerk: '+35% Rage & +25 Wave Heal', mythicPerk: '+55% Rage & +45 Wave Heal' }
  ],

  // In-Run Support Weapons (Cannot be equipped at start — MUST be called via Stratagem or found in Field Events!)
  SUPPORT_WEAPONS: [
    {
      id: 'sw_mg43',
      name: 'MG-43 Machine Gun',
      short: 'MG-43',
      icon: 'rifle',
      spriteKey: 'wp_liberator',
      vfx: 'gatling',
      color: '#ffe81f',
      atkScale: 0.95, maxAmmo: 6, ap: 2, apLabel: 'MED', acc: 0.86,
      mode: 'mg',
      desc: 'Heavy 3-round suppression burst (+34% ATK) · 2× Energy Shield Shred'
    },
    {
      id: 'sw_ac8',
      name: 'AC-8 Autocannon',
      short: 'AC-8',
      icon: 'cluster',
      spriteKey: 'wp_breaker',
      vfx: 'autocannon',
      color: '#f59e0b',
      atkScale: 1.35, maxAmmo: 5, ap: 3, apLabel: 'HEAVY', acc: 0.82,
      mode: 'ac',
      desc: 'AP Explosive Shell (+50% ATK) · Breaks Heavy Armor + 22% AoE Splash'
    },
    {
      id: 'sw_flam40',
      name: 'FLAM-40 Flamethrower',
      short: 'FLAM-40',
      icon: 'fire',
      spriteKey: 'wp_breaker',
      vfx: 'flame',
      color: '#ff8a1e',
      atkScale: 0.95, maxAmmo: 5, ap: 2, apLabel: 'MED', acc: 0.96,
      mode: 'flame',
      desc: 'Incendiary Cone hitting up to 3 enemies (+32% ATK) + Heavy Stacking Burn'
    },
    {
      id: 'sw_arc3',
      name: 'ARC-3 Arc Thrower',
      short: 'ARC-3',
      icon: 'charge',
      spriteKey: 'wp_scorcher',
      vfx: 'arc',
      color: '#22d3ee',
      atkScale: 1.05, maxAmmo: 6, ap: 3, apLabel: 'HEAVY', acc: 0.96,
      mode: 'arc',
      desc: 'True-Strike Chain Lightning to 3 enemies (+38% ATK) · Reveals Optical Cloak'
    },
    {
      id: 'sw_railgun',
      name: 'RS-422 Railgun',
      short: 'RAILGUN',
      icon: 'laserGun',
      spriteKey: 'wp_railgun',
      vfx: 'rail',
      color: '#f43f5e',
      atkScale: 1.65, maxAmmo: 4, ap: 3, apLabel: 'HEAVY', acc: 0.76,
      mode: 'rail',
      desc: 'Unsafe-Mode Rail Slug (+70% ATK, +20% Crit) · Pierces & Breaks Heavy Armor'
    }
  ],

  // 4-Slot Stratagems (Includes Support Weapon Call-Ins & 4 Tactical Sentries!)
  STRATAGEMS: [
    { id: 'precision',    name: 'Orbital Precision',  short: 'ORBITAL', icon: 'orbital', color: '#ffe81f', maxCharge: 100, maxUses: 4, power: 68,  type: 'aoe',      vfx: 'orbital',    costReq: 0,   desc: 'Orbital strike hitting ALL enemies & shattering Heavy Armor' },
    { id: 'eagle500',     name: 'Eagle 500kg Bomb',   short: '500KG',   icon: 'bomb',    color: '#ef4444', maxCharge: 135, maxUses: 2, power: 115, type: 'aoe',      vfx: 'bomb500',    tierLabel: 'TACTICAL', costReq: 1050, costSmp: 16, costRare: 5,  costSuper: 0, desc: 'Massive AoE payload · Breaks Armor & Interrupts Super Attacks' },
    { id: 'gatling',      name: 'Gatling Sentry',     short: 'GATLING', icon: 'sentry',  color: '#ff8a1e', maxCharge: 80, maxUses: 3,  power: 60,  type: 'sentry',   vfx: 'gatling',    tierLabel: 'BASIC',    costReq: 350,  costSmp: 8,  costRare: 0,  costSuper: 0, sentryType: 'gatling',    spriteKey: 'ally_sentry',  tag: 'GAT', sentrySpd: 125, sentryHpScale: 1.00, sentryAtkScale: 1.00, desc: 'Rapid rotary turret (SPD 125) · 2× Energy Shield Shred' },
    { id: 'ac_sentry',    name: 'Autocannon Sentry',  short: 'AC SNT',  icon: 'rifle',   color: '#f59e0b', maxCharge: 95, maxUses: 3,  power: 84,  type: 'sentry',   vfx: 'autocannon', tierLabel: 'TACTICAL', costReq: 1250, costSmp: 18, costRare: 6,  costSuper: 0, sentryType: 'autocannon', spriteKey: 'sentry_ac',    tag: 'AC',  sentrySpd: 95,  sentryHpScale: 1.15, sentryAtkScale: 1.32, desc: 'Heavy twin-barrel AP turret · Permanently Breaks Heavy Armor' },
    { id: 'tesla_sentry', name: 'Tesla Tower',        short: 'TESLA',   icon: 'charge',  color: '#22d3ee', maxCharge: 90, maxUses: 3,  power: 64,  type: 'sentry',   vfx: 'arc',        tierLabel: 'EXPERT',   costReq: 1850, costSmp: 0,  costRare: 12, costSuper: 3, sentryType: 'tesla',      spriteKey: 'sentry_tesla', tag: 'TSL', sentrySpd: 115, sentryHpScale: 1.30, sentryAtkScale: 0.85, desc: 'High-HP Arc Spire · Chains to 3 enemies & Reveals Optical Cloak' },
    { id: 'flame_sentry', name: 'Flame Sentry',       short: 'FLAME',   icon: 'fire',    color: '#ef4444', maxCharge: 85, maxUses: 3,  power: 68,  type: 'sentry',   vfx: 'flame',      tierLabel: 'BASIC',    costReq: 480,  costSmp: 10, costRare: 0,  costSuper: 0, sentryType: 'flame',      spriteKey: 'sentry_flame', tag: 'FLM', sentrySpd: 105, sentryHpScale: 1.08, sentryAtkScale: 0.88, desc: 'Incendiary turret · AoE Flame Cone + Heavy Burn halts Auto-Repair' },
    { id: 'shield',       name: 'Shield Generator',   short: 'SHIELD',  icon: 'shield',  color: '#22d3ee', maxCharge: 90, maxUses: 4,  power: 45,  type: 'shield',   vfx: 'shield',     tierLabel: 'BASIC',    costReq: 420,  costSmp: 10, costRare: 0,  costSuper: 0, desc: 'Grants Energy Shield & purges Acid Corrosion stacks' },
    { id: 'laser',        name: 'Orbital Laser',      short: 'LASER',   icon: 'laser',   color: '#ff8a1e', maxCharge: 120, maxUses: 2, power: 92,  type: 'aoe',      vfx: 'laser',      tierLabel: 'TACTICAL', costReq: 950,  costSmp: 15, costRare: 4,  costSuper: 0, desc: 'Sweeping orbital beam scorching ALL enemies' },
    { id: 'rail',         name: 'Orbital Railcannon', short: 'RAILCAN', icon: 'rail',    color: '#22d3ee', maxCharge: 115, maxUses: 2, power: 140, type: 'single',   vfx: 'rail',       tierLabel: 'EXPERT',   costReq: 2400, costSmp: 0,  costRare: 16, costSuper: 5, desc: 'True-Strike armor-piercing precision strike on frontline target' },
    { id: 'stim',         name: 'Resupply Stims',     short: 'STIMS',   icon: 'stim',    color: '#34d399', maxCharge: 95, maxUses: 2,  power: 55,  type: 'heal',     vfx: 'heal',       tierLabel: 'BASIC',    costReq: 380,  costSmp: 8,  costRare: 0,  costSuper: 0, desc: 'Restores HP & purges Acid Corrosion stacks' },
    { id: 'dog_rover',    name: 'Guard Dog Rover',    short: 'ROVER',   icon: 'charge',  color: '#22d3ee', maxCharge: 95, maxUses: 2,  power: 58,  type: 'guardDog', vfx: 'laser',      tierLabel: 'TACTICAL', costReq: 1400, costSmp: 20, costRare: 8,  costSuper: 0, spriteKey: 'ally_rover', desc: 'Hovering Laser Drone (SPD 140) · True-Strike reveals Cloak + Burn' },
    { id: 'call_mg43',    name: 'MG-43 Support Pod',  short: 'MG-43',   icon: 'rifle',    color: '#ffe81f', maxCharge: 85, maxUses: 3,  power: 65,  type: 'supportWeapon', supportId: 'sw_mg43',    isSupport: true, vfx: 'supportDrop', costReq: 0,   spriteKey: 'wp_liberator', desc: '[SUPPORT WPN] Drops MG-43 Machine Gun (2× Shield Shred) · Recall to Overclock Lv.+1!' },
    { id: 'call_ac8',     name: 'AC-8 Autocannon Pod',short: 'AC-8',    icon: 'cluster',  color: '#f59e0b', maxCharge: 95, maxUses: 3,  power: 85,  type: 'supportWeapon', supportId: 'sw_ac8',     isSupport: true, vfx: 'supportDrop', tierLabel: 'TACTICAL', costReq: 1100, costSmp: 15, costRare: 5,  costSuper: 0, spriteKey: 'wp_breaker',   desc: '[SUPPORT WPN] Drops AC-8 Autocannon (Breaks Armor + Splash) · Recall to Overclock!' },
    { id: 'call_flam40',  name: 'FLAM-40 Pod',        short: 'FLAM-40', icon: 'fire',     color: '#ff8a1e', maxCharge: 90, maxUses: 3,  power: 75,  type: 'supportWeapon', supportId: 'sw_flam40',  isSupport: true, vfx: 'supportDrop', tierLabel: 'BASIC',    costReq: 520,  costSmp: 12, costRare: 0,  costSuper: 0, spriteKey: 'wp_breaker',   desc: '[SUPPORT WPN] Drops FLAM-40 Flamethrower (3-Target Burn Cone) · Recall to Overclock!' },
    { id: 'call_arc3',    name: 'ARC-3 Thrower Pod',  short: 'ARC-3',   icon: 'charge',   color: '#22d3ee', maxCharge: 95, maxUses: 3,  power: 82,  type: 'supportWeapon', supportId: 'sw_arc3',    isSupport: true, vfx: 'supportDrop', tierLabel: 'EXPERT',   costReq: 2100, costSmp: 0,  costRare: 14, costSuper: 4, spriteKey: 'wp_scorcher',  desc: '[SUPPORT WPN] Drops ARC-3 Arc Thrower (3-Target True-Strike) · Recall to Overclock!' },
    { id: 'call_railgun', name: 'RS-422 Railgun Pod', short: 'RAILGUN', icon: 'laserGun', color: '#f43f5e', maxCharge: 105, maxUses: 3, power: 115, type: 'supportWeapon', supportId: 'sw_railgun', isSupport: true, vfx: 'supportDrop', tierLabel: 'EXPERT',   costReq: 2800, costSmp: 0,  costRare: 20, costSuper: 6, spriteKey: 'wp_railgun',   desc: '[SUPPORT WPN] Drops RS-422 Railgun (AP Boss-Killer Slug) · Recall to Overclock!' }
  ],

  // Named ELITE Ambush Templates (Spawned on Purple Elite Days!)
  ELITE_UNITS: {
    TERMINIDS: [
      { name: 'ELITE STALKER',       sprite: 'bug_hunter', spd: 145, hp: 310, atk: 24, exp: 75, isElite: true },
      { name: 'ELITE BROOD CHARGER', sprite: 'bug_heavy',  spd: 75,  hp: 440, atk: 28, exp: 88, isElite: true }
    ],
    AUTOMATONS: [
      { name: 'ELITE DEVASTATOR',    sprite: 'bot_med',    spd: 85,  hp: 360, atk: 26, exp: 80, isElite: true },
      { name: 'ELITE HULK BRUISER',  sprite: 'bot_heavy',  spd: 55,  hp: 490, atk: 31, exp: 95, isElite: true }
    ],
    INVASION: [
      { name: 'ELITE CYBER-STALKER', sprite: 'bug_hunter', spd: 150, hp: 460, atk: 34, exp: 110, isElite: true },
      { name: 'ELITE HULK REAPER',   sprite: 'bot_heavy',  spd: 65,  hp: 560, atk: 38, exp: 125, isElite: true }
    ]
  },

  // Fast Capybara Go!-style Patrol Days (for crisp 30~80 day pacing)
  PATROL_LOGS: [
    { title: 'CLEAR SECTOR MARCH',   text: 'Advancing steadily toward the objective. Found spare ammo.', req: 14, exp: 16, hp: 10 },
    { title: 'ABANDONED SUPPLY CRATE',text: 'Prized open a Super Earth logistics pod in the dust.',      req: 20, exp: 15, smp: 1 },
    { title: 'ORBITAL RECON SWEEP',  text: 'Super Destroyer scanned ahead and boosted shields.',         exp: 22, shield: 14 },
    { title: 'FIELD RATION BREAK',   text: 'Quick Liber-Tea break restored stamina for the march.',      exp: 16, hp: 18 },
    { title: 'SALVAGED DATA CORE',   text: 'Recovered encrypted telemetry from a downed recon drone.',   req: 18, exp: 26 }
  ],

  // Difficulty Multipliers (Massive Replayability & Farming!)
  DIFFICULTIES: [
    { id: 'cadet',    name: 'CADET',    hpMult: 1.0,  atkMult: 1.0,  lootMult: 1.0, expMult: 1.0,  color: '#34d399' },
    { id: 'hard',     name: 'HARD',     hpMult: 1.35, atkMult: 1.22, lootMult: 1.5, expMult: 1.20, color: '#ff8a1e' },
    { id: 'helldive', name: 'HELLDIVE', hpMult: 1.75, atkMult: 1.45, lootMult: 2.2, expMult: 1.35, color: '#ef4444' }
  ],

  // Build Synergies (Combo Evolutions when holding both required skills!)
  SYNERGIES: [
    { id: 'syn_hellfire', name: 'HELLFIRE PROTOCOL', req: ['sk_napalm', 'sk_cluster'], icon: 'fire',    color: '#ff8a1e',
      desc: 'Burn ticks explode AoE for 45% Burn DMG to ALL enemies!' },
    { id: 'syn_tesla',    name: 'TESLA OVERCLOCK',   req: ['sk_arc', 'sk_speed'],      icon: 'charge',  color: '#22d3ee',
      desc: 'Every extra Speed move zaps up to 3 enemies for 65% ATK!' },
    { id: 'syn_barrage',  name: 'BULLETSTORM',       req: ['sk_ac', 'sk_double'],      icon: 'rifle',   color: '#ffe81f',
      desc: 'Every attack fires a guaranteed bonus piercing Autocannon shell!' },
    { id: 'syn_immortal', name: 'OVER-SHIELD',       req: ['sk_vamp', 'sk_hp'],        icon: 'shield',  color: '#34d399',
      desc: 'Overhealing converts 40% into Shield (cap 35% HP) + +8 Shield/wave' }
  ],

  // EXP Level-Up Roguelite Skills (17 Skills: COMMON / RARE / SKILL / MYTHIC!)
  LEVEL_UP_SKILLS: [
    { id: 'sk_orbital_rain', name: 'Orbital Barrage',    rarity: 'MYTHIC', icon: 'orbital', color: '#f43f5e', desc: 'Every 3rd turn calls a mini Orbital Shell hitting ALL enemies (50% ATK)' },
    { id: 'sk_berserk',      name: 'Last Stand Fury',    rarity: 'MYTHIC', icon: 'fire',    color: '#f43f5e', desc: 'Gain +0.75% ATK & +0.4 SPD for every 1% HP missing in battle' },
    { id: 'sk_crit_storm',   name: 'Weakpoint Overload', rarity: 'MYTHIC', icon: 'crit',    color: '#f43f5e', desc: '+15% Crit Chance; Crits zap a random enemy with 55% ATK Arc Lightning' },
    { id: 'sk_counter',      name: 'Reactive Counter',   rarity: 'RARE',   icon: 'sword',   color: '#ff8a1e', desc: '25% chance to counter-fire (60% ATK) when hit (max 1/turn)' },
    { id: 'sk_exec',         name: 'Democracy Execute',  rarity: 'RARE',   icon: 'skull',   color: '#ef4444', desc: 'Deal +25% bonus damage to enemies below 35% HP' },
    { id: 'sk_thorns',       name: 'Shrapnel Armor',     rarity: 'COMMON', icon: 'shield',  color: '#93c5fd', desc: 'Reflect 22% ATK to attackers & gain +8 Shield each wave' },
    { id: 'sk_ac',       name: 'Autocannon Pod',    rarity: 'SKILL', icon: 'rifle',   color: '#ff8a1e', desc: 'Fires an extra heavy shell every turn (+45% ATK)' },
    { id: 'sk_cluster',  name: 'Cluster Bomblets',  rarity: 'SKILL', icon: 'cluster', color: '#ef4444', desc: 'Attacks trigger splash explosives to ALL enemies' },
    { id: 'sk_napalm',   name: 'Napalm Rounds',     rarity: 'SKILL', icon: 'fire',    color: '#34d399', desc: 'Ignites enemies for stacking Burn damage each turn' },
    { id: 'sk_arc',      name: 'Arc Lightning',     rarity: 'SKILL', icon: 'charge',  color: '#22d3ee', desc: 'Zaps up to 3 enemies with Chain Lightning each turn' },
    { id: 'sk_speed',    name: 'Combat Stim Speed', rarity: 'RARE',  icon: 'charge',  color: '#22d3ee', desc: '+15 Speed this stage (150 SPD = 2 moves max)' },
    { id: 'sk_double',   name: 'Double Tap',        rarity: 'RARE',  icon: 'sword',   color: '#ffe81f', desc: '+18% chance to fire your Primary Weapon twice' },
    { id: 'sk_vamp',     name: 'Vampiric Stims',    rarity: 'RARE',  icon: 'stim',    color: '#34d399', desc: 'Heal +3 HP once per player turn when attacking' },
    { id: 'sk_rage',     name: 'Democracy Rage',    rarity: 'RARE',  icon: 'skull',   color: '#ff8a1e', desc: '+35% Rage gain for faster Skin Ultimate Skills' },
    { id: 'sk_atk',      name: 'High-Velocity Ammo',rarity: 'COMMON',icon: 'rifle',   color: '#ffe81f', desc: '+10% Weapon ATK for this stage' },
    { id: 'sk_strat',    name: 'Orbital Uplink',    rarity: 'COMMON',icon: 'orbital', color: '#22d3ee', desc: '+14% Stratagem Power & +10% Charge speed' },
    { id: 'sk_hp',       name: 'Reinforced Stims',  rarity: 'COMMON',icon: 'shield',  color: '#34d399', desc: '+35 Max HP & immediately heal 45 HP' }
  ],

  // Capybara Go!-style Helldivers Field Events (All grant EXP!)
  ADVENTURE_EVENTS: [
    {
      id: 'hellbomb',
      title: 'UNEXPLODED HELLBOMB',
      text: 'A half-buried 500kg Hellbomb is humming gently in the mud.',
      choices: [
        { label: 'SALVAGE CORE', desc: '+30 EXP, +35 REQ & +2 SMP', effect: 'loot_big' },
        { label: 'SHOOT IT!', desc: '+40 EXP & +8% ATK, -14% HP', effect: 'dmg_risk' }
      ]
    },
    {
      id: 'seaf_medic',
      title: 'STRANDED SEAF MEDIC',
      text: 'A bruised SEAF trooper waves a box of Super-Stims from a trench.',
      choices: [
        { label: 'TAKE STIM PACK', desc: '+25 EXP, Heal +35 HP & +20 Shield', effect: 'heal_shield' },
        { label: 'COMBAT DRILL', desc: '+35 EXP & +6% ATK', effect: 'exp_atk' }
      ]
    },
    {
      id: 'radar_tower',
      title: 'SEAF RADAR STATION',
      text: 'You align the dish until it pings. Orbital targeting locks in!',
      choices: [
        { label: 'OVERCLOCK ORBITALS', desc: '+30 EXP, +12% Strat Power & +35% Charge', effect: 'strat_boost' },
        { label: 'DATA DOWNLOAD', desc: '+55 EXP & +3 Samples', effect: 'exp_big' }
      ]
    },
    {
      id: 'supply_pod',
      title: 'SUPER EARTH RESUPPLY',
      text: 'A fresh Resupply Pod crashes down inches from your cape.',
      choices: [
        { label: 'SHIELD BATTERY', desc: '+25 EXP & +40 Shield', effect: 'shield_big' },
        { label: 'AP MAGAZINE', desc: '+30 EXP & +8% ATK', effect: 'dmg_safe' }
      ]
    },
    {
      id: 'super_sample',
      title: 'SHINY ROCK FORMATION',
      text: 'You spot glowing Super Samples pulsing beneath a weird rock.',
      choices: [
        { label: 'STUDY SAMPLES', desc: '+50 EXP & +4 Samples', effect: 'sample_exp' },
        { label: 'CHARGE STRATAGEM', desc: '+25 EXP & Full Charge Slot 1', effect: 'charge_req' }
      ]
    },
    {
      id: 'democracy_shrine',
      title: 'FLAG OF SUPER EARTH',
      text: 'A tattered Super Earth banner still stands tall. You salute instinctively.',
      choices: [
        { label: 'SALUTE FOR LIBERTY', desc: '+35 EXP, +6% ATK & +18 HP', effect: 'all_boost' },
        { label: 'RAID BUNKER', desc: '+25 EXP, +45 REQ & +20 Shield', effect: 'bunker_loot' }
      ]
    },
    {
      id: 'mystery_pod',
      title: 'MYSTERY DROP POD',
      text: 'A classified black-ops pod hums with unstable energy. Could be Mythic tech—or a trap!',
      choices: [
        { label: 'CRACK IT OPEN! (55%)', desc: '55% FREE SKILL + 45 REQ | 45% Trap -14% HP', effect: 'gamble_pod' },
        { label: 'SALVAGE SAFELY', desc: '+25 EXP & Heal +25 HP', effect: 'safe_heal' }
      ]
    },
    {
      id: 'traitor_pact',
      maxPerRun: 1,
      title: 'FORBIDDEN OVERCLOCK',
      text: 'An experimental dark-fluid injector offers terrifying combat power at a steep cost.',
      choices: [
        { label: 'INJECT DARK FLUID', desc: '-20% Max HP → +18% ATK & +20 SPD!', effect: 'devil_pact' },
        { label: 'DESTROY VIAL', desc: '+30 EXP & +25 Shield', effect: 'safe_shield' }
      ]
    },
    {
      id: 'angel_drop',
      maxPerRun: 1,
      title: 'EAGLE ANGEL SUPPLY',
      text: 'Eagle-1 swoops overhead and drops a golden Super Earth Blessing crate!',
      choices: [
        { label: 'COMBAT MASTERY', desc: 'Instant FREE Level-Up Skill Draft!', effect: 'free_skill' },
        { label: 'FULL TRIAGE', desc: 'Heal 45% Max HP & +30 Shield', effect: 'angel_heal' }
      ]
    },
    {
      id: 'black_market',
      maxPerRun: 2,
      title: 'ROGUE QUARTERMASTER',
      text: 'A masked trader opens a trunk of Prototype Super Destroyer weapons.',
      choices: [
        { label: 'BUY PROTO (-60 REQ)', desc: 'FREE Skill Draft & +8% ATK (Needs 60 REQ)', effect: 'market_buy' },
        { label: 'CONFISCATE INTEL', desc: '+40 EXP & +3 Samples', effect: 'market_intel' }
      ]
    },
    {
      id: 'speed_lab',
      maxPerRun: 2,
      title: 'STIM OVERCLOCK LAB',
      text: 'A field medic offers prototype adrenal thrusters for hyper-speed combat turns.',
      choices: [
        { label: 'HYPER-STIM (+15 SPD)', desc: '+15 Speed this stage & +20 EXP, -12% HP', effect: 'speed_boost' },
        { label: 'SHIELD CANISTER', desc: '+25 EXP & +35 Shield', effect: 'safe_shield' }
      ]
    },
    {
      id: 'elite_bounty',
      title: 'ELITE BOUNTY BEACON',
      text: 'High-value hostile patrol detected nearby! Huge bounty if you engage right now.',
      choices: [
        { label: 'HUNT ELITE!', desc: 'Instant Bonus Fight: +65 REQ, +4 SMP & +80 EXP!', effect: 'elite_hunt' },
        { label: 'FLANK AROUND', desc: '+25 EXP & +18 Shield', effect: 'flank_atk' }
      ]
    },
    {
      id: 'seaf_bunker',
      title: 'BESIEGED SEAF BUNKER',
      text: 'A pinned-down SEAF Trooper fires flares from a damaged pillbox: "Helldiver! Requesting extraction!"',
      choices: [
        { label: 'RESCUE SEAF TROOPER', desc: 'SEAF Soldier joins your squad! (+20 EXP)', effect: 'recruit_seaf' },
        { label: 'SHARE AMMO & MOVE',   desc: '+30 EXP & +25 REQ', effect: 'seaf_ammo' }
      ]
    },
    {
      id: 'seaf_crash',
      title: 'DOWNED PELICAN SURVIVOR',
      text: 'A bruised SEAF Veteran crawls from a smoking dropship holding an assault rifle.',
      choices: [
        { label: 'RECRUIT INTO SQUAD', desc: 'SEAF Trooper joins & +15 Shield! (+20 EXP)', effect: 'recruit_seaf_shield' },
        { label: 'SALVAGE PELICAN',    desc: '+40 REQ, +2 SMP & +25 EXP', effect: 'loot_big' }
      ]
    },
    {
      id: 'seaf_outpost',
      title: 'SEAF RECON OUTPOST',
      text: 'Two loyal SEAF Soldiers salute as you pass their trench line.',
      choices: [
        { label: 'LEAD THEM FORWARD!', desc: 'Recruit SEAF Trooper & Heal Squad +30 HP!', effect: 'recruit_seaf_heal' },
        { label: 'TAKE INTEL MAPS',    desc: '+45 EXP & +6% ATK', effect: 'exp_atk' }
      ]
    },
    {
      id: 'downed_drone',
      title: 'DOWNED GUARD DOG POD',
      text: 'An intact AX/LAS-5 "Guard Dog" Rover hovers weakly beside a crashed hellpod.',
      choices: [
        { label: 'LINK GUARD DOG!',  desc: 'Deploy/Overcharge Hovering Guard Dog Rover!', effect: 'deploy_rover' },
        { label: 'STRIP POWER CELL', desc: '+55 REQ, +3 SMP & +30 EXP', effect: 'drone_salvage' }
      ]
    },
    {
      id: 'support_pod_crash',
      maxPerRun: 2,
      title: 'CRASHED SUPPORT POD',
      text: 'A blue Super Earth Support Hellpod juts out of a crater—its heavy weapon rack is still intact!',
      choices: [
        { label: 'CLAIM SUPPORT WEAPON', desc: 'Equip random Support Weapon (or Overclock Lv.+1!) +20 EXP', effect: 'find_support_weapon' },
        { label: 'STRIP AMMO & PARTS',   desc: '+45 REQ, +25 EXP & +20 Shield', effect: 'bunker_loot' }
      ]
    },
    {
      id: 'fallen_helldiver_gear',
      maxPerRun: 2,
      title: 'FALLEN HELLDIVER CACHE',
      text: 'Beside a hero\'s cape rests a loaded Heavy Support Weapon ready for liberation.',
      choices: [
        { label: 'TAKE HEAVY WEAPON', desc: 'Equip AC-8 / ARC-3 / RS-422 Railgun (or Overclock Lv.+1!)', effect: 'find_support_heavy' },
        { label: 'SALUTE & RECOVER',  desc: '+35 EXP, Heal +30 HP & +2 Samples', effect: 'salute_recover' }
      ]
    },
    {
      id: 'seaf_armory_truck',
      maxPerRun: 1,
      title: 'SEAF ORDNANCE CARRIER',
      text: 'A stalled SEAF logistics truck carries intact Flamethrower and Machine Gun support racks.',
      choices: [
        { label: 'EQUIP FLAM-40 / MG-43', desc: 'Equip FLAM-40 or MG-43 Support Weapon (or Overclock Lv.+1!)', effect: 'find_support_swarm' },
        { label: 'CHARGE STRATAGEM',      desc: '+25 EXP & Full Charge Slot 1', effect: 'charge_req' }
      ]
    },
    {
      id: 'rare_vault',
      isRare: true,
      title: '★ RARE: SUPER EARTH VAULT',
      text: 'A golden armored Armory Bunker opens ahead! Sealed Equipment Supply Crates gleam inside.',
      choices: [
        { label: 'CRACK VAULT (BOX!)', desc: '+1📦 Standard Crate (35% bonus +1🎁 Super Crate!)', effect: 'rare_crate_vault' },
        { label: 'SECURE & HEAL',      desc: '+1📦 Standard Crate & Heal +35 HP', effect: 'rare_crate_safe' }
      ]
    },
    {
      id: 'rare_armory_pod',
      isRare: true,
      title: '★ RARE: ORBITAL ARMORY POD',
      text: 'A high-priority Super Earth Gear Pod crashed nearby, surrounded by an Elite patrol!',
      choices: [
        { label: 'AMBUSH FOR 🎁 SUPER!', desc: 'Fight Elite Guard → Guaranteed +1🎁 Super Crate & +60 REQ!', effect: 'rare_armory_fight' },
        { label: 'SNATCH SIDE CRATE',    desc: '+1📦 Standard Crate & +25 EXP (No Fight)', effect: 'rare_crate_grab' }
      ]
    },
    {
      id: 'rare_hellpod_cache',
      isRare: true,
      title: '★ RARE: CLASSIFIED CACHE',
      text: 'An encrypted Super Destroyer gear crate is pulsing with unstable plasma locks.',
      choices: [
        { label: 'OVERRIDE LOCK (65%)', desc: '65% +1🎁 Super Crate | 35% -15% HP & +1📦 Crate', effect: 'rare_crate_gamble' },
        { label: 'EXTRACT SAFELY',      desc: '+1📦 Standard Crate & +35 REQ', effect: 'rare_crate_req' }
      ]
    }
  ],

  // Branch Mastery Milestones (Auto-unlocked at 5 & 10 points per Wing!)
  BRANCH_MASTERIES: {
    ballistics: {
      name: 'ASSAULT WING', color: '#ff8a1e',
      milestones: [
        { pts: 5,  label: '+15% Crit DMG' },
        { pts: 10, label: '+12% ATK & Armor Pen' }
      ]
    },
    orbital: {
      name: 'ORBITAL WING', color: '#22d3ee',
      milestones: [
        { pts: 5,  label: '+15% Strat & Drone Power' },
        { pts: 10, label: '+25 Starting Rage / Wave' }
      ]
    },
    logistics: {
      name: 'VANGUARD WING', color: '#34d399',
      milestones: [
        { pts: 5,  label: '+20 Max HP & +20% Dive Shield' },
        { pts: 10, label: '+25% SEAF Power & +15 SPD' }
      ]
    }
  },

  // Permanent Super Destroyer Orbital Talent Matrix (22 Nodes, 5 Tiers, 3 2-Pick-1 Forks, 2 Hybrid Bridges, 3 Keystones + 1 Supreme Apex!)
  SKILL_TREE: [
    // TIER 0: ROOT CORE
    { id: 'core_se',     branch: 'core',       kind: 'core',     tier: 0, x: 50, y: 7,  parents: [],
      name: 'Super Earth Core', short: 'SE CORE', icon: 'skull',   color: '#ffe81f', maxRank: 3, costReq: 260, costStep: 220,
      desc: '+8% Weapon ATK & +15 Max HP per rank. Powers all 3 Super Destroyer Wings.' },

    // TIER 1: 3 WING ROOTS
    { id: 'b_dmg',       branch: 'ballistics', kind: 'normal',   tier: 1, x: 18, y: 20, parents: ['core_se'],
      name: 'AP Munitions',     short: 'AP AMMO', icon: 'rifle',   color: '#ff8a1e', maxRank: 4, costReq: 340, costStep: 260,
      desc: '+12% permanent Weapon ATK per rank.' },
    { id: 'o_charge',    branch: 'orbital',    kind: 'normal',   tier: 1, x: 50, y: 20, parents: ['core_se'],
      name: 'Quick Call-In',    short: 'CALL-IN', icon: 'charge',  color: '#22d3ee', maxRank: 4, costReq: 340, costStep: 260,
      desc: '+12% Stratagem Charge speed per rank.' },
    { id: 'l_hp',        branch: 'logistics',  kind: 'normal',   tier: 1, x: 82, y: 20, parents: ['core_se'],
      name: 'Servo Armor',      short: 'SERVO HP',icon: 'shield',  color: '#34d399', maxRank: 4, costReq: 340, costStep: 260,
      desc: '+25 permanent Max HP per rank.' },

    // TIER 2: EXCLUSIVE 2-PICK-1 SWITCHABLE FORKS
    { id: 'b_crit',      branch: 'ballistics', kind: 'normal',   tier: 2, x: 10, y: 36, parents: ['b_dmg'], choiceGroup: 'fork_assault',
      name: 'Weakpoint Optics', short: 'OPTICS',  icon: 'crit',    color: '#ef4444', maxRank: 3, costReq: 620, costStep: 420,
      desc: '[2選1] +7% Crit Chance & +15 Speed per rank. Switch freely anytime once unlocked.' },
    { id: 'b_cdmg',      branch: 'ballistics', kind: 'normal',   tier: 2, x: 27, y: 36, parents: ['b_dmg'], choiceGroup: 'fork_assault',
      name: 'Heavy Caliber',    short: 'HVY CAL', icon: 'sword',   color: '#ff8a1e', maxRank: 3, costReq: 620, costStep: 420,
      desc: '[2選1] +25% Crit Damage & +8% ATK per rank. Switch freely anytime once unlocked.' },

    { id: 'o_power',     branch: 'orbital',    kind: 'normal',   tier: 2, x: 41, y: 36, parents: ['o_charge'], choiceGroup: 'fork_orbital',
      name: 'Expanded Salvo',   short: 'SALVO',   icon: 'orbital', color: '#ffe81f', maxRank: 3, costReq: 660, costStep: 440,
      desc: '[2選1] +20% Orbital/Eagle Stratagem Power per rank. Switch freely anytime.' },
    { id: 'o_sentry',    branch: 'orbital',    kind: 'normal',   tier: 2, x: 59, y: 36, parents: ['o_charge'], choiceGroup: 'fork_orbital',
      name: 'Turret Mastery',   short: 'TURRET',  icon: 'sentry',  color: '#22d3ee', maxRank: 3, costReq: 660, costStep: 440,
      desc: '[2選1] Deployed Sentry gets +40% HP, +30% ATK & +25 SPD per rank. Switch freely anytime.' },

    { id: 'l_def',       branch: 'logistics',  kind: 'normal',   tier: 2, x: 73, y: 36, parents: ['l_hp'], choiceGroup: 'fork_vanguard',
      name: 'Titanium Plating', short: 'PLATING', icon: 'shield',  color: '#34d399', maxRank: 3, costReq: 620, costStep: 420,
      desc: '[2選1] +3 DEF & +16 Starting Shield per rank. Switch freely anytime.' },
    { id: 'l_exp',       branch: 'logistics',  kind: 'normal',   tier: 2, x: 90, y: 36, parents: ['l_hp'], choiceGroup: 'fork_vanguard',
      name: 'Recon Thrusters',  short: 'THRUST',  icon: 'tree',    color: '#22d3ee', maxRank: 3, costReq: 620, costStep: 420,
      desc: '[2選1] +25 Speed & +15% Stage EXP Gain per rank (hits 150+ SPD extra moves!).' },

    // TIER 3: CONVERGENCE + 2 CROSS-WING HYBRID BRIDGES
    { id: 'b_rage',      branch: 'ballistics', kind: 'normal',   tier: 3, x: 16, y: 52, parents: ['b_crit', 'b_cdmg'],
      name: 'Liberty Fury',     short: 'FURY',    icon: 'fire',    color: '#ffe81f', maxRank: 3, costReq: 1050, costStep: 650,
      desc: '+15% Rage gain & Skin Ultimate power per rank.' },
    { id: 'x_cyber',     branch: 'hybrid',     kind: 'hybrid',   tier: 3, x: 33, y: 52, parents: ['b_cdmg', 'o_power'],
      name: 'Tactical Uplink',  short: 'UPLINK',  icon: 'crit',    color: '#c084fc', maxRank: 2, costReq: 1350, costStep: 800,
      desc: 'HYBRID: +8% Crit Chance & Stratagems can CRIT for 1.5× DMG (+25% Crit chance/rank)!' },
    { id: 'o_start',     branch: 'orbital',    kind: 'normal',   tier: 3, x: 50, y: 52, parents: ['o_power', 'o_sentry'],
      name: 'Pre-Armed Bay',    short: 'PRE-ARM', icon: 'bomb',    color: '#ff8a1e', maxRank: 2, costReq: 1100, costStep: 700,
      desc: 'Start every stage with +25% Stratagem Charge per rank.' },
    { id: 'x_aegis',     branch: 'hybrid',     kind: 'hybrid',   tier: 3, x: 67, y: 52, parents: ['o_sentry', 'l_def'],
      name: 'Exo-Thrusters',    short: 'EXO-SHD', icon: 'charge',  color: '#38bdf8', maxRank: 2, costReq: 1350, costStep: 800,
      desc: 'HYBRID: +18 Speed & Firing any Stratagem grants +18 Shield per rank!' },
    { id: 'l_loot',      branch: 'logistics',  kind: 'normal',   tier: 3, x: 84, y: 52, parents: ['l_def', 'l_exp'],
      name: 'Super Extraction', short: 'EXTRACT', icon: 'sample',  color: '#ffe81f', maxRank: 3, costReq: 1050, costStep: 650,
      desc: '+25% Requisition & Sample rewards per rank.' },

    // TIER 3.5: TACTICAL COUNTERPLAY & SQUAD COMMAND
    { id: 'b_pierce',    branch: 'ballistics', kind: 'normal',   tier: 3.5, x: 18, y: 67, parents: ['b_rage', 'x_cyber'],
      name: 'Armor Shredder',   short: 'SHREDDER',icon: 'sword',   color: '#f43f5e', maxRank: 3, costReq: 1500, costStep: 850,
      desc: '+10% ATK & +22% bonus DMG vs Heavy Armor & Shielded enemies per rank.' },
    { id: 'o_rover',     branch: 'orbital',    kind: 'normal',   tier: 3.5, x: 50, y: 67, parents: ['o_start', 'x_cyber', 'x_aegis'],
      name: 'Drone Overlink',   short: 'OVERLINK',icon: 'laser',   color: '#22d3ee', maxRank: 3, costReq: 1500, costStep: 850,
      desc: 'Guard Dog Rover & Gatling Sentry gain +25% ATK & +15 SPD per rank.' },
    { id: 'l_squad',     branch: 'logistics',  kind: 'normal',   tier: 3.5, x: 82, y: 67, parents: ['l_loot', 'x_aegis'],
      name: 'SEAF Command',     short: 'SEAF CMD',icon: 'stim',    color: '#34d399', maxRank: 3, costReq: 1500, costStep: 850,
      desc: 'Rescued SEAF Troopers gain +30% HP/ATK & DIVE/BRACE Shield +25% per rank.' },

    // TIER 4: RPG KEYSTONE CAPSTONES
    { id: 'k_overdrive', branch: 'ballistics', kind: 'keystone', tier: 4, x: 18, y: 81, parents: ['b_pierce'],
      name: 'SUPER OVERDRIVE',  short: 'OVERDRIVE',icon: 'rifle',  color: '#ef4444', maxRank: 1, costReq: 2800, costStep: 0,
      desc: 'KEYSTONE: Every 3rd Helldiver action fires a free guaranteed-CRIT Heavy Salvo (140% ATK).' },
    { id: 'k_orbital',   branch: 'orbital',    kind: 'keystone', tier: 4, x: 50, y: 81, parents: ['o_rover'],
      name: 'ORBITAL PROTOCOL', short: 'PROTOCOL',icon: 'laser',   color: '#22d3ee', maxRank: 1, costReq: 2800, costStep: 0,
      desc: 'KEYSTONE: Stratagems deal +25% bonus power & immediately grant +25 Rage.' },
    { id: 'k_undying',   branch: 'logistics',  kind: 'keystone', tier: 4, x: 82, y: 81, parents: ['l_squad'],
      name: 'DEMOCRACY LIVES',  short: 'UNDYING', icon: 'stim',    color: '#34d399', maxRank: 1, costReq: 2800, costStep: 0,
      desc: 'KEYSTONE: Once per stage, survive fatal damage with 40% Max HP & +40 Shield!' },

    // TIER 5: SUPREME APEX CAPSTONE
    { id: 'apex_superearth', branch: 'core',   kind: 'apex',     tier: 5, x: 50, y: 94, parents: ['k_overdrive', 'k_orbital', 'k_undying'],
      name: 'SUPER DESTROYER',  short: 'APEX CMD',icon: 'skull',   color: '#ffe81f', maxRank: 1, costReq: 4800, costStep: 0,
      desc: 'SUPREME APEX: +15% ALL STATS (ATK/HP/DEF/SPD) & start every expedition with 1 FREE Skill Draft!' }
  ],

  // In-Run Orbital Drop Roulette Prizes (6 high-dopamine slots)
  ROULETTE_PRIZES: [
    { id: 'r_supbox',  icon: '🎁', label: 'SUPER CRATE ×1',    short: '🎁 SUPER',  color: '#ffe81f', tier: 'JACKPOT', desc: 'Permanent Super Armory Crate secured!' },
    { id: 'r_atk',     icon: '⚔️', label: '+15% OVERCLOCK',    short: '+15% ATK',  color: '#ef4444', tier: 'MYTHIC',  desc: 'Tactical +15% ATK surge for this entire run!' },
    { id: 'r_stdbox',  icon: '📦', label: 'SUPPLY CRATE ×1',   short: '📦 CRATE',  color: '#38bdf8', tier: 'RARE',    desc: 'Permanent Standard Supply Crate secured!' },
    { id: 'r_aegis',   icon: '🛡️', label: 'AEGIS + 60% HEAL',  short: '60% HEAL',  color: '#34d399', tier: 'EPIC',    desc: 'Heal 60% Max HP + gain +45 Energy Shield!' },
    { id: 'r_levelup', icon: '⚡', label: 'BONUS SKILL DRAFT', short: 'LV UP!',    color: '#c084fc', tier: 'EPIC',    desc: 'Instant Level-Up Skill Draft right now!' },
    { id: 'r_loot',    icon: '💰', label: '+120 REQ & +5 SMP', short: '+120 REQ',  color: '#ff8a1e', tier: 'RARE',    desc: 'Permanent Requisition & Sample extraction!' }
  ],

  HERO_QUIPS: [
    'FOR SUPER EARTH!',
    'HOW ABOUT A NICE CUP OF LIBER-TEA!',
    'SWEET LIBERTY, MY ARMOR!',
    'DEMOCRACY NEVER SLEEPS!',
    'MANAGED DEMOCRACY INCOMING!',
    'HELLPODS ARMED & READY!'
  ]
};
