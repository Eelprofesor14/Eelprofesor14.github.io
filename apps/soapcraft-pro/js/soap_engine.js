/**
 * SoapCraft Pro — Offline Cold-Process & Hot-Process Saponification Engine
 * Verified NaOH/KOH SAP values and fatty acid profiles for 20 artisan soapmaking oils.
 */

export const OILS = [
  { id: 'olive', name: 'Olive Oil', sapNaoh: 0.135, sapKoh: 0.190, iodine: 85, ins: 105, fa: { lauric: 0, myristic: 0, palmitic: 14, stearic: 3, ricinoleic: 0, oleic: 69, linoleic: 12, linolenic: 1 } },
  { id: 'coconut_76', name: 'Coconut Oil (76°)', sapNaoh: 0.183, sapKoh: 0.257, iodine: 10, ins: 258, fa: { lauric: 48, myristic: 19, palmitic: 9, stearic: 3, ricinoleic: 0, oleic: 8, linoleic: 2, linolenic: 0 } },
  { id: 'palm', name: 'Palm Oil (RSPO)', sapNaoh: 0.142, sapKoh: 0.199, iodine: 53, ins: 145, fa: { lauric: 0, myristic: 1, palmitic: 44, stearic: 5, ricinoleic: 0, oleic: 39, linoleic: 10, linolenic: 0 } },
  { id: 'shea', name: 'Shea Butter', sapNaoh: 0.128, sapKoh: 0.179, iodine: 59, ins: 116, fa: { lauric: 0, myristic: 0, palmitic: 5, stearic: 40, ricinoleic: 0, oleic: 48, linoleic: 6, linolenic: 0 } },
  { id: 'castor', name: 'Castor Oil', sapNaoh: 0.128, sapKoh: 0.180, iodine: 86, ins: 95, fa: { lauric: 0, myristic: 0, palmitic: 1, stearic: 1, ricinoleic: 90, oleic: 4, linoleic: 4, linolenic: 0 } },
  { id: 'cocoa', name: 'Cocoa Butter', sapNaoh: 0.137, sapKoh: 0.193, iodine: 37, ins: 157, fa: { lauric: 0, myristic: 0, palmitic: 28, stearic: 33, ricinoleic: 0, oleic: 35, linoleic: 3, linolenic: 0 } },
  { id: 'sweet_almond', name: 'Sweet Almond Oil', sapNaoh: 0.139, sapKoh: 0.195, iodine: 99, ins: 97, fa: { lauric: 0, myristic: 0, palmitic: 7, stearic: 2, ricinoleic: 0, oleic: 71, linoleic: 18, linolenic: 0 } },
  { id: 'avocado', name: 'Avocado Oil', sapNaoh: 0.133, sapKoh: 0.187, iodine: 86, ins: 99, fa: { lauric: 0, myristic: 0, palmitic: 20, stearic: 2, ricinoleic: 0, oleic: 58, linoleic: 12, linolenic: 1 } },
  { id: 'sunflower_ho', name: 'Sunflower Oil (High Oleic)', sapNaoh: 0.135, sapKoh: 0.189, iodine: 83, ins: 106, fa: { lauric: 0, myristic: 0, palmitic: 3, stearic: 4, ricinoleic: 0, oleic: 83, linoleic: 4, linolenic: 1 } },
  { id: 'rice_bran', name: 'Rice Bran Oil', sapNaoh: 0.128, sapKoh: 0.180, iodine: 110, ins: 70, fa: { lauric: 0, myristic: 1, palmitic: 22, stearic: 3, ricinoleic: 0, oleic: 38, linoleic: 34, linolenic: 2 } },
  { id: 'mango', name: 'Mango Butter', sapNaoh: 0.136, sapKoh: 0.191, iodine: 45, ins: 146, fa: { lauric: 0, myristic: 0, palmitic: 7, stearic: 42, ricinoleic: 0, oleic: 45, linoleic: 3, linolenic: 0 } },
  { id: 'babassu', name: 'Babassu Oil', sapNaoh: 0.175, sapKoh: 0.245, iodine: 15, ins: 230, fa: { lauric: 50, myristic: 20, palmitic: 11, stearic: 4, ricinoleic: 0, oleic: 10, linoleic: 0, linolenic: 0 } },
  { id: 'jojoba', name: 'Jojoba Oil', sapNaoh: 0.066, sapKoh: 0.092, iodine: 83, ins: 11, fa: { lauric: 0, myristic: 0, palmitic: 2, stearic: 0, ricinoleic: 0, oleic: 12, linoleic: 0, linolenic: 0 } },
  { id: 'hemp', name: 'Hemp Seed Oil', sapNaoh: 0.137, sapKoh: 0.193, iodine: 165, ins: 39, fa: { lauric: 0, myristic: 0, palmitic: 6, stearic: 2, ricinoleic: 0, oleic: 12, linoleic: 57, linolenic: 21 } },
  { id: 'beeswax', name: 'Beeswax', sapNaoh: 0.067, sapKoh: 0.094, iodine: 10, ins: 84, fa: { lauric: 0, myristic: 0, palmitic: 0, stearic: 0, ricinoleic: 0, oleic: 0, linoleic: 0, linolenic: 0 } },
  { id: 'tallow_beef', name: 'Beef Tallow', sapNaoh: 0.143, sapKoh: 0.200, iodine: 45, ins: 147, fa: { lauric: 2, myristic: 6, palmitic: 28, stearic: 22, ricinoleic: 0, oleic: 36, linoleic: 3, linolenic: 1 } },
  { id: 'lard', name: 'Lard (Pork)', sapNaoh: 0.141, sapKoh: 0.198, iodine: 57, ins: 139, fa: { lauric: 0, myristic: 1, palmitic: 28, stearic: 13, ricinoleic: 0, oleic: 46, linoleic: 6, linolenic: 0 } },
  { id: 'hazelnut', name: 'Hazelnut Oil', sapNaoh: 0.139, sapKoh: 0.195, iodine: 97, ins: 94, fa: { lauric: 0, myristic: 0, palmitic: 5, stearic: 3, ricinoleic: 0, oleic: 75, linoleic: 10, linolenic: 0 } },
  { id: 'apricot', name: 'Apricot Kernel Oil', sapNaoh: 0.139, sapKoh: 0.195, iodine: 100, ins: 91, fa: { lauric: 0, myristic: 0, palmitic: 6, stearic: 0, ricinoleic: 0, oleic: 66, linoleic: 27, linolenic: 0 } },
  { id: 'grapeseed', name: 'Grapeseed Oil', sapNaoh: 0.129, sapKoh: 0.181, iodine: 131, ins: 66, fa: { lauric: 0, myristic: 0, palmitic: 8, stearic: 4, ricinoleic: 0, oleic: 20, linoleic: 68, linolenic: 0 } },
];

