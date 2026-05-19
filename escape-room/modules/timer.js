/**
 * modules/timer.js
 * ─────────────────────────────────────────────
 * Temporizador regresivo de 15 minutos.
 * Actualiza el HUD y llama a onTimeout() al llegar a 0.
 * ─────────────────────────────────────────────
 */

(function() {
  const TOTAL_SECONDS = 15 * 60; // 900 segundos
  let remaining = TOTAL_SECONDS;
  let intervalId = null;
  let onTimeoutCb = null;

  /** Formatea segundos en MM:SS */
  function fmt(secs) {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  window.Timer = {
    /** Inicia (o reinicia) el cronómetro */
    start(onTimeout) {
      remaining  = TOTAL_SECONDS;
      onTimeoutCb = onTimeout || null;
      clearInterval(intervalId);
      intervalId = setInterval(() => {
        remaining--;
        this.updateHUD();
        if (remaining <= 0) {
          clearInterval(intervalId);
          if (typeof onTimeoutCb === 'function') onTimeoutCb();
        }
        // Aviso de tiempo bajo (2 min)
        if (remaining === 120) {
          showToast('⏳ ¡Solo quedan 2 minutos!');
        }
      }, 1000);
    },

    /** Detiene el temporizador */
    stop() {
      clearInterval(intervalId);
      intervalId = null;
    },

    /** Segundos restantes */
    getRemaining() { return remaining; },

    /** Segundos transcurridos */
    getElapsed()   { return TOTAL_SECONDS - remaining; },

    /** Actualiza el display del HUD */
    updateHUD() {
      const el = document.getElementById('hud-timer');
      if (el) {
        el.textContent = `⏱ ${fmt(remaining)}`;
        if (remaining <= 120) el.style.color = '#e05050';
        else                  el.style.color = '';
      }
    }
  };
})();
