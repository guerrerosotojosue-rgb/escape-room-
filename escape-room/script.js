/**
 * script.js — Controlador principal del Escape Room
 * ═══════════════════════════════════════════════════
 * Orquesta la navegación entre pantallas,
 * eventos de UI y flujo general del juego.
 *
 * Dependencias (cargadas antes de este archivo):
 *   modules/state.js   → GameState, stateInit, stateSave…
 *   modules/audio.js   → AudioFX
 *   modules/timer.js   → Timer
 *   modules/hud.js     → HUD
 *   modules/rooms.js   → RoomLogic
 *   modules/certificate.js → Certificate
 * ═══════════════════════════════════════════════════
 */

// ─────────────────────────────────────────────────
// UTILIDADES GLOBALES (usadas por módulos también)
// ─────────────────────────────────────────────────

/** Muestra un mensaje tipo toast breve */
window.showToast = function(msg, duration = 2800) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), duration);
};

/** Muestra una pantalla y oculta las demás */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = '';
  });
  const target = document.getElementById(id);
  if (target) {
    target.style.display = 'flex';
    target.classList.add('active');
  }
}

/** Abre / cierra un modal */
function openModal(id)  { const m = document.getElementById(id); if (m) m.classList.remove('hidden'); }
function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.add('hidden');    }

/** Construye los dígitos del código en el modal */
function renderCodeDigits(containerId, code) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';
  String(code).split('').forEach((d, i) => {
    const div = document.createElement('div');
    div.className = 'code-digit';
    div.textContent = d;
    div.style.animationDelay = `${i * 0.1}s`;
    el.appendChild(div);
  });
}

/** Calcula estrellas de desempeño (1-5) */
function calcStars(score, lives, hintsUsed) {
  let stars = 1;
  if (score >= 200) stars++;
  if (score >= 350) stars++;
  if (lives  >= 2)  stars++;
  if (hintsUsed <= 1) stars++;
  return Math.min(5, stars);
}

/** Formatea segundos en MM:SS */
function fmtTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

// ─────────────────────────────────────────────────
// GAME OVER
// ─────────────────────────────────────────────────

function triggerGameOver(reason = 'vidas') {
  Timer.stop();
  HUD.show(false);
  AudioFX.gameOver();
  const msg = reason === 'tiempo'
    ? '¡Se acabó el tiempo! No lograste recuperar el libro.'
    : '¡Te quedaste sin vidas! El libro permanece perdido.';
  document.getElementById('gameover-msg').textContent = msg;
  openModal('modal-gameover');
}

// ─────────────────────────────────────────────────
// CÓDIGO SECRETO MODAL
// ─────────────────────────────────────────────────

function showCodeModal(roomNumber, onContinue) {
  const code = GameState.roomCodes[roomNumber];
  document.getElementById('code-room-name').textContent = `Sala ${roomNumber}`;
  renderCodeDigits('code-digits', code);
  AudioFX.codeReveal();
  openModal('modal-code');

  // Botón continuar — reemplaza listener anterior
  const btn = document.getElementById('btn-code-continue');
  const newBtn = btn.cloneNode(true);
  btn.parentNode.replaceChild(newBtn, btn);
  newBtn.addEventListener('click', () => {
    AudioFX.click();
    closeModal('modal-code');
    if (typeof onContinue === 'function') onContinue();
  });
}

// ─────────────────────────────────────────────────
// FLUJO SALA 1
// ─────────────────────────────────────────────────

function initRoom1() {
  GameState.currentRoom = 1;
  stateSave();
  HUD.refresh();
  showScreen('screen-room1');

  // Pistas
  RoomLogic.setupHint('btn-hint-r1', 'hint-r1', 1);

  // Submit — sin { once } para permitir reintentos tras respuesta incorrecta
  const btnR1 = document.getElementById('btn-submit-r1');
  const handlerR1 = () => {
    AudioFX.click();
    const result = RoomLogic.validateRoom1();
    if (result === true) {
      btnR1.removeEventListener('click', handlerR1);
      stateCompleteRoom(1);
      showCodeModal(1, () => initRoom2());
    } else if (result === 'gameover') {
      btnR1.removeEventListener('click', handlerR1);
      triggerGameOver('vidas');
    }
    // Si result === false: el jugador perdió una vida pero puede volver a intentarlo
  };
  btnR1.addEventListener('click', handlerR1);
}

// ─────────────────────────────────────────────────
// FLUJO SALA 2
// ─────────────────────────────────────────────────

function initRoom2() {
  GameState.currentRoom = 2;
  stateSave();
  HUD.refresh();
  showScreen('screen-room2');

  // Puzzle visual
  RoomLogic.initPuzzleRoom2();

  // Pistas
  RoomLogic.setupHint('btn-hint-r2', 'hint-r2', 2);

  // Submit — sin { once } para permitir reintentos
  const btnR2 = document.getElementById('btn-submit-r2');
  const handlerR2 = () => {
    AudioFX.click();
    const result = RoomLogic.validateRoom2();
    if (result === true) {
      btnR2.removeEventListener('click', handlerR2);
      stateCompleteRoom(2);
      showCodeModal(2, () => initRoom3());
    } else if (result === 'gameover') {
      btnR2.removeEventListener('click', handlerR2);
      triggerGameOver('vidas');
    }
  };
  btnR2.addEventListener('click', handlerR2);
}

// ─────────────────────────────────────────────────
// FLUJO SALA 3
// ─────────────────────────────────────────────────

