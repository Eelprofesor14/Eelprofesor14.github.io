/**
 * SplitFair — Atomic Versioned Local Storage, Backup JSON & CSV Export
 */

import { fromCents, resolveExpenseSplits } from './ledger.js';

export const STORAGE_KEY = 'splitfair_state_v1';
export const SCHEMA_VERSION = 1;

export function generateId(prefix = 'id') {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rnd}`;
}

export function createInitialState(locale = 'en-US') {
  return {
    schemaVersion: SCHEMA_VERSION,
    locale,
    theme: 'light',
    unlockedBackup: false,
    trips: [],
  };
}

/**
 * Validate and migrate persisted state safely.
 */
export function migrateState(raw, fallbackLocale = 'en-US') {
  if (!raw || typeof raw !== 'object') {
    return createInitialState(fallbackLocale);
  }
  const state = {
    schemaVersion: SCHEMA_VERSION,
    locale: typeof raw.locale === 'string' ? raw.locale : fallbackLocale,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    unlockedBackup: Boolean(raw.unlockedBackup),
    trips: Array.isArray(raw.trips) ? raw.trips.map(sanitizeTrip).filter(Boolean) : [],
  };
  return state;
}

function sanitizeTrip(t) {
  if (!t || typeof t !== 'object' || !t.id || !t.name) return null;
  return {
    id: String(t.id),
    name: String(t.name),
    template: t.template || 'trip',
    currency: t.currency || 'USD',
    archived: Boolean(t.archived),
    createdAt: t.createdAt || new Date().toISOString(),
    multiCurrencyUnlocked: Boolean(t.multiCurrencyUnlocked),
    pdfExportUnlocked: Boolean(t.pdfExportUnlocked),
    exchangeRates: t.exchangeRates && typeof t.exchangeRates === 'object' ? { ...t.exchangeRates } : {},
    members: Array.isArray(t.members)
      ? t.members.filter((m) => m && m.id && m.name).map((m) => ({ id: String(m.id), name: String(m.name) }))
      : [],
    expenses: Array.isArray(t.expenses) ? t.expenses : [],
    settlements: Array.isArray(t.settlements) ? t.settlements : [],
  };
}

export function loadState(fallbackLocale = 'en-US') {
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (!rawStr) return createInitialState(fallbackLocale);
    const parsed = JSON.parse(rawStr);
    return migrateState(parsed, fallbackLocale);
  } catch {
    return createInitialState(fallbackLocale);
  }
}

export function saveState(state) {
  try {
    const payload = JSON.stringify({
      ...state,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    });
    window.localStorage.setItem(STORAGE_KEY, payload);
    return true;
  } catch {
    return false;
  }
}

/**
 * Serialize full backup JSON with validation header.
 */
export function serializeBackup(state) {
  return JSON.stringify(
    {
      app: 'SplitFair',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

/**
 * Parse and validate an imported backup JSON string.
 */
export function parseBackup(jsonString, fallbackLocale = 'en-US') {
  const parsed = JSON.parse(jsonString);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON structure');
  }
  const source = parsed.app === 'SplitFair' && parsed.data ? parsed.data : parsed;
  if (!Array.isArray(source.trips)) {
    throw new Error('Missing trips array in backup');
  }
  return migrateState(source, fallbackLocale);
}

/**
 * Export a single trip's expenses to clean RFC-4180 CSV.
 */
export function exportTripToCsv(trip) {
  const memberMap = Object.fromEntries(trip.members.map((m) => [m.id, m.name]));
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = [
    'Date',
    'Description',
    'Category',
    'Paid By',
    'Original Amount',
    'Currency',
    `Amount (${trip.currency})`,
    'Split Mode',
    'Participants',
    'Note',
  ];
  const rows = [header.map(esc).join(',')];

  for (const exp of trip.expenses || []) {
    const { baseTotalCents } = resolveExpenseSplits(exp, trip.currency, trip.exchangeRates || {});
    const partNames = (exp.participants || []).map((id) => memberMap[id] || id).join('; ');
    rows.push(
      [
        exp.date || '',
        exp.description || '',
        exp.category || 'other',
        memberMap[exp.payerId] || exp.payerId,
        fromCents(exp.amountCents).toFixed(2),
        exp.currency || trip.currency,
        fromCents(baseTotalCents).toFixed(2),
        exp.splitMode || 'equal',
        partNames,
        exp.note || '',
      ]
        .map(esc)
        .join(',')
    );
  }
  return rows.join('\n');
}

/**
 * Build a realistic sample trip for quick exploration / QA / store screenshots.
 */
export function createSampleTrip(locale = 'en-US') {
  const isEs = locale.startsWith('es');
  const isPt = locale.startsWith('pt');
  const m1 = { id: 'm_1', name: isEs ? 'Sofía' : isPt ? 'Clara' : 'Maya' };
  const m2 = { id: 'm_2', name: isEs ? 'Mateo' : isPt ? 'Lucas' : 'Liam' };
  const m3 = { id: 'm_3', name: isEs ? 'Camila' : isPt ? 'Beatriz' : 'Noah' };
  const m4 = { id: 'm_4', name: isEs ? 'Tomás' : isPt ? 'Rafael' : 'Chloe' };

  return {
    id: generateId('trip'),
    name: isEs ? 'Escapada Bariloche' : isPt ? 'Feriado em Paraty' : 'Amalfi Weekend',
    template: 'trip',
    currency: isEs ? 'ARS' : isPt ? 'BRL' : 'USD',
    archived: false,
    createdAt: '2026-12-24T14:00:00.000Z',
    multiCurrencyUnlocked: false,
    pdfExportUnlocked: false,
    exchangeRates: isEs ? { USD: 1200 } : isPt ? { USD: 5.8 } : { EUR: 1.08 },
    members: [m1, m2, m3, m4],
    expenses: [
      {
        id: generateId('exp'),
        description: isEs ? 'Cabaña 3 noches' : isPt ? 'Pousada 3 noites' : 'Cliffside Villa (3 nights)',
        amountCents: isEs ? 24000000 : isPt ? 180000 : 72000,
        currency: isEs ? 'ARS' : isPt ? 'BRL' : 'USD',
        payerId: m1.id,
        category: 'lodging',
        date: '2026-12-24',
        splitMode: 'equal',
        participants: [m1.id, m2.id, m3.id, m4.id],
        splitValues: {},
        note: '',
      },
      {
        id: generateId('exp'),
        description: isEs ? 'Supermercado y bebidas' : isPt ? 'Supermercado e bebidas' : 'Market & Groceries',
        amountCents: isEs ? 6840000 : isPt ? 42000 : 14850,
        currency: isEs ? 'ARS' : isPt ? 'BRL' : 'USD',
        payerId: m2.id,
        category: 'groceries',
        date: '2026-12-25',
        splitMode: 'equal',
        participants: [m1.id, m2.id, m3.id, m4.id],
        splitValues: {},
        note: '',
      },
      {
        id: generateId('exp'),
        description: isEs ? 'Nafta y peajes ruta' : isPt ? 'Combustível e pedágio' : 'Rental Car & Fuel',
        amountCents: isEs ? 5400000 : isPt ? 31000 : 11200,
        currency: isEs ? 'ARS' : isPt ? 'BRL' : 'USD',
        payerId: m3.id,
        category: 'transport',
        date: '2026-12-25',
        splitMode: 'equal',
        participants: [m1.id, m2.id, m3.id, m4.id],
        splitValues: {},
        note: '',
      },
      {
        id: generateId('exp'),
        description: isEs ? 'Cena parrilla centro' : isPt ? 'Jantar no centro histórico' : 'Trattoria Dinner',
        amountCents: isEs ? 9200000 : isPt ? 48000 : 18600,
        currency: isEs ? 'ARS' : isPt ? 'BRL' : 'USD',
        payerId: m1.id,
        category: 'food',
        date: '2026-12-26',
        splitMode: 'shares',
        participants: [m1.id, m2.id, m3.id, m4.id],
        splitValues: { [m1.id]: 1, [m2.id]: 2, [m3.id]: 1, [m4.id]: 1 },
        note: isEs ? 'Mateo pidió vino extra' : isPt ? 'Lucas pediu vinho extra' : 'Liam ordered wine pairing',
      },
      {
        id: generateId('exp'),
        description: isEs ? 'Excursión lago en kayak' : isPt ? 'Passeio de escuna' : 'Boat Tour Tickets',
        amountCents: isEs ? 6000000 : isPt ? 36000 : 12000,
        currency: isEs ? 'ARS' : isPt ? 'BRL' : 'USD',
        payerId: m4.id,
        category: 'activities',
        date: '2026-12-26',
        splitMode: 'equal',
        participants: [m1.id, m3.id, m4.id],
        splitValues: {},
        note: '',
      },
    ],
    settlements: [],
  };
}
