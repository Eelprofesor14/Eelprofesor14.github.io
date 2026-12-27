'use strict';

const STORAGE_KEY = 'pantrypulse_pro_v1';

const I18N = {
  es: {
    appTitle: 'PantryPulse Pro',
    appSub: '100% Offline · Sin suscripción · Despensa, Vencimientos & Compras',
    btnDyslexic: 'Lectura Fácil',
    tabPantry: 'Despensa', tabExpiry: 'Vencimientos', tabShopping: 'Lista Compras', tabStats: 'Resumen & Datos',
    kpiTotal: 'Productos', kpiSoon: 'Por vencer (<=3d)', kpiExpired: 'Vencidos', kpiSaved: 'Salvados',
    addPantryHeading: 'Agregar a Despensa', btnAddItem: 'Guardar en Despensa',
    inventoryHeading: 'Inventario Actual', expiryHeading: 'Radar de Vencimientos (Urgencia)',
    shopHeading: 'Lista de Compras Inteligente', btnAutoRestock: '+ Sugerir Stock Bajo',
    btnMovePantry: 'Pasar Comprados a Despensa', btnAddShop: 'Agregar',
    catChartHeading: 'Distribución por Categoría', backupHeading: 'Respaldo Local (100% Privado)',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON',
    stExpired: 'VENCIDO', stUrgent: 'URGENTE', stSoon: 'PRONTO', stOk: 'OK',
    btnConsumed: 'Consumido', btnToShop: 'A compras', estTotal: 'Total estimado carrito',
    toastSaved: 'Guardado localmente', toastRestock: 'Sugerencias agregadas', toastMoved: 'Stock pasado a Despensa'
  },
  en: {
    appTitle: 'PantryPulse Pro',
    appSub: '100% Offline · Zero Subscription · Pantry, Expiry & Grocery',
    btnDyslexic: 'Easy Reading',
    tabPantry: 'Pantry', tabExpiry: 'Expiry Radar', tabShopping: 'Shopping List', tabStats: 'Stats & Backup',
    kpiTotal: 'Items', kpiSoon: 'Expiring (<=3d)', kpiExpired: 'Expired', kpiSaved: 'Saved',
    addPantryHeading: 'Add to Pantry', btnAddItem: 'Save to Pantry',
    inventoryHeading: 'Current Inventory', expiryHeading: 'Expiration Radar (Most Urgent First)',
    shopHeading: 'Smart Shopping List', btnAutoRestock: '+ Suggest Low Stock',
    btnMovePantry: 'Move Checked to Pantry', btnAddShop: 'Add',
    catChartHeading: 'Items by Category', backupHeading: 'Local Backup (100% Private)',
    btnExportJson: 'Export JSON', btnExportCsv: 'Export CSV', btnImportJson: 'Import JSON',
    stExpired: 'EXPIRED', stUrgent: 'URGENT', stSoon: 'SOON', stOk: 'OK',
    btnConsumed: 'Consumed', btnToShop: 'To List', estTotal: 'Estimated Basket Total',
    toastSaved: 'Saved locally', toastRestock: 'Low-stock items added', toastMoved: 'Moved to Pantry'
  },
  pt: {
    appTitle: 'PantryPulse Pro',
    appSub: '100% Offline · Sem Assinatura · Despensa, Validade & Compras',
    btnDyslexic: 'Leitura Fácil',
    tabPantry: 'Despensa', tabExpiry: 'Validades', tabShopping: 'Lista Compras', tabStats: 'Resumo & Dados',
    kpiTotal: 'Itens', kpiSoon: 'A vencer (<=3d)', kpiExpired: 'Vencidos', kpiSaved: 'Salvos',
    addPantryHeading: 'Adicionar à Despensa', btnAddItem: 'Salvar na Despensa',
    inventoryHeading: 'Estoque Atual', expiryHeading: 'Radar de Validades',
    shopHeading: 'Lista de Compras Inteligente', btnAutoRestock: '+ Sugerir Estoque Baixo',
    btnMovePantry: 'Mover Comprados p/ Despensa', btnAddShop: 'Adicionar',
    catChartHeading: 'Itens por Categoria', backupHeading: 'Backup Local (100% Privado)',
    btnExportJson: 'Exportar JSON', btnExportCsv: 'Exportar CSV', btnImportJson: 'Importar JSON',
    stExpired: 'VENCIDO', stUrgent: 'URGENTE', stSoon: 'EM BREVE', stOk: 'OK',
    btnConsumed: 'Consumido', btnToShop: 'P/ Lista', estTotal: 'Total estimado',
    toastSaved: 'Salvo localmente', toastRestock: 'Sugestões adicionadas', toastMoved: 'Movido para Despensa'
  },
  fr: {
    appTitle: 'PantryPulse Pro',
    appSub: '100% Hors-ligne · Sans abonnement · Garde-manger & Courses',
    btnDyslexic: 'Lecture Facile',
    tabPantry: 'Garde-manger', tabExpiry: 'Péremptions', tabShopping: 'Courses', tabStats: 'Stats & Sauvegarde',
    kpiTotal: 'Produits', kpiSoon: 'Bientôt (<=3j)', kpiExpired: 'Expirés', kpiSaved: 'Sauvés',
    addPantryHeading: 'Ajouter au Garde-manger', btnAddItem: 'Enregistrer',
    inventoryHeading: 'Stock Actuel', expiryHeading: 'Radar de Péremption',
    shopHeading: 'Liste de Courses Intelligente', btnAutoRestock: '+ Suggérer Stock Bas',
    btnMovePantry: 'Transférer vers Stock', btnAddShop: 'Ajouter',
    catChartHeading: 'Répartition par Catégorie', backupHeading: 'Sauvegarde Locale (Privée)',
    btnExportJson: 'Exporter JSON', btnExportCsv: 'Exporter CSV', btnImportJson: 'Importer JSON',
    stExpired: 'EXPIRÉ', stUrgent: 'URGENT', stSoon: 'BIENTÔT', stOk: 'OK',
    btnConsumed: 'Consommé', btnToShop: 'Courses', estTotal: 'Total panier estimé',
    toastSaved: 'Enregistré', toastRestock: 'Suggestions ajoutées', toastMoved: 'Ajouté au stock'
  },
  de: {
    appTitle: 'PantryPulse Pro',
    appSub: '100% Offline · Ohne Abo · Vorrat, Ablauf & Einkaufsliste',
    btnDyslexic: 'Leicht Lesen',
    tabPantry: 'Vorrat', tabExpiry: 'Ablaufdaten', tabShopping: 'Einkaufsliste', tabStats: 'Statistik & Backup',
    kpiTotal: 'Artikel', kpiSoon: 'Bald (<=3T)', kpiExpired: 'Abgelaufen', kpiSaved: 'Gerettet',
    addPantryHeading: 'Zum Vorrat hinzufügen', btnAddItem: 'Speichern',
    inventoryHeading: 'Aktueller Bestand', expiryHeading: 'Ablauf-Radar',
    shopHeading: 'Smarte Einkaufsliste', btnAutoRestock: '+ Niedrigen Bestand',
    btnMovePantry: 'Gekauftes einlagern', btnAddShop: 'Hinzufügen',
    catChartHeading: 'Verteilung nach Kategorie', backupHeading: 'Lokales Backup (100% Privat)',
    btnExportJson: 'JSON exportieren', btnExportCsv: 'CSV exportieren', btnImportJson: 'JSON importieren',
    stExpired: 'ABGELAUFEN', stUrgent: 'DRINGEND', stSoon: 'BALD', stOk: 'OK',
    btnConsumed: 'Verbraucht', btnToShop: 'Auf Liste', estTotal: 'Geschätzte Summe',
    toastSaved: 'Lokal gespeichert', toastRestock: 'Vorschläge ergänzt', toastMoved: 'In Vorrat verschoben'
  },
  ja: {
    appTitle: 'PantryPulse Pro',
    appSub: '完全オフライン・買い切り・食材管理＆買い物リスト',
    btnDyslexic: '読みやすさ重視',
    tabPantry: 'パントリー', tabExpiry: '賞味期限', tabShopping: '買い物リスト', tabStats: '統計・バックアップ',
    kpiTotal: '在庫数', kpiSoon: '期限間近(3日)', kpiExpired: '期限切れ', kpiSaved: '消費完了',
    addPantryHeading: '食材を追加', btnAddItem: '在庫に保存',
    inventoryHeading: '現在の在庫', expiryHeading: '期限アラート（緊急順）',
    shopHeading: 'スマート買い物リスト', btnAutoRestock: '+ 在庫少を提案',
    btnMovePantry: '購入済みを在庫へ', btnAddShop: '追加',
    catChartHeading: 'カテゴリ別内訳', backupHeading: 'ローカルバックアップ（完全非公開）',
    btnExportJson: 'JSON書き出し', btnExportCsv: 'CSV書き出し', btnImportJson: 'JSON読み込み',
    stExpired: '期限切れ', stUrgent: '至急', stSoon: '間近', stOk: '良好',
    btnConsumed: '消費済', btnToShop: '買い物へ', estTotal: 'カゴ合計目安',
    toastSaved: '保存しました', toastRestock: '不足品を追加しました', toastMoved: '在庫へ移動しました'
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
  const target = new Date(isoDate + 'T00:00:00');
  return Math.round((target - today) / 86400000);
}

function defaultState() {
  return {
    lang: 'es',
    theme: 'midnight',
    dyslexic: false,
    savedFromWaste: 0,
    pantry: [
      { id: 'p1', name: 'Leche descremada', cat: 'dairy', loc: 'fridge', qty: 1, unit: 'L', exp: addDaysIso(2) },
      { id: 'p2', name: 'Yogur natural', cat: 'dairy', loc: 'fridge', qty: 2, unit: 'u', exp: addDaysIso(5) },
      { id: 'p3', name: 'Arroz integral', cat: 'dry', loc: 'pantry', qty: 1, unit: 'kg', exp: addDaysIso(120) },
      { id: 'p4', name: 'Espinaca fresca', cat: 'produce', loc: 'fridge', qty: 1, unit: 'u', exp: addDaysIso(1) }
    ],
    shopping: [
      { id: 's1', name: 'Huevos x12', qty: 1, price: 3200, checked: false }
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

function statusInfo(days, dict) {
  if (days < 0) return { cls: 'expired', label: `${dict.stExpired} (${days}d)` };
  if (days <= 3) return { cls: 'urgent', label: `${dict.stUrgent} (${days}d)` };
  if (days <= 7) return { cls: 'soon', label: `${dict.stSoon} (${days}d)` };
  return { cls: 'ok', label: `${dict.stOk} (${days}d)` };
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

  let soonCount = 0;
  let expCount = 0;
  state.pantry.forEach((it) => {
    const d = daysUntil(it.exp);
    if (d < 0) expCount++;
    else if (d <= 3) soonCount++;
  });
  document.getElementById('kpiTotal').textContent = String(state.pantry.length);
  document.getElementById('kpiSoon').textContent = String(soonCount);
  document.getElementById('kpiExpired').textContent = String(expCount);
  document.getElementById('kpiSaved').textContent = String(state.savedFromWaste);

  // Filter pantry
  const q = (document.getElementById('searchInput').value || '').toLowerCase();
  const catF = document.getElementById('filterCat').value;
  const filtered = state.pantry
    .filter((it) => (catF === 'all' || it.cat === catF) && it.name.toLowerCase().includes(q))
    .sort((a, b) => a.exp.localeCompare(b.exp));

  const pList = document.getElementById('pantryList');
  pList.innerHTML = '';
  filtered.forEach((it) => {
    const st = statusInfo(daysUntil(it.exp), dict);
    const row = document.createElement('div');
    row.className = 'item-row ' + st.cls;
    row.innerHTML = `
      <div>
        <strong>${it.name}</strong> <span class="badge ${st.cls}">${st.label}</span>
        <div style="font-size:0.8rem; color:var(--muted);">${it.qty} ${it.unit} · ${it.loc} · ${it.exp}</div>
      </div>
      <div class="controls-row">
        <button type="button" data-dec="${it.id}">-1</button>
        <button type="button" data-inc="${it.id}">+1</button>
        <button type="button" class="secondary" data-toshop="${it.id}">${dict.btnToShop}</button>
        <button type="button" class="primary" data-consume="${it.id}">${dict.btnConsumed}</button>
      </div>
    `;
    pList.appendChild(row);
  });

  // Expiry Radar
  const eList = document.getElementById('expiryList');
  eList.innerHTML = '';
  [...state.pantry].sort((a, b) => a.exp.localeCompare(b.exp)).forEach((it) => {
    const st = statusInfo(daysUntil(it.exp), dict);
    const row = document.createElement('div');
    row.className = 'item-row ' + st.cls;
    row.innerHTML = `
      <div>
        <strong>${it.name}</strong> <span class="badge ${st.cls}">${st.label}</span>
        <div style="font-size:0.8rem; color:var(--muted);">${it.exp} · ${it.qty} ${it.unit}</div>
      </div>
      <div class="controls-row">
        <button type="button" class="primary" data-consume="${it.id}">${dict.btnConsumed}</button>
        <button type="button" class="secondary" data-toshop="${it.id}">${dict.btnToShop}</button>
      </div>
    `;
    eList.appendChild(row);
  });

  // Shopping List
  const sList = document.getElementById('shopList');
  sList.innerHTML = '';
  let totalEst = 0;
  state.shopping.forEach((s) => {
    totalEst += (Number(s.price) || 0) * (Number(s.qty) || 1);
    const row = document.createElement('div');
    row.className = 'item-row' + (s.checked ? ' checked' : '');
    row.innerHTML = `
      <div class="controls-row">
        <input type="checkbox" ${s.checked ? 'checked' : ''} data-shopchk="${s.id}">
        <strong>${s.name}</strong> (x${s.qty}) — $${Number(s.price || 0).toFixed(0)}
      </div>
      <button type="button" data-shopdel="${s.id}">✕</button>
    `;
    sList.appendChild(row);
  });
  document.getElementById('shopTotalBar').textContent = `${dict.estTotal}: $${totalEst.toFixed(0)}`;

  // Category Chart
  const chart = document.getElementById('catChart');
  chart.innerHTML = '';
  const cats = ['dairy', 'produce', 'dry', 'protein', 'drinks', 'cleaning'];
  const maxC = Math.max(1, ...cats.map((c) => state.pantry.filter((p) => p.cat === c).length));
  cats.forEach((c) => {
    const cnt = state.pantry.filter((p) => p.cat === c).length;
    const h = Math.round((cnt / maxC) * 100);
    const col = document.createElement('div');
    col.className = 'bar-col';
    col.innerHTML = `<div class="bar-rect" style="height:${Math.max(6, h)}%"></div><div class="bar-lbl">${c} (${cnt})</div>`;
    chart.appendChild(col);
  });
}

function addToShopping(name, qty) {
  if (!state.shopping.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
    state.shopping.push({ id: 's' + Date.now() + Math.random().toString(16).slice(2, 5), name, qty: qty || 1, price: 0, checked: false });
  }
}

function handlePantryAction(e) {
  const inc = e.target.getAttribute('data-inc');
  const dec = e.target.getAttribute('data-dec');
  const cons = e.target.getAttribute('data-consume');
  const toshop = e.target.getAttribute('data-toshop');
  if (inc) {
    const it = state.pantry.find((x) => x.id === inc);
    if (it) it.qty += 1;
    saveState(); renderAll();
  } else if (dec) {
    const it = state.pantry.find((x) => x.id === dec);
    if (it) {
      it.qty -= 1;
      if (it.qty <= 0) {
        addToShopping(it.name, 1);
        state.pantry = state.pantry.filter((x) => x.id !== dec);
      }
    }
    saveState(); renderAll();
  } else if (cons) {
    state.pantry = state.pantry.filter((x) => x.id !== cons);
    state.savedFromWaste += 1;
    saveState(); renderAll();
  } else if (toshop) {
    const it = state.pantry.find((x) => x.id === toshop);
    if (it) {
      addToShopping(it.name, 1);
      saveState(); renderAll();
      showToast((I18N[state.lang] || I18N.es).toastSaved);
    }
  }
}

// Bindings
document.getElementById('itemExp').value = addDaysIso(7);

document.querySelectorAll('nav.tabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav.tabs button').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.getAttribute('data-tab');
    ['pantry', 'expiry', 'shopping', 'stats'].forEach((t) => {
      document.getElementById('tab-' + t).classList.toggle('hidden', t !== target);
    });
  });
});

