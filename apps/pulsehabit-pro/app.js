'use strict';

const STORAGE_KEY = 'pulsehabit_pro_state_v1';

const I18N = {
  es: {
    appTitle: 'PulseHabit Pro',
    appSub: '100% Offline · Sin suscripción · Hábitos, Agua & HIIT',
    btnDyslexic: 'Lectura Fácil',
    tabHabits: 'Hábitos', tabHydration: 'Hidratación', tabWorkout: 'Entreno HIIT', tabStats: 'Progreso & Datos',
    kpiToday: 'Hoy', kpiStreak: 'Racha (días)', kpiWater: 'Agua hoy', kpiWorkouts: 'Entrenos',
    habitsHeading: 'Lista de Hábitos Diarios', btnAdd: 'Agregar',
    hydrationHeading: 'Monitor de Hidratación', waterLogged: 'Registrado hoy', waterGoal: 'Meta diaria', waterProgress: 'Avance', btnSaveGoal: 'Fijar Meta',
    workoutHeading: 'Temporizador HIIT Offline', btnStart: 'Iniciar', btnPause: 'Pausar', btnReset: 'Reiniciar',
    weeklyHeading: 'Constancia de los Últimos 7 Días', backupHeading: 'Respaldo Local (100% Privado)',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON',
    phaseReady: 'LISTO', phaseWork: 'TRABAJO', phaseRest: 'DESCANSO', phaseDone: 'COMPLETADO',
    roundLabel: 'Ronda', savedMsg: 'Guardado localmente', workoutDone: '¡Entreno registrado!'
  },
  en: {
    appTitle: 'PulseHabit Pro',
    appSub: '100% Offline · Zero Subscription · Habits, Water & HIIT',
    btnDyslexic: 'Easy Reading',
    tabHabits: 'Habits', tabHydration: 'Hydration', tabWorkout: 'HIIT Timer', tabStats: 'Stats & Backup',
    kpiToday: 'Today', kpiStreak: 'Streak (days)', kpiWater: 'Water today', kpiWorkouts: 'Workouts',
    habitsHeading: 'Daily Habits Checklist', btnAdd: 'Add',
    hydrationHeading: 'Hydration Tracker', waterLogged: 'Logged today', waterGoal: 'Daily goal', waterProgress: 'Progress', btnSaveGoal: 'Set Goal',
    workoutHeading: 'Offline HIIT Interval Timer', btnStart: 'Start', btnPause: 'Pause', btnReset: 'Reset',
    weeklyHeading: 'Last 7 Days Consistency', backupHeading: 'Local Backup (100% Private)',
    btnExportJson: 'Export JSON', btnExportCsv: 'Export CSV', btnImportJson: 'Import JSON',
    phaseReady: 'READY', phaseWork: 'WORK', phaseRest: 'REST', phaseDone: 'DONE',
    roundLabel: 'Round', savedMsg: 'Saved locally', workoutDone: 'Workout logged!'
  },
  pt: {
    appTitle: 'PulseHabit Pro',
    appSub: '100% Offline · Sem Assinatura · Hábitos, Água & HIIT',
    btnDyslexic: 'Leitura Fácil',
    tabHabits: 'Hábitos', tabHydration: 'Hidratação', tabWorkout: 'Treino HIIT', tabStats: 'Progresso & Dados',
    kpiToday: 'Hoje', kpiStreak: 'Sequência', kpiWater: 'Água hoje', kpiWorkouts: 'Treinos',
    habitsHeading: 'Lista de Hábitos Diários', btnAdd: 'Adicionar',
    hydrationHeading: 'Monitor de Hidratação', waterLogged: 'Registrado hoje', waterGoal: 'Meta diária', waterProgress: 'Progresso', btnSaveGoal: 'Salvar Meta',
    workoutHeading: 'Cronômetro HIIT Offline', btnStart: 'Iniciar', btnPause: 'Pausar', btnReset: 'Reiniciar',
    weeklyHeading: 'Consistência dos Últimos 7 Dias', backupHeading: 'Backup Local (100% Privado)',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON',
    phaseReady: 'PRONTO', phaseWork: 'TREINO', phaseRest: 'DESCANSO', phaseDone: 'CONCLUÍDO',
    roundLabel: 'Série', savedMsg: 'Salvo localmente', workoutDone: 'Treino registrado!'
  },
  fr: {
    appTitle: 'PulseHabit Pro',
    appSub: '100% Hors-ligne · Sans abonnement · Habitudes, Eau & HIIT',
    btnDyslexic: 'Lecture Facile',
    tabHabits: 'Habitudes', tabHydration: 'Hydratation', tabWorkout: 'Timer HIIT', tabStats: 'Stats & Sauvegarde',
    kpiToday: 'Aujourd hui', kpiStreak: 'Série (jours)', kpiWater: 'Eau', kpiWorkouts: 'Séances',
    habitsHeading: 'Habitudes Quotidiennes', btnAdd: 'Ajouter',
    hydrationHeading: 'Suivi Hydratation', waterLogged: 'Bu aujourd hui', waterGoal: 'Objectif', waterProgress: 'Avancement', btnSaveGoal: 'Définir',
    workoutHeading: 'Minuteur HIIT Hors-ligne', btnStart: 'Démarrer', btnPause: 'Pause', btnReset: 'Réinitialiser',
    weeklyHeading: 'Régularité sur 7 Jours', backupHeading: 'Sauvegarde Locale (Privée)',
    btnExportJson: 'Exporter JSON', btnExportCsv: 'Exporter CSV', btnImportJson: 'Importer JSON',
    phaseReady: 'PRÊT', phaseWork: 'EFFORT', phaseRest: 'REPOS', phaseDone: 'TERMINÉ',
    roundLabel: 'Tour', savedMsg: 'Enregistré localement', workoutDone: 'Séance enregistrée !'
  },
  de: {
    appTitle: 'PulseHabit Pro',
    appSub: '100% Offline · Ohne Abo · Gewohnheiten, Wasser & HIIT',
    btnDyslexic: 'Leicht Lesen',
    tabHabits: 'Gewohnheiten', tabHydration: 'Wasser', tabWorkout: 'HIIT-Timer', tabStats: 'Statistik & Backup',
    kpiToday: 'Heute', kpiStreak: 'Serie (Tage)', kpiWater: 'Wasser heute', kpiWorkouts: 'Workouts',
    habitsHeading: 'Tägliche Gewohnheiten', btnAdd: 'Hinzufügen',
    hydrationHeading: 'Wasser-Tracker', waterLogged: 'Heute getrunken', waterGoal: 'Tagesziel', waterProgress: 'Fortschritt', btnSaveGoal: 'Speichern',
    workoutHeading: 'Offline HIIT-Intervalltimer', btnStart: 'Start', btnPause: 'Pause', btnReset: 'Reset',
    weeklyHeading: 'Konstanz der letzten 7 Tage', backupHeading: 'Lokales Backup (100% Privat)',
    btnExportJson: 'JSON exportieren', btnExportCsv: 'CSV exportieren', btnImportJson: 'JSON importieren',
    phaseReady: 'BEREIT', phaseWork: 'WORK', phaseRest: 'PAUSE', phaseDone: 'FERTIG',
    roundLabel: 'Runde', savedMsg: 'Lokal gespeichert', workoutDone: 'Workout gespeichert!'
  },
  ja: {
    appTitle: 'PulseHabit Pro',
    appSub: '完全オフライン・買い切り・習慣・水分＆HIIT',
    btnDyslexic: '読みやすさ重視',
    tabHabits: '習慣', tabHydration: '水分補給', tabWorkout: 'HIITタイマー', tabStats: '統計・バックアップ',
    kpiToday: '今日', kpiStreak: '連続日数', kpiWater: '今日の水分', kpiWorkouts: '運動回数',
    habitsHeading: '毎日の習慣リスト', btnAdd: '追加',
    hydrationHeading: '水分補給トラッカー', waterLogged: '今日の記録', waterGoal: '1日の目標', waterProgress: '達成率', btnSaveGoal: '目標設定',
    workoutHeading: 'オフラインHIITタイマー', btnStart: '開始', btnPause: '一時停止', btnReset: 'リセット',
    weeklyHeading: '直近7日間の達成率', backupHeading: 'ローカルバックアップ（完全非公開）',
    btnExportJson: 'JSON書き出し', btnExportCsv: 'CSV書き出し', btnImportJson: 'JSON読み込み',
    phaseReady: '準備完了', phaseWork: '運動', phaseRest: '休憩', phaseDone: '完了',
    roundLabel: 'ラウンド', savedMsg: 'ローカルに保存しました', workoutDone: 'トレーニングを記録しました！'
  }
};

