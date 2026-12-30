/**
 * ApiaryLog Pro — Offline Beekeeping Field Journal UI Controller
 * Author: Santiago Zazo (Eelprofesor14)
 */

import {
  getQueenMarkingColor,
  calculateVarroaRate,
  calculateSyrupBatch,
  summarizeApiary,
  calculateQueenTimeline,
  getTreatmentWithdrawal,
  evaluateHiveHealth,
  evaluateHoneyMoisture,
} from './apiary_engine.js';
import { createTranslator, detectLocale } from './i18n.js';
import { showRewardedAd, showSoftInterstitial, triggerInAppReview, copyText } from './ads.js';

const STORAGE_KEY = 'apiarylog_pro_state_v1';

const DEFAULT_STATE = {
  locale: detectLocale(),
  theme: 'light',
  unit: 'kg', // 'kg' | 'lb'
  tab: 'hives',
  apiaryFilter: 'ALL',
  unlocked: { csv: false, hives: false },
  milestones: { inspections: 0, harvests: 0, reviewRequested: false },
  hives: [
    { id: 'h1', code: 'Hive #01', apiary: 'North Meadow', queenYear: 2026, queenStatus: 'queenright', breed: 'Italian' },
    { id: 'h2', code: 'Hive #02', apiary: 'North Meadow', queenYear: 2025, queenStatus: 'queenright', breed: 'Carniolan' },
    { id: 'h3', code: 'Hive #03', apiary: 'Orchard Yard', queenYear: 2024, queenStatus: 'queenright', breed: 'Buckfast' },
  ],
  inspections: [
    { id: 'i1', hiveId: 'h1', date: '2026-12-20', brood: 5, temp: 4, mites: 3, varroaPct: 1.0, treatment: 'None', notes: 'Strong spring build-up, 6 frames capped brood.' },
  ],
  harvests: [
    { id: 'hv1', hiveId: 'h1', date: '2026-12-22', weight: 18.5, frames: 9, moisture: 17.2 },
  ],
  newHive: { code: '', apiary: 'North Meadow', queenYear: 2026, queenStatus: 'queenright' },
  formInsp: { hiveId: 'h1', brood: 4, temp: 4, mites: 4, treatment: 'None', notes: '' },
  formHarv: { hiveId: 'h1', weight: 14, frames: 8, moisture: 17.4 },
  tools: { ratio: '1:1', totalWeight: 10, mitesCount: 6, beeSampleSize: 300, splitDate: new Date().toISOString().slice(0, 10) },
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
      tools: { ...DEFAULT_STATE.tools, ...(parsed.tools || {}) },
      hives: Array.isArray(parsed.hives) && parsed.hives.length ? parsed.hives : structuredClone(DEFAULT_STATE.hives),
      inspections: Array.isArray(parsed.inspections) ? parsed.inspections : [],
      harvests: Array.isArray(parsed.harvests) ? parsed.harvests : [],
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
  if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#181612' : '#F9F6EE');
}

