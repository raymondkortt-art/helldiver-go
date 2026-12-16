// Helldiver Go! v0.9.5 — Capybara Go! Auto-Battle, EXP Level-Up & Skins/Equipment UI Controller

window.HD_UI = (() => {
  let currentTab = 'hub';
  const hubDrawers = { mission: false, loadout: false, booster: false };
  let armoryTab = 'gear';
  let gearSlotFilter = 'all';
  let selectedArmoryItem = null;
  let lastGachaType = 'std';
  let lastGachaCount = 1;
  let selectedSkillId = 'core_se';
  let activeSkillWing = 'all';
  let rafId = null;
  let combatTimer = null;
  let autoMarchTimer = null;
  let rouletteSpinning = false;
  let quipTimer = null;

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
    $('nav-armory').innerHTML = `<span class="nav-ico">${ico('rifle', 'currentColor', 18)}</span><span class="nav-lbl">ARMORY</span><span id="armory-box-dot" class="nav-box-dot" style="display:none;">0</span>`;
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

    document.querySelectorAll('.gfilt-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        gearSlotFilter = btn.dataset.gslot || 'all';
        selectedArmoryItem = null;
        document.querySelectorAll('.gfilt-pill').forEach(b => b.classList.toggle('active', b === btn));
        renderArmory();
      });
    });

    if ($('btn-equip-best')) {
      $('btn-equip-best').addEventListener('click', () => {
        const changed = window.HD_ENGINE.autoEquipBest();
        if (changed) window.HD_AUDIO.playVictory();
        else window.HD_AUDIO.playClick();
        renderArmory();
      });
    }
    if ($('btn-merge-all')) {
      $('btn-merge-all').addEventListener('click', () => {
        const merged = window.HD_ENGINE.mergeAllGear();
        if (merged > 0) window.HD_AUDIO.playVictory();
        else window.HD_AUDIO.playClick();
        renderArmory();
      });
    }
    if ($('btn-gacha-close')) {
      $('btn-gacha-close').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-gacha').classList.remove('open');
        renderArmory();
      });
    }
    if ($('btn-gacha-equip-best')) {
      $('btn-gacha-equip-best').addEventListener('click', () => {
        window.HD_ENGINE.autoEquipBest();
        window.HD_AUDIO.playVictory();
        $('modal-gacha').classList.remove('open');
        armoryTab = 'gear';
        document.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b.dataset.armory === 'gear'));
        renderArmory();
      });
    }
    if ($('btn-gacha-again')) {
      $('btn-gacha-again').addEventListener('click', () => {
        openCrateReveal(lastGachaType, lastGachaCount);
      });
    }
    if ($('btn-result-crates')) {
      $('btn-result-crates').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-result').classList.remove('open');
        armoryTab = 'crates';
        document.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b.dataset.armory === 'crates'));
        switchScreen('armory');
      });
    }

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
        if (r.pendingExtraction) openExtractionModal();
        else if (r.pendingRoute) openRouteModal();
        else if (r.pendingCamp) openCampModal();
        else if (r.pendingLevelUps > 0) checkLevelUpModal();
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
        if (!window.HD_ENGINE.isStageUnlocked(st)) {
          const best = window.HD_ENGINE.getHighestUnlockedStage();
          if (best) {
            window.HD_AUDIO.playClick();
            window.HD_ENGINE.selectStage(best.id);
            renderHub();
          }
          return;
        }
      }
      window.HD_AUDIO.playReady();
      startStage();
    });

    // Hero Tap Salute & Quip
    if ($('hub-hero-img')) {
      $('hub-hero-img').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        const img = $('hub-hero-img');
        const bub = $('hero-quip-bubble');
        img.classList.remove('salute-hop');
        void img.offsetWidth;
        img.classList.add('salute-hop');
        setTimeout(() => img.classList.remove('salute-hop'), 220);
        if (bub && window.HD_DATA.HERO_QUIPS) {
          const quips = window.HD_DATA.HERO_QUIPS;
          bub.textContent = quips[Math.floor(Math.random() * quips.length)];
          bub.style.display = 'block';
          if (quipTimer) clearTimeout(quipTimer);
          quipTimer = setTimeout(() => { bub.style.display = 'none'; }, 1650);
        }
      });
    }



    // Auto-March Toggle Binding
    if ($('btn-auto-march')) {
      $('btn-auto-march').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        const on = window.HD_ENGINE.toggleAutoMarch();
        renderBattle();
        if (on) scheduleAutoMarchIfReady();
        else stopAutoMarch();
      });
    }

    // Orbital Roulette Modal Bindings
    if ($('btn-roulette-spin')) {
      $('btn-roulette-spin').addEventListener('click', () => {
        if (rouletteSpinning) return;
        startRouletteSpin();
      });
    }
    if ($('btn-roulette-done')) {
      $('btn-roulette-done').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-roulette').classList.remove('open');
        renderBattle();
        if (!checkLevelUpModal()) scheduleAutoMarchIfReady();
      });
    }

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

    if ($('btn-rpg-mode')) {
      $('btn-rpg-mode').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        const isRpg = window.HD_ENGINE.toggleRpgTurnMode();
        renderBattle();
        if (!isRpg) {
          scheduleAutoCombatStep();
        } else {
          const nextA = window.HD_ENGINE.peekNextCombatActor();
          if (nextA && nextA.kind === 'player') stopCombatLoop();
          else scheduleAutoCombatStep();
        }
      });
    }
    if ($('btn-rpg-primary')) {
      $('btn-rpg-primary').addEventListener('click', () => executePlayerRpgAction('primary'));
    }
    if ($('btn-rpg-support')) {
      $('btn-rpg-support').addEventListener('click', () => executePlayerRpgAction('support'));
    }
    if ($('btn-rpg-stim')) {
      $('btn-rpg-stim').addEventListener('click', () => handleBattleStim());
    }
    if ($('btn-rpg-resupply')) {
      $('btn-rpg-resupply').addEventListener('click', () => executePlayerRpgAction('resupply'));
    }

    $('btn-next-day').addEventListener('click', handleNextDay);
    if ($('run-skills-row')) {
      $('run-skills-row').addEventListener('click', () => openBuildModal());
    }
    if ($('enemy-traits-bar')) {
      $('enemy-traits-bar').addEventListener('click', () => openEnemyIntelModal());
    }
    if ($('btn-field-guide')) {
      $('btn-field-guide').addEventListener('click', () => openFieldGuideModal());
    }
    if ($('btn-battle-build')) {
      $('btn-battle-build').addEventListener('click', () => openBuildModal());
    }
    if ($('btn-battle-guide')) {
      $('btn-battle-guide').addEventListener('click', () => openFieldGuideModal());
    }
    if ($('btn-battle-mute')) {
      $('btn-battle-mute').addEventListener('click', () => {
        if ($('btn-mute')) $('btn-mute').click();
        const muted = window.HD_AUDIO && window.HD_AUDIO.isMuted ? window.HD_AUDIO.isMuted() : false;
        $('btn-battle-mute').textContent = muted ? '🔇' : '🔊';
      });
    }
    if ($('btn-battle-abort')) {
      $('btn-battle-abort').addEventListener('click', () => {
        if ($('btn-abort')) $('btn-abort').click();
      });
    }
    const syncHubDrawers = () => {
      const mOpen = hubDrawers.mission;
      const lOpen = hubDrawers.loadout;
      const bOpen = hubDrawers.booster;
      if ($('hub-mission-drawer')) $('hub-mission-drawer').classList.toggle('open', mOpen);
      if ($('btn-mission-details')) $('btn-mission-details').setAttribute('aria-expanded', String(mOpen));
      if ($('mission-details-caret')) $('mission-details-caret').textContent = mOpen ? '▴' : '▾';
      if ($('hub-loadout-drawer')) $('hub-loadout-drawer').classList.toggle('open', lOpen);
      if ($('btn-loadout-toggle')) {
        $('btn-loadout-toggle').style.display = lOpen ? 'none' : 'inline-flex';
        $('btn-loadout-toggle').setAttribute('aria-expanded', String(lOpen));
      }
      if ($('hub-passive-drawer')) $('hub-passive-drawer').classList.toggle('open', bOpen);
      if ($('hub-passive-wrap')) $('hub-passive-wrap').classList.toggle('open', bOpen);
      if ($('btn-booster-toggle')) $('btn-booster-toggle').setAttribute('aria-expanded', String(bOpen));
      if ($('hub-booster-caret')) $('hub-booster-caret').textContent = bOpen ? '▴' : '▾';
      if ($('screen-hub')) $('screen-hub').classList.toggle('has-open-drawer', mOpen || lOpen || bOpen);
    };
    window._syncHubDrawers = syncHubDrawers;
    if ($('btn-mission-details')) {
      $('btn-mission-details').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        hubDrawers.mission = !hubDrawers.mission;
        syncHubDrawers();
      });
    }
    if ($('btn-loadout-toggle')) {
      $('btn-loadout-toggle').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        hubDrawers.loadout = true;
        syncHubDrawers();
      });
    }
    if ($('btn-loadout-hide')) {
      $('btn-loadout-hide').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        hubDrawers.loadout = false;
        syncHubDrawers();
      });
    }
    if ($('btn-booster-toggle')) {
      $('btn-booster-toggle').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        hubDrawers.booster = !hubDrawers.booster;
        syncHubDrawers();
      });
    }
    if ($('btn-extract-safe')) {
      $('btn-extract-safe').addEventListener('click', () => handleExtractionChoice(false));
    }
    if ($('btn-extract-holdout')) {
      $('btn-extract-holdout').addEventListener('click', () => handleExtractionChoice(true));
    }
    if ($('hub-planet-effect')) {
      $('hub-planet-effect').addEventListener('click', () => openPlanetEffectModal(null));
    }
    if ($('battle-planet-effect')) {
      $('battle-planet-effect').addEventListener('click', () => {
        const r = window.HD_ENGINE.getRun();
        openPlanetEffectModal(r ? r.stage : null);
      });
    }
    if ($('btn-build-close')) {
      $('btn-build-close').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-build').classList.remove('open');
        resumeCombatAfterModal();
      });
    }
    if ($('btn-intel-close')) {
      $('btn-intel-close').addEventListener('click', () => {
        window.HD_AUDIO.playClick();
        $('modal-intel').classList.remove('open');
        resumeCombatAfterModal();
      });
    }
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

  let renderErrCount = 0;
  function startLoop() {
    function frame() {
      rafId = requestAnimationFrame(frame);
      try {
        const run = window.HD_ENGINE.getRun();
        if (currentTab === 'battle' && run) {
          window.HD_SPRITES.render(run);
          renderErrCount = 0;
        }
      } catch (err) {
        renderErrCount++;
        console.error('[HD_SPRITES] Render error recovered:', err);
        if (window.HD_SPRITES && window.HD_SPRITES.resetVfx) window.HD_SPRITES.resetVfx();
      }
    }
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  function ensureLoopAlive() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    startLoop();
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') ensureLoopAlive();
    });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pageshow', () => ensureLoopAlive());
  }

  function stopAutoMarch() {
    if (autoMarchTimer) { clearTimeout(autoMarchTimer); autoMarchTimer = null; }
  }
  function scheduleAutoMarchIfReady() {
    stopAutoMarch();
    const s = window.HD_ENGINE.getSave();
    const run = window.HD_ENGINE.getRun();
    if (!s || !s.autoMarch || !run || run.ended || run.phase !== 'adventure' || run.activeEvent || run.pendingLevelUps > 0 || run.pendingRoulette) return;
    if (document.querySelector('.modal-backdrop.open')) return;
    const delay = s.speed === 3 ? 260 : (s.speed === 2 ? 420 : 640);
    autoMarchTimer = setTimeout(() => {
      autoMarchTimer = null;
      const r2 = window.HD_ENGINE.getRun();
      const s2 = window.HD_ENGINE.getSave();
      if (!s2.autoMarch || !r2 || r2.ended || r2.phase !== 'adventure' || r2.activeEvent || r2.pendingLevelUps > 0 || r2.pendingRoulette) return;
      if (document.querySelector('.modal-backdrop.open')) return;
      handleNextDay();
    }, delay);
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
    if ($('hdr-slot-pill')) $('hdr-slot-pill').textContent = `SLOT ${window.HD_ENGINE.getActiveSlot()}`;
    if ($('btn-missions')) $('btn-missions').style.display = currentTab === 'battle' ? 'none' : 'inline-flex';
    if ($('missions-dot')) $('missions-dot').style.display = window.HD_ENGINE.hasClaimableMissions() ? 'block' : 'none';
    if ($('btn-saves')) $('btn-saves').style.display = currentTab === 'battle' ? 'none' : 'inline-flex';
    $('btn-abort').style.display = currentTab === 'battle' ? 'inline-flex' : 'none';
    const totalBoxes = ((s.boxes && s.boxes.std) || 0) + ((s.boxes && s.boxes.super) || 0);
    if ($('armory-box-dot')) {
      $('armory-box-dot').style.display = totalBoxes > 0 ? 'inline-flex' : 'none';
      $('armory-box-dot').textContent = totalBoxes > 99 ? '99+' : String(totalBoxes);
    }
    if ($('crates-tab-badge')) {
      $('crates-tab-badge').style.display = totalBoxes > 0 ? 'inline-flex' : 'none';
      $('crates-tab-badge').textContent = totalBoxes > 99 ? '99+' : String(totalBoxes);
    }
  }

  function switchScreen(name) {
    if (name !== 'battle') stopCombatLoop();
    currentTab = name;
    if (name === 'battle' && !rafId) startLoop();
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    $('screen-' + name).classList.add('active');
    $('bottom-nav').classList.toggle('hidden', name === 'battle');
    if ($('app-shell')) $('app-shell').classList.toggle('in-battle', name === 'battle');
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
    if ($('modal-gacha')) $('modal-gacha').classList.remove('open');
  }



  function openRouletteModal() {
    stopAutoMarch();
    rouletteSpinning = false;
    const prizes = window.HD_DATA.ROULETTE_PRIZES || [];
    if ($('roulette-grid')) {
      $('roulette-grid').innerHTML = prizes.map((p, i) => `
        <div class="roulette-slot" data-ridx="${i}">
          <div class="roul-ico">${p.icon}</div>
          <div class="roul-lbl">${p.short}</div>
          <div class="roul-tier" style="color:${p.color}">${p.tier}</div>
        </div>
      `).join('');
    }
    if ($('roulette-result-banner')) $('roulette-result-banner').style.display = 'none';
    if ($('btn-roulette-spin')) { $('btn-roulette-spin').style.display = 'inline-flex'; $('btn-roulette-spin').disabled = false; }
    if ($('btn-roulette-done')) $('btn-roulette-done').style.display = 'none';
    $('modal-roulette').classList.add('open');
  }

  function startRouletteSpin() {
    const res = window.HD_ENGINE.spinOrbitalRoulette();
    if (!res) return;
    rouletteSpinning = true;
    if ($('btn-roulette-spin')) $('btn-roulette-spin').disabled = true;
    const slots = Array.from(document.querySelectorAll('#roulette-grid .roulette-slot'));
    const totalSteps = 18 + res.index;
    let step = 0;
    function tick() {
      slots.forEach(el => el.classList.remove('lit', 'won'));
      const cur = step % slots.length;
      if (slots[cur]) slots[cur].classList.add('lit');
      window.HD_AUDIO.playClick();
      if (step >= totalSteps) {
        if (slots[res.index]) {
          slots[res.index].classList.remove('lit');
          slots[res.index].classList.add('won');
        }
        window.HD_AUDIO.playVictory();
        if ($('roulette-result-banner')) {
          $('roulette-result-banner').textContent = `${res.prize.icon} ${res.prize.label} — ${res.prize.desc}`;
          $('roulette-result-banner').style.display = 'block';
        }
        if ($('btn-roulette-spin')) $('btn-roulette-spin').style.display = 'none';
        if ($('btn-roulette-done')) $('btn-roulette-done').style.display = 'inline-flex';
        rouletteSpinning = false;
        renderBattle();
        return;
      }
      step += 1;
      const delay = step > totalSteps - 5 ? 160 + (step - (totalSteps - 5)) * 45 : 65;
      setTimeout(tick, delay);
    }
    tick();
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
    if (assets[loadout.skin.spriteKey] && $('hub-hero-img').getAttribute('src') !== assets[loadout.skin.spriteKey]) $('hub-hero-img').src = assets[loadout.skin.spriteKey];
    if (assets.logo_title && $('hub-logo-img') && $('hub-logo-img').getAttribute('src') !== assets.logo_title) $('hub-logo-img').src = assets.logo_title;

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
        <span class="reward-chip crate-chip">📦 W5 · 🎁 W10</span>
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
        <span class="reward-chip crate-chip">📦×2 🎁×1</span>
      `;
    } else {
      $('chapter-card').className = 'mission-plate' + (!unlocked ? ' locked' : '');
      $('chapter-faction').textContent = unlocked ? `STAGE ${st.level}/8 · ${st.faction}` : `STAGE ${st.level}/8 · LOCKED`;
      $('chapter-faction').style.color = unlocked ? st.factionColor : '#94a3b8';
      $('chapter-stars').textContent = cleared ? 'REPLAY FARM ★' : `LV.${st.level}`;
      $('chapter-name').textContent = st.name.toUpperCase();
      const bossWave = st.waves[st.waves.length - 1];
      $('chapter-lib').textContent = unlocked
        ? `${st.days} DAYS  |  BOSS: ${bossWave.name.toUpperCase()}`
        : `CLEAR STAGE ${st.level - 1} TO UNLOCK`;
      const diff = window.HD_ENGINE.getDifficulty();
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === diff.id));
      const drops = window.HD_ENGINE.getStageSampleDrops(st, diff);
      const cDrops = window.HD_ENGINE.getStageCrateDrops(st, diff);
      const crateLabel = `📦×${cDrops.std}` + (cDrops.super > 0 ? ` 🎁×${cDrops.super}` : (cDrops.supChance > 0 ? ` · ${Math.round(cDrops.supChance*100)}%🎁` : ''));
      $('chapter-reward').innerHTML = `
        <span class="reward-chip req">${ico('req', '#ffe81f', 11)} +${Math.round(st.reqReward * diff.lootMult)}</span>
        <span class="reward-chip crate-chip" title="Repeatable Supply Crate Drops on Stage Clear!">${crateLabel}</span>
        <span class="reward-chip smp">🟢+${drops.common}</span>
        ${drops.rare > 0 ? `<span class="reward-chip smp-rare">🟠+${drops.rare}</span>` : `<span class="reward-chip smp-lock" title="HARD or Stage 3+ for Rare Samples">🟠S3+</span>`}
        ${drops.super > 0 ? `<span class="reward-chip smp-super">🟣+${drops.super}</span>` : `<span class="reward-chip smp-lock" title="Stage 6+ or Stage 3+ HELLDIVE for Super Samples">🟣S6+</span>`}
      `;
    }

    $('hub-skin-badge').textContent = `${loadout.skin.name.toUpperCase()}  |  ${loadout.skin.skillName}`;
    $('hub-skin-badge').style.borderColor = loadout.skin.color;
    $('hub-skin-badge').style.color = loadout.skin.color;

    const stratSlots = Array.from({ length: 4 }, (_, idx) => {
      const id = s.equippedStratagems[idx];
      const sg = id ? window.HD_DATA.STRATAGEMS.find(x => x.id === id) : null;
      return sg
        ? `<span class="dock-slot" title="${sg.name}">${ico(sg.icon, sg.color, 17)}</span>`
        : `<span class="dock-slot empty" title="Empty Stratagem Slot (Unlock in Armory)">+</span>`;
    }).join('');
    $('hub-loadout-chips').innerHTML = `<span class="dock-slot primary">${ico(loadout.weapon.icon, loadout.weapon.color, 15)} ${loadout.weapon.short}</span>${stratSlots}`;

    const pePill = $('hub-planet-effect');
    if (pePill && window.HD_ENGINE.getPlanetEffect) {
      const peStage = (gMode === 'daily') ? window.HD_ENGINE.getDailyInfo().stage : st;
      const pe = window.HD_ENGINE.getPlanetEffect(peStage);
      if (pe) {
        pePill.style.display = 'inline-flex';
        pePill.style.borderColor = pe.color;
        pePill.innerHTML = `<span style="color:${pe.color}">${pe.icon} ${pe.name}</span> · ${pe.shortTag}`;
      } else {
        pePill.style.display = 'none';
      }
    }
    const cpBadge = $('hub-cp-readiness');
    if (cpBadge && window.HD_ENGINE.getRecommendedCP) {
      if (gMode === 'endless') {
        cpBadge.className = 'cp-readiness-pill fair';
        cpBadge.textContent = 'SCALING ∞';
      } else {
        const tgtStage = gMode === 'daily' ? window.HD_ENGINE.getDailyInfo().stage : st;
        const tgtDiff = gMode === 'campaign' ? (window.HD_ENGINE.getDifficulty ? window.HD_ENGINE.getDifficulty().id : 'cadet') : 'cadet';
        const info = window.HD_ENGINE.getRecommendedCP(tgtStage.level, tgtDiff);
        const recStr = info.recCP >= 1000 ? `${(info.recCP / 1000).toFixed(1)}k` : `${info.recCP}`;
        cpBadge.className = `cp-readiness-pill ${info.cls}`;
        cpBadge.textContent = `${info.label} · REC ${recStr}`;
      }
    }
    if ($('hub-cp-pill')) $('hub-cp-pill').innerHTML = `CP <strong>${window.HD_ENGINE.getCombatPower(loadout)}</strong>`;
    const pBar = $('hub-passive-bar');
    const pDesc = $('hub-passive-desc');
    if (pBar && window.HD_DATA.MISSION_PASSIVES) {
      const curPid = s.missionPassive || 'mp_hellpod';
      const curP = window.HD_DATA.MISSION_PASSIVES.find(x => x.id === curPid) || window.HD_DATA.MISSION_PASSIVES[0];
      if (pDesc && curP) {
        const icoHtml = window.HD_ICONS ? window.HD_ICONS.get(curP.icon, curP.color, 14) : '';
        pDesc.innerHTML = `<span class="mp-inline-ico">${icoHtml}</span><strong>${curP.name}</strong> <span class="mp-inline-sub">(${curP.desc})</span>`;
      }
      pBar.innerHTML = window.HD_DATA.MISSION_PASSIVES.map(mp => `
        <button type="button" class="passive-chip${mp.id === curPid ? ' active' : ''}" data-mpid="${mp.id}" style="--mp-col:${mp.color}" title="${mp.name} — ${mp.desc}">
          <span class="mp-ico">${window.HD_ICONS ? window.HD_ICONS.get(mp.icon, mp.color, 16) : mp.icon}</span><span class="mp-lbl">${mp.short}</span>
        </button>
      `).join('');
      pBar.querySelectorAll('.passive-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          window.HD_AUDIO.playClick();
          window.HD_ENGINE.setMissionPassive(btn.dataset.mpid);
          renderHub();
        });
      });
    }

    $('hub-ship-stats').innerHTML = `
      <div class="stat-pill"><span class="sp-k">ATK</span><strong class="sp-v">${loadout.atk}</strong></div>
      <div class="stat-pill"><span class="sp-k">HP</span><strong class="sp-v">${loadout.maxHp}</strong></div>
      <div class="stat-pill"><span class="sp-k">DEF</span><strong class="sp-v">${loadout.def}</strong></div>
      <div class="stat-pill"><span class="sp-k">SPD</span><strong class="sp-v sp-spd">${loadout.spd}</strong></div>
    `;
    if ($('hub-loadout-summary-txt')) {
      $('hub-loadout-summary-txt').textContent = `${loadout.skin.name.toUpperCase()} • ATK ${loadout.atk} • HP ${loadout.maxHp} • Loadout`;
    }
    if ($('mission-details-label')) {
      if (isCamp) {
        const dObj = window.HD_ENGINE.getDifficulty();
        const multTxt = dObj.id === 'helldive' ? '2.2×' : (dObj.id === 'hard' ? '1.5×' : '1×');
        $('mission-details-label').textContent = `${dObj.name.toUpperCase()} ${multTxt} • Details`;
      } else {
        $('mission-details-label').textContent = gMode === 'endless' ? 'Endless Scaling • Details' : 'Daily Mutator & Rewards • Details';
      }
    }
    if (window._syncHubDrawers) window._syncHubDrawers();
    const depBtn = $('btn-deploy');
    if (gMode === 'campaign' && !unlocked) {
      const best = window.HD_ENGINE.getHighestUnlockedStage();
      depBtn.disabled = false;
      depBtn.classList.add('locked-jump');
      depBtn.innerHTML = `🔒 STAGE ${st.level} LOCKED · TAP FOR STAGE ${best ? best.level : 1} ▶`;
    } else {
      depBtn.disabled = false;
      depBtn.classList.remove('locked-jump');
      depBtn.innerHTML = ico('orbital', '#0a0c10', 19) + ` <span>${gMode === 'endless' ? 'DROP ∞ ENDLESS' : (gMode === 'daily' ? 'DROP DAILY OP' : 'DROP IN')}</span>`;
    }
    if ($('hub-streak-pill')) {
      const ws = s.winStreak || 0;
      if (ws > 0) {
        $('hub-streak-pill').style.display = 'inline-flex';
        $('hub-streak-pill').textContent = `🔥×${ws} (+${Math.min(5, ws)*5}%)`;
      } else {
        $('hub-streak-pill').style.display = 'none';
      }
    }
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

  // ==================== ARMORY (GACHA CRATES, GEAR BAG, SKINS & STRATAGEMS) ====================
  function openCrateReveal(crateType, count) {
    const pulls = window.HD_ENGINE.openCrate(crateType, count);
    if (!pulls || pulls.length === 0) return;
    lastGachaType = crateType;
    lastGachaCount = count;
    const cfg = window.HD_DATA.CRATES[crateType] || window.HD_DATA.CRATES.std;
    const assets = window.HD_ASSETS || {};
    const topRank = pulls[0].rarityDef.rank;
    if (topRank >= 3) window.HD_AUDIO.playVictory();
    else window.HD_AUDIO.playReady();

    $('gacha-title').textContent = `${cfg.badge} ${pulls.length}× ${cfg.short} OPENED!`;
    $('gacha-title').style.color = pulls[0].rarityDef.color;
    const bestCount = pulls.filter(p => p.cpDiff > 0).length;
    $('gacha-sub').textContent = bestCount > 0
      ? `Secured ${pulls.length} gear item${pulls.length > 1 ? 's' : ''} · ${bestCount} upgrade${bestCount > 1 ? 's' : ''} ready!`
      : `Secured ${pulls.length} gear item${pulls.length > 1 ? 's' : ''} · Merge 3 of same slot & rarity to evolve!`;

    const grid = $('gacha-reveal-grid');
    grid.className = 'gacha-reveal-grid' + (pulls.length === 1 ? ' single' : '');
    grid.innerHTML = pulls.map((p, idx) => {
      const r = p.rarityDef;
      const visual = (p.tpl.spriteKey && assets[p.tpl.spriteKey])
        ? `<img class="gacha-card-sprite" src="${assets[p.tpl.spriteKey]}" alt="${p.tpl.name}" />`
        : ico(p.tpl.icon, r.color, 30);
      const slotLbl = p.item.slot === 'weapon' ? 'WPN' : (p.item.slot === 'armor' ? 'ARM' : (p.item.slot === 'cape' ? 'CAPE' : 'BST'));
      return `
        <div class="gacha-card rar-${r.id}" style="border-color:${r.color};background:${r.bg};animation-delay:${idx * 55}ms">
          <div class="gacha-card-top">
            <span class="gacha-rar-tag" style="background:${r.color};color:#0a0c10">${r.name}</span>
            ${p.isNew ? '<span class="gacha-new-tag">NEW</span>' : ''}
          </div>
          <div class="gacha-card-art">${visual}</div>
          <div class="gacha-card-name">${p.tpl.short}</div>
          <div class="gacha-card-meta">${slotLbl}${p.cpDiff > 0 ? ` · <span class="gacha-cp-up">+${p.cpDiff} CP</span>` : ''}</div>
        </div>
      `;
    }).join('');

    const rem = (window.HD_ENGINE.getSave().boxes && window.HD_ENGINE.getSave().boxes[crateType]) || 0;
    const againBtn = $('btn-gacha-again');
    if (againBtn) {
      if (rem > 0) {
        const nextN = Math.min(rem, count);
        againBtn.style.display = 'inline-flex';
        againBtn.textContent = `OPEN ×${nextN} (${rem} LEFT)`;
      } else {
        againBtn.style.display = 'none';
      }
    }
    $('modal-gacha').classList.add('open');
    updateHeader();
    renderArmory();
  }

  function renderCratesPanel() {
    const panel = $('crates-panel');
    if (!panel) return;
    const s = window.HD_ENGINE.getSave();
    const boxes = s.boxes || { std: 0, super: 0 };
    const pity = s.pity || { std: 0, super: 0 };

    const buildCard = (type) => {
      const cfg = window.HD_DATA.CRATES[type];
      const owned = boxes[type] || 0;
      const pCur = pity[type] || 0;
      const pPct = Math.min(100, Math.round((pCur / cfg.pityEvery) * 100));
      const openMany = Math.min(10, owned);
      const canBuy = s.req >= cfg.costReq;
      return `
        <div class="crate-card crate-${type}">
          <div class="crate-card-head">
            <div class="crate-icon-box" style="border-color:${cfg.color}">${cfg.badge}</div>
            <div class="crate-info">
              <div class="crate-name" style="color:${cfg.color}">${cfg.name}</div>
              <div class="crate-rates">${cfg.rateText}</div>
              <div class="crate-pity-row">
                <span class="crate-pity-lbl">PITY (${cfg.pityMinRarity.toUpperCase()}+): ${pCur}/${cfg.pityEvery}</span>
                <div class="crate-pity-track"><div class="crate-pity-fill" style="width:${pPct}%;background:${cfg.color}"></div></div>
              </div>
            </div>
            <div class="crate-count-pill">×${owned}</div>
          </div>
          <div class="crate-desc">${cfg.desc}</div>
          <div class="crate-actions">
            <button class="hw-btn sm crate-open-btn" data-ctype="${type}" data-cnt="1" ${owned < 1 ? 'disabled' : ''}>OPEN ×1</button>
            <button class="hw-btn sm crate-open-btn multi" data-ctype="${type}" data-cnt="${Math.max(2, openMany)}" ${owned < 2 ? 'disabled' : ''}>OPEN ×${openMany >= 2 ? openMany : 10}</button>
            <button class="hw-btn sm secondary crate-buy-btn" data-ctype="${type}" ${canBuy ? '' : 'disabled'}>BUY (${cfg.costReq}R)</button>
          </div>
        </div>
      `;
    };

    panel.innerHTML = `
      ${buildCard('super')}
      ${buildCard('std')}
      <div class="crate-farm-tip">
        <strong>HOW TO FARM CRATES:</strong> Clear or <strong>REPLAY</strong> any Stage (higher Stage &amp; HARD/HELLDIVE drop 🎁 Super Crates), trigger <strong>★ RARE Vault/Armory Events</strong> mid-run, defeat Elite Ambushes, clear Daily Op, or survive Endless Wave 5/10!
      </div>
    `;

    panel.querySelectorAll('.crate-open-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openCrateReveal(btn.dataset.ctype, parseInt(btn.dataset.cnt, 10) || 1);
      });
    });
    panel.querySelectorAll('.crate-buy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.HD_ENGINE.buyCrateWithReq(btn.dataset.ctype)) {
          window.HD_AUDIO.playReady();
          renderArmory();
        }
      });
    });
  }

  function renderArmory() {
    updateHeader();
    const s = window.HD_ENGINE.getSave();
    const assets = window.HD_ASSETS || {};
    const loadout = window.HD_ENGINE.getLoadoutStats();

    document.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b.dataset.armory === armoryTab));

    if (assets[loadout.skin.spriteKey]) $('armory-hero-img').src = assets[loadout.skin.spriteKey];
    if (assets.bg_armory) $('armory-stage').style.backgroundImage = `url(${assets.bg_armory})`;
    if ($('armory-cp-pill')) $('armory-cp-pill').innerHTML = `CP <strong>${window.HD_ENGINE.getCombatPower(loadout)}</strong>`;
    $('armory-skin-tag').textContent = loadout.skin.name.toUpperCase();
    $('armory-skin-tag').style.borderColor = loadout.skin.color;
    $('armory-skin-tag').style.color = loadout.skin.color;

    // 4-Slot Rarity-Colored Paper-Doll Equipment Column (Clickable!)
    const eqSlots = [
      { slot: 'weapon',  tpl: loadout.weapon,  item: loadout.equippedItems.weapon },
      { slot: 'armor',   tpl: loadout.armor,   item: loadout.equippedItems.armor },
      { slot: 'cape',    tpl: loadout.cape,    item: loadout.equippedItems.cape },
      { slot: 'booster', tpl: loadout.booster, item: loadout.equippedItems.booster }
    ];
    $('gear-slot-equip').innerHTML = eqSlots.map(e => {
      const rar = window.HD_ENGINE.getRarityDef(e.item ? e.item.rarity : 'common');
      const slv = window.HD_ENGINE.getSlotLevel(e.slot);
      return `
        <div class="gear-eq-row ${e.slot}" data-jump-uid="${e.item ? e.item.uid : ''}" style="border-color:${rar.color};background:${rar.bg}">
          ${ico(e.tpl.icon, rar.color, 13)}
          <span class="gear-eq-name" style="color:${rar.color}">${e.tpl.short}</span>
          ${slv > 0 ? `<span class="gear-eq-lv">+${slv}</span>` : ''}
        </div>
      `;
    }).join('');
    $('gear-slot-equip').querySelectorAll('.gear-eq-row').forEach(row => {
      row.addEventListener('click', () => {
        const uid = row.dataset.jumpUid;
        if (!uid) return;
        window.HD_AUDIO.playClick();
        armoryTab = 'gear';
        gearSlotFilter = 'all';
        document.querySelectorAll('.gfilt-pill').forEach(b => b.classList.toggle('active', b.dataset.gslot === 'all'));
        selectedArmoryItem = uid;
        renderArmory();
      });
    });

    $('gear-slot-strats').innerHTML = Array.from({ length: 4 }, (_, idx) => {
      const id = s.equippedStratagems[idx];
      const st = id ? window.HD_DATA.STRATAGEMS.find(x => x.id === id) : null;
      return st
        ? `<div class="gear-strat-cell" title="${st.name}">${ico(st.icon, st.color, 20)}</div>`
        : `<div class="gear-strat-cell empty" title="Unlock more Stratagems">+</div>`;
    }).join('');

    const cratesPanel = $('crates-panel');
    const gearToolbar = $('gear-toolbar');
    const grid = $('armory-grid');
    const insp = $('armory-inspector');

    if (armoryTab === 'crates') {
      if (cratesPanel) cratesPanel.style.display = 'flex';
      if (gearToolbar) gearToolbar.style.display = 'none';
      grid.style.display = 'none';
      insp.style.display = 'none';
      renderCratesPanel();
      return;
    }

    if (cratesPanel) cratesPanel.style.display = 'none';
    if (gearToolbar) gearToolbar.style.display = armoryTab === 'gear' ? 'flex' : 'none';
    grid.style.display = 'grid';
    insp.style.display = 'flex';

    // ==================== GEAR BAG TAB (MOBILE-RPG INVENTORY) ====================
    if (armoryTab === 'gear') {
      const slotOrder = { weapon: 0, armor: 1, cape: 2, booster: 3 };
      const allBag = (s.gearBag || []).filter(g => gearSlotFilter === 'all' || g.slot === gearSlotFilter);
      allBag.sort((a, b) => {
        const aEq = s.equippedGearUid[a.slot] === a.uid ? 1 : 0;
        const bEq = s.equippedGearUid[b.slot] === b.uid ? 1 : 0;
        if (aEq !== bEq) return bEq - aEq;
        const rDiff = window.HD_ENGINE.getRarityDef(b.rarity).rank - window.HD_ENGINE.getRarityDef(a.rarity).rank;
        if (rDiff !== 0) return rDiff;
        return (slotOrder[a.slot] || 0) - (slotOrder[b.slot] || 0);
      });

      if (allBag.length === 0) {
        grid.innerHTML = '<div class="bag-empty-msg">No gear in this slot yet. Open Supply Crates!</div>';
        insp.innerHTML = '';
        return;
      }
      if (!selectedArmoryItem || !allBag.some(x => x.uid === selectedArmoryItem)) {
        selectedArmoryItem = allBag[0].uid;
      }

      grid.innerHTML = '';
      allBag.forEach(item => {
        const tpl = window.HD_ENGINE.getGearTemplate(item.slot, item.templateId);
        const rar = window.HD_ENGINE.getRarityDef(item.rarity);
        const eq = s.equippedGearUid[item.slot] === item.uid;
        const slv = window.HD_ENGINE.getSlotLevel(item.slot);
        const mergeable = window.HD_ENGINE.canMergeGear(item.uid);
        const tile = document.createElement('div');
        tile.className = 'inv-tile gear-tile rar-' + rar.id + (eq ? ' equipped' : '') + (selectedArmoryItem === item.uid ? ' selected' : '');
        tile.style.borderColor = selectedArmoryItem === item.uid ? '#ffffff' : rar.color;
        tile.style.background = rar.bg;
        const visual = (tpl.spriteKey && assets[tpl.spriteKey])
          ? `<img class="inv-tile-sprite" src="${assets[tpl.spriteKey]}" alt="${tpl.name}" />`
          : ico(tpl.icon, rar.color, 26);
        tile.innerHTML = `
          <span class="rar-pip" style="background:${rar.color};color:#0a0c10">${rar.short}</span>
          ${eq ? '<span class="inv-tile-badge">EQ</span>' : (mergeable ? '<span class="inv-tile-badge merge-pip">⬆</span>' : '')}
          ${eq && slv > 0 ? `<span class="inv-lv-tag">+${slv}</span>` : ''}
          ${visual}
          <div class="inv-tile-name">${tpl.short}</div>
        `;
        tile.addEventListener('click', () => {
          window.HD_AUDIO.playClick();
          selectedArmoryItem = item.uid;
          renderArmory();
        });
        grid.appendChild(tile);
      });

      const sel = allBag.find(x => x.uid === selectedArmoryItem) || allBag[0];
      const tpl = window.HD_ENGINE.getGearTemplate(sel.slot, sel.templateId);
      const rar = window.HD_ENGINE.getRarityDef(sel.rarity);
      const eq = s.equippedGearUid[sel.slot] === sel.uid;
      const slv = window.HD_ENGINE.getSlotLevel(sel.slot);
      const mult = (1 + slv * 0.12) * rar.mult;

      let statLine = tpl.bonusText || '';
      if (sel.slot === 'weapon') statLine = `ATK ${Math.round(tpl.atk * mult)} · CRIT +${Math.round(tpl.crit * (1 + rar.rank * 0.08) * 100)}% | ${tpl.bonusText}`;
      else if (sel.slot === 'armor') statLine = `HP +${Math.round(tpl.hp * mult)} · DEF +${Math.round(tpl.def * mult)} | ${tpl.bonusText}`;
      else if (sel.slot === 'cape') statLine = `CRIT +${Math.round(tpl.crit * (1 + rar.rank * 0.12) * 100)}% · EXP ×${tpl.expMult} | ${tpl.bonusText}`;
      else if (sel.slot === 'booster') statLine = `${tpl.bonusText} (×${rar.mult.toFixed(2)} Rarity)`;

      const perkTxt = rar.rank === 2 ? tpl.epicPerk : (rar.rank === 3 ? tpl.legPerk : (rar.rank >= 4 ? tpl.mythicPerk : ''));
      const perkHtml = perkTxt ? `<div class="insp-perk" style="color:${rar.color}">★ ${rar.name} PERK: ${perkTxt}</div>` : '';

      let deltaHtml = '';
      if (!eq) {
        const prev = window.HD_ENGINE.previewLoadoutWithGearUid(sel.uid);
        const dCp = window.HD_ENGINE.getCombatPower(prev) - window.HD_ENGINE.getCombatPower(loadout);
        const dAtk = prev.atk - loadout.atk;
        const dHp = prev.maxHp - loadout.maxHp;
        const dDef = prev.def - loadout.def;
        const dSpd = prev.spd - loadout.spd;
        const fmtD = (lbl, val) => val === 0 ? '' : `<span class="delta-chip ${val > 0 ? 'pos' : 'neg'}">${val > 0 ? '+' : ''}${val} ${lbl}</span>`;
        const chips = [fmtD('CP', dCp), fmtD('ATK', dAtk), fmtD('HP', dHp), fmtD('DEF', dDef), fmtD('SPD', dSpd)].filter(Boolean).join('');
        if (chips) deltaHtml = `<div class="insp-deltas">${chips}</div>`;
      }

      const gCost = window.HD_ENGINE.getSlotUpgradeCost(sel.slot);
      const canAffordEnh = !gCost.maxed && s.req >= gCost.req && (s.samples || 0) >= gCost.smp && (s.samplesRare || 0) >= (gCost.rare || 0) && (s.samplesSuper || 0) >= (gCost.super || 0);
      const enhParts = [gCost.req + 'R', gCost.smp > 0 ? gCost.smp + '🟢' : '', gCost.rare > 0 ? gCost.rare + '🟠' : '', gCost.super > 0 ? gCost.super + '🟣' : ''].filter(Boolean).join(' ');
      const canMerge = window.HD_ENGINE.canMergeGear(sel.uid);
      const nextRar = window.HD_DATA.RARITIES.find(r => r.rank === rar.rank + 1);

      const salvParts = [rar.salvageReq + 'R', rar.salvageSmp > 0 ? rar.salvageSmp + '🟢' : '', rar.salvageRare > 0 ? rar.salvageRare + '🟠' : '', rar.salvageSuper > 0 ? rar.salvageSuper + '🟣' : ''].filter(Boolean).join(' ');

      insp.innerHTML = `
        <div class="insp-text">
          <div class="insp-name">
            <span class="rar-chip" style="background:${rar.color};color:#0a0c10">${rar.name}</span>
            ${tpl.name}${slv > 0 ? ` <span class="gear-lv-pill">SLOT +${slv}</span>` : ''}
          </div>
          ${deltaHtml}
          <div class="insp-desc">${statLine}</div>
          ${perkHtml}
        </div>
        <div class="insp-actions gear-insp-actions">
          <button id="btn-armory-act" class="hw-btn sm ${eq ? 'success' : ''}" ${eq ? 'disabled' : ''}>${eq ? 'EQUIPPED' : 'EQUIP'}</button>
          <button id="btn-armory-enh" class="hw-btn sm enh-btn" ${canAffordEnh ? '' : 'disabled'} title="Upgrades entire ${sel.slot.toUpperCase()} slot (${gCost.tierHint})">${gCost.maxed ? 'SLOT MAX' : `UP +${slv + 1} (${enhParts})`}</button>
          ${nextRar ? `<button id="btn-armory-merge" class="hw-btn sm merge-btn" ${canMerge ? '' : 'disabled'} title="Fuse 3 ${rar.name} ${sel.slot}s into 1 ${nextRar.name}">⬆ MERGE → ${nextRar.short}</button>` : ''}
          ${!eq ? `<button id="btn-armory-salvage" class="hw-btn sm danger-btn" title="Salvage for ${salvParts}">SALVAGE (${salvParts})</button>` : ''}
        </div>
      `;

      $('btn-armory-act').addEventListener('click', () => {
        if (window.HD_ENGINE.equipGearUid(sel.uid)) {
          window.HD_AUDIO.playReady();
          renderArmory();
        }
      });
      $('btn-armory-enh').addEventListener('click', () => {
        if (window.HD_ENGINE.upgradeSlot(sel.slot)) {
          window.HD_AUDIO.playVictory();
          renderArmory();
        }
      });
      const mBtn = $('btn-armory-merge');
      if (mBtn) {
        mBtn.addEventListener('click', () => {
          const res = window.HD_ENGINE.mergeGear(sel.uid);
          if (res) {
            window.HD_AUDIO.playVictory();
            renderArmory();
          }
        });
      }
      const sBtn = $('btn-armory-salvage');
      if (sBtn) {
        sBtn.addEventListener('click', () => {
          if (window.HD_ENGINE.salvageGear(sel.uid)) {
            window.HD_AUDIO.playClick();
            selectedArmoryItem = null;
            renderArmory();
          }
        });
      }
      return;
    }

    // ==================== SKINS & STRATAGEMS TABS ====================
    const tabCfg = {
      skins:      { items: window.HD_DATA.SKINS,      owned: s.unlockedSkins,      eq: id => s.equippedSkin === id },
      stratagems: { items: window.HD_DATA.STRATAGEMS, owned: s.unlockedStratagems, eq: id => s.equippedStratagems.includes(id) }
    }[armoryTab] || { items: window.HD_DATA.SKINS, owned: s.unlockedSkins, eq: id => s.equippedSkin === id };

    const items = tabCfg.items;
    if (!selectedArmoryItem || !items.some(x => x.id === selectedArmoryItem)) {
      selectedArmoryItem = items[0].id;
    }

    grid.innerHTML = '';
    items.forEach(item => {
      const owned = tabCfg.owned.includes(item.id);
      const eq = tabCfg.eq(item.id);
      const tile = document.createElement('div');
      tile.className = 'inv-tile' + (eq ? ' equipped' : '') + (!owned ? ' locked' : '') + (selectedArmoryItem === item.id ? ' selected' : '');
      const visual = (item.spriteKey && assets[item.spriteKey])
        ? `<img class="inv-tile-sprite" src="${assets[item.spriteKey]}" alt="${item.name}" />`
        : ico(item.icon, item.color, 28);
      const smpDot = !owned ? (item.costSuper > 0 ? '🟣' : (item.costRare > 0 ? '🟠' : (item.costSmp > 0 ? '🟢' : ''))) : '';
      tile.innerHTML = `
        ${eq ? '<span class="inv-tile-badge">EQ</span>' : (!owned ? `<span class="inv-tile-badge cost">${item.costReq}${smpDot}</span>` : '')}${item.isSupport ? '<span class="inv-tile-badge sup-pip">SUP</span>' : ''}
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

    const metaLine = armoryTab === 'skins'
      ? `PASSIVE: ${sel.passiveDesc} | SKILL: ${sel.skillDesc}`
      : `PWR ${sel.power} · CHG ${sel.maxCharge}` + (sel.desc ? ` | ${sel.desc}` : '');

    const unlockCheck = !owned ? window.HD_ENGINE.canAffordUnlock(sel) : { ok: true, costLabel: '', reason: '' };
    const tierTagHtml = (!owned && sel.tierLabel)
      ? `<span class="insp-badge ${sel.tierLabel === 'EXPERT' ? 'keystone' : (sel.tierLabel === 'TACTICAL' ? 'hybrid' : '')}">${sel.tierLabel}</span>`
      : '';
    const buyText = unlockCheck.ok ? `BUY ${unlockCheck.costLabel}` : `${unlockCheck.costLabel} · ${unlockCheck.reason}`;
    const btnLabel = armoryTab === 'stratagems'
      ? (eq ? 'IN DECK' : (owned ? 'EQUIP' : buyText))
      : (eq ? 'EQUIPPED' : (owned ? 'EQUIP' : buyText));
    const disabled = (armoryTab !== 'stratagems' && eq) || (!owned && !unlockCheck.ok);

    let deltaHtml = '';
    if (armoryTab === 'skins' && !eq) {
      const prev = window.HD_ENGINE.previewLoadoutWith('skins', sel.id);
      const dCp = window.HD_ENGINE.getCombatPower(prev) - window.HD_ENGINE.getCombatPower(loadout);
      const dAtk = prev.atk - loadout.atk;
      const dHp = prev.maxHp - loadout.maxHp;
      const dSpd = prev.spd - loadout.spd;
      const fmtD = (lbl, val) => val === 0 ? '' : `<span class="delta-chip ${val > 0 ? 'pos' : 'neg'}">${val > 0 ? '+' : ''}${val} ${lbl}</span>`;
      const chips = [fmtD('CP', dCp), fmtD('ATK', dAtk), fmtD('HP', dHp), fmtD('SPD', dSpd)].filter(Boolean).join('');
      if (chips) deltaHtml = `<div class="insp-deltas">${chips}</div>`;
    }

    insp.innerHTML = `
      <div class="insp-text">
        <div class="insp-name">${ico(sel.icon, sel.color, 15)} ${sel.name} ${tierTagHtml}</div>
        ${deltaHtml}
        <div class="insp-desc">${metaLine}</div>
      </div>
      <div class="insp-actions">
        <button id="btn-armory-act" class="hw-btn sm ${eq ? 'success' : (owned ? 'secondary' : '')}" ${disabled ? 'disabled' : ''}>${btnLabel}</button>
      </div>
    `;
    $('btn-armory-act').addEventListener('click', () => {
      const ok = armoryTab === 'stratagems'
        ? window.HD_ENGINE.buyOrToggleStratagem(sel.id)
        : window.HD_ENGINE.buyOrEquip('skins', sel.id);
      if (ok) { window.HD_AUDIO.playReady(); renderArmory(); }
    });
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
      { x: 18.5, y: 29, text: 'PICK 1', wing: 'ballistics' },
      { x: 50,   y: 29, text: 'PICK 1', wing: 'orbital' },
      { x: 81.5, y: 29, text: 'PICK 1', wing: 'logistics' }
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
          : (node.choiceGroup ? (rank > 0 ? (active ? 'PICK 1 · ACTIVE' : 'PICK 1 · STANDBY') : 'PICK 1 FORK') : (node.kind === 'core' ? 'CORE' : node.branch.toUpperCase()))));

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
    if (!run || run.ended || run.phase !== 'adventure' || run.activeEvent || run.pendingRoute || run.pendingCamp || run.pendingExtraction) return;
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
      if (res && res.kind === 'route') {
        stopAutoMarch();
        if (window.HD_AUDIO.playSupplyDrop) window.HD_AUDIO.playSupplyDrop();
        openRouteModal();
        return;
      } else if (res && res.kind === 'roulette') {
        if (window.HD_AUDIO.playSupplyDrop) window.HD_AUDIO.playSupplyDrop();
        openRouletteModal();
        return;
      } else if (res && res.kind === 'event') {
        stopAutoMarch();
        if (window.HD_AUDIO.playSupplyDrop) window.HD_AUDIO.playSupplyDrop();
        if (window.HD_SPRITES.triggerSupplyDrop) window.HD_SPRITES.triggerSupplyDrop('event', res.event ? res.event.title : 'SUPPLY POD');
      } else if (res && res.kind === 'patrol') {
        if (window.HD_SPRITES.triggerEventOutcome) window.HD_SPRITES.triggerEventOutcome('loot', 'PATROL LOOT!');
      }
      if (res && res.leveled) {
        stopAutoMarch();
        checkLevelUpModal();
      } else if (res && res.kind === 'patrol') {
        scheduleAutoMarchIfReady();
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
      } else if (ev.type === 'supportFire') {
        if (ev.vfx === 'rail' || ev.vfx === 'arc') window.HD_AUDIO.playLaser();
        else if (ev.vfx === 'autocannon') window.HD_AUDIO.playExplosion();
        else window.HD_AUDIO.playShoot(!!ev.isCrit);
        if (window.HD_SPRITES.triggerSupportFire) window.HD_SPRITES.triggerSupportFire(ev);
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
    else if (res.vfx === 'sentryDeploy' || res.vfx === 'supportDrop') window.HD_AUDIO.playReady();
    else window.HD_AUDIO.playShoot(true);
    window.HD_SPRITES.triggerStratagemVfx(res.vfx, res.text, res.targets);
    if (res.tacticalEvents && res.tacticalEvents.length > 0) playCombatEvents(res.tacticalEvents);
  }

  function scheduleAutoCombatStep() {
    stopCombatLoop();
    const run = window.HD_ENGINE.getRun();
    if (!run || run.ended || run.phase !== 'combat') return;
    const save = window.HD_ENGINE.getSave();
    const isRpg = save.rpgTurnMode !== false;

    if (isRpg) {
      const nextActor = window.HD_ENGINE.peekNextCombatActor ? window.HD_ENGINE.peekNextCombatActor() : null;
      if (nextActor && nextActor.kind === 'player') {
        renderBattle();
        return;
      }
    }

    const spd = save.speed || 1;
    const delay = spd === 3 ? 165 : (spd === 2 ? 300 : 520);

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

  function executePlayerRpgAction(actionType) {
    const r = window.HD_ENGINE.getRun();
    if (!r || r.ended || r.phase !== 'combat' || r.pendingLevelUps > 0) return;
    const nextActor = window.HD_ENGINE.peekNextCombatActor ? window.HD_ENGINE.peekNextCombatActor() : null;
    if (!nextActor || nextActor.kind !== 'player') return;
    if (actionType === 'support') {
      if (!r.supportWeapon || (r.supportWeapon.ammo || 0) <= 0) return;
    }
    if (actionType === 'resupply') {
      if ((r.resupplyCd || 0) > 0) return;
    }
    if (typeof actionType === 'string' && actionType.startsWith('skill:')) {
      const skId = actionType.slice(6);
      const avail = window.HD_ENGINE.getAvailableRpgSkills ? window.HD_ENGINE.getAvailableRpgSkills() : [];
      const found = avail.find(s => s.id === skId && s.ready);
      if (!found) return;
    }
    stopCombatLoop();
    const step = window.HD_ENGINE.stepAutoCombat(actionType);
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
  }

  function handleBattleStim() {
    const r = window.HD_ENGINE.getRun();
    if (!r || r.ended || r.phase !== 'combat' || r.pendingLevelUps > 0) return;
    const res = window.HD_ENGINE.useBattleStim();
    if (!res || !res.ok) return;
    window.HD_AUDIO.playHeal();
    window.HD_SPRITES.triggerStratagemVfx('heal', `STIM +${res.healed} HP`, []);
    renderBattle();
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
      pauseCombatForModal();
      checkLevelUpModal();
    }
  }

  function handleWaveCleared() {
    stopCombatLoop();
    const res = window.HD_ENGINE.completeCurrentWave();
    if (!res || res.skipped) return;
    renderBattle();
    if (res.extractionPrompt) {
      stopAutoMarch();
      if (window.HD_AUDIO.playVictory) window.HD_AUDIO.playVictory();
      openExtractionModal();
      return;
    }
    if (res.holdoutNextWave) {
      if (window.HD_AUDIO.playBossAlarm) window.HD_AUDIO.playBossAlarm();
      if (window.HD_SPRITES.triggerBossEntrance) window.HD_SPRITES.triggerBossEntrance('PELICAN-1 ETA 30s · FINAL WAVE!', false);
      combatTimer = setTimeout(() => scheduleAutoCombatStep(), 760);
      return;
    }
    if (res.finished) {
      window.HD_AUDIO.playVictory();
      showResultModal(true);
      return;
    }
    window.HD_AUDIO.playReady();
    if (!checkLevelUpModal()) scheduleAutoMarchIfReady();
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
      $('wave-badge').textContent = run.holdoutActive
        ? `🚁 PELICAN-1 HOLDOUT · WAVE ${run.holdoutWave}/${run.holdoutMaxWaves || 2}`
        : ((run.mode === 'daily' ? `DAILY · ` : `STAGE ${run.stage.level} · `) + `DAY ${run.day}/${run.maxDays}`);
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
    const bpe = $('battle-planet-effect');
    if (bpe) {
      const pe = run && run.planetEffect;
      if (pe) {
        bpe.style.display = 'inline-flex';
        bpe.style.borderColor = pe.color;
        bpe.innerHTML = `<span style="color:${pe.color}">${pe.icon} ${pe.name}</span> <span style="opacity:.75">ⓘ</span>`;
      } else {
        bpe.style.display = 'none';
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
        if (alive.some(e => e.flying)) pills.push('<span class="et-pill cloak">✈ AIRBORNE (LOCK/RAPID)</span>');
        if (alive.some(e => e.regenPct > 0)) pills.push('<span class="et-pill regen">REPAIR (BURN STOPS)</span>');
        trBar.style.display = pills.length ? 'flex' : 'none';
        trBar.innerHTML = pills.slice(0, 3).join('') + (pills.length ? '<span class="et-pill intel-cue">? INTEL</span>' : '');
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

    const isRpgModeNow = s.rpgTurnMode !== false;
    $('mode-auto').classList.toggle('active', !isRpgModeNow && s.stratMode === 'auto');
    $('mode-tap').classList.toggle('active', isRpgModeNow || s.stratMode === 'tap');
    const modeToggleEl = $('mode-auto') ? $('mode-auto').parentElement : null;
    if (modeToggleEl) modeToggleEl.style.display = isRpgModeNow ? 'none' : 'inline-flex';
    $('btn-speed').textContent = `${s.speed || 1}×`;
    $('btn-speed').classList.toggle('fast', (s.speed || 1) >= 2);
    $('btn-speed').classList.toggle('turbo', (s.speed || 1) === 3);
    if ($('btn-rpg-mode')) {
      $('btn-rpg-mode').textContent = isRpgModeNow ? 'RPG' : 'AUTO';
      $('btn-rpg-mode').classList.toggle('active', isRpgModeNow);
    }

    // EXP & Rage Bar
    const expPct = Math.min(100, Math.round((run.exp / Math.max(1, run.expNext)) * 100));
    $('run-lv-badge').textContent = `LV.${run.level}`;
    $('run-exp-label').textContent = `EXP ${run.exp} / ${run.expNext}`;
    $('run-exp-fill').style.width = expPct + '%';
    $('run-skin-rage').textContent = `RAGE ${Math.round((run.rage / run.rageMax) * 100)}%`;

    // Capybara Go! Style: Update compact top BUILD button count (chosen skills live inside BUILD modal)
    const skRow = $('run-skills-row');
    const syns = window.HD_ENGINE.getActiveSynergies();
    const skKeys = Object.keys(run.runSkills);
    if ($('btn-battle-build')) {
      const totalLv = skKeys.reduce((acc, k) => acc + (run.runSkills[k] || 0), 0);
      $('btn-battle-build').textContent = totalLv > 0 ? `📊 SKILLS (${totalLv})` : '📊 BUILD';
    }
    if ($('btn-battle-mute') && window.HD_AUDIO && window.HD_AUDIO.isMuted) {
      $('btn-battle-mute').textContent = window.HD_AUDIO.isMuted() ? '🔇' : '🔊';
    }
    const swDef = run.supportWeapon && window.HD_ENGINE.getSupportWeaponDef
      ? window.HD_ENGINE.getSupportWeaponDef(run.supportWeapon.id)
      : null;
    if (swDef || skKeys.length > 0 || syns.length > 0) {
      const swAmmoTxt = run.supportWeapon ? ` · ${run.supportWeapon.ammo ?? 0}/${run.supportWeapon.maxAmmo ?? (swDef ? swDef.maxAmmo || 5 : 5)}` : '';
      const swHtml = swDef
        ? `<div class="run-sup-pill" style="border-color:${swDef.color};color:${swDef.color}" title="SUPPORT WEAPON: ${swDef.name} Lv.${run.supportWeapon.level} (${swAmmoTxt.trim()}) — ${swDef.desc}">${ico(swDef.icon, swDef.color, 13)}<span>SUP·${swDef.short} L${run.supportWeapon.level}${swAmmoTxt}</span></div>`
        : '';
      const synHtml = syns.map(sy =>
        `<div class="run-syn-pill" style="border-color:${sy.color};color:${sy.color}" title="${sy.name}: ${sy.desc}">${ico(sy.icon, sy.color, 13)}<span>${sy.name.split(' ')[0]}</span></div>`
      ).join('');
      const skHtml = skKeys.map(k => {
        const def = window.HD_DATA.LEVEL_UP_SKILLS.find(x => x.id === k);
        if (!def) return '';
        const rar = def.rarity === 'MYTHIC' ? 'mythic' : (def.rarity === 'SKILL' ? 'skill' : (def.rarity === 'RARE' ? 'rare' : 'common'));
        return `<div class="run-skill-tile rar-${rar}" title="${def.name} Lv.${run.runSkills[k]}: ${def.desc}">${ico(def.icon, def.color, 17)}<span class="rst-lv">L${run.runSkills[k]}</span></div>`;
      }).join('');
      skRow.innerHTML = `<button type="button" class="run-build-pill">📊 BUILD</button>` + swHtml + synHtml + skHtml;
    } else {
      skRow.innerHTML = `<button type="button" class="run-build-pill">📊 BUILD</button><span class="run-skill-empty">TAP BUILD FOR SYNERGIES &amp; DPS · EXP → SKILLS</span>`;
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
    const amBtn = $('btn-auto-march');
    if (amBtn) {
      amBtn.style.display = (!inCombat && !run.activeEvent) ? 'inline-flex' : 'none';
      amBtn.classList.toggle('active', !!s.autoMarch);
      amBtn.textContent = s.autoMarch ? '⏸ AUTO' : '⏩ AUTO';
    }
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

      const rpgBar = $('rpg-action-bar');
      if (rpgBar) {
        const isRpg = s.rpgTurnMode !== false;
        const nextA = window.HD_ENGINE.peekNextCombatActor ? window.HD_ENGINE.peekNextCombatActor() : null;
        const myTurn = !!(nextA && nextA.kind === 'player');
        rpgBar.style.display = isRpg ? 'grid' : 'none';
        rpgBar.classList.toggle('your-turn', myTurn);

        const pBtn = $('btn-rpg-primary');
        if (pBtn) {
          const wp = run.weapon || {};
          const apTag = wp.apLabel ? wp.apLabel[0] : 'L';
          const accPct = Math.round(((wp.acc || 0.90) + (lockedTgt ? 0.15 : 0)) * 100);
          pBtn.disabled = !myTurn;
          pBtn.innerHTML = myTurn ? `<span class="rpg-act-main">⚔ PRIMARY</span><span class="rpg-act-sub">${apTag}·AP · ${Math.min(99, accPct)}%</span>` : `<span class="rpg-act-main">⏳ WAIT</span><span class="rpg-act-sub">ENEMY TURN</span>`;
          pBtn.title = `${wp.name || 'Primary'} · ${wp.apLabel || 'LIGHT'} AP · ${Math.min(99, accPct)}% Accuracy`;
        }
        const supBtn = $('btn-rpg-support');
        if (supBtn) {
          const sw = run.supportWeapon;
          const swD = sw && window.HD_ENGINE.getSupportWeaponDef ? window.HD_ENGINE.getSupportWeaponDef(sw.id) : null;
          const ammo = sw ? (sw.ammo || 0) : 0;
          const maxAmmo = sw ? (sw.maxAmmo || (swD ? swD.maxAmmo || 5 : 5)) : 0;
          const sAp = swD && swD.apLabel ? swD.apLabel[0] : 'M';
          const sAcc = swD ? Math.min(99, Math.round(((swD.acc || 0.85) + (lockedTgt ? 0.15 : 0)) * 100)) : 85;
          supBtn.disabled = !myTurn || !sw || ammo <= 0;
          supBtn.innerHTML = sw ? `<span class="rpg-act-main">🔥 ${swD ? swD.short : 'SUP'}</span><span class="rpg-act-sub">${sAp}·AP · ${ammo}/${maxAmmo}</span>` : `<span class="rpg-act-main">🔥 SUPPORT</span><span class="rpg-act-sub">NONE</span>`;
          if (swD) supBtn.title = `${swD.name} · ${swD.apLabel || 'MED'} AP · ${sAcc}% Accuracy · ${ammo}/${maxAmmo} Ammo`;
        }
        const skTray = $('rpg-skill-tray');
        if (skTray && window.HD_ENGINE.getAvailableRpgSkills) {
          const rSkills = isRpg ? window.HD_ENGINE.getAvailableRpgSkills() : [];
          if (rSkills.length > 0) {
            skTray.style.display = 'flex';
            skTray.innerHTML = rSkills.map(sk => `
              <button type="button" class="rpg-sk-chip${sk.isUlt ? ' ult' : ''}" data-skact="skill:${sk.id}" style="--sk-col:${sk.color}" ${(!myTurn || !sk.ready) ? 'disabled' : ''} title="${sk.name} · ${sk.apLabel} AP · ${Math.round(sk.acc * 100)}% ACC">
                ⚡ ${sk.short}[${sk.apLabel[0]}]${sk.cd > 0 ? ` (${sk.cd}T)` : ''}
              </button>
            `).join('');
            skTray.querySelectorAll('.rpg-sk-chip').forEach(btn => {
              btn.addEventListener('click', () => executePlayerRpgAction(btn.dataset.skact));
            });
          } else {
            skTray.style.display = 'none';
          }
        }
        const stimBtn = $('btn-rpg-stim');
        if (stimBtn) {
          const stims = run.stims ?? 0;
          const maxStims = run.maxStims ?? 4;
          const needHeal = run.hp < run.maxHp || (run.acidStacks || 0) > 0 || !!run.stimInfusion;
          stimBtn.disabled = stims <= 0 || !needHeal;
          stimBtn.innerHTML = `<span class="rpg-act-main">💉 STIM</span><span class="rpg-act-sub">${stims}/${maxStims} FREE</span>`;
        }
        const resBtn = $('btn-rpg-resupply');
        if (resBtn) {
          const rCd = run.resupplyCd || 0;
          const swCur = run.supportWeapon;
          const ammoFull = !swCur || (swCur.ammo ?? 0) >= (swCur.maxAmmo ?? 6);
          const stimFull = (run.stims ?? 0) >= (run.maxStims ?? 4);
          const allFull = ammoFull && stimFull;
          resBtn.disabled = !myTurn || rCd > 0 || allFull;
          resBtn.innerHTML = rCd > 0
            ? `<span class="rpg-act-main">📦 SUPPLY</span><span class="rpg-act-sub">CD ${rCd}T</span>`
            : (allFull
              ? `<span class="rpg-act-main">📦 SUPPLY</span><span class="rpg-act-sub">FULL</span>`
              : `<span class="rpg-act-main">📦 SUPPLY</span><span class="rpg-act-sub">+2A/+1S</span>`);
        }
      }

      const sGrid = $('strat-grid');
      sGrid.innerHTML = '';
      run.stratagems.forEach((slot, idx) => {
        const usesLeft = typeof slot.usesLeft === 'number' ? slot.usesLeft : (slot.def.maxUses || 3);
        const maxUses = typeof slot.maxUses === 'number' ? slot.maxUses : (slot.def.maxUses || 3);
        const depleted = usesLeft <= 0;
        const pct = depleted ? 0 : Math.min(100, Math.round((slot.charge / slot.def.maxCharge) * 100));
        const ready = !depleted && slot.charge >= slot.def.maxCharge;
        const el = document.createElement('div');
        el.className = 'strat-slot' + (depleted ? ' depleted' : (ready ? ' ready' : ''));
        el.innerHTML = `
          <div class="strat-charge-bg" style="height:${pct}%"></div>
          <span class="strat-uses-badge${depleted ? ' empty' : ''}">${usesLeft}/${maxUses}</span>
          <div class="strat-inner">
            <div>${ico(slot.def.icon, depleted ? '#64748b' : slot.def.color, 18)}</div>
            <div class="strat-name">${slot.def.short}</div>
            <div class="strat-gauge"><div class="strat-gauge-fill" style="width:${pct}%"></div></div>
          </div>
        `;
        if (!depleted) el.addEventListener('click', () => handleStratagemTap(idx));
        sGrid.appendChild(el);
      });
      for (let eIdx = run.stratagems.length; eIdx < 4; eIdx++) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'strat-slot empty';
        emptyEl.innerHTML = `<div class="strat-inner"><div class="strat-empty-plus">+</div><div class="strat-name">EMPTY</div></div>`;
        sGrid.appendChild(emptyEl);
      }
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
              else if (eff.includes('seaf') || eff.includes('rover') || eff.includes('dog') || eff.includes('support')) vKind = 'ally';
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


  function buildDamageChartHtml(dmgStats) {
    const ds = dmgStats || { primary: 0, support: 0, stratagem: 0, skills: 0, allies: 0, maxHit: 0, hits: 0, crits: 0, dmgTaken: 0 };
    const total = ds.primary + ds.support + ds.stratagem + ds.skills + ds.allies;
    if (total <= 0) return '<div class="dmg-empty">No combat damage dealt yet.</div>';
    const rows = [
      { label: 'PRIMARY', val: ds.primary, color: '#ffe81f' },
      { label: 'SUPPORT', val: ds.support, color: '#38bdf8' },
      { label: 'STRATAGEMS', val: ds.stratagem, color: '#fb923c' },
      { label: 'SKILLS / DOT', val: ds.skills, color: '#c084fc' },
      { label: 'ALLIES / PODS', val: ds.allies, color: '#34d399' },
    ].filter(r => r.val > 0).sort((a, b) => b.val - a.val);
    const critRate = ds.hits > 0 ? Math.round((ds.crits / ds.hits) * 100) : 0;
    return `
      <div class="dmg-chart-head">
        <span>DAMAGE TELEMETRY</span>
        <strong>${total.toLocaleString()} DMG · MAX ${ds.maxHit} · CRIT ${critRate}%</strong>
      </div>
      ${rows.map(r => {
        const pct = Math.max(2, Math.round((r.val / total) * 100));
        return `<div class="dmg-bar-row">
          <span class="dmg-bar-lbl">${r.label}</span>
          <div class="dmg-bar-track"><div class="dmg-bar-fill" style="width:${pct}%;background:${r.color}"></div></div>
          <span class="dmg-bar-val">${r.val.toLocaleString()} <small>${pct}%</small></span>
        </div>`;
      }).join('')}
    `;
  }

  let modalPausedCombat = false;
  function pauseCombatForModal() {
    const run = window.HD_ENGINE.getRun();
    if (run && run.phase === 'combat' && !run.ended && combatTimer) {
      stopCombatLoop();
      modalPausedCombat = true;
    }
  }
  function resumeCombatAfterModal() {
    if (modalPausedCombat) {
      modalPausedCombat = false;
      const run = window.HD_ENGINE.getRun();
      if (run && run.phase === 'combat' && !run.ended && !$('modal-draft').classList.contains('open')) {
        scheduleAutoCombatStep();
      }
    }
  }

  function openBuildModal() {
    const run = window.HD_ENGINE.getRun();
    if (!run) return;
    pauseCombatForModal();
    window.HD_AUDIO.playClick();
    const box = $('build-modal-content');
    const syns = window.HD_ENGINE.getSynergyProgress ? window.HD_ENGINE.getSynergyProgress() : [];
    const swDef = run.supportWeapon && window.HD_ENGINE.getSupportWeaponDef ? window.HD_ENGINE.getSupportWeaponDef(run.supportWeapon.id) : null;
    const skKeys = Object.keys(run.runSkills || {});
    const caps = run.eventCaps || { atk: 0, spd: 0, strat: 0 };

    const synHtml = syns.map(sy => `
      <div class="syn-prog-card ${sy.active ? 'active' : ''}" style="border-color:${sy.active ? sy.color : 'rgba(255,255,255,0.12)'}">
        <div class="syn-prog-top">
          <span style="color:${sy.color};font-weight:900">${sy.name}</span>
          <span class="syn-prog-count ${sy.active ? 'done' : ''}">${sy.active ? 'ACTIVE ★' : `${sy.ownedCount}/${sy.totalReq}`}</span>
        </div>
        <div class="syn-prog-desc">${sy.desc}</div>
        ${!sy.active && sy.missingNames.length ? `<div class="syn-prog-need">Need: ${sy.missingNames.join(' + ')}</div>` : ''}
      </div>
    `).join('');

    const swHtml = swDef
      ? `<div class="build-item-row" style="border-left:3px solid ${swDef.color}">
           <div class="build-item-head"><strong style="color:${swDef.color}">SUP · ${swDef.name} (LV.${run.supportWeapon.level}/3)</strong></div>
           <div class="build-item-desc">${swDef.desc}</div>
         </div>`
      : `<div class="build-empty-note">No Support Weapon deployed yet. Call a blue SUP Stratagem Pod or find one in Field Events!</div>`;

    const skHtml = skKeys.length
      ? `<div class="build-skill-grid">` + skKeys.map(k => {
          const def = window.HD_DATA.LEVEL_UP_SKILLS.find(x => x.id === k);
          if (!def) return '';
          const rar = def.rarity === 'MYTHIC' ? 'mythic' : (def.rarity === 'SKILL' ? 'skill' : (def.rarity === 'RARE' ? 'rare' : 'common'));
          return `<div class="build-skill-card rar-${rar}">
            <div class="build-skill-ico">${ico(def.icon, def.color, 18)}<span class="build-skill-lv">L${run.runSkills[k]}</span></div>
            <div class="build-skill-copy">
              <div class="build-skill-name" style="color:${def.color}">${def.name}</div>
              <div class="build-skill-desc">${def.desc}</div>
            </div>
          </div>`;
        }).join('') + `</div>`
      : `<div class="build-empty-note">No Level-Up skills drafted yet. Gain EXP to draft tactical skills!</div>`;

    box.innerHTML = `
      <div class="build-sec">
        <div class="build-sec-title">CHOSEN SKILLS (${skKeys.reduce((a, k) => a + (run.runSkills[k] || 0), 0)})</div>
        ${skHtml}
      </div>
      <div class="build-sec">${buildDamageChartHtml(run.dmgStats)}</div>
      <div class="build-sec">
        <div class="build-sec-title">EVENT BUFF CAPS (THIS RUN)</div>
        <div class="cap-pill-row">
          <span class="cap-pill">ATK +${Math.round((caps.atk || 0) * 100)}%/60%</span>
          <span class="cap-pill">SPD +${Math.round(caps.spd || 0)}/45</span>
          <span class="cap-pill">STRAT +${Math.round((caps.strat || 0) * 100)}%/45%</span>
        </div>
      </div>
      <div class="build-sec">
        <div class="build-sec-title">BUILD SYNERGIES (DRAFT MATCHING SKILLS)</div>
        <div class="syn-prog-grid">${synHtml}</div>
      </div>
      <div class="build-sec">
        <div class="build-sec-title">SUPPORT WEAPON</div>
        ${swHtml}
      </div>

    `;
    $('modal-build').classList.add('open');
  }

  function openEnemyIntelModal() {
    const run = window.HD_ENGINE.getRun();
    if (!run || !run.enemies) return;
    const guides = window.HD_ENGINE.getEnemyTraitGuide ? window.HD_ENGINE.getEnemyTraitGuide(run.enemies) : [];
    if (guides.length === 0) return;
    pauseCombatForModal();
    window.HD_AUDIO.playClick();
    $('intel-modal-title').textContent = 'HOSTILE TACTICAL INTEL';
    $('intel-modal-sub').textContent = 'Active enemy traits & how to counter them:';
    $('intel-modal-content').innerHTML = guides.map(g => `
      <div class="intel-card" style="border-left:3px solid ${g.color}">
        <div class="intel-card-title" style="color:${g.color}">${g.title}</div>
        <div class="intel-card-eff">${g.effect}</div>
        <div class="intel-card-ctr"><strong>COUNTER:</strong> ${g.counter}</div>
      </div>
    `).join('');
    $('modal-intel').classList.add('open');
  }

  function openPlanetEffectModal(stageOpt) {
    const gmode = window.HD_ENGINE.getGameMode();
    const stg = stageOpt || (gmode === 'daily'
      ? window.HD_ENGINE.getDailyInfo().stage
      : (window.HD_DATA.STAGES[hubStageIdx] || window.HD_DATA.STAGES[0]));
    const pe = window.HD_ENGINE.getPlanetEffect(stg);
    if (!pe) return;
    if (stageOpt) pauseCombatForModal();
    window.HD_AUDIO.playClick();
    $('intel-modal-title').textContent = `${pe.icon} ${pe.name}`;
    $('intel-modal-sub').textContent = `PLANET: ${stg.name.toUpperCase()} (${stg.faction})`;
    $('intel-modal-content').innerHTML = `
      <div class="pe-card" style="border-color:${pe.color}55;">
        <div class="pe-row-lbl" style="color:#f87171;">⚠ ENVIRONMENTAL HAZARD</div>
        <div class="pe-row-txt">${pe.hazard}</div>
      </div>
      <div class="pe-card" style="border-color:${pe.color}55;">
        <div class="pe-row-lbl" style="color:#34d399;">⚡ TACTICAL ADVANTAGE</div>
        <div class="pe-row-txt">${pe.buff}</div>
      </div>
      <div class="pe-card" style="border-color:${pe.color}55;">
        <div class="pe-row-lbl" style="color:#ffe81f;">🛡 RECOMMENDED COUNTERPLAY</div>
        <div class="pe-row-txt">${pe.counter}</div>
      </div>
    `;
    $('modal-intel').classList.add('open');
  }

  function openFieldGuideModal() {
    window.HD_AUDIO.playClick();
    $('intel-modal-title').textContent = 'HELLDIVER FIELD GUIDE';
    $('intel-modal-sub').textContent = 'Essential tactics for Cadets & Veterans';
    $('intel-modal-content').innerHTML = `
      <div class="intel-card" style="border-left:3px solid #ffe81f">
        <div class="intel-card-title" style="color:#ffe81f">1. EXPLORE &amp; AUTO-MARCH</div>
        <div class="intel-card-eff">Tap <strong>NEXT DAY</strong> to advance or toggle <strong>⏩ AUTO</strong> to breeze through safe days. AUTO pauses automatically on 2-Choice Events, Level-Ups, and Combat.</div>
      </div>
      <div class="intel-card" style="border-left:3px solid #ef4444">
        <div class="intel-card-title" style="color:#ef4444">2. DIVE &amp; TARGET LOCK</div>
        <div class="intel-card-eff">Tap any enemy on the battlefield (or <strong>LOCK</strong>) to focus fire. When an enemy flashes <strong>⚠ CHARGING</strong> or stacks <strong>ACID</strong>, tap <strong>⚠ DIVE!</strong> for 50% DR, Shield, Acid Purge &amp; Counter-Shot.</div>
      </div>
      <div class="intel-card" style="border-left:3px solid #38bdf8">
        <div class="intel-card-title" style="color:#38bdf8">3. SUPPORT WEAPONS &amp; SYNERGIES</div>
        <div class="intel-card-eff">Call blue <strong>SUP</strong> Stratagem Pods (like MG-43) or find Crashed Pods in Events to equip heavy Support Weapons (Lv.1→3). Tap <strong>📊 BUILD</strong> anytime in-run to check Synergy recipes &amp; live DPS!</div>
      </div>
      <div class="intel-card" style="border-left:3px solid #34d399">
        <div class="intel-card-title" style="color:#34d399">4. SAMPLES &amp; CRATE PROGRESSION</div>
        <div class="intel-card-eff">🟢 Common drops everywhere · 🟠 Rare drops in <strong>Stage 3+ / HARD+</strong> · 🟣 Super drops in <strong>Stage 6+ / Stage 3+ HELLDIVE</strong>. Open Supply Crates in Armory and merge 3 identical items into a higher tier!</div>
      </div>
    `;
    $('modal-intel').classList.add('open');
  }

  function openRouteModal() {
    const run = window.HD_ENGINE.getRun();
    if (!run || !run.pendingRoute) return;
    const fork = run.pendingRoute;
    const hpPct = Math.round((run.hp / Math.max(1, run.maxHp)) * 100);
    $('route-modal-title').textContent = '🔀 TACTICAL ROUTE FORK';
    $('route-modal-sub').textContent = `Day ${run.day}: High-risk raid for rare loot or safe SEAF camp?`;
    $('route-status-bar').innerHTML = `
      <span class="rs-hp${hpPct < 55 ? ' low' : ''}">HP ${run.hp}/${run.maxHp} (${hpPct}%)</span>
      <span>SHD +${run.shield}</span>
      <span>LVL ${run.level}</span>
    `;
    const smpTxt = `+${fork.rareBonus}🟠` + (fork.superBonus > 0 ? ` +${fork.superBonus}🟣` : '');
    $('route-modal-content').innerHTML = `
      <button type="button" id="btn-route-raid" class="route-card danger">
        <div class="rc-badge">HIGH RISK · FORCED ELITE WAVE</div>
        <div class="rc-title">${fork.raidTitle}</div>
        <div class="rc-desc">${fork.raidDesc}</div>
        <div class="rc-loot">GUARANTEED: ${smpTxt} · +1 SKILL DRAFT · +${fork.reqBonus} REQ</div>
      </button>
      <button type="button" id="btn-route-camp" class="route-card safe">
        <div class="rc-badge">SAFE ROUTE · ZERO COMBAT</div>
        <div class="rc-title">${fork.campTitle}</div>
        <div class="rc-desc">${fork.campDesc}</div>
        <div class="rc-loot" style="color:#6ee7b7;">CHOOSE 1: HEAL 40% · STAR-UP SKILL · OR +10% ATK BUFF</div>
      </button>
    `;
    $('btn-route-raid').addEventListener('click', () => {
      window.HD_AUDIO.playClick();
      $('modal-route').classList.remove('open');
      const res = window.HD_ENGINE.chooseRouteBranch('raid');
      renderBattle();
      if (res && res.kind === 'combat') {
        if (window.HD_AUDIO.playBossAlarm) window.HD_AUDIO.playBossAlarm();
        if (window.HD_SPRITES.triggerBossEntrance) window.HD_SPRITES.triggerBossEntrance(res.title || 'ELITE RAID', true);
        combatTimer = setTimeout(() => scheduleAutoCombatStep(), 720);
      }
    });
    $('btn-route-camp').addEventListener('click', () => {
      window.HD_AUDIO.playReady();
      window.HD_ENGINE.chooseRouteBranch('camp');
      openCampModal();
    });
    $('modal-route').classList.add('open');
  }

  function openCampModal() {
    const run = window.HD_ENGINE.getRun();
    if (!run || !run.pendingCamp) return;
    const s = window.HD_ENGINE.getSave();
    const cost = run.pendingCamp.reqCost || 50;
    const availReq = (run.earnedReq || 0) + (s.req || 0);
    const hpPct = Math.round((run.hp / Math.max(1, run.maxHp)) * 100);
    const healAmt = Math.round(run.maxHp * 0.40);
    const ownedSkills = Object.keys(run.runSkills || {}).filter(k => (run.runSkills[k] || 0) > 0);

    $('route-modal-title').textContent = '🛠️ SEAF FIELD CAMP';
    $('route-modal-sub').textContent = 'Safe zone secured. Pick 1 tactical service before advancing:';
    $('route-status-bar').innerHTML = `
      <span class="rs-hp${hpPct < 55 ? ' low' : ''}">HP ${run.hp}/${run.maxHp} (${hpPct}%)</span>
      <span>SHD +${run.shield}</span>
      <span>REQ ${availReq}</span>
    `;
    const upgDesc = ownedSkills.length > 0
      ? `Upgrade 1 of your ${ownedSkills.length} active run skills by +1 Level immediately.`
      : 'No skills learned yet — claim 1 Free Skill Draft instead!';

    $('route-modal-content').innerHTML = `
      <button type="button" id="btn-camp-heal" class="route-card safe">
        <div class="rc-badge">RECOVERY</div>
        <div class="rc-title">🩹 FIELD MEDBAY</div>
        <div class="rc-desc">Restore <strong>+${healAmt} HP (40%)</strong>, <strong>+25 Shield</strong>, <strong>+3 Support Ammo &amp; +1 Stim</strong>.</div>
      </button>
      <div class="route-card tactical" id="camp-upg-card">
        <div class="rc-badge">STAR-UP</div>
        <div class="rc-title">⬆️ UPGRADE EXISTING SKILL</div>
        <div class="rc-desc">${upgDesc}</div>
        <div id="camp-skill-picker" class="camp-skill-picker"></div>
      </div>
      <button type="button" id="btn-camp-buff" class="route-card gold" ${availReq < cost ? 'disabled' : ''}>
        <div class="rc-badge">REQUISITION · ${cost} REQ</div>
        <div class="rc-title">⚡ ORDNANCE OVERCLOCK</div>
        <div class="rc-desc">Spend ${cost} REQ for <strong>+10% ATK &amp; +12% Stratagem Power</strong> for the rest of this run.</div>
      </button>
    `;

    $('btn-camp-heal').addEventListener('click', () => {
      window.HD_AUDIO.playHeal();
      const res = window.HD_ENGINE.chooseCampOption('heal');
      $('modal-route').classList.remove('open');
      renderBattle();
      if (window.HD_SPRITES.triggerEventOutcome && res) window.HD_SPRITES.triggerEventOutcome('heal', res.text);
      scheduleAutoMarchIfReady();
    });

    const picker = $('camp-skill-picker');
    if (ownedSkills.length === 0) {
      picker.innerHTML = `<button type="button" class="camp-skill-btn" id="btn-camp-free-draft">🎁 CLAIM FREE DRAFT<span>Pick 1 new skill</span></button>`;
      $('btn-camp-free-draft').addEventListener('click', () => {
        window.HD_AUDIO.playReady();
        window.HD_ENGINE.chooseCampOption('upgrade');
        $('modal-route').classList.remove('open');
        renderBattle();
        checkLevelUpModal();
      });
    } else {
      ownedSkills.slice(0, 6).forEach(skId => {
        const def = (window.HD_DATA.LEVEL_UP_SKILLS || []).find(x => x.id === skId);
        const lv = run.runSkills[skId] || 1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'camp-skill-btn';
        btn.innerHTML = `${def ? def.name : skId}<span>Lv.${lv} → Lv.${lv + 1}</span>`;
        btn.addEventListener('click', () => {
          window.HD_AUDIO.playReady();
          const res = window.HD_ENGINE.chooseCampOption('upgrade', skId);
          $('modal-route').classList.remove('open');
          renderBattle();
          if (window.HD_SPRITES.triggerEventOutcome && res) window.HD_SPRITES.triggerEventOutcome('atk', res.text);
          scheduleAutoMarchIfReady();
        });
        picker.appendChild(btn);
      });
    }

    $('btn-camp-buff').addEventListener('click', () => {
      if (availReq < cost) return;
      window.HD_AUDIO.playReady();
      const res = window.HD_ENGINE.chooseCampOption('req_buff');
      if (!res || !res.ok) return;
      $('modal-route').classList.remove('open');
      renderBattle();
      if (window.HD_SPRITES.triggerEventOutcome) window.HD_SPRITES.triggerEventOutcome('atk', res.text);
      scheduleAutoMarchIfReady();
    });

    $('modal-route').classList.add('open');
  }

  function openExtractionModal() {
    const run = window.HD_ENGINE.getRun();
    if (!run || !run.pendingExtraction) return;
    const hpPct = Math.round((run.hp / Math.max(1, run.maxHp)) * 100);
    const highTier = (run.stage.level >= 4) || run.mode === 'daily' || (run.difficulty && run.difficulty.id !== 'cadet');
    const crateLabel = highTier ? '1🎁 SUPER CRATE' : '1📦 SUPPLY CRATE';
    $('extract-stakes-box').innerHTML = `
      <div class="extract-stakes-row"><span>CURRENT HEALTH:</span><span style="color:${hpPct < 50 ? '#f87171' : '#34d399'}">${run.hp}/${run.maxHp} (${hpPct}%) · SHD +${run.shield}</span></div>
      <div class="extract-stakes-row"><span>SAMPLES ON BOARD:</span><span>${run.earnedSamples}🟢 ${(run.earnedRare || 0) > 0 ? `+ ${run.earnedRare}🟠 ` : ''}${(run.earnedSuper || 0) > 0 ? `+ ${run.earnedSuper}🟣` : ''}</span></div>
      <div class="extract-stakes-row"><span>HOLDOUT JACKPOT:</span><span style="color:#ffe81f">2× ALL STAGE SAMPLES + ${crateLabel}</span></div>
    `;
    $('modal-extract').classList.add('open');
  }

  function handleExtractionChoice(holdout) {
    $('modal-extract').classList.remove('open');
    const res = window.HD_ENGINE.chooseExtraction(holdout);
    renderBattle();
    if (!res) return;
    if (res.finished) {
      window.HD_AUDIO.playVictory();
      showResultModal(true);
    } else if (res.kind === 'holdout') {
      if (window.HD_AUDIO.playBossAlarm) window.HD_AUDIO.playBossAlarm();
      if (window.HD_SPRITES.triggerBossEntrance) window.HD_SPRITES.triggerBossEntrance('PELICAN-1 INBOUND · HOLDOUT 1/2!', false);
      combatTimer = setTimeout(() => scheduleAutoCombatStep(), 760);
    }
  }

  function showResultModal(victory) {
    stopCombatLoop();
    const run = window.HD_ENGINE.getRun();
    if (!victory) window.HD_AUDIO.playDefeat();

    const titleTxt = victory
      ? (run.holdoutSuccess ? ` PELICAN-1 EXTRACTED! (2×)` : ` STAGE ${run.stage.level} CLEARED!`)
      : (run.holdoutFailed ? ' PELICAN-1 HOLDOUT FAILED' : ' HELLDIVER KIA');
    $('result-title').innerHTML = (victory ? ico('skull', '#ffe81f', 18) : ico('skull', '#ef4444', 18)) + titleTxt;
    $('result-title').style.color = victory ? 'var(--se-gold)' : 'var(--se-red)';
    $('result-sub').textContent = victory
      ? (run.holdoutSuccess
          ? `Held the LZ through 2 reinforcement waves! ALL Samples DOUBLED + Bonus ${run.holdoutBonusCrate === 'super' ? '🎁 Super Crate' : '📦 Supply Crate'}!`
          : `${run.stage.name} liberated! Next stage unlocked & rewards secured.`)
      : (run.holdoutFailed
          ? `Overwhelmed during Pelican-1 Holdout Wave ${run.holdoutWave}/2 — Emergency evac lost 50% of earned Samples.`
          : `Reached Day ${run.day}/${run.maxDays} (LV.${run.level}). Upgrade Skins, Gear & Modules!`);

    const holdoutBanner = run.holdoutSuccess
      ? `<div class="result-holdout-banner win">🚁 PELICAN-1 HOLDOUT VICTORY · 2× SAMPLES &amp; +1 BONUS ${run.holdoutBonusCrate === 'super' ? '🎁 SUPER CRATE' : '📦 CRATE'}!</div>`
      : (run.holdoutFailed && run.holdoutSamplesLost
          ? `<div class="result-holdout-banner fail">⚠ HOLDOUT WIPE · -50% SAMPLES LOST (-${run.holdoutSamplesLost.common}🟢${run.holdoutSamplesLost.rare ? ` -${run.holdoutSamplesLost.rare}🟠` : ''}${run.holdoutSamplesLost.super ? ` -${run.holdoutSamplesLost.super}🟣` : ''})</div>`
          : '');
    $('result-stats').innerHTML = holdoutBanner + `
      <div class="result-row"><span>OPERATION:</span><strong>${run.mode === 'endless' ? `ENDLESS WAVE ${run.endlessWave}` : (run.mode === 'daily' ? `DAILY OP (${run.mutator.name})` : `STAGE ${run.stage.level} (${run.stage.name})`)}</strong></div>
      <div class="result-row"><span>SKIN USED:</span><strong>${run.skin.name}</strong></div>
      <div class="result-row"><span>RUN LEVEL:</span><strong>LV.${run.level}</strong></div>
      <div class="result-row"><span>REQ EARNED:</span><strong>+${run.earnedReq} REQ</strong></div>
      <div class="result-row"><span>SAMPLES EARNED:</span><strong>+${run.earnedSamples}🟢${(run.earnedRare || 0) > 0 ? `  +${run.earnedRare}🟠` : ''}${(run.earnedSuper || 0) > 0 ? `  +${run.earnedSuper}🟣` : ''}</strong></div>
      ${((run.earnedBoxesStd || 0) + (run.earnedBoxesSuper || 0)) > 0 ? `<div class="result-row crate-res-row"><span>SUPPLY CRATES:</span><strong>${(run.earnedBoxesStd || 0) > 0 ? `+${run.earnedBoxesStd}📦 ` : ''}${(run.earnedBoxesSuper || 0) > 0 ? `+${run.earnedBoxesSuper}🎁` : ''}</strong></div>` : ''}
    `;
    if ($('result-dmg-chart')) {
      $('result-dmg-chart').innerHTML = buildDamageChartHtml(run.dmgStats);
    }
    const coachEl = $('result-coach');
    if (coachEl && window.HD_ENGINE.getPostRunCoach) {
      const coach = window.HD_ENGINE.getPostRunCoach(victory);
      if (coach.tips.length > 0) {
        coachEl.style.display = 'block';
        coachEl.innerHTML = `
          <div class="coach-title">${victory ? 'NEXT OBJECTIVE' : 'TACTICAL DEBRIEF'}</div>
          ${coach.tips.map(t => `<div class="coach-tip">• ${t}</div>`).join('')}
          ${coach.action ? `<button type="button" id="btn-coach-action" class="hw-btn sm coach-action-btn">${coach.action.label}</button>` : ''}
        `;
        const cBtn = $('btn-coach-action');
        if (cBtn && coach.action) {
          cBtn.addEventListener('click', () => {
            window.HD_AUDIO.playClick();
            $('modal-result').classList.remove('open');
            if (coach.action.nav === 'armory' && coach.action.subtab) {
              armoryTab = coach.action.subtab;
              document.querySelectorAll('.sub-tab').forEach(b => b.classList.toggle('active', b.dataset.armory === armoryTab));
            }
            switchScreen(coach.action.nav);
          });
        }
      } else {
        coachEl.style.display = 'none';
      }
    }
    if ($('btn-result-crates')) {
      const totWon = (run.earnedBoxesStd || 0) + (run.earnedBoxesSuper || 0);
      $('btn-result-crates').style.display = totWon > 0 ? 'inline-flex' : 'none';
      $('btn-result-crates').textContent = `📦 OPEN SUPPLY CRATES (${totWon} NEW!)`;
    }
    $('btn-result-again').textContent = victory ? 'NEXT / REPLAY ▶' : 'RETRY STAGE';
    $('modal-result').classList.add('open');
    updateHeader();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { switchScreen };
})();
