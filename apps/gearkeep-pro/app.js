'use strict';

const STORAGE_KEY = 'gearkeep_pro_v1';

const I18N = {
  es: {
    appTitle: 'GearKeep Pro', appSub: '100% Offline · Sin suscripción · Auto, Moto & Hogar',
    btnDyslexic: 'Lectura Fácil',
    tabTasks: 'Alertas & Services', tabAssets: 'Vehículos & Hogar', tabHistory: 'Historial & Gastos', tabStats: 'Resumen & Datos',
    kpiAssets: 'Activos', kpiSoon: 'Próximos', kpiOverdue: 'Vencidos', kpiSpend: 'Gasto Total',
    addTaskHeading: 'Programar Mantenimiento', btnAddTask: 'Guardar Alerta',
    radarHeading: 'Radar de Mantenimiento (Fecha & Km)', addAssetHeading: 'Agregar Vehículo o Equipo del Hogar',
    btnAddAsset: 'Agregar', assetsListHeading: 'Mis Activos', historyHeading: 'Historial de Services Realizados',
    chartHeading: 'Gasto Acumulado por Activo', backupHeading: 'Respaldo Local (100% Privado)',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON',
    stOverdue: 'VENCIDO', stSoon: 'PRONTO', stOk: 'OK', btnDone: 'Completado', btnUpdateKm: '+500 km',
    toastSaved: 'Guardado localmente', toastLogged: 'Service registrado y próxima fecha actualizada'
  },
  en: {
    appTitle: 'GearKeep Pro', appSub: '100% Offline · Zero Subscription · Vehicle & Home Log',
    btnDyslexic: 'Easy Reading',
    tabTasks: 'Service Alerts', tabAssets: 'Vehicles & Home', tabHistory: 'History & Costs', tabStats: 'Stats & Backup',
    kpiAssets: 'Assets', kpiSoon: 'Due Soon', kpiOverdue: 'Overdue', kpiSpend: 'Total Spend',
    addTaskHeading: 'Schedule Maintenance', btnAddTask: 'Save Alert',
    radarHeading: 'Maintenance Radar (Date & Odometer)', addAssetHeading: 'Add Vehicle or Home System',
    btnAddAsset: 'Add', assetsListHeading: 'My Assets', historyHeading: 'Completed Service History',
    chartHeading: 'Cumulative Spend by Asset', backupHeading: 'Local Backup (100% Private)',
    btnExportJson: 'Export JSON', btnExportCsv: 'Export CSV', btnImportJson: 'Import JSON',
    stOverdue: 'OVERDUE', stSoon: 'DUE SOON', stOk: 'OK', btnDone: 'Done', btnUpdateKm: '+500 km',
    toastSaved: 'Saved locally', toastLogged: 'Service logged & next due date scheduled'
  },
  pt: {
    appTitle: 'GearKeep Pro', appSub: '100% Offline · Sem Assinatura · Carro, Moto & Casa',
    btnDyslexic: 'Leitura Fácil',
    tabTasks: 'Alertas & Revisões', tabAssets: 'Veículos & Casa', tabHistory: 'Histórico & Gastos', tabStats: 'Resumo & Dados',
    kpiAssets: 'Ativos', kpiSoon: 'Em breve', kpiOverdue: 'Atrasados', kpiSpend: 'Gasto Total',
    addTaskHeading: 'Agendar Manutenção', btnAddTask: 'Salvar Alerta',
    radarHeading: 'Radar de Manutenção (Data & Km)', addAssetHeading: 'Adicionar Veículo ou Equipamento',
    btnAddAsset: 'Adicionar', assetsListHeading: 'Meus Ativos', historyHeading: 'Histórico de Serviços',
    chartHeading: 'Gasto Acumulado por Ativo', backupHeading: 'Backup Local (100% Privado)',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON',
    stOverdue: 'ATRASADO', stSoon: 'EM BREVE', stOk: 'OK', btnDone: 'Concluído', btnUpdateKm: '+500 km',
    toastSaved: 'Salvo localmente', toastLogged: 'Serviço registrado e próxima revisão agendada'
  },
  fr: {
    appTitle: 'GearKeep Pro', appSub: '100% Hors-ligne · Sans abonnement · Auto, Moto & Maison',
    btnDyslexic: 'Lecture Facile',
    tabTasks: 'Alertes Entretien', tabAssets: 'Véhicules & Maison', tabHistory: 'Historique & Coûts', tabStats: 'Stats & Sauvegarde',
    kpiAssets: 'Biens', kpiSoon: 'Bientôt', kpiOverdue: 'En retard', kpiSpend: 'Total Dépensé',
    addTaskHeading: 'Planifier un Entretien', btnAddTask: 'Enregistrer',
    radarHeading: 'Radar d Entretien (Date & Km)', addAssetHeading: 'Ajouter Véhicule ou Équipement',
    btnAddAsset: 'Ajouter', assetsListHeading: 'Mes Biens', historyHeading: 'Historique des Entretiens',
    chartHeading: 'Dépenses par Bien', backupHeading: 'Sauvegarde Locale (Privée)',
    btnExportJson: 'Exporter JSON', btnExportCsv: 'Exporter CSV', btnImportJson: 'Importer JSON',
    stOverdue: 'RETARD', stSoon: 'BIENTÔT', stOk: 'OK', btnDone: 'Fait', btnUpdateKm: '+500 km',
    toastSaved: 'Enregistré', toastLogged: 'Entretien noté et prochaine échéance calculée'
  },
  de: {
    appTitle: 'GearKeep Pro', appSub: '100% Offline · Ohne Abo · Fahrzeug & Haus Wartung',
    btnDyslexic: 'Leicht Lesen',
    tabTasks: 'Wartungs-Alerts', tabAssets: 'Fahrzeuge & Haus', tabHistory: 'Verlauf & Kosten', tabStats: 'Statistik & Backup',
    kpiAssets: 'Objekte', kpiSoon: 'Bald fällig', kpiOverdue: 'Überfällig', kpiSpend: 'Gesamtkosten',
    addTaskHeading: 'Wartung planen', btnAddTask: 'Speichern',
    radarHeading: 'Wartungs-Radar (Datum & km)', addAssetHeading: 'Fahrzeug oder Hausgerät hinzufügen',
    btnAddAsset: 'Hinzufügen', assetsListHeading: 'Meine Objekte', historyHeading: 'Wartungshistorie',
    chartHeading: 'Ausgaben pro Objekt', backupHeading: 'Lokales Backup (100% Privat)',
    btnExportJson: 'JSON exportieren', btnExportCsv: 'CSV exportieren', btnImportJson: 'JSON importieren',
    stOverdue: 'ÜBERFÄLLIG', stSoon: 'BALD', stOk: 'OK', btnDone: 'Erledigt', btnUpdateKm: '+500 km',
    toastSaved: 'Gespeichert', toastLogged: 'Wartung gespeichert & nächster Termin geplant'
  },
  ja: {
    appTitle: 'GearKeep Pro', appSub: '完全オフライン・買い切り・車・バイク・住宅メンテ帳',
    btnDyslexic: '読みやすさ重視',
    tabTasks: '整備アラート', tabAssets: '車両・設備', tabHistory: '履歴・費用', tabStats: '統計・バックアップ',
    kpiAssets: '登録数', kpiSoon: '期限間近', kpiOverdue: '期限超過', kpiSpend: '累計費用',
    addTaskHeading: 'メンテナンス予定を追加', btnAddTask: 'アラート保存',
    radarHeading: 'メンテレーダー（日付＆走行距離）', addAssetHeading: '車両または住宅設備を追加',
    btnAddAsset: '追加', assetsListHeading: '登録一覧', historyHeading: '実施済み整備履歴',
    chartHeading: '対象別の累計費用', backupHeading: 'ローカルバックアップ（完全非公開）',
    btnExportJson: 'JSON書き出し', btnExportCsv: 'CSV書き出し', btnImportJson: 'JSON読み込み',
    stOverdue: '超過', stSoon: '間近', stOk: '良好', btnDone: '完了', btnUpdateKm: '+500 km',
    toastSaved: '保存しました', toastLogged: '整備を記録し次回予定を更新しました'
  }
};

