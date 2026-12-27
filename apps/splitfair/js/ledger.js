/**
 * SplitFair — Integer-Cent Financial & Debt Simplification Engine
 * All monetary arithmetic is performed strictly in integer minor units (cents)
 * to eliminate IEEE-754 floating-point drift.
 */

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
  ARS: { code: 'ARS', symbol: '$', name: 'Peso Argentino', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
  BRL: { code: 'BRL', symbol: 'R$', name: 'Real Brasileiro', decimals: 2 },
  MXN: { code: 'MXN', symbol: '$', name: 'Peso Mexicano', decimals: 2 },
  CLP: { code: 'CLP', symbol: '$', name: 'Peso Chileno', decimals: 0 },
  COP: { code: 'COP', symbol: '$', name: 'Peso Colombiano', decimals: 0 },
  UYU: { code: 'UYU', symbol: '$U', name: 'Peso Uruguayo', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimals: 0 },
};

export const CATEGORIES = [
  'food',
  'transport',
  'lodging',
  'groceries',
  'activities',
  'other',
];

/**
 * Convert a decimal amount (or string) to integer cents.
 */
export function toCents(amount) {
  if (typeof amount === 'string') {
    const normalized = amount.trim().replace(/,/g, '.');
    const parsed = Number.parseFloat(normalized);
    if (!Number.isFinite(parsed)) return 0;
    return Math.round(parsed * 100);
  }
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

/**
 * Convert integer cents back to decimal number.
 */
export function fromCents(cents) {
  return Math.round(cents) / 100;
}

/**
 * Format integer cents cleanly with tabular-friendly numerals.
 */
export function formatMoney(cents, currencyCode = 'USD', locale = 'en-US') {
  const info = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const amount = fromCents(cents);
  const absVal = Math.abs(amount);
  const sign = cents < 0 ? '-' : '';
  try {
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: info.decimals,
      maximumFractionDigits: info.decimals,
    }).format(absVal);
    return `${sign}${info.symbol}${formatted}`;
  } catch {
    return `${sign}${info.symbol}${absVal.toFixed(info.decimals)}`;
  }
}

/**
 * Largest-remainder (Hamilton) integer allocator.
 * Guarantees sum(allocated) === totalCents with zero floating-point loss.
 * Ties are broken deterministically by participant order.
 */
export function allocateByWeights(totalCents, entries) {
  const total = Math.round(totalCents);
  const valid = entries.filter((e) => e.weight > 0);
  if (valid.length === 0) {
    throw new Error('At least one participant must have a positive weight');
  }
  const weightSum = valid.reduce((acc, e) => acc + e.weight, 0);
  if (weightSum <= 0) {
    throw new Error('Total weight must be greater than zero');
  }

  const shares = valid.map((e, index) => {
    const exact = (total * e.weight) / weightSum;
    const base = Math.floor(exact);
    return {
      memberId: e.memberId,
      index,
      base,
      remainder: exact - base,
    };
  });

  let remainderCents = total - shares.reduce((acc, s) => acc + s.base, 0);
  const ranked = [...shares].sort((a, b) => {
    if (Math.abs(b.remainder - a.remainder) > 1e-12) {
      return b.remainder - a.remainder;
    }
    return a.index - b.index;
  });

  for (let i = 0; i < remainderCents; i++) {
    ranked[i % ranked.length].base += 1;
  }

  const result = {};
  for (const s of shares) {
    result[s.memberId] = s.base;
  }
  return result;
}

/**
 * Mode 1: Equal split across selected participants.
 * E.g. 10000 cents across 3 -> 3334, 3333, 3333.
 */
export function allocateEqual(totalCents, memberIds) {
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    throw new Error('Select at least one participant');
  }
  return allocateByWeights(
    totalCents,
    memberIds.map((memberId) => ({ memberId, weight: 1 }))
  );
}

/**
 * Mode 2: Exact amounts per participant (in cents).
 * Validates exact cent-for-cent match with totalCents.
 */
export function allocateExact(totalCents, exactCentsMap) {
  const total = Math.round(totalCents);
  const result = {};
  let sum = 0;
  for (const [memberId, val] of Object.entries(exactCentsMap)) {
    const c = Math.round(Number(val) || 0);
    if (c < 0) throw new Error('Exact amounts cannot be negative');
    if (c > 0) {
      result[memberId] = c;
      sum += c;
    }
  }
  if (sum !== total) {
    throw new Error(`Exact split mismatch: sum=${sum}, expected=${total}`);
  }
  return result;
}

