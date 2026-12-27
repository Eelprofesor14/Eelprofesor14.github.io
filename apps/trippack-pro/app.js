'use strict';

const STORAGE_KEY = 'trippack_pro_state_v1';

const I18N = {
  es: {
    subtitle: '100% Offline · Sin suscripción · Viajes locales', dyslexicBtn: 'Lectura fácil',
    tabItinerary: 'Itinerario', tabPacking: 'Valija', tabBudget: 'Gastos y División', tabSummary: 'Resumen y Respaldo',
    kpiStops: 'Actividades', kpiPacked: 'Valija lista', kpiTotalSpend: 'Gasto total', kpiPerPerson: 'Promedio / persona',
    addStopTitle: 'Agregar parada o actividad', lblDay: 'Día #', lblTime: 'Hora', lblActivity: 'Actividad / Lugar', lblCategory: 'Categoría', lblCode: 'Código / Nota',
    btnAddStop: 'Agregar al itinerario', itineraryListTitle: 'Agenda por días',
    packingTitle: 'Valija inteligente', presetWeekend: '+ Escapada 3 días', presetBeach: '+ Playa / Verano', presetWork: '+ Trabajo / Remoto',
    lblItem: 'Artículo', lblQty: 'Cantidad', btnAddPack: 'Agregar a la valija', packingListTitle: 'Lista de equipaje',
    addExpenseTitle: 'Registrar gasto del viaje', lblDesc: 'Concepto', lblAmount: 'Monto', lblPayer: 'Pagó', btnAddExpense: 'Guardar gasto',
    splitTitle: 'Saldos y división grupal', expenseListTitle: 'Historial de gastos',
    chartTitle: 'Gasto del viaje por categoría', backupTitle: 'Respaldo 100% local', backupDesc: 'Sin nube ni cuentas. Exportá o importá tu viaje en JSON o CSV.',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON', btnResetDemo: 'Restaurar demo',
    catTransport: 'Transporte', catLodging: 'Alojamiento', catFood: 'Comida', catActivity: 'Actividad', catDocs: 'Documento', catOther: 'Otros',
    packClothes: 'Ropa', packDocs: 'Documentos', packTech: 'Tecnología', packHygiene: 'Higiene', packHealth: 'Salud',
    btnDone: 'Listo', btnDelete: 'Eliminar', dayPrefix: 'Día', receives: 'Recibe', owes: 'Debe', settled: 'Al día',
    emptyItinerary: 'No hay actividades cargadas.', emptyPacking: 'La valija está vacía.', emptyExpenses: 'No hay gastos registrados.',
    toastSaved: 'Guardado localmente', toastPreset: 'Plantilla agregada a la valija', toastDeleted: 'Eliminado', toastExported: 'Archivo exportado', toastImported: 'Viaje importado', toastError: 'JSON inválido'
  },
  en: {
    subtitle: '100% Offline · Zero Subscription · Local Travel', dyslexicBtn: 'Easy Read',
    tabItinerary: 'Itinerary', tabPacking: 'Packing', tabBudget: 'Budget & Split', tabSummary: 'Summary & Backup',
    kpiStops: 'Activities', kpiPacked: 'Packed', kpiTotalSpend: 'Total Spend', kpiPerPerson: 'Avg / Person',
    addStopTitle: 'Add stop or activity', lblDay: 'Day #', lblTime: 'Time', lblActivity: 'Activity / Place', lblCategory: 'Category', lblCode: 'Booking / Note',
    btnAddStop: 'Add to itinerary', itineraryListTitle: 'Day-by-Day Schedule',
    packingTitle: 'Smart Packing List', presetWeekend: '+ 3-Day Weekend', presetBeach: '+ Beach / Summer', presetWork: '+ Remote Work',
    lblItem: 'Item', lblQty: 'Qty', btnAddPack: 'Add to bag', packingListTitle: 'Luggage Checklist',
    addExpenseTitle: 'Log trip expense', lblDesc: 'Description', lblAmount: 'Amount', lblPayer: 'Paid by', btnAddExpense: 'Save expense',
    splitTitle: 'Group Split Balances', expenseListTitle: 'Expense Log',
    chartTitle: 'Trip spending by category', backupTitle: '100% Local Backup', backupDesc: 'No cloud or accounts. Export or import your trip in JSON or CSV.',
    btnExportJson: 'Export JSON', btnExportCsv: 'Export CSV', btnImportJson: 'Import JSON', btnResetDemo: 'Restore demo',
    catTransport: 'Transport', catLodging: 'Lodging', catFood: 'Food', catActivity: 'Activity', catDocs: 'Document', catOther: 'Other',
    packClothes: 'Clothes', packDocs: 'Documents', packTech: 'Tech', packHygiene: 'Toiletries', packHealth: 'Health',
    btnDone: 'Done', btnDelete: 'Delete', dayPrefix: 'Day', receives: 'Receives', owes: 'Owes', settled: 'Settled',
    emptyItinerary: 'No activities yet.', emptyPacking: 'Packing list is empty.', emptyExpenses: 'No expenses recorded.',
    toastSaved: 'Saved locally', toastPreset: 'Preset added to packing list', toastDeleted: 'Deleted', toastExported: 'File exported', toastImported: 'Trip imported', toastError: 'Invalid JSON'
  },
  pt: {
    subtitle: '100% Offline · Sem assinatura · Viagens locais', dyslexicBtn: 'Leitura fácil',
    tabItinerary: 'Roteiro', tabPacking: 'Mala', tabBudget: 'Gastos e Divisão', tabSummary: 'Resumo e Backup',
    kpiStops: 'Atividades', kpiPacked: 'Mala pronta', kpiTotalSpend: 'Gasto total', kpiPerPerson: 'Média / pessoa',
    addStopTitle: 'Adicionar parada', lblDay: 'Dia #', lblTime: 'Hora', lblActivity: 'Atividade / Local', lblCategory: 'Categoria', lblCode: 'Reserva / Nota',
    btnAddStop: 'Adicionar ao roteiro', itineraryListTitle: 'Agenda por dia',
    packingTitle: 'Mala inteligente', presetWeekend: '+ Feriado 3 dias', presetBeach: '+ Praia / Verão', presetWork: '+ Trabalho Remoto',
    lblItem: 'Item', lblQty: 'Qtd', btnAddPack: 'Adicionar à mala', packingListTitle: 'Lista de bagagem',
    addExpenseTitle: 'Registrar gasto', lblDesc: 'Descrição', lblAmount: 'Valor', lblPayer: 'Pagou', btnAddExpense: 'Salvar gasto',
    splitTitle: 'Saldos do grupo', expenseListTitle: 'Histórico de gastos',
    chartTitle: 'Gasto por categoria', backupTitle: 'Backup 100% local', backupDesc: 'Sem nuvem. Exporte ou importe em JSON ou CSV.',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON', btnResetDemo: 'Restaurar demo',
    catTransport: 'Transporte', catLodging: 'Hospedagem', catFood: 'Comida', catActivity: 'Atividade', catDocs: 'Documento', catOther: 'Outros',
    packClothes: 'Roupas', packDocs: 'Documentos', packTech: 'Tecnologia', packHygiene: 'Higiene', packHealth: 'Saúde',
    btnDone: 'Pronto', btnDelete: 'Excluir', dayPrefix: 'Dia', receives: 'Recebe', owes: 'Deve', settled: 'Quitado',
    emptyItinerary: 'Nenhuma atividade.', emptyPacking: 'Mala vazia.', emptyExpenses: 'Nenhum gasto registrado.',
    toastSaved: 'Salvo localmente', toastPreset: 'Modelo adicionado à mala', toastDeleted: 'Excluído', toastExported: 'Arquivo exportado', toastImported: 'Viagem importada', toastError: 'JSON inválido'
  },
  fr: {
    subtitle: '100% Hors-ligne · Sans abonnement · Voyage local', dyslexicBtn: 'Lecture facile',
    tabItinerary: 'Itinéraire', tabPacking: 'Valise', tabBudget: 'Budget & Partage', tabSummary: 'Résumé & Sauvegarde',
    kpiStops: 'Activités', kpiPacked: 'Valise prête', kpiTotalSpend: 'Dépense totale', kpiPerPerson: 'Moy. / pers.',
    addStopTitle: 'Ajouter une étape', lblDay: 'Jour #', lblTime: 'Heure', lblActivity: 'Activité / Lieu', lblCategory: 'Catégorie', lblCode: 'Réservation / Note',
    btnAddStop: 'Ajouter', itineraryListTitle: 'Programme par jour',
    packingTitle: 'Valise intelligente', presetWeekend: '+ Week-end 3j', presetBeach: '+ Plage / Été', presetWork: '+ Télétravail',
    lblItem: 'Article', lblQty: 'Qté', btnAddPack: 'Ajouter au sac', packingListTitle: 'Liste des bagages',
    addExpenseTitle: 'Ajouter une dépense', lblDesc: 'Libellé', lblAmount: 'Montant', lblPayer: 'Payé par', btnAddExpense: 'Enregistrer',
    splitTitle: 'Soldes du groupe', expenseListTitle: 'Dépenses',
    chartTitle: 'Dépenses par catégorie', backupTitle: 'Sauvegarde 100% locale', backupDesc: 'Sans cloud. Exportez ou importez en JSON ou CSV.',
    btnExportJson: 'Exporter JSON', btnExportCsv: 'Exporter CSV', btnImportJson: 'Importer JSON', btnResetDemo: 'Restaurer démo',
    catTransport: 'Transport', catLodging: 'Logement', catFood: 'Repas', catActivity: 'Activité', catDocs: 'Document', catOther: 'Autres',
    packClothes: 'Vêtements', packDocs: 'Documents', packTech: 'Tech', packHygiene: 'Toilette', packHealth: 'Santé',
    btnDone: 'Fait', btnDelete: 'Supprimer', dayPrefix: 'Jour', receives: 'Reçoit', owes: 'Doit', settled: 'Équilibré',
    emptyItinerary: 'Aucune activité.', emptyPacking: 'Valise vide.', emptyExpenses: 'Aucune dépense.',
    toastSaved: 'Enregistré localement', toastPreset: 'Modèle ajouté', toastDeleted: 'Supprimé', toastExported: 'Exporté', toastImported: 'Voyage importé', toastError: 'JSON invalide'
  },
  de: {
    subtitle: '100% Offline · Ohne Abo · Lokale Reiseplanung', dyslexicBtn: 'Leicht lesen',
    tabItinerary: 'Reiseplan', tabPacking: 'Packliste', tabBudget: 'Kosten & Split', tabSummary: 'Übersicht & Backup',
    kpiStops: 'Aktivitäten', kpiPacked: 'Gepackt', kpiTotalSpend: 'Gesamtkosten', kpiPerPerson: 'Ø / Person',
    addStopTitle: 'Programmpunkt hinzufügen', lblDay: 'Tag #', lblTime: 'Uhrzeit', lblActivity: 'Aktivität / Ort', lblCategory: 'Kategorie', lblCode: 'Buchung / Notiz',
    btnAddStop: 'Hinzufügen', itineraryListTitle: 'Tagesplan',
    packingTitle: 'Smarte Packliste', presetWeekend: '+ Kurztrip 3T', presetBeach: '+ Strand / Sommer', presetWork: '+ Remote Work',
    lblItem: 'Gegenstand', lblQty: 'Menge', btnAddPack: 'Zur Liste', packingListTitle: 'Gepäckliste',
    addExpenseTitle: 'Ausgabe erfassen', lblDesc: 'Beschreibung', lblAmount: 'Betrag', lblPayer: 'Bezahlt von', btnAddExpense: 'Speichern',
    splitTitle: 'Gruppen-Ausgleich', expenseListTitle: 'Ausgaben',
    chartTitle: 'Ausgaben nach Kategorie', backupTitle: '100% Lokales Backup', backupDesc: 'Ohne Cloud. Export als JSON oder CSV jederzeit.',
    btnExportJson: 'JSON exportieren', btnExportCsv: 'CSV exportieren', btnImportJson: 'JSON importieren', btnResetDemo: 'Demo laden',
    catTransport: 'Transport', catLodging: 'Unterkunft', catFood: 'Essen', catActivity: 'Aktivität', catDocs: 'Dokument', catOther: 'Sonstiges',
    packClothes: 'Kleidung', packDocs: 'Dokumente', packTech: 'Technik', packHygiene: 'Hygiene', packHealth: 'Gesundheit',
    btnDone: 'Fertig', btnDelete: 'Löschen', dayPrefix: 'Tag', receives: 'Erhält', owes: 'Schuldet', settled: 'Ausgeglichen',
    emptyItinerary: 'Keine Aktivitäten.', emptyPacking: 'Packliste leer.', emptyExpenses: 'Keine Ausgaben.',
    toastSaved: 'Lokal gespeichert', toastPreset: 'Vorlage hinzugefügt', toastDeleted: 'Gelöscht', toastExported: 'Exportiert', toastImported: 'Importiert', toastError: 'Ungültiges JSON'
  },
  ja: {
    subtitle: '100%オフライン・サブスク不要・ローカル旅行管理', dyslexicBtn: '読みやすい表示',
    tabItinerary: '旅程', tabPacking: '持ち物', tabBudget: '費用・割り勘', tabSummary: '集計・バックアップ',
    kpiStops: '予定数', kpiPacked: 'パッキング率', kpiTotalSpend: '総支出', kpiPerPerson: '1人あたり平均',
    addStopTitle: '予定を追加', lblDay: '日目', lblTime: '時間', lblActivity: '場所・内容', lblCategory: 'カテゴリ', lblCode: '予約番号・メモ',
    btnAddStop: '旅程に追加', itineraryListTitle: '日別スケジュール',
    packingTitle: 'スマート持ち物リスト', presetWeekend: '+ 3日間小旅行', presetBeach: '+ ビーチ・夏', presetWork: '+ リモートワーク',
    lblItem: 'アイテム', lblQty: '数量', btnAddPack: 'バッグに追加', packingListTitle: '荷物チェックリスト',
    addExpenseTitle: '旅行費用を記録', lblDesc: '内容', lblAmount: '金額', lblPayer: '支払者', btnAddExpense: '費用を保存',
    splitTitle: 'グループ精算バランス', expenseListTitle: '支出履歴',
    chartTitle: 'カテゴリ別支出', backupTitle: '100%ローカルバックアップ', backupDesc: 'クラウド不要。JSONやCSVでいつでも出力できます。',
    btnExportJson: 'JSON出力', btnExportCsv: 'CSV出力', btnImportJson: 'JSON読込', btnResetDemo: 'デモ復元',
    catTransport: '交通', catLodging: '宿泊', catFood: '食事', catActivity: '観光', catDocs: '書類', catOther: 'その他',
    packClothes: '衣類', packDocs: '書類', packTech: 'ガジェット', packHygiene: '衛生用品', packHealth: '常備薬',
    btnDone: '完了', btnDelete: '削除', dayPrefix: 'Day', receives: '受取', owes: '支払', settled: '精算済',
    emptyItinerary: '予定はまだありません。', emptyPacking: '持ち物リストは空です。', emptyExpenses: '支出はまだありません。',
    toastSaved: 'ローカルに保存しました', toastPreset: 'テンプレートを追加しました', toastDeleted: '削除しました', toastExported: '書き出しました', toastImported: '読み込みました', toastError: '無効なJSONです'
  }
};