function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysUntil(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const t = new Date(isoDate + 'T00:00:00');
  return Math.round((t - today) / 86400000);
}

function defaultState() {
  return {
    lang: 'es', theme: 'slate', dyslexic: false,
    assets: [
      { id: 'a1', name: 'Auto Principal', type: 'car', km: 64500 },
      { id: 'a2', name: 'Casa / Aire Acondicionado', type: 'home', km: 0 }
    ],
    tasks: [
      { id: 't1', assetId: 'a1', title: 'Cambio de aceite y filtro', dueDate: addDaysIso(10), dueKm: 65000, intervalDays: 180, estCost: 65000 },
      { id: 't2', assetId: 'a1', title: 'VTV / Revisión Técnica', dueDate: addDaysIso(45), dueKm: 0, intervalDays: 365, estCost: 42000 },
      { id: 't3', assetId: 'a2', title: 'Limpieza filtros Aire Acondicionado', dueDate: addDaysIso(5), dueKm: 0, intervalDays: 90, estCost: 0 }
    ],
    history: [
      { id: 'h1', assetId: 'a1', title: 'Rotación y balanceo', date: addDaysIso(-40), km: 62000, cost: 28000 }
    ]
  };
}

let state = loadState();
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
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2200);
}

function getAsset(id) {
  return state.assets.find((a) => a.id === id) || { name: '—', km: 0, type: 'home' };
}