/**
 * Mode 3: Percentage split.
 * Validates percentages sum to 100.00% (within 0.01% tolerance).
 */
export function allocatePercentages(totalCents, percentMap) {
  const entries = [];
  let sumPct = 0;
  for (const [memberId, pct] of Object.entries(percentMap)) {
    const v = Number(pct) || 0;
    if (v < 0) throw new Error('Percentages cannot be negative');
    if (v > 0) {
      entries.push({ memberId, weight: v });
      sumPct += v;
    }
  }
  if (Math.abs(sumPct - 100) > 0.01) {
    throw new Error(`Percentages must total 100% (got ${sumPct.toFixed(2)}%)`);
  }
  return allocateByWeights(totalCents, entries);
}

/**
 * Mode 4: Custom shares / weights (e.g. couple=2, single=1).
 */
export function allocateShares(totalCents, sharesMap) {
  const entries = [];
  for (const [memberId, w] of Object.entries(sharesMap)) {
    const v = Number(w) || 0;
    if (v < 0) throw new Error('Shares cannot be negative');
    if (v > 0) {
      entries.push({ memberId, weight: v });
    }
  }
  return allocateByWeights(totalCents, entries);
}

/**
 * Convert an expense amount in foreign currency to trip base currency cents.
 * exchangeRates maps currencyCode -> how many baseCurrency units equal 1 unit of currencyCode.
 * Example: baseCurrency='ARS', exchangeRates={ USD: 1200 } => $10 USD = 12,000 ARS.
 */
export function convertToBaseCents(amountCents, expenseCurrency, baseCurrency, exchangeRates = {}) {
  if (!expenseCurrency || expenseCurrency === baseCurrency) {
    return Math.round(amountCents);
  }
  const rate = Number(exchangeRates[expenseCurrency]);
  if (!Number.isFinite(rate) || rate <= 0) {
    return Math.round(amountCents);
  }
  return Math.round(amountCents * rate);
}

/**
 * Resolve per-member owed cents for a single expense in trip base currency.
 */
export function resolveExpenseSplits(expense, baseCurrency, exchangeRates = {}) {
  const baseTotalCents = convertToBaseCents(
    expense.amountCents,
    expense.currency || baseCurrency,
    baseCurrency,
    exchangeRates
  );

  const mode = expense.splitMode || 'equal';
  if (mode === 'equal') {
    return {
      baseTotalCents,
      shares: allocateEqual(baseTotalCents, expense.participants),
    };
  }
  if (mode === 'exact') {
    // Convert each exact amount if foreign currency
    const rawExact = expense.splitValues || {};
    if (expense.currency && expense.currency !== baseCurrency && exchangeRates[expense.currency] > 0) {
      const entries = Object.entries(rawExact)
        .filter(([, v]) => Number(v) > 0)
        .map(([memberId, v]) => ({ memberId, weight: Number(v) }));
      return {
        baseTotalCents,
        shares: allocateByWeights(baseTotalCents, entries),
      };
    }
    return {
      baseTotalCents,
      shares: allocateExact(baseTotalCents, rawExact),
    };
  }
  if (mode === 'percent') {
    return {
      baseTotalCents,
      shares: allocatePercentages(baseTotalCents, expense.splitValues || {}),
    };
  }
  if (mode === 'shares') {
    return {
      baseTotalCents,
      shares: allocateShares(baseTotalCents, expense.splitValues || {}),
    };
  }
  return {
    baseTotalCents,
    shares: allocateEqual(baseTotalCents, expense.participants),
  };
}

/**
 * Compute full financial ledger for a trip:
 * - totalSpentCents
 * - perMember: { [id]: { id, name, paidCents, owedCents, settledOutCents, settledInCents, netCents } }
 * - categoryTotals: { [category]: cents }
 * - transfers: minimum greedy settlement transfers [{ fromId, toId, amountCents }]
 * - isSettled: boolean
 */