const PRESETS = {
  weekend: [
    { name: 'DNI / Pasaporte', category: 'docs', qty: 1 },
    { name: 'Mudas de ropa', category: 'clothes', qty: 3 },
    { name: 'Cargador + Powerbank', category: 'tech', qty: 1 },
    { name: 'Cepillo y kit higiene', category: 'hygiene', qty: 1 }
  ],
  beach: [
    { name: 'Protector solar FPS 50', category: 'health', qty: 1 },
    { name: 'Traje de baño y toalla', category: 'clothes', qty: 2 },
    { name: 'Lentes de sol', category: 'clothes', qty: 1 }
  ],
  work: [
    { name: 'Laptop + Cargador', category: 'tech', qty: 1 },
    { name: 'Adaptador universal', category: 'tech', qty: 1 },
    { name: 'Auriculares con micrófono', category: 'tech', qty: 1 }
  ]
};

function defaultState() {
  return {
    settings: { lang: 'es', theme: 'ocean', dyslexic: false },
    itinerary: [
      { id: 'i1', day: 1, time: '08:30', title: 'Vuelo / Traslado de ida', category: 'transport', note: 'Reserva #TP-4021', done: false },
      { id: 'i2', day: 1, time: '14:00', title: 'Check-in Alojamiento', category: 'lodging', note: 'Confirmación #8821', done: false },
      { id: 'i3', day: 2, time: '10:00', title: 'Recorrido panorámico y mirador', category: 'activity', note: 'Llevar agua', done: false }
    ],
    packing: [
      { id: 'p1', name: 'Documento / Pasaporte', category: 'docs', qty: 1, packed: true },
      { id: 'p2', name: 'Cargador USB-C y adaptador', category: 'tech', qty: 1, packed: false },
      { id: 'p3', name: 'Remeras y abrigo liviano', category: 'clothes', qty: 4, packed: false }
    ],
    expenses: [
      { id: 'e1', title: 'Alojamiento (2 noches)', category: 'lodging', amount: 180.0, payer: 'Ana' },
      { id: 'e2', title: 'Combustible y peajes', category: 'transport', amount: 64.0, payer: 'Lucas' },
      { id: 'e3', title: 'Cena bienvenida', category: 'food', amount: 52.0, payer: 'Ana' }
    ]
  };
}