function taskStatus(task, dict) {
  const a = getAsset(task.assetId);
  const d = daysUntil(task.dueDate);
  const kmLeft = task.dueKm > 0 ? (task.dueKm - a.km) : 999999;
  if (d < 0 || kmLeft <= 0) return { cls: 'overdue', label: dict.stOverdue, rank: 0, d, kmLeft };
  if (d <= 14 || kmLeft <= 500) return { cls: 'soon', label: dict.stSoon, rank: 1, d, kmLeft };
  return { cls: 'ok', label: dict.stOk, rank: 2, d, kmLeft };
}

function applyI18n() {
  const dict = I18N[state.lang] || I18N.es;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (dict[k]) el.textContent = dict[k];
  });
}

function renderAll() {
  const dict = I18N[state.lang] || I18N.es;
  document.body.setAttribute('data-theme', state.theme);
  document.body.classList.toggle('dyslexic', !!state.dyslexic);
  document.getElementById('langSelect').value = state.lang;
  document.getElementById('themeSelect').value = state.theme;
  applyI18n();

  // Populate asset selects
  const selTask = document.getElementById('taskAsset');
  const prevTaskVal = selTask.value;
  selTask.innerHTML = '';
  const selHist = document.getElementById('historyFilter');
  const prevHistVal = selHist.value || 'all';
  selHist.innerHTML = '<option value="all">Todos</option>';
  state.assets.forEach((a) => {
    const o1 = document.createElement('option'); o1.value = a.id; o1.textContent = a.name; selTask.appendChild(o1);
    const o2 = document.createElement('option'); o2.value = a.id; o2.textContent = a.name; selHist.appendChild(o2);
  });
  if (prevTaskVal) selTask.value = prevTaskVal;
  selHist.value = prevHistVal;

  // KPIs
  let soon = 0; let over = 0;
  state.tasks.forEach((t) => {
    const st = taskStatus(t, dict);
    if (st.cls === 'overdue') over++;
    else if (st.cls === 'soon') soon++;
  });
  const totalSpend = state.history.reduce((acc, h) => acc + (Number(h.cost) || 0), 0);
  document.getElementById('kpiAssets').textContent = String(state.assets.length);
  document.getElementById('kpiSoon').textContent = String(soon);
  document.getElementById('kpiOverdue').textContent = String(over);
  document.getElementById('kpiSpend').textContent = '$' + totalSpend.toFixed(0);

  // Tasks list sorted by urgency
  const tList = document.getElementById('tasksList');
  tList.innerHTML = '';
  [...state.tasks]
    .sort((a, b) => taskStatus(a, dict).rank - taskStatus(b, dict).rank || a.dueDate.localeCompare(b.dueDate))
    .forEach((t) => {
      const a = getAsset(t.assetId);
      const st = taskStatus(t, dict);
      const kmTxt = t.dueKm > 0 ? ` · ${t.dueKm} km (actual ${a.km} km)` : '';
      const row = document.createElement('div');
      row.className = 'item-row ' + st.cls;
      row.innerHTML = `
        <div>
          <strong>${t.title}</strong> <span class="badge ${st.cls}">${st.label}</span>
          <div style="font-size:0.8rem; color:var(--muted);">${a.name} · ${t.dueDate} (${st.d}d)${kmTxt} · $${Number(t.estCost || 0).toFixed(0)}</div>
        </div>
        <div class="controls-row">
          <button type="button" class="ok" data-done="${t.id}">${dict.btnDone}</button>
          <button type="button" data-deltask="${t.id}">✕</button>
        </div>
      `;
      tList.appendChild(row);
    });

  // Assets list
  const aList = document.getElementById('assetsList');
  aList.innerHTML = '';
  state.assets.forEach((a) => {
    const spend = state.history.filter((h) => h.assetId === a.id).reduce((s, x) => s + (Number(x.cost) || 0), 0);
    const row = document.createElement('div');
    row.className = 'item-row';
    row.innerHTML = `
      <div>
        <strong>${a.name}</strong> <span class="badge ok">${a.type.toUpperCase()}</span>
        <div style="font-size:0.8rem; color:var(--muted);">${a.km} km · $${spend.toFixed(0)}</div>
      </div>
      <div class="controls-row">
        <button type="button" class="secondary" data-addkm="${a.id}">${dict.btnUpdateKm}</button>
        <button type="button" data-delasset="${a.id}">✕</button>
      </div>
    `;
    aList.appendChild(row);
  });

  // History list
  const hList = document.getElementById('historyList');
  hList.innerHTML = '';
  const hf = selHist.value || 'all';
  state.history
    .filter((h) => hf === 'all' || h.assetId === hf)
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((h) => {
      const a = getAsset(h.assetId);
      const row = document.createElement('div');
      row.className = 'item-row';
      row.innerHTML = `
        <div>
          <strong>${h.title}</strong> — $${Number(h.cost || 0).toFixed(0)}
          <div style="font-size:0.8rem; color:var(--muted);">${a.name} · ${h.date} · ${h.km} km</div>
        </div>
        <button type="button" data-delhist="${h.id}">✕</button>
      `;
      hList.appendChild(row);
    });

  // Spend Chart
  const chart = document.getElementById('spendChart');
  chart.innerHTML = '';
  const spends = state.assets.map((a) => ({
    name: a.name,
    val: state.history.filter((h) => h.assetId === a.id).reduce((s, x) => s + (Number(x.cost) || 0), 0)
  }));
  const maxS = Math.max(1, ...spends.map((x) => x.val));
  spends.forEach((s) => {
    const h = Math.round((s.val / maxS) * 100);
    const col = document.createElement('div');
    col.className = 'bar-col';
    col.innerHTML = `<div class="bar-rect" style="height:${Math.max(6, h)}%"></div><div class="bar-lbl">${s.name}<br>$${s.val.toFixed(0)}</div>`;
    chart.appendChild(col);
  });
}

