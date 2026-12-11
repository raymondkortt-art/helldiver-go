// Helldiver Go! v0.9.5 — Capybara Go! Auto-Battle, EXP Level-Up, 1-Stage-1-Level & Skin Abilities Engine

window.HD_ENGINE = (() => {
  const SAVE_KEY = 'helldiver_go_save_v095';
  const SLOT_META_KEY = 'helldiver_go_active_slot';
  const SLOT_KEYS = [SAVE_KEY, SAVE_KEY + '_slot2', SAVE_KEY + '_slot3'];

  const DEFAULT_SAVE = {
    req: 160,
    samples: 8,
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
    unlockedStratagems: ['precision', 'eagle500', 'gatling', 'shield'],
    equippedStratagems: ['precision', 'eagle500', 'gatling', 'shield'],
    skills: {},
    activeBranches: {},
    stratMode: 'auto',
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

  function respecSkills() {
    let refund = 0;
    window.HD_DATA.SKILL_TREE.forEach(n => {
      const r = getSkillRank(n.id);
      for (let i = 0; i < r; i++) refund += n.costReq + i * n.costStep;
    });
    if (refund <= 0) return 0;
    save.skills = {};
    save.activeBranches = {};
    save.req += refund;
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
    if (save.req < cost) return { ok: false, reason: 'Need ' + cost + ' REQ' };
    return { ok: true, cost };
  }

  function upgradeSkill(id) {
    const c = canUpgradeSkill(id);
    if (!c.ok) return false;
    const node = window.HD_DATA.SKILL_TREE.find(n => n.id === id);
    save.req -= c.cost;
    save.skills[id] = getSkillRank(id) + 1;
    if (node && node.choiceGroup) {
      if (!save.activeBranches) save.activeBranches = {};
      save.activeBranches[node.choiceGroup] = id;
    }
    persist();
    return true;
  }

  function getEquippedSkin() {
    return window.HD_DATA.SKINS.find(x => x.id === save.equippedSkin) || window.HD_DATA.SKINS[0];
  }
  function getEquippedWeapon() {
    return window.HD_DATA.WEAPONS.find(x => x.id === save.equippedWeapon) || window.HD_DATA.WEAPONS[0];
  }
  function getEquippedArmor() {
    return window.HD_DATA.ARMORS.find(x => x.id === save.equippedArmor) || window.HD_DATA.ARMORS[0];
  }
  function getEquippedCape() {
    return window.HD_DATA.CAPES.find(x => x.id === save.equippedCape) || window.HD_DATA.CAPES[0];
  }

  function getLoadoutStats() {
    const sk = getEquippedSkin();
    const wp = getEquippedWeapon();
    const ar = getEquippedArmor();
    const cp = getEquippedCape();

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

    const dmgMult = (1 + coreRk * 0.08 + bDmgRk * 0.12 + bCdmgRk * 0.08) * (ar.id === 'arm_exo' ? 1.10 : 1);
    const atk = Math.round((wp.atk + sk.bonusAtk) * dmgMult);
    const maxHp = ar.hp + sk.bonusHp + coreRk * 15 + lHpRk * 25;
    const def = ar.def + lDefRk * 3;
    const critChance = Math.min(0.80, wp.crit + sk.bonusCrit + cp.crit + bCritRk * 0.07);
    const critMult = 1.75 + bCdmgRk * 0.25;
    const expMult = sk.expMult * cp.expMult * (1 + lExpRk * 0.15);
    const stratPower = 1 + oPowerRk * 0.20 + (getEffectiveSkillRank('k_orbital') > 0 ? 0.25 : 0);
    const chargeMult = (1 + oChargeRk * 0.12) * (wp.id === 'scorcher' ? 1.3 : 1) * sk.rageMult;
    const rageMult = sk.rageMult * (1 + bRageRk * 0.15);
    const startShield = (ar.id === 'arm_hero' ? 15 : 0) + (cp.id === 'cape_bast' ? 20 : 0) + lDefRk * 16;
    const startCharge = oStartRk * 0.25;
    const lootMult = 1 + lLootRk * 0.25;

    // Speed system: 100 default for Helldiver (+ skin/talent bonuses)
    const skinSpd = sk.id === 'arc' ? 25 : (sk.id === 'pyro' ? 15 : (sk.id === 'medic' ? 10 : 0));
    const spd = 100 + skinSpd + bCritRk * 15 + lExpRk * 25;

    const sentryHpMult = 1 + oSentryRk * 0.40;
    const sentryAtkMult = 1 + oSentryRk * 0.30;
    const sentrySpdBonus = oSentryRk * 25;

    return {
      atk, maxHp, def, spd, critChance, critMult, expMult, stratPower, chargeMult, rageMult,
      startShield, startCharge, lootMult, sentryHpMult, sentryAtkMult, sentrySpdBonus,
      hasOverdrive: getEffectiveSkillRank('k_overdrive') > 0,
      hasOrbitalProto: getEffectiveSkillRank('k_orbital') > 0,
      hasUndying: getEffectiveSkillRank('k_undying') > 0,
      skin: sk, weapon: wp, armor: ar, cape: cp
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
      if (save.req < item.costReq) return false;
      save.req -= item.costReq;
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
      if (save.req < s.costReq) return false;
      save.req -= s.costReq;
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
  function toggleSpeed() { save.speed = save.speed === 1 ? 2 : 1; persist(); return save.speed; }
  function selectStage(id) { save.selectedStage = id; persist(); }
  function isStageUnlocked(st) { return !st.unlockReq || save.clearedStages.includes(st.unlockReq); }
  function isStageCleared(st) { return save.clearedStages.includes(st.id); }

  function livingEnemies() {
    if (!run) return [];
    return run.enemies.filter(e => e.hp > 0).sort((a, b) => a.laneX - b.laneX);
  }

  // ==================== START STAGE RUN (1 STAGE = 1 LEVEL) ====================
  function startRun(stageId) {
    const stage = window.HD_DATA.STAGES.find(s => s.id === stageId) || window.HD_DATA.STAGES[0];
    const st = getLoadoutStats();
    const stratagems = save.equippedStratagems.map(id => {
      const def = window.HD_DATA.STRATAGEMS.find(s => s.id === id);
      return { def, charge: Math.round(def.maxCharge * st.startCharge) };
    });

    run = {
      stage,
      planet: { id: stage.bgKey.replace('bg_', ''), name: stage.name, bgKey: stage.bgKey },
      skin: st.skin,
      weapon: st.weapon,
      armor: st.armor,
      cape: st.cape,
      baseAtk: st.atk,
      atkMult: 1,
      def: st.def,
      spd: st.spd,
      sentryHpMult: st.sentryHpMult,
      sentryAtkMult: st.sentryAtkMult,
      sentrySpdBonus: st.sentrySpdBonus,
      sentry: null,
      turnQueue: [],
      critChance: st.critChance,
      critMult: st.critMult,
      hasOverdrive: st.hasOverdrive,
      hasOrbitalProto: st.hasOrbitalProto,
      undyingReady: st.hasUndying,
      playerTurnCount: 0,
      expMult: st.expMult,
      stratPower: st.stratPower,
      chargeMult: st.chargeMult,
      rageMult: st.rageMult,
      startShield: st.startShield,
      lootMult: st.lootMult,

      maxHp: st.maxHp,
      hp: st.maxHp,
      shield: st.startShield,
      rage: 0,
      rageMax: 100,

      // EXP-driven Level-Up system!
      level: 1,
      exp: 0,
      expNext: 45,
      pendingLevelUps: 0,
      runSkills: {},

      day: 0,
      maxDays: stage.days,
      phase: 'adventure', // 'adventure' | 'combat'
      waveIdx: -1,
      waveDef: null,
      enemies: [],
      activeEvent: null,
      stratagems,
      earnedReq: 0,
      earnedSamples: 0,
      ended: false,
      victory: false,
      feed: [
        { day: 0, type: 'info', title: `STAGE ${stage.level}: ${stage.name.toUpperCase()}`, text: `${st.skin.name} deployed! Earn EXP from fights & events to Level Up skills.` }
      ]
    };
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

  function buildLevelUpDrafts() {
    const pool = window.HD_DATA.LEVEL_UP_SKILLS.slice().sort(() => Math.random() - 0.5);
    return pool.slice(0, 3);
  }

  function applyLevelUpSkill(skillId) {
    if (!run) return null;
    const sk = window.HD_DATA.LEVEL_UP_SKILLS.find(x => x.id === skillId);
    if (!sk) return null;
    run.runSkills[skillId] = (run.runSkills[skillId] || 0) + 1;
    if (run.pendingLevelUps > 0) run.pendingLevelUps -= 1;

    if (skillId === 'sk_atk') run.atkMult += 0.22;
    else if (skillId === 'sk_strat') { run.stratPower += 0.30; run.chargeMult += 0.20; }
    else if (skillId === 'sk_hp') { run.maxHp += 35; run.hp = Math.min(run.maxHp, run.hp + 45); }
    else if (skillId === 'sk_rage') { run.rageMult += 0.35; }
    else if (skillId === 'sk_speed') { run.spd += 50; if (run.phase === 'combat') buildRoundQueue(); }

    run.feed.push({
      day: run.day,
      type: 'upgrade',
      title: `LV.${run.level} SKILL: ${sk.name}`,
      text: `${sk.desc} (Lv.${run.runSkills[skillId]})`
    });
    return sk;
  }

  function getSpeedInitiatives(spd) {
    const s = Math.max(10, Math.round(spd || 100));
    const moves = s >= 150 ? 1 + Math.floor((s - 100) / 50) : 1;
    const out = [];
    for (let m = 0; m < moves; m++) {
      out.push(Number((s * Math.pow(0.5, m)).toFixed(1)));
    }
    return out;
  }

  function buildRoundQueue() {
    if (!run) return [];
    const q = [];
    // 1. Helldiver actions
    getSpeedInitiatives(run.spd).forEach((init, idx) => {
      q.push({ kind: 'player', label: idx === 0 ? 'HD' : `HD×${idx + 1}`, spd: run.spd, initiative: init, prio: 3 });
    });
    // 2. Deployed Sentry unit actions (if alive)
    if (run.sentry && run.sentry.hp > 0) {
      getSpeedInitiatives(run.sentry.spd).forEach((init, idx) => {
        q.push({ kind: 'sentry', label: idx === 0 ? 'SNT' : `SNT×${idx + 1}`, spd: run.sentry.spd, initiative: init, prio: 2 });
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

  function spawnWave(idx) {
    const w = run.stage.waves[idx];
    run.waveIdx = idx;
    run.waveDef = w;
    run.combatTurn = 'player';
    run.sentry = null;
    run.shield = Math.max(run.shield, run.startShield);
    run.enemies = w.units.map((u, i) => ({
      uid: idx * 10 + i,
      name: u.name,
      sprite: u.sprite,
      maxHp: u.hp,
      hp: u.hp,
      atk: u.atk,
      spd: u.spd || 70,
      exp: u.exp || 24,
      isBoss: !!u.isBoss,
      burn: 0,
      laneX: 330 + i * 55,
      hurtFrames: 0,
      lungeFrames: 0
    }));
    buildRoundQueue();
  }

  // ==================== CAPYBARA GO! DAY PROGRESSION ====================
  function advanceDay() {
    if (!run || run.ended || run.phase !== 'adventure' || run.activeEvent || run.pendingLevelUps > 0) return null;
    if (run.sentry && run.sentry.hp > 0) {
      run.departingSentry = { hp: run.sentry.hp, maxHp: run.sentry.maxHp, spd: run.sentry.spd, offsetX: 0 };
      run.sentry = null;
    }
    run.day = Math.min(run.maxDays, run.day + 1);
    run.hp = Math.min(run.maxHp, run.hp + 6);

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
      return { kind: 'combat', day: run.day, isBoss };
    }

    // Exploration EXP + Field Event
    const expRes = gainExp(10);
    const pool = window.HD_DATA.ADVENTURE_EVENTS;
    const ev = pool[Math.floor(Math.random() * pool.length)];
    run.activeEvent = ev;
    run.feed.push({
      day: run.day,
      type: 'event',
      title: ev.title,
      text: `${ev.text} (+${expRes.gained} EXP)`
    });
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
      bonusExp = 45;
      run.atkMult += 0.18;
      run.hp = Math.max(1, run.hp - 12);
    } else if (ch.effect === 'heal_shield') {
      bonusExp = 25;
      run.hp = Math.min(run.maxHp, run.hp + 35);
      run.shield += 20;
    } else if (ch.effect === 'exp_atk') {
      bonusExp = 45;
      run.atkMult += 0.14;
    } else if (ch.effect === 'strat_boost') {
      bonusExp = 30;
      run.stratPower += 0.25;
      run.stratagems.forEach(s => { s.charge = Math.min(s.def.maxCharge, s.charge + Math.round(s.def.maxCharge * 0.5)); });
    } else if (ch.effect === 'exp_big') {
      bonusExp = 55;
      run.earnedSamples += 3;
    } else if (ch.effect === 'shield_big') {
      bonusExp = 25;
      run.shield += 40;
    } else if (ch.effect === 'dmg_safe') {
      bonusExp = 30;
      run.atkMult += 0.20;
    } else if (ch.effect === 'sample_exp') {
      bonusExp = 50;
      run.earnedSamples += 4;
    } else if (ch.effect === 'charge_req') {
      bonusExp = 25;
      if (run.stratagems[0]) run.stratagems[0].charge = run.stratagems[0].def.maxCharge;
    } else if (ch.effect === 'all_boost') {
      bonusExp = 40;
      run.atkMult += 0.12;
      run.hp = Math.min(run.maxHp, run.hp + 25);
    } else if (ch.effect === 'bunker_loot') {
      bonusExp = 25;
      run.earnedReq += 45;
      run.shield += 20;
    }

    const expRes = gainExp(bonusExp);
    run.feed.push({
      day: run.day,
      type: 'result',
      title: ch.label,
      text: `${ch.desc} (+${expRes.gained} EXP)`
    });
    return { choice: ch, leveled: expRes.leveled };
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

  function stepAutoCombat() {
    if (!run || run.ended || run.phase !== 'combat') return null;
    if (livingEnemies().length === 0) return { waveCleared: true, turn: 'player', events: [] };

    // Pop next valid living actor from Speed Turn Queue (rebuilding round queue when empty)
    let act = null;
    for (let guard = 0; guard < 24; guard++) {
      if (!run.turnQueue || run.turnQueue.length === 0) buildRoundQueue();
      const cand = run.turnQueue.shift();
      if (!cand) break;
      if (cand.kind === 'player') { act = cand; break; }
      if (cand.kind === 'sentry' && run.sentry && run.sentry.hp > 0) { act = cand; break; }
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
      e.lungeFrames = 14;
      const rawDmg = Math.max(4, Math.round((e.atk - run.def) * (0.92 + Math.random() * 0.16)));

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
          run.sentry = null;
          run.feed.push({ day: run.day, type: 'combat', title: 'SENTRY DESTROYED', text: `${e.name} demolished the Gatling Sentry!` });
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
      run.hp = Math.max(0, run.hp - hpLost);
      events.push({
        type: 'enemyHit',
        dmg: hpLost,
        totalDmg: rawDmg,
        absorbed,
        attackers: [{ enemy: e, name: e.name, sprite: e.sprite, dmg: rawDmg, isBoss: !!e.isBoss }]
      });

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
      return { waveCleared: false, defeated: false, turn: 'enemy', actor: act, events };
    }

    // ===== B. DEPLOYED GATLING SENTRY UNIT ACTION =====
    if (act.kind === 'sentry' && run.sentry && run.sentry.hp > 0) {
      const target = livingEnemies()[0];
      if (target) {
        const dmg = Math.round(run.sentry.atk * (0.94 + Math.random() * 0.14));
        target.hp = Math.max(0, target.hp - dmg);
        target.hurtFrames = 10;
        run.sentry.fireFrames = 10;
        events.push({ type: 'sentryFire', dmg, target });
      }
      const expRes = awardDeadEnemyExp(deadSet);
      if (livingEnemies().length === 0) {
        return { waveCleared: true, turn: 'sentry', actor: act, events, expRes };
      }
      return { waveCleared: false, defeated: false, turn: 'sentry', actor: act, events, expRes };
    }

    // ===== C. HELLDIVER ACTION =====
    if (run.skin.regenPerTurn > 0) {
      run.hp = Math.min(run.maxHp, run.hp + run.skin.regenPerTurn);
    }
    const curAtk = Math.round(run.baseAtk * run.atkMult);

    // 1. Primary Weapon Shot (+ Double Tap proc)
    const doubleLv = run.runSkills.sk_double || 0;
    const shots = (doubleLv > 0 && Math.random() < Math.min(0.85, doubleLv * 0.30)) ? 2 : 1;
    for (let s = 0; s < shots; s++) {
      const target = livingEnemies()[0];
      if (!target) break;
      const isCrit = Math.random() < run.critChance;
      const dmg = Math.round(curAtk * (isCrit ? (run.critMult || 1.75) : 1.0) * (0.94 + Math.random() * 0.12));
      target.hp = Math.max(0, target.hp - dmg);
      target.hurtFrames = 10;
      events.push({ type: 'playerFire', dmg, isCrit, target });
      if ((run.runSkills.sk_vamp || 0) > 0) {
        run.hp = Math.min(run.maxHp, run.hp + run.runSkills.sk_vamp * 8);
      }
    }

    run.playerTurnCount = (run.playerTurnCount || 0) + 1;
    if (run.hasOverdrive && run.playerTurnCount % 3 === 0 && livingEnemies().length > 0) {
      const ot = livingEnemies()[0];
      const odDmg = Math.round(curAtk * 1.40 * (run.critMult || 1.75));
      ot.hp = Math.max(0, ot.hp - odDmg); ot.hurtFrames = 12;
      events.push({ type: 'skinSkill', vfx: 'gatling', text: `OVERDRIVE -${odDmg}!`, targets: [ot] });
    }

    // 2. Roguelite Proc Skills (from EXP Level-Ups!)
    if ((run.runSkills.sk_ac || 0) > 0 && livingEnemies().length > 0) {
      const t = livingEnemies()[0];
      const dmg = Math.round(curAtk * (0.55 + (run.runSkills.sk_ac - 1) * 0.30));
      t.hp = Math.max(0, t.hp - dmg); t.hurtFrames = 10;
      events.push({ type: 'skill', skillId: 'autocannon', dmg, targets: [t] });
    }
    if ((run.runSkills.sk_cluster || 0) > 0 && livingEnemies().length > 0) {
      const ts = livingEnemies();
      const dmg = Math.round(curAtk * (0.42 + (run.runSkills.sk_cluster - 1) * 0.22));
      ts.forEach(t => { t.hp = Math.max(0, t.hp - dmg); t.hurtFrames = 10; });
      events.push({ type: 'skill', skillId: 'cluster', dmg, targets: ts });
    }
    if ((run.runSkills.sk_napalm || 0) > 0 && livingEnemies().length > 0) {
      const t = livingEnemies()[0];
      const burnAdd = Math.round((8 + run.runSkills.sk_napalm * 6) * run.skin.burnBonus);
      const dmg = Math.round(curAtk * 0.32);
      t.hp = Math.max(0, t.hp - dmg); t.burn += burnAdd; t.hurtFrames = 9;
      events.push({ type: 'skill', skillId: 'napalm', dmg, targets: [t] });
    }
    if ((run.runSkills.sk_arc || 0) > 0 && livingEnemies().length > 0) {
      const ts = livingEnemies().slice(0, 3);
      const dmg = Math.round(curAtk * (0.45 + (run.runSkills.sk_arc - 1) * 0.24));
      ts.forEach(t => { t.hp = Math.max(0, t.hp - dmg); t.hurtFrames = 10; });
      events.push({ type: 'skill', skillId: 'arc', dmg, targets: ts });
    }

    // 3. Build Rage & Stratagem Charge
    run.rage = Math.min(run.rageMax, run.rage + Math.round(36 * run.rageMult));
    run.stratagems.forEach(sl => {
      sl.charge = Math.min(sl.def.maxCharge, sl.charge + Math.round(22 * run.chargeMult));
    });

    // 4. Unleash Helldiver Skin Signature Ultimate Skill at 100 Rage!
    if (run.rage >= run.rageMax && livingEnemies().length > 0) {
      run.rage = 0;
      const sk = run.skin;
      if (sk.id === 'b01') {
        const t = livingEnemies()[0];
        const dmg = Math.round(curAtk * 2.5);
        t.hp = Math.max(0, t.hp - dmg); t.hurtFrames = 12;
        events.push({ type: 'skinSkill', vfx: 'gatling', text: `BARRAGE -${dmg}`, targets: [t] });
      } else if (sk.id === 'medic') {
        const heal = Math.round(run.maxHp * 0.28);
        run.hp = Math.min(run.maxHp, run.hp + heal);
        run.shield += 28;
        events.push({ type: 'skinSkill', vfx: 'heal', text: `STIM +${heal} HP`, targets: [] });
      } else if (sk.id === 'pyro') {
        const ts = livingEnemies();
        const dmg = Math.round(curAtk * 1.35);
        ts.forEach(t => { t.hp = Math.max(0, t.hp - dmg); t.burn += Math.round(16 * sk.burnBonus); t.hurtFrames = 12; });
        events.push({ type: 'skinSkill', vfx: 'bomb500', text: `NAPALM -${dmg}`, targets: ts });
      } else if (sk.id === 'arc') {
        const ts = livingEnemies().slice(0, 3);
        const dmg = Math.round(curAtk * 1.5);
        ts.forEach(t => { t.hp = Math.max(0, t.hp - dmg); t.hurtFrames = 12; });
        events.push({ type: 'skinSkill', vfx: 'rail', text: `TESLA -${dmg}`, targets: ts });
      }
    }

    // 5. Auto-Fire Ready Stratagems if AUTO mode
    if (save.stratMode === 'auto' && livingEnemies().length > 0) {
      run.stratagems.forEach((sl, idx) => {
        if (sl.charge >= sl.def.maxCharge && livingEnemies().length > 0) {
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
        e.hp = Math.max(0, e.hp - bd);
        e.burn = Math.max(0, Math.floor(e.burn * 0.72));
        e.hurtFrames = 7;
        burnEvents.push({ enemy: e, dmg: bd });
      }
    });
    if (burnEvents.length > 0) events.push({ type: 'burn', burnEvents });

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
    const deadSet = deadSetOpt || new Set(run.enemies.filter(e => e.hp <= 0).map(e => e.uid));
    slot.charge = 0;
    if (run.hasOrbitalProto) run.rage = Math.min(run.rageMax, run.rage + 25);
    const pwr = Math.round(slot.def.power * run.stratPower);
    let targets = [];
    let text = '';

    if (slot.def.type === 'sentry') {
      const sHp = Math.round((85 + run.maxHp * 0.25) * (run.sentryHpMult || 1));
      const sAtk = Math.round((Math.round(run.baseAtk * 0.75) + Math.round(pwr * 0.30)) * (run.sentryAtkMult || 1));
      const sSpd = 120 + (run.sentrySpdBonus || 0);
      if (run.sentry && run.sentry.hp > 0) {
        run.sentry.maxHp = Math.max(run.sentry.maxHp, sHp);
        run.sentry.hp = run.sentry.maxHp;
        run.sentry.atk = Math.round(run.sentry.atk * 1.25);
        text = 'SENTRY OVERCHARGE!';
      } else {
        run.sentry = { name: 'Gatling Sentry', maxHp: sHp, hp: sHp, atk: sAtk, spd: sSpd, hurtFrames: 0, fireFrames: 0 };
        getSpeedInitiatives(sSpd).forEach((init, i) => {
          run.turnQueue.push({ kind: 'sentry', label: i === 0 ? 'SNT' : `SNT×${i + 1}`, spd: sSpd, initiative: init, prio: 2 });
        });
        run.turnQueue.sort((a, b) => (b.initiative - a.initiative) || (b.prio - a.prio));
        text = `SENTRY DEPLOYED! (${sHp} HP)`;
        run.feed.push({ day: run.day, type: 'upgrade', title: 'GATLING SENTRY DEPLOYED', text: `Battlefield unit online: ${sHp} HP, ${sAtk} ATK, ${sSpd} SPD!` });
      }
      return { id: slot.def.id, vfx: 'sentryDeploy', text, targets: [], waveCleared: false, expRes: { gained: 0, leveled: false } };
    } else if (slot.def.type === 'heal') {
      run.hp = Math.min(run.maxHp, run.hp + pwr);
      text = `+${pwr} HP`;
    } else if (slot.def.type === 'shield') {
      run.shield += pwr;
      text = `+${pwr} SHD`;
    } else if (slot.def.type === 'aoe') {
      targets = livingEnemies();
      targets.forEach(e => { e.hp = Math.max(0, e.hp - pwr); e.hurtFrames = 12; });
      text = `${slot.def.short} -${pwr}`;
    } else {
      const t = livingEnemies()[0];
      if (t) {
        t.hp = Math.max(0, t.hp - pwr);
        t.hurtFrames = 12;
        targets = [t];
      }
      text = `${slot.def.short} -${pwr}`;
    }

    const expRes = deadSetOpt ? { gained: 0, leveled: false } : awardDeadEnemyExp(deadSet);
    const waveCleared = !deadSetOpt && livingEnemies().length === 0;
    return { id: slot.def.id, vfx: slot.def.vfx, text, targets, waveCleared, expRes };
  }

  function completeCurrentWave() {
    if (!run || run.ended || run.phase !== 'combat') return { finished: false, skipped: true };
    run.turnQueue = [];
    const reqGain = Math.round(run.waveDef.rewardReq * run.lootMult);
    const smpGain = Math.max(1, Math.round(run.waveDef.rewardSmp * run.lootMult));
    run.earnedReq += reqGain;
    run.earnedSamples += smpGain;
    run.enemies = [];

    if (run.waveDef.isBoss || run.waveIdx >= run.stage.waves.length - 1) {
      finishRun(true);
      return { finished: true, reqGain, smpGain };
    }
    run.phase = 'adventure';
    run.feed.push({
      day: run.day,
      type: 'victory',
      title: `${run.waveDef.name.toUpperCase()} CLEARED!`,
      text: `Earned +${reqGain} REQ & +${smpGain} SMP.`
    });
    return { finished: false, reqGain, smpGain };
  }

  function finishRun(victory) {
    if (!run || run.ended) return;
    run.ended = true;
    run.victory = victory;

    if (victory) {
      run.earnedReq += Math.round(run.stage.reqReward * run.lootMult);
      run.earnedSamples += Math.round(run.stage.sampleReward * run.lootMult);
      if (!save.clearedStages.includes(run.stage.id)) {
        save.clearedStages.push(run.stage.id);
      }
    }
    save.req += run.earnedReq;
    save.samples += run.earnedSamples;
    persist();
  }

  return {
    getSave, getRun, livingEnemies,
    getSkillRank, getSkillCost, isSkillReqMet, isSkillActive, getEffectiveSkillRank, switchSkillBranch, getTotalSkillRanks, getTotalMaxRanks, respecSkills, getSpeedInitiatives, canUpgradeSkill, upgradeSkill,
    getActiveSlot, listSaveSlots, switchSaveSlot, resetSaveSlot, exportSaveCode, importSaveCode,
    getEquippedSkin, getEquippedWeapon, getEquippedArmor, getEquippedCape, getLoadoutStats, getCombatPower, previewLoadoutWith,
    buyOrEquip, buyOrToggleStratagem,
    setStratMode, toggleSpeed, selectStage, isStageUnlocked, isStageCleared,
    startRun, advanceDay, chooseEventOption, stepAutoCombat, fireStratagem,
    buildLevelUpDrafts, applyLevelUpSkill, completeCurrentWave, finishRun, persist
  };
})();
