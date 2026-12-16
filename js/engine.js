// Helldiver Go! v0.9.5 — Capybara Go! Auto-Battle, EXP Level-Up, 1-Stage-1-Level & Skin Abilities Engine

window.HD_ENGINE = (() => {
  const SAVE_KEY = 'helldiver_go_save_v095';
  const SLOT_META_KEY = 'helldiver_go_active_slot';
  const SLOT_KEYS = [SAVE_KEY, SAVE_KEY + '_slot2', SAVE_KEY + '_slot3'];
  const RUN_SNAP_KEYS = ['helldiver_go_run_s1', 'helldiver_go_run_s2', 'helldiver_go_run_s3'];

  const DEFAULT_SAVE = {
    req: 160,
    samples: 8,
    samplesRare: 0,
    samplesSuper: 0,
    clearedStages: [],
    selectedStage: 'stage_1',
    unlockedSkins: ['b01'],
    equippedSkin: 'b01',
    unlockedWeapons: ['liberator'],
    equippedWeapon: 'liberator',
    unlockedArmors: ['arm_b01'],
    equippedArmor: 'arm_b01',
    unlockedCapes: ['cape_foe'],
    equippedCape: 'cape_foe',
    unlockedStratagems: ['precision', 'call_mg43'],
    equippedStratagems: ['precision', 'call_mg43'],
    skills: {},
    activeBranches: {},
    stratMode: 'tap',
    rpgTurnMode: true,
    missionPassive: 'mp_hellpod',
    difficulty: 'cadet',
    gameMode: 'campaign',
    gearLevels: {},
    slotLevels: { weapon: 0, armor: 0, cape: 0, booster: 0 },
    gearBag: [],
    equippedGearUid: { weapon: '', armor: '', cape: '', booster: '' },
    boxes: { std: 2, super: 0 },
    pity: { std: 0, super: 0 },
    totalCratesOpened: 0,
    bestEndlessWave: 0,
    dailyClearedDate: '',
    claimedMissions: [],
    synergiesAwakened: 0,
    helldiveWins: 0,
    speed: 1,
    muted: false,
    updatedAt: 0
  };

  let activeSlot = 1;
  try {
    const savedSlot = parseInt(localStorage.getItem(SLOT_META_KEY), 10);
    if (savedSlot >= 1 && savedSlot <= 3) activeSlot = savedSlot;
  } catch (e) {}

  function normalizeSaveData(rawObj) {
    const merged = rawObj
      ? Object.assign(JSON.parse(JSON.stringify(DEFAULT_SAVE)), rawObj)
      : JSON.parse(JSON.stringify(DEFAULT_SAVE));
    merged.skills = merged.skills || {};
    merged.activeBranches = merged.activeBranches || {};
    merged.gearLevels = merged.gearLevels || {};
    merged.claimedMissions = merged.claimedMissions || [];
    merged.samplesRare = merged.samplesRare || 0;
    merged.samplesSuper = merged.samplesSuper || 0;
    merged.boxes = Object.assign({ std: 0, super: 0 }, merged.boxes || {});
    merged.pity = Object.assign({ std: 0, super: 0 }, merged.pity || {});
    merged.totalCratesOpened = merged.totalCratesOpened || 0;
    merged.winStreak = merged.winStreak || 0;
    merged.autoMarch = !!merged.autoMarch;
    if (Array.isArray(merged.unlockedStratagems) && !merged.unlockedStratagems.includes('call_mg43')) {
      merged.unlockedStratagems.push('call_mg43');
    }
    merged.slotLevels = Object.assign({ weapon: 0, armor: 0, cape: 0, booster: 0 }, merged.slotLevels || {});
    merged.equippedGearUid = Object.assign({ weapon: '', armor: '', cape: '', booster: '' }, merged.equippedGearUid || {});
    if (merged.gearLevels && Object.keys(merged.gearLevels).length > 0 && window.HD_DATA) {
      const slotMap = { weapon: window.HD_DATA.WEAPONS, armor: window.HD_DATA.ARMORS, cape: window.HD_DATA.CAPES };
      Object.keys(slotMap).forEach(sl => {
        (slotMap[sl] || []).forEach(t => {
          const lv = merged.gearLevels[t.id] || 0;
          if (lv > (merged.slotLevels[sl] || 0)) merged.slotLevels[sl] = lv;
        });
      });
    }
    if (!Array.isArray(merged.gearBag) || merged.gearBag.length === 0) {
      merged.gearBag = [];
      let seq = 1;
      const mkUid = (sl) => `g_${sl}_${Date.now().toString(36)}_${seq++}`;
      const migrateSlot = (sl, unlockedIds, equippedId, list) => {
        const ids = Array.isArray(unlockedIds) && unlockedIds.length > 0 ? unlockedIds : (list && list[0] ? [list[0].id] : []);
        ids.forEach((tid, idx) => {
          const tpl = (list || []).find(x => x.id === tid);
          if (!tpl) return;
          const rar = idx === 0 && tpl.costReq === 0 ? 'common' : (tpl.costReq >= 300 ? 'epic' : 'rare');
          const uid = mkUid(sl);
          merged.gearBag.push({ uid, slot: sl, templateId: tid, rarity: rar });
          if (tid === equippedId || !merged.equippedGearUid[sl]) merged.equippedGearUid[sl] = uid;
        });
      };
      if (window.HD_DATA) {
        migrateSlot('weapon', merged.unlockedWeapons, merged.equippedWeapon, window.HD_DATA.WEAPONS);
        migrateSlot('armor', merged.unlockedArmors, merged.equippedArmor, window.HD_DATA.ARMORS);
        migrateSlot('cape', merged.unlockedCapes, merged.equippedCape, window.HD_DATA.CAPES);
        const bstUid = mkUid('booster');
        merged.gearBag.push({ uid: bstUid, slot: 'booster', templateId: 'bst_pod', rarity: 'common' });
        merged.equippedGearUid.booster = bstUid;
      }
      if (merged.totalCratesOpened === 0 && merged.boxes.std === 0 && merged.boxes.super === 0) {
        merged.boxes.std = 2;
      }
    } else {
      ['weapon', 'armor', 'cape', 'booster'].forEach(sl => {
        const curUid = merged.equippedGearUid[sl];
        if (!curUid || !merged.gearBag.some(g => g.uid === curUid && g.slot === sl)) {
          const fallback = merged.gearBag.find(g => g.slot === sl);
          if (fallback) {
            merged.equippedGearUid[sl] = fallback.uid;
          } else if (window.HD_DATA) {
            const defId = sl === 'weapon' ? 'liberator' : (sl === 'armor' ? 'arm_b01' : (sl === 'cape' ? 'cape_foe' : 'bst_pod'));
            const uid = `g_${sl}_init_${Math.random().toString(36).slice(2, 7)}`;
            merged.gearBag.push({ uid, slot: sl, templateId: defId, rarity: 'common' });
            merged.equippedGearUid[sl] = uid;
          }
        }
      });
    }
    if (window.HD_DATA && window.HD_DATA.SKILL_TREE) {
      const groups = {};
      window.HD_DATA.SKILL_TREE.forEach(n => {
        if (n.choiceGroup) {
          if (!groups[n.choiceGroup]) groups[n.choiceGroup] = [];
          groups[n.choiceGroup].push(n);
        }
      });
      Object.keys(groups).forEach(g => {
        const unlocked = groups[g].filter(n => (merged.skills[n.id] || 0) > 0);
        if (unlocked.length > 0) {
          const cur = merged.activeBranches[g];
          if (!cur || !unlocked.some(n => n.id === cur)) {
            merged.activeBranches[g] = unlocked[0].id;
          }
        }
      });
    }
    return merged;
  }

  function loadSlotRaw(slotIdx) {
    try {
      const raw = localStorage.getItem(SLOT_KEYS[slotIdx - 1]);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function loadSave(slotIdx) {
    const idx = slotIdx || activeSlot;
    return normalizeSaveData(loadSlotRaw(idx));
  }

  let save = loadSave(activeSlot);
  let run = null;

  function persist() {
    save.updatedAt = Date.now();
    try {
      localStorage.setItem(SLOT_KEYS[activeSlot - 1], JSON.stringify(save));
      localStorage.setItem(SLOT_META_KEY, String(activeSlot));
    } catch (e) {}
  }

  function getActiveSlot() { return activeSlot; }

  function listSaveSlots() {
    return [1, 2, 3].map(idx => {
      const raw = idx === activeSlot ? save : loadSlotRaw(idx);
      if (!raw) {
        return { slot: idx, empty: true, active: idx === activeSlot, req: DEFAULT_SAVE.req, cleared: 0, skin: 'B-01 Tactical', updatedAt: 0 };
      }
      const norm = idx === activeSlot ? save : normalizeSaveData(raw);
      const sk = (window.HD_DATA && window.HD_DATA.SKINS.find(x => x.id === norm.equippedSkin)) || { name: 'B-01 Tactical' };
      return {
        slot: idx,
        empty: false,
        active: idx === activeSlot,
        req: norm.req || 0,
        samples: norm.samples || 0,
        cleared: (norm.clearedStages || []).length,
        skin: sk.name,
        updatedAt: norm.updatedAt || 0
      };
    });
  }

  function switchSaveSlot(slotIdx) {
    if (slotIdx < 1 || slotIdx > 3) return false;
    persist();
    activeSlot = slotIdx;
    save = loadSave(activeSlot);
    run = null;
    try { localStorage.setItem(SLOT_META_KEY, String(activeSlot)); } catch (e) {}
    return true;
  }

  function resetSaveSlot(slotIdx) {
    if (slotIdx < 1 || slotIdx > 3) return false;
    try { localStorage.removeItem(SLOT_KEYS[slotIdx - 1]); } catch (e) {}
    clearRunSnapshot(slotIdx);
    if (slotIdx === activeSlot) {
      save = normalizeSaveData(null);
      run = null;
      persist();
    }
    return true;
  }

  function exportSaveCode() {
    persist();
    return JSON.stringify(save);
  }

  function importSaveCode(codeStr) {
    try {
      const parsed = JSON.parse((codeStr || '').trim());
      if (!parsed || typeof parsed !== 'object' || typeof parsed.req !== 'number') return false;
      save = normalizeSaveData(parsed);
      run = null;
      persist();
      return true;
    } catch (e) {
      return false;
    }
  }

  // ==================== OFFLINE-FIRST MID-RUN AUTO-SAVE & RESUME ====================
  function clearRunSnapshot(slotOpt) {
    const idx = (slotOpt || activeSlot) - 1;
    try { localStorage.removeItem(RUN_SNAP_KEYS[idx]); } catch (e) {}
  }

  function saveRunSnapshot() {
    if (!run || run.ended) { clearRunSnapshot(); return; }
    try {
      const snap = {
        mode: run.mode,
        dailyDate: run.dailyDate || '',
        mutatorId: run.mutator ? run.mutator.id : '',
        stageId: run.stage.id,
        diffId: run.difficulty ? run.difficulty.id : 'cadet',
        endlessWave: run.endlessWave || 0,
        baseAtk: run.baseAtk,
        atkMult: run.atkMult,
        def: run.def,
        spd: run.spd,
        critChance: run.critChance,
        critMult: run.critMult,
        expMult: run.expMult,
        stratPower: run.stratPower,
        chargeMult: run.chargeMult,
        rageMult: run.rageMult,
        startShield: run.startShield,
        lootMult: run.lootMult,
        maxHp: run.maxHp,
        hp: run.hp,
        shield: run.shield,
        rage: run.rage,
        level: run.level,
        exp: run.exp,
        expNext: run.expNext,
        pendingLevelUps: run.pendingLevelUps,
        mythicBonusDrafts: run.mythicBonusDrafts || 0,
        draftRerolls: run.draftRerolls,
        runSkills: run.runSkills,
        skillCds: run.skillCds || {},
        acidStacks: run.acidStacks || 0,
        diveCd: run.diveCd || 0,
        awakenedSynergies: run.awakenedSynergies || [],
        eventAtkBonus: run.eventAtkBonus || 0,
        eventSpdBonus: run.eventSpdBonus || 0,
        eventStratBonus: run.eventStratBonus || 0,
        eventCounts: run.eventCounts || {},
      dmgStats: run.dmgStats || { primary: 0, support: 0, stratagem: 0, skills: 0, allies: 0, maxHit: 0, hits: 0, crits: 0, dmgTaken: 0, turns: 0 },
        lastEventId: run.lastEventId || null,
        day: run.day,
        maxDays: run.maxDays,
        phase: run.phase,
        waveIdx: run.waveIdx,
        waveDef: run.waveDef,
        enemies: run.enemies,
        lockedTargetUid: run.lockedTargetUid ?? null,
        sentry: run.sentry,
        seafSquad: run.seafSquad,
        guardDog: run.guardDog,
        supportWeapon: run.supportWeapon || null,
        planetEffectId: run.planetEffect ? run.planetEffect.id : null,
        activeEventId: run.activeEvent ? run.activeEvent.id : '',
        nextRouteDay: run.nextRouteDay || 6,
        pendingRoute: run.pendingRoute || null,
        pendingCamp: run.pendingCamp || null,
        pendingExtraction: !!run.pendingExtraction,
        holdoutActive: !!run.holdoutActive,
        holdoutWave: run.holdoutWave || 0,
        holdoutMaxWaves: run.holdoutMaxWaves || 2,
        stims: run.stims ?? 2,
        maxStims: run.maxStims ?? 4,
        stimBuffTurns: run.stimBuffTurns || 0,
        resupplyCd: run.resupplyCd || 0,
        missionPassive: run.missionPassive || 'mp_hellpod',
        stratCharges: run.stratagems.map(sl => ({ id: sl.def.id, charge: sl.charge, usesLeft: sl.usesLeft, maxUses: sl.maxUses })),
        earnedReq: run.earnedReq,
        earnedSamples: run.earnedSamples,
        earnedRare: run.earnedRare || 0,
        earnedSuper: run.earnedSuper || 0,
        earnedBoxesStd: run.earnedBoxesStd || 0,
        earnedBoxesSuper: run.earnedBoxesSuper || 0,
        playerTurnCount: run.playerTurnCount || 0,
        combo: run.combo || 0,
        undyingReady: !!run.undyingReady,
        feed: (run.feed || []).slice(-18),
        savedAt: Date.now()
      };
      localStorage.setItem(RUN_SNAP_KEYS[activeSlot - 1], JSON.stringify(snap));
    } catch (e) {}
  }

  function getSavedRunMeta() {
    try {
      const raw = localStorage.getItem(RUN_SNAP_KEYS[activeSlot - 1]);
      if (!raw) return null;
      const snap = JSON.parse(raw);
      if (!snap || !snap.stageId) return null;
      const st = window.HD_DATA.STAGES.find(x => x.id === snap.stageId) || window.HD_DATA.STAGES[0];
      return {
        mode: snap.mode || 'campaign',
        stageLevel: st.level,
        stageName: st.name,
        day: snap.day || 0,
        maxDays: snap.maxDays || st.days,
        endlessWave: snap.endlessWave || 0,
        level: snap.level || 1,
        hp: snap.hp || 1,
        maxHp: snap.maxHp || 100
      };
    } catch (e) { return null; }
  }

  function hasSavedRun() { return !!getSavedRunMeta(); }

  function resumeSavedRun() {
    try {
      const raw = localStorage.getItem(RUN_SNAP_KEYS[activeSlot - 1]);
      if (!raw) return null;
      const snap = JSON.parse(raw);
      if (!snap || !snap.stageId) return null;
      startRun(snap.stageId, snap.mode || 'campaign');
      if (snap.diffId) {
        const df = window.HD_DATA.DIFFICULTIES.find(d => d.id === snap.diffId);
        if (df) run.difficulty = df;
      }
      if (snap.mutatorId) {
        const mt = (window.HD_DATA.DAILY_MUTATORS || []).find(m => m.id === snap.mutatorId);
        if (mt) run.mutator = mt;
      }
      run.dailyDate = snap.dailyDate || '';
      run.endlessWave = snap.endlessWave || 0;
      run.baseAtk = snap.baseAtk;
      run.atkMult = snap.atkMult;
      run.def = snap.def;
      run.spd = snap.spd;
      run.critChance = snap.critChance;
      run.critMult = snap.critMult;
      run.expMult = snap.expMult;
      run.stratPower = snap.stratPower;
      run.chargeMult = snap.chargeMult;
      run.rageMult = snap.rageMult;
      run.startShield = snap.startShield;
      run.lootMult = snap.lootMult;
      run.maxHp = snap.maxHp;
      run.hp = Math.max(1, snap.hp);
      run.shield = snap.shield || 0;
      run.rage = snap.rage || 0;
      run.level = snap.level || 1;
      run.exp = snap.exp || 0;
      run.expNext = snap.expNext || 45;
      run.pendingLevelUps = snap.pendingLevelUps || 0;
      run.mythicBonusDrafts = snap.mythicBonusDrafts || 0;
      run.draftRerolls = typeof snap.draftRerolls === 'number' ? snap.draftRerolls : 1;
      run.runSkills = snap.runSkills || {};
      run.skillCds = snap.skillCds || {};
      run.acidStacks = snap.acidStacks || 0;
      run.diveCd = snap.diveCd || 0;
      if (snap.dmgStats) run.dmgStats = snap.dmgStats;
      run.awakenedSynergies = snap.awakenedSynergies || [];
      run.eventAtkBonus = snap.eventAtkBonus || 0;
      run.eventSpdBonus = snap.eventSpdBonus || 0;
      run.eventStratBonus = snap.eventStratBonus || 0;
      run.eventCounts = snap.eventCounts || {};
      run.lastEventId = snap.lastEventId || null;
      run.day = snap.day || 0;
      run.maxDays = snap.maxDays || run.stage.days;
      run.phase = snap.phase || 'adventure';
      run.waveIdx = typeof snap.waveIdx === 'number' ? snap.waveIdx : -1;
      run.waveDef = snap.waveDef || null;
      run.enemies = Array.isArray(snap.enemies) ? snap.enemies : [];
      run.lockedTargetUid = snap.lockedTargetUid ?? null;
      run.sentry = snap.sentry || null;
      run.seafSquad = snap.seafSquad || null;
      run.guardDog = snap.guardDog || null;
      run.supportWeapon = snap.supportWeapon || null;
      if (snap.planetEffectId) run.planetEffect = getPlanetEffect(snap.planetEffectId);
      run.activeEvent = snap.activeEventId
        ? (window.HD_DATA.ADVENTURE_EVENTS.find(e => e.id === snap.activeEventId) || null)
        : null;
      run.nextRouteDay = snap.nextRouteDay || 6;
      run.pendingRoute = snap.pendingRoute || null;
      run.pendingCamp = snap.pendingCamp || null;
      run.pendingExtraction = !!snap.pendingExtraction;
      run.holdoutActive = !!snap.holdoutActive;
      run.holdoutWave = snap.holdoutWave || 0;
      run.holdoutMaxWaves = snap.holdoutMaxWaves || 2;
      run.stims = typeof snap.stims === 'number' ? snap.stims : 2;
      run.maxStims = typeof snap.maxStims === 'number' ? snap.maxStims : 4;
      run.stimBuffTurns = snap.stimBuffTurns || 0;
      run.resupplyCd = snap.resupplyCd || 0;
      run.missionPassive = snap.missionPassive || save.missionPassive || 'mp_hellpod';
      if (Array.isArray(snap.stratCharges)) {
        run.stratagems = snap.stratCharges.map(sc => {
          const def = window.HD_DATA.STRATAGEMS.find(s => s.id === sc.id);
          if (!def) return null;
          const mu = typeof sc.maxUses === 'number' ? sc.maxUses : ((def.maxUses || 3) + (run.missionPassive === 'mp_ammo' ? 1 : 0));
          const ul = typeof sc.usesLeft === 'number' ? sc.usesLeft : mu;
          return { def, charge: sc.charge || 0, usesLeft: ul, maxUses: mu };
        }).filter(Boolean);
      }
      run.earnedReq = snap.earnedReq || 0;
      run.earnedSamples = snap.earnedSamples || 0;
      run.earnedRare = snap.earnedRare || 0;
      run.earnedSuper = snap.earnedSuper || 0;
      run.earnedBoxesStd = snap.earnedBoxesStd || 0;
      run.earnedBoxesSuper = snap.earnedBoxesSuper || 0;
      run.playerTurnCount = snap.playerTurnCount || 0;
      run.combo = snap.combo || 0;
      run.undyingReady = !!snap.undyingReady;
      run.feed = Array.isArray(snap.feed) && snap.feed.length > 0 ? snap.feed : run.feed;
      if (run.phase === 'combat' && livingEnemies().length > 0) buildRoundQueue();
      saveRunSnapshot();
      return run;
    } catch (e) {
      clearRunSnapshot();
      return null;
    }
  }

  function getSave() { return save; }
  function getRun() { return run; }

  function getSkillRank(id) { return save.skills[id] || 0; }
  function getSkillCost(node) { return node.costReq + getSkillRank(node.id) * node.costStep; }

  function isSkillReqMet(node) {
    if (!node) return false;
    const parents = node.parents || (node.req ? [node.req] : []);
    if (parents.length === 0) return true;
    return parents.some(pid => getSkillRank(pid) >= 1);
  }

  function getTotalSkillRanks() {
    return window.HD_DATA.SKILL_TREE.reduce((acc, n) => acc + getSkillRank(n.id), 0);
  }

  function getTotalMaxRanks() {
    return window.HD_DATA.SKILL_TREE.reduce((acc, n) => acc + n.maxRank, 0);
  }

  function getBranchRanks(branch) {
    return window.HD_DATA.SKILL_TREE
      .filter(n => n.branch === branch)
      .reduce((acc, n) => acc + getSkillRank(n.id), 0);
  }

  function previewSkillUpgrade(id) {
    const node = window.HD_DATA.SKILL_TREE.find(n => n.id === id);
    if (!node || getSkillRank(id) >= node.maxRank) return null;
    const before = getLoadoutStats();
    const beforeCp = getCombatPower(before);
    const prevRank = save.skills[id] || 0;
    const prevBranch = node.choiceGroup ? (save.activeBranches && save.activeBranches[node.choiceGroup]) : undefined;
    save.skills[id] = prevRank + 1;
    if (node.choiceGroup) {
      if (!save.activeBranches) save.activeBranches = {};
      save.activeBranches[node.choiceGroup] = id;
    }
    const after = getLoadoutStats();
    const afterCp = getCombatPower(after);
    if (prevRank === 0) delete save.skills[id]; else save.skills[id] = prevRank;
    if (node.choiceGroup) {
      if (prevBranch === undefined) delete save.activeBranches[node.choiceGroup];
      else save.activeBranches[node.choiceGroup] = prevBranch;
    }
    return {
      dCp: afterCp - beforeCp,
      dAtk: after.atk - before.atk,
      dHp: after.maxHp - before.maxHp,
      dDef: after.def - before.def,
      dSpd: after.spd - before.spd
    };
  }

  function isSkillActive(nodeOrId) {
    const node = typeof nodeOrId === 'string'
      ? window.HD_DATA.SKILL_TREE.find(n => n.id === nodeOrId)
      : nodeOrId;
    if (!node) return false;
    if (getSkillRank(node.id) <= 0) return false;
    if (!node.choiceGroup) return true;
    const activeId = save.activeBranches && save.activeBranches[node.choiceGroup];
    if (!activeId) return true;
    return activeId === node.id;
  }

  function getEffectiveSkillRank(id) {
    return isSkillActive(id) ? getSkillRank(id) : 0;
  }

  function switchSkillBranch(id) {
    const node = window.HD_DATA.SKILL_TREE.find(n => n.id === id);
    if (!node || !node.choiceGroup || getSkillRank(id) <= 0) return false;
    if (!save.activeBranches) save.activeBranches = {};
    save.activeBranches[node.choiceGroup] = id;
    persist();
    return true;
  }

  function getSkillSampleCost(node) {
    if (!node) return { smp: 0, rare: 0, super: 0 };
    const t = node.tier || 0;
    if (t >= 5) return { smp: 0, rare: 30, super: 14 };
    if (t >= 4) return { smp: 0, rare: 18, super: 6 };
    if (t >= 3.5) return { smp: 0, rare: 10, super: 2 };
    if (t >= 3 && node.kind === 'hybrid') return { smp: 0, rare: 8, super: 0 };
    if (t >= 3) return { smp: 0, rare: 6, super: 0 };
    if (t >= 2) return { smp: 12, rare: 0, super: 0 };
    if (t >= 1) return { smp: 6, rare: 0, super: 0 };
    return { smp: 4, rare: 0, super: 0 };
  }

  function respecSkills() {
    let refund = 0;
    let refundSmp = 0;
    let refundRare = 0;
    let refundSuper = 0;
    window.HD_DATA.SKILL_TREE.forEach(n => {
      const r = getSkillRank(n.id);
      const sc = getSkillSampleCost(n);
      for (let i = 0; i < r; i++) {
        refund += n.costReq + i * n.costStep;
        refundSmp += sc.smp || 0;
        refundRare += sc.rare || 0;
        refundSuper += sc.super || 0;
      }
    });
    if (refund <= 0 && refundSmp <= 0 && refundRare <= 0 && refundSuper <= 0) return 0;
    save.skills = {};
    save.activeBranches = {};
    save.req += refund;
    save.samples = (save.samples || 0) + refundSmp;
    save.samplesRare = (save.samplesRare || 0) + refundRare;
    save.samplesSuper = (save.samplesSuper || 0) + refundSuper;
    persist();
    return refund;
  }

  function canUpgradeSkill(id) {
    const node = window.HD_DATA.SKILL_TREE.find(n => n.id === id);
    if (!node) return { ok: false, reason: 'Unknown' };
    if (getSkillRank(id) >= node.maxRank) return { ok: false, reason: 'MAXED' };
    if (!isSkillReqMet(node)) {
      const parents = node.parents || [];
      const names = parents.map(pid => {
        const pn = window.HD_DATA.SKILL_TREE.find(x => x.id === pid);
        return pn ? pn.name : pid;
      });
      return { ok: false, reason: 'Req: ' + names.join(' / ') };
    }
    const cost = getSkillCost(node);
    const sc = getSkillSampleCost(node);
    const parts = [cost + 'R'];
    if (sc.smp > 0) parts.push(sc.smp + '🟢');
    if (sc.rare > 0) parts.push(sc.rare + '🟠');
    if (sc.super > 0) parts.push(sc.super + '🟣');
    const costLabel = parts.join(' ');
    if (save.req < cost) return { ok: false, cost, smp: sc.smp, rare: sc.rare, super: sc.super, costLabel, reason: 'Need ' + cost + ' REQ' };
    if ((save.samples || 0) < (sc.smp || 0)) return { ok: false, cost, smp: sc.smp, rare: sc.rare, super: sc.super, costLabel, reason: 'Need ' + sc.smp + '🟢 Common' };
    if ((save.samplesRare || 0) < sc.rare) return { ok: false, cost, smp: sc.smp, rare: sc.rare, super: sc.super, costLabel, reason: 'Need ' + sc.rare + '🟠 Rare (Stg 3+/HARD)' };
    if ((save.samplesSuper || 0) < sc.super) return { ok: false, cost, smp: sc.smp, rare: sc.rare, super: sc.super, costLabel, reason: 'Need ' + sc.super + '🟣 Super (Stg 6+/HD)' };
    return { ok: true, cost, smp: sc.smp, rare: sc.rare, super: sc.super, costLabel };
  }

  function upgradeSkill(id) {
    const c = canUpgradeSkill(id);
    if (!c.ok) return false;
    const node = window.HD_DATA.SKILL_TREE.find(n => n.id === id);
    save.req -= c.cost;
    save.samples = Math.max(0, (save.samples || 0) - (c.smp || 0));
    save.samplesRare = Math.max(0, (save.samplesRare || 0) - (c.rare || 0));
    save.samplesSuper = Math.max(0, (save.samplesSuper || 0) - (c.super || 0));
    save.skills[id] = getSkillRank(id) + 1;
    if (node && node.choiceGroup) {
      if (!save.activeBranches) save.activeBranches = {};
      save.activeBranches[node.choiceGroup] = id;
    }
    persist();
    return true;
  }

  function getRarityDef(rarityId) {
    const list = (window.HD_DATA && window.HD_DATA.RARITIES) || [];
    return list.find(r => r.id === rarityId) || list[0] || { id: 'common', name: 'COMMON', short: 'C', rank: 0, mult: 1.0, color: '#94a3b8', bg: 'rgba(148,163,184,0.14)', salvageReq: 25, salvageSmp: 1, salvageRare: 0, salvageSuper: 0 };
  }
  function getSlotTemplates(slot) {
    if (!window.HD_DATA) return [];
    if (slot === 'weapon') return window.HD_DATA.WEAPONS || [];
    if (slot === 'armor') return window.HD_DATA.ARMORS || [];
    if (slot === 'cape') return window.HD_DATA.CAPES || [];
    if (slot === 'booster') return window.HD_DATA.BOOSTERS || [];
    return [];
  }
  function getGearTemplate(slot, templateId) {
    const list = getSlotTemplates(slot);
    return list.find(x => x.id === templateId) || list[0];
  }
  function getGearItem(uid) {
    return (save.gearBag || []).find(g => g.uid === uid) || null;
  }
  function getEquippedGearItem(slot) {
    const uid = save.equippedGearUid && save.equippedGearUid[slot];
    const found = uid ? getGearItem(uid) : null;
    if (found) return found;
    return (save.gearBag || []).find(g => g.slot === slot) || null;
  }
  function getSlotLevel(slot) {
    return (save.slotLevels && save.slotLevels[slot]) || 0;
  }
  function getEquippedSkin() {
    return window.HD_DATA.SKINS.find(x => x.id === save.equippedSkin) || window.HD_DATA.SKINS[0];
  }
  function getEquippedWeapon() {
    const g = getEquippedGearItem('weapon');
    if (g) return getGearTemplate('weapon', g.templateId);
    return window.HD_DATA.WEAPONS.find(x => x.id === save.equippedWeapon) || window.HD_DATA.WEAPONS[0];
  }
  function getEquippedArmor() {
    const g = getEquippedGearItem('armor');
    if (g) return getGearTemplate('armor', g.templateId);
    return window.HD_DATA.ARMORS.find(x => x.id === save.equippedArmor) || window.HD_DATA.ARMORS[0];
  }
  function getEquippedCape() {
    const g = getEquippedGearItem('cape');
    if (g) return getGearTemplate('cape', g.templateId);
    return window.HD_DATA.CAPES.find(x => x.id === save.equippedCape) || window.HD_DATA.CAPES[0];
  }
  function getEquippedBooster() {
    const g = getEquippedGearItem('booster');
    if (g) return getGearTemplate('booster', g.templateId);
    return (window.HD_DATA.BOOSTERS && window.HD_DATA.BOOSTERS[0]) || { id: 'bst_pod', name: 'Hellpod Opt.', short: 'HELLPOD', icon: 'orbital', color: '#ffe81f', atkPct: 0.08, startShield: 16 };
  }

  function getGearPerkBonuses(item) {
    const b = { atkPct: 0, hpPct: 0, def: 0, spd: 0, crit: 0, critDmg: 0, stratPower: 0, chargePct: 0, ragePct: 0, startShield: 0, startCharge: 0, lootPct: 0, expPct: 0, shred: 0, waveHeal: 0 };
    if (!item) return b;
    const rar = getRarityDef(item.rarity);
    const rk = rar.rank || 0;
    if (rk < 2) return b;
    const tid = item.templateId;
    if (tid === 'liberator') { b.critDmg += rk === 2 ? 0.10 : (rk === 3 ? 0.18 : 0.25); if (rk >= 3) b.atkPct += rk === 3 ? 0.12 : 0.22; if (rk >= 4) b.spd += 15; }
    else if (tid === 'breaker') { b.shred += rk === 2 ? 0.12 : (rk === 3 ? 0.20 : 0.35); if (rk >= 3) b.atkPct += rk === 3 ? 0.15 : 0.25; }
    else if (tid === 'scorcher') { b.stratPower += rk === 2 ? 0.15 : (rk === 3 ? 0.25 : 0.40); if (rk >= 3) b.chargePct += rk === 3 ? 0.15 : 0.25; }
    else if (tid === 'railgun') { b.critDmg += rk === 2 ? 0.15 : (rk === 3 ? 0.28 : 0.45); if (rk >= 2) b.shred += 0.10; if (rk >= 3) b.atkPct += rk === 3 ? 0.12 : 0.20; }
    else if (tid === 'sickle') { b.spd += rk === 2 ? 15 : (rk === 3 ? 25 : 40); if (rk >= 3) b.crit += rk === 3 ? 0.12 : 0.15; if (rk >= 4) b.atkPct += 0.18; }
    else if (tid === 'dominator') { b.atkPct += rk === 2 ? 0.14 : (rk === 3 ? 0.22 : 0.34); if (rk >= 3) b.shred += rk === 3 ? 0.20 : 0.35; }
    else if (tid === 'arm_b01') { b.startShield += rk === 2 ? 15 : (rk === 3 ? 30 : 55); if (rk >= 3) b.hpPct += rk === 3 ? 0.08 : 0.18; }
    else if (tid === 'arm_hero') { b.startShield += rk === 2 ? 20 : (rk === 3 ? 40 : 70); if (rk >= 3) b.def += rk === 3 ? 4 : 9; }
    else if (tid === 'arm_heavy') { b.hpPct += rk === 2 ? 0.12 : (rk === 3 ? 0.22 : 0.35); if (rk >= 3) b.def += rk === 3 ? 5 : 10; }
    else if (tid === 'arm_exo') { b.atkPct += rk === 2 ? 0.08 : (rk === 3 ? 0.15 : 0.25); if (rk >= 3) b.startShield += rk === 3 ? 25 : 50; }
    else if (tid === 'arm_medic') { b.waveHeal += rk === 2 ? 14 : (rk === 3 ? 28 : 50); if (rk >= 3) b.hpPct += rk === 3 ? 0.15 : 0.25; }
    else if (tid === 'arm_scout') { b.spd += rk === 2 ? 15 : (rk === 3 ? 28 : 45); if (rk >= 3) b.crit += rk === 3 ? 0.08 : 0.15; }
    else if (tid === 'cape_foe') { b.lootPct += rk === 2 ? 0.10 : (rk === 3 ? 0.20 : 0.35); if (rk >= 3) b.crit += rk === 3 ? 0.06 : 0.12; }
    else if (tid === 'cape_creek') { b.critDmg += rk === 2 ? 0.15 : (rk === 3 ? 0.28 : 0.45); if (rk >= 3) b.atkPct += rk === 3 ? 0.08 : 0.16; }
    else if (tid === 'cape_bast') { b.startShield += rk === 2 ? 22 : (rk === 3 ? 45 : 75); if (rk >= 3) b.hpPct += rk === 3 ? 0.10 : 0.20; }
    else if (tid === 'cape_tyr') { b.stratPower += rk === 2 ? 0.12 : (rk === 3 ? 0.24 : 0.40); if (rk >= 3) b.atkPct += rk === 3 ? 0.10 : 0.18; }
    else if (tid === 'cape_bot') { b.stratPower += rk === 2 ? 0.18 : (rk === 3 ? 0.32 : 0.50); if (rk >= 4) b.chargePct += 0.20; }
    else if (tid === 'cape_eagle') { b.ragePct += rk === 2 ? 0.15 : (rk === 3 ? 0.28 : 0.45); if (rk >= 3) b.spd += rk === 3 ? 15 : 30; }
    else if (tid === 'bst_pod') { b.startCharge += rk === 2 ? 0.10 : (rk === 3 ? 0.25 : 0.45); if (rk >= 3) b.atkPct += rk === 3 ? 0.10 : 0.18; }
    else if (tid === 'bst_vit') { b.hpPct += rk === 2 ? 0.12 : (rk === 3 ? 0.24 : 0.38); if (rk >= 3) b.def += rk === 3 ? 5 : 10; }
    else if (tid === 'bst_stam') { b.spd += rk === 2 ? 16 : (rk === 3 ? 30 : 48); if (rk >= 3) b.expPct += rk === 3 ? 0.15 : 0.25; }
    else if (tid === 'bst_muscle') { b.atkPct += rk === 2 ? 0.12 : (rk === 3 ? 0.22 : 0.35); if (rk >= 3) b.critDmg += rk === 3 ? 0.20 : 0.35; }
    else if (tid === 'bst_uav') { b.lootPct += rk === 2 ? 0.18 : (rk === 3 ? 0.35 : 0.55); if (rk >= 3) b.crit += rk === 3 ? 0.08 : 0.15; }
    else if (tid === 'bst_infuse') { b.ragePct += rk === 2 ? 0.18 : (rk === 3 ? 0.35 : 0.55); if (rk >= 3) b.waveHeal += rk === 3 ? 25 : 45; }
    return b;
  }

  function getLoadoutStats() {
    const sk = getEquippedSkin();
    const wpItem = getEquippedGearItem('weapon');
    const arItem = getEquippedGearItem('armor');
    const cpItem = getEquippedGearItem('cape');
    const bsItem = getEquippedGearItem('booster');
    const wp = getEquippedWeapon();
    const ar = getEquippedArmor();
    const cp = getEquippedCape();
    const bs = getEquippedBooster();

    const coreRk = getEffectiveSkillRank('core_se');
    const bDmgRk = getEffectiveSkillRank('b_dmg');
    const bCritRk = getEffectiveSkillRank('b_crit');
    const bCdmgRk = getEffectiveSkillRank('b_cdmg');
    const bRageRk = getEffectiveSkillRank('b_rage');
    const oChargeRk = getEffectiveSkillRank('o_charge');
    const oPowerRk = getEffectiveSkillRank('o_power');
    const oSentryRk = getEffectiveSkillRank('o_sentry');
    const oStartRk = getEffectiveSkillRank('o_start');
    const lHpRk = getEffectiveSkillRank('l_hp');
    const lDefRk = getEffectiveSkillRank('l_def');
    const lExpRk = getEffectiveSkillRank('l_exp');
    const lLootRk = getEffectiveSkillRank('l_loot');
    const bPierceRk = getEffectiveSkillRank('b_pierce');
    const oRoverRk = getEffectiveSkillRank('o_rover');
    const lSquadRk = getEffectiveSkillRank('l_squad');
    const xCyberRk = getEffectiveSkillRank('x_cyber');
    const xAegisRk = getEffectiveSkillRank('x_aegis');
    const apexRk = getEffectiveSkillRank('apex_superearth');

    // Wing Mastery Milestones (5 pts / 10 pts)
    const bPts = getBranchRanks('ballistics');
    const oPts = getBranchRanks('orbital');
    const lPts = getBranchRanks('logistics');
    const apexMult = apexRk > 0 ? 1.15 : 1.0;

    const wpRar = getRarityDef(wpItem ? wpItem.rarity : 'common');
    const arRar = getRarityDef(arItem ? arItem.rarity : 'common');
    const cpRar = getRarityDef(cpItem ? cpItem.rarity : 'common');
    const bsRar = getRarityDef(bsItem ? bsItem.rarity : 'common');

    const wpMult = (1 + getSlotLevel('weapon') * 0.12) * wpRar.mult;
    const arMult = (1 + getSlotLevel('armor') * 0.12) * arRar.mult;
    const cpMult = (1 + getSlotLevel('cape') * 0.12) * cpRar.mult;
    const bsMult = (1 + getSlotLevel('booster') * 0.12) * bsRar.mult;

    const perks = [wpItem, arItem, cpItem, bsItem].reduce((acc, it) => {
      const p = getGearPerkBonuses(it);
      Object.keys(acc).forEach(k => { acc[k] += p[k]; });
      return acc;
    }, { atkPct: 0, hpPct: 0, def: 0, spd: 0, crit: 0, critDmg: 0, stratPower: 0, chargePct: 0, ragePct: 0, startShield: 0, startCharge: 0, lootPct: 0, expPct: 0, shred: 0, waveHeal: 0 });

    const dmgMult = (1 + coreRk * 0.08 + bDmgRk * 0.12 + bCdmgRk * 0.08 + bPierceRk * 0.10 + (bPts >= 10 ? 0.12 : 0) + (bs.atkPct || 0) * bsMult + perks.atkPct)
      * (ar.id === 'arm_exo' ? 1.10 : 1) * apexMult;
    const atk = Math.round((Math.round(wp.atk * wpMult) + sk.bonusAtk) * dmgMult);
    const hpPctMult = (1 + (bs.hpPct || 0) * bsMult + perks.hpPct) * apexMult;
    const maxHp = Math.round((Math.round(ar.hp * arMult) + sk.bonusHp + coreRk * 15 + lHpRk * 25 + (lPts >= 5 ? 20 : 0)) * hpPctMult);
    const def = Math.round((Math.round(ar.def * arMult) + Math.round((bs.def || 0) * bsMult) + lDefRk * 3 + perks.def) * apexMult);
    const critChance = Math.min(0.92, wp.crit * (1 + getSlotLevel('weapon') * 0.04) * (1 + wpRar.rank * 0.08) + sk.bonusCrit + cp.crit * (1 + getSlotLevel('cape') * 0.06) * (1 + cpRar.rank * 0.12) + (bs.crit || 0) * (1 + bsRar.rank * 0.12) + bCritRk * 0.07 + xCyberRk * 0.08 + perks.crit);
    const critMult = 1.75 + bCdmgRk * 0.25 + (bPts >= 5 ? 0.15 : 0) + (bs.critDmg || 0) * bsMult + perks.critDmg;
    const expMult = sk.expMult * cp.expMult * (bs.expMult || 1) * (1 + lExpRk * 0.15 + perks.expPct);
    const stratPower = 1 + oPowerRk * 0.20 + (getEffectiveSkillRank('k_orbital') > 0 ? 0.25 : 0) + (oPts >= 5 ? 0.15 : 0) + (cp.stratBonus || 0) * cpRar.mult + perks.stratPower;
    const chargeMult = (1 + oChargeRk * 0.12 + perks.chargePct) * (wp.id === 'scorcher' ? 1.3 : 1) * sk.rageMult;
    const rageMult = sk.rageMult * (1 + bRageRk * 0.15 + (cp.rageBonus || 0) + (bs.rageBonus || 0) + perks.ragePct);
    const startShield = Math.round((ar.id === 'arm_hero' ? 18 : 0) * arRar.mult + (cp.id === 'cape_bast' ? 22 : 0) * cpRar.mult + (bs.startShield || 0) * bsMult + lDefRk * 16 + perks.startShield);
    const startCharge = Math.min(0.95, oStartRk * 0.25 + perks.startCharge);
    const lootMult = 1 + lLootRk * 0.25 + (bs.lootBonus || 0) * (1 + bsRar.rank * 0.15) + perks.lootPct;

    const skinSpd = sk.id === 'arc' ? 25 : (sk.id === 'pyro' ? 15 : (sk.id === 'medic' ? 10 : 0));
    const gearSpd = Math.round((wp.spdBonus || 0) + (ar.spdBonus || 0) + (cp.spdBonus || 0) + (bs.spdBonus || 0) * (1 + bsRar.rank * 0.15) + perks.spd);
    const spd = Math.round((100 + skinSpd + gearSpd + bCritRk * 15 + lExpRk * 25 + xAegisRk * 18 + (lPts >= 10 ? 15 : 0)) * apexMult);

    const sentryHpMult = 1 + oSentryRk * 0.40;
    const sentryAtkMult = 1 + oSentryRk * 0.30 + oRoverRk * 0.25 + (oPts >= 5 ? 0.15 : 0);
    const sentrySpdBonus = oSentryRk * 25 + oRoverRk * 15;
    const armorShredBonus = bPierceRk * 0.22 + (bPts >= 10 ? 0.15 : 0) + (wp.id === 'dominator' ? 0.25 : 0) + (bs.shred || 0) + perks.shred;
    const droneAtkMult = 1 + oRoverRk * 0.25 + (oPts >= 5 ? 0.15 : 0);
    const droneSpdBonus = oRoverRk * 15;
    const seafPowerMult = 1 + lSquadRk * 0.30 + (lPts >= 10 ? 0.25 : 0);
    const diveShieldMult = 1 + lSquadRk * 0.25 + (lPts >= 5 ? 0.20 : 0);
    const waveHeal = Math.round((ar.waveHeal || 0) * arRar.mult + (bs.waveHeal || 0) * bsRar.mult + perks.waveHeal);

    return {
      atk, maxHp, def, spd, critChance, critMult, expMult, stratPower, chargeMult, rageMult,
      startShield, startCharge, lootMult, sentryHpMult, sentryAtkMult, sentrySpdBonus,
      armorShredBonus, droneAtkMult, droneSpdBonus, seafPowerMult, diveShieldMult, waveHeal,
      stratCritChance: xCyberRk * 0.25,
      stratShieldGain: xAegisRk * 18,
      startWaveRage: oPts >= 10 ? 25 : 0,
      hasApex: apexRk > 0,
      hasOverdrive: getEffectiveSkillRank('k_overdrive') > 0,
      hasOrbitalProto: getEffectiveSkillRank('k_orbital') > 0,
      hasUndying: getEffectiveSkillRank('k_undying') > 0,
      skin: sk, weapon: wp, armor: ar, cape: cp, booster: bs,
      equippedItems: { weapon: wpItem, armor: arItem, cape: cpItem, booster: bsItem }
    };
  }

  function getCombatPower(stOpt) {
    const st = stOpt || getLoadoutStats();
    return Math.round(
      st.atk * 14 +
      st.maxHp * 2.2 +
      st.def * 18 +
      st.spd * 4 +
      st.critChance * 400 +
      (st.stratPower - 1) * 350 +
      (st.startShield || 0) * 3
    );
  }

  function previewLoadoutWith(category, id) {
    const keyMap = { skins: 'equippedSkin', weapons: 'equippedWeapon', armors: 'equippedArmor', capes: 'equippedCape' };
    const k = keyMap[category];
    if (!k) return getLoadoutStats();
    const prev = save[k];
    save[k] = id;
    const stats = getLoadoutStats();
    save[k] = prev;
    return stats;
  }

  function canAffordUnlock(item) {
    if (!item) return { ok: false, costLabel: '', reason: 'Unknown' };
    const req = item.costReq || 0;
    const smp = item.costSmp || 0;
    const rare = item.costRare || 0;
    const sup = item.costSuper || 0;
    const parts = [];
    if (req > 0) parts.push(req + 'R');
    if (smp > 0) parts.push(smp + '🟢');
    if (rare > 0) parts.push(rare + '🟠');
    if (sup > 0) parts.push(sup + '🟣');
    const costLabel = parts.join(' ');
    if ((save.req || 0) < req) return { ok: false, costLabel, reason: 'Need ' + req + 'R' };
    if ((save.samples || 0) < smp) return { ok: false, costLabel, reason: 'Need ' + smp + '🟢' };
    if ((save.samplesRare || 0) < rare) return { ok: false, costLabel, reason: 'Need ' + rare + '🟠 (Stg 3+)' };
    if ((save.samplesSuper || 0) < sup) return { ok: false, costLabel, reason: 'Need ' + sup + '🟣 (Stg 6+)' };
    return { ok: true, costLabel, reason: '' };
  }

  function buyOrEquip(category, id) {
    const map = {
      skins:      { list: window.HD_DATA.SKINS,   unlocked: 'unlockedSkins',   equipped: 'equippedSkin' },
      weapons:    { list: window.HD_DATA.WEAPONS, unlocked: 'unlockedWeapons', equipped: 'equippedWeapon' },
      armors:     { list: window.HD_DATA.ARMORS,  unlocked: 'unlockedArmors',  equipped: 'equippedArmor' },
      capes:      { list: window.HD_DATA.CAPES,   unlocked: 'unlockedCapes',   equipped: 'equippedCape' }
    };
    const cfg = map[category];
    if (!cfg) return false;
    const item = cfg.list.find(x => x.id === id);
    if (!item) return false;
    if (!save[cfg.unlocked].includes(id)) {
      const check = canAffordUnlock(item);
      if (!check.ok) return false;
      save.req -= (item.costReq || 0);
      save.samples = Math.max(0, (save.samples || 0) - (item.costSmp || 0));
      save.samplesRare = Math.max(0, (save.samplesRare || 0) - (item.costRare || 0));
      save.samplesSuper = Math.max(0, (save.samplesSuper || 0) - (item.costSuper || 0));
      save[cfg.unlocked].push(id);
    }
    save[cfg.equipped] = id;
    persist();
    return true;
  }

  function buyOrToggleStratagem(id) {
    const s = window.HD_DATA.STRATAGEMS.find(x => x.id === id);
    if (!s) return false;
    if (!save.unlockedStratagems.includes(id)) {
      const check = canAffordUnlock(s);
      if (!check.ok) return false;
      save.req -= (s.costReq || 0);
      save.samples = Math.max(0, (save.samples || 0) - (s.costSmp || 0));
      save.samplesRare = Math.max(0, (save.samplesRare || 0) - (s.costRare || 0));
      save.samplesSuper = Math.max(0, (save.samplesSuper || 0) - (s.costSuper || 0));
      save.unlockedStratagems.push(id);
    }
    const idx = save.equippedStratagems.indexOf(id);
    if (idx >= 0) {
      if (save.equippedStratagems.length > 1) save.equippedStratagems.splice(idx, 1);
    } else {
      if (save.equippedStratagems.length >= 4) save.equippedStratagems.shift();
      save.equippedStratagems.push(id);
    }
    persist();
    return true;
  }

  function setStratMode(mode) { save.stratMode = mode === 'tap' ? 'tap' : 'auto'; persist(); }
  function toggleSpeed() { save.speed = save.speed === 1 ? 2 : (save.speed === 2 ? 3 : 1); persist(); return save.speed; }
  function getDifficulty() {
    const list = (window.HD_DATA && window.HD_DATA.DIFFICULTIES) || [];
    return list.find(d => d.id === save.difficulty) || list[0] || { id: 'cadet', name: 'CADET', hpMult: 1, atkMult: 1, lootMult: 1, expMult: 1, color: '#34d399' };
  }
  function setDifficulty(id) {
    if (window.HD_DATA.DIFFICULTIES.some(d => d.id === id)) {
      save.difficulty = id;
      persist();
    }
  }

  function getGameMode() { return save.gameMode || 'campaign'; }
  function setGameMode(m) {
    if (['campaign', 'endless', 'daily'].includes(m)) {
      save.gameMode = m;
      persist();
    }
  }

  function getGearLevel(id) { return (save.gearLevels && save.gearLevels[id]) || 0; }
  function getGearUpgradeCost(id) {
    const lv = getGearLevel(id);
    const req = 75 + lv * 55;
    if (lv < 4) {
      return { req, smp: 2 + lv * 2, rare: 0, super: 0, tierHint: 'Common', maxed: false };
    } else if (lv < 7) {
      return { req, smp: 6 + (lv - 4) * 2, rare: 2 + (lv - 4) * 2, super: 0, tierHint: 'Rare (Stg 3+/HARD)', maxed: false };
    } else {
      return { req, smp: 0, rare: 5 + (lv - 7) * 2, super: 2 + (lv - 7), tierHint: 'Super (Stg 6+/HD)', maxed: lv >= 10 };
    }
  }
  function upgradeGear(id) {
    const lv = getGearLevel(id);
    if (lv >= 10) return false;
    const cost = getGearUpgradeCost(id);
    if (save.req < cost.req || save.samples < cost.smp || (save.samplesRare || 0) < cost.rare || (save.samplesSuper || 0) < cost.super) return false;
    save.req -= cost.req;
    save.samples -= cost.smp;
    save.samplesRare = Math.max(0, (save.samplesRare || 0) - cost.rare);
    save.samplesSuper = Math.max(0, (save.samplesSuper || 0) - cost.super);
    save.gearLevels[id] = lv + 1;
    persist();
    return true;
  }

  function getStageSampleDrops(stage, diffOpt) {
    const st = stage || window.HD_DATA.STAGES[0];
    const diff = diffOpt || getDifficulty();
    const lv = st.level || 1;
    const common = Math.round(st.sampleReward * diff.lootMult);
    const baseRare = [0, 0, 3, 5, 7, 9, 12, 16][Math.min(7, lv - 1)] || 0;
    const diffRareBonus = diff.id === 'helldive' ? 4 : (diff.id === 'hard' ? 2 : 0);
    const rare = (baseRare > 0 || diffRareBonus > 0) ? Math.max(1, Math.round((baseRare + diffRareBonus) * (diff.id === 'cadet' ? 1 : 1.15))) : 0;
    const baseSuper = [0, 0, 0, 0, 0, 2, 4, 6][Math.min(7, lv - 1)] || 0;
    const diffSuperBonus = (diff.id === 'helldive' && lv >= 3) ? 2 : 0;
    const sup = (baseSuper > 0 || diffSuperBonus > 0) ? Math.max(1, Math.round((baseSuper + diffSuperBonus) * (diff.id === 'helldive' ? 1.25 : 1))) : 0;
    return { common, rare, super: sup };
  }

  // ==================== GACHA SUPPLY CRATES & MOBILE EQUIPMENT SYSTEM (v0.9.24) ====================
  function getStageCrateDrops(stage, diffOpt) {
    const st = stage || window.HD_DATA.STAGES[0];
    const diff = diffOpt || getDifficulty();
    const lv = st.level || 1;
    let std = 1;
    let sup = 0;
    let supChance = 0;
    if (diff.id === 'helldive') {
      std = lv >= 5 ? 2 : 1;
      sup = lv >= 8 ? 2 : 1;
    } else if (diff.id === 'hard') {
      std = lv >= 6 ? 2 : 1;
      if (lv >= 3) sup = 1;
      else supChance = 0.30;
    } else {
      if (lv >= 6) sup = 1;
      else if (lv >= 3) supChance = 0.35;
    }
    return { std, super: sup, supChance };
  }

  function getSlotUpgradeCost(slot) {
    const lv = getSlotLevel(slot);
    if (lv < 3) {
      return { req: 220 + lv * 180, smp: 6 + lv * 4, rare: 0, super: 0, tierHint: 'Basic · Common', maxed: false };
    } else if (lv < 6) {
      const k = lv - 3;
      return { req: 950 + k * 450, smp: 16 + k * 4, rare: 4 + k * 3, super: 0, tierHint: 'Tactical · Rare (Stg 3+/HARD)', maxed: false };
    } else {
      const k = lv - 6;
      return { req: 2600 + k * 850, smp: 0, rare: 14 + k * 4, super: 4 + k * 3, tierHint: 'Expert · Super (Stg 6+/HD)', maxed: lv >= 10 };
    }
  }

  function upgradeSlot(slot) {
    const lv = getSlotLevel(slot);
    if (lv >= 10) return false;
    const cost = getSlotUpgradeCost(slot);
    if (save.req < cost.req || save.samples < cost.smp || (save.samplesRare || 0) < cost.rare || (save.samplesSuper || 0) < cost.super) return false;
    save.req -= cost.req;
    save.samples -= cost.smp;
    save.samplesRare = Math.max(0, (save.samplesRare || 0) - cost.rare);
    save.samplesSuper = Math.max(0, (save.samplesSuper || 0) - cost.super);
    save.slotLevels[slot] = lv + 1;
    persist();
    return true;
  }

  function previewLoadoutWithGearUid(uid) {
    const item = getGearItem(uid);
    if (!item) return getLoadoutStats();
    const prevUid = save.equippedGearUid[item.slot];
    save.equippedGearUid[item.slot] = uid;
    const st = getLoadoutStats();
    save.equippedGearUid[item.slot] = prevUid;
    return st;
  }

  function equipGearUid(uid) {
    const item = getGearItem(uid);
    if (!item) return false;
    save.equippedGearUid[item.slot] = uid;
    if (item.slot === 'weapon') save.equippedWeapon = item.templateId;
    else if (item.slot === 'armor') save.equippedArmor = item.templateId;
    else if (item.slot === 'cape') save.equippedCape = item.templateId;
    persist();
    return true;
  }

  function autoEquipBest() {
    let changed = false;
    ['weapon', 'armor', 'cape', 'booster'].forEach(slot => {
      const candidates = (save.gearBag || []).filter(g => g.slot === slot);
      if (candidates.length === 0) return;
      let bestUid = save.equippedGearUid[slot];
      let bestCp = getCombatPower();
      candidates.forEach(g => {
        const cp = getCombatPower(previewLoadoutWithGearUid(g.uid));
        if (cp > bestCp) { bestCp = cp; bestUid = g.uid; }
      });
      if (bestUid && bestUid !== save.equippedGearUid[slot]) {
        equipGearUid(bestUid);
        changed = true;
      }
    });
    return changed;
  }

  function getMergeMaterials(uid) {
    const item = getGearItem(uid);
    if (!item) return [];
    const rar = getRarityDef(item.rarity);
    if (rar.rank >= 4) return [];
    return (save.gearBag || []).filter(g =>
      g.uid !== uid &&
      g.slot === item.slot &&
      g.rarity === item.rarity &&
      save.equippedGearUid[g.slot] !== g.uid
    );
  }

  function canMergeGear(uid) {
    return getMergeMaterials(uid).length >= 2;
  }

  function mergeGear(uid) {
    const item = getGearItem(uid);
    if (!item) return null;
    const rar = getRarityDef(item.rarity);
    if (rar.rank >= 4) return null;
    const mats = getMergeMaterials(uid);
    if (mats.length < 2) return null;
    const nextRar = window.HD_DATA.RARITIES.find(r => r.rank === rar.rank + 1);
    if (!nextRar) return null;
    const consumeUids = [mats[0].uid, mats[1].uid];
    save.gearBag = save.gearBag.filter(g => !consumeUids.includes(g.uid));
    item.rarity = nextRar.id;
    persist();
    return { item, nextRar };
  }

  function mergeAllGear() {
    let count = 0;
    ['common', 'rare'].forEach(rarId => {
      ['weapon', 'armor', 'cape', 'booster'].forEach(slot => {
        let safety = 50;
        while (safety-- > 0) {
          const stack = (save.gearBag || []).filter(g => g.slot === slot && g.rarity === rarId);
          if (stack.length < 3) break;
          const base = stack.find(g => save.equippedGearUid[slot] === g.uid) || stack[0];
          const res = mergeGear(base.uid);
          if (!res) break;
          count++;
        }
      });
    });
    return count;
  }

  function salvageGear(uid) {
    const item = getGearItem(uid);
    if (!item) return null;
    if (save.equippedGearUid[item.slot] === uid) return null;
    const rar = getRarityDef(item.rarity);
    save.gearBag = save.gearBag.filter(g => g.uid !== uid);
    save.req += rar.salvageReq;
    save.samples += rar.salvageSmp;
    save.samplesRare = (save.samplesRare || 0) + rar.salvageRare;
    save.samplesSuper = (save.samplesSuper || 0) + rar.salvageSuper;
    persist();
    return { req: rar.salvageReq, smp: rar.salvageSmp, rare: rar.salvageRare, super: rar.salvageSuper };
  }

  function rollSingleCrateItem(crateType) {
    const cfg = (window.HD_DATA.CRATES && window.HD_DATA.CRATES[crateType]) || window.HD_DATA.CRATES.std;
    save.pity[crateType] = (save.pity[crateType] || 0) + 1;
    let rarityId = 'common';
    if (save.pity[crateType] >= cfg.pityEvery) {
      rarityId = cfg.pityMinRarity;
      save.pity[crateType] = 0;
    } else {
      const r = Math.random();
      let acc = 0;
      const order = ['mythic', 'legendary', 'epic', 'rare', 'common'];
      for (let i = 0; i < order.length; i++) {
        const k = order[i];
        acc += cfg.rates[k] || 0;
        if (r <= acc) { rarityId = k; break; }
      }
      const minRank = getRarityDef(cfg.pityMinRarity).rank;
      if (getRarityDef(rarityId).rank >= minRank) save.pity[crateType] = 0;
    }
    const slots = ['weapon', 'armor', 'cape', 'booster'];
    const slot = slots[Math.floor(Math.random() * slots.length)];
    const pool = getSlotTemplates(slot);
    const tpl = pool[Math.floor(Math.random() * pool.length)];
    const hadBefore = (save.gearBag || []).some(g => g.slot === slot && g.templateId === tpl.id && getRarityDef(g.rarity).rank >= getRarityDef(rarityId).rank);
    const uid = `g_${slot}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const item = { uid, slot, templateId: tpl.id, rarity: rarityId };
    save.gearBag.push(item);
    save.totalCratesOpened = (save.totalCratesOpened || 0) + 1;
    const curCp = getCombatPower();
    const newCp = getCombatPower(previewLoadoutWithGearUid(uid));
    return {
      item,
      tpl,
      rarityDef: getRarityDef(rarityId),
      isNew: !hadBefore,
      cpDiff: newCp - curCp
    };
  }

  function openCrate(crateType, countOpt) {
    const avail = (save.boxes && save.boxes[crateType]) || 0;
    const count = Math.min(avail, Math.max(1, countOpt || 1));
    if (count <= 0) return [];
    save.boxes[crateType] -= count;
    const pulls = [];
    for (let i = 0; i < count; i++) {
      pulls.push(rollSingleCrateItem(crateType));
    }
    pulls.sort((a, b) => b.rarityDef.rank - a.rarityDef.rank);
    persist();
    return pulls;
  }

  function buyCrateWithReq(crateType) {
    const cfg = window.HD_DATA.CRATES && window.HD_DATA.CRATES[crateType];
    if (!cfg || save.req < cfg.costReq) return false;
    save.req -= cfg.costReq;
    save.boxes[crateType] = (save.boxes[crateType] || 0) + 1;
    persist();
    return true;
  }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function makeSeededRng(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function() {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getDailyInfo() {
    const key = getTodayKey();
    const rng = makeSeededRng('HD_DAILY_' + key);
    const stages = window.HD_DATA.STAGES;
    const muts = window.HD_DATA.DAILY_MUTATORS || [];
    const st = stages[Math.floor(rng() * Math.min(6, stages.length))];
    const mut = muts[Math.floor(rng() * muts.length)] || muts[0];
    return {
      dateKey: key,
      stage: st,
      mutator: mut,
      cleared: save.dailyClearedDate === key,
      bonusReq: 250,
      bonusSmp: 15
    };
  }

  function buildEndlessWave(waveNum) {
    const isBoss = waveNum % 3 === 0;
    const hpScale = 1 + (waveNum - 1) * 0.24 + (waveNum > 10 ? (waveNum - 10) * 0.18 : 0);
    const atkScale = 1 + (waveNum - 1) * 0.14;
    const poolNorm = [
      { name: 'Scavenger', sprite: 'bug_scavenger', spd: 90, hp: 95, atk: 12, exp: 22 },
      { name: 'Hunter', sprite: 'bug_hunter', spd: 130, hp: 135, atk: 16, exp: 30 },
      { name: 'Trooper', sprite: 'bot_trooper', spd: 95, hp: 145, atk: 17, exp: 28 },
      { name: 'Bile Guard', sprite: 'bug_heavy', spd: 60, hp: 255, atk: 21, exp: 46 },
      { name: 'Heavy Hulk', sprite: 'bot_heavy', spd: 35, hp: 310, atk: 24, exp: 54 }
    ];
    const poolBoss = [
      { name: 'Endless Titan', sprite: 'boss_titan', spd: 50, hp: 520, atk: 30, exp: 95, isBoss: true },
      { name: 'Endless Strider', sprite: 'boss_strider', spd: 40, hp: 580, atk: 32, exp: 105, isBoss: true }
    ];
    const units = [];
    if (isBoss) {
      const b = poolBoss[(Math.floor(waveNum / 3) - 1) % poolBoss.length];
      units.push({ ...b, hp: Math.round(b.hp * hpScale), atk: Math.round(b.atk * atkScale), exp: Math.round(b.exp * (1 + waveNum * 0.08)) });
      if (waveNum >= 6) {
        const esc = poolNorm[waveNum % poolNorm.length];
        units.push({ ...esc, hp: Math.round(esc.hp * hpScale * 0.75), atk: Math.round(esc.atk * atkScale * 0.85), exp: Math.round(esc.exp * (1 + waveNum * 0.06)) });
      }
    } else {
      const count = waveNum >= 7 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const u = poolNorm[(waveNum + i) % poolNorm.length];
        units.push({ ...u, hp: Math.round(u.hp * hpScale), atk: Math.round(u.atk * atkScale), exp: Math.round(u.exp * (1 + waveNum * 0.07)) });
      }
    }
    return {
      name: isBoss ? `ENDLESS BOSS · WAVE ${waveNum}` : `ENDLESS WAVE ${waveNum}`,
      rewardReq: Math.round((22 + waveNum * 8) * (isBoss ? 1.8 : 1)),
      rewardSmp: Math.max(1, Math.round((1 + Math.floor(waveNum / 3)) * (isBoss ? 2 : 1))),
      isBoss,
      isEndless: true,
      units
    };
  }

  function getMissionsStatus() {
    const cp = getCombatPower();
    return (window.HD_DATA.MISSIONS || []).map(m => {
      const done = !!m.check(save, cp);
      const claimed = (save.claimedMissions || []).includes(m.id);
      return { ...m, done, claimed, claimable: done && !claimed };
    });
  }

  function hasClaimableMissions() {
    return getMissionsStatus().some(m => m.claimable);
  }

  function claimMission(id) {
    const list = getMissionsStatus();
    const m = list.find(x => x.id === id);
    if (!m || !m.claimable) return false;
    save.claimedMissions.push(id);
    save.req += m.reqReward;
    save.samples += m.smpReward;
    persist();
    return true;
  }

  function buildShareSummary() {
    if (!run) return '';
    const cp = getCombatPower();
    const syns = getActiveSynergies().map(s => s.name.split(' ')[0]).join(' + ');
    const modeTxt = run.mode === 'endless'
      ? `♾️ ENDLESS WAVE ${run.endlessWave}`
      : (run.mode === 'daily'
        ? `📅 DAILY OP (${run.dailyDate}) ${run.victory ? 'CLEARED!' : `DAY ${run.day}/${run.maxDays}`}`
        : `🪐 STAGE ${run.stage.level} [${run.difficulty.name}] ${run.victory ? 'CLEARED!' : `DAY ${run.day}/${run.maxDays}`}`);
    return [
      `🪖 HELLDIVER GO!`,
      `${modeTxt}`,
      `⚡ CP ${cp} | LV.${run.level} | ${run.skin.name}`,
      syns ? `🔥 SYNERGIES: ${syns}` : `🎯 REQ +${run.earnedReq} | SMP +${run.earnedSamples}`,
      `Play free: https://raymondkortt-art.github.io/helldiver-go/`
    ].join('\n');
  }
  // ==================== v0.9.25 RETENTION: AUTO-MARCH & ROULETTE ====================
  function getHighestUnlockedStage() {
    const stages = window.HD_DATA.STAGES || [];
    let best = stages[0];
    for (let i = 0; i < stages.length; i++) {
      if (isStageUnlocked(stages[i])) best = stages[i];
    }
    return best;
  }

  function toggleAutoMarch() {
    save.autoMarch = !save.autoMarch;
    persist();
    return save.autoMarch;
  }



  function spinOrbitalRoulette() {
    if (!run || run.ended) return null;
    const prizes = window.HD_DATA.ROULETTE_PRIZES || [];
    if (prizes.length === 0) return null;
    const weights = [0.10, 0.18, 0.22, 0.18, 0.14, 0.18];
    let r = Math.random();
    let idx = prizes.length - 1;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) { idx = i; break; }
    }
    const p = prizes[idx];
    let leveled = false;
    if (p.id === 'r_supbox') {
      run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
    } else if (p.id === 'r_atk') {
      applyEventAtk(0.15);
    } else if (p.id === 'r_stdbox') {
      run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
    } else if (p.id === 'r_aegis') {
      healPlayer(Math.round(run.maxHp * 0.60));
      run.shield += 45;
    } else if (p.id === 'r_levelup') {
      run.level += 1;
      run.pendingLevelUps += 1;
      run.mythicBonusDrafts = (run.mythicBonusDrafts || 0) + 1;
      leveled = true;
    } else if (p.id === 'r_loot') {
      run.earnedReq += 120;
      run.earnedSamples += 5;
    }
    run.pendingRoulette = false;
    run.feed.push({
      day: run.day,
      type: 'victory',
      title: `🎡 ROULETTE: ${p.label}!`,
      text: p.desc
    });
    saveRunSnapshot();
    return { index: idx, prize: p, leveled };
  }

  function selectStage(id) { save.selectedStage = id; persist(); }
  function isStageUnlocked(st) { return !st.unlockReq || save.clearedStages.includes(st.unlockReq); }
  function isStageCleared(st) { return save.clearedStages.includes(st.id); }

  function livingEnemies() {
    if (!run) return [];
    return run.enemies.filter(e => e.hp > 0).sort((a, b) => a.laneX - b.laneX);
  }

  function getLockedTarget() {
    if (!run || run.lockedTargetUid == null) return null;
    const found = run.enemies.find(e => e.uid === run.lockedTargetUid && e.hp > 0);
    if (!found) {
      run.lockedTargetUid = null;
      return null;
    }
    return found;
  }

  function getPrimaryTarget() {
    const locked = getLockedTarget();
    if (locked) return locked;
    const alive = livingEnemies();
    return alive[0] || null;
  }

  function setLockedTarget(uid) {
    if (!run || run.phase !== 'combat') return null;
    if (uid == null || run.lockedTargetUid === uid) {
      run.lockedTargetUid = null;
      saveRunSnapshot();
      return null;
    }
    const found = run.enemies.find(e => e.uid === uid && e.hp > 0);
    if (!found) {
      run.lockedTargetUid = null;
      return null;
    }
    run.lockedTargetUid = found.uid;
    saveRunSnapshot();
    return found;
  }

  function cycleLockedTarget() {
    if (!run || run.phase !== 'combat') return null;
    const alive = livingEnemies();
    if (alive.length === 0) { run.lockedTargetUid = null; return null; }
    if (alive.length === 1) {
      run.lockedTargetUid = run.lockedTargetUid === alive[0].uid ? null : alive[0].uid;
      saveRunSnapshot();
      return getLockedTarget();
    }
    const curIdx = alive.findIndex(e => e.uid === run.lockedTargetUid);
    const nextIdx = (curIdx + 1) % alive.length;
    run.lockedTargetUid = alive[nextIdx].uid;
    saveRunSnapshot();
    return alive[nextIdx];
  }

  function getSupportWeaponDef(id) {
    if (!id || !window.HD_DATA || !window.HD_DATA.SUPPORT_WEAPONS) return null;
    return window.HD_DATA.SUPPORT_WEAPONS.find(w => w.id === id) || null;
  }

  function equipSupportWeapon(supportId) {
    const def = getSupportWeaponDef(supportId);
    if (!def || !run) return null;
    const maxAmmo = (def.maxAmmo || 5) + (run.supportAmmoBonus || 0);
    if (run.supportWeapon && run.supportWeapon.id === def.id) {
      const nextLv = Math.min(3, (run.supportWeapon.level || 1) + 1);
      const maxed = nextLv === run.supportWeapon.level;
      run.supportWeapon = { id: def.id, level: nextLv, ammo: maxAmmo, maxAmmo };
      return { def, level: nextLv, ammo: maxAmmo, maxAmmo, upgraded: true, maxed };
    }
    run.supportWeapon = { id: def.id, level: 1, ammo: maxAmmo, maxAmmo };
    return { def, level: 1, ammo: maxAmmo, maxAmmo, upgraded: false, maxed: false };
  }

  function refillSupplies(ammoAdd, stimAdd) {
    if (!run) return { ammoGained: 0, stimsGained: 0 };
    let ammoGained = 0;
    let stimsGained = 0;
    if (ammoAdd > 0 && run.supportWeapon) {
      const mx = run.supportWeapon.maxAmmo || ((getSupportWeaponDef(run.supportWeapon.id)?.maxAmmo || 5) + (run.supportAmmoBonus || 0));
      const before = run.supportWeapon.ammo ?? 0;
      run.supportWeapon.maxAmmo = mx;
      run.supportWeapon.ammo = Math.min(mx, before + ammoAdd);
      ammoGained = run.supportWeapon.ammo - before;
    }
    if (stimAdd > 0) {
      const maxS = run.maxStims || 4;
      const beforeS = run.stims ?? 0;
      run.stims = Math.min(maxS, beforeS + stimAdd);
      stimsGained = run.stims - beforeS;
    }
    return { ammoGained, stimsGained };
  }

  function fireSupportWeaponAction(curAtk, events, powerMultOpt) {
    if (!run || !run.supportWeapon) return null;
    const def = getSupportWeaponDef(run.supportWeapon.id);
    if (!def) return null;
    const alive = livingEnemies();
    if (alive.length === 0) return null;
    const lv = run.supportWeapon.level || 1;
    const lvMult = (1 + (lv - 1) * 0.22) * (powerMultOpt || 1);
    const baseDmg = Math.max(4, Math.round(curAtk * def.atkScale * lvMult * (0.94 + Math.random() * 0.12)));
    let targets = [];
    let mainDmg = baseDmg;
    let isCrit = false;

    if (def.mode === 'mg') {
      const t = getPrimaryTarget();
      if (t) {
        const hit = damageEnemy(t, baseDmg, { multiHit: true, ap: def.ap || 2, acc: def.acc || 0.86, src: 'support' }, events);
        mainDmg = hit.dmg;
        targets = [t];
      }
    } else if (def.mode === 'ac') {
      const t = getPrimaryTarget();
      if (t) {
        const hit = damageEnemy(t, baseDmg, { pierce: true, ap: def.ap || 3, acc: def.acc || 0.82, breaksArmor: true, canInterrupt: true, src: 'support' }, events);
        mainDmg = hit.dmg;
        targets = [t];
        const splash = Math.max(3, Math.round(curAtk * 0.16 * lvMult));
        alive.filter(e => e.uid !== t.uid && e.hp > 0).slice(0, 1).forEach(e => {
          damageEnemy(e, splash, { aoe: true, src: 'support' }, events);
          targets.push(e);
        });
      }
    } else if (def.mode === 'flame') {
      targets = alive.slice(0, 2);
      const burnAdd = Math.round((7 + lv * 3 + (run.stage.level || 1) * 2) * (run.skin.burnBonus || 1));
      targets.forEach(t => {
        damageEnemy(t, baseDmg, { aoe: true, isFire: true, ap: def.ap || 2, acc: def.acc || 0.96, src: 'support' }, events);
        if (t.hp > 0) t.burn = (t.burn || 0) + burnAdd;
      });
    } else if (def.mode === 'arc') {
      targets = alive.slice(0, 2);
      targets.forEach(t => {
        damageEnemy(t, baseDmg, { aoe: true, isArc: true, ap: def.ap || 3, trueStrike: true, src: 'support' }, events);
      });
    } else if (def.mode === 'rail') {
      const t = getPrimaryTarget();
      if (t) {
        isCrit = t.shield <= 0 && Math.random() < Math.min(0.85, (run.critChance || 0.1) + 0.20);
        const railRaw = Math.round(baseDmg * (isCrit ? (run.critMult || 1.75) : 1.0));
        const hit = damageEnemy(t, railRaw, { pierce: true, ap: def.ap || 3, acc: def.acc || 0.74, breaksArmor: true, canInterrupt: true, src: 'support', isCrit: true }, events);
        mainDmg = hit.dmg;
        targets = [t];
      }
    }

    if (targets.length > 0) {
      run.combo = (run.combo || 0) + 1;
      if (events) {
        events.push({
          type: 'supportFire',
          supportId: def.id,
          short: def.short,
          vfx: def.vfx,
          color: def.color,
          dmg: mainDmg,
          isCrit,
          target: targets[0],
          targets
        });
      }
    }
    return { def, dmg: mainDmg, targets };
  }

  // ==================== START STAGE RUN (1 STAGE = 1 LEVEL) ====================
  function getPlanetEffect(stageOrId) {
    const map = window.HD_DATA.PLANET_EFFECTS || {};
    if (!stageOrId) {
      if (run && run.planetEffect) return run.planetEffect;
      return map.ion_storm || null;
    }
    if (typeof stageOrId === 'string') {
      if (map[stageOrId]) return map[stageOrId];
      const stg = (window.HD_DATA.STAGES || []).find(s => s.id === stageOrId);
      return (stg && map[stg.planetEffect]) || map.ion_storm || null;
    }
    if (stageOrId.planetEffect && typeof stageOrId.planetEffect === 'object') return stageOrId.planetEffect;
    if (stageOrId.planetEffect && map[stageOrId.planetEffect]) return map[stageOrId.planetEffect];
    return map.ion_storm || null;
  }

  function startRun(stageId, modeOpt) {
    const mode = modeOpt || getGameMode();
    const daily = mode === 'daily' ? getDailyInfo() : null;
    const stage = daily
      ? daily.stage
      : (window.HD_DATA.STAGES.find(s => s.id === stageId) || window.HD_DATA.STAGES[0]);
    const diff = mode === 'campaign' ? getDifficulty() : window.HD_DATA.DIFFICULTIES[0];
    const st = getLoadoutStats();
    const mut = daily ? daily.mutator : null;
    const mpId = save.missionPassive || 'mp_hellpod';
    const stratExtraUses = mpId === 'mp_ammo' ? 1 : 0;
    const stratagems = save.equippedStratagems.map(id => {
      const def = window.HD_DATA.STRATAGEMS.find(s => s.id === id);
      const maxUses = (def.maxUses || 3) + stratExtraUses;
      return { def, charge: Math.round(def.maxCharge * st.startCharge), usesLeft: maxUses, maxUses };
    });
    const runRng = daily ? makeSeededRng('HD_RUN_' + daily.dateKey) : Math.random;
    const pEff = getPlanetEffect(stage);
    const peId = pEff ? pEff.id : '';
    const peAtkMult = (peId === 'acid_rain') ? 1.10 : 1.0;
    const peSpdDelta = (peId === 'extreme_cold') ? -15 : 0;
    const peCritBonus = (peId === 'meteor_storm') ? 0.15 : 0;
    const peChargeMult = (peId === 'ion_storm') ? 0.85 : (peId === 'extreme_cold' ? 1.15 : (peId === 'democratic_fervor' ? 1.25 : 1.0));
    const peStratBonus = (peId === 'extreme_cold') ? 0.22 : (peId === 'democratic_fervor' ? 0.20 : 0);
    const peSeafBonus = (peId === 'democratic_fervor') ? 0.25 : 0;

    run = {
      mode,
      planetEffect: pEff,
      dailyDate: daily ? daily.dateKey : '',
      mutator: mut,
      rng: runRng,
      endlessWave: 0,
      stage,
      difficulty: diff,
      planet: { id: stage.bgKey.replace('bg_', ''), name: mode === 'endless' ? 'ENDLESS DEFENSE' : stage.name, bgKey: stage.bgKey },
      skin: st.skin,
      weapon: st.weapon,
      armor: st.armor,
      cape: st.cape,
      baseAtk: Math.round(st.atk * (mut ? mut.atkMult : 1) * peAtkMult),
      atkMult: 1,
      def: st.def,
      spd: Math.max(40, st.spd + (mut ? (mut.spdBonus || 0) : 0) + peSpdDelta + (mpId === 'mp_stamina' ? 18 : 0)),
      sentryHpMult: st.sentryHpMult,
      sentryAtkMult: st.sentryAtkMult,
      sentrySpdBonus: st.sentrySpdBonus,
      sentry: null,
      seafSquad: null,
      guardDog: null,
      missionPassive: mpId,
      stims: mpId === 'mp_hellpod' ? 3 : 2,
      maxStims: 4,
      stimBuffTurns: 0,
      resupplyCd: 0,
      skillCds: {},
      supportAmmoBonus: mpId === 'mp_hellpod' ? 2 : 0,
      passiveDr: mpId === 'mp_vitality' ? 0.12 : 0,
      stimInfusion: mpId === 'mp_infusion',
      supportWeapon: { id: 'sw_mg43', level: 1, ammo: (mpId === 'mp_hellpod' || mpId === 'mp_ammo') ? 4 : 3, maxAmmo: (mpId === 'mp_hellpod' || mpId === 'mp_ammo') ? 8 : 6 },
      turnQueue: [],
      critChance: Math.min(0.95, st.critChance + peCritBonus + (mpId === 'mp_recon' ? 0.10 : 0)),
      critMult: st.critMult,
      armorShredBonus: st.armorShredBonus || 0,
      droneAtkMult: st.droneAtkMult || 1,
      droneSpdBonus: st.droneSpdBonus || 0,
      seafPowerMult: (st.seafPowerMult || 1) + peSeafBonus,
      diveShieldMult: st.diveShieldMult || 1,
      stratCritChance: st.stratCritChance || 0,
      stratShieldGain: st.stratShieldGain || 0,
      startWaveRage: st.startWaveRage || 0,
      hasApex: !!st.hasApex,
      hasOverdrive: st.hasOverdrive,
      hasOrbitalProto: st.hasOrbitalProto,
      undyingReady: st.hasUndying,
      playerTurnCount: 0,
      expMult: st.expMult * diff.expMult * (mpId === 'mp_stamina' ? 1.15 : 1),
      stratPower: st.stratPower + peStratBonus,
      chargeMult: st.chargeMult * peChargeMult * (mpId === 'mp_ammo' ? 1.15 : 1),
      rageMult: st.rageMult * (mut ? mut.rageMult : 1),
      startShield: st.startShield + (mut ? (mut.shieldBonus || 0) : 0),
      lootMult: st.lootMult * diff.lootMult * (mpId === 'mp_recon' ? 1.20 : 1),
      combo: 0,
      acidStacks: 0,
      diveCd: 0,
      bracing: false,
      draftRerolls: 1,
      awakenedSynergies: [],
      eventAtkBonus: 0,
      eventSpdBonus: 0,
      eventStratBonus: 0,
      eventCounts: {},
      dmgStats: { primary: 0, support: 0, stratagem: 0, skills: 0, allies: 0, maxHit: 0, hits: 0, crits: 0, dmgTaken: 0, turns: 0 },
      lastEventId: null,

      maxHp: Math.round(st.maxHp * (mut ? mut.hpMult : 1) * (mpId === 'mp_vitality' ? 1.15 : 1)),
      hp: Math.round(st.maxHp * (mut ? mut.hpMult : 1) * (mpId === 'mp_vitality' ? 1.15 : 1)),
      shield: st.startShield + (mut ? (mut.shieldBonus || 0) : 0),
      rage: 0,
      rageMax: 100,

      // EXP-driven Level-Up system!
      level: 1,
      exp: 0,
      expNext: 45,
      pendingLevelUps: st.hasApex ? 1 : 0,
      runSkills: {},

      day: 0,
      maxDays: mode === 'endless' ? 999 : stage.days,
      phase: 'adventure', // 'adventure' | 'combat'
      waveIdx: -1,
      waveDef: null,
      enemies: [],
      lockedTargetUid: null,
      activeEvent: null,
      nextRouteDay: 4 + Math.floor(runRng() * 3),
      pendingRoute: null,
      pendingCamp: null,
      pendingExtraction: false,
      holdoutActive: false,
      holdoutWave: 0,
      holdoutMaxWaves: 2,
      holdoutSuccess: false,
      holdoutFailed: false,
      holdoutSamplesLost: null,
      stratagems,
      waveHeal: st.waveHeal || 0,
      earnedReq: 0,
      earnedSamples: 0,
      earnedRare: 0,
      earnedSuper: 0,
      earnedBoxesStd: 0,
      earnedBoxesSuper: 0,
      ended: false,
      victory: false,
      feed: [
        { day: 0, type: 'info', title: mode === 'endless' ? 'ENDLESS HELLDIVE DEFENSE' : (mut ? `DAILY OP · ${mut.name}` : `STAGE ${stage.level} [${diff.name}]: ${stage.name.toUpperCase()}`), text: mode === 'endless' ? `Survive infinite escalating waves! Best Record: Wave ${save.bestEndlessWave || 0}.` : (mut ? `${mut.desc} Worldwide Daily Seed: ${daily.dateKey}` : `${st.skin.name} deployed! (${diff.lootMult}× Rewards) Hunt Build Synergies & Mythic skills!`) }
      ]
    };
    saveRunSnapshot();
    return run;
  }

  function gainExp(rawAmount) {
    if (!run || rawAmount <= 0) return { gained: 0, leveled: false };
    const gained = Math.max(1, Math.round(rawAmount * run.expMult));
    run.exp += gained;
    let leveled = false;
    while (run.exp >= run.expNext) {
      run.exp -= run.expNext;
      run.level += 1;
      run.expNext = Math.round(run.expNext * 1.32 + 16);
      run.pendingLevelUps += 1;
      leveled = true;
    }
    return { gained, leveled };
  }

  function getActiveSynergies() {
    if (!run) return [];
    return (window.HD_DATA.SYNERGIES || []).filter(syn => syn.req.every(id => (run.runSkills[id] || 0) > 0) && syn.req.reduce((sum, id) => sum + (run.runSkills[id] || 0), 0) >= 3);
  }

  function hasSynergy(synId) {
    if (!run) return false;
    const syn = (window.HD_DATA.SYNERGIES || []).find(s => s.id === synId);
    return !!(syn && syn.req.every(id => (run.runSkills[id] || 0) > 0));
  }

  function getSynergyMatchForSkill(skillId) {
    if (!run) return null;
    return (window.HD_DATA.SYNERGIES || []).find(syn =>
      syn.req.includes(skillId) &&
      !syn.req.every(id => (run.runSkills[id] || 0) > 0) &&
      syn.req.some(id => id !== skillId && (run.runSkills[id] || 0) > 0)
    ) || null;
  }

  const EVENT_ATK_CAP = 0.60;
  const EVENT_SPD_CAP = 45;
  const EVENT_STRAT_CAP = 0.45;

  function applyEventAtk(delta) {
    if (!run || delta <= 0) return { applied: 0, capped: false };
    const cur = run.eventAtkBonus || 0;
    const rem = Math.max(0, EVENT_ATK_CAP - cur);
    const add = Math.min(delta, rem);
    if (add > 0) {
      run.atkMult = Number((run.atkMult + add).toFixed(4));
      run.eventAtkBonus = Number((cur + add).toFixed(4));
    }
    if (add < delta) {
      run.earnedReq += 25;
      return { applied: add, capped: true };
    }
    return { applied: add, capped: false };
  }

  function applyEventSpd(delta) {
    if (!run || delta <= 0) return { applied: 0, capped: false };
    const cur = run.eventSpdBonus || 0;
    const rem = Math.max(0, EVENT_SPD_CAP - cur);
    const add = Math.min(delta, rem);
    if (add > 0) {
      run.spd += add;
      run.eventSpdBonus = cur + add;
    }
    if (add < delta) {
      run.earnedReq += 25;
      return { applied: add, capped: true };
    }
    return { applied: add, capped: false };
  }

  function applyEventStrat(delta) {
    if (!run || delta <= 0) return { applied: 0, capped: false };
    const cur = run.eventStratBonus || 0;
    const rem = Math.max(0, EVENT_STRAT_CAP - cur);
    const add = Math.min(delta, rem);
    if (add > 0) {
      run.stratPower = Number((run.stratPower + add).toFixed(4));
      run.eventStratBonus = Number((cur + add).toFixed(4));
    }
    if (add < delta) {
      run.earnedReq += 25;
      return { applied: add, capped: true };
    }
    return { applied: add, capped: false };
  }

  function getEffectiveRunAtk() {
    if (!run) return 0;
    const missingPct = Math.max(0, (run.maxHp - run.hp) / Math.max(1, run.maxHp)) * 100;
    const berserkMult = (run.runSkills.sk_berserk || 0) > 0 ? (1 + missingPct * 0.0075 * run.runSkills.sk_berserk) : 1;
    const comboMult = 1 + Math.min(0.30, (run.combo || 0) * 0.02);
    const stimAtkMult = (run.stimBuffTurns || 0) > 0 ? 1.25 : 1;
    return Math.round(run.baseAtk * run.atkMult * berserkMult * comboMult * stimAtkMult);
  }

  function getEffectiveRunSpd() {
    if (!run) return 100;
    const missingPct = Math.max(0, (run.maxHp - run.hp) / Math.max(1, run.maxHp)) * 100;
    const berserkSpd = (run.runSkills.sk_berserk || 0) > 0 ? Math.round(missingPct * 0.4 * run.runSkills.sk_berserk) : 0;
    return Math.min(300, run.spd + berserkSpd);
  }

  function healPlayer(amount) {
    if (!run || amount <= 0) return 0;
    if (run.planetEffect && run.planetEffect.id === 'toxic_spores') {
      amount = Math.max(1, Math.round(amount * 0.75));
    }
    const before = run.hp;
    const over = Math.max(0, (run.hp + amount) - run.maxHp);
    run.hp = Math.min(run.maxHp, run.hp + amount);
    if (over > 0 && hasSynergy('syn_immortal')) {
      const shCap = Math.round(run.maxHp * 0.35);
      run.shield = Math.min(shCap, run.shield + Math.round(over * 0.40));
    }
    return run.hp - before;
  }

  function buildLevelUpDrafts(isReroll) {
    if (run && !isReroll) run.draftRerolls = 1;
    const all = window.HD_DATA.LEVEL_UP_SKILLS.slice();
    const rfn = (run && run.rng) ? run.rng : Math.random;
    const isSpecialMythic = !!(run && !isReroll && (run.mythicBonusDrafts || 0) > 0);
    if (isSpecialMythic) run.mythicBonusDrafts -= 1;

    const pool = all.map(sk => {
      let w = sk.rarity === 'MYTHIC' ? 0.05 : (sk.rarity === 'SKILL' ? 0.45 : (sk.rarity === 'RARE' ? 0.72 : 1.60));
      if (sk.rarity !== 'MYTHIC' && getSynergyMatchForSkill(sk.id)) w *= 1.25;
      return { sk, w };
    });

    const picked = [];
    if (isSpecialMythic) {
      const mythics = pool.filter(x => x.sk.rarity === 'MYTHIC');
      if (mythics.length > 0) {
        const chosen = mythics[Math.floor(rfn() * mythics.length)];
        picked.push(chosen.sk);
        const rmIdx = pool.indexOf(chosen);
        if (rmIdx >= 0) pool.splice(rmIdx, 1);
      }
    }

    while (picked.length < 3 && pool.length > 0) {
      const totalW = pool.reduce((s, x) => s + x.w, 0);
      let roll = rfn() * totalW;
      let idx = 0;
      for (let i = 0; i < pool.length; i++) {
        roll -= pool[i].w;
        if (roll <= 0) { idx = i; break; }
      }
      picked.push(pool[idx].sk);
      pool.splice(idx, 1);
    }
    return picked;
  }

  function rerollLevelUpDrafts() {
    if (!run || (run.draftRerolls || 0) <= 0) return null;
    run.draftRerolls -= 1;
    return buildLevelUpDrafts(true);
  }

  function applyLevelUpSkill(skillId) {
    if (!run) return null;
    const sk = window.HD_DATA.LEVEL_UP_SKILLS.find(x => x.id === skillId);
    if (!sk) return null;
    run.runSkills[skillId] = (run.runSkills[skillId] || 0) + 1;
    if (run.pendingLevelUps > 0) run.pendingLevelUps -= 1;

    if (skillId === 'sk_atk') run.atkMult += 0.10;
    else if (skillId === 'sk_strat') { run.stratPower += 0.14; run.chargeMult += 0.10; }
    else if (skillId === 'sk_hp') { run.maxHp += 28; healPlayer(35); }
    else if (skillId === 'sk_rage') { run.rageMult += 0.25; }
    else if (skillId === 'sk_speed') { run.spd += 15; if (run.phase === 'combat') buildRoundQueue(); }
    else if (skillId === 'sk_crit_storm') { run.critChance = Math.min(0.90, run.critChance + 0.12); }
    else if (skillId === 'sk_thorns') { run.shield += 8; }

    run.feed.push({
      day: run.day,
      type: 'upgrade',
      title: `LV.${run.level} SKILL: ${sk.name}`,
      text: `${sk.desc} (Lv.${run.runSkills[skillId]})`
    });

    // Check newly awakened Build Synergies!
    getActiveSynergies().forEach(syn => {
      if (!run.awakenedSynergies.includes(syn.id)) {
        run.awakenedSynergies.push(syn.id);
        save.synergiesAwakened = (save.synergiesAwakened || 0) + 1;
        persist();
        run.feed.push({
          day: run.day,
          type: 'victory',
          title: `SYNERGY AWAKENED: ${syn.name}!`,
          text: syn.desc
        });
      }
    });
    saveRunSnapshot();
    return sk;
  }

  function getSpeedInitiatives(spd) {
    const s = Math.max(10, Math.round(spd || 100));
    const moves = s >= 150 ? 2 : 1;
    const out = [];
    for (let m = 0; m < moves; m++) {
      out.push(Number((s * Math.pow(0.5, m)).toFixed(1)));
    }
    return out;
  }

  function recruitSeafSoldier(bonusHeal) {
    if (!run) return null;
    const baseHp = Math.round(65 + run.stage.level * 22);
    const baseAtk = Math.round(Math.max(12, run.baseAtk * 0.42));
    if (!run.seafSquad || run.seafSquad.hp <= 0) {
      run.seafSquad = { count: 1, maxHp: baseHp, hp: baseHp, atk: baseAtk, spd: 95, hurtFrames: 0, fireFrames: 0 };
    } else if (run.seafSquad.count < 3) {
      run.seafSquad.count += 1;
      run.seafSquad.maxHp += baseHp;
      run.seafSquad.hp = Math.min(run.seafSquad.maxHp, run.seafSquad.hp + baseHp + (bonusHeal || 0));
    } else {
      run.seafSquad.atk = Math.round(run.seafSquad.atk * 1.25);
      run.seafSquad.hp = run.seafSquad.maxHp;
    }
    return run.seafSquad;
  }

  function deployOrOverchargeGuardDog(pwrOpt) {
    if (!run) return null;
    const baseAtk = Math.round(Math.max(16, run.baseAtk * 0.62) + (pwrOpt || 40) * 0.25);
    if (!run.guardDog) {
      run.guardDog = { level: 1, atk: baseAtk, spd: 140 + (run.droneSpdBonus || 0), fireFrames: 0 };
      if (run.phase === 'combat') buildRoundQueue();
      return { upgraded: false, dog: run.guardDog };
    }
    run.guardDog.level += 1;
    run.guardDog.atk = Math.round(run.guardDog.atk * 1.28);
    run.guardDog.spd = Math.min(250, run.guardDog.spd + 15);
    if (run.phase === 'combat') buildRoundQueue();
    return { upgraded: true, dog: run.guardDog };
  }

  function buildEliteWave() {
    const fac = run.stage.faction || 'TERMINIDS';
    const pool = (window.HD_DATA.ELITE_UNITS && window.HD_DATA.ELITE_UNITS[fac]) || window.HD_DATA.ELITE_UNITS.TERMINIDS;
    const rfn = run.rng || Math.random;
    const tpl = pool[Math.floor(rfn() * pool.length)];
    const lvScale = run.stage.level <= 1 ? 0.78 : (1 + (run.stage.level - 1) * 0.38);
    const escortPool = run.stage.waves[Math.min(2, run.stage.waves.length - 1)].units;
    const esc = escortPool[0];
    return {
      name: `★ ${tpl.name}`,
      rewardReq: Math.round(52 + run.stage.level * 24),
      rewardSmp: Math.max(3, 2 + run.stage.level),
      isBounty: true,
      isEliteWave: true,
      units: [
        { ...tpl, hp: Math.round(tpl.hp * lvScale), atk: Math.round(tpl.atk * (1 + (run.stage.level - 1) * 0.28)), exp: Math.round(tpl.exp * (1 + (run.stage.level - 1) * 0.22)), isElite: true },
        { ...esc, hp: Math.round(esc.hp * 0.85), atk: Math.round(esc.atk * 0.9) }
      ]
    };
  }

  function buildRouteFork() {
    const fac = (run && run.stage && run.stage.faction) || 'TERMINIDS';
    const lv = (run && run.stage && run.stage.level) || 1;
    const diffId = (run && run.difficulty && run.difficulty.id) || 'cadet';
    const raidThemes = {
      TERMINIDS: { title: '☠️ BUG NEST ASSAULT', desc: 'Storm a Stalker/Charger hive for high-grade Samples & a bonus Skill Draft.' },
      AUTOMATONS: { title: '☠️ FABRICATOR RAID', desc: 'Breach an Automaton heavy foundry for Rare/Super Samples & a bonus Skill Draft.' },
      ILLUMINATE: { title: '☠️ MONOLITH BREACH', desc: 'Ambush an Illuminate obelisk squad for Rare/Super Samples & a bonus Skill Draft.' },
    };
    const theme = raidThemes[fac] || raidThemes.TERMINIDS;
    const rareBonus = lv >= 6 || diffId === 'helldive' ? 4 : (lv >= 3 || diffId === 'hard' ? 3 : 2);
    const superBonus = lv >= 6 || diffId === 'helldive' ? 2 : (lv >= 4 || diffId === 'hard' ? 1 : 0);
    const reqBonus = lv >= 6 ? 95 : (lv >= 3 ? 75 : 55);
    return {
      day: run.day,
      raidTitle: theme.title,
      raidDesc: theme.desc,
      rareBonus,
      superBonus,
      reqBonus,
      campTitle: '🛠️ SEAF FIELD CAMP',
      campDesc: 'Zero combat. Choose 1: Heal 40% HP + 25 Shield, Star-Up 1 existing Skill, or buy +10% ATK / +12% Strat Power (50 REQ).',
    };
  }

  function chooseRouteBranch(branch) {
    if (!run || !run.pendingRoute) return null;
    const fork = run.pendingRoute;
    run.pendingRoute = null;
    if (branch === 'raid') {
      const ew = buildEliteWave();
      ew.name = fork.raidTitle.replace(/^☠️\s*/, '');
      ew.isRouteRaid = true;
      ew.raidRareBonus = fork.rareBonus;
      ew.raidSuperBonus = fork.superBonus;
      ew.rewardReq = (ew.rewardReq || 60) + fork.reqBonus;
      run.phase = 'combat';
      spawnWave(run.waveIdx, ew);
      const smpPreview = `+${fork.rareBonus}🟠` + (fork.superBonus > 0 ? ` +${fork.superBonus}🟣` : '');
      run.feed.push({
        day: run.day,
        type: 'combat',
        title: `HIGH-RISK ROUTE: ${ew.name}`,
        text: `Elite raid engaged! Defeat for guaranteed ${smpPreview} & Bonus Skill Draft!`
      });
      saveRunSnapshot();
      return { kind: 'combat', isElite: true, title: ew.name };
    }
    // Safe route: open SEAF Field Camp 3-choice menu
    run.pendingCamp = {
      day: run.day,
      reqCost: 50,
    };
    run.feed.push({
      day: run.day,
      type: 'supply',
      title: 'SAFE ROUTE: SEAF FIELD CAMP',
      text: 'Reached a fortified SEAF outpost. Select your field service.'
    });
    saveRunSnapshot();
    return { kind: 'camp' };
  }

  function chooseCampOption(opt, skillId) {
    if (!run || !run.pendingCamp) return null;
    const cost = run.pendingCamp.reqCost || 50;
    if (opt === 'heal') {
      const hAmt = Math.round(run.maxHp * 0.40);
      healPlayer(hAmt);
      run.shield += 25;
      run.pendingCamp = null;
      run.feed.push({
        day: run.day,
        type: 'supply',
        title: 'SEAF MEDBAY RESTORED',
        text: `Restored +${hAmt} HP (40%) & +25 Shield. Squad ready to advance.`
      });
      saveRunSnapshot();
      const sup = refillSupplies(2, 1);
      const extra = (sup.stimsGained ? ` · +${sup.stimsGained} STIM` : '') + (sup.ammoGained ? ` · +${sup.ammoGained} AMMO` : '');
      return { ok: true, kind: 'heal', text: `+${hAmt} HP · +25 SHD${extra}` };
    }
    if (opt === 'upgrade') {
      const owned = Object.keys(run.runSkills || {}).filter(k => (run.runSkills[k] || 0) > 0);
      if (owned.length === 0) {
        run.pendingLevelUps += 1;
        run.pendingCamp = null;
        run.feed.push({
          day: run.day,
          type: 'victory',
          title: 'SEAF TACTICAL BRIEFING',
          text: 'No active skills yet — granted 1 Free Skill Draft!'
        });
        saveRunSnapshot();
        return { ok: true, kind: 'draft', text: 'FREE SKILL DRAFT!' };
      }
      const targetId = (skillId && owned.includes(skillId)) ? skillId : owned[0];
      const def = (window.HD_DATA.LEVEL_UP_SKILLS || []).find(s => s.id === targetId);
      run.runSkills[targetId] = (run.runSkills[targetId] || 0) + 1;
      // Apply immediate stat side-effects if the upgraded skill grants flat stats
      if (def) {
        if (def.id === 'hp_stim') { const b = Math.round(run.maxHp * 0.14); run.maxHp += b; healPlayer(b); }
        else if (def.id === 'speed_stim') run.spd = Math.min(300, run.spd + 25);
        else if (def.id === 'shield_pack') { run.startShield += 28; run.shield += 28; }
        else if (def.id === 'crit_optics') run.critChance = Math.min(0.95, run.critChance + 0.14);
        else if (def.id === 'hv_ammo') run.atkMult = +(run.atkMult + 0.15).toFixed(2);
        else if (def.id === 'orbital_uplink') { run.stratPower = +(run.stratPower + 0.20).toFixed(2); run.chargeMult = +(run.chargeMult + 0.15).toFixed(2); }
      }
      run.pendingCamp = null;
      const nm = def ? def.name : targetId;
      run.feed.push({
        day: run.day,
        type: 'victory',
        title: `SKILL STAR-UP: ${nm.toUpperCase()}`,
        text: `${nm} upgraded to Lv.${run.runSkills[targetId]}!`
      });
      saveRunSnapshot();
      return { ok: true, kind: 'upgrade', text: `${nm} → Lv.${run.runSkills[targetId]}!` };
    }
    if (opt === 'req_buff') {
      const avail = (run.earnedReq || 0) + (save.req || 0);
      if (avail < cost) return { ok: false, reason: `Need ${cost} REQ` };
      if ((run.earnedReq || 0) >= cost) {
        run.earnedReq -= cost;
      } else {
        const rem = cost - (run.earnedReq || 0);
        run.earnedReq = 0;
        save.req = Math.max(0, (save.req || 0) - rem);
        persist();
      }
      run.atkMult = +(run.atkMult + 0.10).toFixed(2);
      run.stratPower = +(run.stratPower + 0.12).toFixed(2);
      run.pendingCamp = null;
      run.feed.push({
        day: run.day,
        type: 'victory',
        title: 'SEAF ORDNANCE OVERCLOCK',
        text: `Spent ${cost} REQ → Permanent +10% ATK & +12% Stratagem Power for this run!`
      });
      saveRunSnapshot();
      return { ok: true, kind: 'req_buff', text: '+10% ATK · +12% STRAT' };
    }
    return null;
  }

  function buildHoldoutWave(waveNum) {
    const fac = (run && run.stage && run.stage.faction) || 'TERMINIDS';
    const pool = (window.HD_DATA.ELITE_UNITS && window.HD_DATA.ELITE_UNITS[fac]) || window.HD_DATA.ELITE_UNITS.TERMINIDS;
    const rfn = run.rng || Math.random;
    const lvScale = 1 + (run.stage.level - 1) * 0.42;
    const atkScale = 1 + (run.stage.level - 1) * 0.28;
    const stWaves = run.stage.waves || [];
    const baseUnits = (stWaves[Math.max(0, stWaves.length - 2)] || stWaves[0]).units;
    const elite1 = pool[Math.floor(rfn() * pool.length)];
    const elite2 = pool[(Math.floor(rfn() * pool.length) + 1) % pool.length];

    if (waveNum === 1) {
      const u1 = baseUnits[0];
      const u2 = baseUnits[Math.min(1, baseUnits.length - 1)];
      return {
        name: 'PELICAN-1 HOLDOUT 1/2',
        rewardReq: Math.round(70 + run.stage.level * 25),
        rewardSmp: Math.max(3, 2 + run.stage.level),
        isHoldoutWave: true,
        holdoutWaveNum: 1,
        isEliteWave: true,
        units: [
          { ...elite1, hp: Math.round(elite1.hp * lvScale * 0.92), atk: Math.round(elite1.atk * atkScale * 0.95), exp: Math.round(elite1.exp * 1.15), isElite: true },
          { ...u1, hp: Math.round(u1.hp * 1.05), atk: Math.round(u1.atk * 1.0) },
          { ...u2, hp: Math.round(u2.hp * 1.0), atk: Math.round(u2.atk * 0.95) }
        ]
      };
    }
    // Wave 2/2: Heavy Final Extraction Assault
    const u1 = baseUnits[0];
    return {
      name: 'PELICAN-1 HOLDOUT 2/2 · FINAL',
      rewardReq: Math.round(110 + run.stage.level * 35),
      rewardSmp: Math.max(5, 3 + run.stage.level),
      isHoldoutWave: true,
      holdoutWaveNum: 2,
      isEliteWave: true,
      isBoss: true,
      units: [
        { ...elite1, name: `APEX ${elite1.name}`, hp: Math.round(elite1.hp * lvScale * 1.18), atk: Math.round(elite1.atk * atkScale * 1.08), exp: Math.round(elite1.exp * 1.4), isElite: true, isBoss: true },
        { ...elite2, hp: Math.round(elite2.hp * lvScale * 0.85), atk: Math.round(elite2.atk * atkScale * 0.92), exp: Math.round(elite2.exp * 1.1), isElite: true },
        { ...u1, hp: Math.round(u1.hp * 1.10), atk: Math.round(u1.atk * 1.0) }
      ]
    };
  }

  function chooseExtraction(holdout) {
    if (!run || !run.pendingExtraction) return null;
    run.pendingExtraction = false;
    if (!holdout) {
      finishRun(true);
      return { kind: 'extracted', finished: true };
    }
    run.holdoutActive = true;
    run.holdoutWave = 1;
    run.holdoutMaxWaves = 2;
    const healAmt = Math.round(run.maxHp * 0.15);
    healPlayer(healAmt);
    run.shield += 25;
    run.phase = 'combat';
    const hw = buildHoldoutWave(1);
    spawnWave(run.waveIdx, hw);
    run.feed.push({
      day: run.day,
      type: 'combat',
      title: '🚁 PELICAN-1 INBOUND · HOLDOUT 1/2',
      text: `LZ fortified (+${healAmt} HP, +25 Shield)! Survive 2 reinforcement waves for 2× SAMPLES & +1 BONUS CRATE!`
    });
    saveRunSnapshot();
    return { kind: 'holdout', wave: 1, title: hw.name };
  }

  function buildRoundQueue() {
    if (!run) return [];
    const q = [];
    // 1. Helldiver actions (uses live Speed including Berserk!)
    const effSpd = getEffectiveRunSpd();
    getSpeedInitiatives(effSpd).forEach((init, idx) => {
      q.push({ kind: 'player', label: idx === 0 ? 'HD' : `HD×${idx + 1}`, spd: effSpd, initiative: init, isExtraMove: idx > 0, moveIdx: idx, prio: 3 });
    });
    // 2. Hovering Guard Dog Rover actions (untargetable shoulder drone!)
    if (run.guardDog) {
      getSpeedInitiatives(run.guardDog.spd).forEach((init, idx) => {
        q.push({ kind: 'guardDog', label: idx === 0 ? 'DOG' : `DOG×${idx + 1}`, spd: run.guardDog.spd, initiative: init, prio: 2.5 });
      });
    }
    // 2b. Deployed Sentry unit actions (if alive)
    if (run.sentry && run.sentry.hp > 0) {
      const sTag = run.sentry.tag || 'SNT';
      getSpeedInitiatives(run.sentry.spd).forEach((init, idx) => {
        q.push({ kind: 'sentry', label: idx === 0 ? sTag : `${sTag}×${idx + 1}`, spd: run.sentry.spd, initiative: init, prio: 2 });
      });
    }
    // 2c. Rescued SEAF Squad actions (marches with you!)
    if (run.seafSquad && run.seafSquad.hp > 0) {
      getSpeedInitiatives(run.seafSquad.spd).forEach((init, idx) => {
        q.push({ kind: 'seaf', label: idx === 0 ? `SEAF×${run.seafSquad.count}` : `SEAF+`, spd: run.seafSquad.spd, initiative: init, prio: 1.8 });
      });
    }
    // 3. Living enemy actions
    livingEnemies().forEach(e => {
      const eSpd = e.spd || 70;
      const shortName = e.name.slice(0, 3).toUpperCase();
      getSpeedInitiatives(eSpd).forEach((init, idx) => {
        q.push({ kind: 'enemy', uid: e.uid, label: idx === 0 ? shortName : `${shortName}×${idx + 1}`, spd: eSpd, initiative: init, prio: 1 });
      });
    });
    q.sort((a, b) => (b.initiative - a.initiative) || (b.prio - a.prio));
    run.turnQueue = q;
    return q;
  }

  function triggerDiveBrace() {
    if (!run || run.ended || run.phase !== 'combat' || (run.diveCd || 0) > 0) return null;
    run.diveCd = 3;
    run.bracing = true;
    const purged = run.acidStacks || 0;
    run.acidStacks = 0;
    const shGain = 25 + Math.round(run.maxHp * 0.08);
    run.shield += shGain;
    saveRunSnapshot();
    return {
      vfx: 'shield',
      text: purged > 0 ? `DIVE! +${shGain} SHD · ACID PURGED` : `DIVE BRACE! +${shGain} SHD`,
      shGain,
      purged
    };
  }

  function assignEnemyTraits(en, stLv) {
    const sp = en.sprite || '';
    const isBot = sp.startsWith('bot_') || sp === 'boss_strider' || sp === 'boss_overlord';
    const isIll = sp.startsWith('ill_');
    const isBug = !isBot && !isIll;
    en.armor = 0;
    en.armorBroken = false;
    en.maxShield = 0;
    en.shield = 0;
    en.canCloak = false;
    en.cloaked = false;
    en.flying = false;
    en.corrosive = false;
    en.regenPct = 0;
    en.canEnrage = false;
    en.enraged = false;
    en.charging = false;
    en.stunned = false;
    en.turnCount = 0;

    // 1. Helldivers 2 Armor Rating Tiers (0=None, 1=Light, 2=Medium, 3=Heavy)
    en.armorTier = 0;
    if (sp === 'bug_heavy' || sp === 'bot_heavy' || sp === 'bot_scorcher' || sp === 'boss_titan' || sp === 'boss_strider' || sp === 'boss_overlord' || sp === 'ill_harvester' || en.isBoss) {
      en.armorTier = 3;
      en.armor = 0.40;
    } else if (sp === 'bot_devastator' || sp === 'bot_med' || sp === 'bot_gunship' || sp === 'ill_overseer' || en.isElite) {
      en.armorTier = 2;
      en.armor = 0.25;
    } else if (sp === 'bot_trooper' || sp === 'bug_spewer') {
      en.armorTier = 1;
      en.armor = 0.10;
    }
    // 2. Energy Aegis Shield (All Illuminate Overseers/Harvesters, Automaton Bosses/Elites & Stage 3+ Hulks)
    if (isIll && (sp === 'ill_overseer' || sp === 'ill_harvester' || en.isBoss || en.isElite)) {
      const shPct = sp === 'ill_harvester' ? 0.42 : 0.34;
      const sh = Math.round(en.maxHp * shPct);
      en.maxShield = sh;
      en.shield = sh;
    } else if (isBot && (en.isBoss || en.isElite || sp === 'boss_overlord' || (stLv >= 3 && (sp === 'bot_heavy' || sp === 'bot_med' || sp === 'bot_scorcher')))) {
      const sh = Math.round(en.maxHp * (en.isBoss ? 0.28 : 0.24));
      en.maxShield = sh;
      en.shield = sh;
    }
    // 3. Optical Cloak (Stalkers always; Hunters on Stage 2+)
    if (sp === 'bug_stalker' || (sp === 'bug_hunter' && (stLv >= 2 || en.isElite))) {
      en.canCloak = true;
    }
    // 4. Airborne / Flying (Shriekers, Gunships, Elevated Overseers — 25% dodge vs unlocked single shots!)
    if (sp === 'bug_shrieker' || sp === 'bot_gunship' || sp === 'ill_overseer') {
      en.flying = true;
    }
    // 5. Acid Corrosion (Bile Spewers, Chargers, Bile Titans)
    if (isBug && (sp === 'bug_spewer' || sp === 'bug_heavy' || sp === 'boss_titan' || en.isElite)) {
      en.corrosive = true;
    }
    // 6. Auto-Repair (Stage 3+ Automaton Heavies/Bosses & Cyber-Overlord — halted by Burn!)
    if (isBot && (sp === 'boss_overlord' || (stLv >= 3 && (sp === 'bot_heavy' || sp === 'bot_scorcher' || sp === 'boss_strider' || en.isElite)))) {
      en.regenPct = 0.05;
    }
    // 7. Boss Enrage (<40% HP)
    if (en.isBoss) {
      en.canEnrage = true;
    }
    return en;
  }

  function recordDmg(bucket, amount, isCrit) {
    if (!run || !amount || amount <= 0) return;
    if (!run.dmgStats) run.dmgStats = { primary: 0, support: 0, stratagem: 0, skills: 0, allies: 0, maxHit: 0, hits: 0, crits: 0, dmgTaken: 0, turns: 0 };
    const b = bucket && (bucket in run.dmgStats) ? bucket : 'primary';
    const val = Math.round(amount);
    run.dmgStats[b] += val;
    run.dmgStats.hits += 1;
    if (isCrit) run.dmgStats.crits += 1;
    if (val > run.dmgStats.maxHit) run.dmgStats.maxHit = val;
  }

  function damageEnemy(target, rawDmg, opts, events) {
    if (!target || target.hp <= 0) return { dmg: 0, evaded: false };
    const o = opts || {};

    // Optical Cloak Evasion (AoE & Guard Dog Rover True-Strike bypass & REVEAL!)
    if (target.cloaked) {
      if (o.aoe || o.trueStrike) {
        target.cloaked = false;
        if (events) events.push({ type: 'tactical', vfx: 'rail', text: 'CLOAK REVEALED!', targets: [target] });
      } else if (Math.random() < 0.50) {
        if (events) events.push({ type: 'tactical', vfx: 'evade', text: 'EVADED!', targets: [target] });
        return { dmg: 0, evaded: true };
      }
    }
    // Airborne Evasion (25% dodge vs unlocked single-target shots; bypassed by Target Lock, Rapid, Arc, AoE, or Stratagems)
    if (target.flying && !o.aoe && !o.trueStrike && !o.multiHit && !o.isArc && o.src !== 'stratagem' && run.lockedTargetUid !== target.uid) {
      if (Math.random() < 0.25) {
        if (events) events.push({ type: 'tactical', vfx: 'evade', text: 'AIR EVADE! (LOCK!)', targets: [target] });
        return { dmg: 0, evaded: true };
      }
    }

    // Interrupt Telegraphed Super Charge!
    if (target.charging && o.canInterrupt) {
      target.charging = false;
      target.stunned = true;
      if (events) events.push({ type: 'tactical', vfx: 'rail', text: 'INTERRUPTED! STUN!', targets: [target] });
      run.feed.push({ day: run.day, type: 'upgrade', title: 'SUPER ATTACK INTERRUPTED!', text: `Staggered ${target.name} and canceled its charged attack!` });
    }

    const peId = (run && run.planetEffect) ? run.planetEffect.id : '';
    // Jungle Mist: 12% miss on unlocked primary shots unless Target Locked, AoE, or True-Strike!
    if (peId === 'jungle_mist' && o.src === 'primary' && !o.aoe && !o.trueStrike && (!run.lockedTargetUid || run.lockedTargetUid !== target.uid)) {
      if (Math.random() < 0.12) {
        if (events) events.push({ type: 'tactical', vfx: 'evade', text: 'MIST MISS!', targets: [target] });
        return { dmg: 0, evaded: true };
      }
    }

    // Weapon Accuracy & Miss Roll BEFORE Shield/Armor (Target Lock grants +15% ACC; Stratagems/TrueStrike never miss)
    if (typeof o.acc === 'number' && !o.trueStrike && o.src !== 'stratagem') {
      let hitChance = o.acc;
      if (run && run.lockedTargetUid === target.uid) hitChance += 0.15;
      if (target.flying && run && run.lockedTargetUid !== target.uid) hitChance -= 0.12;
      hitChance = Math.max(0.35, Math.min(0.99, hitChance));
      if (Math.random() > hitChance) {
        if (events) events.push({ type: 'tactical', vfx: 'evade', text: `MISS! (${Math.round(hitChance * 100)}%)`, targets: [target] });
        return { dmg: 0, evaded: true, missed: true };
      }
    }

    let dmg = Math.max(1, Math.round(rawDmg));
    if (peId === 'ion_storm' && (o.isCrit || o.isArc)) dmg = Math.round(dmg * 1.20);
    if (peId === 'fire_tornado' && o.isFire) dmg = Math.round(dmg * 1.30);
    if (peId === 'toxic_spores' && (o.aoe || o.src === 'skills')) dmg = Math.round(dmg * 1.15);
    if (peId === 'extreme_cold' && o.src === 'support') dmg = Math.round(dmg * 1.22);

    // Energy Aegis Shield absorbs first (Rapid/Multi-Hit deals 2x Shield Shred!)
    if (target.shield > 0) {
      const shMult = o.multiHit ? 2.0 : 1.0;
      const shHit = Math.round(dmg * shMult);
      const absorbed = Math.min(target.shield, shHit);
      target.shield -= absorbed;
      const leftover = Math.max(0, Math.round((shHit - absorbed) / shMult));
      if (target.shield <= 0) {
        target.shield = 0;
        target.stunned = true;
        if (events) events.push({ type: 'tactical', vfx: 'rail', text: 'SHIELD SHATTERED!', targets: [target] });
      }
      dmg = leftover;
      if (dmg <= 0) {
        target.hurtFrames = 8;
        recordDmg(o.src || 'primary', absorbed, !!o.isCrit);
        return { dmg: absorbed, shielded: true };
      }
    }

    // Helldivers 2 Armor Penetration (AP 1=Light, 2=Med, 3=Heavy vs Enemy armorTier 0..3)
    const atkAp = typeof o.ap === 'number' ? o.ap : (o.pierce || o.src === 'stratagem' ? 3 : 1);
    let effTier = target.armorBroken ? 0 : (target.armorTier || 0);
    if (peId === 'acid_rain' && effTier > 0) effTier = Math.max(0, effTier - 1);

    if (effTier > 0) {
      if (atkAp < effTier) {
        const diffTier = effTier - atkAp;
        if (diffTier >= 2) {
          dmg = Math.max(1, Math.round(dmg * 0.12));
          if (events) events.push({ type: 'tactical', vfx: 'evade', text: 'ARMOR BOUNCED!', targets: [target] });
        } else {
          dmg = Math.max(2, Math.round(dmg * (effTier === 3 ? 0.45 : 0.35)));
          if (events) events.push({ type: 'tactical', vfx: 'evade', text: effTier === 3 ? 'GLANCING HIT' : 'RICOCHET!', targets: [target] });
        }
      } else if (atkAp > effTier) {
        dmg = Math.round(dmg * 1.12);
      }
      // Heavy AP / Armor-Breaking hits crack enemy armor (-1 tier)
      if ((o.breaksArmor || atkAp >= 3) && effTier > 0 && target.armorTier > 0 && Math.random() < (o.breaksArmor ? 0.85 : 0.45)) {
        target.armorTier = Math.max(0, target.armorTier - 1);
        if (target.armorTier === 0) target.armorBroken = true;
        if (events) events.push({ type: 'tactical', vfx: 'rail', text: target.armorTier === 0 ? 'ARMOR SHATTERED!' : 'ARMOR CRACKED!', targets: [target] });
      }
    }

    target.hp = Math.max(0, target.hp - dmg);
    recordDmg(o.src || 'primary', dmg, !!o.isCrit);
    target.hurtFrames = 10;

    // Boss Enrage trigger (<40% HP)
    if (target.canEnrage && !target.enraged && target.hp > 0 && (target.hp / Math.max(1, target.maxHp)) < 0.40) {
      target.enraged = true;
      target.spd = Math.round((target.spd || 50) * 1.25);
      target.atk = Math.round(target.atk * 1.20);
      if (events) events.push({ type: 'tactical', vfx: 'bomb500', text: 'BOSS ENRAGED!', targets: [target] });
      run.feed.push({ day: run.day, type: 'combat', title: `${target.name.toUpperCase()} ENRAGED!`, text: `+25% SPD & +20% ATK! Finish it fast!` });
    }
    return { dmg, evaded: false };
  }

  function spawnWave(idx, customWaveOpt) {
    const w = customWaveOpt || run.stage.waves[idx];
    const diff = run.difficulty || getDifficulty();
    if (!customWaveOpt) run.waveIdx = idx;
    run.waveDef = w;
    run.combatTurn = 'player';
    run.combo = 0;
    run.acidStacks = 0;
    run.bracing = false;
    run.diveCd = 0;
    if (run.startWaveRage > 0) run.rage = Math.min(run.rageMax, run.rage + run.startWaveRage);
    run.sentry = null;
    run.lockedTargetUid = null;
    const peIdW = (run.planetEffect ? run.planetEffect.id : '');
    const bonusWaveShield = (run.runSkills.sk_thorns || 0) * 8 + (hasSynergy('syn_immortal') ? 8 : 0) + (peIdW === 'toxic_spores' ? 18 : 0);
    run.shield = Math.max(run.shield, run.startShield) + bonusWaveShield;
    const stHpM = (run.mode === 'endless') ? 1 : (run.stage.stageHpMult || 1);
    const stAtkM = (run.mode === 'endless') ? 1 : (run.stage.stageAtkMult || 1);
    const peEnAtk = (peIdW === 'acid_rain') ? 1.10 : (peIdW === 'democratic_fervor' ? 1.12 : 1.0);
    const peEnSpdMult = (peIdW === 'democratic_fervor') ? 1.15 : 1.0;
    const peEnSpdAdd = (peIdW === 'extreme_cold') ? -15 : 0;
    run.enemies = w.units.map((u, i) => {
      const mHp = Math.round(u.hp * diff.hpMult * stHpM * 0.88);
      const mAtk = Math.round(u.atk * diff.atkMult * stAtkM * peEnAtk * 0.90);
      return {
        uid: (customWaveOpt ? 900 : idx * 10) + i,
        name: u.name,
        sprite: u.sprite,
        maxHp: mHp,
        hp: mHp,
        atk: mAtk,
        spd: Math.max(20, Math.round((u.spd || 70) * peEnSpdMult) + peEnSpdAdd),
        exp: u.exp || 24,
        isBoss: !!u.isBoss,
        isElite: !!u.isElite,
        burn: 0,
        laneX: 330 + i * 55,
        hurtFrames: 0,
        lungeFrames: 0
      };
    }).map(en => assignEnemyTraits(en, run.mode === 'endless' ? Math.max(2, Math.ceil(run.endlessWave / 2)) : run.stage.level));
    buildRoundQueue();
  }

  // ==================== CAPYBARA GO! DAY PROGRESSION ====================
  function advanceDay() {
    if (!run || run.ended || run.phase !== 'adventure' || run.activeEvent || run.pendingRoute || run.pendingCamp || run.pendingExtraction || run.pendingLevelUps > 0) return null;
    if (run.sentry && run.sentry.hp > 0) {
      run.departingSentry = { hp: run.sentry.hp, maxHp: run.sentry.maxHp, spd: run.sentry.spd, offsetX: 0 };
      run.sentry = null;
    }
    run.day = run.mode === 'endless' ? (run.day + 1) : Math.min(run.maxDays, run.day + 1);

    if (run.mode === 'endless') {
      // Odd days = Escalating Endless Wave; Even days = Field Event (or Wave if day === 1)
      if (run.day % 2 === 1) {
        run.endlessWave += 1;
        run.phase = 'combat';
        const ew = buildEndlessWave(run.endlessWave);
        spawnWave(0, ew);
        run.feed.push({
          day: run.day,
          type: 'combat',
          title: ew.name,
          text: `${run.enemies.length} hostiles approaching! Push your Endless record!`
        });
        return { kind: 'combat', day: run.day, isBoss: ew.isBoss };
      }
      const expRes = gainExp(16);
      const pool = window.HD_DATA.ADVENTURE_EVENTS;
      const rfn = run.rng || Math.random;
    const ev = pool[Math.floor(rfn() * pool.length)];
      run.activeEvent = ev;
      run.feed.push({ day: run.day, type: 'event', title: ev.title, text: `${ev.text} (+${expRes.gained} EXP)` });
      saveRunSnapshot();
    return { kind: 'event', day: run.day, event: ev, leveled: expRes.leveled };
    }

    const waveForDay = run.stage.combatDays[run.day];
    if (typeof waveForDay === 'number' && waveForDay < run.stage.waves.length) {
      run.phase = 'combat';
      spawnWave(waveForDay);
      const isBoss = !!run.waveDef.isBoss;
      run.feed.push({
        day: run.day,
        type: 'combat',
        title: (isBoss ? 'STAGE BOSS: ' : 'AMBUSH: ') + run.waveDef.name.toUpperCase(),
        text: `${run.enemies.length} hostile${run.enemies.length > 1 ? 's' : ''} engaging! Auto-battle started!`
      });
      saveRunSnapshot();
      return { kind: 'combat', day: run.day, isBoss };
    }

    // Check Dedicated Purple ELITE Ambush Days!
    if (Array.isArray(run.stage.eliteDays) && run.stage.eliteDays.includes(run.day)) {
      run.phase = 'combat';
      const ew = buildEliteWave();
      spawnWave(run.waveIdx, ew);
      run.feed.push({
        day: run.day,
        type: 'combat',
        title: `ELITE AMBUSH: ${ew.name}`,
        text: `High-threat Elite unit detected! Defeat for massive REQ, Samples & 55% Bonus Skill Draft!`
      });
      saveRunSnapshot();
      return { kind: 'combat', day: run.day, isElite: true };
    }

    // Branching Tactical Route Fork every 5-8 days (Campaign & Daily Op, safely before Boss)
    const rfn = run.rng || Math.random;
    if (run.day >= (run.nextRouteDay || 6) && run.day < run.maxDays - 1) {
      run.nextRouteDay = run.day + 4 + Math.floor(rfn() * 3);
      run.pendingRoute = buildRouteFork();
      run.feed.push({
        day: run.day,
        type: 'event',
        title: '🔀 TACTICAL ROUTE FORK',
        text: 'Choose your path: High-Risk Elite Raid (guaranteed Rare/Super Samples + Skill Draft) or Safe SEAF Camp.'
      });
      saveRunSnapshot();
      return { kind: 'route', day: run.day, route: run.pendingRoute };
    }

    // 30~80 Day Pacing: 58% Rich 2-Choice Field Event | 42% Fast Patrol Discovery
    const patrols = window.HD_DATA.PATROL_LOGS || [];
    if (patrols.length > 0 && run.day > 1 && rfn() < 0.42) {
      const pt = patrols[Math.floor(rfn() * patrols.length)];
      if (pt.req) run.earnedReq += pt.req;
      if (pt.smp) run.earnedSamples += pt.smp;
      if (pt.hp) healPlayer(pt.hp);
      if (pt.shield) run.shield += pt.shield;
      const expRes = gainExp(pt.exp || 16);
      const tags = [
        pt.req ? `+${pt.req} REQ` : '',
        pt.smp ? `+${pt.smp} SMP` : '',
        pt.hp ? `+${pt.hp} HP` : '',
        pt.shield ? `+${pt.shield} SHD` : '',
        `+${expRes.gained} EXP`
      ].filter(Boolean).join(' · ');
      run.feed.push({ day: run.day, type: 'supply', title: pt.title, text: `${pt.text} (${tags})` });
      saveRunSnapshot();
      return { kind: 'patrol', day: run.day, leveled: expRes.leveled };
    }

    const expRes = gainExp(12);
    const allEvs = window.HD_DATA.ADVENTURE_EVENTS;
    const counts = run.eventCounts || (run.eventCounts = {});
    const eligible = e => (!e.maxPerRun || (counts[e.id] || 0) < e.maxPerRun);
    const rareEvs = allEvs.filter(e => e.isRare && eligible(e));
    const normalEvs = allEvs.filter(e => !e.isRare && eligible(e));
    const rareChance = 0.14 + (run.difficulty && run.difficulty.id === 'helldive' ? 0.06 : (run.difficulty && run.difficulty.id === 'hard' ? 0.03 : 0));
    let pool = (rareEvs.length > 0 && rfn() < rareChance) ? rareEvs : normalEvs;
    const noRepeat = pool.filter(e => e.id !== run.lastEventId);
    if (noRepeat.length > 0) pool = noRepeat;
    const ev = pool[Math.floor(rfn() * pool.length)];
    counts[ev.id] = (counts[ev.id] || 0) + 1;
    run.lastEventId = ev.id;
    run.activeEvent = ev;
    run.feed.push({
      day: run.day,
      type: ev.isRare ? 'victory' : 'event',
      title: ev.title,
      text: `${ev.text} (+${expRes.gained} EXP)`
    });
    saveRunSnapshot();
    return { kind: 'event', day: run.day, event: ev, leveled: expRes.leveled };
  }

  function chooseEventOption(choiceIdx) {
    if (!run || !run.activeEvent) return null;
    const ev = run.activeEvent;
    const ch = ev.choices[choiceIdx] || ev.choices[0];
    run.activeEvent = null;

    let bonusExp = 25;
    if (ch.effect === 'loot_big') {
      bonusExp = 30;
      run.earnedReq += 35; run.earnedSamples += 2;
    } else if (ch.effect === 'dmg_risk') {
      bonusExp = 40;
      applyEventAtk(0.08);
      const hpCost = Math.max(12, Math.round(run.maxHp * 0.14));
      run.hp = Math.max(1, run.hp - hpCost);
    } else if (ch.effect === 'heal_shield') {
      bonusExp = 25;
      run.hp = Math.min(run.maxHp, run.hp + 35);
      run.shield += 20;
      refillSupplies(2, 1);
    } else if (ch.effect === 'exp_atk') {
      bonusExp = 35;
      applyEventAtk(0.06);
    } else if (ch.effect === 'strat_boost') {
      bonusExp = 30;
      applyEventStrat(0.12);
      run.stratagems.forEach(s => { s.charge = Math.min(s.def.maxCharge, s.charge + Math.round(s.def.maxCharge * 0.35)); });
    } else if (ch.effect === 'exp_big') {
      bonusExp = 55;
      run.earnedSamples += 3;
    } else if (ch.effect === 'shield_big') {
      bonusExp = 25;
      run.shield += 40;
    } else if (ch.effect === 'dmg_safe') {
      bonusExp = 30;
      applyEventAtk(0.08);
    } else if (ch.effect === 'sample_exp') {
      bonusExp = 50;
      run.earnedSamples += 4;
    } else if (ch.effect === 'charge_req') {
      bonusExp = 25;
      if (run.stratagems[0]) run.stratagems[0].charge = run.stratagems[0].def.maxCharge;
    } else if (ch.effect === 'all_boost') {
      bonusExp = 35;
      applyEventAtk(0.06);
      run.hp = Math.min(run.maxHp, run.hp + 18);
    } else if (ch.effect === 'bunker_loot') {
      bonusExp = 25;
      run.earnedReq += 45;
      run.shield += 20;
      refillSupplies(2, 1);
    } else if (ch.effect === 'gamble_pod') {
      if (Math.random() < 0.55) {
        bonusExp = 20;
        run.earnedReq += 45;
        run.pendingLevelUps += 1;
        run.mythicBonusDrafts = (run.mythicBonusDrafts || 0) + 1;
        run.feed.push({ day: run.day, type: 'victory', title: 'JACKPOT DROP POD!', text: 'Mythic cache unlocked! +45 REQ & FREE Skill Draft!' });
        const expRes = gainExp(bonusExp);
        return { choice: ch, leveled: true, jackpot: true };
      } else {
        bonusExp = 30;
        const hpCost = Math.max(14, Math.round(run.maxHp * 0.14));
        run.hp = Math.max(1, run.hp - hpCost);
        run.feed.push({ day: run.day, type: 'combat', title: 'BOOBY-TRAPPED POD!', text: `Micro-charge detonated (-${hpCost} HP), but salvaged +30 EXP!` });
        const expRes = gainExp(bonusExp);
        return { choice: ch, leveled: expRes.leveled };
      }
    } else if (ch.effect === 'safe_heal') {
      bonusExp = 25;
      healPlayer(25);
      refillSupplies(1, 1);
    } else if (ch.effect === 'safe_shield') {
      bonusExp = 28;
      run.shield += 30;
    } else if (ch.effect === 'devil_pact') {
      bonusExp = 25;
      const loss = Math.max(18, Math.round(run.maxHp * 0.20));
      run.maxHp = Math.max(50, run.maxHp - loss);
      run.hp = Math.min(run.hp, run.maxHp);
      applyEventAtk(0.18);
      applyEventSpd(20);
    } else if (ch.effect === 'free_skill') {
      bonusExp = 15;
      run.pendingLevelUps += 1;
      run.mythicBonusDrafts = (run.mythicBonusDrafts || 0) + 1;
    } else if (ch.effect === 'angel_heal') {
      bonusExp = 20;
      healPlayer(Math.round(run.maxHp * 0.45));
      run.shield += 30;
    } else if (ch.effect === 'market_buy') {
      if (save.req + run.earnedReq >= 60) {
        if (run.earnedReq >= 60) run.earnedReq -= 60;
        else { const rem = 60 - run.earnedReq; run.earnedReq = 0; save.req = Math.max(0, save.req - rem); persist(); }
        bonusExp = 15;
        applyEventAtk(0.08);
        run.pendingLevelUps += 1;
      } else {
        bonusExp = 30;
        run.feed.push({ day: run.day, type: 'event', title: 'NOT ENOUGH REQ', text: 'Needed 60 REQ — salvaged +30 EXP instead.' });
        const expRes = gainExp(bonusExp);
        return { choice: ch, leveled: expRes.leveled };
      }
    } else if (ch.effect === 'market_intel') {
      bonusExp = 40;
      run.earnedSamples += 3;
    } else if (ch.effect === 'speed_boost') {
      bonusExp = 20;
      applyEventSpd(15);
      const hpCost = Math.max(10, Math.round(run.maxHp * 0.12));
      run.hp = Math.max(1, run.hp - hpCost);
    } else if (ch.effect === 'flank_atk') {
      bonusExp = 25;
      run.shield += 18;
    } else if (ch.effect === 'recruit_seaf') {
      bonusExp = 20;
      const sq = recruitSeafSoldier(0);
      run.feed.push({ day: run.day, type: 'victory', title: 'SEAF TROOPER JOINED!', text: `SEAF Squad now ${sq.count} Trooper${sq.count > 1 ? 's' : ''} (${sq.hp} HP, ${sq.atk * sq.count} ATK) marching with you!` });
    } else if (ch.effect === 'recruit_seaf_shield') {
      bonusExp = 20;
      const sq = recruitSeafSoldier(0);
      run.shield += 15;
      run.feed.push({ day: run.day, type: 'victory', title: 'SEAF VETERAN JOINED!', text: `SEAF Squad now ${sq.count} Trooper${sq.count > 1 ? 's' : ''} +15 Shield!` });
    } else if (ch.effect === 'recruit_seaf_heal') {
      bonusExp = 20;
      const sq = recruitSeafSoldier(30);
      healPlayer(30);
      run.feed.push({ day: run.day, type: 'victory', title: 'SEAF REINFORCED!', text: `SEAF Squad now ${sq.count} Trooper${sq.count > 1 ? 's' : ''} & +30 HP restored!` });
    } else if (ch.effect === 'seaf_ammo') {
      bonusExp = 30;
      run.earnedReq += 25;
      refillSupplies(4, 1);
    } else if (ch.effect === 'deploy_rover') {
      bonusExp = 22;
      const gd = deployOrOverchargeGuardDog(45);
      run.feed.push({ day: run.day, type: 'victory', title: gd.upgraded ? `GUARD DOG OVERCHARGED LV.${gd.dog.level}!` : 'GUARD DOG ROVER ONLINE!', text: `Hovering Laser Drone (${gd.dog.atk} ATK, SPD ${gd.dog.spd}) locked onto your shoulder!` });
    } else if (ch.effect === 'drone_salvage') {
      bonusExp = 30;
      run.earnedReq += 55;
      run.earnedSamples += 3;
    } else if (ch.effect === 'find_support_weapon' || ch.effect === 'find_support_heavy' || ch.effect === 'find_support_swarm') {
      bonusExp = 22;
      const pool = ch.effect === 'find_support_heavy'
        ? ['sw_ac8', 'sw_arc3', 'sw_railgun']
        : (ch.effect === 'find_support_swarm'
            ? ['sw_flam40', 'sw_mg43']
            : (window.HD_DATA.SUPPORT_WEAPONS || []).map(w => w.id));
      let pickId = pool[Math.floor((run.rng ? run.rng() : Math.random()) * pool.length)] || 'sw_mg43';
      if (run.supportWeapon && pool.includes(run.supportWeapon.id) && Math.random() < 0.45) {
        pickId = run.supportWeapon.id;
      }
      const res = equipSupportWeapon(pickId);
      if (res) {
        run.feed.push({
          day: run.day,
          type: 'victory',
          title: res.upgraded ? `${res.def.short} OVERCLOCK LV.${res.level}!` : `SUPPORT FOUND: ${res.def.name.toUpperCase()}`,
          text: `${res.def.desc} (Lv.${res.level})`
        });
      }
    } else if (ch.effect === 'salute_recover') {
      bonusExp = 35;
      healPlayer(30);
      run.earnedSamples += 2;
    } else if (ch.effect === 'elite_hunt') {
      const refW = run.stage.waves[Math.min(run.stage.waves.length - 2, Math.max(1, run.waveIdx + 1))];
      const bountyWave = {
        name: 'ELITE BOUNTY SQUAD',
        rewardReq: 65,
        rewardSmp: 4,
        isBounty: true,
        units: refW.units.map(u => ({ ...u, hp: Math.round(u.hp * 1.15), exp: Math.round((u.exp || 30) * 1.6) }))
      };
      run.phase = 'combat';
      spawnWave(run.waveIdx, bountyWave);
      run.feed.push({ day: run.day, type: 'combat', title: 'ELITE BOUNTY ENGAGED!', text: 'Defeat the Elite Squad for +65 REQ, +4 SMP & massive EXP!' });
      return { choice: ch, leveled: false, startedCombat: true };
    } else if (ch.effect === 'rare_crate_vault') {
      bonusExp = 30;
      run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
      const gotSuper = Math.random() < 0.35;
      if (gotSuper) run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
      run.feed.push({ day: run.day, type: 'victory', title: gotSuper ? 'JACKPOT SUPER VAULT!' : 'SUPPLY CRATE SECURED!', text: gotSuper ? 'Extracted +1📦 Standard Crate & BONUS +1🎁 Super Armory Crate!' : 'Extracted +1📦 Standard Supply Crate!' });
      const expRes = gainExp(bonusExp);
      saveRunSnapshot();
      return { choice: ch, leveled: expRes.leveled || run.pendingLevelUps > 0, jackpot: gotSuper };
    } else if (ch.effect === 'rare_crate_safe') {
      bonusExp = 25;
      run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
      healPlayer(35);
    } else if (ch.effect === 'rare_crate_grab') {
      bonusExp = 25;
      run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
    } else if (ch.effect === 'rare_crate_req') {
      bonusExp = 25;
      run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
      run.earnedReq += 35;
    } else if (ch.effect === 'rare_crate_gamble') {
      if (Math.random() < 0.65) {
        bonusExp = 35;
        run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
        run.feed.push({ day: run.day, type: 'victory', title: 'SUPER CRATE OVERRIDE SUCCESS!', text: 'Bypassed plasma lock! Secured +1🎁 Super Earth Armory Crate!' });
        const expRes = gainExp(bonusExp);
        saveRunSnapshot();
        return { choice: ch, leveled: expRes.leveled || run.pendingLevelUps > 0, jackpot: true };
      } else {
        bonusExp = 25;
        const hpCost = Math.max(15, Math.round(run.maxHp * 0.15));
        run.hp = Math.max(1, run.hp - hpCost);
        run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
        run.feed.push({ day: run.day, type: 'combat', title: `PLASMA SURGE (-${hpCost} HP)`, text: 'Took shock damage, but still grabbed +1📦 Standard Supply Crate!' });
        const expRes = gainExp(bonusExp);
        saveRunSnapshot();
        return { choice: ch, leveled: expRes.leveled || run.pendingLevelUps > 0 };
      }
    } else if (ch.effect === 'rare_armory_fight') {
      const refW = run.stage.waves[Math.min(run.stage.waves.length - 2, Math.max(1, run.waveIdx + 1))];
      const armoryWave = {
        name: 'ARMORY POD GUARD',
        rewardReq: 60,
        rewardSmp: 3,
        isBounty: true,
        guaranteedSuperBox: true,
        units: refW.units.map(u => ({ ...u, hp: Math.round(u.hp * 1.18), exp: Math.round((u.exp || 30) * 1.5) }))
      };
      run.phase = 'combat';
      spawnWave(run.waveIdx, armoryWave);
      run.feed.push({ day: run.day, type: 'combat', title: 'ARMORY GUARD ENGAGED!', text: 'Eliminate the guards to claim a guaranteed +1🎁 Super Earth Armory Crate!' });
      return { choice: ch, leveled: false, startedCombat: true };
    }

    const expRes = gainExp(bonusExp);
    run.feed.push({
      day: run.day,
      type: 'result',
      title: ch.label,
      text: `${ch.desc} (+${expRes.gained} EXP)`
    });
    saveRunSnapshot();
    return { choice: ch, leveled: expRes.leveled || run.pendingLevelUps > 0 };
  }

  // ==================== CAPYBARA GO! AUTO-BATTLE TURN ====================
  function awardDeadEnemyExp(deadBefore) {
    let totalExp = 0;
    run.enemies.forEach(e => {
      if (e.hp <= 0 && !deadBefore.has(e.uid)) {
        deadBefore.add(e.uid);
        totalExp += e.exp;
      }
    });
    if (totalExp > 0) return gainExp(totalExp);
    return { gained: 0, leveled: false };
  }

  function getAvailableRpgSkills() {
    if (!run) return [];
    const cds = run.skillCds || (run.skillCds = {});
    const list = [];
    if (run.rage >= run.rageMax) {
      list.push({ id: 'ult', name: run.skin.skillName || 'ULTIMATE', short: 'ULTIMATE', ap: 3, apLabel: 'HEAVY', acc: 0.95, cd: 0, maxCd: 0, ready: true, color: '#ffe81f', isUlt: true });
    }
    const defs = [
      { id: 'sk_ac',           name: 'AC-8 Burst',      short: 'AC BURST', ap: 3, apLabel: 'HEAVY', acc: 0.85, maxCd: 2, color: '#f59e0b' },
      { id: 'sk_napalm',       name: 'Napalm Shot',     short: 'NAPALM',   ap: 2, apLabel: 'MED',   acc: 0.94, maxCd: 2, color: '#fb923c' },
      { id: 'sk_arc',          name: 'Arc Lightning',   short: 'ARC ZAP',  ap: 3, apLabel: 'HEAVY', acc: 0.92, maxCd: 2, color: '#38bdf8' },
      { id: 'sk_cluster',      name: 'Cluster Bomb',    short: 'CLUSTER',  ap: 1, apLabel: 'LIGHT', acc: 0.90, maxCd: 3, color: '#f43f5e' },
      { id: 'sk_orbital_rain', name: 'Orbital Salvo',   short: 'ORBITAL',  ap: 3, apLabel: 'HEAVY', acc: 0.95, maxCd: 4, color: '#c084fc' }
    ];
    defs.forEach(d => {
      const lv = (run.runSkills && run.runSkills[d.id]) || 0;
      if (lv > 0) {
        const cd = cds[d.id] || 0;
        list.push({ ...d, lv, cd, ready: cd <= 0 });
      }
    });
    return list;
  }

  function peekNextCombatActor() {
    if (!run || run.ended || run.phase !== 'combat' || livingEnemies().length === 0) return null;
    if (!run.turnQueue || run.turnQueue.length === 0) buildRoundQueue();
    for (let i = 0; i < run.turnQueue.length; i++) {
      const cand = run.turnQueue[i];
      if (!cand) continue;
      if (cand.kind === 'player') return cand;
      if (cand.kind === 'guardDog' && run.guardDog) return cand;
      if (cand.kind === 'sentry' && run.sentry && run.sentry.hp > 0) return cand;
      if (cand.kind === 'seaf' && run.seafSquad && run.seafSquad.hp > 0) return cand;
      if (cand.kind === 'enemy') {
        const en = run.enemies.find(x => x.uid === cand.uid && x.hp > 0);
        if (en) return { ...cand, enemy: en };
      }
    }
    return null;
  }

  function useBattleStim() {
    if (!run || run.ended || run.phase !== 'combat') return null;
    if ((run.stims || 0) <= 0) return { ok: false, reason: 'NO STIMS LEFT' };
    if (run.hp >= run.maxHp && (run.acidStacks || 0) === 0 && !run.stimInfusion) {
      return { ok: false, reason: 'HP FULL' };
    }
    run.stims -= 1;
    const healAmt = Math.max(18, Math.round(run.maxHp * 0.35));
    const healed = healPlayer(healAmt);
    run.acidStacks = 0;
    let buffText = '';
    if (run.stimInfusion) {
      run.stimBuffTurns = 2;
      buffText = ' · INFUSION (+25% ATK/DR)';
    }
    run.feed.push({
      day: run.day,
      type: 'upgrade',
      title: `STIM INJECTED (${run.stims}/${run.maxStims || 4})`,
      text: `Restored +${healed || healAmt} HP & purged Acid${buffText}.`
    });
    saveRunSnapshot();
    return { ok: true, healed: healed || healAmt, stimsLeft: run.stims, text: `STIM +${healed || healAmt} HP` };
  }

  function setMissionPassive(id) {
    const valid = (window.HD_DATA.MISSION_PASSIVES || []).some(p => p.id === id);
    if (!valid) return false;
    save.missionPassive = id;
    persist();
    return true;
  }

  function toggleRpgTurnMode() {
    save.rpgTurnMode = !(save.rpgTurnMode !== false);
    save.stratMode = save.rpgTurnMode ? 'tap' : 'auto';
    persist();
    return save.rpgTurnMode;
  }

  function stepAutoCombat(actionOpt) {
    if (run && run.dmgStats) run.dmgStats.turns += 1;
    if (!run || run.ended || run.phase !== 'combat') return null;
    if (livingEnemies().length === 0) return { waveCleared: true, turn: 'player', events: [] };

    // Pop next valid living actor from Speed Turn Queue (rebuilding round queue when empty)
    let act = null;
    for (let guard = 0; guard < 24; guard++) {
      if (!run.turnQueue || run.turnQueue.length === 0) buildRoundQueue();
      const cand = run.turnQueue.shift();
      if (!cand) break;
      if (cand.kind === 'player') { act = cand; break; }
      if (cand.kind === 'guardDog' && run.guardDog) { act = cand; break; }
      if (cand.kind === 'sentry' && run.sentry && run.sentry.hp > 0) { act = cand; break; }
      if (cand.kind === 'seaf' && run.seafSquad && run.seafSquad.hp > 0) { act = cand; break; }
      if (cand.kind === 'enemy') {
        const en = run.enemies.find(x => x.uid === cand.uid && x.hp > 0);
        if (en) { act = { ...cand, enemy: en }; break; }
      }
    }
    if (!act) return { waveCleared: livingEnemies().length === 0, turn: 'player', events: [] };

    const deadSet = new Set(run.enemies.filter(e => e.hp <= 0).map(e => e.uid));
    const events = [];

    // ===== A. ENEMY UNIT ACTION (ordered by Speed!) =====
    if (act.kind === 'enemy') {
      const e = act.enemy;
      e.turnCount = (e.turnCount || 0) + 1;

      // 1. Stunned (from Shield Shatter or Super Interrupt!)
      if (e.stunned) {
        e.stunned = false;
        events.push({ type: 'tactical', vfx: 'rail', text: 'STUNNED!', targets: [e] });
        return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events };
      }

      // 2. Auto-Repair (Halted completely if Burning!)
      if (e.regenPct > 0 && e.hp < e.maxHp) {
        if (e.burn > 0) {
          events.push({ type: 'tactical', vfx: 'evade', text: 'REPAIR HALTED!', targets: [e] });
        } else {
          const spRepMult = (run.planetEffect && run.planetEffect.id === 'toxic_spores') ? 0.75 : 1.0;
          const rep = Math.max(6, Math.round(e.maxHp * e.regenPct * spRepMult));
          e.hp = Math.min(e.maxHp, e.hp + rep);
          events.push({ type: 'tactical', vfx: 'heal', text: `REPAIR +${rep}`, targets: [e] });
        }
      }

      // 3. Telegraphed Super Charge (Bosses & Elites charge every 3rd turn — Interrupt or DIVE!)
      if ((e.isBoss || e.isElite) && !e.charging && e.turnCount % 3 === 2) {
        e.charging = true;
        events.push({ type: 'tactical', vfx: 'bomb500', text: '⚠ CHARGING SUPER!', targets: [e] });
        run.feed.push({ day: run.day, type: 'combat', title: `⚠ ${e.name.toUpperCase()} CHARGING!`, text: 'Hit with a Stratagem/Crit/Rover to INTERRUPT, or tap DIVE BRACE!' });
        return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events };
      }

      // 4. Optical Cloak on Hunters/Stalkers
      if (e.canCloak && e.turnCount % 2 === 0 && !e.cloaked) {
        e.cloaked = true;
        events.push({ type: 'tactical', vfx: 'evade', text: 'OPTICAL CLOAK!', targets: [e] });
      }

      const wasSuper = !!e.charging;
      if (wasSuper) e.charging = false;
      e.lungeFrames = 14;
      const peIdAtk = (run.planetEffect ? run.planetEffect.id : '');
      if (peIdAtk === 'jungle_mist' && !wasSuper && Math.random() < 0.12) {
        events.push({ type: 'tactical', vfx: 'evade', text: 'MIST DODGE!', targets: [e] });
        return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events };
      }
      const rawDef = (peIdAtk === 'acid_rain') ? Math.round(run.def * 0.75) : run.def;
      const effDef = Math.max(0, rawDef - (run.acidStacks || 0) * 3);
      const superMult = wasSuper ? 2.1 : 1.0;
      const braceMult = run.bracing ? 0.50 : 1.0;
      const dmgAfterDef = Math.max(e.atk * superMult * 0.22, e.atk * superMult - effDef * 0.85);
      const rawDmg = Math.max(4, Math.round(dmgAfterDef * braceMult * (0.92 + Math.random() * 0.16)));

      // If Gatling Sentry is deployed on the frontline, enemies target it first!
      if (run.sentry && run.sentry.hp > 0) {
        const sDmg = Math.max(5, Math.round(e.atk * (0.92 + Math.random() * 0.16)));
        run.sentry.hp = Math.max(0, run.sentry.hp - sDmg);
        run.sentry.hurtFrames = 10;
        const destroyed = run.sentry.hp <= 0;
        events.push({
          type: 'sentryHit',
          dmg: sDmg,
          destroyed,
          attackers: [{ enemy: e, name: e.name, sprite: e.sprite, dmg: sDmg, isBoss: !!e.isBoss }]
        });
        if (destroyed) {
          const sName = (run.sentry && run.sentry.name) || 'Sentry';
          run.sentry = null;
          run.feed.push({ day: run.day, type: 'combat', title: `${sName.toUpperCase()} DESTROYED`, text: `${e.name} demolished the ${sName}!` });
        }
        return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events };
      }

      if (run.seafSquad && run.seafSquad.hp > 0 && Math.random() < 0.30) {
        const sfDmg = Math.max(5, Math.round(e.atk * 0.85));
        run.seafSquad.hp = Math.max(0, run.seafSquad.hp - sfDmg);
        run.seafSquad.hurtFrames = 10;
        const wiped = run.seafSquad.hp <= 0;
        if (!wiped && run.seafSquad.count > 1) {
          const per = run.seafSquad.maxHp / run.seafSquad.count;
          if (run.seafSquad.hp <= per * (run.seafSquad.count - 1)) {
            run.seafSquad.count = Math.max(1, run.seafSquad.count - 1);
          }
        }
        events.push({ type: 'seafHit', dmg: sfDmg, wiped, attackers: [{ enemy: e, name: e.name, sprite: e.sprite, dmg: sfDmg, isBoss: !!e.isBoss }] });
        if (wiped) {
          run.seafSquad = null;
          run.feed.push({ day: run.day, type: 'combat', title: 'SEAF SQUAD FALLEN', text: `${e.name} overwhelmed your SEAF Troopers!` });
        }
        return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events };
      }

      let absorbed = false;
      let hpLost = rawDmg;
      if (run.shield > 0) {
        const used = Math.min(run.shield, hpLost);
        run.shield -= used;
        hpLost -= used;
        if (used > 0) absorbed = true;
      }
      let drMult = 1 - (run.passiveDr || 0);
      if ((run.stimBuffTurns || 0) > 0) drMult *= 0.82;
      hpLost = hpLost > 0 ? Math.max(1, Math.round(hpLost * drMult)) : 0;
      run.hp = Math.max(0, run.hp - hpLost); if (run.dmgStats) run.dmgStats.dmgTaken += hpLost;
      events.push({
        type: 'enemyHit',
        dmg: hpLost,
        totalDmg: rawDmg,
        absorbed,
        attackers: [{ enemy: e, name: e.name, sprite: e.sprite, dmg: rawDmg, isBoss: !!e.isBoss }]
      });
      if (e.corrosive && hpLost > 0) {
        run.acidStacks = Math.min(3, (run.acidStacks || 0) + 1);
      }
      if (run.bracing) {
        run.bracing = false;
        if (e.hp > 0) {
          const bCounter = Math.round(getEffectiveRunAtk() * 1.05);
          const bRes = damageEnemy(e, bCounter, { pierce: true, trueStrike: true, canInterrupt: true }, events);
          run.combo = (run.combo || 0) + 1;
          events.push({ type: 'playerFire', dmg: bRes.dmg, isCrit: true, target: e, weaponId: run.weapon ? run.weapon.id : 'liberator' });
        }
      }

      if (run.hp <= 0 && run.undyingReady) {
        run.undyingReady = false;
        const reviveHp = Math.round(run.maxHp * 0.40);
        run.hp = reviveHp;
        run.shield += 40;
        events.push({ type: 'skinSkill', vfx: 'heal', text: `DEMOCRACY LIVES! +${reviveHp}`, targets: [] });
        run.feed.push({ day: run.day, type: 'upgrade', title: 'KEYSTONE: DEMOCRACY LIVES', text: `Survived lethal hit with ${reviveHp} HP & +40 Shield!` });
      }
      if (run.hp <= 0) {
        finishRun(false);
        return { defeated: true, turn: 'enemy', actor: act, events };
      }
      // Shrapnel Armor (Thorns) reflection
      if ((run.runSkills.sk_thorns || 0) > 0 && e.hp > 0) {
        const refl = Math.max(3, Math.round(getEffectiveRunAtk() * 0.22 * run.runSkills.sk_thorns));
        const rHit = damageEnemy(e, refl, { ap: 2, trueStrike: true, src: 'skills' }, events);
        events.push({ type: 'skill', skillId: 'autocannon', dmg: rHit.dmg, targets: [e] });
      }
      // Reactive Counter-Fire! (nerfed to 25% / 60% ATK, max 1/turn)
      if ((run.runSkills.sk_counter || 0) > 0 && !run.counterUsedThisRound && e.hp > 0 && Math.random() < Math.min(0.55, 0.25 + (run.runSkills.sk_counter - 1) * 0.12)) {
        run.counterUsedThisRound = true;
        const cDmg = Math.round(getEffectiveRunAtk() * (0.60 + (run.runSkills.sk_counter - 1) * 0.15));
        const cAp = (run.weapon && typeof run.weapon.ap === 'number') ? run.weapon.ap : 1;
        const cHit = damageEnemy(e, cDmg, { ap: cAp, trueStrike: true, src: 'primary', isCrit: true }, events);
        run.combo = (run.combo || 0) + 1;
        events.push({ type: 'playerFire', dmg: cHit.dmg, isCrit: true, target: e, weaponId: run.weapon ? run.weapon.id : 'liberator' });
      }
      const cExp = awardDeadEnemyExp(deadSet);
      if (livingEnemies().length === 0) {
        return { waveCleared: true, defeated: false, turn: 'enemy', actor: act, events, expRes: cExp };
      }
      return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events, expRes: cExp };
    }

    // ===== B0. HOVERING GUARD DOG ROVER ACTION (SPD 140+ LASER DRONE) =====
    if (act.kind === 'guardDog' && run.guardDog) {
      const target = getPrimaryTarget();
      if (target) {
        const dmg = Math.round(run.guardDog.atk * (0.95 + Math.random() * 0.14));
        const res = damageEnemy(target, dmg, { pierce: true, multiHit: true, trueStrike: true, canInterrupt: true, src: 'allies' }, events);
        if (target.shield <= 0) {
          const burnAdd = Math.round((6 + run.guardDog.level * 4) * run.skin.burnBonus);
          target.burn += burnAdd;
        }
        run.guardDog.fireFrames = 10;
        run.combo = (run.combo || 0) + 1;
        events.push({ type: 'guardDogFire', dmg, target });
      }
      const expRes = awardDeadEnemyExp(deadSet);
      if (livingEnemies().length === 0) return { waveCleared: true, turn: 'guardDog', actor: act, events, expRes };
      return { waveCleared: false, defeated: false, turn: 'guardDog', actor: act, events, expRes };
    }

    // ===== B1. RESCUED SEAF SQUAD ACTION =====
    if (act.kind === 'seaf' && run.seafSquad && run.seafSquad.hp > 0) {
      const target = getPrimaryTarget();
      if (target) {
        const dmg = Math.round(run.seafSquad.atk * run.seafSquad.count * (0.92 + Math.random() * 0.16));
        const sfHit = damageEnemy(target, dmg, { ap: 1, multiHit: run.seafSquad.count >= 2, src: 'allies' }, events);
        run.seafSquad.fireFrames = 10;
        run.combo = (run.combo || 0) + 1;
        events.push({ type: 'seafFire', dmg: sfHit.dmg, count: run.seafSquad.count, target });
      }
      const expRes = awardDeadEnemyExp(deadSet);
      if (livingEnemies().length === 0) return { waveCleared: true, turn: 'seaf', actor: act, events, expRes };
      return { waveCleared: false, defeated: false, turn: 'seaf', actor: act, events, expRes };
    }

    // ===== B. DEPLOYED SENTRY UNIT ACTION (4 TACTICAL SENTRY TYPES!) =====
    if (act.kind === 'sentry' && run.sentry && run.sentry.hp > 0) {
      const sType = run.sentry.sentryType || 'gatling';
      const aliveNow = livingEnemies();
      if (aliveNow.length > 0) {
        const dmg = Math.round(run.sentry.atk * (0.94 + Math.random() * 0.14));
        let targets = [aliveNow[0]];
        if (sType === 'autocannon') {
          damageEnemy(aliveNow[0], dmg, { pierce: true, breaksArmor: true, canInterrupt: true, src: 'allies' }, events);
        } else if (sType === 'tesla') {
          targets = aliveNow.slice(0, 3);
          targets.forEach(t => damageEnemy(t, dmg, { aoe: true, trueStrike: true, src: 'allies' }, events));
        } else if (sType === 'flame') {
          targets = aliveNow.slice(0, 3);
          const burnAdd = Math.round((10 + run.stage.level * 3) * run.skin.burnBonus);
          targets.forEach(t => {
            damageEnemy(t, dmg, { aoe: true, src: 'allies' }, events);
            if (t.hp > 0) t.burn = (t.burn || 0) + burnAdd;
          });
        } else {
          damageEnemy(aliveNow[0], dmg, { multiHit: true, src: 'allies' }, events);
        }
        run.sentry.fireFrames = 10;
        run.combo = (run.combo || 0) + 1;
        events.push({ type: 'sentryFire', sentryType: sType, dmg, target: targets[0], targets });
      }
      const expRes = awardDeadEnemyExp(deadSet);
      if (livingEnemies().length === 0) {
        return { waveCleared: true, turn: 'sentry', actor: act, events, expRes };
      }
      return { waveCleared: false, defeated: false, turn: 'sentry', actor: act, events, expRes };
    }

    // ===== C. HELLDIVER ACTION =====
    run.counterUsedThisRound = false;
    if ((run.diveCd || 0) > 0) run.diveCd -= 1;
    if ((run.resupplyCd || 0) > 0) run.resupplyCd -= 1;
    if ((run.stimBuffTurns || 0) > 0) run.stimBuffTurns -= 1;
    if (run.skin.regenPerTurn > 0) healPlayer(run.skin.regenPerTurn);

    const cds = run.skillCds || (run.skillCds = {});
    Object.keys(cds).forEach(k => { if (cds[k] > 0) cds[k] -= 1; });

    // Optional RPG Action: RESUPPLY RECALL (uses turn, 8T CD -> +2 Support Ammo & +1 Stim)
    if (actionOpt === 'resupply') {
      run.resupplyCd = 8;
      const sup = refillSupplies(2, 1);
      const txt = `RESUPPLY +${sup.ammoGained} AMMO · +${sup.stimsGained} STIM`;
      events.push({ type: 'skinSkill', vfx: 'heal', text: txt, targets: [] });
      run.feed.push({ day: run.day, type: 'upgrade', title: 'ORBITAL RESUPPLY POD', text: `Refilled +${sup.ammoGained} Support Ammo & +${sup.stimsGained} Battle Stim!` });
      return { waveCleared: false, defeated: false, turn: 'player', actor: act, events, expRes: { gained: 0, leveled: false } };
    }

    const moveIdx = act.moveIdx || 0;
    const moveScale = moveIdx === 0 ? 1.0 : (moveIdx === 1 ? 0.75 : 0.60);
    const curAtk = Math.max(1, Math.round(getEffectiveRunAtk() * moveScale));
    const wpAp = (run.weapon && typeof run.weapon.ap === 'number') ? run.weapon.ap : 1;
    const wpAcc = (run.weapon && typeof run.weapon.acc === 'number') ? run.weapon.acc : 0.90;
    const wpPierces = wpAp >= 3;

    const isRpgManual = save.rpgTurnMode !== false && typeof actionOpt === 'string';
    const isSkillAction = typeof actionOpt === 'string' && actionOpt.startsWith('skill:');
    const chosenSkillId = isSkillAction ? actionOpt.slice(6) : null;
    const doPrimary = !isRpgManual || actionOpt === 'primary';
    const doSupport = actionOpt === 'support' || (!actionOpt && save.rpgTurnMode === false);

    // 1. Primary Weapon Shot (only when PRIMARY selected or in AUTO mode)
    const doubleLv = run.runSkills.sk_double || 0;
    const shots = doPrimary ? ((doubleLv > 0 && Math.random() < Math.min(0.55, doubleLv * 0.18)) ? 2 : 1) : 0;
    let vampHealedThisTurn = false;
    for (let s = 0; s < shots; s++) {
      const target = getPrimaryTarget();
      if (!target) break;
      const canCrit = target.shield <= 0;
      const isCrit = canCrit && (Math.random() < run.critChance);
      const execMult = ((run.runSkills.sk_exec || 0) > 0 && (target.hp / Math.max(1, target.maxHp)) < 0.35)
        ? (1 + 0.25 * run.runSkills.sk_exec) : 1;
      const raw = Math.round(curAtk * execMult * (isCrit ? (run.critMult || 1.75) : 1.0) * (0.94 + Math.random() * 0.12));
      const hitRes = damageEnemy(target, raw, { ap: wpAp, acc: wpAcc, pierce: wpPierces, multiHit: shots > 1 || (run.weapon && run.weapon.id === 'breaker'), canInterrupt: isCrit, src: 'primary', isCrit }, events);
      if (!hitRes.evaded) {
        run.combo = (run.combo || 0) + 1;
        events.push({ type: 'playerFire', dmg: hitRes.dmg, isCrit, target, weaponId: run.weapon ? run.weapon.id : 'liberator' });
      }
      if (!vampHealedThisTurn && (run.runSkills.sk_vamp || 0) > 0) {
        vampHealedThisTurn = true;
        healPlayer(run.runSkills.sk_vamp * 3);
      }
      if (isCrit && (run.runSkills.sk_crit_storm || 0) > 0 && livingEnemies().length > 0) {
        const zt = livingEnemies()[Math.floor(Math.random() * livingEnemies().length)];
        const zDmg = Math.round(curAtk * (0.55 + (run.runSkills.sk_crit_storm - 1) * 0.25));
        const zHit = damageEnemy(zt, zDmg, { ap: 3, isArc: true, trueStrike: true, src: 'skills' }, events);
        run.combo += 1;
        events.push({ type: 'skill', skillId: 'arc', dmg: zHit.dmg, targets: [zt] });
      }
      // SYNERGY: BULLETSTORM (Autocannon + Double Tap)
      if (hasSynergy('syn_barrage') && livingEnemies().length > 0) {
        const bt = getPrimaryTarget();
        const bDmg = Math.round(curAtk * 0.55);
        const bHit = damageEnemy(bt, bDmg, { ap: 2, multiHit: true, trueStrike: true, src: 'skills' }, events);
        run.combo += 1;
        events.push({ type: 'skill', skillId: 'autocannon', dmg: bHit.dmg, targets: [bt] });
      }
    }

    // 1B. Equipped In-Run Support Weapon Fire (spends 1 Ammo; only fires on 'support' or auto when ammo > 0)
    if (doSupport && run.supportWeapon && (run.supportWeapon.ammo || 0) > 0 && livingEnemies().length > 0) {
      run.supportWeapon.ammo = Math.max(0, (run.supportWeapon.ammo || 0) - 1);
      fireSupportWeaponAction(curAtk, events, 1.0);
    }

    // SYNERGY: TESLA OVERCLOCK (Arc + Speed extra move!)
    if (act.isExtraMove && hasSynergy('syn_tesla') && livingEnemies().length > 0) {
      const ts = livingEnemies().slice(0, 2);
      const tDmg = Math.round(curAtk * 0.65);
      ts.forEach(t => { damageEnemy(t, tDmg, { ap: 3, isArc: true, aoe: true, trueStrike: true, src: 'skills' }, events); });
      run.combo += 1;
      events.push({ type: 'skinSkill', vfx: 'rail', text: `OVERCLOCK -${tDmg}!`, targets: ts });
    }

    run.playerTurnCount = (run.playerTurnCount || 0) + 1;
    const peTurnId = (run.planetEffect ? run.planetEffect.id : '');
    // PERIODIC PLANETARY HAZARDS (Every 3rd Helldiver Turn!)
    if (peTurnId === 'fire_tornado' && run.playerTurnCount % 3 === 0 && livingEnemies().length > 0) {
      const fEnemies = livingEnemies();
      fEnemies.forEach(t => {
        const fd = Math.max(8, Math.round(t.maxHp * 0.06));
        t.hp = Math.max(0, t.hp - fd);
        t.burn = (t.burn || 0) + Math.max(8, Math.round(curAtk * 0.25));
        t.hurtFrames = 10;
        recordDmg('skills', fd, false);
      });
      let pBurn = Math.max(4, Math.round(run.maxHp * 0.06));
      if (run.bracing) pBurn = Math.max(1, Math.round(pBurn * 0.30));
      if (run.shield > 0) {
        const used = Math.min(run.shield, pBurn);
        run.shield -= used; pBurn -= used;
      }
      if (pBurn > 0) { run.hp = Math.max(1, run.hp - pBurn); if (run.dmgStats) run.dmgStats.dmgTaken += pBurn; }
      events.push({ type: 'skinSkill', vfx: 'napalm', text: '🔥 FIRE TORNADO!', targets: fEnemies });
    } else if (peTurnId === 'meteor_storm' && run.playerTurnCount % 3 === 0 && livingEnemies().length > 0) {
      const fEnemies = livingEnemies();
      const mt = fEnemies[Math.floor(Math.random() * fEnemies.length)];
      const md = Math.max(12, Math.round(mt.maxHp * 0.10));
      mt.hp = Math.max(0, mt.hp - md);
      mt.stunned = true;
      mt.hurtFrames = 12;
      recordDmg('skills', md, false);
      if (run.shield <= 0) {
        const jolt = Math.max(3, Math.round(run.maxHp * 0.03));
        run.hp = Math.max(1, run.hp - jolt);
        if (run.dmgStats) run.dmgStats.dmgTaken += jolt;
      }
      events.push({ type: 'skinSkill', vfx: 'bomb500', text: `☄️ METEOR -${md} STUN!`, targets: [mt] });
    }
    if (run.hasOverdrive && run.playerTurnCount % 3 === 0 && livingEnemies().length > 0) {
      const ot = getPrimaryTarget();
      const odDmg = Math.round(curAtk * 1.40 * (run.critMult || 1.75));
      const odHit = damageEnemy(ot, odDmg, { ap: 3, pierce: true, trueStrike: true, isCrit: true, src: 'skills' }, events);
      events.push({ type: 'skinSkill', vfx: 'gatling', text: `OVERDRIVE -${odHit.dmg}!`, targets: [ot] });
    }
    if ((!isRpgManual && (run.runSkills.sk_orbital_rain || 0) > 0 && run.playerTurnCount % 4 === 0 || chosenSkillId === 'sk_orbital_rain') && livingEnemies().length > 0) {
      if (chosenSkillId === 'sk_orbital_rain') cds.sk_orbital_rain = 4;
      const ts = livingEnemies().slice(0, 2);
      const oDmg = Math.round(curAtk * ((chosenSkillId === 'sk_orbital_rain' ? 1.40 : 0.42) + ((run.runSkills.sk_orbital_rain || 1) - 1) * 0.18));
      ts.forEach(t => { damageEnemy(t, oDmg, { ap: 3, acc: 0.95, breaksArmor: true, aoe: true, src: 'skills' }, events); });
      run.combo += 1;
      events.push({ type: 'skinSkill', vfx: 'orbital', text: `BARRAGE -${oDmg}!`, targets: ts });
    }

    // 2. Roguelite Active / Proc Skills (honor advertised AP & Accuracy!)
    if ((!isRpgManual && (run.runSkills.sk_ac || 0) > 0 || chosenSkillId === 'sk_ac') && livingEnemies().length > 0) {
      if (chosenSkillId === 'sk_ac') cds.sk_ac = 2;
      const t = getPrimaryTarget();
      const dmg = Math.round(curAtk * (chosenSkillId === 'sk_ac' ? 1.30 : 0.34) + curAtk * ((run.runSkills.sk_ac || 1) - 1) * 0.18);
      if (t) {
        const h = damageEnemy(t, dmg, { ap: 3, acc: 0.85, pierce: true, breaksArmor: true, canInterrupt: chosenSkillId === 'sk_ac', src: 'skills' }, events);
        if (!h.evaded) events.push({ type: 'skill', skillId: 'autocannon', dmg: h.dmg, targets: [t] });
      }
    }
    if ((!isRpgManual && (run.runSkills.sk_cluster || 0) > 0 && run.playerTurnCount % 2 === 0 || chosenSkillId === 'sk_cluster') && livingEnemies().length > 0) {
      if (chosenSkillId === 'sk_cluster') cds.sk_cluster = 3;
      const ts = livingEnemies().slice(0, 2);
      const dmg = Math.round(curAtk * (chosenSkillId === 'sk_cluster' ? 0.92 : 0.30) + curAtk * ((run.runSkills.sk_cluster || 1) - 1) * 0.15);
      ts.forEach(t => { damageEnemy(t, dmg, { ap: 1, acc: 0.90, aoe: true, src: 'skills' }, events); });
      events.push({ type: 'skill', skillId: 'cluster', dmg, targets: ts });
    }
    if ((!isRpgManual && (run.runSkills.sk_napalm || 0) > 0 || chosenSkillId === 'sk_napalm') && livingEnemies().length > 0) {
      if (chosenSkillId === 'sk_napalm') cds.sk_napalm = 2;
      const t = getPrimaryTarget();
      const burnAdd = Math.round((5 + run.runSkills.sk_napalm * 4) * run.skin.burnBonus);
      const dmg = Math.round(curAtk * (chosenSkillId === 'sk_napalm' ? 0.95 : 0.24));
      if (t) {
        const h = damageEnemy(t, dmg, { ap: 2, acc: 0.94, isFire: true, src: 'skills' }, events);
        if (!h.evaded) {
          if (t.hp > 0) t.burn += burnAdd;
          events.push({ type: 'skill', skillId: 'napalm', dmg: h.dmg, targets: [t] });
        }
      }
    }
    if ((!isRpgManual && (run.runSkills.sk_arc || 0) > 0 || chosenSkillId === 'sk_arc') && livingEnemies().length > 0) {
      if (chosenSkillId === 'sk_arc') cds.sk_arc = 2;
      const ts = livingEnemies().slice(0, 2);
      const arcPeMult = (peTurnId === 'ion_storm') ? 1.20 : (peTurnId === 'toxic_spores' ? 1.15 : 1.0);
      const dmg = Math.round(curAtk * ((chosenSkillId === 'sk_arc' ? 1.00 : 0.32) + ((run.runSkills.sk_arc || 1) - 1) * 0.16) * arcPeMult);
      ts.forEach(t => { damageEnemy(t, dmg, { ap: 3, acc: 0.92, isArc: true, src: 'skills' }, events); });
      events.push({ type: 'skill', skillId: 'arc', dmg, targets: ts });
    }

    // 3. Build Rage & Stratagem Charge
    run.rage = Math.min(run.rageMax, run.rage + Math.round(24 * run.rageMult));
    run.stratagems.forEach(sl => {
      sl.charge = Math.min(sl.def.maxCharge, sl.charge + Math.round(18 * run.chargeMult));
    });

    // 4. Unleash Helldiver Skin Signature Ultimate Skill at 100 Rage!
    if (((!isRpgManual && run.rage >= run.rageMax) || (chosenSkillId === 'ult' && run.rage >= run.rageMax)) && livingEnemies().length > 0) {
      run.rage = 0;
      const sk = run.skin;
      if (sk.id === 'b01') {
        const t = getPrimaryTarget();
        const dmg = Math.round(curAtk * 2.0);
        if (t) {
          const h = damageEnemy(t, dmg, { ap: 3, trueStrike: true, multiHit: true, breaksArmor: true, canInterrupt: true, src: 'skills' }, events);
          events.push({ type: 'skinSkill', vfx: 'gatling', text: `BARRAGE -${h.dmg}`, targets: [t] });
        }
      } else if (sk.id === 'medic') {
        const heal = Math.round(run.maxHp * 0.20);
        healPlayer(heal);
        run.shield += 16;
        events.push({ type: 'skinSkill', vfx: 'heal', text: `STIM +${heal} HP`, targets: [] });
      } else if (sk.id === 'pyro') {
        const ts = livingEnemies().slice(0, 2);
        const dmg = Math.round(curAtk * 1.05);
        ts.forEach(t => {
          damageEnemy(t, dmg, { ap: 3, trueStrike: true, isFire: true, aoe: true, breaksArmor: true, canInterrupt: true, src: 'skills' }, events);
          if (t.hp > 0) t.burn += Math.round(12 * sk.burnBonus);
        });
        events.push({ type: 'skinSkill', vfx: 'bomb500', text: `NAPALM -${dmg}`, targets: ts });
      } else if (sk.id === 'arc') {
        const ts = livingEnemies().slice(0, 2);
        const dmg = Math.round(curAtk * 1.15);
        ts.forEach(t => { damageEnemy(t, dmg, { ap: 3, trueStrike: true, isArc: true, breaksArmor: true, canInterrupt: true, src: 'skills' }, events); });
        events.push({ type: 'skinSkill', vfx: 'rail', text: `TESLA -${dmg}`, targets: ts });
      }
    }

    // 5. Auto-Fire Ready Stratagems ONLY in AUTO-BATTLE mode (manual RPG mode requires player tap!)
    if (save.rpgTurnMode === false && save.stratMode === 'auto' && livingEnemies().length > 0) {
      run.stratagems.forEach((sl, idx) => {
        if (sl.charge >= sl.def.maxCharge && (typeof sl.usesLeft !== 'number' || sl.usesLeft > 0) && livingEnemies().length > 0) {
          const res = fireStratagem(idx, deadSet);
          if (res) events.push({ type: 'strat', res });
        }
      });
    }

    // 6. Burn DoT
    const burnEvents = [];
    livingEnemies().forEach(e => {
      if (e.burn > 0) {
        const bd = e.burn;
        e.hp = Math.max(0, e.hp - bd); recordDmg('skills', bd, false);
        e.burn = Math.max(0, Math.floor(e.burn * 0.72));
        e.hurtFrames = 7;
        burnEvents.push({ enemy: e, dmg: bd });
      }
    });
    if (burnEvents.length > 0) {
      events.push({ type: 'burn', burnEvents });
      if (hasSynergy('syn_hellfire') && livingEnemies().length > 0) {
        const totalBurn = burnEvents.reduce((s, b) => s + b.dmg, 0);
        const blast = Math.max(8, Math.round(totalBurn * 0.45));
        const ts = livingEnemies().slice(0, 2);
        ts.forEach(t => { damageEnemy(t, blast, { ap: 2, isFire: true, aoe: true, trueStrike: true, src: 'skills' }, events); });
        events.push({ type: 'skill', skillId: 'cluster', dmg: blast, targets: ts });
      }
    }

    const expRes = awardDeadEnemyExp(deadSet);
    if (livingEnemies().length === 0) {
      return { waveCleared: true, turn: 'player', actor: act, events, expRes };
    }
    return { waveCleared: false, defeated: false, turn: 'player', actor: act, events, expRes };
  }

  function fireStratagem(slotIdx, deadSetOpt) {
    if (!run || run.ended) return null;
    const slot = run.stratagems[slotIdx];
    if (!slot || slot.charge < slot.def.maxCharge) return null;
    if (typeof slot.usesLeft === 'number' && slot.usesLeft <= 0) return null;
    const deadSet = deadSetOpt || new Set(run.enemies.filter(e => e.hp <= 0).map(e => e.uid));
    slot.charge = 0;
    if (typeof slot.usesLeft === 'number') slot.usesLeft = Math.max(0, slot.usesLeft - 1);
    if (run.hasOrbitalProto) run.rage = Math.min(run.rageMax, run.rage + 25);
    if (run.stratShieldGain > 0) run.shield += run.stratShieldGain;
    run.waveStratsFired = (run.waveStratsFired || 0) + 1;
    const isOrbitalChain = run.waveStratsFired >= 2;
    const stratCrit = run.stratCritChance > 0 && Math.random() < run.stratCritChance;
    const pwr = Math.round(slot.def.power * run.stratPower * (stratCrit ? 1.5 : 1) * (isOrbitalChain ? 1.25 : 1));
    let targets = [];
    let text = '';
    const tacticalEvents = [];

    if (slot.def.type === 'supportWeapon') {
      const swRes = equipSupportWeapon(slot.def.supportId);
      if (swRes) {
        const salvoEvents = [];
        const salvo = fireSupportWeaponAction(getEffectiveRunAtk(), salvoEvents, 1.35);
        targets = salvo ? salvo.targets : [];
        text = swRes.upgraded
          ? `${swRes.def.short} LV.${swRes.level} OVERCLOCK!`
          : `${swRes.def.short} DEPLOYED!`;
        run.feed.push({
          day: run.day,
          type: 'upgrade',
          title: swRes.upgraded ? `SUPPORT OVERCLOCK: ${swRes.def.name.toUpperCase()} LV.${swRes.level}` : `SUPPORT POD: ${swRes.def.name.toUpperCase()}`,
          text: `${swRes.def.desc}${salvo ? ` (Drop Salvo: -${salvo.dmg}!)` : ''}`
        });
      }
      const expRes = deadSetOpt ? { gained: 0, leveled: false } : awardDeadEnemyExp(deadSet);
      const waveCleared = !deadSetOpt && livingEnemies().length === 0;
      return { id: slot.def.id, vfx: 'supportDrop', text, targets, waveCleared, expRes };
    } else if (slot.def.type === 'guardDog') {
      const gd = deployOrOverchargeGuardDog(pwr);
      if (gd.upgraded && livingEnemies().length > 0) {
        targets = livingEnemies();
        const sweep = Math.round(gd.dog.atk * 1.15);
        targets.forEach(e => { damageEnemy(e, sweep, { ap: 3, aoe: true, trueStrike: true, src: 'stratagem' }, tacticalEvents); if (e.hp > 0) e.burn += 8; });
        text = `ROVER LV.${gd.dog.level} -${sweep}!`;
      } else {
        text = `GUARD DOG ONLINE!`;
        run.feed.push({ day: run.day, type: 'upgrade', title: 'GUARD DOG ROVER DEPLOYED', text: `Hovering shoulder drone active: ${gd.dog.atk} ATK, SPD ${gd.dog.spd} Laser!` });
      }
      const expRes = deadSetOpt ? { gained: 0, leveled: false } : awardDeadEnemyExp(deadSet);
      const waveCleared = !deadSetOpt && livingEnemies().length === 0;
      return { id: slot.def.id, vfx: 'laser', text, targets, waveCleared, expRes };
    } else if (slot.def.type === 'sentry') {
      const sType = slot.def.sentryType || 'gatling';
      const sTag = slot.def.tag || 'SNT';
      const sSprite = slot.def.spriteKey || 'ally_sentry';
      const sHp = Math.round((85 + run.maxHp * 0.25) * (slot.def.sentryHpScale || 1) * (run.sentryHpMult || 1));
      const sAtk = Math.round((Math.round(run.baseAtk * 0.75) + Math.round(pwr * 0.30)) * (slot.def.sentryAtkScale || 1) * (run.sentryAtkMult || 1));
      const sSpd = (slot.def.sentrySpd || 120) + (run.sentrySpdBonus || 0);
      if (run.sentry && run.sentry.hp > 0 && run.sentry.sentryType === sType) {
        run.sentry.maxHp = Math.max(run.sentry.maxHp, sHp);
        run.sentry.hp = run.sentry.maxHp;
        run.sentry.atk = Math.round(run.sentry.atk * 1.25);
        text = `${slot.def.short} OVERCHARGE!`;
      } else {
        run.sentry = { name: slot.def.name, sentryType: sType, spriteKey: sSprite, tag: sTag, maxHp: sHp, hp: sHp, atk: sAtk, spd: sSpd, hurtFrames: 0, fireFrames: 0 };
        run.turnQueue = (run.turnQueue || []).filter(item => item.kind !== 'sentry');
        getSpeedInitiatives(sSpd).forEach((init, i) => {
          run.turnQueue.push({ kind: 'sentry', label: i === 0 ? sTag : `${sTag}×${i + 1}`, spd: sSpd, initiative: init, prio: 2 });
        });
        run.turnQueue.sort((a, b) => (b.initiative - a.initiative) || (b.prio - a.prio));
        text = `${slot.def.short} ONLINE! (${sHp} HP)`;
        run.feed.push({ day: run.day, type: 'upgrade', title: `${slot.def.name.toUpperCase()} DEPLOYED`, text: `${sHp} HP · ${sAtk} ATK · ${sSpd} SPD — ${slot.def.desc || 'Frontline turret online!'}` });
      }
      return { id: slot.def.id, vfx: 'sentryDeploy', text, targets: [], waveCleared: false, expRes: { gained: 0, leveled: false } };
    } else if (slot.def.type === 'heal') {
      healPlayer(pwr);
      run.acidStacks = 0;
      const sup = refillSupplies(2, 1);
      text = `+${pwr} HP` + (sup.stimsGained ? ` +${sup.stimsGained}STIM` : '') + (sup.ammoGained ? ` +${sup.ammoGained}AMMO` : '');
    } else if (slot.def.type === 'shield') {
      run.shield += pwr;
      run.acidStacks = 0;
      text = `+${pwr} SHD`;
    } else if (slot.def.type === 'aoe') {
      targets = livingEnemies();
      targets.forEach(e => damageEnemy(e, pwr, { ap: 3, pierce: true, aoe: true, breaksArmor: true, canInterrupt: true, src: 'stratagem' }, tacticalEvents));
      text = `${slot.def.short} -${pwr}`;
    } else {
      const t = getPrimaryTarget();
      if (t) {
        damageEnemy(t, pwr, { ap: 3, pierce: true, trueStrike: true, breaksArmor: true, canInterrupt: true, src: 'stratagem' }, tacticalEvents);
        targets = [t];
      }
      text = `${slot.def.short} -${pwr}`;
    }

    const expRes = deadSetOpt ? { gained: 0, leveled: false } : awardDeadEnemyExp(deadSet);
    const waveCleared = !deadSetOpt && livingEnemies().length === 0;
    return { id: slot.def.id, vfx: slot.def.vfx, text, targets, waveCleared, expRes, tacticalEvents };
  }

  function completeCurrentWave() {
    if (!run || run.ended || run.phase !== 'combat') return { finished: false, skipped: true };
    run.turnQueue = [];
    const reqGain = Math.round(run.waveDef.rewardReq * run.lootMult);
    const smpGain = Math.max(1, Math.round(run.waveDef.rewardSmp * run.lootMult));
    let rareGain = 0;
    let superGain = 0;
    if (run.mode === 'endless') {
      if (run.endlessWave >= 6) rareGain = run.waveDef.isBoss ? 3 : 1;
      if (run.endlessWave >= 12) superGain = run.waveDef.isBoss ? 2 : 1;
    } else {
      const lv = run.stage.level || 1;
      const diffId = run.difficulty ? run.difficulty.id : 'cadet';
      if (run.waveDef.isEliteWave || run.waveDef.isBoss || run.waveDef.isBounty) {
        if (lv >= 3 || diffId === 'hard' || diffId === 'helldive') rareGain = run.waveDef.isBoss ? 2 : 1;
        if (lv >= 6 || (lv >= 3 && diffId === 'helldive')) superGain = run.waveDef.isBoss ? 2 : 1;
      }
    }
    run.earnedReq += reqGain;
    run.earnedSamples += smpGain;
    run.earnedRare = (run.earnedRare || 0) + rareGain;
    run.earnedSuper = (run.earnedSuper || 0) + superGain;
    const extraSmpTxt = (rareGain > 0 ? ` +${rareGain}🟠` : '') + (superGain > 0 ? ` +${superGain}🟣` : '');
    run.enemies = [];

    if (run.waveHeal > 0) healPlayer(run.waveHeal);

    if (run.mode === 'endless') {
      if (run.endlessWave > (save.bestEndlessWave || 0)) {
        save.bestEndlessWave = run.endlessWave;
        persist();
      }
      healPlayer(Math.round(run.maxHp * 0.14));
      let boxTxt = '';
      if (run.endlessWave % 10 === 0) {
        run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
        boxTxt = ' +1🎁 SUPER CRATE!';
      } else if (run.endlessWave % 5 === 0) {
        run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
        boxTxt = ' +1📦 SUPPLY CRATE!';
      }
      if (run.waveDef.isBoss) {
        run.pendingLevelUps += 1;
      }
      run.phase = 'adventure';
      run.feed.push({
        day: run.day,
        type: 'victory',
        title: `WAVE ${run.endlessWave} CLEARED!`,
        text: `Earned +${reqGain} REQ & +${smpGain}🟢${extraSmpTxt}.${boxTxt}${run.waveDef.isBoss ? ' BOSS BONUS: Free Skill Draft!' : ''}`
      });
      saveRunSnapshot();
      return { finished: false, reqGain, smpGain };
    }

    // Pelican-1 Extraction Holdout Progression (Wave 1/2 -> Wave 2/2 -> Double Rewards!)
    if (run.holdoutActive && run.waveDef.isHoldoutWave) {
      if (run.holdoutWave < (run.holdoutMaxWaves || 2)) {
        run.holdoutWave += 1;
        const healAmt = Math.round(run.maxHp * 0.12);
        healPlayer(healAmt);
        const hw2 = buildHoldoutWave(run.holdoutWave);
        run.phase = 'combat';
        spawnWave(run.waveIdx, hw2);
        run.feed.push({
          day: run.day,
          type: 'combat',
          title: `🚁 PELICAN-1 ETA 30s · WAVE ${run.holdoutWave}/${run.holdoutMaxWaves}`,
          text: `Wave 1 repelled (+${healAmt} HP)! Hold the final heavy assault to lock in 2× SAMPLES & +1 BONUS CRATE!`
        });
        saveRunSnapshot();
        return { finished: false, holdoutNextWave: true, holdoutWave: run.holdoutWave, reqGain, smpGain };
      }
      run.holdoutSuccess = true;
      finishRun(true);
      return { finished: true, holdoutSuccess: true, reqGain, smpGain };
    }

    // Post-Boss Pelican-1 Extraction Dilemma (Campaign & Daily Op)
    if (!run.waveDef.isBounty && !run.holdoutActive && (run.waveDef.isBoss || run.waveIdx >= run.stage.waves.length - 1)) {
      run.pendingExtraction = true;
      run.phase = 'extraction';
      run.feed.push({
        day: run.day,
        type: 'victory',
        title: 'STAGE BOSS ELIMINATED · PELICAN-1 READY',
        text: 'Extract now with 100% rewards, or hold LZ for 2 waves to DOUBLE all Samples + 1 Bonus Crate!'
      });
      saveRunSnapshot();
      return { finished: false, extractionPrompt: true, reqGain, smpGain };
    }

    let eliteBonus = false;
    let waveBoxTxt = '';
    if (run.waveDef.isRouteRaid) {
      const rB = run.waveDef.raidRareBonus || 2;
      const sB = run.waveDef.raidSuperBonus || 0;
      run.earnedRare = (run.earnedRare || 0) + rB;
      run.earnedSuper = (run.earnedSuper || 0) + sB;
      run.pendingLevelUps += 1;
      eliteBonus = true;
      waveBoxTxt = ` +${rB}🟠` + (sB > 0 ? ` +${sB}🟣` : '') + ' RAID LOOT!';
    } else if (run.waveDef.guaranteedSuperBox) {
      run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
      waveBoxTxt = ' +1🎁 SUPER CRATE!';
    } else if (run.waveDef.isEliteWave) {
      if (Math.random() < 0.55) {
        run.pendingLevelUps += 1;
        eliteBonus = true;
      }
      const boxRate = (run.difficulty && run.difficulty.id !== 'cadet') ? 0.40 : 0.25;
      if (Math.random() < boxRate) {
        run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
        waveBoxTxt = ' +1📦 CRATE!';
      }
    }
    run.phase = 'adventure';
    run.feed.push({
      day: run.day,
      type: 'victory',
      title: `${run.waveDef.name.toUpperCase()} CLEARED!`,
      text: `Earned +${reqGain} REQ & +${smpGain}🟢${extraSmpTxt}.${waveBoxTxt}${eliteBonus ? ' ELITE DROP: Bonus Skill Draft!' : ''}`
    });
    saveRunSnapshot();
    return { finished: false, reqGain, smpGain };
  }

  function finishRun(victory) {
    if (!run || run.ended) return;
    run.ended = true;
    run.victory = victory;

    if (victory) {
      save.winStreak = Math.min(99, (save.winStreak || 0) + 1);
      const streakMult = 1 + Math.min(5, save.winStreak) * 0.05;
      run.streakBonusPct = Math.min(5, save.winStreak) * 5;
      const drops = getStageSampleDrops(run.stage, run.difficulty);
      const crateDrops = getStageCrateDrops(run.stage, run.difficulty);
      run.earnedReq += Math.round(run.stage.reqReward * run.lootMult * streakMult);
      run.earnedSamples += Math.round(drops.common * streakMult);
      run.earnedRare = (run.earnedRare || 0) + Math.round(drops.rare * streakMult);
      run.earnedSuper = (run.earnedSuper || 0) + drops.super;
      if (run.mode === 'daily') {
        run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 2;
        run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
        if (save.dailyClearedDate !== run.dailyDate) {
          save.dailyClearedDate = run.dailyDate;
          run.earnedReq += 250;
          run.earnedSamples += 15;
          run.earnedRare = (run.earnedRare || 0) + 4;
          run.earnedSuper = (run.earnedSuper || 0) + 2;
          run.dailyFirstClear = true;
        }
      } else if (run.mode === 'campaign') {
        run.earnedBoxesStd = (run.earnedBoxesStd || 0) + crateDrops.std;
        let supWon = crateDrops.super;
        if (crateDrops.supChance > 0 && Math.random() < crateDrops.supChance) supWon += 1;
        run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + supWon;
        if (!save.clearedStages.includes(run.stage.id)) {
          save.clearedStages.push(run.stage.id);
        }
        if (run.difficulty && run.difficulty.id === 'helldive') {
          save.helldiveWins = (save.helldiveWins || 0) + 1;
        }
      }
    }
    if (victory && run.holdoutSuccess) {
      run.earnedSamples = (run.earnedSamples || 0) * 2;
      run.earnedRare = (run.earnedRare || 0) * 2;
      run.earnedSuper = (run.earnedSuper || 0) * 2;
      const highTier = (run.stage.level >= 4) || run.mode === 'daily' || (run.difficulty && run.difficulty.id !== 'cadet');
      if (highTier) {
        run.earnedBoxesSuper = (run.earnedBoxesSuper || 0) + 1;
        run.holdoutBonusCrate = 'super';
      } else {
        run.earnedBoxesStd = (run.earnedBoxesStd || 0) + 1;
        run.holdoutBonusCrate = 'std';
      }
    }
    if (!victory) {
      save.winStreak = 0;
      if (run.holdoutActive) {
        run.holdoutFailed = true;
        const lostC = Math.ceil((run.earnedSamples || 0) * 0.5);
        const lostR = Math.ceil((run.earnedRare || 0) * 0.5);
        const lostS = Math.ceil((run.earnedSuper || 0) * 0.5);
        run.holdoutSamplesLost = { common: lostC, rare: lostR, super: lostS };
        run.earnedSamples = Math.max(0, (run.earnedSamples || 0) - lostC);
        run.earnedRare = Math.max(0, (run.earnedRare || 0) - lostR);
        run.earnedSuper = Math.max(0, (run.earnedSuper || 0) - lostS);
      }
    }
    save.req += run.earnedReq;
    save.samples += run.earnedSamples;
    save.samplesRare = (save.samplesRare || 0) + (run.earnedRare || 0);
    save.samplesSuper = (save.samplesSuper || 0) + (run.earnedSuper || 0);
    save.boxes = save.boxes || { std: 0, super: 0 };
    save.boxes.std = (save.boxes.std || 0) + (run.earnedBoxesStd || 0);
    save.boxes.super = (save.boxes.super || 0) + (run.earnedBoxesSuper || 0);
    clearRunSnapshot();
    persist();
  }


  // =========================================================================
  // P0/P1 TACTICAL ANALYTICS: Recommended CP, Synergy Progress, Enemy Intel & Post-Run Coach
  // =========================================================================
  const STAGE_REC_CP = [0, 1150, 1550, 2050, 2700, 3500, 4500, 5800, 7400];

  function getRecommendedCP(stageLevel, diffId) {
    const lv = Math.max(1, Math.min(8, stageLevel || 1));
    const base = STAGE_REC_CP[lv] || 320;
    const dMult = diffId === 'helldive' ? 1.55 : (diffId === 'hard' ? 1.25 : 1.0);
    const recCP = Math.round(base * dMult);
    const curCP = getCombatPower();
    const ratio = curCP / Math.max(1, recCP);
    let label = 'SAFE', cls = 'safe';
    if (ratio < 0.72) { label = 'LETHAL'; cls = 'lethal'; }
    else if (ratio < 0.92) { label = 'RISKY'; cls = 'risky'; }
    else if (ratio < 1.15) { label = 'FAIR'; cls = 'fair'; }
    return { curCP, recCP, ratio, label, cls };
  }

  function getSynergyProgress() {
    if (!run) return [];
    const skMap = run.runSkills || {};
    const allSkills = window.HD_DATA.LEVEL_UP_SKILLS || [];
    return (window.HD_DATA.SYNERGIES || []).map(sy => {
      const reqList = sy.req || [];
      const owned = reqList.filter(id => (skMap[id] || 0) > 0);
      const missing = reqList.filter(id => !(skMap[id] || 0)).map(id => {
        const def = allSkills.find(x => x.id === id);
        return def ? def.name : id;
      });
      return {
        ...sy,
        ownedCount: owned.length,
        totalReq: reqList.length,
        active: owned.length >= reqList.length,
        missingNames: missing,
      };
    });
  }

  function getEnemyTraitGuide(enemies) {
    const alive = (enemies || []).filter(e => e.hp > 0);
    const items = [];
    if (alive.some(e => e.charging)) {
      items.push({ key: 'charge', title: '⚠ SUPER CHARGE', color: '#ef4444', effect: 'Enemy is charging a devastating 2.1× strike next turn!', counter: 'Tap DIVE (50% DR + Counter) or hit with Crit / Railgun / Stratagem to INTERRUPT & STUN.' });
    }
    if (alive.some(e => e.shield > 0)) {
      items.push({ key: 'shield', title: 'ENERGY AEGIS SHIELD', color: '#38bdf8', effect: 'Absorbs incoming hits before HP takes damage.', counter: 'Rapid / Multi-hit weapons (Liberator, MG-43, Gatling) deal 2× Shield Shred & STUN on break.' });
    }
    if (alive.some(e => e.armor > 0 && !e.armorBroken)) {
      items.push({ key: 'armor', title: 'HEAVY ARMOR PLATING', color: '#f59e0b', effect: 'Reduces non-piercing primary damage significantly.', counter: 'Use AC-8 Autocannon, RS-422 Railgun, Orbital/500kg Stratagems, or Armor-Piercing weapons to SHATTER.' });
    }
    if (alive.some(e => e.cloaked)) {
      items.push({ key: 'cloak', title: 'OPTICAL CLOAK', color: '#a855f7', effect: '50% chance to evade single-target attacks.', counter: 'AoE attacks, ARC-3 Arc Thrower, Guard Dog Rover, or Stratagems bypass & REVEAL cloak.' });
    }
    if ((run && run.acidStacks > 0) || alive.some(e => e.appliesAcid)) {
      items.push({ key: 'acid', title: 'ACID CORROSION', color: '#a3e635', effect: 'Shreds your DEF per stack (-10% DEF each).', counter: 'Tap DIVE to immediately PURGE all Acid stacks and gain shield.' });
    }
    if (alive.some(e => (e.regenPct || e.regen || 0) > 0)) {
      items.push({ key: 'regen', title: 'AUTO-REPAIR / REGEN', color: '#34d399', effect: 'Regenerates HP every turn unless suppressed.', counter: 'Apply BURN (FLAM-40 / Napalm / Incendiary) to cut enemy healing in half!' });
    }
    if (alive.some(e => e.enraged)) {
      items.push({ key: 'enrage', title: 'BOSS ENRAGED (<40% HP)', color: '#ff5252', effect: '+25% SPD and +20% ATK until eliminated.', counter: 'Save your Stratagem burst & DIVE for the final 40% execution phase.' });
    }
    return items;
  }

  function getPostRunCoach(victory) {
    const tips = [];
    let action = null; // { label, nav, subtab }
    const totalCrates = ((save.boxes && save.boxes.std) || 0) + ((save.boxes && save.boxes.super) || 0);
    if (totalCrates > 0) {
      tips.push(`You have ${totalCrates} unopened Supply Crate${totalCrates > 1 ? 's' : ''} ready to boost your CP!`);
      action = { label: `📦 OPEN ${totalCrates} CRATE${totalCrates > 1 ? 'S' : ''}`, nav: 'armory', subtab: 'crates' };
    }
    if (!victory && run) {
      const cpInfo = getRecommendedCP(run.stage.level, (run.difficulty && run.difficulty.id) || 'cadet');
      if (cpInfo.ratio < 0.88) {
        tips.push(`Your CP (${cpInfo.curCP}) is below recommended (${cpInfo.recCP}) for Stage ${run.stage.level}. Enhance Gear Slots or farm earlier stages for Crates.`);
      }
      if ((save.equippedStratagems || []).length < 3 && save.req >= 350 && save.samples >= 8) {
        tips.push('You can afford to unlock a 3rd Stratagem (Gatling Sentry / Stims) in Armory → Stratagems!');
        if (!action) action = { label: '⚡ UNLOCK STRATAGEM', nav: 'armory', subtab: 'stratagems' };
      } else if (save.req >= 260 && save.samples >= 4) {
        tips.push('You have enough REQ & Samples to upgrade your Orbital Talent Matrix or Gear Slots.');
        if (!action) action = { label: '🧬 UPGRADE TALENTS', nav: 'skills', subtab: null };
      }
      if (run.acidStacks >= 2) {
        tips.push('Tip: Tap DIVE when afflicted with Acid or when enemies show ⚠ CHARGING to cut damage by 50% and purge Acid.');
      }
    } else if (victory && run) {
      if (run.stage.level >= 2 && (save.samplesRare || 0) < 4) {
        tips.push('Ready for 🟠 Rare Samples? Try HARD difficulty or Stage 3+ to unlock Tier-3 Talents & Gear +5.');
      } else if (run.stage.level >= 5 && (save.samplesSuper || 0) < 2) {
        tips.push('Need 🟣 Super Samples? Challenge Stage 6+ or Stage 3+ on HELLDIVE difficulty!');
      }
    }
    if (!victory && tips.length === 0) tips.push('Tap 📊 BUILD during runs to complete 2-skill Synergies, and save ⚠ DIVE for enemy Super Charges!');
    return { tips: tips.slice(0, 2), action };
  }

  return {
    getSave, getRun, livingEnemies, getPrimaryTarget, getLockedTarget, setLockedTarget, cycleLockedTarget,
    getSkillRank, getSkillCost, isSkillReqMet, isSkillActive, getEffectiveSkillRank, switchSkillBranch, getTotalSkillRanks, getTotalMaxRanks, getBranchRanks, previewSkillUpgrade, respecSkills, getSpeedInitiatives, canUpgradeSkill, upgradeSkill,
    getActiveSlot, listSaveSlots, switchSaveSlot, resetSaveSlot, exportSaveCode, importSaveCode, hasSavedRun, getSavedRunMeta, resumeSavedRun, clearRunSnapshot, saveRunSnapshot,
    getRarityDef, getSlotTemplates, getGearTemplate, getGearItem, getEquippedGearItem, getSlotLevel, getSlotUpgradeCost, upgradeSlot,
    getEquippedSkin, getEquippedWeapon, getEquippedArmor, getEquippedCape, getEquippedBooster, getLoadoutStats, getCombatPower, previewLoadoutWith, previewLoadoutWithGearUid,
    equipGearUid, autoEquipBest, canMergeGear, mergeGear, mergeAllGear, salvageGear, getStageCrateDrops, openCrate, buyCrateWithReq,
    canAffordUnlock,
    buyOrEquip, buyOrToggleStratagem,
    setStratMode, toggleSpeed, getDifficulty, setDifficulty, selectStage, isStageUnlocked, isStageCleared,
    getGameMode, setGameMode, getGearLevel, getGearUpgradeCost, upgradeGear, getStageSampleDrops, getSkillSampleCost, getDailyInfo, getMissionsStatus, hasClaimableMissions, claimMission, buildShareSummary,
    getActiveSynergies, getSynergyMatchForSkill, getEffectiveRunAtk, getEffectiveRunSpd, rerollLevelUpDrafts,
    getHighestUnlockedStage, toggleAutoMarch, spinOrbitalRoulette,
    startRun, advanceDay, chooseEventOption, chooseRouteBranch, chooseCampOption, chooseExtraction, stepAutoCombat, peekNextCombatActor,
    getAvailableRpgSkills, useBattleStim, refillSupplies, setMissionPassive, toggleRpgTurnMode, fireStratagem, triggerDiveBrace, getSupportWeaponDef, getRecommendedCP, getSynergyProgress, getEnemyTraitGuide, getPostRunCoach, getPlanetEffect,
    buildLevelUpDrafts, applyLevelUpSkill, completeCurrentWave, finishRun, persist
  };
})();
