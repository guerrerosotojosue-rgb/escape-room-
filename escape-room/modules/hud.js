/**
 * modules/hud.js
 * ─────────────────────────────────────────────
 * Actualiza el panel persistente (HUD) según el estado.
 * ─────────────────────────────────────────────
 */

(function() {
  const TOTAL_ROOMS = 3;

  /** Corazones según vidas restantes */
  function livesDisplay(lives) {
    const full  = '❤️';
    const empty = '🖤';
    return full.repeat(Math.max(0, lives)) + empty.repeat(Math.max(0, 3 - lives));
  }

  window.HUD = {
    /** Muestra u oculta el HUD */
    show(visible) {
      const el = document.getElementById('hud');
      if (!el) return;
      el.classList.toggle('hidden', !visible);
    },

    /** Refresca todos los valores del HUD desde GameState */
    refresh() {
      const s = window.GameState;
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      setTxt('hud-name',   s.playerName);
      setTxt('hud-level',  `Sala ${Math.min(s.currentRoom, TOTAL_ROOMS)}`);
      setTxt('hud-lives',  livesDisplay(s.lives));
      setTxt('hud-score',  `🏆 ${s.score}`);

      // Pistas: suma las disponibles en la sala actual
      const roomHints = s.hintsPerRoom[s.currentRoom] ?? 0;
      setTxt('hud-hints', `💡 ${roomHints}`);

      // Progreso
      const pct = ((s.currentRoom - 1) / TOTAL_ROOMS) * 100;
      const fill = document.getElementById('hud-progress-fill');
      if (fill) fill.style.width = `${Math.min(100, pct)}%`;
      setTxt('hud-progress-label', `Sala ${Math.min(s.currentRoom, TOTAL_ROOMS)} / ${TOTAL_ROOMS}`);
    },

    /** Actualiza solo el puntaje (llamado frecuentemente) */
    refreshScore() {
      const el = document.getElementById('hud-score');
      if (el) el.textContent = `🏆 ${window.GameState.score}`;
    }
  };
})();