document.getElementById('langSelect').addEventListener('change', (e) => { state.lang = e.target.value; saveState(); renderAll(); });
document.getElementById('themeSelect').addEventListener('change', (e) => { state.theme = e.target.value; saveState(); renderAll(); });
document.getElementById('dyslexicBtn').addEventListener('click', () => { state.dyslexic = !state.dyslexic; saveState(); renderAll(); });
document.getElementById('searchInput').addEventListener('input', renderAll);
document.getElementById('filterCat').addEventListener('change', renderAll);
document.getElementById('pantryList').addEventListener('click', handlePantryAction);
document.getElementById('expiryList').addEventListener('click', handlePantryAction);

document.getElementById('pantryForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('itemName').value.trim();
  if (!name) return;
  state.pantry.push({
    id: 'p' + Date.now(),
    name,
    cat: document.getElementById('itemCat').value,
    loc: document.getElementById('itemLoc').value,
    qty: Math.max(1, parseInt(document.getElementById('itemQty').value, 10) || 1),
    unit: document.getElementById('itemUnit').value,
    exp: document.getElementById('itemExp').value || addDaysIso(7)
  });
  document.getElementById('itemName').value = '';
  saveState(); renderAll();
  showToast((I18N[state.lang] || I18N.es).toastSaved);
});

