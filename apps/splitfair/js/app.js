/**
 * SplitFair — Main Application Controller
 * 100% Offline · Unlimited Free Expenses · Integer-Cent Precision
 */

import {
  CURRENCIES,
  CATEGORIES,
  toCents,
  fromCents,
  formatMoney,
  computeTripLedger,
  formatWhatsAppSummary,
  allocateEqual,
  allocateExact,
  allocatePercentages,
  allocateShares,
} from './ledger.js';
import { detectLocale, createTranslator } from './i18n.js';
import {
  generateId,
  loadState,
  saveState,
  serializeBackup,
  parseBackup,
  exportTripToCsv,
  createSampleTrip,
} from './storage.js';
import { showRewardedAd, showSoftInterstitial, shareOrCopyText } from './ads.js';
import { renderReceiptToDataUrl, downloadDataUrl, downloadTextFile } from './receipt.js';

// Bespoke 1.75px stroke geometric SVG icons (no system emoji clutter)
const ICONS = {
  logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v18l3-2 3 2 2-1.5V3H4z"/><path d="M12 3v16.5L14 21l3-2 3 2V3h-8z"/></svg>`,
  groups: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 4v16"/></svg>`,
  expenses: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><path d="M8 9h8"/><path d="M8 13h6"/></svg>`,
  settle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4-4 4"/><path d="M3 7h18"/><path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/></svg>`,
  summary: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15v2"/><path d="M12 10v7"/><path d="M17 6v11"/></svg>`,
  plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  back: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
  sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  play: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  copy: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  download: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  cat_food: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  cat_transport: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2-4H8L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
  cat_lodging: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  cat_groceries: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  cat_activities: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  cat_other: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2 2"/></svg>`,
};

// App Runtime State
let state = loadState(detectLocale());
let activeTab = 'trips'; // 'trips' | 'expenses' | 'settle' | 'summary'
let activeTripId = state.trips[0]?.id || null;
let toastTimer = null;
let reviewRequestedThisSession = false;

function t(key) {
  return createTranslator(state.locale)(key);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function persist() {
  saveState(state);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', state.theme === 'dark' ? '#121210' : '#F7F5F0');
  }
}

function showToast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast">${escapeHtml(msg)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    root.innerHTML = '';
  }, 2400);
}

function getActiveTrip() {
  return state.trips.find((tr) => tr.id === activeTripId) || null;
}

/**
 * Policy-compliant Google Play In-App Review trigger.
 * Fires ONLY after a positive milestone (trip settled), with ZERO review gating
 * and ZERO rewards. Play API internally throttles frequency.
 */
function triggerPlayInAppReviewIfEligible() {
  if (reviewRequestedThisSession) return;
  reviewRequestedThisSession = true;
  if (typeof window !== 'undefined' && window.SplitFairNative && typeof window.SplitFairNative.requestInAppReview === 'function') {
    try {
      window.SplitFairNative.requestInAppReview();
    } catch {
      // Non-blocking
    }
  }
}

/**
 * Transparent web-preview fallback modal for Rewarded Ads when testing in browser/PWA.
 * On Android, UnityAdsManager.kt runs the real Unity Ads 4.22.0 Rewarded Video.
 */