export const STARTER_RECIPES = [
  {
    id: 'balanced_everyday',
    name: 'Balanced Everyday Bar',
    lyeType: 'NaOH',
    superfatPct: 5,
    waterLyeRatio: 2.0,
    fragrancePct: 3.0,
    totalOilWeight: 1000,
    oils: [
      { id: 'olive', pct: 40 },
      { id: 'coconut_76', pct: 25 },
      { id: 'palm', pct: 25 },
      { id: 'shea', pct: 5 },
      { id: 'castor', pct: 5 },
    ],
  },
  {
    id: 'bastille_gentle',
    name: 'Gentle Bastille 70/30',
    lyeType: 'NaOH',
    superfatPct: 6,
    waterLyeRatio: 1.8,
    fragrancePct: 2.5,
    totalOilWeight: 1000,
    oils: [
      { id: 'olive', pct: 70 },
      { id: 'coconut_76', pct: 20 },
      { id: 'castor', pct: 10 },
    ],
  },
  {
    id: 'shea_luxury',
    name: 'Shea & Cocoa Conditioning',
    lyeType: 'NaOH',
    superfatPct: 7,
    waterLyeRatio: 2.0,
    fragrancePct: 3.0,
    totalOilWeight: 1000,
    oils: [
      { id: 'olive', pct: 45 },
      { id: 'coconut_76', pct: 20 },
      { id: 'shea', pct: 18 },
      { id: 'cocoa', pct: 10 },
      { id: 'castor', pct: 7 },
    ],
  },
  {
    id: 'liquid_castile',
    name: 'Liquid Castile (KOH 90%)',
    lyeType: 'KOH',
    kohPurityPct: 90,
    superfatPct: 3,
    waterLyeRatio: 3.0,
    fragrancePct: 2.0,
    totalOilWeight: 1000,
    oils: [
      { id: 'olive', pct: 75 },
      { id: 'coconut_76', pct: 15 },
      { id: 'castor', pct: 10 },
    ],
  },
];

export const QUALITY_RANGES = {
  hardness: [29, 54],
  cleansing: [12, 22],
  conditioning: [44, 69],
  bubbly: [14, 46],
  creamy: [16, 48],
  iodine: [41, 70],
  ins: [136, 165],
};

