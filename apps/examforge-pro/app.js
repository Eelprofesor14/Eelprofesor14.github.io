(() => {
  const STORAGE_KEY = 'examforge_pro_state_v1';

  const I18N = {
    es: {
      app_title: 'ExamForge Pro',
      app_subtitle: 'Repaso Espaciado SM-2, Simulacros Cronometrados y Dominio (100% Offline)',
      tab_study: 'Repasar Hoy (SM-2)',
      tab_exam: 'Simulacro Cronometrado',
      tab_decks: 'Mazos & Carga Rápida',
      tab_stats: 'Estadísticas',
      tab_backup: 'Backup & Anki CSV',
      btn_flip: 'Mostrar Respuesta [Espacio]'
    },
    en: {
      app_title: 'ExamForge Pro',
      app_subtitle: 'SM-2 Spaced Repetition, Timed Mock Exams & Mastery (100% Offline)',
      tab_study: 'Study Today (SM-2)',
      tab_exam: 'Timed Mock Exam',
      tab_decks: 'Decks & Bulk Add',
      tab_stats: 'Analytics',
      tab_backup: 'Backup & Anki CSV',
      btn_flip: 'Show Answer [Space]'
    },
    pt: {
      app_title: 'ExamForge Pro',
      app_subtitle: 'Repetição Espaçada SM-2, Simulados e Estatísticas (100% Offline)',
      tab_study: 'Estudar Hoje',
      tab_exam: 'Simulado',
      tab_decks: 'Baralhos',
      tab_stats: 'Estatísticas',
      tab_backup: 'Backup & Anki',
      btn_flip: 'Mostrar Resposta'
    },
    fr: {
      app_title: 'ExamForge Pro',
      app_subtitle: 'Répétition Espacée SM-2, Examens Blancs & Stats (Hors-ligne)',
      tab_study: 'Réviser (SM-2)',
      tab_exam: 'Examen Blanc',
      tab_decks: 'Paquets',
      tab_stats: 'Statistiques',
      tab_backup: 'Sauvegarde',
      btn_flip: 'Voir la réponse'
    },
    de: {
      app_title: 'ExamForge Pro',
      app_subtitle: 'SM-2 Karteikarten, Probeprüfungen & Lernstatistik (Offline)',
      tab_study: 'Heute lernen',
      tab_exam: 'Probeprüfung',
      tab_decks: 'Stapel',
      tab_stats: 'Statistik',
      tab_backup: 'Backup & Anki',
      btn_flip: 'Antwort zeigen'
    },
    ja: {
      app_title: 'ExamForge Pro',
      app_subtitle: 'SM-2間隔反復・模擬試験・学習統計 (完全オフライン)',
      tab_study: '今日の復習',
      tab_exam: '模擬試験',
      tab_decks: 'デッキ管理',
      tab_stats: '学習統計',
      tab_backup: 'バックアップ',
      btn_flip: '答えを見る'
    }
  };

  function todayIso() { return new Date().toISOString().slice(0, 10); }
  function addDays(baseIso, days) {
    const d = new Date(baseIso + 'T12:00:00');
    d.setDate(d.getDate() + Number(days || 0));
    return d.toISOString().slice(0, 10);
  }

  function makeCard(id, deck, front, back) {
    return { id, deck, front, back, reps: 0, interval: 0, ef: 2.5, nextReview: todayIso() };
  }

  function defaultState() {
    return {
      settings: { lang: 'es', theme: 'slate', fontScale: 100 },
      reviewsDone: 0,
      lastExamScore: null,
      cards: [
        makeCard('c1', 'Fundamentos Cloud & IA', '¿Qué resuelve RAG (Retrieval-Augmented Generation)?', 'Inyecta documentos verificados en el contexto del modelo para reducir alucinaciones sin reentrenar pesos.'),
        makeCard('c2', 'Fundamentos Cloud & IA', '¿Cuál es la diferencia clave entre IaaS y PaaS?', 'En IaaS administrás SO y runtime (VMs); en PaaS el proveedor gestiona la plataforma y solo desplegás código.'),
        makeCard('c3', 'Fundamentos Cloud & IA', '¿Para qué sirve Cloud CDN?', 'Cachea contenido estático cerca del usuario final (edge) para bajar latencia y carga en el origen.'),
        makeCard('c4', 'Fundamentos Cloud & IA', '¿Qué significa Idempotencia en APIs?', 'Ejecutar la misma solicitud múltiples veces produce el mismo efecto que ejecutarla una sola vez.'),
        makeCard('c5', 'Inglés Técnico', 'What does "bottleneck" mean in systems?', 'Cuello de botella: componente que limita el rendimiento total de un sistema.'),
        makeCard('c6', 'Inglés Técnico', 'What does "trade-off" mean?', 'Compromiso o intercambio donde ganar una propiedad implica sacrificar otra.'),
        makeCard('c7', 'Inglés Técnico', 'What is "graceful degradation"?', 'Capacidad de un sistema de seguir funcionando en modo reducido cuando falla un componente.'),
        makeCard('c8', 'Inglés Técnico', 'What does "edge case" refer to?', 'Caso límite o condición extrema fuera del flujo habitual que suele causar errores.')
      ]
    };
  }

  let state = loadState();
  let currentCard = null;
  let examSession = null;
  let examTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, settings: { ...defaultState().settings, ...(parsed.settings || {}) } };
    } catch { return defaultState(); }
  }
  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // Real SM-2 Algorithm
  function applySM2(card, quality) {
    if (quality < 3) {
      card.reps = 0;
      card.interval = 0;
      card.nextReview = todayIso();
    } else {
      if (card.reps === 0) card.interval = 1;
      else if (card.reps === 1) card.interval = 6;
      else card.interval = Math.round(card.interval * card.ef);
      card.reps += 1;
      card.ef = Math.max(1.3, card.ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
      card.nextReview = addDays(todayIso(), card.interval);
    }
    state.reviewsDone += 1;
  }

  function getDecks() {
    return [...new Set(state.cards.map((c) => c.deck))];
  }

  function applySettings() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    document.documentElement.style.setProperty('--font-scale', String(state.settings.fontScale / 100));
    document.getElementById('langSelect').value = state.settings.lang;
    document.getElementById('themeSelect').value = state.settings.theme;
    document.getElementById('sFontScale').value = state.settings.fontScale;
    document.getElementById('fontScaleVal').textContent = `${state.settings.fontScale}%`;
    const dict = I18N[state.settings.lang] || I18N.es;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
  }

  function populateDeckSelectors() {
    const decks = getDecks();
    ['studyDeckSelect', 'examDeckSelect'].forEach((id) => {
      const sel = document.getElementById(id);
      const prev = sel.value;
      sel.innerHTML = `<option value="ALL">Todos los Mazos</option>` + decks.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      if (prev && (prev === 'ALL' || decks.includes(prev))) sel.value = prev;
    });
  }

  function renderStudy() {
    const deck = document.getElementById('studyDeckSelect').value || 'ALL';
    const today = todayIso();
    const due = state.cards.filter((c) => (deck === 'ALL' || c.deck === deck) && c.nextReview <= today);
    document.getElementById('studyQueueLbl').textContent = `${due.length} pendientes hoy`;

    const ansEl = document.getElementById('cardAnswer');
    const flipRow = document.getElementById('flipRow');
    const gradeRow = document.getElementById('gradeRow');
    ansEl.classList.add('hidden');
    gradeRow.classList.add('hidden');

    if (due.length === 0) {
      currentCard = null;
      document.getElementById('cardMeta').textContent = '¡AL DÍA!';
      document.getElementById('cardQuestion').textContent = 'Completaste todas las tarjetas pendientes de hoy. Podés hacer un Simulacro Cronometrado o agregar nuevas tarjetas.';
      flipRow.classList.add('hidden');
      return;
    }
    currentCard = due[0];
    document.getElementById('cardMeta').textContent = `${currentCard.deck} • Repeticiones: ${currentCard.reps} • EF: ${currentCard.ef.toFixed(2)}`;
    document.getElementById('cardQuestion').textContent = currentCard.front;
    ansEl.textContent = currentCard.back;
    flipRow.classList.remove('hidden');
  }

  function renderDecksList() {
    const q = (document.getElementById('searchCards').value || '').toLowerCase();
    document.getElementById('totalCardsCount').textContent = String(state.cards.length);
    const filtered = state.cards.filter((c) => !q || c.front.toLowerCase().includes(q) || c.deck.toLowerCase().includes(q));
    document.getElementById('cardsList').innerHTML = filtered.map((c) => `
      <div class="item-card">
        <div>
          <strong>${escapeHtml(c.front)}</strong>
          <div class="muted">${escapeHtml(c.deck)} • Próx: ${c.nextReview} (Int: ${c.interval}d)</div>
        </div>
        <button class="btn btn-secondary btn-sm" data-del-card="${c.id}">✕</button>
      </div>
    `).join('') || '<p class="muted">Sin tarjetas.</p>';
  }

  function renderStats() {
    const mastered = state.cards.filter((c) => c.interval >= 6).length;
    const pct = state.cards.length ? Math.round((mastered / state.cards.length) * 100) : 0;
    document.getElementById('kpiMastery').textContent = `${pct}%`;
    document.getElementById('kpiReviews').textContent = String(state.reviewsDone);
    document.getElementById('kpiLastExam').textContent = state.lastExamScore !== null ? `${state.lastExamScore}%` : '-';

    const decks = getDecks();
    const bars = decks.map((d, idx) => {
      const dc = state.cards.filter((c) => c.deck === d);
      const dm = dc.filter((c) => c.interval >= 6).length;
      const dp = dc.length ? Math.round((dm / dc.length) * 100) : 0;
      const y = 18 + idx * 42;
      return `
        <text x="8" y="${y + 12}" fill="#94a3b8" font-size="12">${escapeHtml(d)} (${dc.length})</text>
        <rect x="200" y="${y}" width="240" height="16" rx="6" fill="#22304f" />
        <rect x="200" y="${y}" width="${Math.round(2.4 * dp)}" height="16" rx="6" fill="#eab308" />
        <text x="450" y="${y + 12}" fill="#f8fafc" font-size="12">${dp}%</text>`;
    }).join('');
    document.getElementById('statsChart').innerHTML = `<svg viewBox="0 0 500 ${Math.max(90, decks.length * 46 + 20)}" width="100%">${bars}</svg>`;
  }

  // Timed Mock Exam Engine
  function startExam() {
    clearInterval(examTimer);
    const deck = document.getElementById('examDeckSelect').value || 'ALL';
    const pool = state.cards.filter((c) => deck === 'ALL' || c.deck === deck);
    if (pool.length < 2) { showToast('Necesitás al menos 2 tarjetas para un simulacro.'); return; }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(10, pool.length));
    const sec = parseInt(document.getElementById('examTimeSelect').value, 10) || 300;
    examSession = { questions: shuffled, idx: 0, correct: 0, wrongIds: [], leftSec: sec };
    examTimer = setInterval(() => {
      examSession.leftSec -= 1;
      const tEl = document.getElementById('examClock');
      if (tEl) tEl.textContent = `${Math.floor(examSession.leftSec / 60)}:${String(examSession.leftSec % 60).padStart(2, '0')}`;
      if (examSession.leftSec <= 0) finishExam();
    }, 1000);
    renderExamQuestion();
  }

  function renderExamQuestion() {
    if (!examSession || examSession.idx >= examSession.questions.length) { finishExam(); return; }
    const q = examSession.questions[examSession.idx];
    const distractors = state.cards.filter((c) => c.id !== q.id).sort(() => Math.random() - 0.5).slice(0, 3).map((c) => c.back);
    const opts = [q.back, ...distractors].sort(() => Math.random() - 0.5);
    document.getElementById('examArea').innerHTML = `
      <div class="card-head">
        <span class="badge">Pregunta ${examSession.idx + 1} / ${examSession.questions.length}</span>
        <strong id="examClock">${Math.floor(examSession.leftSec / 60)}:${String(examSession.leftSec % 60).padStart(2, '0')}</strong>
      </div>
      <h3>${escapeHtml(q.front)}</h3>
      ${opts.map((o) => `<button class="btn btn-secondary exam-opt" data-exam-ans="${o === q.back ? '1' : '0'}">${escapeHtml(o)}</button>`).join('')}
    `;
  }

  function finishExam() {
    clearInterval(examTimer);
    if (!examSession) return;
    const score = Math.round((examSession.correct / Math.max(1, examSession.questions.length)) * 100);
    state.lastExamScore = score;
    saveState();
    const wrongCount = examSession.wrongIds.length;
    document.getElementById('examArea').innerHTML = `
      <h3>Resultado del Simulacro: ${score}% (${examSession.correct}/${examSession.questions.length})</h3>
      <p class="muted">Preguntas falladas: ${wrongCount}.</p>
      ${wrongCount > 0 ? `<button id="btnSendWrongSM2" class="btn btn-primary" type="button">Enviar ${wrongCount} falladas a Repaso Hoy (SM-2)</button>` : '<p>¡Puntaje perfecto!</p>'}
    `;
    const btnW = document.getElementById('btnSendWrongSM2');
    if (btnW) {
      btnW.addEventListener('click', () => {
        examSession.wrongIds.forEach((id) => {
          const c = state.cards.find((x) => x.id === id);
          if (c) { c.nextReview = todayIso(); c.reps = 0; c.interval = 0; }
        });
        saveState(); renderAll(); showToast('Tarjetas falladas enviadas a Repaso Hoy');
      });
    }
    renderStats();
  }

  function renderAll() {
    applySettings();
    populateDeckSelectors();
    renderStudy();
    renderDecksList();
    renderStats();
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
  document.getElementById('studyDeckSelect').addEventListener('change', renderStudy);
  document.getElementById('searchCards').addEventListener('input', renderDecksList);

  document.getElementById('btnShowAnswer').addEventListener('click', () => {
    document.getElementById('cardAnswer').classList.remove('hidden');
    document.getElementById('flipRow').classList.add('hidden');
    document.getElementById('gradeRow').classList.remove('hidden');
  });

  document.querySelectorAll('[data-grade]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!currentCard) return;
      applySM2(currentCard, parseInt(b.dataset.grade, 10));
      saveState(); renderStudy(); renderDecksList(); renderStats();
      showToast(`Próximo repaso en ${currentCard.interval} día(s)`);
    });
  });

  document.getElementById('btnStartExam').addEventListener('click', startExam);
  document.getElementById('examArea').addEventListener('click', (e) => {
    const ans = e.target.getAttribute('data-exam-ans');
    if (ans !== null && examSession) {
      const q = examSession.questions[examSession.idx];
      if (ans === '1') examSession.correct += 1;
      else examSession.wrongIds.push(q.id);
      examSession.idx += 1;
      renderExamQuestion();
    }
  });

  document.getElementById('cardForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const deck = document.getElementById('newDeckName').value.trim() || 'General';
    state.cards.unshift(makeCard('c_' + Date.now(), deck, document.getElementById('newFront').value.trim(), document.getElementById('newBack').value.trim()));
    document.getElementById('newFront').value = '';
    document.getElementById('newBack').value = '';
    saveState(); renderAll(); showToast('Tarjeta guardada');
  });

  document.getElementById('btnBulkImport').addEventListener('click', () => {
    const deck = document.getElementById('newDeckName').value.trim() || 'General';
    const lines = document.getElementById('bulkInput').value.split('\n').map((l) => l.trim()).filter(Boolean);
    let added = 0;
    lines.forEach((line, idx) => {
      const parts = line.split('|');
      if (parts.length >= 2) {
        state.cards.unshift(makeCard(`c_${Date.now()}_${idx}`, deck, parts[0].trim(), parts.slice(1).join('|').trim()));
        added += 1;
      }
    });
    if (added > 0) {
      document.getElementById('bulkInput').value = '';
      saveState(); renderAll(); showToast(`${added} tarjetas importadas`);
    } else {
      showToast('Usá el formato: Pregunta | Respuesta');
    }
  });

  document.getElementById('cardsList').addEventListener('click', (e) => {
    const id = e.target.getAttribute('data-del-card');
    if (id) { state.cards = state.cards.filter((c) => c.id !== id); saveState(); renderAll(); }
  });

  document.getElementById('sFontScale').addEventListener('input', (e) => { document.getElementById('fontScaleVal').textContent = `${e.target.value}%`; });
  document.getElementById('btnSaveAccess').addEventListener('click', () => {
    state.settings.fontScale = parseInt(document.getElementById('sFontScale').value, 10) || 100;
    saveState(); applySettings(); showToast('Escala aplicada');
  });

  document.getElementById('btnExportCsv').addEventListener('click', () => {
    const rows = state.cards.map((c) => `"${c.front.replace(/"/g, '""')}","${c.back.replace(/"/g, '""')}","${c.deck.replace(/"/g, '""')}"`).join('\n');
    downloadFile('examforge_anki.csv', rows, 'text/csv');
  });
  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile('examforge_backup.json', JSON.stringify(state, null, 2), 'application/json');
  });
  document.getElementById('inputImportJson').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { const d = JSON.parse(r.result); if (d && d.cards) { state = d; saveState(); renderAll(); showToast('Backup restaurado'); } }
      catch { showToast('JSON inválido'); }
    };
    r.readAsText(f);
  });
  document.getElementById('btnResetDemo').addEventListener('click', () => { state = defaultState(); saveState(); renderAll(); showToast('Mazos demo restaurados'); });

  function downloadFile(name, content, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderAll();
})();
