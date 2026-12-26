(() => {
  const STORAGE_KEY = 'fluxledger_pro_state_v1';

  const CURRENCY_SYM = { USD: '$', ARS: 'AR$', EUR: '€', BRL: 'R$', MXN: 'MX$' };

  const I18N = {
    es: {
      app_title: 'FluxLedger Pro',
      app_subtitle: 'Finanzas Freelance, Reserva Fiscal y Presupuestos (100% Offline)',
      tab_dashboard: 'Resumen & Runway',
      tab_ledger: 'Movimientos',
      tab_quotes: 'Presupuestos / PDF',
      tab_pricing: 'Calculadora Tarifa',
      tab_settings: 'Backup & Opciones',
      kpi_net: 'Saldo Disponible Real',
      kpi_tax: 'Bóveda de Impuestos',
      kpi_runway: 'Pista de Aterrizaje (Runway)',
      kpi_pending: 'Por Cobrar (Pendiente)',
      chart_title: 'Flujo de Caja (Últimos 6 Meses)',
      quick_add: 'Carga Rápida (<5s)',
      btn_save_tx: 'Guardar Movimiento',
      btn_create_quote: 'Crear Presupuesto',
      btn_print: 'Imprimir / Guardar PDF'
    },
    en: {
      app_title: 'FluxLedger Pro',
      app_subtitle: 'Freelance Cashflow, Tax Vault & Quotes (100% Offline)',
      tab_dashboard: 'Dashboard & Runway',
      tab_ledger: 'Transactions',
      tab_quotes: 'Quotes / PDF',
      tab_pricing: 'Rate Calculator',
      tab_settings: 'Backup & Settings',
      kpi_net: 'Real Spendable Cash',
      kpi_tax: 'Tax Vault Reserve',
      kpi_runway: 'Cash Runway',
      kpi_pending: 'Pending Receivables',
      chart_title: '6-Month Cashflow',
      quick_add: 'Quick Entry (<5s)',
      btn_save_tx: 'Save Transaction',
      btn_create_quote: 'Create Quote',
      btn_print: 'Print / Save PDF'
    },
    pt: {
      app_title: 'FluxLedger Pro',
      app_subtitle: 'Fluxo de Caixa Freelance, Impostos e Orçamentos (100% Offline)',
      tab_dashboard: 'Resumo & Runway',
      tab_ledger: 'Lançamentos',
      tab_quotes: 'Orçamentos / PDF',
      tab_pricing: 'Calculadora Hora',
      tab_settings: 'Backup & Opções',
      kpi_net: 'Saldo Real Disponível',
      kpi_tax: 'Cofre de Impostos',
      kpi_runway: 'Reserva (Runway)',
      kpi_pending: 'A Receber',
      chart_title: 'Fluxo de Caixa (6 Meses)',
      quick_add: 'Registro Rápido',
      btn_save_tx: 'Salvar Lançamento',
      btn_create_quote: 'Criar Orçamento',
      btn_print: 'Imprimir / PDF'
    },
    fr: {
      app_title: 'FluxLedger Pro',
      app_subtitle: 'Trésorerie Freelance, Impôts et Devis (100% Hors-ligne)',
      tab_dashboard: 'Tableau & Runway',
      tab_ledger: 'Opérations',
      tab_quotes: 'Devis / PDF',
      tab_pricing: 'Tarif Horaire',
      tab_settings: 'Sauvegarde',
      kpi_net: 'Solde Réel Disponible',
      kpi_tax: 'Réserve Impôts',
      kpi_runway: 'Autonomie (Mois)',
      kpi_pending: 'À Encaisser',
      chart_title: 'Flux sur 6 Mois',
      quick_add: 'Saisie Rapide',
      btn_save_tx: 'Enregistrer',
      btn_create_quote: 'Créer Devis',
      btn_print: 'Imprimer / PDF'
    },
    de: {
      app_title: 'FluxLedger Pro',
      app_subtitle: 'Freelance-Cashflow, Steuerrücklage & Angebote (100% Offline)',
      tab_dashboard: 'Übersicht',
      tab_ledger: 'Buchungen',
      tab_quotes: 'Angebote / PDF',
      tab_pricing: 'Stundensatz',
      tab_settings: 'Backup & Optionen',
      kpi_net: 'Verfügbares Guthaben',
      kpi_tax: 'Steuerrücklage',
      kpi_runway: 'Reichweite (Monate)',
      kpi_pending: 'Offene Forderungen',
      chart_title: '6-Monats-Cashflow',
      quick_add: 'Schnellerfassung',
      btn_save_tx: 'Speichern',
      btn_create_quote: 'Angebot erstellen',
      btn_print: 'Drucken / PDF'
    },
    ja: {
      app_title: 'FluxLedger Pro',
      app_subtitle: 'フリーランス収支・税金積立・見積書 (完全オフライン)',
      tab_dashboard: '概要＆ランウェイ',
      tab_ledger: '入出金履歴',
      tab_quotes: '見積書 / PDF',
      tab_pricing: '時給シミュレーター',
      tab_settings: 'バックアップ＆設定',
      kpi_net: '実質利用可能残高',
      kpi_tax: '税金積立金庫',
      kpi_runway: '資金ランウェイ',
      kpi_pending: '未回収金額',
      chart_title: '過去6ヶ月のキャッシュフロー',
      quick_add: 'クイック入力',
      btn_save_tx: '記録を保存',
      btn_create_quote: '見積書を作成',
      btn_print: '印刷 / PDF保存'
    }
  };

  function defaultState() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      settings: {
        currency: 'USD',
        lang: 'es',
        theme: 'slate',
        businessName: 'Mi Estudio Independiente',
        taxRate: 15,
        baseBurn: 950,
        fontScale: 100
      },
      transactions: [
        { id: 't1', date: today, type: 'income', status: 'paid', desc: 'Proyecto Web / Servicio Técnico #101', category: 'Clientes', amount: 1850 },
        { id: 't2', date: today, type: 'expense', status: 'paid', desc: 'Herramientas, Internet y Materiales', category: 'Operativo', amount: 240 },
        { id: 't3', date: today, type: 'income', status: 'pending', desc: 'Mantenimiento Mensual Cliente B', category: 'Retainer', amount: 650 }
      ],
      quotes: [
        {
          id: 'Q-1001',
          date: today,
          client: 'Comercio Local S.A.',
          title: 'Optimización e Implementación Integral',
          itemDesc: 'Mano de obra profesional + puesta en marcha',
          qty: 1,
          unit: 820,
          materials: 120,
          discount: 5,
          validDays: 15,
          status: 'sent'
        }
      ],
      selectedQuoteId: 'Q-1001'
    };
  }

  let state = loadState();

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

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function fmt(num) {
    const sym = CURRENCY_SYM[state.settings.currency] || '$';
    return `${sym}${Number(num || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function applyI18n() {
    const dict = I18N[state.settings.lang] || I18N.es;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
  }

  function applySettingsUI() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    document.documentElement.style.setProperty('--font-scale', String(state.settings.fontScale / 100));
    document.getElementById('currencySelect').value = state.settings.currency;
    document.getElementById('langSelect').value = state.settings.lang;
    document.getElementById('themeSelect').value = state.settings.theme;
    document.getElementById('sBusinessName').value = state.settings.businessName;
    document.getElementById('sTaxRate').value = state.settings.taxRate;
    document.getElementById('sBaseBurn').value = state.settings.baseBurn;
    document.getElementById('sFontScale').value = state.settings.fontScale;
    document.getElementById('fontScaleVal').textContent = `${state.settings.fontScale}%`;
    applyI18n();
  }

  function renderDashboard() {
    let paidIn = 0, paidOut = 0, pendingIn = 0;
    state.transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        if (tx.status === 'paid') paidIn += amt;
        else pendingIn += amt;
      } else if (tx.status === 'paid') {
        paidOut += amt;
      }
    });
    const taxReserve = paidIn * (Number(state.settings.taxRate) / 100);
    const realSpendable = paidIn - paidOut - taxReserve;
    const burn = Math.max(1, Number(state.settings.baseBurn) || 950);
    const runway = Math.max(0, realSpendable / burn);

    document.getElementById('kpiNet').textContent = fmt(realSpendable);
    document.getElementById('kpiTax').textContent = fmt(taxReserve);
    document.getElementById('kpiTaxSub').textContent = `Reserva apartada (${state.settings.taxRate}%)`;
    document.getElementById('kpiRunway').textContent = `${runway.toFixed(1)} m`;
    document.getElementById('kpiPending').textContent = fmt(pendingIn);

    renderCashflowSVG(paidIn, paidOut);
  }

  function renderCashflowSVG(paidIn, paidOut) {
    const months = ['M-5', 'M-4', 'M-3', 'M-2', 'M-1', 'Actual'];
    const baseIn = Math.max(400, paidIn || 1200);
    const baseOut = Math.max(200, paidOut || 450);
    const series = [
      { in: baseIn * 0.65, out: baseOut * 0.9 },
      { in: baseIn * 0.88, out: baseOut * 0.82 },
      { in: baseIn * 0.72, out: baseOut * 1.05 },
      { in: baseIn * 1.12, out: baseOut * 0.94 },
      { in: baseIn * 0.95, out: baseOut * 0.88 },
      { in: paidIn, out: paidOut }
    ];
    const maxVal = Math.max(100, ...series.flatMap((s) => [s.in, s.out]));
    const w = 480, h = 190, barW = 24;
    let bars = '';
    series.forEach((s, i) => {
      const x = 28 + i * 74;
      const hIn = (s.in / maxVal) * 130;
      const hOut = (s.out / maxVal) * 130;
      bars += `<rect x="${x}" y="${155 - hIn}" width="${barW}" height="${hIn}" rx="4" fill="#10b981" />`;
      bars += `<rect x="${x + barW + 4}" y="${155 - hOut}" width="${barW}" height="${hOut}" rx="4" fill="#ef4444" opacity="0.85" />`;
      bars += `<text x="${x + 24}" y="176" text-anchor="middle" fill="#94a3b8" font-size="11">${months[i]}</text>`;
    });
    document.getElementById('cashflowChart').innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="190" role="img" aria-label="Cashflow chart">
        <line x1="16" y1="155" x2="${w - 16}" y2="155" stroke="#334155" stroke-width="1" />
        ${bars}
      </svg>`;
  }

  function renderLedger() {
    const q = (document.getElementById('searchTx').value || '').toLowerCase();
    const f = document.getElementById('filterType').value;
    const tbody = document.getElementById('txTableBody');
    const filtered = state.transactions.filter((tx) => {
      if (f === 'income' && tx.type !== 'income') return false;
      if (f === 'expense' && tx.type !== 'expense') return false;
      if (f === 'pending' && tx.status !== 'pending') return false;
      if (q && !(tx.desc.toLowerCase().includes(q) || tx.category.toLowerCase().includes(q))) return false;
      return true;
    });
    tbody.innerHTML = filtered.map((tx) => `
      <tr>
        <td>${tx.date}</td>
        <td>${escapeHtml(tx.desc)}</td>
        <td>${escapeHtml(tx.category)}</td>
        <td>${tx.status === 'paid' ? 'Cobrado/Pagado' : 'Pendiente'}</td>
        <td class="${tx.type === 'income' ? 'amt-in' : 'amt-out'}">${tx.type === 'income' ? '+' : '-'}${fmt(tx.amount)}</td>
        <td>
          ${tx.status === 'pending' ? `<button class="btn btn-primary btn-sm" data-mark-paid="${tx.id}">Marcar Cobrado</button>` : ''}
          <button class="btn btn-secondary btn-sm" data-del-tx="${tx.id}">✕</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="6" class="muted">Sin movimientos en este filtro.</td></tr>';
  }

  function calcQuoteTotal(q) {
    const sub = (Number(q.qty) * Number(q.unit)) + Number(q.materials || 0);
    const disc = sub * (Number(q.discount || 0) / 100);
    return { sub, disc, total: sub - disc };
  }

  function renderQuotes() {
    const list = document.getElementById('quotesList');
    list.innerHTML = state.quotes.map((q) => {
      const { total } = calcQuoteTotal(q);
      return `
        <div class="quote-row">
          <div>
            <strong>${escapeHtml(q.id)} — ${escapeHtml(q.client)}</strong>
            <div class="muted">${escapeHtml(q.title)} • ${fmt(total)} (${q.status.toUpperCase()})</div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-secondary btn-sm" data-view-quote="${q.id}">Ver PDF</button>
            ${q.status !== 'paid' ? `<button class="btn btn-primary btn-sm" data-pay-quote="${q.id}">Cobrar → Caja</button>` : ''}
          </div>
        </div>`;
    }).join('');

    const active = state.quotes.find((q) => q.id === state.selectedQuoteId) || state.quotes[0];
    const preview = document.getElementById('quotePreviewBody');
    if (!active) {
      preview.innerHTML = '<p>Creá tu primer presupuesto para previsualizarlo e imprimirlo como PDF.</p>';
      return;
    }
    const { sub, disc, total } = calcQuoteTotal(active);
    preview.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #10b981;padding-bottom:10px;margin-bottom:12px">
        <div>
          <h3>${escapeHtml(state.settings.businessName)}</h3>
          <small>Presupuesto / Comprobante ${escapeHtml(active.id)}</small>
        </div>
        <div style="text-align:right">
          <div><strong>Fecha:</strong> ${active.date}</div>
          <div><strong>Validez:</strong> ${active.validDays} días</div>
        </div>
      </div>
      <p><strong>Cliente:</strong> ${escapeHtml(active.client)}<br/><strong>Proyecto:</strong> ${escapeHtml(active.title)}</p>
      <table>
        <thead><tr><th>Concepto</th><th>Cant.</th><th>Unitario</th><th>Importe</th></tr></thead>
        <tbody>
          <tr><td>${escapeHtml(active.itemDesc)}</td><td>${active.qty}</td><td>${fmt(active.unit)}</td><td>${fmt(active.qty * active.unit)}</td></tr>
          ${Number(active.materials) > 0 ? `<tr><td>Materiales / Insumos</td><td>1</td><td>${fmt(active.materials)}</td><td>${fmt(active.materials)}</td></tr>` : ''}
        </tbody>
      </table>
      <div style="text-align:right;margin-top:14px">
        <div>Subtotal: ${fmt(sub)}</div>
        ${disc > 0 ? `<div>Descuento (${active.discount}%): -${fmt(disc)}</div>` : ''}
        <div style="font-size:1.3rem;font-weight:800;color:#065f46;margin-top:6px">TOTAL: ${fmt(total)}</div>
      </div>
    `;
  }

  function updateCalculator() {
    const need = Number(document.getElementById('cMonthlyNeed').value) || 0;
    const tax = Number(document.getElementById('cTaxPct').value) || 0;
    const save = Number(document.getElementById('cSavePct').value) || 0;
    const hrs = Math.max(1, Number(document.getElementById('cHoursWeek').value) || 25);
    const wks = Math.max(1, Number(document.getElementById('cWeeksYear').value) || 46);
    const denom = Math.max(0.15, 1 - (tax + save) / 100);
    const monthlyGross = need / denom;
    const annualGross = monthlyGross * 12;
    const hourly = annualGross / (hrs * wks);
    document.getElementById('calcHourly').textContent = fmt(hourly);
    document.getElementById('calcDaily').textContent = fmt(hourly * 8);
    document.getElementById('calcMonthlyGross').textContent = fmt(monthlyGross);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderAll() {
    applySettingsUI();
    renderDashboard();
    renderLedger();
    renderQuotes();
    updateCalculator();
  }

  // Events
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  document.getElementById('currencySelect').addEventListener('change', (e) => {
    state.settings.currency = e.target.value; saveState(); renderAll();
  });
  document.getElementById('langSelect').addEventListener('change', (e) => {
    state.settings.lang = e.target.value; saveState(); renderAll();
  });
  document.getElementById('themeSelect').addEventListener('change', (e) => {
    state.settings.theme = e.target.value; saveState(); renderAll();
  });

  document.getElementById('quickTxForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.transactions.unshift({
      id: 'tx_' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      type: document.getElementById('qType').value,
      status: document.getElementById('qStatus').value,
      desc: document.getElementById('qDesc').value.trim(),
      category: document.getElementById('qCategory').value.trim() || 'General',
      amount: parseFloat(document.getElementById('qAmount').value)
    });
    e.target.reset();
    saveState();
    renderAll();
    showToast('Movimiento guardado');
  });

  document.getElementById('searchTx').addEventListener('input', renderLedger);
  document.getElementById('filterType').addEventListener('change', renderLedger);

  document.getElementById('txTableBody').addEventListener('click', (e) => {
    const paidId = e.target.getAttribute('data-mark-paid');
    const delId = e.target.getAttribute('data-del-tx');
    if (paidId) {
      const tx = state.transactions.find((t) => t.id === paidId);
      if (tx) { tx.status = 'paid'; saveState(); renderAll(); showToast('Acreditado en caja'); }
    } else if (delId) {
      state.transactions = state.transactions.filter((t) => t.id !== delId);
      saveState(); renderAll(); showToast('Movimiento eliminado');
    }
  });

  document.getElementById('quoteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = 'Q-' + (1001 + state.quotes.length);
    state.quotes.unshift({
      id,
      date: new Date().toISOString().slice(0, 10),
      client: document.getElementById('quoteClient').value.trim(),
      validDays: parseInt(document.getElementById('quoteValid').value, 10) || 15,
      title: document.getElementById('quoteTitle').value.trim(),
      itemDesc: document.getElementById('quoteItemDesc').value.trim(),
      qty: parseFloat(document.getElementById('quoteQty').value) || 1,
      unit: parseFloat(document.getElementById('quoteUnit').value) || 0,
      materials: parseFloat(document.getElementById('quoteMaterials').value) || 0,
      discount: parseFloat(document.getElementById('quoteDiscount').value) || 0,
      status: 'sent'
    });
    state.selectedQuoteId = id;
    e.target.reset();
    saveState();
    renderAll();
    showToast(`Presupuesto ${id} creado`);
  });

  document.getElementById('quotesList').addEventListener('click', (e) => {
    const viewId = e.target.getAttribute('data-view-quote');
    const payId = e.target.getAttribute('data-pay-quote');
    if (viewId) {
      state.selectedQuoteId = viewId;
      renderQuotes();
    } else if (payId) {
      const q = state.quotes.find((x) => x.id === payId);
      if (q) {
        q.status = 'paid';
        const { total } = calcQuoteTotal(q);
        state.transactions.unshift({
          id: 'tx_' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          type: 'income',
          status: 'paid',
          desc: `Cobro ${q.id} — ${q.client}`,
          category: 'Presupuestos',
          amount: total
        });
        saveState();
        renderAll();
        showToast(`${q.id} acreditado en Flujo de Caja`);
      }
    }
  });

  document.getElementById('btnPrintQuote').addEventListener('click', () => window.print());

  ['cMonthlyNeed', 'cTaxPct', 'cSavePct', 'cHoursWeek', 'cWeeksYear'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateCalculator);
  });

  document.getElementById('sFontScale').addEventListener('input', (e) => {
    document.getElementById('fontScaleVal').textContent = `${e.target.value}%`;
  });

  document.getElementById('btnSaveSettings').addEventListener('click', () => {
    state.settings.businessName = document.getElementById('sBusinessName').value.trim() || 'Mi Estudio';
    state.settings.taxRate = parseFloat(document.getElementById('sTaxRate').value) || 0;
    state.settings.baseBurn = parseFloat(document.getElementById('sBaseBurn').value) || 500;
    state.settings.fontScale = parseInt(document.getElementById('sFontScale').value, 10) || 100;
    saveState();
    renderAll();
    showToast('Preferencias guardadas');
  });

  document.getElementById('btnExportCsv').addEventListener('click', () => {
    const header = 'Fecha,Tipo,Estado,Descripcion,Categoria,Monto\n';
    const rows = state.transactions.map((t) =>
      `${t.date},${t.type},${t.status},"${String(t.desc).replace(/"/g, '""')}","${String(t.category).replace(/"/g, '""')}",${t.amount}`
    ).join('\n');
    downloadFile('fluxledger_movimientos.csv', header + rows, 'text/csv');
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile('fluxledger_backup.json', JSON.stringify(state, null, 2), 'application/json');
  });

  document.getElementById('inputImportJson').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (imported && imported.transactions) {
          state = imported;
          saveState();
          renderAll();
          showToast('Backup restaurado');
        }
      } catch {
        showToast('Archivo JSON inválido');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('btnLoadDemo').addEventListener('click', () => {
    state = defaultState(); saveState(); renderAll(); showToast('Datos de ejemplo cargados');
  });

  document.getElementById('btnClearAll').addEventListener('click', () => {
    state.transactions = []; state.quotes = []; saveState(); renderAll(); showToast('Datos borrados');
  });

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderAll();
})();