/**
 * Calculate complete saponification recipe (lye, water, fragrance, batch weight, fatty acid qualities).
 * Input oils: [{ id, weight }] (in g or oz — equations are strictly mass-ratio invariant).
 */
export function calculateSoapBatch({
  oils = [],
  lyeType = 'NaOH',
  kohPurityPct = 90,
  superfatPct = 5,
  waterLyeRatio = 2.0,
  fragrancePct = 3.0,
}) {
  if (!Array.isArray(oils) || oils.length === 0) {
    throw new Error('Add at least one oil with positive weight');
  }
  if (superfatPct < 0 || superfatPct > 25) {
    throw new Error('Superfat must be between 0% and 25%');
  }
  if (!(waterLyeRatio >= 1.0 && waterLyeRatio <= 5.0)) {
    throw new Error('Water:Lye ratio must be between 1.0 and 5.0');
  }

  let totalOilWeight = 0;
  let rawLye = 0;
  const resolved = [];

  for (const item of oils) {
    const w = Number(item.weight);
    if (!(w > 0)) continue;
    const def = OILS.find((o) => o.id === item.id);
    if (!def) throw new Error(`Unknown oil: ${item.id}`);
    totalOilWeight += w;
    const sap = lyeType === 'KOH' ? def.sapKoh : def.sapNaoh;
    rawLye += w * sap;
    resolved.push({ def, weight: w });
  }

  if (!(totalOilWeight > 0)) {
    throw new Error('Total oil weight must be positive');
  }

  // Apply superfat discount
  let lyeWeight = rawLye * (1 - superfatPct / 100);
  if (lyeType === 'KOH' && kohPurityPct > 0 && kohPurityPct < 100) {
    lyeWeight = lyeWeight / (kohPurityPct / 100);
  }

  const waterWeight = lyeWeight * waterLyeRatio;
  const lyeConcentrationPct = (lyeWeight / (lyeWeight + waterWeight)) * 100;
  const fragranceWeight = totalOilWeight * (Math.max(0, fragrancePct) / 100);
  const totalBatchWeight = totalOilWeight + lyeWeight + waterWeight + fragranceWeight;

  // Weighted fatty acid & quality profile
  const fa = { lauric: 0, myristic: 0, palmitic: 0, stearic: 0, ricinoleic: 0, oleic: 0, linoleic: 0, linolenic: 0 };
  let iodine = 0;
  let ins = 0;

  const oilBreakdown = resolved.map(({ def, weight }) => {
    const frac = weight / totalOilWeight;
    iodine += def.iodine * frac;
    ins += def.ins * frac;
    for (const k of Object.keys(fa)) {
      fa[k] += (def.fa[k] || 0) * frac;
    }
    return {
      id: def.id,
      name: def.name,
      weight: Number(weight.toFixed(1)),
      pct: Number((frac * 100).toFixed(1)),
    };
  });

  const qualities = {
    hardness: Math.round(fa.lauric + fa.myristic + fa.palmitic + fa.stearic),
    cleansing: Math.round(fa.lauric + fa.myristic),
    conditioning: Math.round(fa.oleic + fa.ricinoleic + fa.linoleic + fa.linolenic),
    bubbly: Math.round(fa.lauric + fa.myristic + fa.ricinoleic),
    creamy: Math.round(fa.palmitic + fa.stearic + fa.ricinoleic),
    iodine: Math.round(iodine),
    ins: Math.round(ins),
  };

  return {
    lyeType,
    totalOilWeight: Number(totalOilWeight.toFixed(1)),
    lyeWeight: Number(lyeWeight.toFixed(1)),
    waterWeight: Number(waterWeight.toFixed(1)),
    fragranceWeight: Number(fragranceWeight.toFixed(1)),
    totalBatchWeight: Number(totalBatchWeight.toFixed(1)),
    lyeConcentrationPct: Number(lyeConcentrationPct.toFixed(1)),
    waterLyeRatio: Number(waterLyeRatio.toFixed(2)),
    superfatPct,
    qualities,
    oilBreakdown,
  };
}

/**
 * Rectangular Mold Volume -> Target Total Oil Weight
 * Standard soapmaking rule: cm^3 * 0.70 = g oil; in^3 * 0.40 = oz oil
 */
export function calculateMoldOilWeight({ length, width, height, unit = 'g' }) {
  if (!(length > 0) || !(width > 0) || !(height > 0)) {
    throw new Error('Mold dimensions must be positive');
  }
  const volume = length * width * height;
  const oilWeight = unit === 'oz' ? volume * 0.40 : volume * 0.70;
  return {
    volume: Number(volume.toFixed(1)),
    oilWeight: Number(oilWeight.toFixed(1)),
  };
}