function renderWebRewardedFallbackModal(placementId, onComplete) {
  const modalRoot = document.getElementById('modal-root');
  let seconds = 3;
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-sheet">
        <div class="sheet-header">
          <h3 class="sheet-title">${escapeHtml(t('ad_modal_title'))}</h3>
          <span class="ad-pill">UNITY ADS</span>
        </div>
        <p style="color:var(--ink-muted);margin:0 0 16px;font-size:14px;">
          ${escapeHtml(t('ad_modal_desc'))}
        </p>
        <div class="card" style="text-align:center;background:var(--surface-subtle);padding:24px;">
          <div style="font-size:12px;font-weight:700;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.06em;">
            Placement: ${escapeHtml(placementId)}
          </div>
          <div id="ad-countdown" class="tabular" style="font-size:28px;font-weight:800;margin:10px 0;">
            ${escapeHtml(t('ad_modal_wait'))} ${seconds}s
          </div>
        </div>
        <div class="btn-stack">
          <button id="ad-claim-btn" class="btn btn-primary btn-full" disabled>
            ${ICONS.check} ${escapeHtml(t('ad_modal_claim'))}
          </button>
          <button id="ad-cancel-btn" class="btn btn-secondary btn-full">
            ${escapeHtml(t('ad_modal_cancel'))}
          </button>
        </div>
      </div>
    </div>
  `;

  const timer = setInterval(() => {
    seconds -= 1;
    const el = document.getElementById('ad-countdown');
    const claimBtn = document.getElementById('ad-claim-btn');
    if (seconds <= 0) {
      clearInterval(timer);
      if (el) el.textContent = '✓';
      if (claimBtn) claimBtn.disabled = false;
    } else if (el) {
      el.textContent = `${t('ad_modal_wait')} ${seconds}s`;
    }
  }, 1000);

  document.getElementById('ad-claim-btn').addEventListener('click', () => {
    clearInterval(timer);
    modalRoot.innerHTML = '';
    onComplete(true);
  });

  document.getElementById('ad-cancel-btn').addEventListener('click', () => {
    clearInterval(timer);
    modalRoot.innerHTML = '';
    onComplete(false);
  });
}

// =========================================================================
// RENDER ENGINE
// =========================================================================

function render() {
  applyTheme();
  const app = document.getElementById('app');
  const trip = getActiveTrip();
  if (!trip && activeTab !== 'trips') {
    activeTab = 'trips';
  }

  let bodyHtml = '';
  if (activeTab === 'trips') {
    bodyHtml = renderTripsScreen();
  } else if (activeTab === 'expenses') {
    bodyHtml = renderExpensesScreen(trip);
  } else if (activeTab === 'settle') {
    bodyHtml = renderSettleScreen(trip);
  } else if (activeTab === 'summary') {
    bodyHtml = renderSummaryScreen(trip);
  }

  const showTripHeader = activeTab !== 'trips' && trip;

  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-left">
        ${
          showTripHeader
            ? `<button class="icon-btn" id="btn-back-trips" aria-label="${escapeHtml(t('back_to_groups'))}">${ICONS.back}</button>`
            : `<div class="brand-mark">${ICONS.logo}</div>`
        }
        <div class="topbar-title-wrap">
          <h1 class="topbar-title">${escapeHtml(showTripHeader ? trip.name : t('app_name'))}</h1>
          <div class="topbar-sub">
            <span class="offline-dot"></span>
            <span>${escapeHtml(showTripHeader ? `${trip.currency} · ${trip.members.length} ${t('members_count')}` : `${t('offline_badge')} · ${t('tagline')}`)}</span>
          </div>
        </div>
      </div>
      <div class="topbar-actions">
        <select id="lang-switcher" class="lang-select" aria-label="Language">
          <option value="en-US" ${state.locale === 'en-US' ? 'selected' : ''}>EN</option>
          <option value="es-419" ${state.locale === 'es-419' ? 'selected' : ''}>ES</option>
          <option value="pt-BR" ${state.locale === 'pt-BR' ? 'selected' : ''}>PT</option>
        </select>
        <button id="theme-btn" class="icon-btn" aria-label="${escapeHtml(t('theme_toggle'))}">
          ${state.theme === 'dark' ? ICONS.sun : ICONS.moon}
        </button>
      </div>
    </header>

    <main class="main-content">
      ${bodyHtml}
    </main>

    ${
      activeTab === 'trips'
        ? `<button class="fab no-print" id="fab-new-group">${ICONS.plus} ${escapeHtml(t('new_group'))}</button>`
        : activeTab === 'expenses' && trip
        ? `<button class="fab no-print" id="fab-new-expense">${ICONS.plus} ${escapeHtml(t('new_expense'))}</button>`
        : ''
    }

    <nav class="bottom-nav no-print">
      <button class="nav-item ${activeTab === 'trips' ? 'active' : ''}" data-tab="trips">
        ${ICONS.groups}<span>${escapeHtml(t('nav_trips'))}</span>
      </button>
      <button class="nav-item ${activeTab === 'expenses' ? 'active' : ''}" data-tab="expenses" ${!trip ? 'disabled' : ''}>
        ${ICONS.expenses}<span>${escapeHtml(t('nav_expenses'))}</span>
      </button>
      <button class="nav-item ${activeTab === 'settle' ? 'active' : ''}" data-tab="settle" ${!trip ? 'disabled' : ''}>
        ${ICONS.settle}<span>${escapeHtml(t('nav_settle'))}</span>
      </button>
      <button class="nav-item ${activeTab === 'summary' ? 'active' : ''}" data-tab="summary" ${!trip ? 'disabled' : ''}>
        ${ICONS.summary}<span>${escapeHtml(t('nav_summary'))}</span>
      </button>
    </nav>
  `;

  bindGlobalEvents();
  bindScreenEvents();
}

// =========================================================================
// SCREEN 1: GROUPS / TRIPS
// =========================================================================

function renderTripsScreen() {
  if (state.trips.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-icon">${ICONS.logo}</div>
        <h2>${escapeHtml(t('empty_groups_title'))}</h2>
        <p>${escapeHtml(t('empty_groups_desc'))}</p>
        <div class="btn-stack" style="max-width:280px;margin:0 auto;">
          <button class="btn btn-primary" id="btn-empty-new-group">${ICONS.plus} ${escapeHtml(t('create_group'))}</button>
          <button class="btn btn-secondary" id="btn-load-sample">${escapeHtml(t('load_sample'))}</button>
        </div>
      </div>
    `;
  }

  const active = state.trips.filter((tr) => !tr.archived);
  const archived = state.trips.filter((tr) => tr.archived);

  const renderCard = (tr) => {
    const ledger = computeTripLedger(tr);
    const hasExpenses = (tr.expenses || []).length > 0;
    const badgeClass = !hasExpenses
      ? 'badge-neutral'
      : ledger.isSettled
      ? 'badge-settled'
      : 'badge-pending';
    const badgeText = !hasExpenses
      ? t('status_empty')
      : ledger.isSettled
      ? t('status_settled')
      : t('status_pending');

    return `
      <article class="card trip-card" data-trip-id="${escapeHtml(tr.id)}">
        <div class="trip-card-top">
          <div>
            <h2 class="trip-name">${escapeHtml(tr.name)}</h2>
            <div class="trip-meta">
              ${tr.members.length} ${escapeHtml(t('members_count'))} · ${(tr.expenses || []).length} ${escapeHtml(t('expenses_count_label'))}
            </div>
          </div>
          <div>
            <div class="trip-amount tabular">${escapeHtml(formatMoney(ledger.totalSpentCents, tr.currency, state.locale))}</div>
            <div style="text-align:right;margin-top:4px;">
              <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  };

  return `
    ${
      active.length > 0
        ? `<div class="section-header"><h2 class="section-label">${escapeHtml(t('active_groups'))}</h2></div>
           ${active.map(renderCard).join('')}`
        : ''
    }
    ${
      archived.length > 0
        ? `<div class="section-header" style="margin-top:20px;"><h2 class="section-label">${escapeHtml(t('archived_groups'))}</h2></div>
           ${archived.map(renderCard).join('')}`
        : ''
    }
  `;
}

// =========================================================================
// SCREEN 2: EXPENSES (UNLIMITED & FREE)
// =========================================================================

