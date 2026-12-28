/**
 * SoapCraft Pro — Offline Lye & Saponification UI Controller
 * 4 Tabs: Recipe Builder (NaOH/KOH + Cost/Bar), Quality Profile, Mold Scaler, Saved Batches (+ Cure Date)
 * Author: Santiago Zazo (Eelprofesor14)
 */

import {
  OILS,
  STARTER_RECIPES,
  QUALITY_RANGES,
  calculateSoapBatch,
  calculateMoldOilWeight,
} from './soap_engine.js';
import { createTranslator, detectLocale } from './i18n.js';
import { showRewardedAd, showSoftInterstitial, triggerInAppReview, copyText } from './ads.js';

const STORAGE_KEY = 'soapcraft_pro_state_v1';

const DEFAULT_STATE = {
  locale: detectLocale(),
  theme: 'light',
  unit: 'g', // 'g' | 'oz'
  tab: 'calc', // 'calc' | 'qual' | 'mold' | 'saved'
  unlocked: { export: false, mold: false },
  milestones: { savedCount: 0, exportCount: 0, reviewRequested: false },
  recipeName: 'Balanced Everyday Bar',
  lyeType: 'NaOH',
  kohPurityPct: 90,
  superfatPct: 5,
  waterLyeRatio: 2.0,
  fragrancePct: 3.0,
  batchCost: 12.5,
  barCount: 10,
  oils: [
    { id: 'olive', weight: 400 },
    { id: 'coconut_76', weight: 250 },
    { id: 'palm', weight: 250 },
    { id: 'shea', weight: 50 },
    { id: 'castor', weight: 50 },
  ],
  mold: { length: 25, width: 7.5, height: 7.5 },
  savedRecipes: [],
};

let state = loadState();
let t = createTranslator(state.locale);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      unlocked: { ...DEFAULT_STATE.unlocked, ...(parsed.unlocked || {}) },
      milestones: { ...DEFAULT_STATE.milestones, ...(parsed.milestones || {}) },
      mold: { ...DEFAULT_STATE.mold, ...(parsed.mold || {}) },
      oils: Array.isArray(parsed.oils) && parsed.oils.length ? parsed.oils : structuredClone(DEFAULT_STATE.oils),
      savedRecipes: Array.isArray(parsed.savedRecipes) ? parsed.savedRecipes : [],
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#171A18' : '#F7F4EE');
}

function showToast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast">${escapeHtml(msg)}</div>`;
  clearTimeout(window.__scToastTimer);
  window.__scToastTimer = setTimeout(() => { root.innerHTML = ''; }, 2400);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function addDaysIso(days) {
  const d = new Date(Date.now() + days * 86400_000);
  return d.toISOString().slice(0, 10);
}

function checkReviewMilestone() {
  if (state.milestones.reviewRequested) return;
  if (state.milestones.savedCount >= 3 || state.milestones.exportCount >= 3) {
    state.milestones.reviewRequested = true;
    saveState();
    triggerInAppReview();
  }
}

function openRewardedModal(placementId, onComplete) {
  const root = document.getElementById('modal-root');
  let secs = 4;
  root.innerHTML = `
    <div class="modal-bg">
      <div class="modal-box">
        <div class="sec-lbl">${escapeHtml(t('ad_title'))} · Unity Ads</div>
        <p style="margin:0 0 14px;font-size:14px;color:var(--ink-muted);line-height:1.45;">
          ${escapeHtml(t('ad_desc'))}
        </p>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-secondary" id="ad-cancel-btn" style="flex:1;">${escapeHtml(t('ad_cancel'))}</button>
          <button class="btn btn-primary" id="ad-claim-btn" disabled style="flex:1.5;opacity:0.65;">
            ${escapeHtml(t('ad_wait'))} ${secs}s
          </button>
        </div>
      </div>
    </div>
  `;
  const claimBtn = document.getElementById('ad-claim-btn');
  const cancelBtn = document.getElementById('ad-cancel-btn');
  const timer = setInterval(() => {
    secs -= 1;
    if (secs <= 0) {
      clearInterval(timer);
      claimBtn.disabled = false;
      claimBtn.style.opacity = '1';
      claimBtn.textContent = t('ad_claim');
    } else {
      claimBtn.textContent = `${t('ad_wait')} ${secs}s`;
    }
  }, 1000);
  cancelBtn.onclick = () => { clearInterval(timer); root.innerHTML = ''; onComplete(false); };
  claimBtn.onclick = () => { clearInterval(timer); root.innerHTML = ''; onComplete(true); };
}

