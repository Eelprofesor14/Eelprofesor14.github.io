/**
 * ApiaryLog Pro — Offline Beekeeping Inspection, Varroa %, Queen Marking & Syrup Engine
 */

// International 5-year Queen Marking Color Code (Ending digit of year)
export function getQueenMarkingColor(year) {
  const y = Number(year);
  if (!Number.isFinite(y) || y < 1900) return { code: 'unknown', hex: '#888888', label: 'N/A' };
  const d = Math.abs(Math.trunc(y)) % 10;
  if (d === 1 || d === 6) return { code: 'white', hex: '#F3F4F6', label: 'White (1/6)' };
  if (d === 2 || d === 7) return { code: 'yellow', hex: '#EAB308', label: 'Yellow (2/7)' };
  if (d === 3 || d === 8) return { code: 'red', hex: '#DC2626', label: 'Red (3/8)' };
  if (d === 4 || d === 9) return { code: 'green', hex: '#16A34A', label: 'Green (4/9)' };
  return { code: 'blue', hex: '#2563EB', label: 'Blue (5/0)' };
}

/**
 * Varroa Mite Infestation % Calculator (Alcohol Wash / Sugar Roll)
 * Standard sample size = 300 bees (approx. 1/2 cup)
 */
export function calculateVarroaRate({ mitesCount, beeSampleSize = 300 }) {
  const mites = Number(mitesCount);
  const bees = Number(beeSampleSize);
  if (!(bees > 0) || mites < 0 || !Number.isFinite(mites)) {
    throw new Error('Bee sample size must be positive and mites >= 0');
  }
  const pct = (mites / bees) * 100;
  let status = 'LOW';
  if (pct >= 3.0) status = 'ACTION';
  else if (pct >= 2.0) status = 'WATCH';
  return {
    pct: Number(pct.toFixed(2)),
    status,
  };
}

/**
 * Sugar Syrup Feeding Calculator
 * 1:1 (Spring stimulation) -> equal parts sugar & water by weight
 * 2:1 (Autumn winter stores) -> 2 parts sugar to 1 part water by weight
 */
export function calculateSyrupBatch({ ratio = '1:1', totalWeight = 5, unit = 'kg' }) {
  const w = Number(totalWeight);
  if (!(w > 0)) throw new Error('Total syrup weight must be positive');
  const sugarFrac = ratio === '2:1' ? 2 / 3 : 0.5;
  const sugarWeight = w * sugarFrac;
  const waterWeight = w * (1 - sugarFrac);
  // Approximate final volume (1 kg sugar adds ~0.63 L volume; 1 lb sugar adds ~0.075 gal)
  const volume = unit === 'lb'
    ? (waterWeight / 8.345) + (sugarWeight * 0.075)
    : waterWeight + (sugarWeight * 0.63);

  return {
    ratio,
    sugarWeight: Number(sugarWeight.toFixed(2)),
    waterWeight: Number(waterWeight.toFixed(2)),
    estVolume: Number(volume.toFixed(2)),
    volUnit: unit === 'lb' ? 'gal' : 'L',
  };
}

/**
 * Summarize Apiaries, Hives, Inspections & Honey Harvest Yield
 */
export function summarizeApiary({ hives = [], inspections = [], harvests = [] }) {
  const activeHives = hives.filter((h) => h.status !== 'lost');
  const queenlessCount = activeHives.filter((h) => h.queenStatus === 'queenless').length;
  const totalHoney = harvests.reduce((acc, h) => acc + (Number(h.weight) || 0), 0);
  const avgPerHive = activeHives.length > 0 ? totalHoney / activeHives.length : 0;

  // Latest Varroa alert per hive
  const latestByHive = new Map();
  for (const ins of inspections) {
    const prev = latestByHive.get(ins.hiveId);
    if (!prev || ins.date > prev.date) latestByHive.set(ins.hiveId, ins);
  }
  let highVarroaHives = 0;
  for (const ins of latestByHive.values()) {
    if (typeof ins.varroaPct === 'number' && ins.varroaPct >= 2.0) highVarroaHives += 1;
  }

  return {
    totalHives: activeHives.length,
    queenlessCount,
    highVarroaHives,
    totalHoney: Number(totalHoney.toFixed(1)),
    avgPerHive: Number(avgPerHive.toFixed(1)),
  };
}