document.getElementById('shopForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('shopName').value.trim();
  if (!name) return;
  state.shopping.push({
    id: 's' + Date.now(),
    name,
    qty: Math.max(1, parseInt(document.getElementById('shopQty').value, 10) || 1),
    price: Math.max(0, parseFloat(document.getElementById('shopPrice').value) || 0),
    checked: false
  });
  document.getElementById('shopName').value = '';
  saveState(); renderAll();
});

document.getElementById('shopList').addEventListener('click', (e) => {
  const chk = e.target.getAttribute('data-shopchk');
  const del = e.target.getAttribute('data-shopdel');
  if (chk) {
    const it = state.shopping.find((x) => x.id === chk);
    if (it) it.checked = !it.checked;
    saveState(); renderAll();
  } else if (del) {
    state.shopping = state.shopping.filter((x) => x.id !== del);
    saveState(); renderAll();
  }
});

document.getElementById('autoRestockBtn').addEventListener('click', () => {
  state.pantry.forEach((it) => {
    if (it.qty <= 1 || daysUntil(it.exp) <= 2) addToShopping(it.name, 1);
  });
  saveState(); renderAll();
  showToast((I18N[state.lang] || I18N.es).toastRestock);
});

document.getElementById('moveBoughtBtn').addEventListener('click', () => {
  const bought = state.shopping.filter((s) => s.checked);
  if (!bought.length) return;
  bought.forEach((b) => {
    state.pantry.push({
      id: 'p' + Date.now() + Math.random().toString(16).slice(2, 5),
      name: b.name, cat: 'dry', loc: 'pantry', qty: b.qty, unit: 'u', exp: addDaysIso(14)
    });
  });
  state.shopping = state.shopping.filter((s) => !s.checked);
  saveState(); renderAll();
  showToast((I18N[state.lang] || I18N.es).toastMoved);
});

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('exportJsonBtn').addEventListener('click', () => {
  downloadFile('pantrypulse_pro_backup.json', JSON.stringify(state, null, 2), 'application/json');
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const rows = ['name,category,location,qty,unit,expiry'];
  state.pantry.forEach((p) => rows.push(`"${p.name.replace(/"/g, '""')}",${p.cat},${p.loc},${p.qty},${p.unit},${p.exp}`));
  downloadFile('pantrypulse_pro_inventory.csv', rows.join('\n'), 'text/csv');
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
