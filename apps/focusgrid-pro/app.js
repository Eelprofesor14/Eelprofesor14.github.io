(() => {
  const STORAGE_KEY = 'focusgrid_pro_state_v1';
  const RING_CIRC = 2 * Math.PI * 94;

  const I18N = {
    es: {
      app_title: 'FocusGrid Pro',
      app_subtitle: 'Temporizador Visual, Ruido Marrón, Lectura Biónica y Rutinas (100% Offline)',
      tab_timer: 'Enfoque & Sonido',
      tab_tasks: 'Micro-Tareas (Energía)',
      tab_routines: 'Rutinas Diarias',
      tab_reader: 'Lector Biónico',
      tab_options: 'Accesibilidad & Backup',
      timer_title: 'Temporizador Visual (Anti-Ceguera Temporal)',
      sound_title: 'Sonido Ambiental Sintetizado (100% Offline)',
      btn_start: 'Iniciar',
      btn_reset: 'Reiniciar'
    },
    en: {
      app_title: 'FocusGrid Pro',
      app_subtitle: 'Visual Timer, Brown Noise, Bionic Reader & Routines (100% Offline)',
      tab_timer: 'Focus & Sound',
      tab_tasks: 'Energy Micro-Tasks',
      tab_routines: 'Daily Routines',
      tab_reader: 'Bionic Reader',
      tab_options: 'Accessibility & Backup',
      timer_title: 'Visual Disc Timer (Time-Blindness Friendly)',
      sound_title: 'Synthesized Ambient Noise (100% Offline)',
      btn_start: 'Start',
      btn_reset: 'Reset'
    },
    pt: {
      app_title: 'FocusGrid Pro',
      app_subtitle: 'Timer Visual, Ruído Marrom, Leitura Biônica e Rotinas (100% Offline)',
      tab_timer: 'Foco & Som',
      tab_tasks: 'Micro-Tarefas',
      tab_routines: 'Rotinas',
      tab_reader: 'Leitor Biônico',
      tab_options: 'Acessibilidade',
      timer_title: 'Timer Visual',
      sound_title: 'Som Ambiente Offline',
      btn_start: 'Iniciar',
      btn_reset: 'Reiniciar'
    },
    fr: {
      app_title: 'FocusGrid Pro',
      app_subtitle: 'Minuteur Visuel, Bruit Brun, Lecture Bionique & Routines (Hors-ligne)',
      tab_timer: 'Focus & Son',
      tab_tasks: 'Micro-Tâches',
      tab_routines: 'Routines',
      tab_reader: 'Lecteur Bionique',
      tab_options: 'Accessibilité',
      timer_title: 'Minuteur Visuel',
      sound_title: 'Ambiance Sonore Hors-ligne',
      btn_start: 'Démarrer',
      btn_reset: 'Réinitialiser'
    },
    de: {
      app_title: 'FocusGrid Pro',
      app_subtitle: 'Visueller Timer, Braunes Rauschen, Bionic-Leser & Routinen (Offline)',
      tab_timer: 'Fokus & Klang',
      tab_tasks: 'Mikro-Aufgaben',
      tab_routines: 'Routinen',
      tab_reader: 'Bionic-Leser',
      tab_options: 'Barrierefreiheit',
      timer_title: 'Visueller Timer',
      sound_title: 'Offline-Klangkulisse',
      btn_start: 'Starten',
      btn_reset: 'Zurücksetzen'
    },
    ja: {
      app_title: 'FocusGrid Pro',
      app_subtitle: '視覚タイマー・ブラウンノイズ・バイオニック読書・日課 (完全オフライン)',
      tab_timer: '集中＆環境音',
      tab_tasks: 'エネルギー別タスク',
      tab_routines: '毎日のルーティン',
      tab_reader: '読書サポート',
      tab_options: '設定＆バックアップ',
      timer_title: '視覚カウントダウンタイマー',
      sound_title: 'オフライン環境音ジェネレーター',
      btn_start: '開始',
      btn_reset: 'リセット'
    }
  };

  function defaultState() {
    return {
      settings: { lang: 'es', theme: 'indigo', fontScale: 100, reducedMotion: false },
      sessionsToday: 0,
      energyFilter: 'all',
      tunnelTaskId: 'tk1',
      routineStreak: 1,
      tasks: [
        { id: 'tk1', title: 'Responder 2 mensajes pendientes (solo 5 min)', energy: 'low', done: false },
        { id: 'tk2', title: 'Avanzar 1 bloque de trabajo principal sin celular', energy: 'high', done: false },
        { id: 'tk3', title: 'Ordenar escritorio y preparar agua', energy: 'low', done: false }
      ],
      routines: [
        { id: 'r1', text: 'Tomar un vaso de agua al arrancar', done: false },
        { id: 'r2', text: 'Elegir solo 1 prioridad clave del día', done: false },
        { id: 'r3', text: 'Pausa visual de 5 min lejos de pantallas', done: false }
      ],
      readerText: 'FocusGrid Pro transforma textos densos en lectura biónica y espaciada para que tu vista encuentre anclas naturales en cada palabra sin perder el renglón. Pegá tus apuntes, correos o artículos acá arriba y probá también la lectura en voz alta.'
    };
  }

  let state = loadState();
  let timerTotalSec = 25 * 60;
  let timerLeftSec = 25 * 60;
  let timerRunning = false;
  let timerInterval = null;

  // Web Audio API offline noise + chime engine
  let audioCtx = null;
  let noiseNode = null;
  let noiseGain = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, settings: { ...defaultState().settings, ...(parsed.settings || {}) } };
    } catch {
      return defaultState();
    }
  }
  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function playGentleChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = audioCtx || new Ctx();
      audioCtx = ctx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      g.gain.setValueAtTime(0.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.1);
    } catch {}
  }

  function setAmbientNoise(kind) {
    if (noiseNode) { try { noiseNode.stop(); noiseNode.disconnect(); } catch {} noiseNode = null; }
    if (kind === 'off') { showToast('Sonido ambiental apagado'); return; }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new Ctx();
      const bufSize = audioCtx.sampleRate * 3;
      const buffer = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        if (kind === 'brown') {
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.2;
        } else {
          data[i] = (lastOut * 0.85) + white * 0.15;
          lastOut = data[i];
          data[i] *= 1.8;
        }
      }
      noiseNode = audioCtx.createBufferSource();
      noiseNode.buffer = buffer;
      noiseNode.loop = true;
      noiseGain = audioCtx.createGain();
      noiseGain.gain.value = (parseInt(document.getElementById('noiseVol').value, 10) || 35) / 300;
      noiseNode.connect(noiseGain).connect(audioCtx.destination);
      noiseNode.start();
      showToast(kind === 'brown' ? 'Ruido Marrón activo' : 'Ruido Rosa activo');
    } catch {
      showToast('Audio no soportado en este navegador');
    }
  }

  function updateTimerUI() {
    const m = Math.floor(timerLeftSec / 60);
    const s = timerLeftSec % 60;
    document.getElementById('timerDisplay').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const frac = Math.max(0, timerLeftSec / Math.max(1, timerTotalSec));
    const ring = document.getElementById('timerRing');
    ring.setAttribute('stroke-dasharray', String(RING_CIRC));
    ring.setAttribute('stroke-dashoffset', String(RING_CIRC * (1 - frac)));
    document.getElementById('sessionsToday').textContent = String(state.sessionsToday);
  }

  function applySettings() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    document.documentElement.style.setProperty('--font-scale', String(state.settings.fontScale / 100));
    document.body.classList.toggle('reduced-motion', Boolean(state.settings.reducedMotion));
    document.getElementById('langSelect').value = state.settings.lang;
    document.getElementById('themeSelect').value = state.settings.theme;
    document.getElementById('sFontScale').value = state.settings.fontScale;
    document.getElementById('fontScaleVal').textContent = `${state.settings.fontScale}%`;
    document.getElementById('chkReducedMotion').checked = Boolean(state.settings.reducedMotion);
    const dict = I18N[state.settings.lang] || I18N.es;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
  }

  function renderTasks() {
    const f = state.energyFilter;
    document.getElementById('activeEnergyLbl').textContent = f.toUpperCase();
    const list = state.tasks.filter((t) => f === 'all' || t.energy === f);
    document.getElementById('tasksList').innerHTML = list.map((t) => `
      <div class="item-card">
        <div class="${t.done ? 'done-text' : ''}">
          <strong>${escapeHtml(t.title)}</strong>
          <div class="muted">Energía: ${t.energy.toUpperCase()}</div>
        </div>
        <div style="display:flex;gap:6px">
          ${!t.done ? `<button class="btn btn-primary btn-sm" data-tunnel="${t.id}">Enfocar</button>` : ''}
          <button class="btn btn-secondary btn-sm" data-split="${t.id}">÷3 pasos</button>
          <button class="btn btn-secondary btn-sm" data-toggle-task="${t.id}">${t.done ? '↩' : '✓'}</button>
          <button class="btn btn-secondary btn-sm" data-del-task="${t.id}">✕</button>
        </div>
      </div>
    `).join('') || '<p class="muted">Sin tareas en este nivel de energía.</p>';

    const tunnel = state.tasks.find((t) => t.id === state.tunnelTaskId && !t.done) || state.tasks.find((t) => !t.done);
    document.getElementById('tunnelTaskTitle').textContent = tunnel ? tunnel.title : '¡Todas las tareas completadas!';
    state.tunnelTaskId = tunnel ? tunnel.id : null;
  }

  function renderRoutines() {
    const done = state.routines.filter((r) => r.done).length;
    const pct = state.routines.length ? Math.round((done / state.routines.length) * 100) : 0;
    document.getElementById('routineBar').style.width = `${pct}%`;
    document.getElementById('routineStreak').textContent = String(state.routineStreak);
    document.getElementById('routinesList').innerHTML = state.routines.map((r) => `
      <div class="item-card">
        <label class="inline-chk ${r.done ? 'done-text' : ''}">
          <input type="checkbox" data-routine="${r.id}" ${r.done ? 'checked' : ''} />
          <span>${escapeHtml(r.text)}</span>
        </label>
        <button class="btn btn-secondary btn-sm" data-del-routine="${r.id}">✕</button>
      </div>
    `).join('');
  }

  function renderReader() {
    const txt = document.getElementById('readerInput').value;
    const bionic = document.getElementById('chkBionic').checked;
    const spacing = document.getElementById('chkSpacing').checked;
    const out = document.getElementById('readerOutput');
    out.classList.toggle('wide-spacing', spacing);
    if (!bionic) {
      out.textContent = txt;
      return;
    }
    const html = escapeHtml(txt).split(/(\s+)/).map((tok) => {
      if (!tok.trim() || tok.length < 2) return tok;
      const cut = Math.ceil(tok.length * 0.45);
      return `<b>${tok.slice(0, cut)}</b>${tok.slice(cut)}`;
    }).join('');
    out.innerHTML = html;
  }

  function renderAll() {
    applySettings();
    updateTimerUI();
    renderTasks();
    renderRoutines();
    document.getElementById('readerInput').value = state.readerText;
    renderReader();
  }

  // Events
  document.querySelectorAll('.tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      b.classList.add('active');
      document.getElementById('tab-' + b.dataset.tab).classList.add('active');
    });
  });

  document.getElementById('langSelect').addEventListener('change', (e) => { state.settings.lang = e.target.value; saveState(); applySettings(); });
  document.getElementById('themeSelect').addEventListener('change', (e) => { state.settings.theme = e.target.value; saveState(); applySettings(); });

  document.querySelectorAll('[data-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      clearInterval(timerInterval); timerRunning = false;
      const mins = parseInt(b.dataset.preset, 10);
      timerTotalSec = mins * 60; timerLeftSec = timerTotalSec;
      document.getElementById('btnStartPause').textContent = 'Iniciar';
      updateTimerUI();
    });
  });

  document.getElementById('btnStartPause').addEventListener('click', () => {
    if (timerRunning) {
      clearInterval(timerInterval); timerRunning = false;
      document.getElementById('btnStartPause').textContent = 'Reanudar';
    } else {
      timerRunning = true;
      document.getElementById('btnStartPause').textContent = 'Pausar';
      timerInterval = setInterval(() => {
        timerLeftSec -= 1;
        if (timerLeftSec <= 0) {
          clearInterval(timerInterval); timerRunning = false; timerLeftSec = 0;
          state.sessionsToday += 1; saveState();
          playGentleChime();
          showToast('¡Bloque de enfoque completado!');
          document.getElementById('btnStartPause').textContent = 'Iniciar';
        }
        updateTimerUI();
      }, 1000);
    }
  });

  document.getElementById('btnResetTimer').addEventListener('click', () => {
    clearInterval(timerInterval); timerRunning = false; timerLeftSec = timerTotalSec;
    document.getElementById('btnStartPause').textContent = 'Iniciar';
    updateTimerUI();
  });

  document.querySelectorAll('[data-noise]').forEach((b) => {
    b.addEventListener('click', () => setAmbientNoise(b.dataset.noise));
  });
  document.getElementById('noiseVol').addEventListener('input', (e) => {
    document.getElementById('noiseVolVal').textContent = `${e.target.value}%`;
    if (noiseGain) noiseGain.gain.value = (parseInt(e.target.value, 10) || 0) / 300;
  });

  document.getElementById('btnCompleteTunnel').addEventListener('click', () => {
    if (!state.tunnelTaskId) return;
    const t = state.tasks.find((x) => x.id === state.tunnelTaskId);
    if (t) { t.done = true; saveState(); renderTasks(); playGentleChime(); showToast('¡Tarea completada!'); }
  });

  document.querySelectorAll('[data-energy]').forEach((b) => {
    b.addEventListener('click', () => { state.energyFilter = b.dataset.energy; renderTasks(); });
  });

  document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.tasks.unshift({
      id: 'tk_' + Date.now(),
      title: document.getElementById('taskTitle').value.trim(),
      energy: document.getElementById('taskEnergy').value,
      done: false
    });
    e.target.reset();
    saveState(); renderTasks(); showToast('Tarea agregada');
  });

  document.getElementById('routineForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.routines.push({ id: 'r_' + Date.now(), text: document.getElementById('routineText').value.trim(), done: false });
    e.target.reset(); saveState(); renderRoutines();
  });

  document.getElementById('btnResetRoutines').addEventListener('click', () => {
    if (state.routines.some((r) => r.done)) state.routineStreak += 1;
    state.routines.forEach((r) => { r.done = false; });
    saveState(); renderRoutines(); showToast('Rutina lista para un nuevo día');
  });

  document.body.addEventListener('click', (e) => {
    const tun = e.target.getAttribute('data-tunnel');
    const spl = e.target.getAttribute('data-split');
    const tog = e.target.getAttribute('data-toggle-task');
    const del = e.target.getAttribute('data-del-task');
    const dr = e.target.getAttribute('data-del-routine');
    if (tun) { state.tunnelTaskId = tun; saveState(); renderTasks(); showToast('Fijada en Modo Túnel'); }
    else if (spl) {
      const orig = state.tasks.find((x) => x.id === spl);
      if (orig) {
        state.tasks.unshift(
          { id: 'tk_' + Date.now() + '_3', title: `3/3 Cerrar: ${orig.title}`, energy: 'low', done: false },
          { id: 'tk_' + Date.now() + '_2', title: `2/3 Avanzar 5 min: ${orig.title}`, energy: orig.energy, done: false },
          { id: 'tk_' + Date.now() + '_1', title: `1/3 Abrir y preparar: ${orig.title}`, energy: 'low', done: false }
        );
        saveState(); renderTasks(); showToast('Dividida en 3 micro-pasos');
      }
    } else if (tog) {
      const t = state.tasks.find((x) => x.id === tog);
      if (t) { t.done = !t.done; saveState(); renderTasks(); }
    } else if (del) {
      state.tasks = state.tasks.filter((x) => x.id !== del); saveState(); renderTasks();
    } else if (dr) {
      state.routines = state.routines.filter((x) => x.id !== dr); saveState(); renderRoutines();
    }
  });

  document.body.addEventListener('change', (e) => {
    const rid = e.target.getAttribute('data-routine');
    if (rid) {
      const r = state.routines.find((x) => x.id === rid);
      if (r) { r.done = e.target.checked; saveState(); renderRoutines(); }
    }
  });

  document.getElementById('readerInput').addEventListener('input', (e) => {
    state.readerText = e.target.value; saveState(); renderReader();
  });
  document.getElementById('chkBionic').addEventListener('change', renderReader);
  document.getElementById('chkSpacing').addEventListener('change', renderReader);

  document.getElementById('btnSpeak').addEventListener('click', () => {
    if (!('speechSynthesis' in window)) { showToast('Voz no disponible en este navegador'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(document.getElementById('readerInput').value);
    u.lang = state.settings.lang === 'es' ? 'es-AR' : state.settings.lang;
    window.speechSynthesis.speak(u);
  });
  document.getElementById('btnStopSpeak').addEventListener('click', () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  document.getElementById('sFontScale').addEventListener('input', (e) => {
    document.getElementById('fontScaleVal').textContent = `${e.target.value}%`;
  });
  document.getElementById('btnSaveAccess').addEventListener('click', () => {
    state.settings.fontScale = parseInt(document.getElementById('sFontScale').value, 10) || 100;
    state.settings.reducedMotion = document.getElementById('chkReducedMotion').checked;
    saveState(); applySettings(); showToast('Preferencias guardadas');
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    a.download = 'focusgrid_pro_backup.json'; a.click(); URL.revokeObjectURL(a.href);
  });
  document.getElementById('inputImportJson').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { const d = JSON.parse(r.result); if (d && d.tasks) { state = d; saveState(); renderAll(); showToast('Backup restaurado'); } }
      catch { showToast('JSON inválido'); }
    };
    r.readAsText(f);
  });
  document.getElementById('btnResetDemo').addEventListener('click', () => { state = defaultState(); saveState(); renderAll(); showToast('Plantilla restaurada'); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderAll();
})();
