/**
 * modules/audio.js
 * ─────────────────────────────────────────────
 * Genera sonidos mediante Web Audio API.
 * No requiere archivos externos de audio.
 * Carpeta assets/audio lista para reemplazar
 * con archivos .mp3 / .ogg reales en el futuro.
 * ─────────────────────────────────────────────
 */

(function() {
  let audioCtx = null;
  let musicNode = null;
  let musicGain = null;

  /** Inicializa (o reutiliza) el AudioContext */
  function getCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  /**
   * Toca un beep sintetizado
   * @param {number} freq   - frecuencia en Hz
   * @param {number} dur    - duración en segundos
   * @param {'sine'|'square'|'triangle'|'sawtooth'} type
   * @param {number} vol    - volumen 0-1
   */
  function beep(freq = 440, dur = 0.15, type = 'sine', vol = 0.25) {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type      = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + dur);
    } catch(e) { /* silenciar si el navegador no soporta */ }
  }

  // ─── Sonidos del juego ────────────────────

  window.AudioFX = {
    /** Click de botón */
    click() {
      beep(880, 0.05, 'sine', 0.1);
    },

    /** Respuesta correcta */
    correct() {
      beep(523, 0.1, 'sine', 0.2);
      setTimeout(() => beep(659, 0.1, 'sine', 0.2), 110);
      setTimeout(() => beep(784, 0.2, 'sine', 0.2), 220);
    },

    /** Respuesta incorrecta */
    wrong() {
      beep(220, 0.15, 'square', 0.15);
      setTimeout(() => beep(180, 0.2, 'square', 0.1), 160);
    },

    /** Perder una vida */
    loseLife() {
      beep(300, 0.1, 'sawtooth', 0.2);
      setTimeout(() => beep(200, 0.3, 'sawtooth', 0.15), 120);
    },

    /** Victoria final */
    victory() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => setTimeout(() => beep(n, 0.25, 'sine', 0.25), i * 200));
    },

    /** Código descubierto */
    codeReveal() {
      [440, 550, 660, 770].forEach((n, i) => setTimeout(() => beep(n, 0.12, 'triangle', 0.18), i * 90));
    },

    /** Pista activada */
    hint() {
      beep(660, 0.08, 'triangle', 0.15);
      setTimeout(() => beep(880, 0.1, 'triangle', 0.12), 90);
    },

    /** Game Over */
    gameOver() {
      [400, 350, 280, 200].forEach((n, i) => setTimeout(() => beep(n, 0.2, 'sawtooth', 0.2), i * 180));
    },

    // ─── Música ambiental ──────────────────

    /** Inicia música ambiental (loop de notas graves) */
    startMusic() {
      if (musicNode) return;
      try {
        const ctx = getCtx();
        musicGain = ctx.createGain();
        musicGain.gain.value = 0.06;
        musicGain.connect(ctx.destination);

        const schedule = () => {
          if (!window.GameState?.musicOn) return;
          const drone = ctx.createOscillator();
          drone.type = 'sine';
          drone.frequency.value = 55 + Math.random() * 20;
          drone.connect(musicGain);
          drone.start(ctx.currentTime);
          drone.stop(ctx.currentTime + 4);
          drone.onended = () => { setTimeout(schedule, 2000 + Math.random() * 3000); };
        };
        schedule();
        musicNode = true;
      } catch(e) {}
    },

    /** Detiene música */
    stopMusic() {
      musicNode = null;
      if (musicGain) { musicGain.gain.value = 0; }
    },

    /** Alterna música */
    toggleMusic() {
      if (window.GameState.musicOn) {
        this.stopMusic();
        window.GameState.musicOn = false;
      } else {
        window.GameState.musicOn = true;
        this.startMusic();
      }
      stateSave();
      return window.GameState.musicOn;
    }
  };
})();
