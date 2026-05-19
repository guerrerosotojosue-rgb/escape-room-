/**
 * modules/state.js
 * ─────────────────────────────────────────────
 * Gestión centralizada del estado del juego.
 * Persiste en localStorage para retomar la partida.
 * ─────────────────────────────────────────────
 */

const STATE_KEY = 'escaperoom_state';

/** Estado inicial por defecto */
const DEFAULT_STATE = {
  playerName    : 'Jugador',
  lives         : 3,
  score         : 0,
  hintsUsed     : 0,
  currentRoom   : 1,           // 1, 2, 3 = salas; 4 = final; 5 = resultados
  hintsPerRoom  : { 1: 2, 2: 1, 3: 1 },
  roomCodes     : {},          // { 1: '4521', 2: '3817', 3: '9364' }
  finalCode     : '',
  timeStarted   : null,        // timestamp Date.now()
  timeUsed      : 0,           // segundos utilizados al terminar
  completed     : false,
  musicOn       : true,
  roomsCompleted: [],          // [1, 2, 3]
};

/** Objeto de estado vivo (singleton) */
window.GameState = { ...DEFAULT_STATE };

// ─── API pública ──────────────────────────────

/** Inicializa estado nuevo (borra progreso anterior) */
function stateInit(playerName) {
  window.GameState = {
    ...DEFAULT_STATE,
    playerName,
    timeStarted : Date.now(),
    roomCodes   : generateRoomCodes(),
  };
  window.GameState.finalCode = buildFinalCode(window.GameState.roomCodes);
  stateSave();
}

/** Persiste estado en localStorage */
function stateSave() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(window.GameState));
  } catch(e) {
    console.warn('No se pudo guardar el estado:', e);
  }
}

/** Carga estado desde localStorage (si existe) */
function stateLoad() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      window.GameState = { ...DEFAULT_STATE, ...JSON.parse(raw) };
      return true;
    }
  } catch(e) {
    console.warn('Error al cargar estado:', e);
  }
  return false;
}

/** Borra estado guardado */
function stateClear() {
  localStorage.removeItem(STATE_KEY);
  window.GameState = { ...DEFAULT_STATE };
}

/** Resta una vida; devuelve true si aún quedan vidas */
function stateLoseLife() {
  if (window.GameState.lives > 0) window.GameState.lives--;
  stateSave();
  return window.GameState.lives > 0;
}

/** Suma puntos */
function stateAddScore(points) {
  window.GameState.score += points;
  stateSave();
}

/** Marca sala como completada y avanza al siguiente cuarto */
function stateCompleteRoom(roomNumber) {
  if (!window.GameState.roomsCompleted.includes(roomNumber)) {
    window.GameState.roomsCompleted.push(roomNumber);
  }
  window.GameState.currentRoom = roomNumber + 1;
  stateSave();
}

/** Registra uso de pista */
function stateUseHint(roomNumber) {
  if (window.GameState.hintsPerRoom[roomNumber] > 0) {
    window.GameState.hintsPerRoom[roomNumber]--;
    window.GameState.hintsUsed++;
    stateSave();
    return true;
  }
  return false;
}

/** Termina el juego y registra tiempo */
function stateFinish() {
  window.GameState.completed = true;
  window.GameState.timeUsed = Math.floor((Date.now() - window.GameState.timeStarted) / 1000);
  stateSave();
}

// ─── Helpers privados ─────────────────────────

function generateRoomCodes() {
  const codes = {};
  for (let i = 1; i <= 3; i++) {
    codes[i] = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('');
  }
  return codes;
}

function buildFinalCode(roomCodes) {
  // Toma el primer dígito de cada código de sala
  return Object.values(roomCodes).map(c => c[0]).join('') + Math.floor(Math.random() * 10);
}
