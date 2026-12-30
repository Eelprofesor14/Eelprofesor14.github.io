'use strict';

const STORAGE_KEY = 'craftquote_pro_state_v1';

const I18N = {
  es: {
    subtitle: '100% Offline · Sin suscripción · Freelance local', dyslexicBtn: 'Lectura fácil',
    tabTimer: 'Horas y Cronómetro', tabInvoices: 'Presupuestos / Facturas', tabClients: 'Clientes', tabSummary: 'Resumen y Respaldo',
    kpiHours: 'Horas registradas', kpiInvoiced: 'Facturado total', kpiCollected: 'Cobrado', kpiPending: 'Pendiente de cobro',
    liveTimerTitle: 'Cronómetro de sesión', lblClient: 'Cliente', lblTask: 'Tarea / Proyecto', lblRate: 'Tarifa / hora', lblManualHrs: 'Horas manuales (opc.)',
    btnStartTimer: 'Iniciar', btnPauseTimer: 'Pausar', btnSaveSession: 'Guardar registro', timeLogsTitle: 'Registro de horas facturables',
    addInvoiceTitle: 'Crear presupuesto o factura', lblInvNum: 'N° Comprobante', lblConcept: 'Concepto / Servicio', lblQty: 'Cantidad / Hs', lblUnitPrice: 'Precio unitario', lblTax: 'Impuesto %',
    btnCreateInv: 'Guardar factura', invoicesListTitle: 'Presupuestos y facturas',
    addClientTitle: 'Agregar cliente local', lblContact: 'Email / Teléfono', lblTaxId: 'CUIT / ID Fiscal', btnAddClient: 'Guardar cliente', clientsListTitle: 'Directorio de clientes',
    chartTitle: 'Facturación por cliente', backupTitle: 'Respaldo y exportación (100% local)', backupDesc: 'Tus datos quedan en tu dispositivo. Exportá en JSON o CSV, o imprimí cualquier factura en PDF.',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON', btnResetDemo: 'Restaurar demo',
    btnToInvoice: 'A factura', btnPrint: 'Imprimir / PDF', btnStatus: 'Cambiar estado', btnDelete: 'Eliminar',
    stDraft: 'Borrador', stSent: 'Enviada', stPaid: 'Cobrada',
    emptyLogs: 'No hay horas registradas.', emptyInvoices: 'No hay presupuestos ni facturas.', emptyClients: 'No hay clientes guardados.',
    toastSaved: 'Guardado localmente', toastSentToInv: 'Registro enviado a Presupuestos / Facturas', toastDeleted: 'Eliminado', toastExported: 'Archivo exportado', toastImported: 'Respaldo importado', toastError: 'JSON inválido'
  },
  en: {
    subtitle: '100% Offline · Zero Subscription · Local Freelance', dyslexicBtn: 'Easy Read',
    tabTimer: 'Time & Timer', tabInvoices: 'Quotes / Invoices', tabClients: 'Clients', tabSummary: 'Summary & Backup',
    kpiHours: 'Hours Logged', kpiInvoiced: 'Total Invoiced', kpiCollected: 'Collected', kpiPending: 'Pending',
    liveTimerTitle: 'Session Timer', lblClient: 'Client', lblTask: 'Task / Project', lblRate: 'Hourly Rate', lblManualHrs: 'Manual Hours (opt.)',
    btnStartTimer: 'Start', btnPauseTimer: 'Pause', btnSaveSession: 'Save Log', timeLogsTitle: 'Billable Time Logs',
    addInvoiceTitle: 'Create quote or invoice', lblInvNum: 'Invoice #', lblConcept: 'Service / Description', lblQty: 'Qty / Hrs', lblUnitPrice: 'Unit Price', lblTax: 'Tax %',
    btnCreateInv: 'Save invoice', invoicesListTitle: 'Quotes & Invoices',
    addClientTitle: 'Add local client', lblContact: 'Email / Phone', lblTaxId: 'Tax ID', btnAddClient: 'Save client', clientsListTitle: 'Client Directory',
    chartTitle: 'Revenue by client', backupTitle: 'Backup & Export (100% Local)', backupDesc: 'Data stays on your device. Export JSON/CSV or print any invoice to PDF.',
    btnExportJson: 'Export JSON', btnExportCsv: 'Export CSV', btnImportJson: 'Import JSON', btnResetDemo: 'Restore demo',
    btnToInvoice: 'To Invoice', btnPrint: 'Print / PDF', btnStatus: 'Cycle Status', btnDelete: 'Delete',
    stDraft: 'Draft', stSent: 'Sent', stPaid: 'Paid',
    emptyLogs: 'No hours logged.', emptyInvoices: 'No invoices yet.', emptyClients: 'No clients saved.',
    toastSaved: 'Saved locally', toastSentToInv: 'Converted to Invoice', toastDeleted: 'Deleted', toastExported: 'Exported', toastImported: 'Backup imported', toastError: 'Invalid JSON'
  },
  pt: {
    subtitle: '100% Offline · Sem assinatura · Freelance local', dyslexicBtn: 'Leitura fácil',
    tabTimer: 'Horas e Timer', tabInvoices: 'Orçamentos / Faturas', tabClients: 'Clientes', tabSummary: 'Resumo e Backup',
    kpiHours: 'Horas registradas', kpiInvoiced: 'Total faturado', kpiCollected: 'Recebido', kpiPending: 'Pendente',
    liveTimerTitle: 'Cronômetro de sessão', lblClient: 'Cliente', lblTask: 'Tarefa / Projeto', lblRate: 'Valor / hora', lblManualHrs: 'Horas manuais (opc.)',
    btnStartTimer: 'Iniciar', btnPauseTimer: 'Pausar', btnSaveSession: 'Salvar registro', timeLogsTitle: 'Registro de horas',
    addInvoiceTitle: 'Criar orçamento ou fatura', lblInvNum: 'N° Fatura', lblConcept: 'Serviço / Descrição', lblQty: 'Qtd / Hs', lblUnitPrice: 'Preço unit.', lblTax: 'Imposto %',
    btnCreateInv: 'Salvar fatura', invoicesListTitle: 'Orçamentos e faturas',
    addClientTitle: 'Adicionar cliente', lblContact: 'Email / Telefone', lblTaxId: 'CNPJ / CPF', btnAddClient: 'Salvar cliente', clientsListTitle: 'Diretório de clientes',
    chartTitle: 'Faturamento por cliente', backupTitle: 'Backup 100% local', backupDesc: 'Seus dados ficam no dispositivo. Exporte JSON/CSV ou imprima em PDF.',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON', btnResetDemo: 'Restaurar demo',
    btnToInvoice: 'Faturar', btnPrint: 'Imprimir / PDF', btnStatus: 'Mudar status', btnDelete: 'Excluir',
    stDraft: 'Rascunho', stSent: 'Enviada', stPaid: 'Paga',
    emptyLogs: 'Sem horas registradas.', emptyInvoices: 'Sem faturas.', emptyClients: 'Sem clientes.',
    toastSaved: 'Salvo localmente', toastSentToInv: 'Convertido em fatura', toastDeleted: 'Excluído', toastExported: 'Exportado', toastImported: 'Importado', toastError: 'JSON inválido'
  },
  fr: {
    subtitle: '100% Hors-ligne · Sans abonnement · Freelance local', dyslexicBtn: 'Lecture facile',
    tabTimer: 'Heures & Chrono', tabInvoices: 'Devis / Factures', tabClients: 'Clients', tabSummary: 'Résumé & Sauvegarde',
    kpiHours: 'Heures suivies', kpiInvoiced: 'Total facturé', kpiCollected: 'Encaissé', kpiPending: 'En attente',
    liveTimerTitle: 'Chronomètre', lblClient: 'Client', lblTask: 'Tâche / Projet', lblRate: 'Taux horaire', lblManualHrs: 'Heures manuelles',
    btnStartTimer: 'Démarrer', btnPauseTimer: 'Pause', btnSaveSession: 'Enregistrer', timeLogsTitle: 'Journal des heures',
    addInvoiceTitle: 'Créer un devis ou facture', lblInvNum: 'N° Facture', lblConcept: 'Prestation', lblQty: 'Qté / H', lblUnitPrice: 'Prix unit.', lblTax: 'TVA %',
    btnCreateInv: 'Enregistrer', invoicesListTitle: 'Devis et factures',
    addClientTitle: 'Ajouter un client', lblContact: 'Email / Tél', lblTaxId: 'SIRET / TVA', btnAddClient: 'Enregistrer', clientsListTitle: 'Clients',
    chartTitle: 'Chiffre par client', backupTitle: 'Sauvegarde 100% locale', backupDesc: 'Vos données restent sur votre appareil. Export JSON/CSV ou PDF.',
    btnExportJson: 'Exporter JSON', btnExportCsv: 'Exporter CSV', btnImportJson: 'Importer JSON', btnResetDemo: 'Restaurer démo',
    btnToInvoice: 'Facturer', btnPrint: 'Imprimer / PDF', btnStatus: 'Statut', btnDelete: 'Supprimer',
    stDraft: 'Brouillon', stSent: 'Envoyée', stPaid: 'Payée',
    emptyLogs: 'Aucune heure.', emptyInvoices: 'Aucune facture.', emptyClients: 'Aucun client.',
    toastSaved: 'Enregistré', toastSentToInv: 'Converti en facture', toastDeleted: 'Supprimé', toastExported: 'Exporté', toastImported: 'Importé', toastError: 'JSON invalide'
  },
  de: {
    subtitle: '100% Offline · Ohne Abo · Lokale Abrechnung', dyslexicBtn: 'Leicht lesen',
    tabTimer: 'Zeit & Timer', tabInvoices: 'Angebote / Rechnungen', tabClients: 'Kunden', tabSummary: 'Übersicht & Backup',
    kpiHours: 'Erfasste Stunden', kpiInvoiced: 'Gesamt fakturiert', kpiCollected: 'Bezahlt', kpiPending: 'Offen',
    liveTimerTitle: 'Sitzungs-Timer', lblClient: 'Kunde', lblTask: 'Aufgabe / Projekt', lblRate: 'Stundensatz', lblManualHrs: 'Manuelle Std.',
    btnStartTimer: 'Starten', btnPauseTimer: 'Pause', btnSaveSession: 'Speichern', timeLogsTitle: 'Zeiterfassung',
    addInvoiceTitle: 'Angebot / Rechnung erstellen', lblInvNum: 'Rechnungsnr.', lblConcept: 'Leistung', lblQty: 'Menge / Std', lblUnitPrice: 'Einzelpreis', lblTax: 'MwSt %',
    btnCreateInv: 'Speichern', invoicesListTitle: 'Angebote & Rechnungen',
    addClientTitle: 'Kunde hinzufügen', lblContact: 'E-Mail / Tel', lblTaxId: 'Steuernr.', btnAddClient: 'Speichern', clientsListTitle: 'Kundenverzeichnis',
    chartTitle: 'Umsatz nach Kunde', backupTitle: '100% Lokales Backup', backupDesc: 'Daten bleiben lokal. Export als JSON/CSV oder PDF-Druck.',
    btnExportJson: 'JSON exportieren', btnExportCsv: 'CSV exportieren', btnImportJson: 'JSON importieren', btnResetDemo: 'Demo laden',
    btnToInvoice: 'Fakturieren', btnPrint: 'Drucken / PDF', btnStatus: 'Status', btnDelete: 'Löschen',
    stDraft: 'Entwurf', stSent: 'Gesendet', stPaid: 'Bezahlt',
    emptyLogs: 'Keine Stunden.', emptyInvoices: 'Keine Rechnungen.', emptyClients: 'Keine Kunden.',
    toastSaved: 'Gespeichert', toastSentToInv: 'In Rechnung umgewandelt', toastDeleted: 'Gelöscht', toastExported: 'Exportiert', toastImported: 'Importiert', toastError: 'Ungültiges JSON'
  },
  ja: {
    subtitle: '100%オフライン・サブスク不要・ローカル請求管理', dyslexicBtn: '読みやすい表示',
    tabTimer: '稼働時間・タイマー', tabInvoices: '見積・請求書', tabClients: '顧客', tabSummary: '集計・バックアップ',
    kpiHours: '記録時間', kpiInvoiced: '請求総額', kpiCollected: '入金済', kpiPending: '未回収',
    liveTimerTitle: 'セッションタイマー', lblClient: '顧客名', lblTask: '作業内容', lblRate: '時間単価', lblManualHrs: '手動入力(時間)',
    btnStartTimer: '開始', btnPauseTimer: '一時停止', btnSaveSession: '記録を保存', timeLogsTitle: '稼働ログ',
    addInvoiceTitle: '見積・請求書を作成', lblInvNum: '請求番号', lblConcept: '品目・サービス', lblQty: '数量・時間', lblUnitPrice: '単価', lblTax: '税率 %',
    btnCreateInv: '請求書を保存', invoicesListTitle: '見積・請求書一覧',
    addClientTitle: '顧客を追加', lblContact: 'メール・電話', lblTaxId: '登録番号', btnAddClient: '顧客を保存', clientsListTitle: '顧客リスト',
    chartTitle: '顧客別売上', backupTitle: '100%ローカルバックアップ', backupDesc: 'データは端末内に保存。JSON/CSV出力やPDF印刷に対応。',
    btnExportJson: 'JSON出力', btnExportCsv: 'CSV出力', btnImportJson: 'JSON読込', btnResetDemo: 'デモ復元',
    btnToInvoice: '請求化', btnPrint: '印刷 / PDF', btnStatus: '状態切替', btnDelete: '削除',
    stDraft: '下書き', stSent: '送付済', stPaid: '入金済',
    emptyLogs: '記録がありません。', emptyInvoices: '請求書がありません。', emptyClients: '顧客がありません。',
    toastSaved: '保存しました', toastSentToInv: '請求書へ変換しました', toastDeleted: '削除しました', toastExported: '出力しました', toastImported: '読み込みました', toastError: '無効なJSONです'
  }
};