function initRoom3() {
  GameState.currentRoom = 3;
  stateSave();
  HUD.refresh();
  showScreen('screen-room3');

  // Pistas
  RoomLogic.setupHint('btn-hint-r3', 'hint-r3', 3);

  // Submit — sin { once } para permitir reintentos
  const btnR3 = document.getElementById('btn-submit-r3');
  const handlerR3 = () => {
    AudioFX.click();
    const result = RoomLogic.validateRoom3();
    if (result === true) {
      btnR3.removeEventListener('click', handlerR3);
      stateCompleteRoom(3);
      showCodeModal(3, () => showFinalScreen());
    } else if (result === 'gameover') {
      btnR3.removeEventListener('click', handlerR3);
      triggerGameOver('vidas');
    }
  };
  btnR3.addEventListener('click', handlerR3);
}

// ─────────────────────────────────────────────────
// SALA FINAL
// ─────────────────────────────────────────────────

function showFinalScreen() {
  Timer.stop();
  stateFinish();
  HUD.show(false);
  AudioFX.victory();

  // Código final
  renderCodeDigits('final-code-digits', GameState.finalCode);
  showScreen('screen-final');

  document.getElementById('btn-see-results').addEventListener('click', () => {
    AudioFX.click();
    showResultsScreen();
  });
}

// ─────────────────────────────────────────────────
// RESULTADOS
// ─────────────────────────────────────────────────

function showResultsScreen() {
  const s = GameState;
  showScreen('screen-results');

  document.getElementById('res-score').textContent = s.score;
  document.getElementById('res-time').textContent  = fmtTime(s.timeUsed);
  document.getElementById('res-hints').textContent = s.hintsUsed;
  document.getElementById('res-lives').textContent = s.lives;

  const stars = calcStars(s.score, s.lives, s.hintsUsed);
  document.getElementById('res-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(5 - stars);
}

// ─────────────────────────────────────────────────
// INICIO DEL JUEGO — pide nombre y arranca
// ─────────────────────────────────────────────────

function startGame(playerName) {
  stateInit(playerName);
  HUD.show(true);
  HUD.refresh();
  Timer.start(() => triggerGameOver('tiempo'));

  if (GameState.musicOn) AudioFX.startMusic();

  // Ir directo a sala 1
  initRoom1();
}

// ─────────────────────────────────────────────────
// LISTENERS PANTALLA INICIO
// ─────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {

  // Intentar recuperar estado guardado
  const resumed = stateLoad();

  // ── Botón iniciar juego ──────────────────
  document.getElementById('btn-start').addEventListener('click', () => {
    AudioFX.click();
    openModal('modal-name');
    const input = document.getElementById('input-player-name');
    if (input) input.focus();
  });

  // ── Confirmar nombre ─────────────────────
  document.getElementById('btn-name-confirm').addEventListener('click', () => {
    const input = document.getElementById('input-player-name');
    const name  = (input?.value || '').trim() || 'Aventurero';
    AudioFX.click();
    closeModal('modal-name');
    startGame(name);
  });

  // Enter en el campo nombre
  document.getElementById('input-player-name')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btn-name-confirm').click();
  });

  // ── Instrucciones ────────────────────────
  document.getElementById('btn-instructions-open').addEventListener('click', () => {
    AudioFX.click();
    openModal('modal-instructions');
  });

  document.getElementById('btn-inst-close').addEventListener('click', () => {
    AudioFX.click();
    closeModal('modal-instructions');
  });

  // Comenzar desde instrucciones
  document.getElementById('btn-inst-begin').addEventListener('click', () => {
    AudioFX.click();
    closeModal('modal-instructions');
    openModal('modal-name');
    document.getElementById('input-player-name')?.focus();
  });

  // ── Música ───────────────────────────────
  document.getElementById('btn-music').addEventListener('click', () => {
    AudioFX.click();
    const on = AudioFX.toggleMusic();
    document.getElementById('btn-music').textContent = on ? '🎵' : '🔇';
    showToast(on ? '🎵 Música activada' : '🔇 Música desactivada');
  });

  // ── Menú HUD ─────────────────────────────
  document.getElementById('btn-menu-toggle')?.addEventListener('click', () => {
    AudioFX.click();
    showToast('💡 Completa las salas para ganar. ¡Ánimo!');
  });

  // ── Game Over — reintentar ────────────────
  document.getElementById('btn-retry').addEventListener('click', () => {
    AudioFX.click();
    closeModal('modal-gameover');
    stateClear();
    showScreen('screen-start');
    HUD.show(false);
  });

  // ── Resultados ───────────────────────────
  document.getElementById('btn-play-again').addEventListener('click', () => {
    AudioFX.click();
    stateClear();
    showScreen('screen-start');
    HUD.show(false);
    showToast('¡Buena suerte en tu próxima aventura!');
  });

  document.getElementById('btn-download-cert').addEventListener('click', () => {
    AudioFX.click();
    Certificate.download();
    showToast('📜 Certificado descargado');
  });

  // ── Código modal cerrar ───────────────────
  document.getElementById('btn-code-close')?.addEventListener('click', () => {
    AudioFX.click();
    // No avanza — solo cierra (el botón CONTINUAR es el que avanza)
  });

  // ── Trophy placeholder ───────────────────
  document.getElementById('btn-trophy')?.addEventListener('click', () => {
    AudioFX.click();
    showToast('🏆 Ranking próximamente disponible');
  });

  // Mostrar pantalla de inicio
  showScreen('screen-start');
  HUD.show(false);

  // Si había una partida guardada completada, limpiar
  if (resumed && GameState.completed) {
    stateClear();
  }
});