function showToast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast">${escapeHtml(msg)}</div>`;
  clearTimeout(window.__apToastTimer);
  window.__apToastTimer = setTimeout(() => { root.innerHTML = ''; }, 2400);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function checkReviewMilestone() {
  if (state.milestones.reviewRequested) return;
  if (state.milestones.inspections >= 3 || state.milestones.harvests >= 2) {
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

function hiveName(id) {
  return state.hives.find((h) => h.id === id)?.code || id;
}

function renderHives() {
  const sum = summarizeApiary({ hives: state.hives, inspections: state.inspections, harvests: state.harvests });
  const apiaries = ['ALL', ...Array.from(new Set(state.hives.map((h) => h.apiary)))];
  const visibleHives = state.apiaryFilter === 'ALL' ? state.hives : state.hives.filter((h) => h.apiary === state.apiaryFilter);
  const todayIso = new Date().toISOString().slice(0, 10);
  return `
    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-lbl">${escapeHtml(t('active_hives'))}</div>
        <div class="kpi-val mono">${sum.totalHives}</div>
      </div>
      <div class="kpi">
        <div class="kpi-lbl">${escapeHtml(t('total_honey'))}</div>
        <div class="kpi-val mono">${sum.totalHoney} ${state.unit}</div>
      </div>
      <div class="kpi">
        <div class="kpi-lbl">${escapeHtml(t('varroa_alerts'))}</div>
        <div class="kpi-val mono">${sum.highVarroaHives}</div>
      </div>
    </div>

    <div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:10px;">
      ${apiaries.map((ap) => `<button type="button" class="btn btn-sm ${state.apiaryFilter === ap ? 'btn-primary' : 'btn-secondary'}" data-apfilter="${escapeHtml(ap)}">${escapeHtml(ap === 'ALL' ? 'All Apiaries' : ap)}</button>`).join('')}
    </div>
    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('nav_hives'))} (${visibleHives.length})</div>
      ${visibleHives.map((h) => {
        const idx = state.hives.findIndex((x) => x.id === h.id);
        const latestInsp = state.inspections.find((i) => i.hiveId === h.id);
        const health = evaluateHiveHealth({ hive: h, latestInspection: latestInsp, todayIso });
        const latestTreat = state.inspections.find((i) => i.hiveId === h.id && i.treatment && i.treatment !== 'None');
        const wd = latestTreat ? getTreatmentWithdrawal({ treatment: latestTreat.treatment, dateIso: latestTreat.date, todayIso }) : { active: false };
        const qm = getQueenMarkingColor(h.queenYear);
        const stBadge = h.queenStatus === 'queenless' ? 'bad' : (h.queenStatus === 'virgin' ? 'warn' : 'ok');
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:8px;">
            <div style="cursor:pointer;flex:1;" data-openhive="${h.id}">
              <div style="font-weight:800;font-size:14px;">${escapeHtml(h.code)} <span class="badge ${health.score >= 80 ? 'ok' : (health.score >= 55 ? 'warn' : 'bad')} mono" style="margin-left:4px;">${health.score}/100</span> <span style="font-weight:600;font-size:12px;color:var(--ink-muted);">· ${escapeHtml(h.apiary)}</span></div>
              <div style="font-size:12px;margin-top:3px;">
                <span class="queen-dot" style="background:${qm.hex};"></span>
                <span class="mono">${h.queenYear}</span>
                <span class="badge ${stBadge}" style="margin-left:6px;cursor:pointer;" data-cyclestatus="${idx}" title="Tap to cycle status">${escapeHtml(t(h.queenStatus))}</span>
                ${wd.active ? `<span class="badge bad mono" style="margin-left:4px;">Hold ${wd.daysLeft}d</span>` : ''}
                ${health.overdue ? `<span class="badge warn mono" style="margin-left:4px;">Due</span>` : ''}
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-delhive="${idx}">×</button>
          </div>
        `;
      }).join('')}
    </div>

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('add_hive'))}</div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('hive_code'))}</label>
          <input class="input" id="nh-code" placeholder="Hive #04" value="${escapeHtml(state.newHive.code)}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('apiary_name'))}</label>
          <input class="input" id="nh-apiary" value="${escapeHtml(state.newHive.apiary)}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('queen_year'))}</label>
          <input class="input mono" type="number" id="nh-year" value="${state.newHive.queenYear}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('queen_status'))}</label>
          <select class="select" id="nh-status">
            <option value="queenright" ${state.newHive.queenStatus === 'queenright' ? 'selected' : ''}>${escapeHtml(t('queenright'))}</option>
            <option value="virgin" ${state.newHive.queenStatus === 'virgin' ? 'selected' : ''}>${escapeHtml(t('virgin'))}</option>
            <option value="queenless" ${state.newHive.queenStatus === 'queenless' ? 'selected' : ''}>${escapeHtml(t('queenless'))}</option>
          </select>
        </div>
      </div>
      ${(!state.unlocked.hives && state.hives.length >= 6)
        ? `<button type="button" class="btn btn-primary" id="unlock-hives-btn"><span class="ad-tag">AD</span> ${escapeHtml(t('watch_ad_hives'))}</button>`
        : `<button type="button" class="btn btn-primary" id="add-hive-btn">${escapeHtml(t('add_hive'))}</button>`
      }
    </div>
  `;
}

function renderInspect() {
  let vr = { pct: 0, status: 'LOW' };
  try { vr = calculateVarroaRate({ mitesCount: Number(state.formInsp.mites), beeSampleSize: 300 }); } catch {}
  const badgeCls = vr.status === 'ACTION' ? 'bad' : (vr.status === 'WATCH' ? 'warn' : 'ok');

  return `
    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('log_inspection'))}</div>
      <div class="field">
        <label>${escapeHtml(t('select_hive'))}</label>
        <select class="select" id="fi-hive">
          ${state.hives.map((h) => `<option value="${h.id}" ${h.id === state.formInsp.hiveId ? 'selected' : ''}>${escapeHtml(h.code)} (${escapeHtml(h.apiary)})</option>`).join('')}
        </select>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('brood_score'))}</label>
          <input class="input mono" type="number" min="1" max="5" id="fi-brood" value="${state.formInsp.brood}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('temperament'))}</label>
          <input class="input mono" type="number" min="1" max="5" id="fi-temp" value="${state.formInsp.temp}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('mites_found'))} <span class="badge ${badgeCls} mono">${vr.pct}%</span></label>
          <input class="input mono" type="number" min="0" id="fi-mites" value="${state.formInsp.mites}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('treatment'))}</label>
          <select class="select" id="fi-treat">
            ${['None', 'Oxalic Acid', 'Formic Acid', 'Thymol', 'Amitraz'].map((tr) => `<option value="${tr}" ${tr === state.formInsp.treatment ? 'selected' : ''}>${tr}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label>${escapeHtml(t('notes'))}</label>
        <input class="input" id="fi-notes" value="${escapeHtml(state.formInsp.notes)}" placeholder="Eggs seen, pollen stores..." />
      </div>
      <button type="button" class="btn btn-primary" id="save-insp-btn">${escapeHtml(t('save_inspection'))}</button>
    </div>

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('recent_inspections'))} (${state.inspections.length})</div>
      ${state.inspections.slice(0, 12).map((ins) => {
        const cls = ins.varroaPct >= 3 ? 'bad' : (ins.varroaPct >= 2 ? 'warn' : 'ok');
        return `
          <div style="padding:9px 0;border-bottom:1px solid var(--border);font-size:13px;">
            <div style="display:flex;justify-content:space-between;font-weight:800;">
              <span>${escapeHtml(hiveName(ins.hiveId))} · <span class="mono">${ins.date}</span></span>
              <span class="badge ${cls} mono">Varroa ${ins.varroaPct}%</span>
            </div>
            <div style="font-size:12px;color:var(--ink-muted);margin-top:3px;">Brood ${ins.brood}/5 · Temp ${ins.temp}/5 · ${escapeHtml(ins.treatment)} ${ins.notes ? `— ${escapeHtml(ins.notes)}` : ''}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderHarvest() {
  return `
    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('log_harvest'))}</div>
      <div class="field">
        <label>${escapeHtml(t('select_hive'))}</label>
        <select class="select" id="fh-hive">
          ${state.hives.map((h) => `<option value="${h.id}" ${h.id === state.formHarv.hiveId ? 'selected' : ''}>${escapeHtml(h.code)}</option>`).join('')}
        </select>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('honey_weight'))} (${state.unit})</label>
          <input class="input mono" type="number" step="0.1" id="fh-wt" value="${state.formHarv.weight}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('frames_extracted'))}</label>
          <input class="input mono" type="number" min="1" id="fh-frames" value="${state.formHarv.frames}" />
        </div>
      </div>
      <div class="field">
        <label>${escapeHtml(t('moisture_pct'))} ${(() => {
          try {
            const hm = evaluateHoneyMoisture(state.formHarv.moisture);
            const cls = hm.status === 'SAFE' ? 'ok' : (hm.status === 'BORDERLINE' ? 'warn' : 'bad');
            return `<span class="badge ${cls}" style="margin-left:6px;">${hm.label}</span>`;
          } catch { return ''; }
        })()}</label>
        <input class="input mono" type="number" step="0.1" id="fh-moist" value="${state.formHarv.moisture}" />
      </div>
      <div style="display:grid;gap:8px;">
        <button type="button" class="btn btn-primary" id="save-harv-btn">${escapeHtml(t('save_harvest'))}</button>
        ${state.unlocked.csv
          ? `<div style="display:grid;gap:6px;"><div class="row-2"><button type="button" class="btn btn-secondary" id="export-csv-btn">${escapeHtml(t('export_csv'))}</button><button type="button" class="btn btn-secondary" id="export-json-btn">Backup JSON</button></div><label class="btn btn-secondary" style="margin:0;">Restore JSON <input type="file" id="import-json-inp" accept=".json,application/json" style="display:none;" /></label></div>`
          : `<button type="button" class="btn btn-secondary" id="unlock-csv-btn"><span class="ad-tag">AD</span> ${escapeHtml(t('watch_ad_csv'))}</button>`
        }
      </div>
    </div>

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('nav_harvest'))} (${state.harvests.length})</div>
      ${state.harvests.slice(0, 12).map((hv) => `
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px;">
          <span><strong>${escapeHtml(hiveName(hv.hiveId))}</strong> · <span class="mono">${hv.date}</span></span>
          <span class="mono"><strong>${hv.weight} ${state.unit}</strong> (${hv.frames}F · ${hv.moisture}%)</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderTools() {
  let syr = null;
  try { syr = calculateSyrupBatch({ ratio: state.tools.ratio, totalWeight: Number(state.tools.totalWeight), unit: state.unit }); } catch {}
  let vr = null;
  try { vr = calculateVarroaRate({ mitesCount: Number(state.tools.mitesCount), beeSampleSize: Number(state.tools.beeSampleSize) }); } catch {}
  let qt = null;
  try { qt = calculateQueenTimeline(state.tools.splitDate || new Date().toISOString().slice(0, 10)); } catch {}

  return `
    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('syrup_calc'))}</div>
      <div class="seg">
        <button type="button" class="${state.tools.ratio === '1:1' ? 'active' : ''}" data-sratio="1:1">1:1 Spring</button>
        <button type="button" class="${state.tools.ratio === '2:1' ? 'active' : ''}" data-sratio="2:1">2:1 Autumn</button>
      </div>
      <div class="field">
        <label>${escapeHtml(t('total_syrup_wt'))} (${state.unit})</label>
        <input class="input mono" type="number" step="0.5" id="tl-syrup-wt" value="${state.tools.totalWeight}" />
      </div>
      ${syr ? `
        <div class="row-2">
          <div class="kpi" style="border-radius:10px;"><div class="kpi-lbl">${escapeHtml(t('sugar_needed'))}</div><div class="kpi-val mono">${syr.sugarWeight} ${state.unit}</div></div>
          <div class="kpi" style="border-radius:10px;"><div class="kpi-lbl">${escapeHtml(t('water_needed'))}</div><div class="kpi-val mono">${syr.waterWeight} ${state.unit}</div></div>
        </div>
        <div class="mono" style="font-size:12px;color:var(--ink-muted);margin-top:8px;">Est. final volume: <strong>${syr.estVolume} ${syr.volUnit}</strong></div>
      ` : ''}
    </div>

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('varroa_calc'))}</div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('mites_found'))}</label>
          <input class="input mono" type="number" min="0" id="tl-mites" value="${state.tools.mitesCount}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('bee_sample'))}</label>
          <input class="input mono" type="number" min="50" step="50" id="tl-bees" value="${state.tools.beeSampleSize}" />
        </div>
      </div>
      ${vr ? `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--surface-sub);border-radius:9px;">
          <span class="mono" style="font-size:20px;font-weight:800;">${vr.pct}%</span>
          <span class="badge ${vr.status === 'ACTION' ? 'bad' : (vr.status === 'WATCH' ? 'warn' : 'ok')}">${vr.status}</span>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="sec-lbl">Queen-Rearing & Split Timeline (Apis mellifera)</div>
      <div class="field">
        <label>Day 0 — Egg / Split Date</label>
        <input class="input mono" type="date" id="tl-split-date" value="${escapeHtml(state.tools.splitDate || new Date().toISOString().slice(0, 10))}" />
      </div>
      ${qt ? `
        <div style="font-size:12px;display:grid;gap:6px;">
          <div style="display:flex;justify-content:space-between;"><span>Day 4 · Grafting Window</span><strong class="mono">${qt.day4Graft}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Day 9 · Cell Capped (Do Not Disturb)</span><strong class="mono">${qt.day9Capped}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Day 16 · Virgin Queen Emerges</span><strong class="mono">${qt.day16Emerge}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Day 23 · Mating Flights</span><strong class="mono">${qt.day23Mating}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Day 28 · Check for New Eggs</span><strong class="mono">${qt.day28CheckEggs}</strong></div>
        </div>
      ` : ''}
    </div>
  `;
}

function render() {
  applyTheme();
  const app = document.getElementById('app');
  if (!app) return;
  let body = '';
  if (state.tab === 'hives') body = renderHives();
  else if (state.tab === 'inspect') body = renderInspect();
  else if (state.tab === 'harvest') body = renderHarvest();
  else body = renderTools();

  app.innerHTML = `
    <header class="topbar">
      <div class="brand-row">
        <div class="brand-badge">AL</div>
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
    <main class="main">${body}</main>
    <nav class="bottom-nav">
      <button class="nav-btn ${state.tab === 'hives' ? 'active' : ''}" data-tab="hives" type="button"><span>⬡</span><span>${escapeHtml(t('nav_hives'))}</span></button>
      <button class="nav-btn ${state.tab === 'inspect' ? 'active' : ''}" data-tab="inspect" type="button"><span>✓</span><span>${escapeHtml(t('nav_inspect'))}</span></button>
      <button class="nav-btn ${state.tab === 'harvest' ? 'active' : ''}" data-tab="harvest" type="button"><span>◈</span><span>${escapeHtml(t('nav_harvest'))}</span></button>
      <button class="nav-btn ${state.tab === 'tools' ? 'active' : ''}" data-tab="tools" type="button"><span>⚗</span><span>${escapeHtml(t('nav_tools'))}</span></button>
    </nav>
  `;
  bindEvents();
}

function bindEvents() {
  document.getElementById('unit-toggle')?.addEventListener('click', () => {
    state.unit = state.unit === 'kg' ? 'lb' : 'kg';
    saveState();
    render();
  });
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
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.addEventListener('click', () => { state.tab = b.dataset.tab; saveState(); render(); });
  });

  document.querySelectorAll('[data-apfilter]').forEach((b) => {
    b.addEventListener('click', () => { state.apiaryFilter = b.dataset.apfilter; saveState(); render(); });
  });
  document.querySelectorAll('[data-cyclestatus]').forEach((b) => {
    b.addEventListener('click', () => {
      const h = state.hives[Number(b.dataset.cyclestatus)];
      if (!h) return;
      const order = ['queenright', 'virgin', 'queenless'];
      h.queenStatus = order[(order.indexOf(h.queenStatus) + 1) % order.length];
      saveState();
      render();
    });
  });
  document.querySelectorAll('[data-openhive]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-cyclestatus]')) return;
      const hid = el.dataset.openhive;
      const hive = state.hives.find((x) => x.id === hid);
      if (!hive) return;
      const insList = state.inspections.filter((i) => i.hiveId === hid).slice(0, 6);
      const hvList = state.harvests.filter((hv) => hv.hiveId === hid).slice(0, 6);
      const root = document.getElementById('modal-root');
      root.innerHTML = `
        <div class="modal-bg" id="hive-modal-bg">
          <div class="modal-box">
            <div class="sec-lbl">${escapeHtml(hive.code)} · ${escapeHtml(hive.apiary)}</div>
            <div style="font-size:12px;color:var(--ink-muted);margin-bottom:10px;">Inspections (${insList.length}) · Harvests (${hvList.length})</div>
            ${insList.length ? insList.map((i) => `<div style="font-size:12px;padding:6px 0;border-bottom:1px solid var(--border);"><strong class="mono">${i.date}</strong> · Varroa ${i.varroaPct}% · Brood ${i.brood}/5 · ${escapeHtml(i.treatment)}</div>`).join('') : '<div style="font-size:12px;color:var(--ink-muted);margin-bottom:10px;">No inspections logged yet.</div>'}
            <div class="row-2" style="margin-top:14px;">
              <button class="btn btn-secondary" id="hm-close" type="button">Close</button>
              <button class="btn btn-primary" id="hm-inspect" type="button">Inspect Now</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('hm-close').onclick = () => { root.innerHTML = ''; };
      document.getElementById('hm-inspect').onclick = () => {
        root.innerHTML = '';
        state.formInsp.hiveId = hid;
        state.tab = 'inspect';
        saveState();
        render();
      };
    });
  });
  document.getElementById('import-json-inp')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if (Array.isArray(data.hives) && data.hives.length) state.hives = data.hives;
        if (Array.isArray(data.inspections)) state.inspections = data.inspections;
        if (Array.isArray(data.harvests)) state.harvests = data.harvests;
        saveState();
        render();
        showToast('Backup restored');
      } catch {
        showToast('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('export-json-btn')?.addEventListener('click', async () => {
    await copyText(JSON.stringify({ exportedAt: new Date().toISOString(), hives: state.hives, inspections: state.inspections, harvests: state.harvests }, null, 2));
    showToast('JSON backup copied');
  });
  document.getElementById('tl-split-date')?.addEventListener('change', (e) => {
    state.tools.splitDate = e.target.value;
    saveState();
    render();
  });
  document.querySelectorAll('[data-delhive]').forEach((b) => {
    b.addEventListener('click', () => {
      if (state.hives.length <= 1) return;
      state.hives.splice(Number(b.dataset.delhive), 1);
      saveState();
      render();
    });
  });

  document.getElementById('add-hive-btn')?.addEventListener('click', () => {
    const code = (document.getElementById('nh-code')?.value || '').trim() || `Hive #0${state.hives.length + 1}`;
    const apiary = (document.getElementById('nh-apiary')?.value || '').trim() || 'Main Yard';
    const queenYear = Number(document.getElementById('nh-year')?.value) || 2026;
    const queenStatus = document.getElementById('nh-status')?.value || 'queenright';
    state.hives.push({ id: `h_${Date.now()}`, code, apiary, queenYear, queenStatus, breed: 'Local' });
    state.newHive.code = '';
    saveState();
    render();
    showToast(`${code} added`);
  });

  document.getElementById('unlock-hives-btn')?.addEventListener('click', async () => {
    const ok = await showRewardedAd('unlock_unlimited_hives', openRewardedModal);
    if (ok) { state.unlocked.hives = true; saveState(); render(); }
  });

  document.getElementById('fi-hive')?.addEventListener('change', (e) => { state.formInsp.hiveId = e.target.value; saveState(); });
  document.getElementById('fi-brood')?.addEventListener('change', (e) => { state.formInsp.brood = Number(e.target.value); saveState(); });
  document.getElementById('fi-temp')?.addEventListener('change', (e) => { state.formInsp.temp = Number(e.target.value); saveState(); });
  document.getElementById('fi-mites')?.addEventListener('change', (e) => { state.formInsp.mites = Number(e.target.value); saveState(); render(); });
  document.getElementById('fi-treat')?.addEventListener('change', (e) => { state.formInsp.treatment = e.target.value; saveState(); });
  document.getElementById('fi-notes')?.addEventListener('change', (e) => { state.formInsp.notes = e.target.value; saveState(); });

  document.getElementById('save-insp-btn')?.addEventListener('click', () => {
    const vr = calculateVarroaRate({ mitesCount: Number(state.formInsp.mites), beeSampleSize: 300 });
    state.inspections.unshift({
      id: `i_${Date.now()}`,
      hiveId: state.formInsp.hiveId,
      date: new Date().toISOString().slice(0, 10),
      brood: Number(state.formInsp.brood),
      temp: Number(state.formInsp.temp),
      mites: Number(state.formInsp.mites),
      varroaPct: vr.pct,
      treatment: state.formInsp.treatment,
      notes: state.formInsp.notes,
    });
    state.formInsp.notes = '';
    state.milestones.inspections += 1;
    saveState();
    showToast('Inspection logged');
    checkReviewMilestone();
    render();
  });

  document.getElementById('fh-hive')?.addEventListener('change', (e) => { state.formHarv.hiveId = e.target.value; saveState(); });
  document.getElementById('fh-wt')?.addEventListener('change', (e) => { state.formHarv.weight = Number(e.target.value); saveState(); });
  document.getElementById('fh-frames')?.addEventListener('change', (e) => { state.formHarv.frames = Number(e.target.value); saveState(); });
  document.getElementById('fh-moist')?.addEventListener('change', (e) => { state.formHarv.moisture = Number(e.target.value); saveState(); render(); });

  document.getElementById('save-harv-btn')?.addEventListener('click', () => {
    state.harvests.unshift({
      id: `hv_${Date.now()}`,
      hiveId: state.formHarv.hiveId,
      date: new Date().toISOString().slice(0, 10),
      weight: Number(state.formHarv.weight),
      frames: Number(state.formHarv.frames),
      moisture: Number(state.formHarv.moisture),
    });
    state.milestones.harvests += 1;
    saveState();
    showToast('Harvest logged');
    checkReviewMilestone();
    render();
  });

  document.getElementById('unlock-csv-btn')?.addEventListener('click', async () => {
    const ok = await showRewardedAd('unlock_csv_export', openRewardedModal);
    if (ok) { state.unlocked.csv = true; saveState(); render(); }
  });

  document.getElementById('export-csv-btn')?.addEventListener('click', async () => {
    const rows = [
      'Type,Date,Hive,Value,Details',
      ...state.inspections.map((i) => `Inspection,${i.date},"${hiveName(i.hiveId)}",Varroa ${i.varroaPct}%,"Brood ${i.brood}/5 ${i.treatment}"`),
      ...state.harvests.map((h) => `Harvest,${h.date},"${hiveName(h.hiveId)}",${h.weight}${state.unit},"${h.frames} frames ${h.moisture}% moisture"`),
    ];
    await copyText(rows.join('\n'));
    showToast(t('copied_toast'));
    showSoftInterstitial('harvest_report_interstitial');
  });

  document.querySelectorAll('[data-sratio]').forEach((b) => {
    b.addEventListener('click', () => { state.tools.ratio = b.dataset.sratio; saveState(); render(); });
  });
  document.getElementById('tl-syrup-wt')?.addEventListener('change', (e) => { state.tools.totalWeight = Number(e.target.value); saveState(); render(); });
  document.getElementById('tl-mites')?.addEventListener('change', (e) => { state.tools.mitesCount = Number(e.target.value); saveState(); render(); });
  document.getElementById('tl-bees')?.addEventListener('change', (e) => { state.tools.beeSampleSize = Number(e.target.value); saveState(); render(); });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

render();
