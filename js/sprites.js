// Helldiver_Dice v0.9.0 — Smooth HD Carbot 2D Side-View Adventure & Combat Stage (Capybara Go! Mode)

window.HD_SPRITES = (() => {
  const W = 540;
  const H = 310;
  const HERO_X = 104;
  const SENTRY_X = 188;
  const SENTRY_Y = 262;
  const HERO_Y = 264;

  let canvas = null;
  let ctx = null;
  let tick = 0;
  let scrollX = 0;
  let marchFrames = 0;
  let shakeFrames = 0;
  let flashFrames = 0;
  let playerRecoil = 0;
  let playerHurt = 0;
  let particles = [];
  let ambients = [];
  let shells = [];
  let floatTexts = [];
  let effects = [];

  const imgs = {};

  function preloadAssets() {
    const srcMap = window.HD_ASSETS || {};
    Object.keys(srcMap).forEach(k => {
      const im = new Image();
      im.src = srcMap[k];
      imgs[k] = im;
    });
  }

  // Smooth HD Carbot 2D Side-View Sprite Scale Hierarchy
  const ENEMY_SPRITE_CFG = {
    bug_scavenger: { key: 'bug_scavenger', h: 72,  glow: null },
    bug_hunter:    { key: 'bug_hunter',    h: 94,  glow: null },
    bug_heavy:     { key: 'bug_heavy',     h: 118, glow: 'rgba(132,204,22,0.28)' },
    boss_titan:    { key: 'bug_titan',     h: 164, glow: 'rgba(132,204,22,0.42)' },
    bot_trooper:   { key: 'bot_trooper',   h: 98,  glow: null },
    bot_med:       { key: 'bot_mech',      h: 120, glow: 'rgba(239,68,68,0.24)' },
    bot_heavy:     { key: 'bot_heavy',     h: 136, glow: 'rgba(239,68,68,0.34)' },
    boss_strider:  { key: 'boss_strider',  h: 162, glow: 'rgba(239,68,68,0.45)' }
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

  function triggerMarch(frames = 34) {
    marchFrames = frames;
    spawnParticles(HERO_X - 18, HERO_Y - 4, '#cbd5e1', 7, 2.8, 4.5);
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

  function spawnParticles(x, y, color, count, speed = 5.2, sizeMax = 6.5) {
    for (let i = 0; i < count; i++) {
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

  function spawnShells(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      shells.push({ x, y, vx: -1.6 - Math.random() * 2.2, vy: -2.4 - Math.random() * 2.0, life: 24 });
    }
  }

  function addFloatText(x, y, text, color = '#ffe81f', big = false) {
    floatTexts.push({ x, y, text, color, big, life: 42, maxLife: 42 });
  }

  function triggerPlayerFire(dmg, isCrit, target) {
    playerRecoil = 9;
    shakeFrames = isCrit ? 10 : 5;
    if (isCrit) flashFrames = 3;
    const pt = targetXY(target);
    effects.push({ type: 'bullets', tx: pt.x, ty: pt.y, frames: 10, maxFrames: 10 });
    spawnShells(HERO_X + 20, HERO_Y - 56, isCrit ? 6 : 3);
    spawnParticles(pt.x, pt.y, isCrit ? '#ffe81f' : '#ff9e1b', isCrit ? 20 : 12, 5.8, 6.5);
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
      addFloatText(SENTRY_X, SENTRY_Y - 72, valueText, '#ffe81f', true);
    }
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

  function triggerSentryFire(dmg, target) {
    const pt = targetXY(target);
    effects.push({ type: 'sentryBullets', sx: SENTRY_X + 24, sy: SENTRY_Y - 34, tx: pt.x, ty: pt.y, frames: 9, maxFrames: 9 });
    spawnParticles(pt.x, pt.y, '#ffe81f', 12, 4.8, 5.5);
    addFloatText(pt.x, pt.y - 34, `SNT -${dmg}`, '#ffe81f', false);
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
    if (!ctx) return;
    tick++;

    const planet = state.planet || { id: 'crimsica', bgKey: 'bg_crimsica' };
    ctx.save();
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

    // Subtle atmospheric motes
    if (ambients.length < 14 && Math.random() < 0.22) {
      const col = planet.id === 'crimsica' ? '#fde047' : (planet.id === 'malevelon' ? '#f87171' : '#fb923c');
      ambients.push({
        x: Math.random() * W,
        y: 40 + Math.random() * 210,
        vx: -0.4 - Math.random() * 0.6,
        vy: planet.id === 'hellmire' ? -(0.4 + Math.random() * 0.8) : (0.15 + Math.random() * 0.35),
        r: 1.8 + Math.random() * 2.2,
        life: 80 + Math.floor(Math.random() * 80),
        maxLife: 160,
        color: col
      });
    }
    for (let i = ambients.length - 1; i >= 0; i--) {
      const a = ambients[i];
      a.x += a.vx; a.y += a.vy; a.life--;
      ctx.globalAlpha = Math.min(0.6, (a.life / a.maxLife) * 0.85);
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
      if (a.life <= 0) ambients.splice(i, 1);
    }
    ctx.globalAlpha = 1;

    // 2. Carbot Helldiver on Left (Bouncy March Cycle in Adventure, Ready Stance in Combat)
    const skinKey = (state.skin && state.skin.spriteKey) ? state.skin.spriteKey : 'helldiver';
    const hdImg = imgs[skinKey] || imgs.helldiver;
    const isMarching = marchFrames > 0;
    const hop = isMarching ? Math.abs(Math.sin(tick * 0.36)) * 12 : Math.abs(Math.sin(tick * 0.08)) * 2;
    const hdSx = 1 + (isMarching ? Math.cos(tick * 0.36) * 0.06 : Math.sin(tick * 0.1) * 0.02) + (playerRecoil > 0 ? 0.06 : 0);
    const hdSy = 1 - (isMarching ? Math.cos(tick * 0.36) * 0.06 : Math.sin(tick * 0.1) * 0.025) - (playerRecoil > 0 ? 0.05 : 0);
    const hdRecoilX = playerRecoil > 0 ? -playerRecoil * 1.6 : 0;
    if (playerRecoil > 0) playerRecoil--;

    const hdH = 112;
    const hdW = hdImg && hdImg.naturalHeight ? Math.round(hdH * (hdImg.naturalWidth / hdImg.naturalHeight)) : 112;
    const hdCx = HERO_X + hdRecoilX;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(hdCx, HERO_Y + 2, hdW * 0.36, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (hdImg && hdImg.complete && hdImg.naturalWidth > 0) {
      drawSquashSprite(hdImg, hdCx, HERO_Y - hop, hdW, hdH, hdSx, hdSy, playerHurt > 0 && playerHurt % 2 === 0);
    }
    if (playerHurt > 0) playerHurt--;

    // Energy Shield Bubble
    if (state.shield > 0) {
      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3.5;
      ctx.fillStyle = `rgba(34, 211, 238, ${0.18 + Math.sin(tick * 0.14) * 0.05})`;
      ctx.beginPath();
      ctx.ellipse(hdCx, HERO_Y - hdH * 0.48 - hop, hdW * 0.56, hdH * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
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

    // 2.3 Draw Hovering Guard Dog Rover above Helldiver's shoulder (HD Carbot Sprite)
    if (state && state.guardDog) {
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

    // 2.4 Draw Rescued SEAF Soldier Squad marching behind Helldiver (HD Carbot Sprite)
    if (state && state.seafSquad && state.seafSquad.hp > 0) {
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

    // 2.5 Draw Deployed Gatling Sentry Unit (HD Carbot Sprite — Stationary, scrolls off-left on march)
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
      const snt = activeSnt;
      const sx = SENTRY_X + (departing ? snt.offsetX : -(snt.fireFrames > 0 ? 4 : 0));
      const sy = SENTRY_Y;
      if (snt.fireFrames > 0) snt.fireFrames--;
      if (snt.hurtFrames > 0) snt.hurtFrames--;

      const sntImg = imgs.ally_sentry;
      const sntH = 74;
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
          drawStarburst(sx + sntW * 0.48, sy - sntH * 0.50, 14, 5.5, 6, '#ffe81f', '#07090e');
        }
      } else {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = '#ffe81f';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-16, -42, 30, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      drawRoundedBar(sx - 28, sy + 9, 56, 7, snt.hp / Math.max(1, snt.maxHp), '#22d3ee');
      ctx.font = '900 10px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#07090e';
      ctx.lineWidth = 3;
      const sLbl = `${snt.hp}  S${snt.spd}`;
      ctx.strokeText(sLbl, sx, sy + 28);
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(sLbl, sx, sy + 28);
    }

    // 3. Adventure Prop (HD Carbot Supply Drop Pod) OR Advancing Enemy Squad on Right
    const allEnemies = state.enemies || [];
    const alive = allEnemies.filter(e => e.hp > 0);

    if (state.phase === 'adventure' && state.activeEvent) {
      const px = 395, py = HERO_Y;
      const pulse = Math.sin(tick * 0.14) * 3;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(px, py + 2, 36, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden orbital extraction/supply light beam
      ctx.fillStyle = `rgba(255, 232, 31, ${0.14 + Math.sin(tick * 0.16) * 0.05})`;
      ctx.fillRect(px - 16, 0, 32, py - 24);

      const podImg = imgs.prop_pod;
      const podH = 92;
      const podW = podImg && podImg.naturalHeight ? Math.round(podH * (podImg.naturalWidth / podImg.naturalHeight)) : 74;
      if (podImg && podImg.complete && podImg.naturalWidth > 0) {
        drawSquashSprite(podImg, px, py + pulse * 0.25, podW, podH, 1 + Math.sin(tick * 0.12) * 0.02, 1 - Math.sin(tick * 0.12) * 0.02, false);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(px - 24, py - 56 + pulse * 0.4, 48, 48, 8);
        ctx.fill();
        ctx.stroke();
      }
    } else if (alive.length > 0) {
      const positioned = alive.map(e => {
        const pos = getEnemyPos(e, allEnemies);
        e._vx = pos.x;
        e._vy = pos.y;
        return { e, pos };
      }).sort((a, b) => a.pos.y - b.pos.y);

      positioned.forEach(({ e, pos }) => {
        const cfg = ENEMY_SPRITE_CFG[e.sprite] || ENEMY_SPRITE_CFG.bug_scavenger;
        const eImg = imgs[cfg.key];
        const phase = tick * 0.14 + e.uid * 1.7;
        const eHop = Math.abs(Math.sin(phase)) * 6;
        const eSx = 1 + Math.cos(phase * 2) * 0.03 + (e.hurtFrames > 0 ? 0.1 : 0);
        const eSy = 1 - Math.cos(phase * 2) * 0.035 - (e.hurtFrames > 0 ? 0.09 : 0);
        const lungeX = e.lungeFrames > 0 ? -Math.sin((e.lungeFrames / 14) * Math.PI) * 56 : 0;
        if (e.lungeFrames > 0) e.lungeFrames--;

        const eH = cfg.h;
        const eW = eImg && eImg.naturalHeight ? Math.round(eH * (eImg.naturalWidth / eImg.naturalHeight)) : eH;
        const eCx = pos.x + lungeX;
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

        // Pulsing Crimson Aura when CHARGING SUPER ATTACK!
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

        // Energy Aegis Shield translucent dome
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
        if (e.charging) tags.push({ txt: '⚠ CHARGING!', col: '#ef4444' });
        else if (e.stunned) tags.push({ txt: 'STUNNED', col: '#ffe81f' });
        else if (e.cloaked) tags.push({ txt: 'CLOAKED', col: '#c084fc' });
        else if (e.enraged) tags.push({ txt: 'ENRAGED!', col: '#fb923c' });
        else if (e.armor > 0 && !e.armorBroken) tags.push({ txt: 'ARMOR', col: '#cbd5e1' });
        if (e.burn > 0) tags.push({ txt: 'BURN ' + e.burn, col: '#34d399' });
        tags.forEach((tg, ti) => {
          ctx.font = '900 10px "Arial Black", sans-serif';
          const ty = eBottom - eH - 6 - ti * 13;
          ctx.strokeText(tg.txt, eCx, ty);
          ctx.fillStyle = tg.col;
          ctx.fillText(tg.txt, eCx, ty);
        });
      });
    }

    // 4. Horizontal Carbot Combat VFX
    const mx = HERO_X + 46;
    const my = HERO_Y - 52;
    for (let i = effects.length - 1; i >= 0; i--) {
      const fx = effects[i];
      const t = fx.frames / fx.maxFrames;

      if (fx.type === 'dogLaser') {
        const a = fx.frames / fx.maxFrames;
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
        fx.frames--;
        if (fx.frames <= 0) effects.splice(i, 1);
        continue;
      }
      if (fx.type === 'sentryBullets') {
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
          // Crimson Automaton laser bolt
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
          // Neon Terminid acid glob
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
      } else if (fx.type === 'arc' && fx.pts.length >= 2) {
        ctx.strokeStyle = '#07090e';
        ctx.lineWidth = 8 * t + 2;
        ctx.beginPath();
        ctx.moveTo(fx.pts[0].x, fx.pts[0].y);
        for (let k = 1; k < fx.pts.length; k++) {
          const prev = fx.pts[k - 1], cur = fx.pts[k];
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
      ctx.fillStyle = '#ffe81f';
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
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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

    ctx.restore();
  }

  return {
    init, render, triggerMarch,
    triggerPlayerFire, triggerDieSkillVfx, triggerBurnTick,
    triggerStratagemVfx, triggerEnemyAttack, triggerSentryFire, triggerSentryHit, triggerGuardDogFire, triggerSeafFire, triggerSeafHit
  };
})();