export function computeTripLedger(trip) {
  const perMember = {};
  for (const m of trip.members) {
    perMember[m.id] = {
      id: m.id,
      name: m.name,
      paidCents: 0,
      owedCents: 0,
      settledOutCents: 0,
      settledInCents: 0,
      netCents: 0,
    };
  }

  const categoryTotals = {};
  for (const cat of CATEGORIES) {
    categoryTotals[cat] = 0;
  }

  let totalSpentCents = 0;
  const baseCurrency = trip.currency || 'USD';
  const rates = trip.exchangeRates || {};

  for (const exp of trip.expenses || []) {
    if (!perMember[exp.payerId]) continue;
    const { baseTotalCents, shares } = resolveExpenseSplits(exp, baseCurrency, rates);
    totalSpentCents += baseTotalCents;

    const cat = CATEGORIES.includes(exp.category) ? exp.category : 'other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + baseTotalCents;

    perMember[exp.payerId].paidCents += baseTotalCents;
    for (const [memberId, shareCents] of Object.entries(shares)) {
      if (perMember[memberId]) {
        perMember[memberId].owedCents += shareCents;
      }
    }
  }

  for (const pay of trip.settlements || []) {
    if (perMember[pay.fromId] && perMember[pay.toId]) {
      const c = Math.round(pay.amountCents);
      perMember[pay.fromId].settledOutCents += c;
      perMember[pay.toId].settledInCents += c;
    }
  }

  let checksum = 0;
  for (const entry of Object.values(perMember)) {
    // Positive netCents means others owe this member.
    // Negative netCents means this member owes others.
    entry.netCents =
      entry.paidCents -
      entry.owedCents +
      entry.settledOutCents -
      entry.settledInCents;
    checksum += entry.netCents;
  }

  if (checksum !== 0) {
    throw new Error(`Ledger invariant violated: net balance checksum is ${checksum}`);
  }

  const transfers = simplifyDebts(Object.values(perMember));
  const isSettled = (trip.expenses || []).length > 0 && transfers.length === 0;

  return {
    totalSpentCents,
    perMember,
    categoryTotals,
    transfers,
    isSettled,
    checksum,
  };
}

/**
 * Greedy minimum-transfer debt simplification.
 * Matches largest debtor with largest creditor at each step.
 */
export function simplifyDebts(memberLedgers) {
  const debtors = [];
  const creditors = [];

  for (const m of memberLedgers) {
    if (m.netCents < 0) {
      debtors.push({ id: m.id, name: m.name, remaining: -m.netCents });
    } else if (m.netCents > 0) {
      creditors.push({ id: m.id, name: m.name, remaining: m.netCents });
    }
  }

  // Deterministic descending sort by amount, then id
  const sortDesc = (a, b) => (b.remaining !== a.remaining ? b.remaining - a.remaining : a.id.localeCompare(b.id));
  debtors.sort(sortDesc);
  creditors.sort(sortDesc);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const settleAmount = Math.min(debtor.remaining, creditor.remaining);

    if (settleAmount > 0) {
      transfers.push({
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amountCents: settleAmount,
      });
    }

    debtor.remaining -= settleAmount;
    creditor.remaining -= settleAmount;

    if (debtor.remaining === 0) i++;
    if (creditor.remaining === 0) j++;
  }

  return transfers;
}

/**
 * Generate a clean, human-readable WhatsApp summary (100% free feature).
 */
export function formatWhatsAppSummary(trip, ledger, t, locale = 'en-US') {
  const lines = [];
  const cur = trip.currency || 'USD';
  lines.push(`*${trip.name}* — ${t('wa_header')}`);
  lines.push(`${t('wa_total')}: ${formatMoney(ledger.totalSpentCents, cur, locale)} (${(trip.expenses || []).length} ${t('expenses_count_label')})`);
  lines.push('');

  if (ledger.transfers.length === 0) {
    lines.push(t('wa_all_settled'));
  } else {
    lines.push(`*${t('wa_transfers_title')}:*`);
    for (const tr of ledger.transfers) {
      lines.push(`• ${tr.fromName} → ${tr.toName}: *${formatMoney(tr.amountCents, cur, locale)}*`);
    }
  }

  lines.push('');
  lines.push(`*${t('wa_balances_title')}:*`);
  for (const m of Object.values(ledger.perMember)) {
    const paid = formatMoney(m.paidCents, cur, locale);
    const share = formatMoney(m.owedCents, cur, locale);
    lines.push(`• ${m.name}: ${t('paid_short')} ${paid} | ${t('share_short')} ${share}`);
  }

  lines.push('');
  lines.push(`— SplitFair (${t('wa_footer')})`);
  return lines.join('\n');
}
