/**
 * MachinistCalc Pro v1.1 — Main UI Controller
 * 5 Offline CNC Calculators: Milling (+RCT), Turning Ra, Tap Drill, Bolt Circle (G81/G83), Drill/Chamfer
 * Author: Santiago Zazo (Eelprofesor14)
 */

import {
  MATERIALS,
  TOOL_TYPES,
  THREAD_CHART,
  calculateMilling,
  calculateTurning,
  calculateTapDrill,
  calculateBoltCircle,
  calculateDrillPoint,
  calculateCountersink,
  calculateDeflection,
  mmToIn,
  inToMm,
  sfmToMmin,
  mminToSfm,
} from './cnc_engine.js';
import { createTranslator, detectLocale } from './i18n.js';
import { showRewardedAd, showSoftInterstitial, triggerInAppReview, copyText } from './ads.js';

const STORAGE_KEY = 'machinistcalc_pro_state_v1_1';

const DEFAULT_STATE = {
  locale: detectLocale(),
  theme: 'light',
  unitSystem: 'metric',
  tab: 'mill',
  unlocked: { gcode: false, presets: false },
  milestones: { presetsSaved: 0, gcodeCopies: 0, reviewRequested: false },
  mill: {
    materialId: 'al_6061',
    toolId: 'carbide',
    diameter: 10,
    flutes: 3,
    surfaceSpeed: 259,
    chipLoad: 0.10,
    doc: 5,
    woc: 2.5,
    maxRpm: 12000,
    stickout: 30,
    useRct: true,
  },
  turn: {
    materialId: 'steel_1018',
    partDiameter: 40,
    surfaceSpeed: 120,
    feedPerRev: 0.15,
    noseRadius: 0.4,
    maxRpm: 3500,
  },
  tap: {
    std: 'metric',
    major: 8,
    pitchOrTpi: 1.25,
    engagementPct: 75,
    filter: 'all',
    search: '',
  },
  pcd: {
    bcd: 100,
    holes: 6,
    startAngleDeg: 0,
    centerX: 0,
    centerY: 0,
    retractZ: 5,
    depthZ: -12,
    feed: 120,
    cycle: 'G81',
    peckQ: 3,
    spindleRpm: 1800,
  },
  geom: {
    drillDiameter: 10,
    pointAngleDeg: 118,
    fullDepth: 20,
    chamferDiameter: 16,
    pilotDiameter: 10,
    includedAngleDeg: 90,
  },
  presets: [],
};

let state = loadState();
let t = createTranslator(state.locale);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('machinistcalc_pro_state_v1');
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      unlocked: { ...DEFAULT_STATE.unlocked, ...(parsed.unlocked || {}) },
      milestones: { ...DEFAULT_STATE.milestones, ...(parsed.milestones || {}) },
      mill: { ...DEFAULT_STATE.mill, ...(parsed.mill || {}) },
      turn: { ...DEFAULT_STATE.turn, ...(parsed.turn || {}) },
      tap: { ...DEFAULT_STATE.tap, ...(parsed.tap || {}) },
      pcd: { ...DEFAULT_STATE.pcd, ...(parsed.pcd || {}) },
      geom: { ...DEFAULT_STATE.geom, ...(parsed.geom || {}) },
      presets: Array.isArray(parsed.presets) ? parsed.presets : [],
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
  if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#141517' : '#F4F4F2');
}