const PRESETS = {
  hiit20: { work: 20, rest: 10, rounds: 8 },
  full7: { work: 40, rest: 15, rounds: 7 },
  core10: { work: 45, rest: 15, rounds: 10 },
  mob5: { work: 45, rest: 15, rounds: 5 }
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function defaultState() {
  return {
    lang: 'es',
    theme: 'midnight',
    dyslexic: false,
    waterGoal: 2500,
    workoutsTotal: 0,
    habits: [
      { id: 'h1', name: 'Beber 2L de agua' },
      { id: 'h2', name: 'Moverse 15 min / HIIT' },
      { id: 'h3', name: 'Estiramiento / postura' },
      { id: 'h4', name: 'Dormir 7+ horas' }
    ],
    daily: {}
  };
}

let state = loadState();
let timerHandle = null;
let timerState = { running: false, phase: 'ready', round: 1, secLeft: 20, preset: 'hiit20' };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return Object.assign(defaultState(), JSON.parse(raw));
  } catch (_e) {}
  return defaultState();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_e) {}
}

function ensureDay(day) {
  if (!state.daily[day]) state.daily[day] = { doneIds: [], waterMl: 0 };
  return state.daily[day];
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2200);
}

function beep(freq, dur) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (_e) {}
}

function calcStreak() {
  let streak = 0;
  const now = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const rec = state.daily[key];
    if (rec && rec.doneIds && rec.doneIds.length > 0) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

function applyI18n() {
  const dict = I18N[state.lang] || I18N.es;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (dict[k]) el.textContent = dict[k];
  });
}