document.getElementById('taskDueDate').value = addDaysIso(30);

document.querySelectorAll('nav.tabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav.tabs button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.getAttribute('data-tab');
    ['tasks', 'assets', 'history', 'stats'].forEach((t) => {
      document.getElementById('tab-' + t).classList.toggle('hidden', t !== target);
    });
  });
});

document.getElementById('langSelect').addEventListener('change', (e) => { state.lang = e.target.value; saveState(); renderAll(); });
document.getElementById('themeSelect').addEventListener('change', (e) => { state.theme = e.target.value; saveState(); renderAll(); });
document.getElementById('dyslexicBtn').addEventListener('click', () => { state.dyslexic = !state.dyslexic; saveState(); renderAll(); });
document.getElementById('historyFilter').addEventListener('change', renderAll);

document.getElementById('taskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  if (!title || !state.assets.length) return;
  state.tasks.push({
    id: 't' + Date.now(),
    assetId: document.getElementById('taskAsset').value,
    title,
    dueDate: document.getElementById('taskDueDate').value || addDaysIso(30),
    dueKm: Math.max(0, parseInt(document.getElementById('taskDueKm').value, 10) || 0),
    intervalDays: Math.max(7, parseInt(document.getElementById('taskIntervalDays').value, 10) || 180),
    estCost: Math.max(0, parseFloat(document.getElementById('taskEstCost').value) || 0)
  });
  document.getElementById('taskTitle').value = '';
  saveState(); renderAll();
  showToast((I18N[state.lang] || I18N.es).toastSaved);
});

