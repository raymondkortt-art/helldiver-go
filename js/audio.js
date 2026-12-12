// Helldiver_Dice v0.1.0 — 8-Bit Chiptune Web Audio SFX Engine

window.HD_AUDIO = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'square', vol = 0.08, slideTo = null, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function noise(dur, vol = 0.12, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufSize = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    setMuted(m) { muted = !!m; },
    isMuted() { return muted; },

    playRoll() {
      for (let i = 0; i < 4; i++) {
        tone(220 + Math.random() * 260, 0.045, 'square', 0.06, 120, i * 0.045);
      }
    },
    playLock(held) {
      tone(held ? 560 : 340, 0.05, 'square', 0.06, held ? 780 : 220);
    },
    playClick() {
      tone(440, 0.04, 'triangle', 0.06, 520);
    },
    playShoot(isCrit) {
      tone(isCrit ? 640 : 480, 0.09, 'sawtooth', 0.08, 120, 0);
      noise(0.07, 0.07, 0.02);
      if (isCrit) {
        tone(880, 0.12, 'square', 0.08, 1180, 0.06);
      }
    },
    playExplosion() {
      tone(160, 0.35, 'sawtooth', 0.14, 32, 0);
      noise(0.38, 0.18, 0.02);
    },
    playLaser() {
      tone(920, 0.28, 'sawtooth', 0.09, 260, 0);
      tone(660, 0.28, 'square', 0.06, 190, 0.04);
    },
    playHeal() {
      tone(440, 0.08, 'triangle', 0.08, 554, 0);
      tone(554, 0.08, 'triangle', 0.08, 659, 0.08);
      tone(659, 0.14, 'triangle', 0.08, 880, 0.16);
    },
    playEnemyHit() {
      tone(140, 0.14, 'sawtooth', 0.11, 55, 0);
      noise(0.11, 0.1, 0);
    },
    playReady() {
      tone(523, 0.07, 'square', 0.07, null, 0);
      tone(784, 0.11, 'square', 0.07, null, 0.07);
    },
    playVictory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.16, 'square', 0.08, null, i * 0.11));
    },
    playDefeat() {
      const notes = [330, 293, 246, 185];
      notes.forEach((n, i) => tone(n, 0.2, 'sawtooth', 0.09, null, i * 0.14));
    },
    playHellpodDrop() {
      // Orbital re-entry whistle -> seismic impact -> hydraulic hiss
      tone(960, 0.24, 'sawtooth', 0.07, 95, 0);
      tone(125, 0.34, 'sawtooth', 0.16, 28, 0.22);
      noise(0.36, 0.20, 0.22);
      noise(0.18, 0.07, 0.42);
      tone(523, 0.09, 'square', 0.06, 784, 0.48);
    },
    playSupplyDrop() {
      // Orbital beacon ping -> metallic pod landing thud
      tone(880, 0.06, 'sine', 0.07, 1320, 0);
      tone(170, 0.20, 'sawtooth', 0.12, 42, 0.14);
      noise(0.16, 0.13, 0.14);
    },
    playBossAlarm() {
      // Deep Helldivers warning brass horn + klaxon pulse
      tone(130, 0.42, 'sawtooth', 0.13, 118, 0);
      tone(164, 0.42, 'sawtooth', 0.10, 146, 0.02);
      tone(440, 0.12, 'square', 0.07, 330, 0.06);
      tone(440, 0.12, 'square', 0.07, 330, 0.24);
      noise(0.28, 0.16, 0.12);
    },
    playTargetLock() {
      tone(880, 0.05, 'triangle', 0.09, 1320, 0);
      tone(1320, 0.07, 'sine', 0.08, 1760, 0.045);
    }
  };
})();