function showToast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast">${escapeHtml(msg)}</div>`;
  clearTimeout(window.__mcToastTimer);
  window.__mcToastTimer = setTimeout(() => { root.innerHTML = ''; }, 2400);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function downloadTextFile(filename, content) {
  try {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {}
}

function checkReviewMilestone() {
  if (state.milestones.reviewRequested) return;
  if (state.milestones.presetsSaved >= 3 || state.milestones.gcodeCopies >= 3) {
    state.milestones.reviewRequested = true;
    saveState();
    triggerInAppReview();
  }
}

function openRewardedModal(placementId, onComplete) {
  const root = document.getElementById('modal-root');
  let secs = 4;
  root.innerHTML = `
    <div class="modal-bg" id="ad-modal-bg">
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

function applyMaterialPreset(matId, toolId) {
  const mat = MATERIALS.find((m) => m.id === matId) || MATERIALS[0];
  const tool = TOOL_TYPES.find((tt) => tt.id === toolId) || TOOL_TYPES[1];
  const sfm = mat[tool.sfmKey];
  const ipt = mat.chipLoadIn * tool.chipMult;
  if (state.unitSystem === 'metric') {
    state.mill.surfaceSpeed = Number(sfmToMmin(sfm).toFixed(1));
    state.mill.chipLoad = Number(inToMm(ipt).toFixed(3));
  } else {
    state.mill.surfaceSpeed = Number(sfm.toFixed(0));
    state.mill.chipLoad = Number(ipt.toFixed(4));
  }
}

function switchUnitSystem() {
  const toImp = state.unitSystem === 'metric';
  state.unitSystem = toImp ? 'imperial' : 'metric';
  const conv = (v, dec) => Number((toImp ? mmToIn(v) : inToMm(v)).toFixed(dec));
  const convSpd = (v, dec) => Number((toImp ? mminToSfm(v) : sfmToMmin(v)).toFixed(dec));

  state.mill.diameter = conv(state.mill.diameter, toImp ? 4 : 2);
  state.mill.surfaceSpeed = convSpd(state.mill.surfaceSpeed, toImp ? 0 : 1);
  state.mill.chipLoad = conv(state.mill.chipLoad, toImp ? 4 : 3);
  state.mill.doc = conv(state.mill.doc, toImp ? 3 : 2);
  state.mill.woc = conv(state.mill.woc, toImp ? 3 : 2);
  state.mill.stickout = conv(state.mill.stickout || 30, toImp ? 3 : 2);

  state.turn.partDiameter = conv(state.turn.partDiameter, toImp ? 3 : 2);
  state.turn.surfaceSpeed = convSpd(state.turn.surfaceSpeed, toImp ? 0 : 1);
  state.turn.feedPerRev = conv(state.turn.feedPerRev, toImp ? 4 : 3);
  state.turn.noseRadius = conv(state.turn.noseRadius, toImp ? 4 : 2);

  state.pcd.bcd = conv(state.pcd.bcd, toImp ? 3 : 2);
  state.pcd.centerX = conv(state.pcd.centerX, toImp ? 3 : 2);
  state.pcd.centerY = conv(state.pcd.centerY, toImp ? 3 : 2);
  state.pcd.retractZ = conv(state.pcd.retractZ, toImp ? 3 : 2);
  state.pcd.depthZ = conv(state.pcd.depthZ, toImp ? 3 : 2);
  state.pcd.peckQ = conv(state.pcd.peckQ, toImp ? 3 : 2);
  state.pcd.feed = conv(state.pcd.feed, toImp ? 2 : 1);

  state.geom.drillDiameter = conv(state.geom.drillDiameter, toImp ? 4 : 2);
  state.geom.fullDepth = conv(state.geom.fullDepth, toImp ? 3 : 2);
  state.geom.chamferDiameter = conv(state.geom.chamferDiameter, toImp ? 3 : 2);
  state.geom.pilotDiameter = conv(state.geom.pilotDiameter, toImp ? 3 : 2);

  saveState();
  render();
}

function renderMilling() {
  const isM = state.unitSystem === 'metric';
  const mat = MATERIALS.find((m) => m.id === state.mill.materialId) || MATERIALS[0];
  let res = null;
  let err = '';
  try {
    res = calculateMilling({
      unitSystem: state.unitSystem,
      diameter: Number(state.mill.diameter),
      flutes: Number(state.mill.flutes),
      surfaceSpeed: Number(state.mill.surfaceSpeed),
      chipLoad: Number(state.mill.chipLoad),
      doc: Number(state.mill.doc),
      woc: Number(state.mill.woc),
      maxRpm: Number(state.mill.maxRpm),
      hpFactor: mat.hpFactor,
      useRct: Boolean(state.mill.useRct),
    });
  } catch (e) {
    err = e.message;
  }

  const lenU = isM ? 'mm' : 'in';
  const spdU = isM ? 'm/min' : 'SFM';
  const chipU = isM ? 'mm/z' : 'IPT';

  return `
    ${res ? `
      <div class="readout-grid">
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('spindle_rpm'))}</div>
          <div class="readout-val mono">${res.rpm.toLocaleString()}</div>
          <div class="readout-sub mono">${isM ? `${res.actualMmin} m/min` : `${res.actualSfm} SFM`}</div>
        </div>
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('feed_rate'))}</div>
          <div class="readout-val mono">${isM ? res.mmPerMin : res.ipm}</div>
          <div class="readout-sub mono">${isM ? 'mm/min' : 'IPM'} · ${isM ? `${res.mrrCm3} cm³/m` : `${res.mrrIn3} in³/m`}</div>
        </div>
      </div>
      ${res.clamped ? `<div class="warn-banner">${escapeHtml(t('clamped_warn'))} (${res.rawRpm.toLocaleString()} → ${res.rpm.toLocaleString()} RPM)</div>` : ''}
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;gap:8px;flex-wrap:wrap;">
        <div>
          <span style="font-size:12px;font-weight:700;color:var(--ink-muted);">${escapeHtml(t('spindle_power'))}:</span>
          <span class="mono" style="font-weight:800;font-size:13px;margin-left:4px;">${res.spindleKw} kW / ${res.spindleHp} HP</span>
          ${res.rctActive ? `<span class="pill-badge mono" style="margin-left:6px;">${escapeHtml(t('rct_active'))} ×${res.rctFactor}</span>` : ''}
          ${(() => {
            try {
              const df = calculateDeflection({ unitSystem: state.unitSystem, diameter: Number(state.mill.diameter), stickout: Number(state.mill.stickout || 30), spindleKw: res.spindleKw, rpm: res.rpm, toolId: state.mill.toolId });
              const dVal = isM ? `${df.deflMm} mm` : `${df.deflIn}"`;
              return `<div class="mono" style="font-size:11px;color:var(--ink-muted);margin-top:4px;">Deflection: ${dVal} · <strong>${df.status}</strong></div>`;
            } catch { return ''; }
          })()}
        </div>
        <button class="btn btn-secondary btn-sm" id="copy-sheet-btn" type="button">${escapeHtml(t('copy_sheet'))}</button>
      </div>
    ` : `<div class="warn-banner">${escapeHtml(err)}</div>`}

    <div class="card">
      <div class="field">
        <label>${escapeHtml(t('material'))}</label>
        <select class="select" id="mill-mat">
          ${MATERIALS.map((m) => `<option value="${m.id}" ${m.id === state.mill.materialId ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
        </select>
      </div>
      <div class="sec-lbl">${escapeHtml(t('tool_type'))}</div>
      <div class="seg">
        ${TOOL_TYPES.map((tt) => `<button type="button" class="${tt.id === state.mill.toolId ? 'active' : ''}" data-tool="${tt.id}">${escapeHtml(tt.label)}</button>`).join('')}
      </div>
      <div class="toggle-row">
        <span>${escapeHtml(t('rct_toggle'))}</span>
        <input type="checkbox" id="mill-rct" ${state.mill.useRct ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--cobalt);" />
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('cutter_dia'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-mill="diameter" value="${state.mill.diameter}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('flutes'))}</label>
          <input class="input mono" type="number" step="1" min="1" max="12" data-mill="flutes" value="${state.mill.flutes}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('surface_speed'))} (${spdU})</label>
          <input class="input mono" type="number" step="any" data-mill="surfaceSpeed" value="${state.mill.surfaceSpeed}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('chip_load'))} (${chipU})</label>
          <input class="input mono" type="number" step="any" data-mill="chipLoad" value="${state.mill.chipLoad}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('doc'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-mill="doc" value="${state.mill.doc}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('woc'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-mill="woc" value="${state.mill.woc}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field" style="margin-bottom:0;">
          <label>${escapeHtml(t('max_rpm'))}</label>
          <input class="input mono" type="number" step="500" data-mill="maxRpm" value="${state.mill.maxRpm}" />
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>Stickout (${lenU})</label>
          <input class="input mono" type="number" step="any" data-mill="stickout" value="${state.mill.stickout ?? (isM ? 30 : 1.2)}" />
        </div>
      </div>
    </div>

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('saved_presets'))} (${state.presets.length})</div>
      <div style="display:grid;gap:8px;margin-bottom:10px;">
        <button class="btn btn-primary" id="save-preset-btn" type="button">${escapeHtml(t('save_preset'))}</button>
        ${state.unlocked.presets
          ? `<button class="btn btn-secondary" id="export-csv-btn" type="button">${escapeHtml(t('export_csv'))}</button>`
          : `<button class="btn btn-secondary" id="unlock-presets-btn" type="button"><span class="ad-tag">AD</span> ${escapeHtml(t('watch_ad_presets'))}</button>`
        }
      </div>
      ${state.presets.length ? `
        <table class="table">
          <thead><tr><th>Material</th><th>Ø</th><th>RPM</th><th>Feed</th><th></th></tr></thead>
          <tbody>
            ${state.presets.slice(0, 10).map((p, idx) => `
              <tr class="clickable" data-loadpreset="${idx}">
                <td>${escapeHtml(p.material)}</td>
                <td class="mono">${escapeHtml(p.dia)}</td>
                <td class="mono">${p.rpm}</td>
                <td class="mono">${escapeHtml(p.feed)}</td>
                <td style="text-align:right;"><button class="btn btn-secondary btn-sm" data-delpreset="${idx}" type="button">×</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
    </div>
  `;
}

function renderTurning() {
  const isM = state.unitSystem === 'metric';
  let res = null;
  let err = '';
  try {
    res = calculateTurning({
      unitSystem: state.unitSystem,
      partDiameter: Number(state.turn.partDiameter),
      surfaceSpeed: Number(state.turn.surfaceSpeed),
      feedPerRev: Number(state.turn.feedPerRev),
      noseRadius: Number(state.turn.noseRadius),
      maxRpm: Number(state.turn.maxRpm),
    });
  } catch (e) { err = e.message; }

  const lenU = isM ? 'mm' : 'in';
  const spdU = isM ? 'm/min' : 'SFM';
  const fprU = isM ? 'mm/rev' : 'IPR';

  return `
    ${res ? `
      <div class="readout-grid">
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('spindle_rpm'))}</div>
          <div class="readout-val mono">${res.rpm.toLocaleString()}</div>
          <div class="readout-sub mono">${isM ? `${res.mmPerMin} mm/min` : `${res.ipm} IPM`}</div>
        </div>
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('surface_finish'))}</div>
          <div class="readout-val mono">${isM ? `${res.raMicroM} µm` : `${res.raMicroIn} µin`}</div>
          <div class="readout-sub mono">${isM ? `${res.raMicroIn} µin` : `${res.raMicroM} µm`}</div>
        </div>
      </div>
    ` : `<div class="warn-banner">${escapeHtml(err)}</div>`}

    <div class="card">
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('part_dia'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-turn="partDiameter" value="${state.turn.partDiameter}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('surface_speed'))} (${spdU})</label>
          <input class="input mono" type="number" step="any" data-turn="surfaceSpeed" value="${state.turn.surfaceSpeed}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('feed_rev'))} (${fprU})</label>
          <input class="input mono" type="number" step="any" data-turn="feedPerRev" value="${state.turn.feedPerRev}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('nose_rad'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-turn="noseRadius" value="${state.turn.noseRadius}" />
        </div>
      </div>
      <div class="field" style="margin-bottom:0;">
        <label>${escapeHtml(t('max_rpm'))}</label>
        <input class="input mono" type="number" step="250" data-turn="maxRpm" value="${state.turn.maxRpm}" />
      </div>
    </div>
  `;
}

function renderTapDrill() {
  let res = null;
  let err = '';
  try {
    res = calculateTapDrill({
      std: state.tap.std,
      major: Number(state.tap.major),
      pitchOrTpi: Number(state.tap.pitchOrTpi),
      engagementPct: Number(state.tap.engagementPct),
    });
  } catch (e) { err = e.message; }

  const q = (state.tap.search || '').trim().toLowerCase();
  const filtered = THREAD_CHART.filter((row) => {
    if (state.tap.filter !== 'all' && row.std !== state.tap.filter) return false;
    if (q && !row.id.toLowerCase().includes(q)) return false;
    return true;
  });

  return `
    ${res ? `
      <div class="readout-grid">
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('rec_drill'))} (mm)</div>
          <div class="readout-val mono">${res.drillMm} mm</div>
          <div class="readout-sub mono">${state.tap.engagementPct}% thread</div>
        </div>
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('rec_drill'))} (in)</div>
          <div class="readout-val mono">${res.drillIn}"</div>
          <div class="readout-sub mono">60° ISO / Unified</div>
        </div>
      </div>
    ` : `<div class="warn-banner">${escapeHtml(err)}</div>`}

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('custom_tap'))}</div>
      <div class="seg" style="grid-template-columns:1fr 1fr;">
        <button type="button" class="${state.tap.std === 'metric' ? 'active' : ''}" data-tapstd="metric">ISO Metric (mm)</button>
        <button type="button" class="${state.tap.std === 'imperial' ? 'active' : ''}" data-tapstd="imperial">UNC / UNF (in)</button>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('major_dia'))} (${state.tap.std === 'metric' ? 'mm' : 'in'})</label>
          <input class="input mono" type="number" step="any" data-tap="major" value="${state.tap.major}" />
        </div>
        <div class="field">
          <label>${state.tap.std === 'metric' ? 'Pitch (mm)' : 'TPI'}</label>
          <input class="input mono" type="number" step="any" data-tap="pitchOrTpi" value="${state.tap.pitchOrTpi}" />
        </div>
      </div>
      <div class="field" style="margin-bottom:0;">
        <label>${escapeHtml(t('engagement'))}</label>
        <input class="input mono" type="number" min="50" max="90" step="1" data-tap="engagementPct" value="${state.tap.engagementPct}" />
      </div>
    </div>

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('thread_std'))}</div>
      <div class="seg">
        <button type="button" class="${state.tap.filter === 'all' ? 'active' : ''}" data-tapfilter="all">All (24)</button>
        <button type="button" class="${state.tap.filter === 'metric' ? 'active' : ''}" data-tapfilter="metric">ISO Metric</button>
        <button type="button" class="${state.tap.filter === 'imperial' ? 'active' : ''}" data-tapfilter="imperial">UNC / UNF</button>
      </div>
      <div class="field">
        <input class="input" type="search" id="tap-search" placeholder="${escapeHtml(t('search_thread'))}" value="${escapeHtml(state.tap.search)}" />
      </div>
      <table class="table">
        <thead><tr><th>Thread</th><th>Drill (75%)</th></tr></thead>
        <tbody>
          ${filtered.map((row) => `
            <tr class="clickable" data-loadthread="${escapeHtml(row.id)}">
              <td class="mono">${escapeHtml(row.id)}</td>
              <td class="mono">${row.std === 'metric' ? `${row.drill75Mm} mm` : escapeHtml(row.drillName)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderBoltCircle() {
  const isM = state.unitSystem === 'metric';
  let res = null;
  let err = '';
  try {
    res = calculateBoltCircle({
      bcd: Number(state.pcd.bcd),
      holes: Number(state.pcd.holes),
      startAngleDeg: Number(state.pcd.startAngleDeg),
      centerX: Number(state.pcd.centerX),
      centerY: Number(state.pcd.centerY),
      unitSystem: state.unitSystem,
      retractZ: Number(state.pcd.retractZ),
      depthZ: Number(state.pcd.depthZ),
      feed: Number(state.pcd.feed),
      cycle: state.pcd.cycle,
      peckQ: Number(state.pcd.peckQ),
      spindleRpm: Number(state.pcd.spindleRpm),
    });
  } catch (e) { err = e.message; }

  const lenU = isM ? 'mm' : 'in';

  let svgDiagram = '';
  if (res) {
    const cx = 110, cy = 110, r = 74;
    const pts = res.coords.map((c) => {
      const rad = (c.angleDeg * Math.PI) / 180;
      const px = cx + r * Math.cos(rad);
      const py = cy - r * Math.sin(rad);
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="var(--amber)" stroke="var(--ink)" stroke-width="1.5"/>` +
             `<text x="${(cx + (r + 16) * Math.cos(rad)).toFixed(1)}" y="${(cy - (r + 16) * Math.sin(rad) + 4).toFixed(1)}" text-anchor="middle" font-size="10" font-family="monospace" fill="var(--ink-muted)">#${c.index}</text>`;
    }).join('');
    svgDiagram = `
      <div class="card" style="display:flex;align-items:center;justify-content:center;padding:10px;">
        <svg viewBox="0 0 220 220" width="205" height="205" aria-label="Bolt circle pattern">
          <line x1="16" y1="110" x2="204" y2="110" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
          <line x1="110" y1="16" x2="110" y2="204" stroke="var(--border-strong)" stroke-dasharray="4 3"/>
          <circle cx="110" cy="110" r="74" fill="none" stroke="var(--cobalt)" stroke-width="1.5" stroke-dasharray="6 4"/>
          <circle cx="110" cy="110" r="3" fill="var(--cobalt)"/>
          ${pts}
        </svg>
      </div>
    `;
  }

  return `
    ${err ? `<div class="warn-banner">${escapeHtml(err)}</div>` : ''}
    ${svgDiagram}

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('cycle_type'))}</div>
      <div class="seg" style="grid-template-columns:1fr 1fr;">
        <button type="button" class="${state.pcd.cycle === 'G81' ? 'active' : ''}" data-cycle="G81">G81 Standard</button>
        <button type="button" class="${state.pcd.cycle === 'G83' ? 'active' : ''}" data-cycle="G83">G83 Peck Drill</button>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('bcd_dia'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-pcd="bcd" value="${state.pcd.bcd}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('hole_count'))}</label>
          <input class="input mono" type="number" min="2" max="120" step="1" data-pcd="holes" value="${state.pcd.holes}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('start_angle'))}</label>
          <input class="input mono" type="number" step="any" data-pcd="startAngleDeg" value="${state.pcd.startAngleDeg}" />
        </div>
        <div class="field">
          <label>Z Depth (${lenU})</label>
          <input class="input mono" type="number" step="any" data-pcd="depthZ" value="${state.pcd.depthZ}" />
        </div>
      </div>
      <div class="row-2">
        <div class="field">
          <label>${escapeHtml(t('center_x'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-pcd="centerX" value="${state.pcd.centerX}" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('center_y'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-pcd="centerY" value="${state.pcd.centerY}" />
        </div>
      </div>
      ${state.pcd.cycle === 'G83' ? `
        <div class="row-2">
          <div class="field" style="margin-bottom:0;">
            <label>${escapeHtml(t('peck_q'))} (${lenU})</label>
            <input class="input mono" type="number" step="any" data-pcd="peckQ" value="${state.pcd.peckQ}" />
          </div>
          <div class="field" style="margin-bottom:0;">
            <label>Spindle RPM</label>
            <input class="input mono" type="number" step="100" data-pcd="spindleRpm" value="${state.pcd.spindleRpm}" />
          </div>
        </div>
      ` : ''}
    </div>

    ${res ? `
      <div class="card">
        <div class="sec-lbl">${escapeHtml(t('coords_table'))} · Δ${res.stepDeg}°</div>
        <table class="table">
          <thead><tr><th>#</th><th>Angle</th><th>X (${lenU})</th><th>Y (${lenU})</th></tr></thead>
          <tbody>
            ${res.coords.slice(0, 24).map((c) => `
              <tr>
                <td class="mono">${c.index}</td>
                <td class="mono">${c.angleDeg}°</td>
                <td class="mono">${c.x}</td>
                <td class="mono">${c.y}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="sec-lbl">${escapeHtml(t('gcode_block'))} (${state.pcd.cycle})</div>
        <pre class="gcode-pre mono">${escapeHtml(res.gcode)}</pre>
        ${state.unlocked.gcode
          ? `<div class="row-2">
               <button class="btn btn-primary" id="copy-gcode-btn" type="button">${escapeHtml(t('copy_gcode'))}</button>
               <button class="btn btn-secondary" id="download-nc-btn" type="button">${escapeHtml(t('download_nc'))}</button>
             </div>`
          : `<button class="btn btn-primary" id="unlock-gcode-btn" type="button"><span class="ad-tag">AD</span> ${escapeHtml(t('watch_ad_gcode'))}</button>`
        }
      </div>
    ` : ''}
  `;
}

function renderDrillCsk() {
  const lenU = state.unitSystem === 'metric' ? 'mm' : 'in';
  let drillRes = null, drillErr = '';
  try {
    drillRes = calculateDrillPoint({
      drillDiameter: Number(state.geom.drillDiameter),
      pointAngleDeg: Number(state.geom.pointAngleDeg),
      fullDepth: Number(state.geom.fullDepth),
    });
  } catch (e) { drillErr = e.message; }

  let cskRes = null, cskErr = '';
  try {
    cskRes = calculateCountersink({
      chamferDiameter: Number(state.geom.chamferDiameter),
      pilotDiameter: Number(state.geom.pilotDiameter),
      includedAngleDeg: Number(state.geom.includedAngleDeg),
    });
  } catch (e) { cskErr = e.message; }

  return `
    ${drillRes ? `
      <div class="readout-grid">
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('tip_length'))}</div>
          <div class="readout-val mono">${drillRes.tipLength} ${lenU}</div>
          <div class="readout-sub mono">${state.geom.pointAngleDeg}° point</div>
        </div>
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('total_z'))}</div>
          <div class="readout-val mono">${drillRes.totalDepth} ${lenU}</div>
          <div class="readout-sub mono">Full + Tip</div>
        </div>
      </div>
    ` : `<div class="warn-banner">${escapeHtml(drillErr)}</div>`}

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('drill_point_sec'))}</div>
      <div class="seg">
        ${[118, 135, 140].map((ang) => `<button type="button" class="${Number(state.geom.pointAngleDeg) === ang ? 'active' : ''}" data-ptang="${ang}">${ang}°</button>`).join('')}
      </div>
      <div class="row-2">
        <div class="field" style="margin-bottom:0;">
          <label>${escapeHtml(t('drill_dia'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-geom="drillDiameter" value="${state.geom.drillDiameter}" />
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>${escapeHtml(t('full_depth'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-geom="fullDepth" value="${state.geom.fullDepth}" />
        </div>
      </div>
    </div>

    ${cskRes ? `
      <div class="readout-grid">
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('csk_plunge'))}</div>
          <div class="readout-val mono">${cskRes.plungeFromTop} ${lenU}</div>
          <div class="readout-sub mono">${state.geom.includedAngleDeg}° tool</div>
        </div>
        <div class="readout">
          <div class="readout-lbl">${escapeHtml(t('csk_radial'))}</div>
          <div class="readout-val mono">${cskRes.radialDepth} ${lenU}</div>
          <div class="readout-sub mono">Pilot → Chamfer</div>
        </div>
      </div>
    ` : `<div class="warn-banner">${escapeHtml(cskErr)}</div>`}

    <div class="card">
      <div class="sec-lbl">${escapeHtml(t('csk_sec'))}</div>
      <div class="seg" style="grid-template-columns:repeat(4,1fr);">
        ${[82, 90, 100, 120].map((ang) => `<button type="button" class="${Number(state.geom.includedAngleDeg) === ang ? 'active' : ''}" data-cskang="${ang}">${ang}°</button>`).join('')}
      </div>
      <div class="row-2">
        <div class="field" style="margin-bottom:0;">
          <label>${escapeHtml(t('csk_dia'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-geom="chamferDiameter" value="${state.geom.chamferDiameter}" />
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>${escapeHtml(t('pilot_dia'))} (${lenU})</label>
          <input class="input mono" type="number" step="any" data-geom="pilotDiameter" value="${state.geom.pilotDiameter}" />
        </div>
      </div>
    </div>
  `;
}

function render() {
  applyTheme();
  const app = document.getElementById('app');
  if (!app) return;

  let bodyHtml = '';
  if (state.tab === 'mill') bodyHtml = renderMilling();
  else if (state.tab === 'turn') bodyHtml = renderTurning();
  else if (state.tab === 'tap') bodyHtml = renderTapDrill();
  else if (state.tab === 'pcd') bodyHtml = renderBoltCircle();
  else bodyHtml = renderDrillCsk();

  app.innerHTML = `
    <header class="topbar">
      <div class="brand-row">
        <div class="brand-badge mono">MC</div>
        <div>
          <h1 class="title">${escapeHtml(t('app_name'))}</h1>
          <div class="sub">${escapeHtml(t('tagline'))} · ${escapeHtml(t('offline_badge'))}</div>
        </div>
      </div>
      <div class="controls">
        <button class="unit-pill ${state.unitSystem}" id="unit-toggle" type="button">
          ${state.unitSystem === 'metric' ? 'MM' : 'IN'}
        </button>
        <button class="unit-pill" id="theme-toggle" type="button" aria-label="Theme">
          ${state.theme === 'dark' ? '☀' : '☾'}
        </button>
        <select class="ctrl-sel" id="lang-sel" aria-label="Language">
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
      <button class="nav-btn ${state.tab === 'mill' ? 'active' : ''}" data-tab="mill" type="button"><span>⚙</span><span>${escapeHtml(t('nav_mill'))}</span></button>
      <button class="nav-btn ${state.tab === 'turn' ? 'active' : ''}" data-tab="turn" type="button"><span>◎</span><span>${escapeHtml(t('nav_turn'))}</span></button>
      <button class="nav-btn ${state.tab === 'tap' ? 'active' : ''}" data-tab="tap" type="button"><span>⟐</span><span>${escapeHtml(t('nav_tap'))}</span></button>
      <button class="nav-btn ${state.tab === 'pcd' ? 'active' : ''}" data-tab="pcd" type="button"><span>⌖</span><span>${escapeHtml(t('nav_pcd'))}</span></button>
      <button class="nav-btn ${state.tab === 'geom' ? 'active' : ''}" data-tab="geom" type="button"><span>▽</span><span>${escapeHtml(t('nav_geom'))}</span></button>
    </nav>
  `;

  bindEvents();
}

function bindEvents() {
  document.getElementById('unit-toggle')?.addEventListener('click', switchUnitSystem);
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

  document.getElementById('mill-mat')?.addEventListener('change', (e) => {
    state.mill.materialId = e.target.value;
    applyMaterialPreset(state.mill.materialId, state.mill.toolId);
    saveState();
    render();
  });
  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mill.toolId = btn.dataset.tool;
      applyMaterialPreset(state.mill.materialId, state.mill.toolId);
      saveState();
      render();
    });
  });
  document.getElementById('mill-rct')?.addEventListener('change', (e) => {
    state.mill.useRct = e.target.checked;
    saveState();
    render();
  });
  document.querySelectorAll('[data-mill]').forEach((inp) => {
    inp.addEventListener('change', () => { state.mill[inp.dataset.mill] = Number(inp.value); saveState(); render(); });
  });

  document.getElementById('copy-sheet-btn')?.addEventListener('click', async () => {
    const mat = MATERIALS.find((m) => m.id === state.mill.materialId) || MATERIALS[0];
    const isM = state.unitSystem === 'metric';
    try {
      const res = calculateMilling({ ...state.mill, unitSystem: state.unitSystem, hpFactor: mat.hpFactor });
      const txt = `MachinistCalc Pro Setup\nMaterial: ${mat.name} (${state.mill.toolId})\nCutter: Ø${state.mill.diameter}${isM ? 'mm' : '"'} x ${state.mill.flutes}F\nRPM: ${res.rpm} | Feed: ${isM ? `${res.mmPerMin} mm/min` : `${res.ipm} IPM`}${res.rctActive ? ` (RCT x${res.rctFactor})` : ''}\nDOC/WOC: ${state.mill.doc}/${state.mill.woc} ${isM ? 'mm' : 'in'} | Power: ${res.spindleKw} kW`;
      await copyText(txt);
      showToast(t('copied_toast'));
    } catch {}
  });

  document.querySelectorAll('[data-turn]').forEach((inp) => {
    inp.addEventListener('change', () => { state.turn[inp.dataset.turn] = Number(inp.value); saveState(); render(); });
  });

  document.querySelectorAll('[data-tapstd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tap.std = btn.dataset.tapstd;
      state.tap.major = state.tap.std === 'metric' ? 8 : 0.25;
      state.tap.pitchOrTpi = state.tap.std === 'metric' ? 1.25 : 20;
      saveState();
      render();
    });
  });
  document.querySelectorAll('[data-tapfilter]').forEach((btn) => {
    btn.addEventListener('click', () => { state.tap.filter = btn.dataset.tapfilter; saveState(); render(); });
  });
  document.getElementById('tap-search')?.addEventListener('input', (e) => {
    state.tap.search = e.target.value;
    saveState();
    render();
    const el = document.getElementById('tap-search');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  document.querySelectorAll('[data-loadthread]').forEach((rowEl) => {
    rowEl.addEventListener('click', () => {
      const item = THREAD_CHART.find((x) => x.id === rowEl.dataset.loadthread);
      if (!item) return;
      state.tap.std = item.std;
      state.tap.major = item.std === 'metric' ? item.majorMm : item.majorIn;
      state.tap.pitchOrTpi = item.std === 'metric' ? item.pitchMm : item.tpi;
      saveState();
      render();
      showToast(item.id);
    });
  });
  document.querySelectorAll('[data-tap]').forEach((inp) => {
    inp.addEventListener('change', () => { state.tap[inp.dataset.tap] = Number(inp.value); saveState(); render(); });
  });

  document.querySelectorAll('[data-cycle]').forEach((btn) => {
    btn.addEventListener('click', () => { state.pcd.cycle = btn.dataset.cycle; saveState(); render(); });
  });
  document.querySelectorAll('[data-pcd]').forEach((inp) => {
    inp.addEventListener('change', () => { state.pcd[inp.dataset.pcd] = Number(inp.value); saveState(); render(); });
  });

  document.querySelectorAll('[data-ptang]').forEach((btn) => {
    btn.addEventListener('click', () => { state.geom.pointAngleDeg = Number(btn.dataset.ptang); saveState(); render(); });
  });
  document.querySelectorAll('[data-cskang]').forEach((btn) => {
    btn.addEventListener('click', () => { state.geom.includedAngleDeg = Number(btn.dataset.cskang); saveState(); render(); });
  });
  document.querySelectorAll('[data-geom]').forEach((inp) => {
    inp.addEventListener('change', () => { state.geom[inp.dataset.geom] = Number(inp.value); saveState(); render(); });
  });

  document.querySelectorAll('[data-loadpreset]').forEach((rowEl) => {
    rowEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-delpreset]')) return;
      const p = state.presets[Number(rowEl.dataset.loadpreset)];
      if (p?.snapshot) {
        const { unitSystem: us, ...rest } = p.snapshot;
        if (us) state.unitSystem = us;
        state.mill = { ...state.mill, ...rest };
        saveState();
        render();
        showToast(`${p.material} ${p.dia}`);
      }
    });
  });
  document.querySelectorAll('[data-delpreset]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.presets.splice(Number(btn.dataset.delpreset), 1);
      saveState();
      render();
    });
  });

  document.getElementById('save-preset-btn')?.addEventListener('click', () => {
    if (!state.unlocked.presets && state.presets.length >= 3) {
      showRewardedAd('unlock_backup_export', openRewardedModal).then((ok) => {
        if (ok) { state.unlocked.presets = true; saveState(); render(); }
      });
      return;
    }
    const mat = MATERIALS.find((m) => m.id === state.mill.materialId) || MATERIALS[0];
    try {
      const res = calculateMilling({ ...state.mill, unitSystem: state.unitSystem, hpFactor: mat.hpFactor });
      const isM = state.unitSystem === 'metric';
      state.presets.unshift({
        ts: new Date().toISOString().slice(0, 10),
        material: mat.name.split(' ')[0],
        dia: `${state.mill.diameter}${isM ? 'mm' : '"'}`,
        rpm: res.rpm,
        feed: isM ? `${res.mmPerMin} mm/m` : `${res.ipm} IPM`,
        snapshot: { ...state.mill, unitSystem: state.unitSystem },
      });
      state.milestones.presetsSaved += 1;
      saveState();
      showToast(`${t('save_preset')} OK`);
      checkReviewMilestone();
      render();
    } catch {}
  });

  document.getElementById('unlock-presets-btn')?.addEventListener('click', async () => {
    const ok = await showRewardedAd('unlock_backup_export', openRewardedModal);
    if (ok) { state.unlocked.presets = true; saveState(); render(); }
  });

  document.getElementById('export-csv-btn')?.addEventListener('click', async () => {
    const rows = ['Date,Material,Diameter,RPM,Feed', ...state.presets.map((p) => `${p.ts},${p.material},${p.dia},${p.rpm},${p.feed}`)];
    const csv = rows.join('\n');
    await copyText(csv);
    downloadTextFile('machinistcalc_presets.csv', csv);
    showToast(t('copied_toast'));
    showSoftInterstitial('job_sheet_interstitial');
  });

  document.getElementById('unlock-gcode-btn')?.addEventListener('click', async () => {
    const ok = await showRewardedAd('unlock_gcode_export', openRewardedModal);
    if (ok) { state.unlocked.gcode = true; saveState(); render(); }
  });

  const getPcdGcode = () => calculateBoltCircle({ ...state.pcd, unitSystem: state.unitSystem }).gcode;

  document.getElementById('copy-gcode-btn')?.addEventListener('click', async () => {
    try {
      await copyText(getPcdGcode());
      state.milestones.gcodeCopies += 1;
      saveState();
      showToast(t('copied_toast'));
      checkReviewMilestone();
      showSoftInterstitial('job_sheet_interstitial');
    } catch {}
  });

  document.getElementById('download-nc-btn')?.addEventListener('click', () => {
    try {
      downloadTextFile(`bolt_circle_${state.pcd.cycle.toLowerCase()}.nc`, getPcdGcode());
      state.milestones.gcodeCopies += 1;
      saveState();
      showToast('.NC downloaded');
      checkReviewMilestone();
      showSoftInterstitial('job_sheet_interstitial');
    } catch {}
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

render();