document.getElementById('tasksList').addEventListener('click', (e) => {
  const doneId = e.target.getAttribute('data-done');
  const delId = e.target.getAttribute('data-deltask');
  if (doneId) {
    const t = state.tasks.find((x) => x.id === doneId);
    if (t) {
      const a = getAsset(t.assetId);
      state.history.push({
        id: 'h' + Date.now(), assetId: t.assetId, title: t.title,
        date: new Date().toISOString().slice(0, 10), km: a.km, cost: t.estCost || 0
      });
      t.dueDate = addDaysIso(t.intervalDays || 180);
      if (t.dueKm > 0) t.dueKm = a.km + 10000;
      saveState(); renderAll();
      showToast((I18N[state.lang] || I18N.es).toastLogged);
    }
  } else if (delId) {
    state.tasks = state.tasks.filter((x) => x.id !== delId);
    saveState(); renderAll();
  }
});

document.getElementById('assetForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('assetName').value.trim();
  if (!name) return;
  state.assets.push({
    id: 'a' + Date.now(), name,
    type: document.getElementById('assetType').value,
    km: Math.max(0, parseInt(document.getElementById('assetKm').value, 10) || 0)
  });
  document.getElementById('assetName').value = '';
  saveState(); renderAll();
  showToast((I18N[state.lang] || I18N.es).toastSaved);
});

document.getElementById('assetsList').addEventListener('click', (e) => {
  const addKm = e.target.getAttribute('data-addkm');
  const delA = e.target.getAttribute('data-delasset');
  if (addKm) {
    const a = state.assets.find((x) => x.id === addKm);
    if (a) a.km += 500;
    saveState(); renderAll();
  } else if (delA) {
    state.assets = state.assets.filter((x) => x.id !== delA);
    saveState(); renderAll();
  }
});

document.getElementById('historyList').addEventListener('click', (e) => {
  const delH = e.target.getAttribute('data-delhist');
  if (delH) {
    state.history = state.history.filter((x) => x.id !== delH);
    saveState(); renderAll();
  }
});

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('exportJsonBtn').addEventListener('click', () => {
  downloadFile('gearkeep_pro_backup.json', JSON.stringify(state, null, 2), 'application/json');
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const rows = ['date,asset,service,km,cost'];
  state.history.forEach((h) => rows.push(`${h.date},"${getAsset(h.assetId).name.replace(/"/g, '""')}","${h.title.replace(/"/g, '""')}",${h.km},${h.cost}`));
  downloadFile('gearkeep_pro_history.csv', rows.join('\n'), 'text/csv');
});

document.getElementById('importJsonInput').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      state = Object.assign(defaultState(), JSON.parse(String(r.result)));
      saveState(); renderAll();
      showToast((I18N[state.lang] || I18N.es).toastSaved);
    } catch (_err) {}
  };
  r.readAsText(file);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

renderAll();
