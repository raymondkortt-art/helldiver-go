// Helldiver Go! v0.9.5 — Capybara Go! Auto-Battle, EXP Level-Up & Skins/Equipment UI Controller

window.HD_UI = (() => {
  let currentTab = 'hub';
  let armoryTab = 'skins';
  let selectedArmoryItem = null;
  let selectedSkillId = 'core_se';
  let activeSkillWing = 'all';
  let rafId = null;
  let combatTimer = null;

  function $(id) { return document.getElementById(id); }
  function ico(name, color, size) { return window.HD_ICONS.get(name, color, size); }

  const SAVE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';

  function mountStaticIcons() {
    $('hdr-skull').innerHTML = ico('skull', '#ffe81f', 17);
    $('ico-req').innerHTML = ico('req', '#ffe81f', 13);
    if ($('ico-smp')) $('ico-smp').innerHTML = ico('sample', '#34d399', 13);
    if ($('ico-missions')) $('ico-missions').innerHTML = ico('star', '#ffe81f', 14);
    if ($('btn-saves')) $('btn-saves').innerHTML = SAVE_SVG;
    $('btn-abort').innerHTML = ico('home', '#ffffff', 14);
    $('btn-deploy').innerHTML = ico('orbital', '#0a0c10', 19) + ' <span>DROP IN</span>';

    $('nav-hub').innerHTML = `<span class="nav-ico">${ico('planet', 'currentColor', 18)}</span><span class="nav-lbl">WAR MAP</span>`;
    $('nav-armory').innerHTML = `<span class="nav-ico">${ico('rifle', 'currentColor', 18)}</span><span class="nav-lbl">ARMORY</span>`;
    $('nav-skills').innerHTML = `<span class="nav-ico">${ico('tree', 'currentColor', 18)}</span><span class="nav-lbl">TALENTS</span>`;
    $('draft-title').innerHTML = ico('orbital', '#ffe81f', 18) + ' LEVEL UP!';
  }

  function init() {
    mountStaticIcons();
    window.HD_SPRITES.init($('battle-canvas'));
    window.HD_AUDIO.setMuted(window.HD_ENGINE.getSave().muted);
    updateMuteBtn();

    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        switchScreen(btn.dataset.nav);
      });
    });

    document.querySelectorAll('.wing-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        activeSkillWing = btn.dataset.wing || 'all';
        document.querySelectorAll('.wing-tab').forEach(b => b.classList.toggle('active', b === btn));
        renderSkills();
      });
    });

    document.querySelectorAll('.sub-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        armoryTab = btn.dataset.armory;
        selectedArmoryItem = null;
        document.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b === btn));
        renderArmory();
      });
    });

    if ($('btn-saves')) {
      $('btn-saves').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        openSavesModal();
      });
    }
    if ($('btn-saves-close')) {
      $('btn-saves-close').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-saves').classList.remove('open');
      });
    }
    if ($('btn-save-copy')) {
      $('btn-save-copy').addEventListener('click', () => {
        const code = window.HD_ENGINE.exportSaveCode();
        const inp = $('save-code-input');
        inp.value = code;
        inp.select();
        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code);
            copied = true;
          }
        } catch (e) {}
        $('save-status-msg').textContent = copied ? 'Backup code copied! Keep it safe.' : 'Backup code ready in box above — copy it!';
        $('save-status-msg').className = 'save-status-msg ok';
        window.HD_AUDIO.playReady();
      });
    }
    if ($('btn-save-import')) {
      $('btn-save-import').addEventListener('click', () => {
        const ok = window.HD_ENGINE.importSaveCode($('save-code-input').value);
        if (ok) {
          window.HD_AUDIO.playReady();
          $('save-status-msg').textContent = 'Save restored into Slot ' + window.HD_ENGINE.getActiveSlot() + '!';
          $('save-status-msg').className = 'save-status-msg ok';
          renderSavesModal();
          switchScreen('hub');
        } else {
          window.HD_AUDIO.playDefeat();
          $('save-status-msg').textContent = 'Invalid backup JSON code.';
          $('save-status-msg').className = 'save-status-msg err';
        }
      });
    }

    $('btn-mute').addEventListener('click', () => {
      const s = window.HD_ENGINE.getSave();
      s.muted = !s.muted;
      window.HD_AUDIO.setMuted(s.muted);
      window.HD_ENGINE.persist();
      updateMuteBtn();
    });

    $('btn-abort').addEventListener('click', () => {
      stopCombatLoop();
      const run = window.HD_ENGINE.getRun();
      if (run && !run.ended) window.HD_ENGINE.finishRun(false);
      closeModals();
      switchScreen('hub');
    });

    if ($('btn-resume-run')) {
      $('btn-resume-run').addEventListener('click', () => {
        const r = window.HD_ENGINE.resumeSavedRun();
        if (!r) return;
        window.HD_AUDIO.playReady();
        switchScreen('battle');
        if (r.pendingLevelUps > 0) checkLevelUpModal();
        else if (r.phase === 'combat') scheduleAutoCombatStep();
      });
    }
    if ($('btn-check-update')) {
      $('btn-check-update').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        const el = $('offline-status-pill');
        if (!navigator.onLine) {
          if (el) el.textContent = (window.HD_APP_VERSION || 'v0.9.23') + ' · OFFLINE (CONNECT TO UPDATE)';
          return;
        }
        if (el) el.textContent = 'CHECKING FOR UPDATE...';
        const reg = window.__HD_SW_REG;
        if (reg && reg.update) {
          reg.update().then(() => {
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            } else {
              if (el) el.textContent = (window.HD_APP_VERSION || 'v0.9.23') + ' · LATEST VERSION ✓';
            }
          }).catch(() => window.location.reload());
        } else {
          window.location.reload();
        }
      });
    }
    const syncOfflinePill = () => {
      const el = $('offline-status-pill');
      if (!el) return;
      if (!navigator.onLine) {
        el.textContent = 'OFFLINE MODE ACTIVE ✓ (100% LOCAL PLAY)';
        el.className = 'offline-status-pill offline';
      } else if (window.__HD_SW_READY) {
        el.textContent = 'OFFLINE CACHE READY ✓ (AIRPLANE MODE SAFE)';
        el.className = 'offline-status-pill ready';
      } else {
        el.textContent = '100% LOCAL STORAGE · ZERO SERVER NEEDED';
        el.className = 'offline-status-pill';
      }
    };
    window.addEventListener('online', syncOfflinePill);
    window.addEventListener('offline', syncOfflinePill);
    syncOfflinePill();

    $('btn-deploy').addEventListener('click', () => {
      const mode = window.HD_ENGINE.getGameMode();
      if (mode === 'campaign') {
        const s = window.HD_ENGINE.getSave();
        const st = window.HD_DATA.STAGES.find(p => p.id === s.selectedStage) || window.HD_DATA.STAGES[0];
        if (!window.HD_ENGINE.isStageUnlocked(st)) return;
      }
      window.HD_AUDIO.playReady();
      startStage();
    });

    document.querySelectorAll('.mode-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        window.HD_ENGINE.setGameMode(btn.dataset.gmode);
        renderHub();
      });
    });

    if ($('btn-missions')) {
      $('btn-missions').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        renderMissionsModal();
        $('modal-missions').classList.add('open');
      });
    }
    if ($('btn-missions-close')) {
      $('btn-missions-close').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-missions').classList.remove('open');
      });
    }
    if ($('btn-result-share')) {
      $('btn-result-share').addEventListener('click', () => {
        const txt = window.HD_ENGINE.buildShareSummary();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt);
        } catch (e) {}
        window.HD_AUDIO.playReady();
        $('btn-result-share').textContent = 'COPIED! PASTE IN CHAT / DISCORD';
        setTimeout(() => {
          if ($('btn-result-share')) $('btn-result-share').textContent = 'COPY SHAREABLE RUN CARD';
        }, 2200);
      });
    }

    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        window.HD_ENGINE.setDifficulty(btn.dataset.diff);
        renderHub();
      });
    });

    $('btn-planet-prev').addEventListener('click', () => cycleStage(-1));
    $('btn-planet-next').addEventListener('click', () => cycleStage(1));

    $('mode-auto').addEventListener('click', () => {
      window.HD_AUDIO.playClick();
      window.HD_ENGINE.setStratMode('auto');
      renderBattle();
    });
    $('mode-tap').addEventListener('click', () => {
      window.HD_AUDIO.playClick();
      window.HD_ENGINE.setStratMode('tap');
      renderBattle();
    });
    const battleCanvas = $('battle-canvas');
    if (battleCanvas) {
      battleCanvas.addEventListener('click', ev => {
        const run = window.HD_ENGINE.getRun();
        if (!run || run.ended || run.phase !== 'combat') return;
        const hit = window.HD_SPRITES.hitTestEnemy(ev.clientX, ev.clientY, run);
        if (!hit) return;
        const locked = window.HD_ENGINE.setLockedTarget(hit.uid);
        if (locked) {
          if (window.HD_AUDIO.playTargetLock) window.HD_AUDIO.playTargetLock();
          window.HD_SPRITES.triggerTargetLockPing(locked);
        } else {
          window.HD_AUDIO.playClick();
        }
        renderBattle();
      });
    }
    if ($('btn-target-lock')) {
      $('btn-target-lock').addEventListener('click', () => {
        const run = window.HD_ENGINE.getRun();
        if (!run || run.ended || run.phase !== 'combat') return;
        const locked = window.HD_ENGINE.cycleLockedTarget();
        if (locked) {
          if (window.HD_AUDIO.playTargetLock) window.HD_AUDIO.playTargetLock();
          window.HD_SPRITES.triggerTargetLockPing(locked);
        } else {
          window.HD_AUDIO.playClick();
        }
        renderBattle();
      });
    }

    $('btn-speed').addEventListener('click', () => {
      window.HD_AUDIO.playClick();
      window.HD_ENGINE.toggleSpeed();
      renderBattle();
    });

    $('btn-next-day').addEventListener('click', handleNextDay);
    if ($('btn-dive-brace')) {
      $('btn-dive-brace').addEventListener('click', () => {
        const res = window.HD_ENGINE.triggerDiveBrace();
        if (!res) return;
        window.HD_AUDIO.playHeal();
        window.HD_SPRITES.triggerStratagemVfx('shield', res.text, []);
        renderBattle();
      });
    }

    $('btn-result-hub').addEventListener('click', () => {
      window.HD_AUDIO.playClick();
      closeModals();
      switchScreen('hub');
    });
    $('btn-result-again').addEventListener('click', () => {
      window.HD_AUDIO.playReady();
      closeModals();
      const run = window.HD_ENGINE.getRun();
      if (run && run.victory) {
        const idx = window.HD_DATA.STAGES.findIndex(x => x.id === run.stage.id);
        if (idx >= 0 && idx + 1 < window.HD_DATA.STAGES.length) {
          window.HD_ENGINE.selectStage(window.HD_DATA.STAGES[idx + 1].id);
        }
      }
      startStage();
    });

    switchScreen('hub');
    startLoop();
  }

  function startLoop() {
    function frame() {
      const run = window.HD_ENGINE.getRun();
      if (currentTab === 'battle' && run) window.HD_SPRITES.render(run);
      rafId = requestAnimationFrame(frame);
    }
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  function stopCombatLoop() {
    if (combatTimer) {
      clearTimeout(combatTimer);
      combatTimer = null;
    }
  }

  function updateMuteBtn() {
    $('btn-mute').innerHTML = window.HD_AUDIO.isMuted()
      ? ico('soundOff', '#94a3b8', 15)
      : ico('soundOn', '#f1f5f9', 15);
  }

  function updateHeader() {
    const s = window.HD_ENGINE.getSave();
    $('hdr-req').textContent = s.req;
    $('hdr-smp').textContent = s.samples || 0;
    if ($('hdr-smp-rare')) $('hdr-smp-rare').textContent = s.samplesRare || 0;
    if ($('hdr-smp-super')) $('hdr-smp-super').textContent = s.samplesSuper || 0;
    if ($('hdr-slot-pill')) $('hdr-slot-pill').textContent = `SLOT ${window.HD_ENGINE.getActiveSlot()} · ${window.HD_APP_VERSION || 'v0.9.23'}`;
    if ($('btn-missions')) $('btn-missions').style.display = currentTab === 'battle' ? 'none' : 'inline-flex';
    if ($('missions-dot')) $('missions-dot').style.display = window.HD_ENGINE.hasClaimableMissions() ? 'block' : 'none';
    if ($('btn-saves')) $('btn-saves').style.display = currentTab === 'battle' ? 'none' : 'inline-flex';
    $('btn-abort').style.display = currentTab === 'battle' ? 'inline-flex' : 'none';
  }

  function switchScreen(name) {
    if (name !== 'battle') stopCombatLoop();
    currentTab = name;
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    $('screen-' + name).classList.add('active');
    $('bottom-nav').classList.toggle('hidden', name === 'battle');
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.nav === name));

    updateHeader();
    if (name === 'hub') renderHub();
    else if (name === 'armory') renderArmory();
    else if (name === 'skills') renderSkills();
    else if (name === 'battle') renderBattle();
  }

  function closeModals() {
    $('modal-draft').classList.remove('open');
    $('modal-result').classList.remove('open');
    if ($('modal-saves')) $('modal-saves').classList.remove('open');
    if ($('modal-missions')) $('modal-missions').classList.remove('open');
  }

  function renderMissionsModal() {
    const list = $('missions-list');
    if (!list) return;
    const ms = window.HD_ENGINE.getMissionsStatus();
    list.innerHTML = '';
    ms.forEach(m => {
      const row = document.createElement('div');
      row.className = 'mission-row' + (m.claimable ? ' ready' : (m.claimed ? ' claimed' : ''));
      row.innerHTML = `
        <div class="mission-row-info">
          <div class="mission-row-title">${m.title}</div>
          <div class="mission-row-desc">${m.desc}</div>
          <div class="mission-row-rew">+${m.reqReward} REQ · +${m.smpReward} SMP</div>
        </div>
        <button class="hw-btn sm ${m.claimable ? '' : 'secondary'} btn-m-claim" ${m.claimable ? '' : 'disabled'}>
          ${m.claimed ? 'DONE' : (m.claimable ? 'CLAIM' : 'LOCKED')}
        </button>
      `;
      const btn = row.querySelector('.btn-m-claim');
      if (btn && m.claimable) {
        btn.addEventListener('click', () => {
          if (window.HD_ENGINE.claimMission(m.id)) {
            window.HD_AUDIO.playVictory();
            updateHeader();
            renderMissionsModal();
            if (currentTab === 'hub') renderHub();
          }
        });
      }
      list.appendChild(row);
    });
  }

  function openSavesModal() {
    $('save-status-msg').textContent = '';
    $('save-code-input').value = '';
    renderSavesModal();
    $('modal-saves').classList.add('open');
  }

  function renderSavesModal() {
    const list = $('save-slots-list');
    if (!list) return;
    const slots = window.HD_ENGINE.listSaveSlots();
    list.innerHTML = '';
    slots.forEach(sl => {
      const card = document.createElement('div');
      card.className = 'save-slot-card' + (sl.active ? ' active' : '');
      const meta = sl.empty && !sl.active
        ? 'EMPTY SLOT · NEW CAMPAIGN'
        : `${sl.skin} · ${sl.cleared}/4 STAGES · ${sl.req} REQ`;
      card.innerHTML = `
        <div class="save-slot-info">
          <div class="save-slot-title">SLOT ${sl.slot} ${sl.active ? '<span class="slot-active-pill">ACTIVE</span>' : ''}</div>
          <div class="save-slot-meta">${meta}</div>
        </div>
        <div class="save-slot-btns">
          ${sl.active ? '' : `<button class="hw-btn sm secondary btn-slot-load">LOAD</button>`}
          <button class="hw-btn sm danger-sm btn-slot-reset" title="Reset Slot">RESET</button>
        </div>
      `;
      const loadBtn = card.querySelector('.btn-slot-load');
      if (loadBtn) {
        loadBtn.addEventListener('click', () => {
          window.HD_AUDIO.playReady();
          window.HD_ENGINE.switchSaveSlot(sl.slot);
          window.HD_AUDIO.setMuted(window.HD_ENGINE.getSave().muted);
          updateMuteBtn();
          renderSavesModal();
          switchScreen('hub');
        });
      }
      const resetBtn = card.querySelector('.btn-slot-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          window.HD_AUDIO.playClick();
          window.HD_ENGINE.resetSaveSlot(sl.slot);
          $('save-status-msg').textContent = `Slot ${sl.slot} reset to fresh campaign.`;
          $('save-status-msg').className = 'save-status-msg ok';
          renderSavesModal();
          switchScreen('hub');
        });
      }
      list.appendChild(card);
    });
  }

  // ==================== HUB (1 STAGE = 1 LEVEL) ====================
  function cycleStage(dir) {
    const s = window.HD_ENGINE.getSave();
    const list = window.HD_DATA.STAGES;
    const idx = Math.max(0, list.findIndex(p => p.id === s.selectedStage));
    const nextIdx = (idx + dir + list.length) % list.length;
    window.HD_AUDIO.playClick();
    window.HD_ENGINE.selectStage(list[nextIdx].id);
    renderHub();
  }

  function renderHub() {
    const s = window.HD_ENGINE.getSave();
    const assets = window.HD_ASSETS || {};
    const st = window.HD_DATA.STAGES.find(x => x.id === s.selectedStage) || window.HD_DATA.STAGES[0];
    const unlocked = window.HD_ENGINE.isStageUnlocked(st);
    const cleared = window.HD_ENGINE.isStageCleared(st);
    const loadout = window.HD_ENGINE.getLoadoutStats();

    if (assets[st.bgKey]) $('hub-bg').style.backgroundImage = `url(${assets[st.bgKey]})`;
    if (assets[loadout.skin.spriteKey]) $('hub-hero-img').src = assets[loadout.skin.spriteKey];
    if (assets.logo_title && $('hub-logo-img')) $('hub-logo-img').src = assets.logo_title;

    const gMode = window.HD_ENGINE.getGameMode();
    document.querySelectorAll('.mode-pill').forEach(b => b.classList.toggle('active', b.dataset.gmode === gMode));
    const isCamp = gMode === 'campaign';
    $('btn-planet-prev').style.visibility = isCamp ? 'visible' : 'hidden';
    $('btn-planet-next').style.visibility = isCamp ? 'visible' : 'hidden';
    if ($('diff-bar')) $('diff-bar').style.display = isCamp ? 'grid' : 'none';

    if (gMode === 'endless') {
      $('chapter-card').className = 'mission-plate';
      $('chapter-faction').textContent = 'INFINITE SURVIVAL';
      $('chapter-faction').style.color = '#22d3ee';
      $('chapter-stars').textContent = `BEST: W${s.bestEndlessWave || 0}`;
      $('chapter-name').textContent = 'ENDLESS HELLDIVE';
      $('chapter-lib').textContent = 'BOSS EVERY 3 WAVES • INFINITE SCALING & LOOT';
      $('chapter-reward').innerHTML = `
        <span class="reward-chip req">${ico('req', '#ffe81f', 11)} ∞ REQ</span>
        <span class="reward-chip smp">🟢 W1+</span>
        <span class="reward-chip smp-rare">🟠 W6+</span>
        <span class="reward-chip smp-super">🟣 W12+</span>
      `;
    } else if (gMode === 'daily') {
      const daily = window.HD_ENGINE.getDailyInfo();
      if (assets[daily.stage.bgKey]) $('hub-bg').style.backgroundImage = `url(${assets[daily.stage.bgKey]})`;
      $('chapter-card').className = 'mission-plate';
      $('chapter-faction').textContent = `DAILY SEED · ${daily.dateKey}`;
      $('chapter-faction').style.color = '#ffe81f';
      $('chapter-stars').textContent = daily.cleared ? 'CLEARED ★' : 'MUTATOR';
      $('chapter-name').textContent = daily.mutator.name;
      $('chapter-lib').textContent = `${daily.stage.name.toUpperCase()} • ${daily.mutator.desc}`;
      const dDrops = window.HD_ENGINE.getStageSampleDrops(daily.stage, window.HD_DATA.DIFFICULTIES[0]);
      $('chapter-reward').innerHTML = `
        <span class="reward-chip req">${ico('req', '#ffe81f', 11)} +${daily.stage.reqReward + (daily.cleared ? 0 : daily.bonusReq)}</span>
        <span class="reward-chip smp">🟢 +${dDrops.common + (daily.cleared ? 0 : daily.bonusSmp)}</span>
        <span class="reward-chip smp-rare">🟠 +${dDrops.rare + (daily.cleared ? 0 : 4)}</span>
        <span class="reward-chip smp-super">🟣 +${dDrops.super + (daily.cleared ? 0 : 2)}</span>
      `;
    } else {
      $('chapter-card').className = 'mission-plate' + (!unlocked ? ' locked' : '');
      $('chapter-faction').textContent = unlocked ? `STAGE ${st.level}/8 · ${st.faction}` : `STAGE ${st.level}/8 · LOCKED`;
      $('chapter-faction').style.color = unlocked ? st.factionColor : '#94a3b8';
      $('chapter-stars').textContent = cleared ? 'CLEARED ★' : `LV.${st.level}`;
      $('chapter-name').textContent = st.name.toUpperCase();
      const bossWave = st.waves[st.waves.length - 1];
      $('chapter-lib').textContent = unlocked
        ? `${st.days} DAYS  |  BOSS: ${bossWave.name.toUpperCase()}`
        : `CLEAR STAGE ${st.level - 1} TO UNLOCK`;
      const diff = window.HD_ENGINE.getDifficulty();
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === diff.id));
      const drops = window.HD_ENGINE.getStageSampleDrops(st, diff);
      $('chapter-reward').innerHTML = `
        <span class="reward-chip req">${ico('req', '#ffe81f', 11)} +${Math.round(st.reqReward * diff.lootMult)}</span>
        <span class="reward-chip smp">🟢 +${drops.common}</span>
        ${drops.rare > 0 ? `<span class="reward-chip smp-rare">🟠 +${drops.rare}</span>` : `<span class="reward-chip smp-lock" title="Switch to HARD or Stage 3+ for Rare Samples">🟠 STG 3+/HARD</span>`}
        ${drops.super > 0 ? `<span class="reward-chip smp-super">🟣 +${drops.super}</span>` : `<span class="reward-chip smp-lock" title="Switch to Stage 6+ or Stage 3+ HELLDIVE for Super Samples">🟣 STG 6+/HD</span>`}
      `;
    }

    $('hub-skin-badge').textContent = `${loadout.skin.name.toUpperCase()}  |  ${loadout.skin.skillName}`;
    $('hub-skin-badge').style.borderColor = loadout.skin.color;
    $('hub-skin-badge').style.color = loadout.skin.color;

    const stratSlots = s.equippedStratagems.map(id => {
      const sg = window.HD_DATA.STRATAGEMS.find(x => x.id === id);
      return sg ? `<span class="dock-slot" title="${sg.name}">${ico(sg.icon, sg.color, 17)}</span>` : '';
    }).join('');
    $('hub-loadout-chips').innerHTML = `<span class="dock-slot primary">${ico(loadout.weapon.icon, loadout.weapon.color, 15)} ${loadout.weapon.short}</span>${stratSlots}`;

    if ($('hub-cp-pill')) $('hub-cp-pill').innerHTML = `CP <strong>${window.HD_ENGINE.getCombatPower(loadout)}</strong>`;
    $('hub-ship-stats').innerHTML = `
      <div class="stat-pill"><span class="sp-k">ATK</span><strong class="sp-v">${loadout.atk}</strong></div>
      <div class="stat-pill"><span class="sp-k">HP</span><strong class="sp-v">${loadout.maxHp}</strong></div>
      <div class="stat-pill"><span class="sp-k">DEF</span><strong class="sp-v">${loadout.def}</strong></div>
      <div class="stat-pill"><span class="sp-k">SPD</span><strong class="sp-v sp-spd">${loadout.spd}</strong></div>
    `;
    $('btn-deploy').disabled = (gMode === 'campaign' && !unlocked);
    const resBtn = $('btn-resume-run');
    if (resBtn) {
      const meta = window.HD_ENGINE.getSavedRunMeta();
      if (meta) {
        resBtn.style.display = 'inline-flex';
        resBtn.textContent = meta.mode === 'endless'
          ? `RESUME ∞ ENDLESS · WAVE ${meta.endlessWave} (HP ${meta.hp}/${meta.maxHp}) ▶`
          : `RESUME ${meta.mode === 'daily' ? 'DAILY OP' : 'STAGE ' + meta.stageLevel} · DAY ${meta.day}/${meta.maxDays} ▶`;
      } else {
        resBtn.style.display = 'none';
      }
    }
  }

  // ==================== ARMORY (SKINS & EQUIPMENT) ====================
  function renderArmory() {
    updateHeader();
    const s = window.HD_ENGINE.getSave();
    const assets = window.HD_ASSETS || {};
    const loadout = window.HD_ENGINE.getLoadoutStats();

    if (assets[loadout.skin.spriteKey]) $('armory-hero-img').src = assets[loadout.skin.spriteKey];
    if (assets.bg_armory) $('armory-stage').style.backgroundImage = `url(${assets.bg_armory})`;
    if ($('armory-cp-pill')) $('armory-cp-pill').innerHTML = `CP <strong>${window.HD_ENGINE.getCombatPower(loadout)}</strong>`;
    $('armory-skin-tag').textContent = loadout.skin.name.toUpperCase();
    $('armory-skin-tag').style.borderColor = loadout.skin.color;
    $('armory-skin-tag').style.color = loadout.skin.color;

    $('gear-slot-equip').innerHTML = `
      <div class="gear-eq-row weapon">${ico(loadout.weapon.icon, loadout.weapon.color, 14)}<span>${loadout.weapon.short}</span></div>
      <div class="gear-eq-row armor">${ico(loadout.armor.icon, loadout.armor.color, 14)}<span>${loadout.armor.short}</span></div>
      <div class="gear-eq-row cape">${ico(loadout.cape.icon, loadout.cape.color, 14)}<span>${loadout.cape.short}</span></div>
    `;

    $('gear-slot-strats').innerHTML = s.equippedStratagems.map(id => {
      const st = window.HD_DATA.STRATAGEMS.find(x => x.id === id);
      return `<div class="gear-strat-cell">${st ? ico(st.icon, st.color, 20) : ''}</div>`;
    }).join('');

    const tabCfg = {
      skins:      { items: window.HD_DATA.SKINS,      owned: s.unlockedSkins,      eq: id => s.equippedSkin === id },
      weapons:    { items: window.HD_DATA.WEAPONS,    owned: s.unlockedWeapons,    eq: id => s.equippedWeapon === id },
      armors:     { items: window.HD_DATA.ARMORS,     owned: s.unlockedArmors,     eq: id => s.equippedArmor === id },
      capes:      { items: window.HD_DATA.CAPES,      owned: s.unlockedCapes,      eq: id => s.equippedCape === id },
      stratagems: { items: window.HD_DATA.STRATAGEMS, owned: s.unlockedStratagems, eq: id => s.equippedStratagems.includes(id) }
    }[armoryTab];

    const items = tabCfg.items;
    if (!selectedArmoryItem || !items.some(x => x.id === selectedArmoryItem)) {
      selectedArmoryItem = items[0].id;
    }

    const grid = $('armory-grid');
    grid.innerHTML = '';
    items.forEach(item => {
      const owned = tabCfg.owned.includes(item.id);
      const eq = tabCfg.eq(item.id);
      const tile = document.createElement('div');
      tile.className = 'inv-tile' + (eq ? ' equipped' : '') + (!owned ? ' locked' : '') + (selectedArmoryItem === item.id ? ' selected' : '');
      const visual = (item.spriteKey && assets[item.spriteKey])
        ? `<img class="inv-tile-sprite" src="${assets[item.spriteKey]}" alt="${item.name}" />`
        : ico(item.icon, item.color, 28);
      const gLv = ['weapons', 'armors', 'capes'].includes(armoryTab) ? window.HD_ENGINE.getGearLevel(item.id) : 0;
      tile.innerHTML = `
        ${eq ? '<span class="inv-tile-badge">EQ</span>' : (!owned ? `<span class="inv-tile-badge cost">${item.costReq}</span>` : '')}
        ${gLv > 0 ? `<span class="inv-lv-tag">+${gLv}</span>` : ''}
        ${visual}
        <div class="inv-tile-name">${item.short}</div>
      `;
      tile.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        selectedArmoryItem = item.id;
        renderArmory();
      });
      grid.appendChild(tile);
    });

    const sel = items.find(x => x.id === selectedArmoryItem) || items[0];
    const owned = tabCfg.owned.includes(sel.id);
    const eq = tabCfg.eq(sel.id);

    let metaLine = '';
    if (armoryTab === 'skins') {
      metaLine = `PASSIVE: ${sel.passiveDesc} | SKILL: ${sel.skillDesc}`;
    } else if (armoryTab === 'weapons') {
      metaLine = `ATK +${sel.atk}  CRIT +${Math.round(sel.crit * 100)}% | ${sel.bonusText}`;
    } else if (armoryTab === 'armors') {
      metaLine = `HP +${sel.hp}  DEF +${sel.def} | ${sel.bonusText}`;
    } else if (armoryTab === 'capes') {
      metaLine = sel.bonusText;
    } else {
      metaLine = `PWR ${sel.power} · CHG ${sel.maxCharge}` + (sel.desc ? ` | ${sel.desc}` : '');
    }

    const btnLabel = armoryTab === 'stratagems'
      ? (eq ? 'IN DECK' : (owned ? 'EQUIP' : `BUY ${sel.costReq}`))
      : (eq ? 'EQUIPPED' : (owned ? 'EQUIP' : `BUY ${sel.costReq}`));
    const disabled = (armoryTab !== 'stratagems' && eq) || (!owned && s.req < sel.costReq);

    let deltaHtml = '';
    if (armoryTab !== 'stratagems' && !eq) {
      const prev = window.HD_ENGINE.previewLoadoutWith(armoryTab, sel.id);
      const dCp = window.HD_ENGINE.getCombatPower(prev) - window.HD_ENGINE.getCombatPower(loadout);
      const dAtk = prev.atk - loadout.atk;
      const dHp = prev.maxHp - loadout.maxHp;
      const dDef = prev.def - loadout.def;
      const dSpd = prev.spd - loadout.spd;
      const fmtD = (lbl, val) => val === 0 ? '' : `<span class="delta-chip ${val > 0 ? 'pos' : 'neg'}">${val > 0 ? '+' : ''}${val} ${lbl}</span>`;
      const chips = [fmtD('CP', dCp), fmtD('ATK', dAtk), fmtD('HP', dHp), fmtD('DEF', dDef), fmtD('SPD', dSpd)].filter(Boolean).join('');
      if (chips) deltaHtml = `<div class="insp-deltas">${chips}</div>`;
    }

    const canEnh = owned && ['weapons', 'armors', 'capes'].includes(armoryTab);
    const gLv = canEnh ? window.HD_ENGINE.getGearLevel(sel.id) : 0;
    const gCost = canEnh ? window.HD_ENGINE.getGearUpgradeCost(sel.id) : null;
    const canAffordEnh = canEnh && !gCost.maxed && s.req >= gCost.req && (s.samples || 0) >= gCost.smp && (s.samplesRare || 0) >= (gCost.rare || 0) && (s.samplesSuper || 0) >= (gCost.super || 0);
    const enhParts = gCost ? [gCost.req + 'R', gCost.smp > 0 ? gCost.smp + '🟢' : '', gCost.rare > 0 ? gCost.rare + '🟠' : '', gCost.super > 0 ? gCost.super + '🟣' : ''].filter(Boolean).join(' ') : '';
    const enhBtnHtml = canEnh
      ? `<button id="btn-armory-enh" class="hw-btn sm enh-btn" ${canAffordEnh ? '' : 'disabled'} title="${gCost.tierHint || ''}">${gCost.maxed ? 'MAX +10' : `UP +${gLv + 1} (${enhParts})`}</button>`
      : '';

    $('armory-inspector').innerHTML = `
      <div class="insp-text">
        <div class="insp-name">${ico(sel.icon, sel.color, 15)} ${sel.name}${gLv > 0 ? ` <span class="gear-lv-pill">+${gLv}</span>` : ''}</div>
        ${deltaHtml}
        <div class="insp-desc">${metaLine}</div>
      </div>
      <div class="insp-actions">
        <button id="btn-armory-act" class="hw-btn sm ${eq ? 'success' : (owned ? 'secondary' : '')}" ${disabled ? 'disabled' : ''}>${btnLabel}</button>
        ${enhBtnHtml}
      </div>
    `;
    $('btn-armory-act').addEventListener('click', () => {
      const ok = armoryTab === 'stratagems'
        ? window.HD_ENGINE.buyOrToggleStratagem(sel.id)
        : window.HD_ENGINE.buyOrEquip(armoryTab, sel.id);
      if (ok) { window.HD_AUDIO.playReady(); renderArmory(); }
    });
    const enhBtn = $('btn-armory-enh');
    if (enhBtn) {
      enhBtn.addEventListener('click', () => {
        if (window.HD_ENGINE.upgradeGear(sel.id)) {
          window.HD_AUDIO.playVictory();
          renderArmory();
        }
      });
    }
  }

  // ==================== SKILL TREE (v0.9.17 100x ORBITAL MATRIX) ====================
  function renderSkills() {
    updateHeader();
    const st = window.HD_ENGINE.getLoadoutStats();
    const totalRanks = window.HD_ENGINE.getTotalSkillRanks();
    const maxRanks = window.HD_ENGINE.getTotalMaxRanks();
    const bPts = window.HD_ENGINE.getBranchRanks('ballistics');
    const oPts = window.HD_ENGINE.getBranchRanks('orbital');
    const lPts = window.HD_ENGINE.getBranchRanks('logistics');

    $('skills-points-tag').textContent = `${totalRanks} / ${maxRanks}`;
    if ($('skills-cp-tag')) $('skills-cp-tag').innerHTML = `CP <strong>${window.HD_ENGINE.getCombatPower(st)}</strong>`;
    if ($('wpts-ballistics')) $('wpts-ballistics').textContent = bPts;
    if ($('wpts-orbital')) $('wpts-orbital').textContent = oPts;
    if ($('wpts-logistics')) $('wpts-logistics').textContent = lPts;

    const respecBtn = $('btn-skill-respec');
    respecBtn.disabled = totalRanks === 0;
    respecBtn.onclick = () => {
      const refunded = window.HD_ENGINE.respecSkills();
      if (refunded > 0) {
        window.HD_AUDIO.playClick();
        renderSkills();
      }
    };

    // Dynamic Summary Bar: ALL shows 4 core stats; Wing Focus shows Branch Mastery Milestones!
    const masteries = window.HD_DATA.BRANCH_MASTERIES || {};
    if (activeSkillWing !== 'all' && masteries[activeSkillWing]) {
      const bm = masteries[activeSkillWing];
      const curPts = window.HD_ENGINE.getBranchRanks(activeSkillWing);
      const msHtml = bm.milestones.map(m => {
        const done = curPts >= m.pts;
        return `<span class="bm-chip${done ? ' unlocked' : ''}">${done ? '★' : m.pts + 'P'} ${m.label}</span>`;
      }).join('');
      $('tree-summary').innerHTML = `
        <div class="bm-strip" style="border-color:${bm.color}">
          <div class="bm-head"><span style="color:${bm.color}">${bm.name} MASTERY</span><strong>${curPts} / 10 PTS</strong></div>
          <div class="bm-chips">${msHtml}</div>
        </div>
      `;
    } else {
      $('tree-summary').innerHTML = `
        <div class="tree-stat-box">ATK<strong>${st.atk}</strong></div>
        <div class="tree-stat-box">HP<strong>${st.maxHp}</strong></div>
        <div class="tree-stat-box">DEF<strong>${st.def}</strong></div>
        <div class="tree-stat-box">SPD<strong>${st.spd}</strong></div>
      `;
    }

    const tree = window.HD_DATA.SKILL_TREE;
    const svg = $('rpg-tree-svg');
    const nodesWrap = $('skill-branches');

    const isInWing = (n) => {
      if (activeSkillWing === 'all') return true;
      if (n.branch === 'core' || n.branch === activeSkillWing) return true;
      if (n.branch === 'hybrid') {
        if (n.id === 'x_cyber') return activeSkillWing === 'ballistics' || activeSkillWing === 'orbital';
        if (n.id === 'x_aegis') return activeSkillWing === 'orbital' || activeSkillWing === 'logistics';
      }
      return false;
    };

    let svgPaths = '';
    tree.forEach(n => {
      const nActive = window.HD_ENGINE.isSkillActive(n);
      const nDim = !isInWing(n);
      (n.parents || []).forEach(pid => {
        const p = tree.find(x => x.id === pid);
        if (!p) return;
        const pActive = window.HD_ENGINE.isSkillActive(p);
        const pRank = window.HD_ENGINE.getSkillRank(p.id);
        const edgeDim = nDim || !isInWing(p);
        let cls = 'rpg-edge-locked';
        if (pActive && nActive) cls = 'rpg-edge-active';
        else if (pRank >= 1) cls = 'rpg-edge-avail';
        if (edgeDim) cls += ' edge-dim';
        const midY = (p.y + n.y) / 2;
        const dPath = `M ${p.x} ${p.y} C ${p.x} ${midY}, ${n.x} ${midY}, ${n.x} ${n.y}`;
        svgPaths += `<path class="${cls}" d="${dPath}" />`;
        if (pActive && nActive && !edgeDim) {
          svgPaths += `<path class="rpg-edge-flow" d="${dPath}" />`;
        }
      });
    });
    svg.innerHTML = svgPaths;

    nodesWrap.innerHTML = '';
    [
      { x: 18.5, y: 29, text: '2選1', wing: 'ballistics' },
      { x: 50,   y: 29, text: '2選1', wing: 'orbital' },
      { x: 81.5, y: 29, text: '2選1', wing: 'logistics' }
    ].forEach(fk => {
      const tag = document.createElement('div');
      tag.className = 'rpg-fork-tag' + (activeSkillWing !== 'all' && activeSkillWing !== fk.wing ? ' node-dim' : '');
      tag.style.left = fk.x + '%';
      tag.style.top = fk.y + '%';
      tag.textContent = fk.text;
      nodesWrap.appendChild(tag);
    });

    tree.forEach(n => {
      const rank = window.HD_ENGINE.getSkillRank(n.id);
      const active = window.HD_ENGINE.isSkillActive(n);
      const isStandby = rank > 0 && !active;
      const reqMet = window.HD_ENGINE.isSkillReqMet(n);
      const check = window.HD_ENGINE.canUpgradeSkill(n.id);
      const dimmed = !isInWing(n);
      const el = document.createElement('div');
      el.className = [
        'rpg-node',
        'kind-' + (n.kind || 'normal'),
        'branch-' + n.branch,
        rank >= n.maxRank ? 'maxed' : (rank > 0 ? 'unlocked' : ''),
        n.choiceGroup ? 'is-fork' : '',
        isStandby ? 'standby' : '',
        !reqMet ? 'locked-req' : '',
        check.ok ? 'affordable' : '',
        dimmed ? 'node-dim' : '',
        selectedSkillId === n.id ? 'selected' : ''
      ].filter(Boolean).join(' ');
      el.style.left = n.x + '%';
      el.style.top = n.y + '%';
      el.title = `${n.name} (${rank}/${n.maxRank})`;

      const iconSize = n.kind === 'apex' ? 24 : (n.kind === 'core' ? 22 : (n.kind === 'keystone' ? 19 : 17));
      const badgeText = (n.kind === 'keystone' || n.kind === 'apex') ? (rank > 0 ? '★' : '0/1') : `${rank}/${n.maxRank}`;
      const stateTag = (n.choiceGroup && rank > 0)
        ? `<span class="rpg-state-tag ${active ? 'on' : 'off'}">${active ? 'ON' : 'OFF'}</span>`
        : '';
      const shortLbl = n.short || n.name.split(' ')[0].toUpperCase();
      el.innerHTML = `
        ${stateTag}
        <div class="rpg-node-inner">${ico(n.icon, reqMet ? n.color : '#64748b', iconSize)}</div>
        <span class="rpg-rank-badge">${badgeText}</span>
        <span class="rpg-node-lbl">${shortLbl}</span>
      `;
      el.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        selectedSkillId = n.id;
        renderSkills();
      });
      nodesWrap.appendChild(el);
    });

    const node = tree.find(n => n.id === selectedSkillId) || tree[0];
    const rank = window.HD_ENGINE.getSkillRank(node.id);
    const active = window.HD_ENGINE.isSkillActive(node);
    const check = window.HD_ENGINE.canUpgradeSkill(node.id);
    const canSwitch = !!(node.choiceGroup && rank > 0 && !active);
    const badgeLabel = node.kind === 'apex'
      ? 'SUPREME APEX'
      : (node.kind === 'keystone'
        ? 'KEYSTONE'
        : (node.kind === 'hybrid'
          ? 'HYBRID BRIDGE'
          : (node.choiceGroup ? (rank > 0 ? (active ? '2選1 · ACTIVE' : '2選1 · STANDBY') : '2選1 FORK') : (node.kind === 'core' ? 'CORE' : node.branch.toUpperCase()))));

    let pipsHtml = '';
    for (let i = 0; i < node.maxRank; i++) {
      pipsHtml += `<span class="rank-pip${i < rank ? ' filled' : ''}"></span>`;
    }

    let deltaHtml = '';
    const prev = window.HD_ENGINE.previewSkillUpgrade(node.id);
    if (prev) {
      const fmtD = (lbl, val) => val > 0 ? `<span class="delta-chip pos">+${val} ${lbl}</span>` : '';
      const chips = [fmtD('CP', prev.dCp), fmtD('ATK', prev.dAtk), fmtD('HP', prev.dHp), fmtD('DEF', prev.dDef), fmtD('SPD', prev.dSpd)].filter(Boolean).join('');
      if (chips) deltaHtml = `<div class="insp-deltas">${chips}</div>`;
    }

    $('skill-inspector').innerHTML = `
      <div class="insp-text">
        <div class="insp-name">
          ${ico(node.icon, node.color, 16)} ${node.name}
          <span class="insp-badge ${node.kind === 'keystone' || node.kind === 'apex' ? 'keystone' : (node.kind === 'hybrid' ? 'hybrid' : '')}">${badgeLabel}</span>
        </div>
        <div class="rank-pips-row">${pipsHtml}<span class="rank-pips-txt">RANK ${rank}/${node.maxRank}</span></div>
        ${deltaHtml}
        <div class="insp-desc">${node.desc}</div>
      </div>
      <div class="insp-actions">
        ${canSwitch ? '<button id="btn-skill-switch" class="hw-btn sm switch-btn">SWITCH ACTIVE</button>' : ''}
        <button id="btn-skill-buy" class="hw-btn sm ${rank >= node.maxRank ? 'success' : ''}" ${check.ok ? '' : 'disabled'}>
          ${check.ok ? 'UPGRADE ' + (check.costLabel || check.cost) : check.reason}
        </button>
      </div>
    `;
    const swBtn = $('btn-skill-switch');
    if (swBtn) {
      swBtn.addEventListener('click', () => {
        if (window.HD_ENGINE.switchSkillBranch(node.id)) {
          window.HD_AUDIO.playReady();
          renderSkills();
        }
      });
    }
    $('btn-skill-buy').addEventListener('click', () => {
      if (window.HD_ENGINE.upgradeSkill(node.id)) {
        window.HD_AUDIO.playVictory();
        renderSkills();
      }
    });
  }

  // ==================== EXPEDITION & CAPYBARA GO! AUTO-BATTLE ====================
  function startStage() {
    stopCombatLoop();
    const s = window.HD_ENGINE.getSave();
    window.HD_ENGINE.startRun(s.selectedStage, window.HD_ENGINE.getGameMode());
    switchScreen('battle');
    const runNow = window.HD_ENGINE.getRun();
    const dropLbl = runNow
      ? (runNow.mode === 'endless' ? 'ENDLESS DEFENSE' : (runNow.mode === 'daily' ? 'DAILY OPERATION' : `STAGE ${runNow.stage.level} · ${runNow.stage.name}`))
      : 'FOR SUPER EARTH!';
    if (window.HD_AUDIO.playHellpodDrop) window.HD_AUDIO.playHellpodDrop();
    if (window.HD_SPRITES.triggerHellpodDrop) window.HD_SPRITES.triggerHellpodDrop(dropLbl);
    else window.HD_SPRITES.triggerMarch(26);
    checkLevelUpModal();
  }

  function renderDraftCards(drafts) {
    const run = window.HD_ENGINE.getRun();
    const list = $('draft-list');
    list.innerHTML = '';
    drafts.forEach(d => {
      const rarCls = d.rarity === 'MYTHIC' ? 'mythic' : (d.rarity === 'SKILL' ? 'skill' : (d.rarity === 'RARE' ? 'rare' : 'common'));
      const curLv = run.runSkills[d.id] || 0;
      const lvPill = curLv > 0 ? `LV.${curLv} → LV.${curLv + 1}` : 'NEW';
      const synMatch = window.HD_ENGINE.getSynergyMatchForSkill(d.id);
      const btn = document.createElement('button');
      btn.className = `draft-card rarity-${rarCls}` + (synMatch ? ' syn-match' : '');
      btn.innerHTML = `
        <div class="draft-card-ribbon ${rarCls}">${d.rarity}</div>
        ${synMatch ? `<div class="draft-syn-tag">⚡ ${synMatch.name.split(' ')[0]}</div>` : ''}
        <div class="draft-icon-box">${ico(d.icon, d.color, 28)}</div>
        <div class="draft-lv-pill">${lvPill}</div>
        <div class="draft-card-name">${d.name}</div>
        <div class="draft-card-desc">${d.desc}</div>
      `;
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-draft').classList.remove('open');
        window.HD_ENGINE.applyLevelUpSkill(d.id);
        renderBattle();
        if (!checkLevelUpModal() && run.phase === 'combat' && !run.ended) {
          scheduleAutoCombatStep();
        }
      });
      list.appendChild(btn);
    });
    const rrBtn = $('btn-draft-reroll');
    if (rrBtn) {
      const left = run.draftRerolls || 0;
      rrBtn.disabled = left <= 0;
      rrBtn.textContent = left > 0 ? `REROLL SKILLS (${left})` : 'REROLL USED';
      rrBtn.onclick = () => {
        const next = window.HD_ENGINE.rerollLevelUpDrafts();
        if (next) {
          window.HD_AUDIO.playReady();
          renderDraftCards(next);
        }
      };
    }
  }

  function checkLevelUpModal() {
    const run = window.HD_ENGINE.getRun();
    if (!run || run.ended || run.pendingLevelUps <= 0) return false;
    stopCombatLoop();
    window.HD_AUDIO.playReady();
    const drafts = window.HD_ENGINE.buildLevelUpDrafts(false);
    $('draft-title').innerHTML = ico('orbital', '#ffe81f', 18) + ` LEVEL ${run.level}! PICK A SKILL`;
    $('draft-sub').textContent = 'Build Synergies & Mythic combos for this expedition:';
    renderDraftCards(drafts);
    $('modal-draft').classList.add('open');
    return true;
  }

  function handleNextDay() {
    const run = window.HD_ENGINE.getRun();
    if (!run || run.ended || run.phase !== 'adventure' || run.activeEvent) return;
    if (checkLevelUpModal()) return;

    window.HD_AUDIO.playClick();
    window.HD_SPRITES.triggerMarch(32);
    const res = window.HD_ENGINE.advanceDay();
    renderBattle();

    if (res && res.kind === 'combat') {
      const isSpecial = !!(res.isBoss || res.isElite);
      if (isSpecial && run.waveDef) {
        if (window.HD_AUDIO.playBossAlarm) window.HD_AUDIO.playBossAlarm();
        if (window.HD_SPRITES.triggerBossEntrance) window.HD_SPRITES.triggerBossEntrance(run.waveDef.name, !!res.isElite && !res.isBoss);
        combatTimer = setTimeout(() => scheduleAutoCombatStep(), 720);
      } else {
        scheduleAutoCombatStep();
      }
    } else {
      if (res && res.kind === 'event') {
        if (window.HD_AUDIO.playSupplyDrop) window.HD_AUDIO.playSupplyDrop();
        if (window.HD_SPRITES.triggerSupplyDrop) window.HD_SPRITES.triggerSupplyDrop('event', res.event ? res.event.title : 'SUPPLY POD');
      } else if (res && res.kind === 'patrol') {
        if (window.HD_SPRITES.triggerEventOutcome) window.HD_SPRITES.triggerEventOutcome('loot', 'PATROL LOOT!');
      }
      if (res && res.leveled) {
        checkLevelUpModal();
      }
    }
  }

  function playCombatEvents(events) {
    events.forEach(ev => {
      if (ev.type === 'playerFire') {
        if (ev.weaponId === 'railgun' || ev.weaponId === 'scorcher') window.HD_AUDIO.playLaser();
        else window.HD_AUDIO.playShoot(ev.isCrit);
        window.HD_SPRITES.triggerPlayerFire(ev.dmg, ev.isCrit, ev.target, ev.weaponId);
      } else if (ev.type === 'skill') {
        if (ev.skillId === 'cluster') window.HD_AUDIO.playExplosion();
        else if (ev.skillId === 'arc') window.HD_AUDIO.playLaser();
        else window.HD_AUDIO.playShoot(false);
        window.HD_SPRITES.triggerDieSkillVfx(ev);
      } else if (ev.type === 'skinSkill') {
        if (ev.vfx === 'heal') window.HD_AUDIO.playHeal();
        else if (ev.vfx === 'bomb500') window.HD_AUDIO.playExplosion();
        else if (ev.vfx === 'rail') window.HD_AUDIO.playLaser();
        else window.HD_AUDIO.playShoot(true);
        window.HD_SPRITES.triggerStratagemVfx(ev.vfx, ev.text, ev.targets);
      } else if (ev.type === 'strat') {
        playStratagemEffect(ev.res);
      } else if (ev.type === 'burn') {
        window.HD_SPRITES.triggerBurnTick(ev.burnEvents);
      } else if (ev.type === 'guardDogFire') {
        window.HD_AUDIO.playLaser();
        window.HD_SPRITES.triggerGuardDogFire(ev.dmg, ev.target);
      } else if (ev.type === 'seafFire') {
        window.HD_AUDIO.playShoot(false);
        window.HD_SPRITES.triggerSeafFire(ev.dmg, ev.count, ev.target);
      } else if (ev.type === 'seafHit') {
        window.HD_AUDIO.playEnemyHit();
        window.HD_SPRITES.triggerSeafHit(ev.dmg, ev.wiped, ev.attackers);
      } else if (ev.type === 'sentryFire') {
        if (ev.sentryType === 'tesla') window.HD_AUDIO.playLaser();
        else if (ev.sentryType === 'autocannon') window.HD_AUDIO.playExplosion();
        else window.HD_AUDIO.playShoot(false);
        window.HD_SPRITES.triggerSentryFire(ev.dmg, ev.target, ev.sentryType, ev.targets);
      } else if (ev.type === 'sentryHit') {
        if (ev.destroyed) window.HD_AUDIO.playExplosion();
        else window.HD_AUDIO.playEnemyHit();
        window.HD_SPRITES.triggerSentryHit(ev.dmg, ev.destroyed, ev.attackers);
      } else if (ev.type === 'tactical') {
        if (ev.vfx === 'rail' || ev.vfx === 'orbital') window.HD_AUDIO.playLaser();
        else if (ev.vfx === 'bomb500') window.HD_AUDIO.playExplosion();
        window.HD_SPRITES.triggerStratagemVfx(ev.vfx || 'rail', ev.text, ev.targets || []);
      } else if (ev.type === 'enemyHit') {
        window.HD_AUDIO.playEnemyHit();
        window.HD_SPRITES.triggerEnemyAttack(ev.dmg, ev.absorbed, ev.attackers);
      }
    });
  }

  function playStratagemEffect(res) {
    if (!res) return;
    if (res.vfx === 'bomb500' || res.vfx === 'orbital') window.HD_AUDIO.playExplosion();
    else if (res.vfx === 'laser' || res.vfx === 'rail') window.HD_AUDIO.playLaser();
    else if (res.vfx === 'heal' || res.vfx === 'shield') window.HD_AUDIO.playHeal();
    else if (res.vfx === 'sentryDeploy') window.HD_AUDIO.playReady();
    else window.HD_AUDIO.playShoot(true);
    window.HD_SPRITES.triggerStratagemVfx(res.vfx, res.text, res.targets);
  }

  function scheduleAutoCombatStep() {
    stopCombatLoop();
    const run = window.HD_ENGINE.getRun();
    if (!run || run.ended || run.phase !== 'combat') return;
    const spd = window.HD_ENGINE.getSave().speed || 1;
    const delay = spd === 3 ? 165 : (spd === 2 ? 300 : 560);

    combatTimer = setTimeout(() => {
      const r = window.HD_ENGINE.getRun();
      if (!r || r.ended || r.phase !== 'combat') return;
      const step = window.HD_ENGINE.stepAutoCombat();
      if (!step) return;
      playCombatEvents(step.events);
      renderBattle();

      if (step.defeated) {
        setTimeout(() => showResultModal(false), 520);
        return;
      }
      if (step.waveCleared) {
        setTimeout(() => handleWaveCleared(), 480);
        return;
      }
      if (r.pendingLevelUps > 0) {
        setTimeout(() => checkLevelUpModal(), 340);
        return;
      }
      scheduleAutoCombatStep();
    }, delay);
  }

  function handleStratagemTap(idx) {
    const run = window.HD_ENGINE.getRun();
    if (!run || run.ended || run.phase !== 'combat' || run.pendingLevelUps > 0) return;
    if (window.HD_ENGINE.livingEnemies().length === 0) return;
    const res = window.HD_ENGINE.fireStratagem(idx);
    if (!res) return;
    playStratagemEffect(res);
    renderBattle();
    if (window.HD_ENGINE.livingEnemies().length === 0) {
      stopCombatLoop();
      setTimeout(() => handleWaveCleared(), 440);
    } else if (run.pendingLevelUps > 0) {
      checkLevelUpModal();
    }
  }

  function handleWaveCleared() {
    stopCombatLoop();
    const res = window.HD_ENGINE.completeCurrentWave();
    if (!res || res.skipped) return;
    renderBattle();
    if (res.finished) {
      window.HD_AUDIO.playVictory();
      showResultModal(true);
      return;
    }
    window.HD_AUDIO.playReady();
    checkLevelUpModal();
  }

  function renderBattle() {
    const run = window.HD_ENGINE.getRun();
    if (!run) return;
    const s = window.HD_ENGINE.getSave();
    updateHeader();

    const inCombat = run.phase === 'combat';
    const alive = window.HD_ENGINE.livingEnemies();
    const totalHp = alive.reduce((sum, e) => sum + e.hp, 0);
    const totalMaxHp = run.enemies.reduce((sum, e) => sum + e.maxHp, 0);
    const totalAtk = alive.reduce((sum, e) => sum + e.atk, 0);

    if (run.mode === 'endless') {
      const nextW = run.endlessWave + 1;
      const bossSoon = nextW % 3 === 0;
      $('wave-badge').textContent = `∞ ENDLESS · WAVE ${run.endlessWave} (BEST W${s.bestEndlessWave || 0})`;
      const cyclePct = Math.round((((run.endlessWave % 3) || (run.endlessWave > 0 ? 3 : 0)) / 3) * 100);
      if ($('day-track-fill')) $('day-track-fill').style.width = cyclePct + '%';
      if ($('day-next-hint')) {
        $('day-next-hint').textContent = inCombat ? (run.waveDef && run.waveDef.isBoss ? 'ENDLESS BOSS!' : 'WAVE ACTIVE') : (bossSoon ? `BOSS WAVE ${nextW}!` : `NEXT: WAVE ${nextW}`);
        $('day-next-hint').className = 'day-next-hint' + (inCombat ? ' combat' : (bossSoon ? ' boss' : ''));
      }
      if ($('day-milestones')) {
        $('day-milestones').innerHTML = `<span class="day-pin combat" style="left:33%"></span><span class="day-pin combat" style="left:66%"></span><span class="day-pin boss" style="left:100%"></span>`;
      }
    } else {
      $('wave-badge').textContent = (run.mode === 'daily' ? `DAILY · ` : `STAGE ${run.stage.level} · `) + `DAY ${run.day}/${run.maxDays}`;
      const pctDay = Math.min(100, Math.round((run.day / Math.max(1, run.maxDays)) * 100));
      if ($('day-track-fill')) $('day-track-fill').style.width = pctDay + '%';
      const cDays = Object.keys(run.stage.combatDays || {}).map(Number).sort((a, b) => a - b);
      const eDays = (run.stage.eliteDays || []).slice().sort((a, b) => a - b);
      const nextCombatDay = cDays.find(d => d > run.day);
      const nextEliteDay = eDays.find(d => d > run.day);
      if ($('day-next-hint')) {
        if (inCombat) {
          $('day-next-hint').textContent = run.waveDef && run.waveDef.isBoss ? 'BOSS ENGAGEMENT!' : (run.waveDef && run.waveDef.isEliteWave ? '★ ELITE AMBUSH!' : 'COMBAT ACTIVE');
          $('day-next-hint').className = 'day-next-hint combat';
        } else if (nextEliteDay && (!nextCombatDay || nextEliteDay < nextCombatDay)) {
          $('day-next-hint').textContent = `★ ELITE: DAY ${nextEliteDay}`;
          $('day-next-hint').className = 'day-next-hint elite';
        } else if (nextCombatDay === run.maxDays) {
          $('day-next-hint').textContent = `BOSS ON DAY ${nextCombatDay}`;
          $('day-next-hint').className = 'day-next-hint boss';
        } else if (nextCombatDay) {
          $('day-next-hint').textContent = `AMBUSH: DAY ${nextCombatDay}`;
          $('day-next-hint').className = 'day-next-hint';
        } else {
          $('day-next-hint').textContent = 'EXTRACTION READY';
          $('day-next-hint').className = 'day-next-hint';
        }
      }
      if ($('day-milestones')) {
        const cPins = cDays.map(d => {
          const leftPct = Math.min(100, Math.max(4, Math.round((d / run.maxDays) * 100)));
          const isBoss = d === run.maxDays;
          const done = run.day > d || (run.day === d && !inCombat);
          const cur = run.day === d && inCombat;
          return `<span class="day-pin ${isBoss ? 'boss' : 'combat'}${done ? ' done' : ''}${cur ? ' current' : ''}" style="left:${leftPct}%" title="Day ${d}${isBoss ? ' Boss' : ' Combat'}"></span>`;
        });
        const ePins = eDays.map(d => {
          const leftPct = Math.min(100, Math.max(4, Math.round((d / run.maxDays) * 100)));
          const done = run.day > d || (run.day === d && !inCombat);
          const cur = run.day === d && inCombat;
          return `<span class="day-pin elite${done ? ' done' : ''}${cur ? ' current' : ''}" style="left:${leftPct}%" title="Day ${d} Elite Ambush"></span>`;
        });
        $('day-milestones').innerHTML = cPins.concat(ePins).join('');
      }
    }
    const effAtk = window.HD_ENGINE.getEffectiveRunAtk();
    const effSpd = window.HD_ENGINE.getEffectiveRunSpd();
    if ($('combo-badge')) {
      if (inCombat && (run.combo || 0) >= 2) {
        const bonusPct = Math.min(45, run.combo * 3);
        $('combo-badge').style.display = 'inline-flex';
        $('combo-badge').textContent = `COMBO ×${run.combo} (+${bonusPct}%)`;
      } else {
        $('combo-badge').style.display = 'none';
      }
    }
    const lockBtn = $('btn-target-lock');
    const lockBadge = $('target-lock-badge');
    const lockedTgt = inCombat ? window.HD_ENGINE.getLockedTarget() : null;
    if (lockBtn) {
      lockBtn.style.display = (inCombat && alive.length > 0) ? 'inline-flex' : 'none';
      lockBtn.classList.toggle('locked', !!lockedTgt);
      lockBtn.textContent = lockedTgt ? 'LOCKED' : 'LOCK';
    }
    if (lockBadge) {
      if (inCombat && lockedTgt) {
        lockBadge.style.display = 'inline-flex';
        lockBadge.className = 'target-lock-badge active';
        lockBadge.textContent = `LOCK: ${lockedTgt.name.toUpperCase()}`;
      } else if (inCombat && alive.length > 1) {
        lockBadge.style.display = 'inline-flex';
        lockBadge.className = 'target-lock-badge hint';
        lockBadge.textContent = 'TAP ENEMY TO LOCK';
      } else {
        lockBadge.style.display = 'none';
      }
    }
    const trBar = $('enemy-traits-bar');
    if (trBar) {
      if (inCombat && alive.length > 0) {
        const pills = [];
        if (alive.some(e => e.charging)) pills.push('<span class="et-pill charge">⚠ CHARGING · INTERRUPT/DIVE!</span>');
        if (alive.some(e => e.shield > 0)) pills.push('<span class="et-pill shield">SHIELD (2× RAPID)</span>');
        if (alive.some(e => e.armor > 0 && !e.armorBroken)) pills.push('<span class="et-pill armor">ARMOR (PIERCE/BOMB)</span>');
        if (alive.some(e => e.cloaked)) pills.push('<span class="et-pill cloak">CLOAK (AOE/ROVER)</span>');
        if (alive.some(e => e.regenPct > 0)) pills.push('<span class="et-pill regen">REPAIR (BURN STOPS)</span>');
        trBar.style.display = pills.length ? 'flex' : 'none';
        trBar.innerHTML = pills.slice(0, 3).join('');
      } else {
        trBar.style.display = 'none';
      }
    }
    if ($('battle-stat-ribbon')) {
      const shTxt = run.shield > 0 ? `<em class="bs-sh">+${run.shield}</em>` : '';
      $('battle-stat-ribbon').innerHTML = `
        <div class="bs-item hp"><span class="bs-k">HP</span><strong class="bs-v">${run.hp}/${run.maxHp}${shTxt}</strong></div>
        <div class="bs-item atk"><span class="bs-k">ATK</span><strong class="bs-v">${effAtk}</strong></div>
        <div class="bs-item def"><span class="bs-k">DEF</span><strong class="bs-v">${Math.max(0, run.def - (run.acidStacks || 0) * 3)}${(run.acidStacks || 0) > 0 ? `<em class="bs-acid">☠${run.acidStacks}</em>` : ''}</strong></div>
        <div class="bs-item spd"><span class="bs-k">SPD</span><strong class="bs-v">${effSpd}</strong></div>
      `;
    }
    $('squad-plate').style.display = inCombat ? 'flex' : 'none';
    $('enemy-intent-badge').style.display = inCombat ? 'inline-flex' : 'none';
    const toBar = $('turn-order-bar');
    toBar.style.display = 'flex';
    if (inCombat && run.turnQueue && run.turnQueue.length > 0) {
      const q = run.turnQueue.slice(0, 8);
      toBar.innerHTML = `<span class="to-label">CYCLE · SPD ${run.spd} ▶</span>` + q.map((a, i) =>
        `<span class="to-chip kind-${a.kind}${i === 0 ? ' next' : ''}">${a.label} ${a.initiative}</span>`
      ).join('');
    } else {
      const inits = window.HD_ENGINE.getSpeedInitiatives(run.spd);
      const chips = inits.map((v, i) =>
        `<span class="to-chip kind-player${i === 0 ? ' next' : ''}">${i === 0 ? 'HD' : 'HD×' + (i + 1)} ${v}</span>`
      ).join('');
      toBar.innerHTML = `<span class="to-label">CYCLE · SPD ${run.spd} (${inits.length}/RD) ▶</span>${chips}`;
    }
    $('enemy-intent-badge').innerHTML = ico('sword', '#f87171', 12) + ` ×${alive.length}  ATK ${totalAtk}`;

    if (run.waveDef) {
      $('lbl-enemy-name').textContent = run.waveDef.name.toUpperCase();
      $('lbl-enemy-hp').textContent = `${totalHp}/${totalMaxHp}`;
      $('bar-enemy-hp').style.width = Math.max(0, (totalHp / Math.max(1, totalMaxHp)) * 100) + '%';
    }

    $('mode-auto').classList.toggle('active', s.stratMode === 'auto');
    $('mode-tap').classList.toggle('active', s.stratMode === 'tap');
    $('btn-speed').textContent = `${s.speed || 1}×`;
    $('btn-speed').classList.toggle('fast', (s.speed || 1) >= 2);
    $('btn-speed').classList.toggle('turbo', (s.speed || 1) === 3);

    // EXP & Rage Bar
    const expPct = Math.min(100, Math.round((run.exp / Math.max(1, run.expNext)) * 100));
    $('run-lv-badge').textContent = `LV.${run.level}`;
    $('run-exp-label').textContent = `EXP ${run.exp} / ${run.expNext}`;
    $('run-exp-fill').style.width = expPct + '%';
    $('run-skin-rage').textContent = `RAGE ${Math.round((run.rage / run.rageMax) * 100)}%`;

    // Capybara Go! Square Icon In-Run Skill Dock + Awakened Synergy Crests
    const skRow = $('run-skills-row');
    const syns = window.HD_ENGINE.getActiveSynergies();
    const skKeys = Object.keys(run.runSkills);
    if (skKeys.length > 0 || syns.length > 0) {
      const synHtml = syns.map(sy =>
        `<div class="run-syn-pill" style="border-color:${sy.color};color:${sy.color}" title="${sy.name}: ${sy.desc}">${ico(sy.icon, sy.color, 13)}<span>${sy.name.split(' ')[0]}</span></div>`
      ).join('');
      const skHtml = skKeys.map(k => {
        const def = window.HD_DATA.LEVEL_UP_SKILLS.find(x => x.id === k);
        if (!def) return '';
        const rar = def.rarity === 'MYTHIC' ? 'mythic' : (def.rarity === 'SKILL' ? 'skill' : (def.rarity === 'RARE' ? 'rare' : 'common'));
        return `<div class="run-skill-tile rar-${rar}" title="${def.name} Lv.${run.runSkills[k]}: ${def.desc}">${ico(def.icon, def.color, 17)}<span class="rst-lv">L${run.runSkills[k]}</span></div>`;
      }).join('');
      skRow.innerHTML = synHtml + skHtml;
    } else {
      skRow.innerHTML = `<span class="run-skill-empty">EXP FULL → DRAFT SYNERGIES & MYTHIC SKILLS</span>`;
    }

    // Expedition Feed
    const feed = $('adv-feed');
    feed.innerHTML = run.feed.map(item => `
      <div class="adv-entry type-${item.type}">
        <div class="adv-entry-top">
          <span class="adv-entry-title">${item.title}</span>
          <span class="adv-entry-day">DAY ${item.day}</span>
        </div>
        <div class="adv-entry-text">${item.text}</div>
      </div>
    `).join('');
    feed.scrollTop = feed.scrollHeight;

    // Combat Stratagems vs Adventure Choices / Next Day Button
    const chBox = $('adv-choices');
    const stratWrap = $('combat-strat-wrap');
    const nextBtn = $('btn-next-day');

    if (inCombat) {
      chBox.style.display = 'none';
      nextBtn.style.display = 'none';
      stratWrap.style.display = 'flex';
      $('combat-skill-name').textContent = `${run.skin.skillName} (${Math.round((run.rage / run.rageMax) * 100)}%)`;
      $('combat-rage-fill').style.width = `${Math.min(100, Math.round((run.rage / run.rageMax) * 100))}%`;
      const diveBtn = $('btn-dive-brace');
      if (diveBtn) {
        const cd = run.diveCd || 0;
        const urgent = alive.some(e => e.charging);
        diveBtn.disabled = cd > 0;
        diveBtn.className = 'dive-btn' + (run.bracing ? ' bracing' : (cd === 0 ? (urgent ? ' urgent' : ' ready') : ' cd'));
        diveBtn.textContent = run.bracing ? 'BRACED!' : (cd === 0 ? (urgent ? '⚠ DIVE!' : '🛡 DIVE') : `DIVE (${cd})`);
      }

      const sGrid = $('strat-grid');
      sGrid.innerHTML = '';
      run.stratagems.forEach((slot, idx) => {
        const pct = Math.min(100, Math.round((slot.charge / slot.def.maxCharge) * 100));
        const ready = slot.charge >= slot.def.maxCharge;
        const el = document.createElement('div');
        el.className = 'strat-slot' + (ready ? ' ready' : '');
        el.innerHTML = `
          <div class="strat-charge-bg" style="height:${pct}%"></div>
          <div class="strat-inner">
            <div>${ico(slot.def.icon, slot.def.color, 18)}</div>
            <div class="strat-name">${slot.def.short}</div>
            <div class="strat-gauge"><div class="strat-gauge-fill" style="width:${pct}%"></div></div>
          </div>
        `;
        el.addEventListener('click', () => handleStratagemTap(idx));
        sGrid.appendChild(el);
      });
    } else {
      stratWrap.style.display = 'none';
      if (run.activeEvent) {
        chBox.style.display = 'grid';
        chBox.innerHTML = '';
        run.activeEvent.choices.forEach((ch, idx) => {
          const b = document.createElement('button');
          b.className = 'adv-choice-btn';
          b.innerHTML = `<div class="adv-choice-label">${ch.label}</div><div class="adv-choice-desc">${ch.desc}</div>`;
          b.addEventListener('click', () => {
            window.HD_AUDIO.playReady();
            const eff = ch.effect || '';
            const res = window.HD_ENGINE.chooseEventOption(idx);
            renderBattle();
            if (window.HD_SPRITES.triggerEventOutcome) {
              let vKind = 'loot';
              if (eff.includes('heal') || eff.includes('stim')) vKind = 'heal';
              else if (eff.includes('shield')) vKind = 'shield';
              else if (eff.includes('speed')) vKind = 'speed';
              else if (eff.includes('risk') || eff.includes('devil')) vKind = 'risk';
              else if (eff.includes('seaf') || eff.includes('rover') || eff.includes('dog')) vKind = 'ally';
              else if (eff.includes('atk') || eff.includes('dmg')) vKind = 'atk';
              window.HD_SPRITES.triggerEventOutcome(vKind, ch.label);
            }
            if (res && res.startedCombat) {
              if (window.HD_AUDIO.playBossAlarm) window.HD_AUDIO.playBossAlarm();
              if (window.HD_SPRITES.triggerBossEntrance) window.HD_SPRITES.triggerBossEntrance('ELITE BOUNTY SQUAD', true);
              combatTimer = setTimeout(() => scheduleAutoCombatStep(), 680);
            } else if (res && res.leveled) checkLevelUpModal();
          });
          chBox.appendChild(b);
        });
        nextBtn.style.display = 'none';
      } else {
        chBox.style.display = 'none';
        nextBtn.style.display = 'inline-flex';
        if (run.mode === 'endless') {
          const nextIsFight = (run.day + 1) % 2 === 1;
          const nextW = run.endlessWave + 1;
          const isBossNext = nextIsFight && nextW % 3 === 0;
          nextBtn.classList.toggle('boss-cta', isBossNext);
          nextBtn.textContent = nextIsFight
            ? (isBossNext ? `ENDLESS BOSS · WAVE ${nextW} ▶` : `START WAVE ${nextW} ▶`)
            : `FIELD EVENT & RECOVERY ▶`;
        } else {
          const isBossNext = run.day >= run.maxDays - 1;
          nextBtn.classList.toggle('boss-cta', isBossNext);
          nextBtn.textContent = isBossNext
            ? `DAY ${run.maxDays} · STAGE BOSS ▶`
            : `NEXT DAY (${run.day + 1}/${run.maxDays}) ▶`;
        }
      }
    }
  }

  function showResultModal(victory) {
    stopCombatLoop();
    const run = window.HD_ENGINE.getRun();
    if (!victory) window.HD_AUDIO.playDefeat();

    $('result-title').innerHTML = (victory ? ico('skull', '#ffe81f', 18) : ico('skull', '#ef4444', 18)) +
      (victory ? ` STAGE ${run.stage.level} CLEARED!` : ' HELLDIVER KIA');
    $('result-title').style.color = victory ? 'var(--se-gold)' : 'var(--se-red)';
    $('result-sub').textContent = victory
      ? `${run.stage.name} liberated! Next stage unlocked & rewards secured.`
      : `Reached Day ${run.day}/${run.maxDays} (LV.${run.level}). Upgrade Skins, Gear & Modules!`;

    $('result-stats').innerHTML = `
      <div class="result-row"><span>OPERATION:</span><strong>${run.mode === 'endless' ? `ENDLESS WAVE ${run.endlessWave}` : (run.mode === 'daily' ? `DAILY OP (${run.mutator.name})` : `STAGE ${run.stage.level} (${run.stage.name})`)}</strong></div>
      <div class="result-row"><span>SKIN USED:</span><strong>${run.skin.name}</strong></div>
      <div class="result-row"><span>RUN LEVEL:</span><strong>LV.${run.level}</strong></div>
      <div class="result-row"><span>REQ EARNED:</span><strong>+${run.earnedReq} REQ</strong></div>
      <div class="result-row"><span>SAMPLES EARNED:</span><strong>+${run.earnedSamples}🟢${(run.earnedRare || 0) > 0 ? `  +${run.earnedRare}🟠` : ''}${(run.earnedSuper || 0) > 0 ? `  +${run.earnedSuper}🟣` : ''}</strong></div>
    `;
    $('btn-result-again').textContent = victory ? 'NEXT STAGE ▶' : 'RETRY STAGE';
    $('modal-result').classList.add('open');
    updateHeader();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { switchScreen };
})();