function computeCurrent() {
  try {
    return {
      res: calculateSoapBatch({
        oils: state.oils,
        lyeType: state.lyeType,
        kohPurityPct: Number(state.kohPurityPct),
        superfatPct: Number(state.superfatPct),
        waterLyeRatio: Number(state.waterLyeRatio),
        fragrancePct: Number(state.fragrancePct),
      }),
      err: '',
    };
  } catch (e) {
    return { res: null, err: e.message };
  }
}

function toggleUnit() {
  const toOz = state.unit === 'g';
  state.unit = toOz ? 'oz' : 'g';
  const factor = toOz ? 1 / 28.3495 : 28.3495;
  state.oils = state.oils.map((o) => ({ ...o, weight: Number((o.weight * factor).toFixed(1)) }));
  const lenFactor = toOz ? 1 / 2.54 : 2.54;
  state.mold.length = Number((state.mold.length * lenFactor).toFixed(2));
  state.mold.width = Number((state.mold.width * lenFactor).toFixed(2));
  state.mold.height = Number((state.mold.height * lenFactor).toFixed(2));
  saveState();
  render();
}

function renderCalc() {
  const { res, err } = computeCurrent();
  const u = state.unit;
  const costPerBar = state.barCount > 0 ? (Number(state.batchCost) / Number(state.barCount)) : 0;

  return `
    <div class="safety-banner">${escapeHtml(t('safety_note'))}</div>
    ${res ? `
      <div class="kpi-grid">
        <div class="kpi">
          <div class="kpi-lbl">${escapeHtml(t('lye_needed'))} (${res.lyeType})</div>
          <div class="kpi-val mono">${res.lyeWeight} ${u}</div>
          <div class="kpi-sub mono">${res.lyeConcentrationPct}% conc. · ${res.superfatPct}% SF</div>
        </div>
        <div class="kpi alt">
          <div class="kpi-lbl">${escapeHtml(t('water_needed'))}</div>
          <div class="kpi-val mono">${res.waterWeight} ${u}</div>
          <div class="kpi-sub mono">Ratio ${res.waterLyeRatio}:1</div>
        </div>
        <div class="kpi alt">
          <div class="kpi-lbl">${escapeHtml(t('fragrance_needed'))}</div>
          <div class="kpi-val mono">${res.fragranceWeight} ${u}</div>
          <div class="kpi-sub mono">${state.fragrancePct}% of oils</div>
        </div>
        <div class="kpi alt">
          <div class="kpi-lbl">${escapeHtml(t('total_batch'))}</div>
          <div class="kpi-val mono">${res.totalBatchWeight} ${u}</div>
          <div class="kpi-sub mono">Oils: ${res.totalOilWeight} ${u}</div>
        </div>
      </div>
    ` : `<div class="safety-banner">${escapeHtml(err)}</div>`}

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('starter_recipes'))}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        ${STARTER_RECIPES.map((sr) => `<button type="button" class="btn btn-secondary btn-sm" style="width:100%;font-size:12px;" data-starter="${sr.id}">${escapeHtml(sr.name)}</button>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="field">
        <label>Recipe Name</label>
        <input class="input" id="recipe-name" value="${escapeHtml(state.recipeName)}" />
      </div>
      <div class="sec-lbl">${escapeHtml(t('lye_type'))}</div>
      <div class="seg">
        <button type="button" class="${state.lyeType === 'NaOH' ? 'active' : ''}" data-lye="NaOH">NaOH (Bar Soap)</button>
        <button type="button" class="${state.lyeType === 'KOH' ? 'active' : ''}" data-lye="KOH">KOH (Liquid 90%)</button>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('superfat'))}</label>
          <input class="input mono" type="number" step="0.5" min="0" max="25" id="inp-sf" value="${state.superfatPct}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('water_ratio'))}</label>
          <input class="input mono" type="number" step="0.1" min="1.2" max="4.5" id="inp-wr" value="${state.waterLyeRatio}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field" style="margin-bottom:0;">
          <label>${escapeHtml(t('fragrance_pct'))}</label>
          <input class="input mono" type="number" step="0.5" min="0" max="10" id="inp-frag" value="${state.fragrancePct}" />
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>Cost/Batch & Bars (${costPerBar.toFixed(2)}/bar)</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
            <input class="input mono" type="number" step="0.5" id="inp-cost" value="${state.batchCost}" title="Batch Cost" />
            <input class="input mono" type="number" step="1" min="1" id="inp-bars" value="${state.barCount}" title="Bar Count" />
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span class="sec-lbl" style="margin:0;">${escapeHtml(t('oils_title'))} (${u})</span>
        <button type="button" class="btn btn-secondary btn-sm" id="add-oil-btn">${escapeHtml(t('add_oil'))}</button>
      </div>
      ${state.oils.map((o, idx) => `
        <div class="oil-row">
          <select class="select" data-oilid="${idx}">
            ${OILS.map((def) => `<option value="${def.id}" ${def.id === o.id ? 'selected' : ''}>${escapeHtml(def.name)}</option>`).join('')}
          </select>
          <input class="input mono" type="number" step="any" data-oilwt="${idx}" value="${o.weight}" />
          <button type="button" class="btn btn-secondary btn-sm" data-deloil="${idx}">×</button>
        </div>
      `).join('')}
      <div style="display:grid;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-primary" id="save-recipe-btn">${escapeHtml(t('save_recipe'))}</button>
        ${state.unlocked.export
          ? `<button type="button" class="btn btn-secondary" id="copy-sheet-btn">${escapeHtml(t('copy_sheet'))}</button>`
          : `<button type="button" class="btn btn-secondary" id="unlock-export-btn"><span class="ad-tag">AD</span> ${escapeHtml(t('watch_ad_export'))}</button>`
        }
      </div>
    </div>
  `;
}

function renderQualities() {
  const { res, err } = computeCurrent();
  if (!res) return `<div class="safety-banner">${escapeHtml(err)}</div>`;

  const metrics = [
    ['hardness', t('hardness'), 100],
    ['cleansing', t('cleansing'), 60],
    ['conditioning', t('conditioning'), 100],
    ['bubbly', t('bubbly'), 70],
    ['creamy', t('creamy'), 70],
    ['iodine', t('iodine'), 120],
    ['ins', t('ins'), 220],
  ];

  return `
    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('quality_profile'))}</div>
      ${metrics.map(([key, label, maxV]) => {
        const val = res.qualities[key];
        const [lo, hi] = QUALITY_RANGES[key];
        const inRange = val >= lo && val <= hi;
        const pct = Math.min(100, Math.max(4, Math.round((val / maxV) * 100)));
        return `
          <div class="bar-row">
            <div class="bar-head">
              <span>${escapeHtml(label)}</span>
              <span class="mono">${val} <span style="color:var(--ink-muted);font-weight:600;">(${escapeHtml(t('ideal'))} ${lo}–${hi})</span></span>
            </div>
            <div class="bar-track"><div class="bar-fill ${inRange ? '' : 'out'}" style="width:${pct}%;"></div></div>
          </div>
        `;
      }).join('')}
    </div>

    <div class="card">
      <div class="sec-lbl">Oil Breakdown (%)</div>
      ${res.oilBreakdown.map((o) => `
        <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--border);font-size:13px;">
          <span>${escapeHtml(o.name)}</span>
          <span class="mono"><strong>${o.pct}%</strong> · ${o.weight} ${state.unit}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderMold() {
  const lenU = state.unit === 'oz' ? 'in' : 'cm';
  let mRes = null, mErr = '';
  try {
    mRes = calculateMoldOilWeight({
      length: Number(state.mold.length),
      width: Number(state.mold.width),
      height: Number(state.mold.height),
      unit: state.unit,
    });
  } catch (e) { mErr = e.message; }

  return `
    ${mRes ? `
      <div class="kpi-grid">
        <div class="kpi">
          <div class="kpi-lbl">${escapeHtml(t('est_oils'))}</div>
          <div class="kpi-val mono">${mRes.oilWeight} ${state.unit}</div>
          <div class="kpi-sub mono">Vol: ${mRes.volume} ${lenU}³</div>
        </div>
        <div class="kpi alt">
          <div class="kpi-lbl">Cure Ready (+4w / +6w)</div>
          <div class="kpi-val mono" style="font-size:17px;">${addDaysIso(28)}</div>
          <div class="kpi-sub mono">6w: ${addDaysIso(42)}</div>
        </div>
      </div>
    ` : `<div class="safety-banner">${escapeHtml(mErr)}</div>`}

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('mold_calc'))} (${lenU})</div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('mold_l'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-mold="length" value="${state.mold.length}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('mold_w'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-mold="width" value="${state.mold.width}" />
        </div>
      </div>
      <div class="field">
        <label>${escapeHtml(t('mold_h'))} (${lenU})</label>
        <input class="input mono" type="number" step="any" data-mold="height" value="${state.mold.height}" />
      </div>
      ${state.unlocked.mold
        ? `<button type="button" class="btn btn-primary" id="apply-mold-btn">${escapeHtml(t('apply_scale'))}</button>`
        : `<button type="button" class="btn btn-primary" id="unlock-mold-btn"><span class="ad-tag">AD</span> ${escapeHtml(t('watch_ad_mold'))}</button>`
      }
    </div>
  `;
}

function renderSaved() {
  return `
    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('saved_recipes'))} (${state.savedRecipes.length})</div>
      ${state.savedRecipes.length ? state.savedRecipes.map((r, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:8px;">
          <div style="cursor:pointer;flex:1;" data-loadsaved="${idx}">
            <div style="font-weight:800;font-size:14px;">${escapeHtml(r.name)}</div>
            <div class="mono" style="font-size:11px;color:var(--ink-muted);">${r.date} · ${r.lyeType} ${r.lyeWeight}${r.unit} · Cure: ${r.cure4w}</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-delsaved="${idx}">×</button>
        </div>
      `).join('') : `<p style="font-size:13px;color:var(--ink-muted);margin:0;">No saved recipes yet.</p>`}
      ${state.savedRecipes.length && state.unlocked.export
        ? `<button type="button" class="btn btn-secondary" id="export-csv-btn" style="margin-top:12px;">${escapeHtml(t('export_csv'))}</button>`
        : ''
      }
    </div>
  `;
}

function render() {
  applyTheme();
  const app = document.getElementById('app');
  if (!app) return;

  let bodyHtml = '';
  if (state.tab === 'calc') bodyHtml = renderCalc();
  else if (state.tab === 'qual') bodyHtml = renderQualities();
  else if (state.tab === 'mold') bodyHtml = renderMold();
  else bodyHtml = renderSaved();

  app.innerHTML = `
    <header class="topbar">
      <div class="brand-row">
        <div class="brand-badge">SC</div>
        <div>
          <h1 class="title">${escapeHtml(t('app_name'))}</h1>
          <div class="sub">${escapeHtml(t('tagline'))} · ${escapeHtml(t('offline_badge'))}</div>
        </div>
      </div>
      <div class="controls">
        <button class="unit-pill" id="unit-toggle" type="button">${state.unit.toUpperCase()}</button>
        <button class="unit-pill" id="theme-toggle" type="button">${state.theme === 'dark' ? '☀' : '☾'}</button>
        <select class="ctrl-sel" id="lang-sel">
          <option value="en-US" ${state.locale === 'en-US' ? 'selected' : ''}>EN</option>
          <option value="es-419" ${state.locale === 'es-419' ? 'selected' : ''}>ES</option>
          <option value="pt-BR" ${state.locale === 'pt-BR' ? 'selected' : ''}>PT</option>
          <option value="de-DE" ${state.locale === 'de-DE' ? 'selected' : ''}>DE</option>
          <option value="fr-FR" ${state.locale === 'fr-FR' ? 'selected' : ''}>FR</option>
        </select>
      </div>
    </header>
    <main class="main">${bodyHtml}</main>
    <nav class="bottom-nav">
      <button class="nav-btn ${state.tab === 'calc' ? 'active' : ''}" data-tab="calc" type="button"><span>⚗</span><span>${escapeHtml(t('nav_calc'))}</span></button>
      <button class="nav-btn ${state.tab === 'qual' ? 'active' : ''}" data-tab="qual" type="button"><span>◈</span><span>${escapeHtml(t('nav_qual'))}</span></button>
      <button class="nav-btn ${state.tab === 'mold' ? 'active' : ''}" data-tab="mold" type="button"><span>▭</span><span>${escapeHtml(t('nav_mold'))}</span></button>
      <button class="nav-btn ${state.tab === 'saved' ? 'active' : ''}" data-tab="saved" type="button"><span>☰</span><span>${escapeHtml(t('nav_saved'))}</span></button>
    </nav>
  `;

  bindEvents();
}

function bindEvents() {
  document.getElementById('unit-toggle')?.addEventListener('click', toggleUnit);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    render();
  });
  document.getElementById('lang-sel')?.addEventListener('change', (e) => {
    state.locale = e.target.value;
    t = createTranslator(state.locale);
    saveState();
    render();
  });
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => { state.tab = btn.dataset.tab; saveState(); render(); });
  });

  document.querySelectorAll('[data-starter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sr = STARTER_RECIPES.find((x) => x.id === btn.dataset.starter);
      if (!sr) return;
      const base = state.unit === 'oz' ? 35 : sr.totalOilWeight;
      state.recipeName = sr.name;
      state.lyeType = sr.lyeType;
      state.kohPurityPct = sr.kohPurityPct || 90;
      state.superfatPct = sr.superfatPct;
      state.waterLyeRatio = sr.waterLyeRatio;
      state.fragrancePct = sr.fragrancePct;
      state.oils = sr.oils.map((o) => ({ id: o.id, weight: Number(((base * o.pct) / 100).toFixed(1)) }));
      saveState();
      render();
      showToast(sr.name);
    });
  });

  document.getElementById('recipe-name')?.addEventListener('change', (e) => { state.recipeName = e.target.value; saveState(); });
  document.querySelectorAll('[data-lye]').forEach((btn) => {
    btn.addEventListener('click', () => { state.lyeType = btn.dataset.lye; saveState(); render(); });
  });
  document.getElementById('inp-sf')?.addEventListener('change', (e) => { state.superfatPct = Number(e.target.value); saveState(); render(); });
  document.getElementById('inp-wr')?.addEventListener('change', (e) => { state.waterLyeRatio = Number(e.target.value); saveState(); render(); });
  document.getElementById('inp-frag')?.addEventListener('change', (e) => { state.fragrancePct = Number(e.target.value); saveState(); render(); });
  document.getElementById('inp-cost')?.addEventListener('change', (e) => { state.batchCost = Number(e.target.value); saveState(); render(); });
  document.getElementById('inp-bars')?.addEventListener('change', (e) => { state.barCount = Math.max(1, Number(e.target.value)); saveState(); render(); });

  document.getElementById('add-oil-btn')?.addEventListener('click', () => {
    state.oils.push({ id: 'sweet_almond', weight: state.unit === 'oz' ? 4 : 100 });
    saveState();
    render();
  });
  document.querySelectorAll('[data-oilid]').forEach((sel) => {
    sel.addEventListener('change', () => { state.oils[Number(sel.dataset.oilid)].id = sel.value; saveState(); render(); });
  });
  document.querySelectorAll('[data-oilwt]').forEach((inp) => {
    inp.addEventListener('change', () => { state.oils[Number(inp.dataset.oilwt)].weight = Number(inp.value); saveState(); render(); });
  });
  document.querySelectorAll('[data-deloil]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.oils.length <= 1) return;
      state.oils.splice(Number(btn.dataset.deloil), 1);
      saveState();
      render();
    });
  });

  document.getElementById('save-recipe-btn')?.addEventListener('click', () => {
    const { res } = computeCurrent();
    if (!res) return;
    state.savedRecipes.unshift({
      name: state.recipeName || 'Artisan Batch',
      date: new Date().toISOString().slice(0, 10),
      cure4w: addDaysIso(28),
      unit: state.unit,
      lyeType: state.lyeType,
      lyeWeight: res.lyeWeight,
      waterWeight: res.waterWeight,
      superfatPct: state.superfatPct,
      waterLyeRatio: state.waterLyeRatio,
      fragrancePct: state.fragrancePct,
      oils: structuredClone(state.oils),
    });
    state.milestones.savedCount += 1;
    saveState();
    showToast(`${t('save_recipe')} OK`);
    checkReviewMilestone();
    render();
  });

  document.getElementById('unlock-export-btn')?.addEventListener('click', async () => {
    const ok = await showRewardedAd('unlock_recipe_export', openRewardedModal);
    if (ok) { state.unlocked.export = true; saveState(); render(); }
  });

  document.getElementById('copy-sheet-btn')?.addEventListener('click', async () => {
    const { res } = computeCurrent();
    if (!res) return;
    const u = state.unit;
    const lines = [
      `SoapCraft Pro — ${state.recipeName}`,
      `Date: ${new Date().toISOString().slice(0, 10)} | Cure Ready (4w): ${addDaysIso(28)}`,
      `${res.lyeType}: ${res.lyeWeight} ${u} | Water: ${res.waterWeight} ${u} (${res.lyeConcentrationPct}% conc., ${res.superfatPct}% SF)`,
      `Fragrance: ${res.fragranceWeight} ${u} | Total Batch: ${res.totalBatchWeight} ${u}`,
      'Oils:',
      ...res.oilBreakdown.map((o) => `  - ${o.name}: ${o.weight} ${u} (${o.pct}%)`),
      `Qualities: Hard ${res.qualities.hardness} | Clean ${res.qualities.cleansing} | Cond ${res.qualities.conditioning} | Bubbly ${res.qualities.bubbly} | Creamy ${res.qualities.creamy} | INS ${res.qualities.ins}`,
    ];
    await copyText(lines.join('\n'));
    state.milestones.exportCount += 1;
    saveState();
    showToast(t('copied_toast'));
    checkReviewMilestone();
    showSoftInterstitial('batch_sheet_interstitial');
  });

  document.querySelectorAll('[data-mold]').forEach((inp) => {
    inp.addEventListener('change', () => { state.mold[inp.dataset.mold] = Number(inp.value); saveState(); render(); });
  });

  document.getElementById('unlock-mold-btn')?.addEventListener('click', async () => {
    const ok = await showRewardedAd('unlock_mold_scaler', openRewardedModal);
    if (ok) { state.unlocked.mold = true; saveState(); render(); }
  });

  document.getElementById('apply-mold-btn')?.addEventListener('click', () => {
    try {
      const mRes = calculateMoldOilWeight({ ...state.mold, unit: state.unit });
      const curTotal = state.oils.reduce((acc, o) => acc + (Number(o.weight) || 0), 0);
      if (curTotal > 0) {
        const ratio = mRes.oilWeight / curTotal;
        state.oils = state.oils.map((o) => ({ ...o, weight: Number((o.weight * ratio).toFixed(1)) }));
        state.tab = 'calc';
        saveState();
        render();
        showToast(`Scaled to ${mRes.oilWeight} ${state.unit}`);
      }
    } catch {}
  });

  document.querySelectorAll('[data-loadsaved]').forEach((el) => {
    el.addEventListener('click', () => {
      const r = state.savedRecipes[Number(el.dataset.loadsaved)];
      if (!r) return;
      state.recipeName = r.name;
      state.unit = r.unit;
      state.lyeType = r.lyeType;
      state.superfatPct = r.superfatPct;
      state.waterLyeRatio = r.waterLyeRatio;
      state.fragrancePct = r.fragrancePct;
      state.oils = structuredClone(r.oils);
      state.tab = 'calc';
      saveState();
      render();
    });
  });

  document.querySelectorAll('[data-delsaved]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.savedRecipes.splice(Number(btn.dataset.delsaved), 1);
      saveState();
      render();
    });
  });

  document.getElementById('export-csv-btn')?.addEventListener('click', async () => {
    const rows = ['Date,Cure4W,Name,LyeType,LyeWeight,WaterWeight,Unit', ...state.savedRecipes.map((r) => `${r.date},${r.cure4w},"${r.name}",${r.lyeType},${r.lyeWeight},${r.waterWeight},${r.unit}`)];
    await copyText(rows.join('\n'));
    showToast(t('copied_toast'));
    showSoftInterstitial('batch_sheet_interstitial');
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

render();