let state = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    if (!Array.isArray(p.itinerary) || !Array.isArray(p.packing) || !Array.isArray(p.expenses)) return defaultState();
    p.settings = Object.assign({ lang: 'es', theme: 'ocean', dyslexic: false }, p.settings || {});
    return p;
  } catch { return defaultState(); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function t(k) { return (I18N[state.settings.lang] && I18N[state.settings.lang][k]) || I18N.es[k] || k; }
function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function money(v) { return '$' + (Number(v) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

let toastT = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2400);
}

function applySettings() {
  document.documentElement.lang = state.settings.lang;
  document.body.dataset.theme = state.settings.theme;
  document.body.classList.toggle('dyslexic-mode', Boolean(state.settings.dyslexic));
  document.getElementById('langSelect').value = state.settings.lang;
  document.getElementById('themeSelect').value = state.settings.theme;
  document.getElementById('dyslexicToggle').classList.toggle('active', Boolean(state.settings.dyslexic));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
}

function renderAll() {
  applySettings();
  const totalSpend = state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const payers = [...new Set(state.expenses.map((e) => e.payer.trim()).filter(Boolean))];
  const avg = payers.length ? totalSpend / payers.length : 0;
  const packedPct = state.packing.length ? Math.round((state.packing.filter((p) => p.packed).length / state.packing.length) * 100) : 0;

  document.getElementById('kpiStops').textContent = String(state.itinerary.length);
  document.getElementById('kpiPacked').textContent = packedPct + '%';
  document.getElementById('kpiTotalSpend').textContent = money(totalSpend);
  document.getElementById('kpiPerPerson').textContent = money(avg);
  document.getElementById('packingProgressBar').style.width = packedPct + '%';

  // Itinerary
  const itList = document.getElementById('itineraryList');
  const sortedIt = [...state.itinerary].sort((a, b) => (a.day - b.day) || a.time.localeCompare(b.time));
  itList.innerHTML = sortedIt.length ? sortedIt.map((item) => `
    <div class="item-row ${item.done ? 'done' : ''}">
      <div class="item-main">
        <div class="item-title"><span class="badge">${esc(t('dayPrefix'))} ${esc(item.day)} · ${esc(item.time)}</span><span>${esc(item.title)}</span></div>
        <div class="item-meta">${esc(item.category)}${item.note ? ' · ' + esc(item.note) : ''}</div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-stop" data-id="${esc(item.id)}">${esc(t('btnDone'))}</button>
        <button type="button" class="btn btn-danger btn-sm" data-action="del-stop" data-id="${esc(item.id)}">${esc(t('btnDelete'))}</button>
      </div>
    </div>
  `).join('') : `<div class="empty-state">${esc(t('emptyItinerary'))}</div>`;

  // Packing
  const pkList = document.getElementById('packingList');
  pkList.innerHTML = state.packing.length ? state.packing.map((p) => `
    <div class="item-row ${p.packed ? 'done' : ''}">
      <div class="item-main">
        <div class="item-title"><input type="checkbox" ${p.packed ? 'checked' : ''} data-action="toggle-pack" data-id="${esc(p.id)}" /><span>${esc(p.name)} (x${esc(p.qty)})</span></div>
        <div class="item-meta">${esc(p.category)}</div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-danger btn-sm" data-action="del-pack" data-id="${esc(p.id)}">${esc(t('btnDelete'))}</button>
      </div>
    </div>
  `).join('') : `<div class="empty-state">${esc(t('emptyPacking'))}</div>`;

  // Split balances
  const splitEl = document.getElementById('splitBalances');
  if (!payers.length) {
    splitEl.innerHTML = `<div class="empty-state">${esc(t('emptyExpenses'))}</div>`;
  } else {
    const paidBy = {};
    payers.forEach((p) => { paidBy[p] = 0; });
    state.expenses.forEach((e) => { paidBy[e.payer.trim()] = (paidBy[e.payer.trim()] || 0) + (Number(e.amount) || 0); });
    splitEl.innerHTML = payers.map((p) => {
      const bal = paidBy[p] - avg;
      const cls = bal > 0.01 ? 'badge-pos' : (bal < -0.01 ? 'badge-neg' : '');
      const lbl = bal > 0.01 ? `${t('receives')} ${money(bal)}` : (bal < -0.01 ? `${t('owes')} ${money(Math.abs(bal))}` : t('settled'));
      return `<div class="item-row"><div class="item-main"><div class="item-title">${esc(p)}</div><div class="item-meta">${money(paidBy[p])}</div></div><span class="badge ${cls}">${esc(lbl)}</span></div>`;
    }).join('');
  }

  // Expenses list
  const exList = document.getElementById('expensesList');
  exList.innerHTML = state.expenses.length ? state.expenses.map((e) => `
    <div class="item-row">
      <div class="item-main"><div class="item-title">${esc(e.title)}</div><div class="item-meta">${esc(e.category)} · ${esc(e.payer)} · <strong>${money(e.amount)}</strong></div></div>
      <div class="item-actions"><button type="button" class="btn btn-danger btn-sm" data-action="del-exp" data-id="${esc(e.id)}">${esc(t('btnDelete'))}</button></div>
    </div>
  `).join('') : `<div class="empty-state">${esc(t('emptyExpenses'))}</div>`;

  // Chart
  const chart = document.getElementById('expenseChart');
  const byCat = {};
  state.expenses.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0); });
  const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const maxV = Math.max(...entries.map((x) => x[1]), 1);
  chart.innerHTML = entries.length ? entries.map(([c, v]) => `
    <div class="bar-row"><span>${esc(c)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(5, Math.round(v/maxV*100))}%"></div></div><strong>${money(v)}</strong></div>
  `).join('') : `<div class="empty-state">${esc(t('emptyExpenses'))}</div>`;
}