function renderAll() {
  document.body.setAttribute('data-theme', state.theme);
  document.body.classList.toggle('dyslexic', !!state.dyslexic);
  document.getElementById('langSelect').value = state.lang;
  document.getElementById('themeSelect').value = state.theme;
  applyI18n();

  const day = ensureDay(todayKey());
  const total = state.habits.length || 1;
  const doneCount = state.habits.filter((h) => day.doneIds.includes(h.id)).length;
  const pct = Math.round((doneCount / total) * 100);

  document.getElementById('kpiTodayPct').textContent = pct + '%';
  document.getElementById('kpiStreak').textContent = String(calcStreak());
  document.getElementById('kpiWaterMini').textContent = day.waterMl + ' ml';
  document.getElementById('kpiWorkouts').textContent = String(state.workoutsTotal);
  document.getElementById('habitsProgress').style.width = pct + '%';

  const list = document.getElementById('habitsList');
  list.innerHTML = '';
  state.habits.forEach((h) => {
    const isDone = day.doneIds.includes(h.id);
    const row = document.createElement('div');
    row.className = 'habit-item' + (isDone ? ' done' : '');
    row.innerHTML = `
      <div class="habit-left">
        <button type="button" class="check-btn ${isDone ? 'checked' : ''}" data-toggle="${h.id}">${isDone ? '✓' : ''}</button>
        <span>${h.name}</span>
      </div>
      <button type="button" data-del="${h.id}" aria-label="Delete">✕</button>
    `;
    list.appendChild(row);
  });

  // Hydration
  const wPct = Math.min(100, Math.round((day.waterMl / Math.max(500, state.waterGoal)) * 100));
  document.getElementById('waterCurrent').textContent = day.waterMl + ' ml';
  document.getElementById('waterGoalVal').textContent = state.waterGoal + ' ml';
  document.getElementById('waterPct').textContent = wPct + '%';
  document.getElementById('waterBar').style.width = wPct + '%';
  document.getElementById('waterGoalInput').value = state.waterGoal;

  renderWeeklyChart();
  renderTimer();
}

function renderWeeklyChart() {
  const chart = document.getElementById('weeklyChart');
  chart.innerHTML = '';
  const now = new Date();
  const total = Math.max(1, state.habits.length);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const rec = state.daily[key];
    const pct = rec ? Math.round(((rec.doneIds || []).length / total) * 100) : 0;
    const col = document.createElement('div');
    col.className = 'bar-col';
    col.innerHTML = `<div class="bar-rect" style="height:${Math.max(6, pct)}%"></div><div class="bar-lbl">${key.slice(5)}</div>`;
    chart.appendChild(col);
  }
}

function renderTimer() {
  const dict = I18N[state.lang] || I18N.es;
  const preset = PRESETS[timerState.preset];
  const mm = String(Math.floor(timerState.secLeft / 60)).padStart(2, '0');
  const ss = String(timerState.secLeft % 60).padStart(2, '0');
  document.getElementById('timerClock').textContent = `${mm}:${ss}`;
  const pill = document.getElementById('timerPhase');
  pill.className = 'phase-pill ' + (timerState.phase === 'work' ? 'work' : (timerState.phase === 'rest' ? 'rest' : ''));
  const map = { ready: dict.phaseReady, work: dict.phaseWork, rest: dict.phaseRest, done: dict.phaseDone };
  pill.textContent = map[timerState.phase] || dict.phaseReady;
  document.getElementById('timerRoundInfo').textContent = `${dict.roundLabel} ${timerState.round} / ${preset.rounds}`;
}