function renderExpensesScreen(trip) {
  const ledger = computeTripLedger(trip);
  const memberMap = Object.fromEntries(trip.members.map((m) => [m.id, m.name]));
  const expenses = [...(trip.expenses || [])].reverse();

  const headerStrip = `
    <div class="ledger-strip">
      <div class="ledger-metric">
        <div class="ledger-metric-label">${escapeHtml(t('total_spent'))}</div>
        <div class="ledger-metric-value tabular">${escapeHtml(formatMoney(ledger.totalSpentCents, trip.currency, state.locale))}</div>
      </div>
      <div class="ledger-metric">
        <div class="ledger-metric-label">${escapeHtml(t('nav_settle'))}</div>
        <div class="ledger-metric-value tabular" style="color:${ledger.isSettled ? 'var(--accent)' : 'var(--ink)'};">
          ${ledger.transfers.length === 0 ? escapeHtml(t('status_settled')) : `${ledger.transfers.length} →`}
        </div>
      </div>
    </div>
  `;

  if (expenses.length === 0) {
    return `
      ${headerStrip}
      <div class="empty-state">
        <div class="empty-icon">${ICONS.expenses}</div>
        <h2>${escapeHtml(t('no_expenses_title'))}</h2>
        <p>${escapeHtml(t('no_expenses_desc'))}</p>
      </div>
    `;
  }

  const rows = expenses
    .map((exp) => {
      const catKey = `cat_${CATEGORIES.includes(exp.category) ? exp.category : 'other'}`;
      const icon = ICONS[catKey] || ICONS.cat_other;
      const payerName = memberMap[exp.payerId] || '?';
      const isForeign = exp.currency && exp.currency !== trip.currency;
      const rate = (trip.exchangeRates || {})[exp.currency] || 1;
      const baseCents = isForeign ? Math.round(exp.amountCents * rate) : exp.amountCents;

      return `
        <div class="expense-item" data-expense-id="${escapeHtml(exp.id)}">
          <div class="cat-badge">${icon}</div>
          <div class="expense-body">
            <div class="expense-title">${escapeHtml(exp.description)}</div>
            <div class="expense-sub">
              ${escapeHtml(t('paid_by'))} ${escapeHtml(payerName)} · ${escapeHtml(exp.date || '')} · ${escapeHtml(t(`split_${exp.splitMode || 'equal'}`))}
            </div>
          </div>
          <div class="expense-right">
            <div class="expense-amount tabular">${escapeHtml(formatMoney(baseCents, trip.currency, state.locale))}</div>
            ${
              isForeign
                ? `<div class="expense-orig tabular">${escapeHtml(formatMoney(exp.amountCents, exp.currency, state.locale))} ${escapeHtml(exp.currency)}</div>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');

  return `
    ${headerStrip}
    <div class="section-header">
      <h2 class="section-label">${escapeHtml(t('nav_expenses'))} (${expenses.length})</h2>
    </div>
    ${rows}
  `;
}

// =========================================================================
// SCREEN 3: SETTLE UP (MINIMUM TRANSFERS)
// =========================================================================

function renderSettleScreen(trip) {
  const ledger = computeTripLedger(trip);
  const memberMap = Object.fromEntries(trip.members.map((m) => [m.id, m.name]));

  const transfersHtml =
    ledger.transfers.length === 0
      ? `
        <div style="text-align:center;padding:18px 8px;">
          <div style="color:var(--accent);font-weight:800;font-size:18px;margin-bottom:4px;">✓ ${escapeHtml(t('all_settled_title'))}</div>
          <div style="color:var(--ink-muted);font-size:13px;">${escapeHtml(t('all_settled_desc'))}</div>
        </div>
      `
      : ledger.transfers
          .map(
            (tr, idx) => `
          <div class="transfer-row">
            <div>
              <div class="transfer-flow">
                <strong>${escapeHtml(tr.fromName)}</strong>
                <span class="transfer-arrow">${escapeHtml(t('pays_label'))}</span>
                <strong>${escapeHtml(tr.toName)}</strong>
              </div>
              <div class="transfer-amt tabular">${escapeHtml(formatMoney(tr.amountCents, trip.currency, state.locale))}</div>
            </div>
            <button class="btn btn-secondary btn-sm no-print" data-settle-idx="${idx}">
              ${ICONS.check} ${escapeHtml(t('mark_paid'))}
            </button>
          </div>
        `
          )
          .join('');

  const recordedHtml =
    (trip.settlements || []).length > 0
      ? `
      <div class="card">
        <div class="section-header" style="margin-top:0;">
          <h3 class="section-label">${escapeHtml(t('recorded_payments'))}</h3>
        </div>
        ${trip.settlements
          .map(
            (p) => `
          <div class="transfer-row">
            <div style="font-size:14px;">
              <strong>${escapeHtml(memberMap[p.fromId] || '?')}</strong> → <strong>${escapeHtml(memberMap[p.toId] || '?')}</strong>
              <span class="tabular" style="color:var(--accent);font-weight:700;margin-left:6px;">${escapeHtml(formatMoney(p.amountCents, trip.currency, state.locale))}</span>
            </div>
            <button class="btn btn-secondary btn-sm no-print" data-undo-settlement="${escapeHtml(p.id)}">${escapeHtml(t('undo_payment'))}</button>
          </div>
        `
          )
          .join('')}
      </div>
    `
      : '';

  const pdfExportBlock = trip.pdfExportUnlocked
    ? `
      <div class="row-2 no-print">
        <button class="btn btn-secondary" id="btn-export-png">${ICONS.download} ${escapeHtml(t('export_png_btn'))}</button>
        <button class="btn btn-secondary" id="btn-print-pdf">${ICONS.download} ${escapeHtml(t('print_pdf_btn'))}</button>
      </div>
    `
    : `
      <button class="btn btn-rewarded no-print" id="btn-reward-pdf">
        ${ICONS.play}
        <span>${escapeHtml(t('watch_ad_pdf'))}</span>
        <span class="ad-pill">AD</span>
      </button>
    `;

  return `
    <div class="receipt-card">
      <div style="margin-bottom:12px;">
        <h2 style="font-size:18px;font-weight:800;margin:0 0 3px;">${escapeHtml(t('settle_title'))}</h2>
        <div style="font-size:13px;color:var(--ink-muted);">${escapeHtml(t('settle_subtitle'))}</div>
      </div>
      ${transfersHtml}
    </div>

    <div class="btn-stack" style="margin-bottom:16px;">
      <button class="btn btn-primary btn-full no-print" id="btn-copy-whatsapp">
        ${ICONS.copy} ${escapeHtml(t('copy_whatsapp'))}
      </button>
      ${pdfExportBlock}
    </div>

    ${recordedHtml}
  `;
}

// =========================================================================
// SCREEN 4: SUMMARY, MULTI-CURRENCY & BACKUP
// =========================================================================

function renderSummaryScreen(trip) {
  const ledger = computeTripLedger(trip);
  const members = Object.values(ledger.perMember);

  const memberRows = members
    .map((m) => {
      const netColor = m.netCents > 0 ? 'var(--accent)' : m.netCents < 0 ? 'var(--danger)' : 'var(--ink-muted)';
      const netPrefix = m.netCents > 0 ? '+' : '';
      return `
        <div class="transfer-row">
          <div>
            <div style="font-weight:700;font-size:15px;">${escapeHtml(m.name)}</div>
            <div style="font-size:12px;color:var(--ink-muted);" class="tabular">
              ${escapeHtml(t('paid_short'))}: ${escapeHtml(formatMoney(m.paidCents, trip.currency, state.locale))} · ${escapeHtml(t('share_short'))}: ${escapeHtml(formatMoney(m.owedCents, trip.currency, state.locale))}
            </div>
          </div>
          <div class="tabular" style="font-weight:800;font-size:15px;color:${netColor};">
            ${netPrefix}${escapeHtml(formatMoney(m.netCents, trip.currency, state.locale))}
          </div>
        </div>
      `;
    })
    .join('');

  const catRows = CATEGORIES.filter((c) => ledger.categoryTotals[c] > 0)
    .sort((a, b) => ledger.categoryTotals[b] - ledger.categoryTotals[a])
    .map((cat) => {
      const val = ledger.categoryTotals[cat];
      const pct = ledger.totalSpentCents > 0 ? Math.round((val / ledger.totalSpentCents) * 100) : 0;
      return `
        <div style="margin-bottom:11px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;">
            <span>${escapeHtml(t(`cat_${cat}`))}</span>
            <span class="tabular">${escapeHtml(formatMoney(val, trip.currency, state.locale))} (${pct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    })
    .join('');

  const rateEntries = Object.entries(trip.exchangeRates || {});
  const multiCurrencyBlock = trip.multiCurrencyUnlocked
    ? `
      <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:10px;">✓ ${escapeHtml(t('multicurrency_active'))}</div>
      <div class="row-2" style="margin-bottom:10px;">
        <select id="mc-currency" class="select">
          ${Object.keys(CURRENCIES)
            .filter((c) => c !== trip.currency)
            .map((c) => `<option value="${c}">${c} (${CURRENCIES[c].symbol})</option>`)
            .join('')}
        </select>
        <input id="mc-rate" type="number" step="any" min="0.0001" class="input tabular" placeholder="1.00" />
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-save-rate">${escapeHtml(t('add_rate_btn'))}</button>
      ${
        rateEntries.length > 0
          ? `<div class="chip-list" style="margin-top:12px;">
              ${rateEntries
                .map(
                  ([code, r]) =>
                    `<span class="chip tabular">1 ${escapeHtml(code)} = ${r} ${escapeHtml(trip.currency)}</span>`
                )
                .join('')}
            </div>`
          : ''
      }
    `
    : `
      <button class="btn btn-rewarded" id="btn-reward-multicurrency">
        ${ICONS.play}
        <span>${escapeHtml(t('watch_ad_multicurrency'))}</span>
        <span class="ad-pill">AD</span>
      </button>
    `;

  const backupBlock = state.unlockedBackup
    ? `
      <div class="btn-stack">
        <button class="btn btn-secondary btn-full" id="btn-export-json">${ICONS.download} ${escapeHtml(t('export_json_btn'))}</button>
        <button class="btn btn-secondary btn-full" id="btn-export-csv">${ICONS.download} ${escapeHtml(t('export_csv_btn'))}</button>
      </div>
    `
    : `
      <button class="btn btn-rewarded" id="btn-reward-backup">
        ${ICONS.play}
        <span>${escapeHtml(t('watch_ad_backup'))}</span>
        <span class="ad-pill">AD</span>
      </button>
    `;

  return `
    <div class="card">
      <div class="section-header" style="margin-top:0;"><h2 class="section-label">${escapeHtml(t('summary_by_person'))}</h2></div>
      ${memberRows}
    </div>

    ${
      catRows
        ? `<div class="card">
            <div class="section-header" style="margin-top:0;"><h2 class="section-label">${escapeHtml(t('summary_by_category'))}</h2></div>
            ${catRows}
          </div>`
        : ''
    }

    <div class="card no-print">
      <h3 style="font-size:15px;font-weight:800;margin:0 0 4px;">${escapeHtml(t('multicurrency_title'))}</h3>
      <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">${escapeHtml(t('multicurrency_desc'))}</p>
      ${multiCurrencyBlock}
    </div>

    <div class="card no-print">
      <h3 style="font-size:15px;font-weight:800;margin:0 0 4px;">${escapeHtml(t('backup_title'))}</h3>
      <p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">${escapeHtml(t('backup_desc'))}</p>
      ${backupBlock}
      <div style="margin-top:10px;">
        <input type="file" id="import-json-input" accept="application/json,.json" style="display:none;" />
        <button class="btn btn-secondary btn-full" id="btn-import-json">${escapeHtml(t('import_json_btn'))}</button>
      </div>
    </div>

    <div class="row-2 no-print" style="margin-top:6px;">
      <button class="btn btn-secondary" id="btn-archive-group">
        ${escapeHtml(trip.archived ? t('unarchive_group') : t('archive_group'))}
      </button>
      <button class="btn btn-danger" id="btn-delete-group">
        ${escapeHtml(t('delete_group'))}
      </button>
    </div>
  `;
}

// =========================================================================
// MODALS: CREATE GROUP & ADD/EDIT EXPENSE
// =========================================================================

function openCreateGroupModal() {
  const modalRoot = document.getElementById('modal-root');
  const members = [];

  const renderModal = () => {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet">
          <div class="sheet-header">
            <h2 class="sheet-title">${escapeHtml(t('create_group'))}</h2>
            <button class="icon-btn" id="modal-close">${ICONS.close}</button>
          </div>
          <div class="field">
            <label class="field-label">${escapeHtml(t('group_name'))}</label>
            <input id="grp-name" class="input" type="text" placeholder="${escapeHtml(t('group_name_placeholder'))}" value="${escapeHtml(document.getElementById('grp-name')?.value || '')}" />
          </div>
          <div class="row-2">
            <div class="field">
              <label class="field-label">${escapeHtml(t('template_label'))}</label>
              <select id="grp-tpl" class="select">
                <option value="trip">${escapeHtml(t('tpl_trip'))}</option>
                <option value="dinner">${escapeHtml(t('tpl_dinner'))}</option>
                <option value="home">${escapeHtml(t('tpl_home'))}</option>
                <option value="custom">${escapeHtml(t('tpl_custom'))}</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">${escapeHtml(t('base_currency'))}</label>
              <select id="grp-currency" class="select">
                ${Object.values(CURRENCIES)
                  .map(
                    (c) =>
                      `<option value="${c.code}" ${
                        (state.locale === 'es-419' && c.code === 'ARS') ||
                        (state.locale === 'pt-BR' && c.code === 'BRL') ||
                        (state.locale === 'en-US' && c.code === 'USD')
                          ? 'selected'
                          : ''
                      }>${c.code} (${c.symbol})</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>

          <div class="field">
            <label class="field-label">${escapeHtml(t('participants'))}</label>
            <div style="display:flex;gap:8px;margin-bottom:10px;">
              <input id="member-input" class="input" type="text" placeholder="${escapeHtml(t('add_person_placeholder'))}" />
              <button class="btn btn-secondary" id="btn-add-member" type="button">${escapeHtml(t('add_btn'))}</button>
            </div>
            <div class="chip-list" id="member-chips">
              ${members
                .map(
                  (m, i) =>
                    `<span class="chip">${escapeHtml(m.name)} <button type="button" data-rm-member="${i}">×</button></span>`
                )
                .join('')}
            </div>
            ${
              members.length < 2
                ? `<div style="font-size:12px;color:var(--ink-muted);margin-top:6px;">${escapeHtml(t('min_two_members'))}</div>`
                : ''
            }
          </div>

          <button class="btn btn-primary btn-full" id="btn-submit-group" ${members.length < 2 ? 'disabled' : ''}>
            ${escapeHtml(t('create_group'))}
          </button>
        </div>
      </div>
    `;

    const close = () => (modalRoot.innerHTML = '');
    document.getElementById('modal-close').onclick = close;
    document.getElementById('modal-backdrop').onclick = (e) => {
      if (e.target.id === 'modal-backdrop') close();
    };

    const addMember = () => {
      const inp = document.getElementById('member-input');
      const name = inp.value.trim();
      if (!name) return;
      members.push({ id: generateId('m'), name });
      const savedName = document.getElementById('grp-name').value;
      const savedCur = document.getElementById('grp-currency').value;
      const savedTpl = document.getElementById('grp-tpl').value;
      renderModal();
      document.getElementById('grp-name').value = savedName;
      document.getElementById('grp-currency').value = savedCur;
      document.getElementById('grp-tpl').value = savedTpl;
      document.getElementById('member-input').focus();
    };

    document.getElementById('btn-add-member').onclick = addMember;
    document.getElementById('member-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addMember();
      }
    });

    modalRoot.querySelectorAll('[data-rm-member]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.rmMember);
        const savedName = document.getElementById('grp-name').value;
        members.splice(idx, 1);
        renderModal();
        document.getElementById('grp-name').value = savedName;
      };
    });

    document.getElementById('btn-submit-group').onclick = () => {
      const nameInput = document.getElementById('grp-name').value.trim();
      const tpl = document.getElementById('grp-tpl').value;
      const currency = document.getElementById('grp-currency').value;
      if (members.length < 2) return;

      const newTrip = {
        id: generateId('trip'),
        name: nameInput || t(`tpl_${tpl}`),
        template: tpl,
        currency,
        archived: false,
        createdAt: new Date().toISOString(),
        multiCurrencyUnlocked: false,
        pdfExportUnlocked: false,
        exchangeRates: {},
        members: [...members],
        expenses: [],
        settlements: [],
      };
      state.trips.unshift(newTrip);
      activeTripId = newTrip.id;
      activeTab = 'expenses';
      persist();
      close();
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  };

  renderModal();
}

function openExpenseModal(trip, existingExpense = null) {
  const modalRoot = document.getElementById('modal-root');
  const isEdit = Boolean(existingExpense);

  let amountStr = isEdit ? fromCents(existingExpense.amountCents).toFixed(2) : '';
  let currency = isEdit ? existingExpense.currency || trip.currency : trip.currency;
  let description = isEdit ? existingExpense.description : '';
  let payerId = isEdit ? existingExpense.payerId : trip.members[0].id;
  let category = isEdit ? existingExpense.category || 'food' : 'food';
  let date = isEdit ? existingExpense.date || new Date().toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
  let note = isEdit ? existingExpense.note || '' : '';
  let splitMode = isEdit ? existingExpense.splitMode || 'equal' : 'equal';
  let selectedIds = new Set(isEdit ? existingExpense.participants : trip.members.map((m) => m.id));
  let splitValues = isEdit && existingExpense.splitValues ? { ...existingExpense.splitValues } : {};

  // Initialize sensible defaults for shares/percent/exact
  const initSplitDefaults = () => {
    const totalCents = toCents(amountStr);
    if (splitMode === 'shares') {
      for (const m of trip.members) {
        if (splitValues[m.id] == null) splitValues[m.id] = 1;
      }
    } else if (splitMode === 'percent') {
      const equalPct = Number((100 / trip.members.length).toFixed(2));
      let acc = 0;
      trip.members.forEach((m, idx) => {
        if (splitValues[m.id] == null) {
          splitValues[m.id] = idx === trip.members.length - 1 ? Number((100 - acc).toFixed(2)) : equalPct;
        }
        acc += Number(splitValues[m.id] || 0);
      });
    } else if (splitMode === 'exact') {
      if (Object.keys(splitValues).length === 0 && totalCents > 0) {
        const eq = allocateEqual(totalCents, trip.members.map((m) => m.id));
        splitValues = { ...eq };
      }
    }
  };

  const getValidation = () => {
    const totalCents = toCents(amountStr);
    if (totalCents <= 0) return { ok: false, msg: '' };
    if (splitMode === 'equal') {
      return { ok: selectedIds.size > 0, msg: '' };
    }
    if (splitMode === 'exact') {
      const sum = trip.members.reduce((acc, m) => acc + Math.round(Number(splitValues[m.id]) || 0), 0);
      const diff = totalCents - sum;
      return {
        ok: diff === 0,
        msg:
          diff === 0
            ? t('validation_exact_ok')
            : `${t('validation_exact_remaining')}: ${formatMoney(diff, currency, state.locale)}`,
      };
    }
    if (splitMode === 'percent') {
      const sum = trip.members.reduce((acc, m) => acc + (Number(splitValues[m.id]) || 0), 0);
      const diff = Number((100 - sum).toFixed(2));
      return {
        ok: Math.abs(diff) <= 0.01,
        msg: Math.abs(diff) <= 0.01 ? t('validation_percent_ok') : `${t('validation_percent_remaining')}: ${diff}%`,
      };
    }
    if (splitMode === 'shares') {
      const sum = trip.members.reduce((acc, m) => acc + (Number(splitValues[m.id]) || 0), 0);
      return {
        ok: sum > 0,
        msg: `${t('validation_shares_total')}: ${sum}`,
      };
    }
    return { ok: true, msg: '' };
  };

  const availableCurrencies = trip.multiCurrencyUnlocked
    ? [trip.currency, ...Object.keys(trip.exchangeRates || {}).filter((c) => c !== trip.currency)]
    : [trip.currency];

  const renderSplitSection = () => {
    const container = document.getElementById('split-section');
    if (!container) return;
    const rows = trip.members
      .map((m) => {
        if (splitMode === 'equal') {
          const checked = selectedIds.has(m.id) ? 'checked' : '';
          return `
            <div class="split-row">
              <label>
                <input type="checkbox" data-eq-member="${escapeHtml(m.id)}" ${checked} />
                <span>${escapeHtml(m.name)}</span>
              </label>
            </div>
          `;
        }
        const val =
          splitMode === 'exact'
            ? fromCents(Number(splitValues[m.id]) || 0).toFixed(2)
            : splitValues[m.id] ?? 0;
        const suffix = splitMode === 'percent' ? '%' : splitMode === 'shares' ? '×' : '';
        return `
          <div class="split-row">
            <label>${escapeHtml(m.name)}</label>
            <div style="display:flex;align-items:center;gap:4px;">
              <input type="number" step="any" min="0" class="split-num-input tabular" data-val-member="${escapeHtml(m.id)}" value="${val}" />
              ${suffix ? `<span style="font-size:13px;font-weight:700;color:var(--ink-muted);width:16px;">${suffix}</span>` : ''}
            </div>
          </div>
        `;
      })
      .join('');

    const v = getValidation();
    const valHtml = v.msg
      ? `<div class="validation-bar ${v.ok ? 'validation-ok' : 'validation-err'} tabular">${escapeHtml(v.msg)}</div>`
      : '';

    container.innerHTML = rows + valHtml;

    container.querySelectorAll('[data-eq-member]').forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.eqMember;
        if (cb.checked) selectedIds.add(id);
        else selectedIds.delete(id);
        updateSaveButton();
      };
    });

    container.querySelectorAll('[data-val-member]').forEach((inp) => {
      inp.oninput = () => {
        const id = inp.dataset.valMember;
        if (splitMode === 'exact') {
          splitValues[id] = toCents(inp.value);
        } else {
          splitValues[id] = Number(inp.value) || 0;
        }
        const newV = getValidation();
        const bar = container.querySelector('.validation-bar');
        if (bar && newV.msg) {
          bar.className = `validation-bar ${newV.ok ? 'validation-ok' : 'validation-err'} tabular`;
          bar.textContent = newV.msg;
        }
        updateSaveButton();
      };
    });
  };

  const updateSaveButton = () => {
    const btn = document.getElementById('btn-save-expense');
    if (!btn) return;
    const v = getValidation();
    btn.disabled = !v.ok || !description.trim();
  };

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-sheet">
        <div class="sheet-header">
          <h2 class="sheet-title">${escapeHtml(isEdit ? t('edit_expense') : t('new_expense'))}</h2>
          <button class="icon-btn" id="modal-close">${ICONS.close}</button>
        </div>

        <div class="field">
          <label class="field-label">${escapeHtml(t('amount_label'))}</label>
          <div class="row-amount">
            <input id="exp-amount" class="input input-amount tabular" type="number" step="0.01" min="0.01" inputmode="decimal" placeholder="0.00" value="${escapeHtml(amountStr)}" />
            <select id="exp-currency" class="select" ${availableCurrencies.length <= 1 ? 'disabled' : ''}>
              ${availableCurrencies.map((c) => `<option value="${c}" ${c === currency ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="field">
          <label class="field-label">${escapeHtml(t('desc_label'))}</label>
          <input id="exp-desc" class="input" type="text" placeholder="${escapeHtml(t('desc_placeholder'))}" value="${escapeHtml(description)}" />
        </div>

        <div class="row-2">
          <div class="field">
            <label class="field-label">${escapeHtml(t('paid_by'))}</label>
            <select id="exp-payer" class="select">
              ${trip.members.map((m) => `<option value="${escapeHtml(m.id)}" ${m.id === payerId ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label class="field-label">${escapeHtml(t('category_label'))}</label>
            <select id="exp-cat" class="select">
              ${CATEGORIES.map((c) => `<option value="${c}" ${c === category ? 'selected' : ''}>${escapeHtml(t(`cat_${c}`))}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="field">
          <label class="field-label">${escapeHtml(t('split_mode'))}</label>
          <div class="segmented" id="split-mode-tabs">
            ${['equal', 'exact', 'percent', 'shares']
              .map(
                (m) =>
                  `<button type="button" class="seg-btn ${m === splitMode ? 'active' : ''}" data-mode="${m}">${escapeHtml(t(`split_${m}`))}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="field">
          <label class="field-label">${escapeHtml(t('split_between'))}</label>
          <div id="split-section"></div>
        </div>

        <div class="row-2">
          <div class="field">
            <label class="field-label">${escapeHtml(t('date_label'))}</label>
            <input id="exp-date" class="input" type="date" value="${escapeHtml(date)}" />
          </div>
          <div class="field">
            <label class="field-label">${escapeHtml(t('note_label'))}</label>
            <input id="exp-note" class="input" type="text" placeholder="${escapeHtml(t('note_placeholder'))}" value="${escapeHtml(note)}" />
          </div>
        </div>

        <div class="btn-stack">
          <button class="btn btn-primary btn-full" id="btn-save-expense">${escapeHtml(t('save_expense'))}</button>
          ${
            isEdit
              ? `<button class="btn btn-danger btn-full" id="btn-delete-expense">${escapeHtml(t('delete_expense'))}</button>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  const close = () => (modalRoot.innerHTML = '');
  document.getElementById('modal-close').onclick = close;
  document.getElementById('modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') close();
  };

  document.getElementById('exp-amount').oninput = (e) => {
    amountStr = e.target.value;
    if (splitMode === 'exact') renderSplitSection();
    updateSaveButton();
  };
  document.getElementById('exp-currency').onchange = (e) => {
    currency = e.target.value;
  };
  document.getElementById('exp-desc').oninput = (e) => {
    description = e.target.value;
    updateSaveButton();
  };
  document.getElementById('exp-payer').onchange = (e) => {
    payerId = e.target.value;
  };
  document.getElementById('exp-cat').onchange = (e) => {
    category = e.target.value;
  };
  document.getElementById('exp-date').onchange = (e) => {
    date = e.target.value;
  };
  document.getElementById('exp-note').oninput = (e) => {
    note = e.target.value;
  };

  document.querySelectorAll('#split-mode-tabs .seg-btn').forEach((btn) => {
    btn.onclick = () => {
      splitMode = btn.dataset.mode;
      splitValues = {};
      initSplitDefaults();
      document.querySelectorAll('#split-mode-tabs .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === splitMode));
      renderSplitSection();
      updateSaveButton();
    };
  });

  document.getElementById('btn-save-expense').onclick = () => {
    const amountCents = toCents(amountStr);
    if (amountCents <= 0 || !description.trim()) return;

    const participants =
      splitMode === 'equal'
        ? trip.members.filter((m) => selectedIds.has(m.id)).map((m) => m.id)
        : trip.members.filter((m) => (Number(splitValues[m.id]) || 0) > 0).map((m) => m.id);

    // Final invariant verification before commit
    try {
      if (splitMode === 'equal') allocateEqual(amountCents, participants);
      if (splitMode === 'exact') allocateExact(amountCents, splitValues);
      if (splitMode === 'percent') allocatePercentages(amountCents, splitValues);
      if (splitMode === 'shares') allocateShares(amountCents, splitValues);
    } catch {
      return;
    }

    const record = {
      id: isEdit ? existingExpense.id : generateId('exp'),
      description: description.trim(),
      amountCents,
      currency,
      payerId,
      category,
      date,
      note: note.trim(),
      splitMode,
      participants,
      splitValues: splitMode === 'equal' ? {} : { ...splitValues },
    };

    if (isEdit) {
      const idx = trip.expenses.findIndex((e) => e.id === existingExpense.id);
      if (idx >= 0) trip.expenses[idx] = record;
    } else {
      trip.expenses.push(record);
    }

    persist();
    close();
    render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

  };

  if (isEdit) {
    document.getElementById('btn-delete-expense').onclick = () => {
      if (!window.confirm(t('confirm_delete_expense'))) return;
      trip.expenses = trip.expenses.filter((e) => e.id !== existingExpense.id);
      persist();
      close();
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  }

  initSplitDefaults();
  renderSplitSection();
  updateSaveButton();
}

// =========================================================================
// EVENT BINDING
// =========================================================================

function bindGlobalEvents() {
  const langEl = document.getElementById('lang-switcher');
  if (langEl) {
    langEl.onchange = (e) => {
      state.locale = e.target.value;
      persist();
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  }

  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    themeBtn.onclick = () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      persist();
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  }

  const backBtn = document.getElementById('btn-back-trips');
  if (backBtn) {
    backBtn.onclick = () => {
      activeTab = 'trips';
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.onclick = () => {
      if (btn.disabled) return;
      activeTab = btn.dataset.tab;
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  });
}

function bindScreenEvents() {
  const trip = getActiveTrip();

  const fabGroup = document.getElementById('fab-new-group');
  if (fabGroup) fabGroup.onclick = openCreateGroupModal;

  const emptyNewBtn = document.getElementById('btn-empty-new-group');
  if (emptyNewBtn) emptyNewBtn.onclick = openCreateGroupModal;

  const sampleBtn = document.getElementById('btn-load-sample');
  if (sampleBtn) {
    sampleBtn.onclick = () => {
      const sample = createSampleTrip(state.locale);
      state.trips.unshift(sample);
      activeTripId = sample.id;
      activeTab = 'expenses';
      persist();
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  }

  document.querySelectorAll('[data-trip-id]').forEach((card) => {
    card.onclick = () => {
      activeTripId = card.dataset.tripId;
      activeTab = 'expenses';
      render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    };
  });

  const fabExp = document.getElementById('fab-new-expense');
  if (fabExp && trip) fabExp.onclick = () => openExpenseModal(trip, null);

  document.querySelectorAll('[data-expense-id]').forEach((row) => {
    row.onclick = () => {
      if (!trip) return;
      const exp = trip.expenses.find((e) => e.id === row.dataset.expenseId);
      if (exp) openExpenseModal(trip, exp);
    };
  });

  // Settle Up actions
  if (trip && activeTab === 'settle') {
    const ledger = computeTripLedger(trip);

    document.querySelectorAll('[data-settle-idx]').forEach((btn) => {
      btn.onclick = () => {
        const tr = ledger.transfers[Number(btn.dataset.settleIdx)];
        if (!tr) return;
        trip.settlements.push({
          id: generateId('pay'),
          fromId: tr.fromId,
          toId: tr.toId,
          amountCents: tr.amountCents,
          date: new Date().toISOString().slice(0, 10),
        });
        persist();
        const updated = computeTripLedger(trip);
        if (updated.isSettled) {
          // Positive milestone: trigger policy-compliant In-App Review + soft delayed interstitial
          triggerPlayInAppReviewIfEligible();
          showSoftInterstitial('trip_settled_interstitial');
        }
        render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

      };
    });

    document.querySelectorAll('[data-undo-settlement]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.undoSettlement;
        trip.settlements = trip.settlements.filter((p) => p.id !== id);
        persist();
        render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

      };
    });

    const waBtn = document.getElementById('btn-copy-whatsapp');
    if (waBtn) {
      waBtn.onclick = async () => {
        const text = formatWhatsAppSummary(trip, ledger, t, state.locale);
        const ok = await shareOrCopyText(text);
        if (ok) showToast(t('copied_toast'));
      };
    }

    const rewPdfBtn = document.getElementById('btn-reward-pdf');
    if (rewPdfBtn) {
      rewPdfBtn.onclick = async () => {
        const completed = await showRewardedAd('export_pdf_report', renderWebRewardedFallbackModal);
        if (completed) {
          trip.pdfExportUnlocked = true;
          persist();
          showToast(t('ad_unlocked_toast'));
          render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

        }
      };
    }

    const pngBtn = document.getElementById('btn-export-png');
    if (pngBtn) {
      pngBtn.onclick = () => {
        const url = renderReceiptToDataUrl(trip, ledger, t, state.locale);
        const slug = trip.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        downloadDataUrl(url, `splitfair-${slug}-receipt.png`);
      };
    }

    const printBtn = document.getElementById('btn-print-pdf');
    if (printBtn) {
      printBtn.onclick = () => window.print();
    }
  }

  // Summary, Multi-Currency & Backup actions
  if (trip && activeTab === 'summary') {
    const rewMcBtn = document.getElementById('btn-reward-multicurrency');
    if (rewMcBtn) {
      rewMcBtn.onclick = async () => {
        const completed = await showRewardedAd('unlock_multi_currency', renderWebRewardedFallbackModal);
        if (completed) {
          trip.multiCurrencyUnlocked = true;
          persist();
          showToast(t('ad_unlocked_toast'));
          render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

        }
      };
    }

    const saveRateBtn = document.getElementById('btn-save-rate');
    if (saveRateBtn) {
      saveRateBtn.onclick = () => {
        const code = document.getElementById('mc-currency').value;
        const rate = Number(document.getElementById('mc-rate').value);
        if (!Number.isFinite(rate) || rate <= 0) return;
        trip.exchangeRates = { ...(trip.exchangeRates || {}), [code]: rate };
        persist();
        render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

      };
    }

    const rewBackupBtn = document.getElementById('btn-reward-backup');
    if (rewBackupBtn) {
      rewBackupBtn.onclick = async () => {
        const completed = await showRewardedAd('unlock_backup_export', renderWebRewardedFallbackModal);
        if (completed) {
          state.unlockedBackup = true;
          persist();
          showToast(t('ad_unlocked_toast'));
          render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

        }
      };
    }

    const expJsonBtn = document.getElementById('btn-export-json');
    if (expJsonBtn) {
      expJsonBtn.onclick = () => {
        const content = serializeBackup(state);
        downloadTextFile(content, `splitfair-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
      };
    }

    const expCsvBtn = document.getElementById('btn-export-csv');
    if (expCsvBtn) {
      expCsvBtn.onclick = () => {
        const csv = exportTripToCsv(trip);
        const slug = trip.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        downloadTextFile(csv, `splitfair-${slug}.csv`, 'text/csv');
      };
    }

    const impBtn = document.getElementById('btn-import-json');
    const impInput = document.getElementById('import-json-input');
    if (impBtn && impInput) {
      impBtn.onclick = () => impInput.click();
      impInput.onchange = async () => {
        const file = impInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          state = parseBackup(text, state.locale);
          activeTripId = state.trips[0]?.id || null;
          persist();
          showToast(t('import_success'));
          render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

        } catch {
          showToast(t('import_error'));
        }
      };
    }

    const archBtn = document.getElementById('btn-archive-group');
    if (archBtn) {
      archBtn.onclick = () => {
        trip.archived = !trip.archived;
        persist();
        render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

      };
    }

    const delBtn = document.getElementById('btn-delete-group');
    if (delBtn) {
      delBtn.onclick = () => {
        if (!window.confirm(t('confirm_delete_group'))) return;
        state.trips = state.trips.filter((x) => x.id !== trip.id);
        activeTripId = state.trips[0]?.id || null;
        activeTab = 'trips';
        persist();
        render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

      };
    }
  }
}

// Register offline Service Worker (when served over http/https)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Expose deterministic QA hooks for automated verification
window.__splitFairQA = {
  loadSample: (locale) => {
    if (locale) state.locale = locale;
    const sample = createSampleTrip(state.locale);
    state.trips = [sample];
    activeTripId = sample.id;
    activeTab = 'expenses';
    persist();
    render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

    return sample.id;
  },
  setTab: (tab) => {
    activeTab = tab;
    render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

  },
  getState: () => state,
};

render();
// Optional URL preview hook for automated QA & screenshot capture
const _params = new URLSearchParams(window.location.search);
if (_params.get('demo')) {
  window.__splitFairQA.loadSample(_params.get('demo'));
  if (_params.get('tab')) window.__splitFairQA.setTab(_params.get('tab'));
}