/**
 * Apis mellifera Queen-Rearing / Split Biological Timeline
 * Given an ISO date (YYYY-MM-DD) for Day 0 (Egg / Split), returns exact milestone dates.
 */
export function calculateQueenTimeline(startIsoDate) {
  const base = new Date(`${startIsoDate}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) throw new Error('Invalid start date');
  const addDays = (d) => new Date(base.getTime() + d * 86400_000).toISOString().slice(0, 10);
  return {
    day0Egg: addDays(0),
    day4Graft: addDays(4),
    day9Capped: addDays(9),
    day16Emerge: addDays(16),
    day23Mating: addDays(23),
    day28CheckEggs: addDays(28),
  };
}

export const TREATMENT_WITHDRAWAL_DAYS = {
  None: 0,
  'Oxalic Acid': 0,
  'Formic Acid': 14,
  Thymol: 14,
  Amitraz: 42,
};

/**
 * Returns honey-super withdrawal end date & remaining days for a treatment inspection.
 */
export function getTreatmentWithdrawal({ treatment = 'None', dateIso, todayIso }) {
  const waitDays = TREATMENT_WITHDRAWAL_DAYS[treatment] ?? 0;
  if (waitDays <= 0 || !dateIso) return { active: false, waitDays: 0, safeDate: dateIso || '', daysLeft: 0 };
  const start = new Date(`${dateIso}T12:00:00Z`);
  const today = new Date(`${(todayIso || new Date().toISOString().slice(0, 10))}T12:00:00Z`);
  const safe = new Date(start.getTime() + waitDays * 86400_000);
  const daysLeft = Math.ceil((safe.getTime() - today.getTime()) / 86400_000);
  return {
    active: daysLeft > 0,
    waitDays,
    safeDate: safe.toISOString().slice(0, 10),
    daysLeft: Math.max(0, daysLeft),
  };
}

/**
 * Honey Moisture Fermentation Risk Evaluator (Refractometer %)
 * <= 17.5%: SAFE | 17.6% - 18.6%: BORDERLINE | > 18.6%: RISK
 */
export function evaluateHoneyMoisture(moisturePct) {
  const m = Number(moisturePct);
  if (!(m > 0 && m < 40)) throw new Error('Moisture % must be between 0 and 40');
  if (m <= 17.5) return { status: 'SAFE', label: 'Safe Storage' };
  if (m <= 18.6) return { status: 'BORDERLINE', label: 'Dehumidify / Cool' };
  return { status: 'RISK', label: 'Ferment Risk' };
}

/**
 * Composite Hive Health Score (0-100) + Overdue Inspection Check (>10 days)
 */
export function evaluateHiveHealth({ hive, latestInspection, todayIso, overdueThresholdDays = 10 }) {
  let score = 100;
  if (hive.queenStatus === 'queenless') score -= 35;
  else if (hive.queenStatus === 'virgin') score -= 10;

  let daysSince = null;
  let overdue = false;
  if (latestInspection) {
    if (latestInspection.brood < 4) score -= (4 - latestInspection.brood) * 10;
    if (latestInspection.varroaPct >= 3.0) score -= 35;
    else if (latestInspection.varroaPct >= 2.0) score -= 18;
    const t0 = new Date(`${latestInspection.date}T12:00:00Z`).getTime();
    const t1 = new Date(`${(todayIso || new Date().toISOString().slice(0, 10))}T12:00:00Z`).getTime();
    daysSince = Math.max(0, Math.floor((t1 - t0) / 86400_000));
    overdue = daysSince > overdueThresholdDays;
    if (overdue) score -= 10;
  } else {
    overdue = true;
    score -= 10;
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    daysSince,
    overdue,
  };
}