function tickTimer() {
  const preset = PRESETS[timerState.preset];
  const dict = I18N[state.lang] || I18N.es;
  if (timerState.secLeft > 1) {
    timerState.secLeft--;
  } else if (timerState.phase === 'work') {
    if (timerState.round >= preset.rounds) {
      clearInterval(timerHandle);
      timerHandle = null;
      timerState.running = false;
      timerState.phase = 'done';
      timerState.secLeft = 0;
      state.workoutsTotal += 1;
      saveState();
      beep(880, 0.35);
      showToast(dict.workoutDone);
      renderAll();
      return;
    }
    timerState.phase = 'rest';
    timerState.secLeft = preset.rest;
    beep(440, 0.2);
  } else {
    timerState.round++;
    timerState.phase = 'work';
    timerState.secLeft = preset.work;
    beep(660, 0.2);
  }
  renderTimer();
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Event bindings
document.querySelectorAll('nav.tabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav.tabs button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.getAttribute('data-tab');
    ['habits', 'hydration', 'workout', 'stats'].forEach((t) => {
      document.getElementById('tab-' + t).classList.toggle('hidden', t !== target);
    });
  });
});

document.getElementById('langSelect').addEventListener('change', (e) => {
  state.lang = e.target.value;
  saveState();
  renderAll();
});

document.getElementById('themeSelect').addEventListener('change', (e) => {
  state.theme = e.target.value;
  saveState();
  renderAll();
});

document.getElementById('dyslexicBtn').addEventListener('click', () => {
  state.dyslexic = !state.dyslexic;
  saveState();
  renderAll();
});

document.getElementById('habitsList').addEventListener('click', (e) => {
  const toggleId = e.target.getAttribute('data-toggle');
  const delId = e.target.getAttribute('data-del');
  const day = ensureDay(todayKey());
  if (toggleId) {
    if (day.doneIds.includes(toggleId)) day.doneIds = day.doneIds.filter((x) => x !== toggleId);
    else { day.doneIds.push(toggleId); beep(740, 0.12); }
    saveState();
    renderAll();
  } else if (delId) {
    state.habits = state.habits.filter((h) => h.id !== delId);
    saveState();
    renderAll();
  }
});

document.getElementById('addHabitForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('newHabitInput');
  const txt = inp.value.trim();
  if (!txt) return;
  state.habits.push({ id: 'h' + Date.now(), name: txt });
  inp.value = '';
  saveState();
  renderAll();
});

document.querySelectorAll('[data-water]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const delta = parseInt(btn.getAttribute('data-water'), 10);
    const day = ensureDay(todayKey());
    day.waterMl = Math.max(0, day.waterMl + delta);
    saveState();
    renderAll();
  });
});

document.getElementById('saveWaterGoalBtn').addEventListener('click', () => {
  const val = parseInt(document.getElementById('waterGoalInput').value, 10);
  if (val >= 500 && val <= 6000) {
    state.waterGoal = val;
    saveState();
    renderAll();
    showToast((I18N[state.lang] || I18N.es).savedMsg);
  }
});

document.getElementById('presetSelect').addEventListener('change', (e) => {
  clearInterval(timerHandle);
  timerHandle = null;
  const p = e.target.value;
  timerState = { running: false, phase: 'ready', round: 1, secLeft: PRESETS[p].work, preset: p };
  renderTimer();
});

document.getElementById('startTimerBtn').addEventListener('click', () => {
  if (timerState.running) return;
  if (timerState.phase === 'ready' || timerState.phase === 'done') {
    const p = PRESETS[timerState.preset];
    timerState.phase = 'work';
    timerState.round = 1;
    timerState.secLeft = p.work;
    beep(660, 0.18);
  }
  timerState.running = true;
  timerHandle = setInterval(tickTimer, 1000);
  renderTimer();
});

document.getElementById('pauseTimerBtn').addEventListener('click', () => {
  clearInterval(timerHandle);
  timerHandle = null;
  timerState.running = false;
});

document.getElementById('resetTimerBtn').addEventListener('click', () => {
  clearInterval(timerHandle);
  timerHandle = null;
  const p = PRESETS[timerState.preset];
  timerState = { running: false, phase: 'ready', round: 1, secLeft: p.work, preset: timerState.preset };
  renderTimer();
});

document.getElementById('exportJsonBtn').addEventListener('click', () => {
  downloadFile('pulsehabit_pro_backup.json', JSON.stringify(state, null, 2), 'application/json');
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const rows = ['date,habits_done,water_ml'];
  Object.keys(state.daily).sort().forEach((d) => {
    const r = state.daily[d];
    rows.push(`${d},${(r.doneIds || []).length},${r.waterMl || 0}`);
  });
  downloadFile('pulsehabit_pro_log.csv', rows.join('\n'), 'text/csv');
});

document.getElementById('importJsonInput').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      state = Object.assign(defaultState(), parsed);
      saveState();
      renderAll();
      showToast((I18N[state.lang] || I18N.es).savedMsg);
    } catch (_err) {}
  };
  reader.readAsText(file);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

renderAll();
