// Helldiver Go! v0.9.19 — Smooth HD Carbot 2D Stage with Unit Art Priority, Weapon-Driven Helldiver Art & 4 Sentry Types

window.HD_SPRITES = (() => {
  const W = 540;
  const H = 310;
  const HERO_X = 104;
  const SENTRY_X = 188;
  const SENTRY_Y = 246;
  const HERO_Y = 248;

  const DEFAULT_ART_PRIORITY = {
    seaf: 10,
    rover: 20,
    helldiver: 30,
    helldiver_weapon: 35,
    sentry: 40,
    prop: 45,
    enemy_normal: 50,
    enemy_heavy: 55,
    enemy_boss: 60
  };

  // Helldiver Equipped Weapon Anchor & Scale Config (drives visible gun art on canvas!)
  const WEAPON_ART_CFG = {
    liberator: { key: 'wp_liberator', w: 58, ox: 26, oy: -46, muzzleColor: '#ffe81f', shellColor: '#ffe81f' },
    breaker:   { key: 'wp_breaker',   w: 62, ox: 27, oy: -46, muzzleColor: '#ff8a1e', shellColor: '#ef4444' },
    scorcher:  { key: 'wp_scorcher',  w: 60, ox: 26, oy: -47, muzzleColor: '#22d3ee', shellColor: null },
    railgun:   { key: 'wp_railgun',   w: 72, ox: 30, oy: -48, muzzleColor: '#f43f5e', shellColor: null }
  };

  // Sentry Visual Config per Type
  const SENTRY_ART_CFG = {
    gatling:    { key: 'ally_sentry',  h: 74, flashColor: '#ffe81f', labelColor: '#ffe81f', muzzleY: 0.50 },
    autocannon: { key: 'sentry_ac',    h: 78, flashColor: '#ff8a1e', labelColor: '#fbbf24', muzzleY: 0.56 },
    tesla:      { key: 'sentry_tesla', h: 90, flashColor: '#22d3ee', labelColor: '#22d3ee', muzzleY: 0.86 },
    flame:      { key: 'sentry_flame', h: 76, flashColor: '#ef4444', labelColor: '#fb923c', muzzleY: 0.52 }
  };

  let canvas = null;
  let ctx = null;
  let tick = 0;
  let scrollX = 0;
  let marchFrames = 0;
  let shakeFrames = 0;
  let flashFrames = 0;
  let playerRecoil = 0;
  let playerHurt = 0;
  let lastWeaponId = 'liberator';
  let particles = [];
  let ambients = [];
  let shells = [];
  let floatTexts = [];
  let effects = [];
  let shockwaves = [];
  let hellpodAnim = null;   // { frame, maxFrame, label }
  let podDropFrames = 0;    // 22 -> 0 animated drop-in for prop_pod
  let bossBanner = null;    // { frame, maxFrame, name, isElite }

  const imgs = {};

  function getArtPriority() {
    return (window.HD_DATA && window.HD_DATA.UNIT_ART_PRIORITY) || DEFAULT_ART_PRIORITY;
  }

  function preloadAssets() {
    const srcMap = window.HD_ASSETS || {};
    Object.keys(srcMap).forEach(k => {
      const im = new Image();
      im.src = srcMap[k];
      imgs[k] = im;
    });
  }

  // Smooth HD Carbot 2D Side-View Sprite Scale & Priority Tier Hierarchy
  const ENEMY_SPRITE_CFG = {
    bug_scavenger:  { key: 'bug_scavenger',  h: 74,  tier: 'enemy_normal', glow: null },
    bug_hunter:     { key: 'bug_hunter',     h: 96,  tier: 'enemy_normal', glow: null },
    bug_stalker:    { key: 'bug_stalker',    h: 108, tier: 'enemy_heavy',  glow: 'rgba(248,113,113,0.26)' },
    bug_shrieker:   { key: 'bug_shrieker',   h: 102, tier: 'enemy_normal', glow: 'rgba(251,146,60,0.24)', flying: true },
    bug_heavy:      { key: 'bug_heavy',      h: 118, tier: 'enemy_heavy',  glow: 'rgba(251,191,36,0.30)' },
    bug_spewer:     { key: 'bug_spewer',     h: 122, tier: 'enemy_heavy',  glow: 'rgba(132,204,22,0.34)' },
    boss_titan:     { key: 'bug_titan',      h: 168, tier: 'enemy_boss',   glow: 'rgba(132,204,22,0.44)' },
    bot_trooper:    { key: 'bot_trooper',    h: 98,  tier: 'enemy_normal', glow: null },
    bot_devastator: { key: 'bot_devastator', h: 126, tier: 'enemy_heavy',  glow: 'rgba(239,68,68,0.28)' },
    bot_med:        { key: 'bot_mech',       h: 120, tier: 'enemy_heavy',  glow: 'rgba(239,68,68,0.24)' },
    bot_heavy:      { key: 'bot_heavy',      h: 136, tier: 'enemy_heavy',  glow: 'rgba(239,68,68,0.34)' },
    bot_scorcher:   { key: 'bot_scorcher',   h: 146, tier: 'enemy_boss',   glow: 'rgba(249,115,22,0.42)' },
    bot_gunship:    { key: 'bot_gunship',    h: 104, tier: 'enemy_heavy',  glow: 'rgba(239,68,68,0.30)', flying: true },
    boss_strider:   { key: 'boss_strider',   h: 162, tier: 'enemy_boss',   glow: 'rgba(239,68,68,0.45)' },
    boss_overlord:  { key: 'boss_overlord',  h: 174, tier: 'enemy_boss',   glow: 'rgba(192,132,252,0.50)' },
    ill_voteless:   { key: 'ill_voteless',   h: 98,  tier: 'enemy_normal', glow: 'rgba(56,189,248,0.24)' },
    ill_overseer:   { key: 'ill_overseer',   h: 126, tier: 'enemy_heavy',  glow: 'rgba(56,189,248,0.36)', flying: true },
    ill_harvester:  { key: 'ill_harvester',  h: 170, tier: 'enemy_boss',   glow: 'rgba(56,189,248,0.48)' }
  };

  function init(canvasEl) {
    canvas = canvasEl;
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    preloadAssets();
  }

  function resetVfx() {
    particles.length = 0;
    shells.length = 0;
    floatTexts.length = 0;
    effects.length = 0;
    shockwaves.length = 0;
    shakeFrames = 0;
    flashFrames = 0;
    playerRecoil = 0;
    playerHurt = 0;
    podDropFrames = 0;
    hellpodAnim = null;
    bossBanner = null;
  }

  function triggerMarch(frames = 34) {
    marchFrames = frames;
    spawnParticles(HERO_X - 18, HERO_Y - 4, '#cbd5e1', 7, 2.8, 4.5);
  }

  function spawnShockwave(x, y, maxR, color, life = 22) {
    if (shockwaves.length >= 16) shockwaves.shift();
    shockwaves.push({ x, y, r: 8, maxR: Math.max(12, maxR || 40), color, life: Math.max(1, life || 22), maxLife: Math.max(1, life || 22) });
  }

  function triggerHellpodDrop(label = 'FOR SUPER EARTH!') {
    hellpodAnim = { frame: 48, maxFrame: 48, label: String(label || 'FOR SUPER EARTH!').toUpperCase() };
    marchFrames = 0;
  }

  function triggerSupplyDrop(kind = 'event', label = 'SUPPLY POD') {
    podDropFrames = 24;
    if (label) addFloatText(395, HERO_Y - 108, '▼ ' + String(label).slice(0, 20), '#ffe81f', false);
  }

  function triggerEventOutcome(kind = 'loot', label = '') {
    const colMap = {
      heal: '#34d399',
      shield: '#22d3ee',
      loot: '#ffe81f',
      atk: '#ff8a1e',
      speed: '#38bdf8',
      risk: '#ef4444',
      ally: '#60a5fa'
    };
    const col = colMap[kind] || '#ffe81f';
    spawnParticles(HERO_X, HERO_Y - 48, col, 16, 4.8, 6.2);
    spawnShockwave(HERO_X, HERO_Y - 2, 74, col, 20);
    if (kind === 'risk') {
      shakeFrames = 8;
      playerHurt = 8;
    } else {
      flashFrames = 3;
    }
    if (label) addFloatText(HERO_X + 10, HERO_Y - 118, String(label).slice(0, 24), col, false);
  }

  function triggerBossEntrance(bossName = 'HOSTILE BOSS', isElite = false) {
    bossBanner = {
      frame: 68,
      maxFrame: 68,
      name: String(bossName || 'HOSTILE BOSS').toUpperCase(),
      isElite: !!isElite
    };
    shakeFrames = isElite ? 12 : 18;
    flashFrames = isElite ? 4 : 6;
    spawnShockwave(392, HERO_Y + 2, isElite ? 115 : 155, isElite ? '#c084fc' : '#ef4444', 28);
    spawnParticles(392, HERO_Y - 18, isElite ? '#c084fc' : '#ef4444', isElite ? 18 : 28, 6.2, 7.5);
  }

  function getEnemyPos(enemy, allEnemies) {
    const list = allEnemies && allEnemies.length ? allEnemies : [enemy];
    const idx = Math.max(0, list.findIndex(x => x.uid === enemy.uid));
    const count = list.length;
    const baseLane = Math.max(255, Math.min(470, (enemy.laneX || 360) + 40));
    const spread = count > 1 ? (idx - (count - 1) / 2) * 58 : 0;
    const x = Math.round(Math.max(245, Math.min(488, baseLane + spread)));
    const staggerY = count > 1 ? ((idx % 2) * 14 - 6) : 0;
    const y = HERO_Y + staggerY;
    return { x, y };
  }

  function targetXY(t) {
    if (t && typeof t._vx === 'number' && typeof t._vy === 'number') {
      return { x: t._vx, y: t._vy - 46 };
    }
    if (t) {
      const p = getEnemyPos(t, [t]);
      return { x: p.x, y: p.y - 46 };
    }
    return { x: 380, y: 210 };
  }

  function hitTestEnemy(clientX, clientY, state) {
    if (!canvas || !state || state.phase !== 'combat' || !state.enemies) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    const lx = ((clientX - rect.left) / rect.width) * W;
    const ly = ((clientY - rect.top) / rect.height) * H;
    const alive = state.enemies.filter(e => e.hp > 0);
    let best = null;
    let bestDist = Infinity;
    alive.forEach(e => {
      const cx = typeof e._vx === 'number' ? e._vx : getEnemyPos(e, alive).x;
      const cy = (typeof e._vy === 'number' ? e._vy : getEnemyPos(e, alive).y) - (e.isBoss ? 64 : 46);
      const rx = e.isBoss ? 76 : 58;
      const ry = e.isBoss ? 86 : 68;
      const dx = lx - cx;
      const dy = ly - cy;
      if (Math.abs(dx) <= rx && Math.abs(dy) <= ry) {
        const d = dx * dx + dy * dy;
        if (d < bestDist) {
          bestDist = d;
          best = e;
        }
      }
    });
    return best;
  }

  function triggerTargetLockPing(enemy) {
    if (!enemy) return;
    const pt = targetXY(enemy);
    spawnShockwave(pt.x, pt.y, enemy.isBoss ? 74 : 54, '#ffe81f', 16);
    addFloatText(pt.x, pt.y - 44, 'LOCKED!', '#ffe81f', false);
  }

  function spawnParticles(x, y, color, count, speed = 5.2, sizeMax = 6.5) {
    const cap = Math.min(count, Math.max(0, 160 - particles.length));
    for (let i = 0; i < cap; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.1 + Math.random() * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.4,
        life: 16 + Math.floor(Math.random() * 14),
        maxLife: 30,
        color,
        r: 2.2 + Math.random() * sizeMax
      });
    }
  }

  function spawnShells(x, y, count = 4, color = '#ffe81f') {
    const cap = Math.min(count, Math.max(0, 60 - shells.length));
    for (let i = 0; i < cap; i++) {
      shells.push({ x, y, vx: -1.6 - Math.random() * 2.2, vy: -2.4 - Math.random() * 2.0, life: 24, color });
    }
  }

  function addFloatText(x, y, text, color = '#ffe81f', big = false) {
    if (floatTexts.length >= 30) floatTexts.shift();
    const pad = big ? 152 : 76;
    const cx = Math.max(pad, Math.min(W - pad, x));
    floatTexts.push({ x: cx, y: Math.max(26, y), text: String(text || ''), color, big, life: 42, maxLife: 42 });
  }

  function triggerPlayerFire(dmg, isCrit, target, weaponId) {
    const wpId = weaponId || lastWeaponId || 'liberator';
    lastWeaponId = wpId;
    const wpCfg = WEAPON_ART_CFG[wpId] || WEAPON_ART_CFG.liberator;
    playerRecoil = wpId === 'railgun' ? 12 : (wpId === 'breaker' ? 11 : 9);
    shakeFrames = isCrit ? 11 : (wpId === 'railgun' ? 9 : 5);
    if (isCrit || wpId === 'railgun') flashFrames = 3;
    const pt = targetXY(target);

    if (wpId === 'railgun') {
      effects.push({ type: 'railBeam', sx: HERO_X + 62, sy: HERO_Y - 50, tx: pt.x, ty: pt.y, frames: 13, maxFrames: 13 });
      spawnParticles(pt.x, pt.y, '#f43f5e', isCrit ? 22 : 14, 6.4, 7.0);
    } else if (wpId === 'scorcher') {
      effects.push({ type: 'plasmaBolt', sx: HERO_X + 54, sy: HERO_Y - 50, tx: pt.x, ty: pt.y, frames: 11, maxFrames: 11 });
      spawnParticles(pt.x, pt.y, '#22d3ee', isCrit ? 20 : 13, 5.6, 6.5);
    } else if (wpId === 'breaker') {
      effects.push({ type: 'breakerSpread', sx: HERO_X + 54, sy: HERO_Y - 48, tx: pt.x, ty: pt.y, frames: 10, maxFrames: 10 });
      spawnShells(HERO_X + 20, HERO_Y - 56, isCrit ? 5 : 3, wpCfg.shellColor || '#ef4444');
      spawnParticles(pt.x, pt.y, '#ff8a1e', isCrit ? 22 : 14, 6.0, 6.5);
    } else {
      effects.push({ type: 'bullets', tx: pt.x, ty: pt.y, frames: 10, maxFrames: 10 });
      spawnShells(HERO_X + 20, HERO_Y - 56, isCrit ? 6 : 3, '#ffe81f');
      spawnParticles(pt.x, pt.y, isCrit ? '#ffe81f' : '#ff9e1b', isCrit ? 20 : 12, 5.8, 6.5);
    }
    addFloatText(pt.x, pt.y - 34, (isCrit ? 'CRIT! ' : '') + '-' + dmg, isCrit ? '#ffe81f' : '#ffffff', isCrit);
  }

  function triggerDieSkillVfx(res) {
    if (!res || !res.targets || res.targets.length === 0) return;
    playerRecoil = 6;
    shakeFrames = Math.max(shakeFrames, 6);

    if (res.skillId === 'autocannon') {
      const pt = targetXY(res.targets[0]);
      effects.push({ type: 'autocannon', tx: pt.x, ty: pt.y, frames: 11, maxFrames: 11 });
      spawnParticles(pt.x, pt.y, '#ff9e1b', 16, 6.2, 6.5);
      addFloatText(pt.x, pt.y - 40, 'AC -' + res.dmg, '#ff9e1b', false);
    } else if (res.skillId === 'cluster') {
      res.targets.forEach((t, i) => {
        const pt = targetXY(t);
        effects.push({ type: 'miniBoom', tx: pt.x, ty: pt.y, frames: 15, maxFrames: 15 });
        spawnParticles(pt.x, pt.y, '#ef4444', 12, 5.6, 6.5);
        spawnParticles(pt.x, pt.y, '#ffe81f', 9, 4.8, 5.5);
        addFloatText(pt.x, pt.y - 36 - i * 14, '-' + res.dmg, '#fca5a5', false);
      });
    } else if (res.skillId === 'napalm') {
      res.targets.forEach(t => {
        const pt = targetXY(t);
        spawnParticles(pt.x, pt.y, '#34d399', 14, 4.4, 7);
        addFloatText(pt.x, pt.y - 36, `-${res.dmg} GAS`, '#34d399', false);
      });
    } else if (res.skillId === 'arc') {
      const pts = [{ x: HERO_X + 46, y: HERO_Y - 54 }].concat(res.targets.map(t => targetXY(t)));
      effects.push({ type: 'arc', pts, frames: 14, maxFrames: 14 });
      res.targets.forEach(t => {
        const pt = targetXY(t);
        spawnParticles(pt.x, pt.y, '#22d3ee', 12, 5.2, 5.5);
        addFloatText(pt.x, pt.y - 38, 'ARC -' + res.dmg, '#22d3ee', false);
      });
    }
  }

  function triggerBurnTick(burnEvents) {
    burnEvents.forEach(ev => {
      const pt = targetXY(ev.enemy);
      spawnParticles(pt.x, pt.y, '#34d399', 7, 3.2, 5);
      addFloatText(pt.x, pt.y - 24, 'GAS -' + ev.dmg, '#34d399', false);
    });
  }

  function triggerStratagemVfx(vfxType, valueText, targets) {
    shakeFrames = 16;
    flashFrames = vfxType === 'bomb500' ? 6 : 3;
    const mid = targets && targets.length ? targetXY(targets[Math.floor(targets.length / 2)]) : { x: 370, y: 210 };

    if (vfxType === 'bomb500') {
      effects.push({ type: 'bomb500', tx: mid.x, ty: mid.y, frames: 28, maxFrames: 28 });
      spawnParticles(mid.x, mid.y, '#ffe81f', 30, 8.8, 9);
      spawnParticles(mid.x, mid.y, '#ef4444', 24, 7.6, 8);
      addFloatText(mid.x, mid.y - 54, valueText, '#ffe81f', true);
    } else if (vfxType === 'laser' || vfxType === 'rail' || vfxType === 'orbital') {
      const pts = targets && targets.length ? targets.map(t => targetXY(t)) : [mid];
      pts.forEach(pt => {
        effects.push({ type: vfxType, tx: pt.x, ty: pt.y + 38, frames: 22, maxFrames: 22 });
        spawnParticles(pt.x, pt.y, vfxType === 'rail' ? '#22d3ee' : '#ff9e1b', 18, 6.8, 7);
      });
      addFloatText(mid.x, mid.y - 50, valueText, vfxType === 'rail' ? '#22d3ee' : '#ffe81f', true);
    } else if (vfxType === 'gatling') {
      effects.push({ type: 'bullets', tx: mid.x, ty: mid.y, frames: 15, maxFrames: 15 });
      spawnParticles(mid.x, mid.y, '#ffe81f', 20, 6.2, 6);
      addFloatText(mid.x, mid.y - 46, valueText, '#ffe81f', true);
    } else if (vfxType === 'shield') {
      spawnParticles(HERO_X, HERO_Y - 52, '#22d3ee', 20, 5.0, 6.5);
      addFloatText(HERO_X, HERO_Y - 106, valueText, '#22d3ee', true);
    } else if (vfxType === 'heal') {
      spawnParticles(HERO_X, HERO_Y - 52, '#34d399', 20, 5.0, 6.5);
      addFloatText(HERO_X, HERO_Y - 106, valueText, '#34d399', true);
    } else if (vfxType === 'sentryDeploy') {
      spawnParticles(SENTRY_X, SENTRY_Y - 26, '#ffe81f', 24, 6.2, 7.0);
      spawnParticles(SENTRY_X, SENTRY_Y - 26, '#22d3ee', 16, 4.8, 5.5);
      addFloatText(SENTRY_X, SENTRY_Y - 76, valueText, '#ffe81f', true);
    } else if (vfxType === 'supportDrop') {
      effects.push({ type: 'rail', tx: HERO_X + 34, ty: HERO_Y + 6, frames: 20, maxFrames: 20 });
      spawnParticles(HERO_X + 34, HERO_Y - 26, '#38bdf8', 26, 6.6, 7.2);
      spawnParticles(HERO_X + 34, HERO_Y - 26, '#ffe81f', 16, 5.0, 5.8);
      addFloatText(HERO_X + 18, HERO_Y - 110, valueText, '#38bdf8', true);
      if (targets && targets.length > 0) {
        targets.forEach(t => {
          const pt = targetXY(t);
          spawnParticles(pt.x, pt.y, '#38bdf8', 14, 5.5, 6.0);
        });
      }
    }
  }

  function triggerSupportFire(ev) {
    if (!ev) return;
    const list = (ev.targets && ev.targets.length) ? ev.targets : (ev.target ? [ev.target] : []);
    if (list.length === 0) return;
    playerRecoil = 8;
    const col = ev.color || '#38bdf8';
    if (ev.vfx === 'arc') {
      const pts = [{ x: HERO_X + 46, y: HERO_Y - 54 }].concat(list.map(t => targetXY(t)));
      effects.push({ type: 'arc', pts, frames: 16, maxFrames: 16 });
    }
    list.forEach((t, idx) => {
      const pt = targetXY(t);
      if (ev.vfx === 'rail') {
        effects.push({ type: 'rail', tx: pt.x, ty: pt.y + 34, frames: 18, maxFrames: 18 });
      } else if (ev.vfx === 'arc') {
        // Chained arc effect already pushed above
      } else if (ev.vfx === 'flame') {
        effects.push({ type: 'sentryFlame', sx: HERO_X + 46, sy: HERO_Y - 48, tx: pt.x, ty: pt.y, frames: 16, maxFrames: 16 });
      } else if (ev.vfx === 'autocannon') {
        effects.push({ type: 'autocannon', tx: pt.x, ty: pt.y, frames: 14, maxFrames: 14 });
      } else {
        effects.push({ type: 'bullets', tx: pt.x, ty: pt.y, frames: 13, maxFrames: 13 });
      }
      spawnParticles(pt.x, pt.y, col, 14, 5.8, 6.4);
      if (idx === 0) {
        const lbl = `${ev.short || 'SUP'} -${ev.dmg}${ev.isCrit ? '!' : ''}`;
        addFloatText(pt.x, pt.y - 54, lbl, col, !!ev.isCrit);
      }
    });
  }

  function triggerEnemyAttack(dmg, absorbed, attackers) {
    playerHurt = 14;
    shakeFrames = 11;
    const list = attackers || [];
    list.forEach(a => {
      const pt = targetXY(a.enemy);
      const isBot = (a.sprite || '').startsWith('bot_') || a.sprite === 'boss_strider';
      effects.push({
        type: 'enemyShot',
        sx: pt.x - 24,
        sy: pt.y - 6,
        tx: HERO_X + 12,
        ty: HERO_Y - 52,
        isBot,
        isBoss: !!a.isBoss,
        frames: 12,
        maxFrames: 12
      });
    });
    spawnParticles(HERO_X, HERO_Y - 48, absorbed && dmg === 0 ? '#22d3ee' : '#ef4444', 18, 6.2, 7.0);
    const label = dmg > 0 ? (absorbed ? `-${dmg} (SHD)` : `-${dmg}`) : 'SHIELDED!';
    addFloatText(HERO_X, HERO_Y - 106, label, dmg > 0 ? '#ef4444' : '#22d3ee', dmg >= 14);
  }

  function triggerSentryFire(dmg, target, sentryType, targets) {
    const sType = sentryType || 'gatling';
    const list = (targets && targets.length) ? targets : (target ? [target] : []);
    const pt = targetXY(list[0] || target);

    if (sType === 'autocannon') {
      shakeFrames = Math.max(shakeFrames, 7);
      effects.push({ type: 'sentryAc', sx: SENTRY_X + 28, sy: SENTRY_Y - 44, tx: pt.x, ty: pt.y, frames: 11, maxFrames: 11 });
      effects.push({ type: 'miniBoom', tx: pt.x, ty: pt.y, frames: 13, maxFrames: 13 });
      spawnParticles(pt.x, pt.y, '#ff8a1e', 16, 6.0, 6.5);
      addFloatText(pt.x, pt.y - 36, `AC -${dmg}`, '#fbbf24', false);
    } else if (sType === 'tesla') {
      const pts = [{ x: SENTRY_X, y: SENTRY_Y - 78 }].concat(list.map(t => targetXY(t)));
      effects.push({ type: 'arc', pts, frames: 14, maxFrames: 14 });
      list.forEach((t, idx) => {
        const tp = targetXY(t);
        spawnParticles(tp.x, tp.y, '#22d3ee', 12, 5.2, 5.5);
        addFloatText(tp.x, tp.y - 34 - idx * 12, `TESLA -${dmg}`, '#22d3ee', false);
      });
    } else if (sType === 'flame') {
      effects.push({ type: 'sentryFlame', sx: SENTRY_X + 26, sy: SENTRY_Y - 38, tx: pt.x, ty: pt.y, frames: 15, maxFrames: 15 });
      list.forEach((t, idx) => {
        const tp = targetXY(t);
        spawnParticles(tp.x, tp.y, '#ef4444', 10, 4.6, 6.0);
        spawnParticles(tp.x, tp.y, '#ffe81f', 7, 4.0, 5.0);
        addFloatText(tp.x, tp.y - 32 - idx * 12, `FLAME -${dmg}`, '#fb923c', false);
      });
    } else {
      effects.push({ type: 'sentryBullets', sx: SENTRY_X + 24, sy: SENTRY_Y - 34, tx: pt.x, ty: pt.y, frames: 9, maxFrames: 9 });
      spawnParticles(pt.x, pt.y, '#ffe81f', 12, 4.8, 5.5);
      addFloatText(pt.x, pt.y - 34, `GAT -${dmg}`, '#ffe81f', false);
    }
  }

  function triggerGuardDogFire(dmg, target) {
    const pt = targetXY(target);
    const sx = HERO_X - 24, sy = HERO_Y - 122;
    effects.push({ type: 'dogLaser', sx, sy, tx: pt.x, ty: pt.y, frames: 12, maxFrames: 12 });
    spawnParticles(pt.x, pt.y, '#22d3ee', 10, 4.8, 5);
    addFloatText(pt.x, pt.y - 38, `ROVER -${dmg}`, '#22d3ee', false);
  }

  function triggerSeafFire(dmg, count, target) {
    const pt = targetXY(target);
    const sx = HERO_X - 58, sy = HERO_Y - 38;
    effects.push({ type: 'sentryBullets', sx, sy, tx: pt.x, ty: pt.y, frames: 9, maxFrames: 9 });
    spawnParticles(pt.x, pt.y, '#60a5fa', 7 + count * 2, 4.2, 4.5);
    addFloatText(pt.x, pt.y - 26, `SEAF -${dmg}`, '#93c5fd', false);
  }

  function triggerSeafHit(dmg, wiped, attackers) {
    (attackers || []).forEach(a => {
      const pt = targetXY(a.enemy);
      const isBot = (a.sprite || '').startsWith('bot_') || a.sprite === 'boss_strider';
      effects.push({ type: 'enemyShot', sx: pt.x - 18, sy: pt.y - 10, tx: HERO_X - 66, ty: HERO_Y - 32, isBot, frames: 11, maxFrames: 11 });
    });
    spawnParticles(HERO_X - 66, HERO_Y - 32, wiped ? '#ef4444' : '#60a5fa', wiped ? 16 : 9, 5, 5.5);
    addFloatText(HERO_X - 66, HERO_Y - 68, wiped ? 'SEAF KIA!' : `-${dmg}`, wiped ? '#ef4444' : '#93c5fd', wiped);
  }

  function triggerSentryHit(dmg, destroyed, attackers) {
    shakeFrames = destroyed ? 14 : 8;
    (attackers || []).forEach(a => {
      const pt = targetXY(a.enemy);
      const isBot = (a.sprite || '').startsWith('bot_') || a.sprite === 'boss_strider';
      effects.push({
        type: 'enemyShot',
        sx: pt.x - 24, sy: pt.y - 6,
        tx: SENTRY_X, ty: SENTRY_Y - 28,
        isBot, isBoss: !!a.isBoss,
        frames: 11, maxFrames: 11
      });
    });
    spawnParticles(SENTRY_X, SENTRY_Y - 28, destroyed ? '#ff8a1e' : '#ef4444', destroyed ? 28 : 14, 6.0, 6.5);
    addFloatText(SENTRY_X, SENTRY_Y - 74, destroyed ? 'SENTRY DOWN!' : `-${dmg}`, '#ef4444', destroyed);
  }

  function drawSquashSprite(im, cx, bottomY, w, h, sx, sy, flashWhite) {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(bottomY));
    ctx.scale(sx, sy);
    ctx.drawImage(im, -w / 2, -h, w, h);
    if (flashWhite) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.62;
      ctx.drawImage(im, -w / 2, -h, w, h);
    }
    ctx.restore();
  }

  function drawStarburst(cx, cy, outerR, innerR, points, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function drawRoundedBar(x, y, w, h, ratio, fillColor, shieldRatio = 0) {
    ctx.save();
    ctx.fillStyle = '#07090e';
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 5);
    ctx.fill();

    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3);
    ctx.fill();

    if (ratio > 0) {
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(4, Math.round(w * Math.min(1, ratio))), h, 3);
      ctx.fill();
    }
    if (shieldRatio > 0) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.78)';
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(4, Math.round(w * Math.min(1, shieldRatio))), h, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  function render(state) {
    if (!ctx || !state) return;
    tick++;

    const PRIO = getArtPriority();
    const planet = state.planet || { id: 'crimsica', bgKey: 'bg_crimsica' };
    ctx.save();
    try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (marchFrames > 0) {
      marchFrames--;
      scrollX = (scrollX + 3.6) % W;
    }

    if (shakeFrames > 0) {
      shakeFrames--;
      const mag = Math.min(10, shakeFrames * 0.75 + 2);
      ctx.translate(Math.round((Math.random() - 0.5) * mag * 2), Math.round((Math.random() - 0.5) * mag * 1.4));
    }

    // 1. Clean, Tidy High-Res 2D Carbot Cartoon Backdrop with Seamless Horizontal March Scroll
    const bgImg = imgs['bg_' + planet.id] || imgs.bg_crimsica;
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const ox = Math.round(scrollX);
      ctx.drawImage(bgImg, -ox, 0, W, H);
      if (ox > 0) {
        ctx.save();
        ctx.translate(W * 2 - ox, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(bgImg, 0, 0, W, H);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#182232';
      ctx.fillRect(0, 0, W, H);
    }

    // Bespoke 8-Planet Environmental Weather & Atmospheric VFX
    const pid = planet.id || 'crimsica';
    const maxP = (pid === 'cyberstan' || pid === 'vernen') ? 26 : 18;
    if (ambients.length < maxP && Math.random() < 0.35) {
      if (pid === 'cyberstan') {
        ambients.push({ kind: 'snow', x: Math.random() * (W + 60), y: -8, vx: -1.1 - Math.random() * 0.8, vy: 1.4 + Math.random() * 1.1, r: 1.6 + Math.random() * 2.0, life: 160, maxLife: 160, color: '#e0f2fe' });
      } else if (pid === 'vernen') {
        ambients.push({ kind: 'rain', x: Math.random() * (W + 40), y: -12, vx: -1.4, vy: 5.5 + Math.random() * 2.0, r: 1.2, life: 60, maxLife: 60, color: '#a3e635' });
      } else if (pid === 'hellmire') {
        ambients.push({ kind: 'ember', x: Math.random() * W, y: H - 20, vx: (Math.random() - 0.5) * 1.4, vy: -(1.2 + Math.random() * 1.6), r: 1.8 + Math.random() * 2.4, life: 110, maxLife: 110, color: Math.random() < 0.5 ? '#fb923c' : '#fde047' });
      } else if (pid === 'malevelon') {
        ambients.push({ kind: 'mist', x: W + 40, y: 50 + Math.random() * 190, vx: -(0.5 + Math.random() * 0.5), vy: 0, r: 34 + Math.random() * 28, life: 220, maxLife: 220, color: '#818cf8' });
      } else if (pid === 'meridia') {
        const isMeteor = Math.random() < 0.25;
        ambients.push(isMeteor
          ? { kind: 'meteor', x: Math.random() * W + 60, y: -10, vx: -3.2, vy: 3.4, r: 2.8, life: 55, maxLife: 55, color: '#e879f9' }
          : { kind: 'spore', x: Math.random() * W, y: 30 + Math.random() * 220, vx: -0.3, vy: -0.25, r: 2.0 + Math.random() * 1.8, life: 120, maxLife: 120, color: '#c084fc' });
      } else if (pid === 'oshaune') {
        ambients.push({ kind: 'spore', x: Math.random() * W, y: 40 + Math.random() * 210, vx: -0.35 + Math.random() * 0.2, vy: -0.15 + Math.random() * 0.3, r: 2.2 + Math.random() * 2.4, life: 140, maxLife: 140, color: '#34d399' });
      } else if (pid === 'superearth') {
        ambients.push({ kind: 'ember', x: Math.random() * W, y: 20 + Math.random() * 220, vx: -0.45, vy: 0.35 + Math.random() * 0.4, r: 1.8 + Math.random() * 2.0, life: 120, maxLife: 120, color: '#ffe81f' });
      } else {
        ambients.push({ kind: 'ion', x: Math.random() * W, y: 30 + Math.random() * 210, vx: -0.5, vy: 0.2, r: 1.8 + Math.random() * 2.0, life: 95, maxLife: 95, color: '#38bdf8' });
      }
    }
    // Subtle Ion Storm horizon flash or Super Earth orbital beam
    if (pid === 'crimsica' && tick % 190 === 0) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
      ctx.fillRect(0, 0, W, H);
    } else if (pid === 'superearth') {
      ctx.save();
      ctx.globalAlpha = 0.06 + 0.03 * Math.sin(tick * 0.04);
      ctx.fillStyle = '#ffe81f';
      ctx.beginPath();
      ctx.moveTo(W * 0.72, 0); ctx.lineTo(W * 0.80, 0); ctx.lineTo(W * 0.62, H); ctx.lineTo(W * 0.50, H);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    for (let i = ambients.length - 1; i >= 0; i--) {
      const a = ambients[i];
      a.x += a.vx; a.y += a.vy; a.life--;
      const alpha = Math.min(0.65, (a.life / a.maxLife) * 0.85);
      if (a.kind === 'rain') {
        ctx.globalAlpha = alpha * 0.75;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + a.vx * 2.2, a.y + a.vy * 2.2); ctx.stroke();
      } else if (a.kind === 'meteor') {
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - a.vx * 4.5, a.y - a.vy * 4.5); ctx.stroke();
      } else if (a.kind === 'mist') {
        ctx.globalAlpha = alpha * 0.14;
        ctx.fillStyle = a.color;
        ctx.beginPath(); ctx.ellipse(a.x, a.y, a.r * 2.1, a.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = a.color;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (a.life <= 0 || a.y > H + 20 || a.x < -80) ambients.splice(i, 1);
    }
    ctx.globalAlpha = 1;

    // 2. Build Art-Priority Sorted Draw Queue for ALL Battlefield Units!
    const drawQueue = [];

    // Shared Helldiver animation state (so Hero + Equipped Weapon stay 100% locked!)
    const skinKey = (state.skin && state.skin.spriteKey) ? state.skin.spriteKey : 'helldiver';
    const hdImg = imgs[skinKey] || imgs.helldiver;
    const isMarching = marchFrames > 0;
    const hop = isMarching ? Math.abs(Math.sin(tick * 0.36)) * 12 : Math.abs(Math.sin(tick * 0.08)) * 2;
    const hdSx = 1 + (isMarching ? Math.cos(tick * 0.36) * 0.06 : Math.sin(tick * 0.1) * 0.02) + (playerRecoil > 0 ? 0.06 : 0);
    const hdSy = 1 - (isMarching ? Math.cos(tick * 0.36) * 0.06 : Math.sin(tick * 0.1) * 0.025) - (playerRecoil > 0 ? 0.05 : 0);
    const curRecoil = playerRecoil;
    const hdRecoilX = curRecoil > 0 ? -curRecoil * 1.6 : 0;
    if (playerRecoil > 0) playerRecoil--;
    const curHurt = playerHurt;
    if (playerHurt > 0) playerHurt--;

    const hdH = 112;
    const hdW = hdImg && hdImg.naturalHeight ? Math.round(hdH * (hdImg.naturalWidth / hdImg.naturalHeight)) : 112;
    const hdCx = HERO_X + hdRecoilX;

    // [Priority 10] Rescued SEAF Soldier Squad marching behind Helldiver
    if (state && state.seafSquad && state.seafSquad.hp > 0) {
      drawQueue.push({
        priority: PRIO.seaf || 10,
        y: HERO_Y - 2,
        draw: () => {
          const sq = state.seafSquad;
          if (sq.fireFrames > 0) sq.fireFrames--;
          if (sq.hurtFrames > 0) sq.hurtFrames--;
          const cnt = Math.min(3, Math.max(1, sq.count));
          const seafImg = imgs.ally_seaf;
          const seafH = 68;
          const seafW = seafImg && seafImg.naturalHeight ? Math.round(seafH * (seafImg.naturalWidth / seafImg.naturalHeight)) : 56;
          for (let i = cnt - 1; i >= 0; i--) {
            const fx = HERO_X - 56 - i * 26 - (sq.fireFrames > 5 ? 3 : 0);
            const fHop = marchFrames > 0 ? Math.abs(Math.sin(tick * 0.35 + i * 1.1)) * 7 : Math.abs(Math.sin(tick * 0.09 + i)) * 1.5;
            const fy = HERO_Y - fHop;
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            ctx.beginPath();
            ctx.ellipse(fx, HERO_Y + 2, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();

            if (seafImg && seafImg.complete && seafImg.naturalWidth > 0) {
              const sSx = 1 + (marchFrames > 0 ? Math.cos(tick * 0.35 + i) * 0.05 : 0) + (sq.fireFrames > 5 ? 0.06 : 0);
              const sSy = 1 - (marchFrames > 0 ? Math.cos(tick * 0.35 + i) * 0.05 : 0) - (sq.fireFrames > 5 ? 0.05 : 0);
              drawSquashSprite(seafImg, fx, fy, seafW, seafH, sSx, sSy, sq.hurtFrames > 0 && sq.hurtFrames % 2 === 0);
              if (sq.fireFrames > 5) {
                drawStarburst(fx + seafW * 0.46, fy - seafH * 0.42, 9, 3.5, 5, '#ffe81f', '#07090e');
              }
            } else {
              ctx.save();
              ctx.translate(fx, fy);
              ctx.fillStyle = (sq.hurtFrames > 0 && sq.hurtFrames % 2 === 0) ? '#ffffff' : '#3b82f6';
              ctx.strokeStyle = '#07090e';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.roundRect(-9, -30, 18, 22, 5);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          }
          const barCx = HERO_X - 56 - (cnt - 1) * 13;
          drawRoundedBar(barCx - 24, HERO_Y + 10, 48, 6, sq.hp / Math.max(1, sq.maxHp), '#60a5fa');
          ctx.font = '900 9px "Arial Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#07090e';
          ctx.lineWidth = 2.8;
          ctx.strokeText(`SEAF×${cnt}`, barCx, HERO_Y + 27);
          ctx.fillStyle = '#93c5fd';
          ctx.fillText(`SEAF×${cnt}`, barCx, HERO_Y + 27);
        }
      });
    }

    // [Priority 20] Hovering Guard Dog Rover above Helldiver's shoulder
    if (state && state.guardDog) {
      drawQueue.push({
        priority: PRIO.rover || 20,
        y: HERO_Y - 120,
        draw: () => {
          const gd = state.guardDog;
          if (gd.fireFrames > 0) gd.fireFrames--;
          const gx = HERO_X - 28 - (gd.fireFrames > 4 ? 3 : 0);
          const gy = HERO_Y - 122 + Math.sin(tick * 0.14) * 5;
          const gdImg = imgs.ally_rover;
          const gdH = 44;
          const gdW = gdImg && gdImg.naturalHeight ? Math.round(gdH * (gdImg.naturalWidth / gdImg.naturalHeight)) : 56;
          if (gdImg && gdImg.complete && gdImg.naturalWidth > 0) {
            const gSx = 1 + (gd.fireFrames > 4 ? 0.08 : Math.sin(tick * 0.18) * 0.02);
            const gSy = 1 - (gd.fireFrames > 4 ? 0.06 : Math.sin(tick * 0.18) * 0.02);
            drawSquashSprite(gdImg, gx, gy + gdH * 0.45, gdW, gdH, gSx, gSy, gd.fireFrames > 7);
            if (gd.fireFrames > 5) {
              drawStarburst(gx + gdW * 0.36, gy + 8, 9, 4, 5, '#22d3ee', '#07090e');
            }
          } else {
            ctx.save();
            ctx.translate(gx, gy);
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#07090e';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(-16, -9, 32, 18, 8);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.font = '900 9px "Arial Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#07090e';
          ctx.lineWidth = 2.8;
          const gLbl = `ROVER L${gd.level}`;
          ctx.strokeText(gLbl, gx, gy - gdH * 0.56);
          ctx.fillStyle = '#22d3ee';
          ctx.fillText(gLbl, gx, gy - gdH * 0.56);
        }
      });
    }

    // [Priority 30] Carbot Helldiver Body + HP Bar
    drawQueue.push({
      priority: PRIO.helldiver || 30,
      y: HERO_Y,
      draw: () => {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.ellipse(hdCx, HERO_Y + 2, hdW * 0.36, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        if (hdImg && hdImg.complete && hdImg.naturalWidth > 0) {
          drawSquashSprite(hdImg, hdCx, HERO_Y - hop, hdW, hdH, hdSx, hdSy, curHurt > 0 && curHurt % 2 === 0);
        }

        // Hero HP Bar right below feet
        const hbw = 96;
        drawRoundedBar(Math.round(HERO_X - hbw / 2), HERO_Y + 12, hbw, 10, state.hp / Math.max(1, state.maxHp), '#34d399', state.shield / Math.max(1, state.maxHp));
        ctx.font = '900 13px "Arial Black", "Impact", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 3.5;
        const heroHpStr = `${state.hp}` + (state.shield > 0 ? ` +${state.shield}` : '');
        ctx.strokeText(heroHpStr, HERO_X, HERO_Y + 36);
        ctx.fillStyle = state.shield > 0 ? '#67e8f9' : '#ffffff';
        ctx.fillText(heroHpStr, HERO_X, HERO_Y + 36);
      }
    });

    // [Priority 35] Helldiver Equipped Primary Weapon Art (driven directly by equipped weapon!) + Energy Shield Bubble
    drawQueue.push({
      priority: PRIO.helldiver_weapon || 35,
      y: HERO_Y + 1,
      draw: () => {
        // Slung Support Weapon on Helldiver's back when acquired in-run!
        if (state && state.supportWeapon && window.HD_DATA && window.HD_DATA.SUPPORT_WEAPONS) {
          const swDef = window.HD_DATA.SUPPORT_WEAPONS.find(w => w.id === state.supportWeapon.id);
          const swImg = swDef && imgs[swDef.spriteKey];
          if (swImg && swImg.complete && swImg.naturalWidth > 0) {
            const sW = 54;
            const sH = Math.round(sW * (swImg.naturalHeight / swImg.naturalWidth));
            ctx.save();
            ctx.translate(Math.round(hdCx - 20), Math.round(HERO_Y - hop - 58));
            ctx.rotate(-0.78);
            ctx.drawImage(swImg, -sW * 0.5, -sH * 0.5, sW, sH);
            ctx.restore();
          }
        }
        const wpId = (state.weapon && state.weapon.id) ? state.weapon.id : 'liberator';
        lastWeaponId = wpId;
        const wpCfg = WEAPON_ART_CFG[wpId] || WEAPON_ART_CFG.liberator;
        const wpKey = (state.weapon && state.weapon.spriteKey) || wpCfg.key;
        const wpImg = imgs[wpKey];
        if (wpImg && wpImg.complete && wpImg.naturalWidth > 0) {
          const wW = wpCfg.w;
          const wH = Math.round(wW * (wpImg.naturalHeight / wpImg.naturalWidth));
          const wx = hdCx + wpCfg.ox - (curRecoil > 0 ? curRecoil * 0.9 : 0);
          const wy = HERO_Y - hop + wpCfg.oy + (isMarching ? Math.sin(tick * 0.36) * 2.5 : 0);
          const tilt = curRecoil > 0 ? -0.14 * (curRecoil / 10) : (isMarching ? Math.sin(tick * 0.36) * 0.06 : 0);
          ctx.save();
          ctx.translate(Math.round(wx), Math.round(wy));
          ctx.rotate(tilt);
          ctx.drawImage(wpImg, -wW * 0.38, -wH * 0.5, wW, wH);
          if (curRecoil > 5) {
            drawStarburst(wW * 0.64, -2, wpId === 'railgun' ? 18 : 13, 5.5, 6, wpCfg.muzzleColor, '#07090e');
          }
          ctx.restore();
        }

        // Energy Shield Bubble wraps cleanly over Helldiver + Weapon
        if (state.shield > 0) {
          ctx.save();
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 3.5;
          ctx.fillStyle = `rgba(34, 211, 238, ${0.18 + Math.sin(tick * 0.14) * 0.05})`;
          ctx.beginPath();
          ctx.ellipse(hdCx, HERO_Y - hdH * 0.48 - hop, hdW * 0.58, hdH * 0.54, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    });

    // [Priority 40] Deployed Sentry Unit (Supports all 4 Sentry Types + Departing Scroll)
    let activeSnt = (state && state.sentry && state.sentry.hp > 0) ? state.sentry : null;
    let departing = false;
    if (!activeSnt && state && state.departingSentry) {
      state.departingSentry.offsetX -= 6.5;
      if (SENTRY_X + state.departingSentry.offsetX < -60) {
        state.departingSentry = null;
      } else {
        activeSnt = state.departingSentry;
        departing = true;
      }
    }
    if (activeSnt) {
      drawQueue.push({
        priority: PRIO.sentry || 40,
        y: SENTRY_Y,
        draw: () => {
          const snt = activeSnt;
          const sType = snt.sentryType || 'gatling';
          const sCfg = SENTRY_ART_CFG[sType] || SENTRY_ART_CFG.gatling;
          const sx = SENTRY_X + (departing ? snt.offsetX : -(snt.fireFrames > 0 && sType !== 'tesla' ? 4 : 0));
          const sy = SENTRY_Y;
          if (snt.fireFrames > 0) snt.fireFrames--;
          if (snt.hurtFrames > 0) snt.hurtFrames--;

          const sntImg = imgs[snt.spriteKey || sCfg.key] || imgs.ally_sentry;
          const sntH = sCfg.h;
          const sntW = sntImg && sntImg.naturalHeight ? Math.round(sntH * (sntImg.naturalWidth / sntImg.naturalHeight)) : 72;

          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.beginPath();
          ctx.ellipse(sx, sy + 2, sntW * 0.42, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          if (sntImg && sntImg.complete && sntImg.naturalWidth > 0) {
            const tSx = 1 + (snt.fireFrames > 0 ? 0.07 : Math.sin(tick * 0.12) * 0.015);
            const tSy = 1 - (snt.fireFrames > 0 ? 0.05 : Math.sin(tick * 0.12) * 0.015);
            drawSquashSprite(sntImg, sx, sy, sntW, sntH, tSx, tSy, snt.hurtFrames > 0 && snt.hurtFrames % 2 === 0);
            if (snt.fireFrames > 5) {
              const fxX = sType === 'tesla' ? sx : sx + sntW * 0.46;
              const fxY = sy - sntH * sCfg.muzzleY;
              drawStarburst(fxX, fxY, sType === 'autocannon' ? 18 : 14, 5.5, 6, sCfg.flashColor, '#07090e');
            }
          } else {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.fillStyle = sCfg.flashColor;
            ctx.strokeStyle = '#07090e';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(-16, -42, 30, 22, 6);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          drawRoundedBar(sx - 28, sy + 9, 56, 7, snt.hp / Math.max(1, snt.maxHp), sCfg.labelColor);
          ctx.font = '900 10px "Arial Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#07090e';
          ctx.lineWidth = 3;
          const sLbl = `${snt.tag || 'SNT'} ${snt.hp}`;
          ctx.strokeText(sLbl, sx, sy + 28);
          ctx.fillStyle = sCfg.labelColor;
          ctx.fillText(sLbl, sx, sy + 28);
        }
      });
    }

    // [Priority 45] Adventure Supply Drop Pod OR [Priority 50/55/60] Advancing Enemy Squad
    const allEnemies = state.enemies || [];
    const alive = allEnemies.filter(e => e.hp > 0);

    if (state.phase === 'adventure' && state.activeEvent) {
      drawQueue.push({
        priority: PRIO.prop || 45,
        y: HERO_Y,
        draw: () => {
          const px = 395;
          let py = HERO_Y;
          let pSx = 1 + Math.sin(tick * 0.12) * 0.02;
          let pSy = 1 - Math.sin(tick * 0.12) * 0.02;
          let falling = false;
          if (podDropFrames > 0) {
            podDropFrames--;
            if (podDropFrames > 8) {
              const t = (podDropFrames - 8) / 16; // 1 -> 0
              py = HERO_Y - Math.round(t * t * 290);
              pSx = 0.84; pSy = 1.24;
              falling = true;
            } else if (podDropFrames === 8) {
              shakeFrames = Math.max(shakeFrames, 8);
              flashFrames = Math.max(flashFrames, 3);
              spawnShockwave(px, HERO_Y + 2, 76, '#ffe81f', 20);
              spawnParticles(px, HERO_Y - 6, '#ffe81f', 14, 4.6, 5.8);
              spawnParticles(px, HERO_Y - 2, '#cbd5e1', 10, 3.4, 5.2);
              pSx = 1.28; pSy = 0.72;
            } else {
              const b = podDropFrames / 8;
              pSx = 1 + Math.sin(b * Math.PI) * 0.22;
              pSy = 1 - Math.sin(b * Math.PI) * 0.18;
            }
          }
          const pulse = falling ? 0 : Math.sin(tick * 0.14) * 3;
          const shadowScale = falling ? Math.max(0.25, 1 - (HERO_Y - py) / 310) : 1;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
          ctx.beginPath();
          ctx.ellipse(px, HERO_Y + 2, 36 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
          ctx.fill();

          // Orbital lock-on beacon beam
          ctx.fillStyle = falling
            ? 'rgba(34, 211, 238, 0.28)'
            : `rgba(255, 232, 31, ${0.14 + Math.sin(tick * 0.16) * 0.05})`;
          ctx.fillRect(px - (falling ? 10 : 16), 0, falling ? 20 : 32, HERO_Y - 24);

          if (falling) {
            ctx.fillStyle = 'rgba(255, 138, 30, 0.85)';
            ctx.beginPath();
            ctx.moveTo(px - 22, py - 46);
            ctx.lineTo(px + 22, py - 46);
            ctx.lineTo(px, py - 145);
            ctx.closePath();
            ctx.fill();
          }

          const podImg = imgs.prop_pod;
          const podH = 92;
          const podW = podImg && podImg.naturalHeight ? Math.round(podH * (podImg.naturalWidth / podImg.naturalHeight)) : 74;
          if (podImg && podImg.complete && podImg.naturalWidth > 0) {
            drawSquashSprite(podImg, px, py + pulse * 0.25, podW, podH, pSx, pSy, podDropFrames === 8);
          } else {
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#07090e';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.roundRect(px - 24, py - 56 + pulse * 0.4, 48, 48, 8);
            ctx.fill();
            ctx.stroke();
          }
        }
      });
    } else if (alive.length > 0) {
      alive.forEach(e => {
        const pos = getEnemyPos(e, allEnemies);
        e._vx = pos.x;
        e._vy = pos.y;
        const cfg = ENEMY_SPRITE_CFG[e.sprite] || ENEMY_SPRITE_CFG.bug_scavenger;
        const tierKey = e.isBoss ? 'enemy_boss' : (e.isElite ? 'enemy_heavy' : (cfg.tier || 'enemy_normal'));
        drawQueue.push({
          priority: PRIO[tierKey] || 50,
          y: pos.y,
          draw: () => {
            const eImg = imgs[cfg.key];
            const phase = tick * 0.14 + e.uid * 1.7;
            const eHop = cfg.flying ? (28 + Math.sin(phase) * 9) : (Math.abs(Math.sin(phase)) * 6);
            const eSx = 1 + Math.cos(phase * 2) * 0.03 + (e.hurtFrames > 0 ? 0.1 : 0);
            const eSy = 1 - Math.cos(phase * 2) * 0.035 - (e.hurtFrames > 0 ? 0.09 : 0);
            const lungeX = e.lungeFrames > 0 ? -Math.sin((e.lungeFrames / 14) * Math.PI) * 56 : 0;
            if (e.lungeFrames > 0) e.lungeFrames--;

            const eH = cfg.h;
            const eW = eImg && eImg.naturalHeight ? Math.round(eH * (eImg.naturalWidth / eImg.naturalHeight)) : eH;
            const bossSlide = (bossBanner && bossBanner.frame > 42 && (e.isBoss || e.isElite)) ? Math.round(((bossBanner.frame - 42) / 26) * 180) : 0;
            const eCx = pos.x + lungeX + bossSlide;
            const eBottom = pos.y;

            if (cfg.glow) {
              ctx.fillStyle = cfg.glow;
              ctx.beginPath();
              ctx.ellipse(eCx, eBottom + 2, eW * 0.42, 12, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
            ctx.beginPath();
            ctx.ellipse(eCx, eBottom + 2, eW * 0.34, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            if (e.charging) {
              const pulse = 0.55 + Math.sin(tick * 0.32) * 0.35;
              ctx.save();
              ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.ellipse(eCx, eBottom - eH * 0.45, eW * 0.48, eH * 0.48, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            if (eImg && eImg.complete && eImg.naturalWidth > 0) {
              ctx.save();
              if (e.cloaked) ctx.globalAlpha = 0.40;
              drawSquashSprite(eImg, eCx, eBottom - eHop, eW, eH, eSx, eSy, e.hurtFrames > 0 && e.hurtFrames % 2 === 0);
              ctx.restore();
            }
            if (e.hurtFrames > 0) e.hurtFrames--;

            if (e.shield > 0) {
              ctx.save();
              ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
              ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.ellipse(eCx, eBottom - eH * 0.48, eW * 0.46, eH * 0.50, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }

            const bw = e.isBoss ? 104 : 68;
            if (e.maxShield > 0 && e.shield > 0) {
              drawRoundedBar(Math.round(eCx - bw / 2), eBottom + 2, bw, 6, e.shield / Math.max(1, e.maxShield), '#22d3ee');
            }
            drawRoundedBar(Math.round(eCx - bw / 2), eBottom + 10, bw, 9, e.hp / Math.max(1, e.maxHp), e.isBoss ? '#ffe81f' : '#ef4444');
            ctx.font = '900 12px "Arial Black", "Impact", sans-serif';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#07090e';
            ctx.lineWidth = 3.5;
            const eTxt = `${e.hp}  S${e.spd || 70}`;
            ctx.strokeText(eTxt, eCx, eBottom + 32);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(eTxt, eCx, eBottom + 32);

            const tags = [];
            const intentIcon = e.charging ? '⚠ CHG ' : (e.flying ? '✈ ' : (e.corrosive ? '☣ ' : '⚔ '));
            const intentCol = e.charging ? '#ef4444' : (e.flying ? '#38bdf8' : (e.corrosive ? '#a3e635' : '#fca5a5'));
            tags.push({ txt: `${intentIcon}${e.atk || 0}`, col: intentCol });
            if (e.stunned) tags.push({ txt: 'STUNNED', col: '#ffe81f' });
            else if (e.cloaked) tags.push({ txt: 'CLOAKED', col: '#c084fc' });
            else if (e.enraged) tags.push({ txt: 'ENRAGED!', col: '#fb923c' });
            else if (!e.armorBroken && (e.armorTier || 0) > 0) tags.push({ txt: e.armorTier === 3 ? '🛡 HEAVY' : (e.armorTier === 2 ? '🛡 MED' : '🛡 LIGHT'), col: e.armorTier === 3 ? '#f87171' : (e.armorTier === 2 ? '#fbbf24' : '#94a3b8') });
            if (e.burn > 0) tags.push({ txt: 'BURN ' + e.burn, col: '#34d399' });
            tags.forEach((tg, ti) => {
              ctx.font = '900 10px "Arial Black", sans-serif';
              const ty = eBottom - eH - (cfg.flying ? eHop : 0) - 6 - ti * 13;
              ctx.strokeText(tg.txt, eCx, ty);
              ctx.fillStyle = tg.col;
              ctx.fillText(tg.txt, eCx, ty);
            });
          }
        });
      });
    }

    // Execute sorted Art Priority queue!
    drawQueue.sort((a, b) => (a.priority - b.priority) || (a.y - b.y));
    drawQueue.forEach(item => item.draw());

    // 4. Horizontal Carbot Combat VFX (Always above unit sprites!)
    const mx = HERO_X + 56;
    const my = HERO_Y - 50;
    if (effects.length > 48) effects.splice(0, effects.length - 48);
    for (let i = effects.length - 1; i >= 0; i--) {
      const fx = effects[i];
      if (!fx) { effects.splice(i, 1); continue; }
      const t = Math.max(0, Math.min(1, fx.frames / Math.max(1, fx.maxFrames || 1)));

      if (fx.type === 'dogLaser') {
        const a = t;
        ctx.save();
        ctx.strokeStyle = `rgba(34, 211, 238, ${a * 0.55})`;
        ctx.lineWidth = 9 * a;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx.sx, fx.sy);
        ctx.lineTo(fx.tx, fx.ty);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
        ctx.lineWidth = 3 * a;
        ctx.stroke();
        ctx.restore();
      } else if (fx.type === 'railBeam') {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${t * 0.72})`;
        ctx.lineWidth = 14 * t + 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx.sx, fx.sy);
        ctx.lineTo(fx.tx, fx.ty);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${t})`;
        ctx.lineWidth = 4.5 * t + 1;
        ctx.stroke();
        ctx.restore();
      } else if (fx.type === 'plasmaBolt') {
        const prog = 1 - t;
        const bx = fx.sx + prog * (fx.tx - fx.sx);
        const by = fx.sy + prog * (fx.ty - fx.sy);
        ctx.save();
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (fx.type === 'breakerSpread') {
        const prog = 1 - t;
        [-14, 0, 14].forEach(offY => {
          const bx = fx.sx + prog * (fx.tx - fx.sx);
          const by = fx.sy + prog * (fx.ty + offY - fx.sy);
          ctx.save();
          ctx.translate(bx, by);
          ctx.fillStyle = '#ff8a1e';
          ctx.strokeStyle = '#07090e';
          ctx.lineWidth = 2;
          ctx.fillRect(-10, -3, 20, 6);
          ctx.strokeRect(-10, -3, 20, 6);
          ctx.restore();
        });
      } else if (fx.type === 'sentryBullets') {
        const prog = 1 - t;
        const bx = fx.sx + prog * (fx.tx - fx.sx);
        const by = fx.sy + prog * (fx.ty - fx.sy);
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = '#ffe81f';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 2;
        ctx.fillRect(-14, -3, 28, 6);
        ctx.strokeRect(-14, -3, 28, 6);
        ctx.restore();
      } else if (fx.type === 'sentryAc') {
        const prog = 1 - t;
        const bx = fx.sx + prog * (fx.tx - fx.sx);
        const by = fx.sy + prog * (fx.ty - fx.sy);
        const ang = Math.atan2(fx.ty - fx.sy, fx.tx - fx.sx);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        ctx.fillStyle = '#ff8a1e';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 2.5;
        ctx.fillRect(-20, -6, 40, 12);
        ctx.strokeRect(-20, -6, 40, 12);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-12, -2.5, 24, 5);
        ctx.restore();
      } else if (fx.type === 'sentryFlame') {
        const ang = Math.atan2(fx.ty - fx.sy, fx.tx - fx.sx);
        const dist = Math.min(230, Math.hypot(fx.tx - fx.sx, fx.ty - fx.sy));
        ctx.save();
        ctx.translate(fx.sx, fx.sy);
        ctx.rotate(ang);
        ctx.globalAlpha = Math.min(0.92, t + 0.15);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(dist, -34 * (1 - t * 0.3));
        ctx.lineTo(dist, 34 * (1 - t * 0.3));
        ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(dist * 0.78, -20);
        ctx.lineTo(dist * 0.78, 20);
        ctx.lineTo(0, 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffe81f';
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(dist * 0.45, -10);
        ctx.lineTo(dist * 0.45, 10);
        ctx.lineTo(0, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (fx.type === 'bullets' || fx.type === 'autocannon') {
        drawStarburst(mx, my, fx.type === 'autocannon' ? 20 : 14, 6, 6, '#ffe81f', '#07090e');
        const prog = 1 - t;
        const bx = mx + prog * (fx.tx - mx);
        const by = my + prog * (fx.ty - my);
        const ang = Math.atan2(fx.ty - my, fx.tx - mx);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        ctx.fillStyle = fx.type === 'autocannon' ? '#ff8a1e' : '#ffe81f';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 2.5;
        const bw2 = fx.type === 'autocannon' ? 38 : 26;
        const bh2 = fx.type === 'autocannon' ? 10 : 7;
        ctx.fillRect(-bw2 / 2, -bh2 / 2, bw2, bh2);
        ctx.strokeRect(-bw2 / 2, -bh2 / 2, bw2, bh2);
        ctx.restore();
      } else if (fx.type === 'enemyShot') {
        const prog = 1 - t;
        const bx = fx.sx + prog * (fx.tx - fx.sx);
        const by = fx.sy + prog * (fx.ty - fx.sy) - (fx.isBot ? 0 : Math.sin(prog * Math.PI) * 26);
        const ang = Math.atan2(fx.ty - fx.sy, fx.tx - fx.sx);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        if (fx.isBot) {
          const bw2 = fx.isBoss ? 42 : 28;
          const bh2 = fx.isBoss ? 11 : 7;
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#07090e';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-bw2 / 2, -bh2 / 2, bw2, bh2);
          ctx.strokeRect(-bw2 / 2, -bh2 / 2, bw2, bh2);
          ctx.fillStyle = '#fecaca';
          ctx.fillRect(-bw2 / 2 + 3, -bh2 / 4, bw2 - 6, bh2 / 2);
        } else {
          const rad = fx.isBoss ? 14 : 9;
          ctx.fillStyle = '#84cc16';
          ctx.strokeStyle = '#07090e';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, rad * 1.35, rad * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ecfccb';
          ctx.beginPath();
          ctx.arc(-rad * 0.3, -rad * 0.2, rad * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (fx.type === 'arc') {
        const pts = (Array.isArray(fx.pts) && fx.pts.length >= 2)
          ? fx.pts
          : [{ x: HERO_X + 46, y: HERO_Y - 54 }, { x: fx.tx || 380, y: fx.ty || 210 }];
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 8 * t + 2;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          const prev = pts[k - 1], cur = pts[k];
          if (!prev || !cur) continue;
          ctx.lineTo((prev.x + cur.x) / 2, (prev.y + cur.y) / 2 + (Math.random() - 0.5) * 34);
          ctx.lineTo(cur.x, cur.y);
        }
        ctx.stroke();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 4.5 * t + 1;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (fx.type === 'miniBoom') {
        const r = Math.round((1 - t) * 42) + 14;
        drawStarburst(fx.tx, fx.ty, r, r * 0.55, 8, '#ff8a1e', '#07090e');
        drawStarburst(fx.tx, fx.ty, r * 0.58, r * 0.32, 7, '#ffe81f', null);
      } else if (fx.type === 'laser' || fx.type === 'orbital') {
        const bw = Math.max(12, Math.round(46 * t));
        ctx.fillStyle = fx.type === 'laser' ? '#ff8a1e' : '#ffe81f';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 3;
        ctx.fillRect(fx.tx - bw * 0.5, 0, bw, fx.ty);
        ctx.strokeRect(fx.tx - bw * 0.5, -2, bw, fx.ty + 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(fx.tx - bw * 0.2, 0, Math.max(6, bw * 0.4), fx.ty);
      } else if (fx.type === 'rail') {
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 3;
        ctx.fillRect(fx.tx - 9, 0, 18, fx.ty);
        ctx.strokeRect(fx.tx - 9, -2, 18, fx.ty + 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(fx.tx - 3, 0, 6, fx.ty);
      } else if (fx.type === 'bomb500') {
        const p = 1 - t;
        const r = Math.round(p * 110) + 24;
        drawStarburst(fx.tx, fx.ty, r, r * 0.62, 10, '#ef4444', '#07090e');
        drawStarburst(fx.tx, fx.ty - 20 - p * 26, r * 0.72, r * 0.44, 9, '#ff8a1e', '#07090e');
        drawStarburst(fx.tx, fx.ty - 6, r * 0.4, r * 0.22, 8, '#ffe81f', null);
      }

      fx.frames--;
      if (fx.frames <= 0) effects.splice(i, 1);
    }

    // 5. Shell Casings & Cartoon Particles
    for (let i = shells.length - 1; i >= 0; i--) {
      const sh = shells[i];
      sh.x += sh.vx; sh.y += sh.vy; sh.vy += 0.32; sh.life--;
      ctx.fillStyle = sh.color || '#ffe81f';
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = 1.5;
      ctx.fillRect(Math.round(sh.x), Math.round(sh.y), 6, 4);
      ctx.strokeRect(Math.round(sh.x), Math.round(sh.y), 6, 4);
      if (sh.life <= 0) shells.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life--;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.r || 2), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (p.life <= 0) particles.splice(i, 1);
    }
    ctx.globalAlpha = 1;

    if (flashFrames > 0) {
      flashFrames--;
      ctx.fillStyle = `rgba(255, 250, 210, ${flashFrames * 0.08})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 5b. Expanding Ground Shockwaves (Hellpod / Supply / Boss Stomp / Event Bursts)
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life--;
      const p = 1 - sw.life / sw.maxLife;
      const rx = sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - p, 2));
      const ry = rx * 0.26;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (sw.life / sw.maxLife) * 0.85);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.5, 5.5 * (1 - p));
      ctx.beginPath();
      ctx.ellipse(sw.x, sw.y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    // 5c. Hellpod Orbital Drop-In Cinematic Overlay (Start of Every Mission!)
    if (hellpodAnim) {
      hellpodAnim.frame--;
      const f = hellpodAnim.frame;
      if (f > 32) {
        // Re-entry blazing Hellpod plunging from orbit onto HERO_X, HERO_Y
        const t = (f - 32) / 16; // 1 -> 0
        const podY = HERO_Y - Math.round(t * t * 330);
        // Blazing plasma cone
        const grad = ctx.createLinearGradient(HERO_X, podY - 190, HERO_X, podY + 8);
        grad.addColorStop(0, 'rgba(255, 138, 30, 0)');
        grad.addColorStop(0.55, 'rgba(255, 138, 30, 0.85)');
        grad.addColorStop(1, 'rgba(255, 245, 180, 0.98)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(HERO_X - 30, podY - 22);
        ctx.lineTo(HERO_X + 30, podY - 22);
        ctx.lineTo(HERO_X, podY - 210);
        ctx.closePath();
        ctx.fill();
        const podImg = imgs.prop_pod;
        if (podImg && podImg.complete && podImg.naturalWidth > 0) {
          drawSquashSprite(podImg, HERO_X, podY, 76, 94, 0.82, 1.28, false);
        }
      } else if (f === 32) {
        // Impact frame!
        shakeFrames = 15;
        flashFrames = 6;
        spawnShockwave(HERO_X, HERO_Y + 2, 135, '#ffe81f', 24);
        spawnShockwave(HERO_X, HERO_Y + 2, 92, '#ff8a1e', 18);
        spawnParticles(HERO_X, HERO_Y - 10, '#ffe81f', 20, 6.2, 7.0);
        spawnParticles(HERO_X, HERO_Y - 4, '#cbd5e1', 16, 4.4, 6.2);
        addFloatText(HERO_X + 18, HERO_Y - 122, 'HELLPOD DEPLOYED!', '#ffe81f', true);
      } else if (f > 0) {
        // Smoking Hellpod crater rim + mission drop-in ribbon
        const alpha = Math.min(1, f / 14);
        ctx.save();
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#ffe81f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(HERO_X, HERO_Y + 3, 44, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Top tactical drop-in bar
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = 'rgba(7, 11, 18, 0.85)';
        ctx.fillRect(0, 10, W, 30);
        ctx.fillStyle = '#ffe81f';
        ctx.fillRect(0, 10, W, 2.5);
        ctx.fillRect(0, 38, W, 2.5);
        ctx.font = '900 13px "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe81f';
        ctx.fillText('▼ ORBITAL DROP-IN · ' + hellpodAnim.label + ' ▼', W / 2, 30);
        ctx.restore();
      }
      if (hellpodAnim.frame <= 0) hellpodAnim = null;
    }

    // 5d. Boss & Elite Entrance Cinematic Letterbox + Warning Banner
    if (bossBanner) {
      bossBanner.frame--;
      const f = bossBanner.frame;
      const isEl = bossBanner.isElite;
      const accent = isEl ? '#c084fc' : '#ef4444';
      const subAccent = isEl ? '#e9d5ff' : '#ffe81f';
      const inOut = f > 56 ? (68 - f) / 12 : (f < 14 ? f / 14 : 1);
      const barH = Math.round(24 * inOut);

      ctx.save();
      // Pulsing threat edge vignette
      ctx.fillStyle = isEl
        ? `rgba(147, 51, 234, ${0.14 * inOut * (0.65 + Math.sin(tick * 0.45) * 0.35)})`
        : `rgba(220, 38, 38, ${0.18 * inOut * (0.65 + Math.sin(tick * 0.45) * 0.35)})`;
      ctx.fillRect(0, 0, W, H);

      // Cinematic top/bottom letterbox bars
      ctx.fillStyle = 'rgba(7, 9, 14, 0.92)';
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);

      // Center warning band
      const bandY = Math.round(H * 0.34);
      const bandH = 68;
      ctx.globalAlpha = Math.min(1, inOut * 1.1);
      ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
      ctx.fillRect(0, bandY, W, bandH);
      ctx.fillStyle = accent;
      ctx.fillRect(0, bandY, W, 3.5);
      ctx.fillRect(0, bandY + bandH - 3.5, W, 3.5);

      ctx.textAlign = 'center';
      ctx.font = '900 11px "Arial Black", sans-serif';
      ctx.fillStyle = subAccent;
      ctx.fillText(isEl ? '★ ELITE HOSTILE DETECTED ★' : '⚠ WARNING · STAGE BOSS ENGAGING ⚠', W / 2, bandY + 21);

      const slamScale = f > 52 ? 1 + ((f - 52) / 16) * 0.42 : 1;
      ctx.save();
      ctx.translate(W / 2, bandY + 51);
      ctx.scale(slamScale, slamScale);
      ctx.font = '900 24px "Arial Black", "Impact", sans-serif';
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = 5;
      ctx.strokeText(bossBanner.name, 0, 0);
      ctx.fillStyle = isEl ? '#f3e8ff' : '#ffffff';
      ctx.fillText(bossBanner.name, 0, 0);
      ctx.restore();
      ctx.restore();

      if (bossBanner.frame <= 0) bossBanner = null;
    }

    // 5e. Manual Target-Lock Reticle Overlay
    if (state && state.phase === 'combat' && state.lockedTargetUid != null && state.enemies) {
      const locked = state.enemies.find(e => e.uid === state.lockedTargetUid && e.hp > 0);
      if (locked) {
        const pt = targetXY(locked);
        const rad = locked.isBoss ? 46 : 33;
        const pulse = 1 + Math.sin(tick * 0.22) * 0.06;
        const r = rad * pulse;
        ctx.save();
        ctx.translate(pt.x, pt.y);

        // Rotating dashed outer lock ring
        ctx.save();
        ctx.rotate(tick * 0.045);
        ctx.strokeStyle = 'rgba(255, 232, 31, 0.92)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([9, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 4 Crimson-Gold Tactical Corner Brackets
        const b = r + 5;
        const arm = 10;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-b, -b + arm); ctx.lineTo(-b, -b); ctx.lineTo(-b + arm, -b);
        ctx.moveTo(b - arm, -b);  ctx.lineTo(b, -b);  ctx.lineTo(b, -b + arm);
        ctx.moveTo(-b, b - arm);  ctx.lineTo(-b, b);  ctx.lineTo(-b + arm, b);
        ctx.moveTo(b - arm, b);   ctx.lineTo(b, b);   ctx.lineTo(b, b - arm);
        ctx.stroke();

        // Center crosshair pips
        ctx.strokeStyle = '#ffe81f';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.lineTo(-3, 0);
        ctx.moveTo(3, 0);  ctx.lineTo(8, 0);
        ctx.moveTo(0, -8); ctx.lineTo(0, -3);
        ctx.moveTo(0, 3);  ctx.lineTo(0, 8);
        ctx.stroke();

        // Crisp [LOCKED] tag
        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        ctx.strokeStyle = '#ffe81f';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-30, -b - 18, 60, 14);
        ctx.strokeRect(-30, -b - 18, 60, 14);
        ctx.font = '900 9px "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe81f';
        ctx.fillText('LOCKED', 0, -b - 8);
        ctx.restore();
      }
    }

    // 6. Bold Floating Damage Popups
    ctx.textAlign = 'center';
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 1.1; ft.life--;
      ctx.font = ft.big ? '900 28px "Arial Black", "Impact", sans-serif' : '900 20px "Arial Black", "Impact", sans-serif';
      ctx.globalAlpha = Math.min(1, ft.life / 12);
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = 4.5;
      ctx.strokeText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    } finally {
      ctx.restore();
    }
  }

  return {
    init, resetVfx, render, hitTestEnemy, triggerTargetLockPing, triggerMarch, triggerHellpodDrop, triggerSupplyDrop, triggerEventOutcome, triggerBossEntrance,
    triggerPlayerFire, triggerDieSkillVfx, triggerBurnTick,
    triggerStratagemVfx, triggerSupportFire, triggerEnemyAttack, triggerSentryFire, triggerSentryHit, triggerGuardDogFire, triggerSeafFire, triggerSeafHit
  };
})();
