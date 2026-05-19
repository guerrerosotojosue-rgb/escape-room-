/**
 * modules/rooms.js
 * ─────────────────────────────────────────────
 * Lógica de validación de respuestas para cada sala.
 * Fácil de extender con nuevas salas/preguntas.
 * ─────────────────────────────────────────────
 */

(function() {

  // ─── Respuestas correctas ─────────────────

  const ANSWERS = {
    room1: {
      q1: 'b',    // A una cueva
      q2: ['diario', 'un diario', 'diario antiguo', 'un diario antiguo'], // texto libre
      q3: 'b',    // Cansado y hambriento
    },
    room2: {
      q1: 'b',    // Lloverá
      puzzle: 'paraguas', // objeto correcto del puzzle
    },
    room3: {
      q1: 'b',    // La tecnología puede tener efectos negativos…
      // q2 es respuesta abierta — validación mínima (no vacía)
    }
  };

  // ─── Puntos por sala ─────────────────────

  const POINTS = {
    correct:      100,
    partial:       50,
    noHints:       50,  // bonus si no usó pistas en la sala
    fastBonus:    100,  // bonus si completa sala en < 90s (implementación futura)
  };

  // ─── Helpers internos ────────────────────

  function getRadio(name) {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  }

  function showFeedback(id, msg, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className   = `feedback ${type}`;
    el.classList.remove('hidden');
  }

  function hideFeedback(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  /** Normaliza texto para comparación */
  function norm(str) {
    return str.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // ─── SALA 1 ───────────────────────────────

  window.RoomLogic = {
    validateRoom1() {
      hideFeedback('feedback-r1');
      const a = ANSWERS.room1;
      const q1 = getRadio('q1r1');
      const q2 = (document.getElementById('q2r1')?.value || '').trim();
      const q3 = getRadio('q3r1');

      if (!q1 || !q2 || !q3) {
        showFeedback('feedback-r1', '⚠️ Por favor responde todas las preguntas.', 'error');
        AudioFX.wrong();
        return false;
      }

      const ok1 = q1 === a.q1;
      const ok2 = a.q2.some(ans => norm(q2).includes(norm(ans)));
      const ok3 = q3 === a.q3;
      const allCorrect = ok1 && ok2 && ok3;

      if (allCorrect) {
        // Bonus por no usar pistas
        const bonus = (GameState.hintsPerRoom[1] === 2) ? POINTS.noHints : 0;
        stateAddScore(POINTS.correct + bonus);
        HUD.refreshScore();
        AudioFX.correct();
        return true;
      } else {
        // Penalizar vida
        const alive = stateLoseLife();
        HUD.refresh();
        AudioFX.loseLife();
        const wrongs = [];
        if (!ok1) wrongs.push('pregunta 1');
        if (!ok2) wrongs.push('pregunta 2');
        if (!ok3) wrongs.push('pregunta 3');
        showFeedback('feedback-r1',
          `❌ Respuesta incorrecta en: ${wrongs.join(', ')}. Perdiste una vida.`,
          'error'
        );
        if (!alive) return 'gameover';
        return false;
      }
    },

    // ─── SALA 2 ─────────────────────────────

    validateRoom2() {
      hideFeedback('feedback-r2');
      const q1 = getRadio('q1r2');
      const puzzleSolved = window._puzzleR2Solved || false;

      if (!q1) {
        showFeedback('feedback-r2', '⚠️ Selecciona una respuesta.', 'error');
        AudioFX.wrong();
        return false;
      }
      if (!puzzleSolved) {
        showFeedback('feedback-r2', '⚠️ También debes encontrar la pista escondida en el puzzle.', 'error');
        AudioFX.wrong();
        return false;
      }

      if (q1 === ANSWERS.room2.q1) {
        const bonus = (GameState.hintsPerRoom[2] === 1) ? POINTS.noHints : 0;
        stateAddScore(POINTS.correct + bonus);
        HUD.refreshScore();
        AudioFX.correct();
        return true;
      } else {
        const alive = stateLoseLife();
        HUD.refresh();
        AudioFX.loseLife();
        showFeedback('feedback-r2', '❌ Respuesta incorrecta. Perdiste una vida.', 'error');
        if (!alive) return 'gameover';
        return false;
      }
    },

    // ─── SALA 3 ─────────────────────────────

    validateRoom3() {
      hideFeedback('feedback-r3');
      const q1 = getRadio('q1r3');
      const q2 = (document.getElementById('q2r3')?.value || '').trim();

      if (!q1) {
        showFeedback('feedback-r3', '⚠️ Selecciona la idea principal.', 'error');
        AudioFX.wrong();
        return false;
      }
      if (q2.length < 10) {
        showFeedback('feedback-r3', '⚠️ Por favor escribe tu opinión (mínimo 10 caracteres).', 'error');
        AudioFX.wrong();
        return false;
      }

      if (q1 === ANSWERS.room3.q1) {
        const bonus = (GameState.hintsPerRoom[3] === 1) ? POINTS.noHints : 0;
        stateAddScore(POINTS.correct + bonus + 50); // +50 por respuesta abierta
        HUD.refreshScore();
        AudioFX.correct();
        return true;
      } else {
        const alive = stateLoseLife();
        HUD.refresh();
        AudioFX.loseLife();
        showFeedback('feedback-r3', '❌ La idea principal seleccionada es incorrecta. Perdiste una vida.', 'error');
        if (!alive) return 'gameover';
        return false;
      }
    },

    // ─── PUZZLE SALA 2 ───────────────────────

    initPuzzleRoom2() {
      window._puzzleR2Solved = false;
      const items = document.querySelectorAll('#puzzle-grid-r2 .puzzle-item');
      items.forEach(item => {
        item.addEventListener('click', () => {
          if (window._puzzleR2Solved) return;
          const isCorrect = item.dataset.correct === 'true';
          if (isCorrect) {
            item.classList.add('correct-pick');
            window._puzzleR2Solved = true;
            AudioFX.hint();
            showFeedback('puzzle-feedback-r2',
              '✅ ¡Encontraste la pista! El paraguas es la clave: Ana sabía que iba a llover.',
              'success'
            );
          } else {
            item.classList.add('wrong-pick');
            setTimeout(() => item.classList.remove('wrong-pick'), 500);
            AudioFX.wrong();
            showFeedback('puzzle-feedback-r2', '🔍 No es eso. Sigue buscando…', 'error');
          }
        });
      });
    },

    // ─── PISTAS ──────────────────────────────

    setupHint(btnId, hintId, roomNumber) {
      const btn  = document.getElementById(btnId);
      const hint = document.getElementById(hintId);
      if (!btn || !hint) return;

      btn.addEventListener('click', () => {
        AudioFX.hint();
        AudioFX.click();
        const used = stateUseHint(roomNumber);
        if (used) {
          hint.classList.remove('hidden');
          HUD.refresh();
          // Actualiza texto del botón con las pistas restantes
          const left = GameState.hintsPerRoom[roomNumber];
          btn.innerHTML = left > 0
            ? `💡 PISTA <small>(${left} disponible)</small>`
            : `💡 PISTA <small>(sin pistas)</small>`;
          if (left === 0) btn.disabled = true;
        } else {
          showToast('No tienes más pistas para esta sala.');
          btn.disabled = true;
        }
      });

      // Estado inicial del botón
      const left = GameState.hintsPerRoom[roomNumber];
      btn.innerHTML = left > 0
        ? `💡 PISTA <small>(${left} disponible${left > 1 ? 's' : ''})</small>`
        : `💡 PISTA <small>(sin pistas)</small>`;
      if (left === 0) btn.disabled = true;
    }
  };

})();
