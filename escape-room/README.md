# 🏛️ ESCAPE ROOM — La Biblioteca Perdida

Juego web gamificado para fortalecer la comprensión lectora en 1° de bachillerato.

---

## 📁 Estructura del Proyecto

```
escape-room/
├── index.html              ← Archivo principal (abrir en navegador)
├── styles.css              ← Estilos globales (tema biblioteca oscura)
├── script.js               ← Controlador principal del juego
│
├── modules/
│   ├── state.js            ← Estado del juego + localStorage
│   ├── audio.js            ← Sonidos via Web Audio API
│   ├── timer.js            ← Cronómetro regresivo 15 min
│   ├── hud.js              ← Panel del jugador persistente
│   ├── rooms.js            ← Lógica de validación por sala
│   └── certificate.js      ← Generación de certificado PNG
│
└── assets/
    ├── images/             ← Imágenes decorativas (futuro)
    └── audio/              ← Archivos .mp3/.ogg (futuro)
```

---

## 🚀 Instalación y Uso

### Opción A — Abrir directamente
1. Descarga/descomprime la carpeta `escape-room/`
2. Abre `index.html` con cualquier navegador moderno (Chrome, Firefox, Edge)
3. ¡Listo! No requiere servidor web.

### Opción B — Servidor local (recomendado para audio)
```bash
# Con Python 3
cd escape-room
python -m http.server 8080
# Abrir: http://localhost:8080

# Con Node.js
npx serve .
```

---

## 🎮 Mecánicas del Juego

| Elemento       | Detalle                              |
|----------------|--------------------------------------|
| Salas          | 3 salas + sala final                 |
| Vidas          | 3 corazones (pierde 1 por error)     |
| Pistas         | 2 en Sala 1 · 1 en Sala 2 · 1 en Sala 3 |
| Tiempo         | 15 minutos regresivos                |
| Puntuación     | 100 pts por sala correcta + bonuses  |
| Certificado    | PNG descargable al completar         |

### Sistema de puntuación
- ✅ Respuesta correcta: **+100 pts**
- 💡 No usar pistas: **+50 pts** por sala
- ✍️ Respuesta abierta (Sala 3): **+50 pts** adicionales

### Estrellas de desempeño (Resultados)
- ⭐ Solo por completar
- ⭐⭐ Puntaje ≥ 200
- ⭐⭐⭐ Puntaje ≥ 350
- ⭐⭐⭐⭐ Vidas restantes ≥ 2
- ⭐⭐⭐⭐⭐ Pistas usadas ≤ 1

---

## 🔊 Audio

El juego genera sonidos mediante **Web Audio API** (sin archivos externos).

Para usar archivos de audio reales en el futuro:
1. Coloca archivos `.mp3` en `assets/audio/`
2. Modifica `modules/audio.js` para cargarlos con `<audio>` o `AudioBuffer`

---

## 💾 Persistencia (localStorage)

El juego guarda automáticamente:
- Nombre del jugador
- Puntuación actual
- Sala actual
- Vidas restantes
- Pistas usadas
- Configuración de música

---

## 🏗️ Escalabilidad — Roadmap Técnico

### 1. Login de usuarios
```javascript
// Reemplazar modal-name con llamada a API
fetch('/api/auth/login', { method:'POST', body: JSON.stringify({user, pass}) })
```

### 2. Base de datos MySQL
```sql
CREATE TABLE players (id INT, name VARCHAR, score INT, time_used INT, completed_at TIMESTAMP);
CREATE TABLE progress (player_id INT, room INT, hints_used INT, lives_remaining INT);
```

### 3. Integración Moodle (LTI)
- Implementar endpoint LTI 1.3 en backend
- Enviar grade via `$grade->rawgrade` al completar

### 4. Nuevas salas
- Agregar nueva `<section id="screen-room4">` en `index.html`
- Agregar función `initRoom4()` en `script.js`
- Definir respuestas en `modules/rooms.js → ANSWERS.room4`

### 5. Panel administrativo
```
/admin/
├── dashboard.html     ← Estadísticas generales
├── students.html      ← Listado de jugadores
├── results.html       ← Puntajes y tiempos
└── rooms.html         ← Editor de contenido
```

### 6. Ranking
```javascript
// Guardar en localStorage global (multi-usuario en misma máquina)
// o endpoint REST: GET /api/ranking?limit=10
```

---

## 🌐 Requisitos del Navegador

| Función           | Requisito mínimo        |
|-------------------|-------------------------|
| Web Audio API     | Chrome 34+, Firefox 25+ |
| Canvas API        | Todos los modernos      |
| localStorage      | Todos los modernos      |
| CSS Grid/Flexbox  | Todos los modernos      |
| Google Fonts      | Conexión a internet     |

> ⚠️ Para entornos sin internet, descarga las fuentes de Google Fonts y referéncialas localmente en `styles.css`.

---

## 📝 Personalización de Contenido

Para cambiar los textos de las salas, edita en `index.html`:
- `<div class="reading-box" id="r1-text">` — Lectura Sala 1
- `<div class="reading-box" id="r2-text">` — Lectura Sala 2
- `<div class="reading-box" id="r3-text">` — Lectura Sala 3

Para cambiar respuestas correctas, edita en `modules/rooms.js`:
```javascript
const ANSWERS = {
  room1: { q1: 'b', q2: ['diario', ...], q3: 'b' },
  room2: { q1: 'b', puzzle: 'paraguas' },
  room3: { q1: 'b' }
};
```

---

## 👩‍💻 Créditos

Desarrollado con HTML5, CSS3 y JavaScript Vanilla.
Tipografía: UnifrakturMaguntia + Crimson Text (Google Fonts).
Audio: Web Audio API (síntesis procedural).
Certificado: Canvas 2D API.