function defaultState() {
  return {
    settings: { lang: 'en', theme: 'indigo', dyslexic: false },
    logs: [
      { id: 't1', client: 'Estudio Norte', task: 'Auditoría UX y prototipo', hours: 4.5, rate: 40 },
      { id: 't2', client: 'Comercio Sur', task: 'Automatización de reportes', hours: 3.0, rate: 45 }
    ],
    invoices: [
      { id: 'inv1', number: 'INV-2026-001', client: 'Estudio Norte', desc: 'Sprint 1 · Diseño y Desarrollo', qty: 10, price: 40, tax: 0, status: 'paid' },
      { id: 'inv2', number: 'INV-2026-002', client: 'Comercio Sur', desc: 'Script de integración offline', qty: 6, price: 45, tax: 0, status: 'sent' }
    ],
    clients: [
      { id: 'c1', name: 'Estudio Norte', contact: 'hola@estudionorte.demo', rate: 40, taxId: '30-71000000-1' },
      { id: 'c2', name: 'Comercio Sur', contact: 'admin@comerciosur.demo', rate: 45, taxId: '30-72000000-2' }
    ]
  };
}

let state = loadState();
let timerSeconds = 0;
let timerInterval = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    if (!Array.isArray(p.logs) || !Array.isArray(p.invoices) || !Array.isArray(p.clients)) return defaultState();
    p.settings = Object.assign({ lang: 'en', theme: 'indigo', dyslexic: false }, p.settings || {});
    return p;
  } catch { return defaultState(); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function t(k) { return (I18N[state.settings.lang] && I18N[state.settings.lang][k]) || I18N.es[k] || k; }
function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function money(v) { return '$' + (Number(v) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function invTotal(inv) {
  const sub = (Number(inv.qty) || 0) * (Number(inv.price) || 0);
  return sub * (1 + (Number(inv.tax) || 0) / 100);
}
function formatTimer(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

let toastT = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400);
}

function applySettings() {
  document.documentElement.lang = state.settings.lang;
  document.body.dataset.theme = state.settings.theme;
  document.body.classList.toggle('dyslexic-mode', Boolean(state.settings.dyslexic));
  document.getElementById('langSelect').value = state.settings.lang;
  document.getElementById('themeSelect').value = state.settings.theme;
  document.getElementById('dyslexicToggle').classList.toggle('active', Boolean(state.settings.dyslexic));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.getElementById('btnTimerToggle').textContent = timerInterval ? t('btnPauseTimer') : t('btnStartTimer');
}

function renderAll() {
  applySettings();
  const totalHrs = state.logs.reduce((s, l) => s + (Number(l.hours) || 0), 0);
  const totalInv = state.invoices.reduce((s, i) => s + invTotal(i), 0);
  const totalPaid = state.invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + invTotal(i), 0);
  document.getElementById('kpiHours').textContent = totalHrs.toFixed(1) + 'h';
  document.getElementById('kpiInvoiced').textContent = money(totalInv);
  document.getElementById('kpiCollected').textContent = money(totalPaid);
  document.getElementById('kpiPending').textContent = money(totalInv - totalPaid);

  const logsEl = document.getElementById('timeLogsList');
  logsEl.innerHTML = state.logs.length ? state.logs.map((l) => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">${esc(l.task)} <span class="badge">${esc(l.client)}</span></div>
        <div class="item-meta">${l.hours}h × ${money(l.rate)}/h = <strong>${money(l.hours * l.rate)}</strong></div>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary btn-sm" data-action="to-inv" data-id="${esc(l.id)}">${esc(t('btnToInvoice'))}</button>
        <button type="button" class="btn btn-danger btn-sm" data-action="del-log" data-id="${esc(l.id)}">${esc(t('btnDelete'))}</button>
      </div>
    </div>
  `).join('') : `<div class="empty-state">${esc(t('emptyLogs'))}</div>`;

  const invEl = document.getElementById('invoicesList');
  invEl.innerHTML = state.invoices.length ? state.invoices.map((inv) => {
    const stCls = inv.status === 'paid' ? 'badge-paid' : (inv.status === 'sent' ? 'badge-sent' : '');
    const stLbl = inv.status === 'paid' ? t('stPaid') : (inv.status === 'sent' ? t('stSent') : t('stDraft'));
    return `
      <div class="item-row">
        <div class="item-main">
          <div class="item-title">${esc(inv.number)} · ${esc(inv.client)} <span class="badge ${stCls}">${esc(stLbl)}</span></div>
          <div class="item-meta">${esc(inv.desc)} · ${inv.qty} × ${money(inv.price)} (+${inv.tax}%) = <strong>${money(invTotal(inv))}</strong></div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary btn-sm" data-action="cycle-inv" data-id="${esc(inv.id)}">${esc(t('btnStatus'))}</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="print-inv" data-id="${esc(inv.id)}">${esc(t('btnPrint'))}</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="del-inv" data-id="${esc(inv.id)}">${esc(t('btnDelete'))}</button>
        </div>
      </div>
    `;
  }).join('') : `<div class="empty-state">${esc(t('emptyInvoices'))}</div>`;

  const cliEl = document.getElementById('clientsList');
  cliEl.innerHTML = state.clients.length ? state.clients.map((c) => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">${esc(c.name)}</div>
        <div class="item-meta">${esc(c.contact || '')} · ${money(c.rate)}/h${c.taxId ? ' · ' + esc(c.taxId) : ''}</div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" data-action="del-cli" data-id="${esc(c.id)}">${esc(t('btnDelete'))}</button>
    </div>
  `).join('') : `<div class="empty-state">${esc(t('emptyClients'))}</div>`;

  const chart = document.getElementById('revenueChart');
  const byCli = {};
  state.invoices.forEach((i) => { byCli[i.client] = (byCli[i.client] || 0) + invTotal(i); });
  const entries = Object.entries(byCli).sort((a, b) => b[1] - a[1]);
  const maxV = Math.max(...entries.map((x) => x[1]), 1);
  chart.innerHTML = entries.length ? entries.map(([c, v]) => `
    <div class="bar-row"><span>${esc(c)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(5, Math.round(v/maxV*100))}%"></div></div><strong>${money(v)}</strong></div>
  `).join('') : `<div class="empty-state">${esc(t('emptyInvoices'))}</div>`;
}

function printInvoice(inv) {
  const sub = (Number(inv.qty) || 0) * (Number(inv.price) || 0);
  const taxAmt = sub * ((Number(inv.tax) || 0) / 100);
  const tot = sub + taxAmt;
  document.getElementById('printSheet').innerHTML = `
    <h1>CraftQuote Pro · ${esc(inv.number)}</h1>
    <p><strong>${esc(t('lblClient'))}:</strong> ${esc(inv.client)}</p>
    <table>
      <thead><tr><th>${esc(t('lblConcept'))}</th><th>${esc(t('lblQty'))}</th><th>${esc(t('lblUnitPrice'))}</th><th>Total</th></tr></thead>
      <tbody><tr><td>${esc(inv.desc)}</td><td>${esc(inv.qty)}</td><td>${money(inv.price)}</td><td>${money(sub)}</td></tr></tbody>
    </table>
    <p>Subtotal: ${money(sub)} | ${esc(t('lblTax'))} (${inv.tax}%): ${money(taxAmt)}</p>
    <h2>Total: ${money(tot)}</h2>
  `;
  window.print();
}

function downloadFile(name, data, mime) {
  const b = new Blob([data], { type: mime });
  const u = URL.createObjectURL(b);
  const a = document.createElement('a'); a.href = u; a.download = name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u);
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

  document.getElementById('btnTimerToggle').addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval); timerInterval = null;
    } else {
      timerInterval = setInterval(() => {
        timerSeconds += 1;
        document.getElementById('timerDisplay').textContent = formatTimer(timerSeconds);
      }, 1000);
    }
    applySettings();
  });

  document.getElementById('btnTimerSave').addEventListener('click', () => {
    const manual = parseFloat(document.getElementById('timeManualHrs').value);
    const hrs = !isNaN(manual) && manual > 0 ? manual : Math.max(0.25, +(timerSeconds / 3600).toFixed(2));
    const client = document.getElementById('timeClient').value.trim() || 'Cliente';
    const task = document.getElementById('timeTask').value.trim() || 'Sesión de trabajo';
    const rate = parseFloat(document.getElementById('timeRate').value) || 0;
    state.logs.push({ id: 't_' + Date.now(), client, task, hours: hrs, rate });
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    timerSeconds = 0;
    document.getElementById('timerDisplay').textContent = '00:00:00';
    document.getElementById('timeManualHrs').value = '';
    saveState(); renderAll(); toast(t('toastSaved'));
  });

  document.getElementById('invoiceForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.invoices.push({
      id: 'inv_' + Date.now(),
      number: document.getElementById('invNumber').value.trim(),
      client: document.getElementById('invClient').value.trim(),
      desc: document.getElementById('invDesc').value.trim(),
      qty: parseFloat(document.getElementById('invQty').value) || 1,
      price: parseFloat(document.getElementById('invPrice').value) || 0,
      tax: parseFloat(document.getElementById('invTax').value) || 0,
      status: 'draft'
    });
    e.target.reset();
    document.getElementById('invNumber').value = `INV-2026-${String(state.invoices.length + 1).padStart(3, '0')}`;
    document.getElementById('invQty').value = '1'; document.getElementById('invTax').value = '0';
    saveState(); renderAll(); toast(t('toastSaved'));
  });

  document.getElementById('clientForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.clients.push({
      id: 'c_' + Date.now(),
      name: document.getElementById('cliName').value.trim(),
      contact: document.getElementById('cliContact').value.trim(),
      rate: parseFloat(document.getElementById('cliRate').value) || 0,
      taxId: document.getElementById('cliTaxId').value.trim()
    });
    e.target.reset(); document.getElementById('cliRate').value = '35';
    saveState(); renderAll(); toast(t('toastSaved'));
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const { action, id } = el.dataset;
    if (action === 'to-inv') {
      const log = state.logs.find((x) => x.id === id);
      if (log) {
        state.invoices.push({
          id: 'inv_' + Date.now(), number: `INV-2026-${String(state.invoices.length + 1).padStart(3, '0')}`,
          client: log.client, desc: log.task, qty: log.hours, price: log.rate, tax: 0, status: 'draft'
        });
        toast(t('toastSentToInv'));
      }
    } else if (action === 'del-log') { state.logs = state.logs.filter((x) => x.id !== id); toast(t('toastDeleted')); }
    else if (action === 'cycle-inv') {
      const inv = state.invoices.find((x) => x.id === id);
      if (inv) inv.status = inv.status === 'draft' ? 'sent' : (inv.status === 'sent' ? 'paid' : 'draft');
    } else if (action === 'print-inv') {
      const inv = state.invoices.find((x) => x.id === id);
      if (inv) printInvoice(inv);
      return;
    } else if (action === 'del-inv') { state.invoices = state.invoices.filter((x) => x.id !== id); toast(t('toastDeleted')); }
    else if (action === 'del-cli') { state.clients = state.clients.filter((x) => x.id !== id); toast(t('toastDeleted')); }
    saveState(); renderAll();
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile('craftquote-pro-backup.json', JSON.stringify(state, null, 2), 'application/json');
    toast(t('toastExported'));
  });
  document.getElementById('btnExportCsv').addEventListener('click', () => {
    const rows = [['Type','Number/Client','Description','Qty','UnitPrice','Total','Status']];
    state.invoices.forEach((i) => rows.push(['Invoice', `${i.number} / ${i.client}`, i.desc, i.qty, i.price, invTotal(i).toFixed(2), i.status]));
    state.logs.forEach((l) => rows.push(['TimeLog', l.client, l.task, l.hours, l.rate, (l.hours * l.rate).toFixed(2), 'logged']));
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    downloadFile('craftquote-pro-export.csv', csv, 'text/csv;charset=utf-8');
    toast(t('toastExported'));
  });
  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!Array.isArray(d.logs) || !Array.isArray(d.invoices) || !Array.isArray(d.clients)) throw new Error('bad');
        state = { settings: Object.assign({ lang: 'en', theme: 'indigo', dyslexic: false }, d.settings || state.settings), logs: d.logs, invoices: d.invoices, clients: d.clients };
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