function downloadFile(name, data, mime) {
  const b = new Blob([data], { type: mime });
  const u = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
  }));

  document.getElementById('langSelect').addEventListener('change', (e) => { state.settings.lang = e.target.value; saveState(); renderAll(); });
  document.getElementById('themeSelect').addEventListener('change', (e) => { state.settings.theme = e.target.value; saveState(); applySettings(); });
  document.getElementById('dyslexicToggle').addEventListener('click', () => { state.settings.dyslexic = !state.settings.dyslexic; saveState(); applySettings(); });

  document.getElementById('itineraryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.itinerary.push({
      id: 'i_' + Date.now(), day: parseInt(document.getElementById('stopDay').value, 10) || 1,
      time: document.getElementById('stopTime').value, title: document.getElementById('stopTitle').value.trim(),
      category: document.getElementById('stopCategory').value, note: document.getElementById('stopNote').value.trim(), done: false
    });
    e.target.reset(); document.getElementById('stopDay').value = '1'; document.getElementById('stopTime').value = '09:00';
    saveState(); renderAll(); toast(t('toastSaved'));
  });

  document.getElementById('packingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.packing.push({
      id: 'p_' + Date.now(), name: document.getElementById('packName').value.trim(),
      category: document.getElementById('packCategory').value, qty: parseInt(document.getElementById('packQty').value, 10) || 1, packed: false
    });
    e.target.reset(); document.getElementById('packQty').value = '1';
    saveState(); renderAll(); toast(t('toastSaved'));
  });

  document.getElementById('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.expenses.push({
      id: 'e_' + Date.now(), title: document.getElementById('expTitle').value.trim(),
      category: document.getElementById('expCategory').value, amount: parseFloat(document.getElementById('expAmount').value) || 0,
      payer: document.getElementById('expPayer').value.trim()
    });
    e.target.reset(); saveState(); renderAll(); toast(t('toastSaved'));
  });

  document.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && PRESETS[presetBtn.dataset.preset]) {
      PRESETS[presetBtn.dataset.preset].forEach((it, idx) => {
        state.packing.push({ id: 'p_' + Date.now() + '_' + idx, name: it.name, category: it.category, qty: it.qty, packed: false });
      });
      saveState(); renderAll(); toast(t('toastPreset')); return;
    }
    const actEl = e.target.closest('[data-action]');
    if (!actEl) return;
    const { action, id } = actEl.dataset;
    if (action === 'toggle-stop') { const it = state.itinerary.find((x) => x.id === id); if (it) it.done = !it.done; }
    else if (action === 'del-stop') { state.itinerary = state.itinerary.filter((x) => x.id !== id); toast(t('toastDeleted')); }
    else if (action === 'toggle-pack') { const it = state.packing.find((x) => x.id === id); if (it) it.packed = !it.packed; }
    else if (action === 'del-pack') { state.packing = state.packing.filter((x) => x.id !== id); toast(t('toastDeleted')); }
    else if (action === 'del-exp') { state.expenses = state.expenses.filter((x) => x.id !== id); toast(t('toastDeleted')); }
    saveState(); renderAll();
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile('trippack-pro-backup.json', JSON.stringify(state, null, 2), 'application/json');
    toast(t('toastExported'));
  });
  document.getElementById('btnExportCsv').addEventListener('click', () => {
    const rows = [['Type','Title','Category','Amount','Extra']];
    state.itinerary.forEach((i) => rows.push(['Stop', i.title, i.category, '', `Day ${i.day} ${i.time} ${i.note}`]));
    state.packing.forEach((p) => rows.push(['Pack', p.name, p.category, p.qty, p.packed ? 'Packed' : 'Pending']));
    state.expenses.forEach((e) => rows.push(['Expense', e.title, e.category, e.amount, e.payer]));
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    downloadFile('trippack-pro-export.csv', csv, 'text/csv;charset=utf-8');
    toast(t('toastExported'));
  });
  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!Array.isArray(d.itinerary) || !Array.isArray(d.packing) || !Array.isArray(d.expenses)) throw new Error('bad');
        state = { settings: Object.assign({ lang: 'es', theme: 'ocean', dyslexic: false }, d.settings || state.settings), itinerary: d.itinerary, packing: d.packing, expenses: d.expenses };
        saveState(); renderAll(); toast(t('toastImported'));
      } catch { toast(t('toastError')); }
    };
    r.readAsText(f); e.target.value = '';
  });
  document.getElementById('btnResetDemo').addEventListener('click', () => {
    const s = { ...state.settings }; state = defaultState(); state.settings = s; saveState(); renderAll(); toast(t('toastSaved'));
  });

  renderAll();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
