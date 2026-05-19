/**
 * modules/certificate.js
 * ─────────────────────────────────────────────
 * Genera un certificado en formato HTML/Canvas
 * y lo descarga como imagen PNG.
 * Preparado para integrar jsPDF en el futuro.
 * ─────────────────────────────────────────────
 */

window.Certificate = {
  /**
   * Genera y descarga el certificado del jugador.
   * Usa Canvas 2D — no requiere librerías externas.
   */
  download() {
    const s = window.GameState;
    const canvas  = document.createElement('canvas');
    canvas.width  = 900;
    canvas.height = 630;
    const ctx     = canvas.getContext('2d');

    // ── Fondo ────────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0,   '#fffae8');
    bg.addColorStop(0.5, '#f2e8c9');
    bg.addColorStop(1,   '#e8d49a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ── Borde decorativo ─────────────────────
    ctx.strokeStyle = '#c8a02e';
    ctx.lineWidth   = 8;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    ctx.strokeStyle = '#8a6a1a';
    ctx.lineWidth   = 2;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    // ── Título principal ──────────────────────
    ctx.fillStyle    = '#3d1f0a';
    ctx.textAlign    = 'center';
    ctx.font         = 'bold 20px serif';
    ctx.fillText('CERTIFICADO DE LOGRO', canvas.width / 2, 90);

    // ── Logo ──────────────────────────────────
    ctx.font      = 'bold 44px serif';
    ctx.fillStyle = '#c8a02e';
    ctx.fillText('ESCAPE ROOM', canvas.width / 2, 150);
    ctx.font      = '22px serif';
    ctx.fillStyle = '#5a3010';
    ctx.fillText('La Biblioteca Perdida', canvas.width / 2, 182);

    // ── Separador ─────────────────────────────
    ctx.strokeStyle = '#c8a02e';
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.moveTo(120, 200); ctx.lineTo(780, 200);
    ctx.stroke();

    // ── Cuerpo ────────────────────────────────
    ctx.fillStyle = '#2c1505';
    ctx.font      = '18px serif';
    ctx.fillText('Este certificado se otorga a', canvas.width / 2, 250);

    ctx.fillStyle = '#3d1f0a';
    ctx.font      = 'bold 38px serif';
    ctx.fillText(s.playerName, canvas.width / 2, 300);

    ctx.fillStyle = '#2c1505';
    ctx.font      = '18px serif';
    ctx.fillText('por completar exitosamente todos los desafíos de comprensión lectora', canvas.width / 2, 340);
    ctx.fillText('y recuperar el libro perdido de la Biblioteca Perdida.', canvas.width / 2, 365);

    // ── Estadísticas ─────────────────────────
    ctx.strokeStyle = '#c8a02e';
    ctx.strokeRect(150, 390, 600, 110);
    ctx.fillStyle = '#c8a02e';
    const statGrad = ctx.createLinearGradient(150, 390, 150, 500);
    statGrad.addColorStop(0, 'rgba(200,160,46,0.1)');
    statGrad.addColorStop(1, 'rgba(200,160,46,0.05)');
    ctx.fillStyle = statGrad;
    ctx.fillRect(150, 390, 600, 110);

    ctx.fillStyle = '#3d1f0a';
    ctx.font      = 'bold 16px serif';
    ctx.fillText(`Puntaje: ${s.score} puntos`, canvas.width / 2 - 160, 430);
    ctx.fillText(`Tiempo: ${formatTime(s.timeUsed)}`, canvas.width / 2 + 50, 430);
    ctx.font = '15px serif';
    ctx.fillText(`Pistas usadas: ${s.hintsUsed}`, canvas.width / 2 - 160, 460);
    ctx.fillText(`Vidas restantes: ${s.lives}`, canvas.width / 2 + 50, 460);

    // Estrellas
    const stars = calcStars(s.score, s.lives, s.hintsUsed);
    ctx.font      = '28px serif';
    ctx.fillStyle = '#c8a02e';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(5 - stars), canvas.width / 2, 495);

    // ── Fecha ─────────────────────────────────
    ctx.fillStyle = '#7a6040';
    ctx.font      = '14px serif';
    const fecha = new Date().toLocaleDateString('es-EC', { year: 'numeric', month: 'long', day: 'numeric' });
    ctx.fillText(`Emitido el ${fecha}`, canvas.width / 2, 560);

    // ── Firma decorativa ──────────────────────
    ctx.font      = 'italic 16px serif';
    ctx.fillStyle = '#5a3010';
    ctx.fillText('~ La Biblioteca Perdida ~', canvas.width / 2, 595);

    // ── Descarga ─────────────────────────────
    const link    = document.createElement('a');
    link.download = `certificado_${s.playerName.replace(/\s+/g, '_')}.png`;
    link.href     = canvas.toDataURL('image/png');
    link.click();
  }
};

// ─── Helpers ─────────────────────────────────

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function calcStars(score, lives, hintsUsed) {
  let stars = 1;
  if (score >= 200) stars++;
  if (score >= 350) stars++;
  if (lives >= 2)   stars++;
  if (hintsUsed <= 1) stars++;
  return Math.min(5, stars);
}
