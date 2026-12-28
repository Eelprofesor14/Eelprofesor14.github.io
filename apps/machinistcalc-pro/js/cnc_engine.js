/**
 * MachinistCalc Pro v1.1 — Offline CNC Speeds, Feeds (with RCT), Turning Ra,
 * Tap Drill, Bolt Circle (G81/G83) & Drill/Chamfer Geometry Engine.
 * Formulas aligned with Machinery's Handbook (31st Ed.) standard workshop equations.
 */

export const MATERIALS = [
  { id: 'al_6061', name: 'Aluminum 6061-T6', sfmHss: 300, sfmCarbide: 850, sfmCoated: 1100, chipLoadIn: 0.004, hpFactor: 0.30 },
  { id: 'al_7075', name: 'Aluminum 7075-T6', sfmHss: 260, sfmCarbide: 750, sfmCoated: 950, chipLoadIn: 0.0035, hpFactor: 0.35 },
  { id: 'steel_1018', name: 'Mild Steel 1018 / A36', sfmHss: 95, sfmCarbide: 320, sfmCoated: 450, chipLoadIn: 0.0025, hpFactor: 1.00 },
  { id: 'steel_4140', name: 'Alloy Steel 4140 (28 HRC)', sfmHss: 65, sfmCarbide: 240, sfmCoated: 340, chipLoadIn: 0.002, hpFactor: 1.25 },
  { id: 'ss_304', name: 'Stainless Steel 304', sfmHss: 50, sfmCarbide: 180, sfmCoated: 260, chipLoadIn: 0.0018, hpFactor: 1.40 },
  { id: 'ss_316', name: 'Stainless Steel 316L', sfmHss: 42, sfmCarbide: 155, sfmCoated: 225, chipLoadIn: 0.0016, hpFactor: 1.45 },
  { id: 'brass_360', name: 'Free-Machining Brass C360', sfmHss: 250, sfmCarbide: 650, sfmCoated: 800, chipLoadIn: 0.0035, hpFactor: 0.45 },
  { id: 'copper_110', name: 'Copper C110', sfmHss: 150, sfmCarbide: 450, sfmCoated: 600, chipLoadIn: 0.0028, hpFactor: 0.55 },
  { id: 'cast_iron', name: 'Gray Cast Iron', sfmHss: 80, sfmCarbide: 280, sfmCoated: 380, chipLoadIn: 0.003, hpFactor: 0.85 },
  { id: 'delrin', name: 'Acetal / Delrin (POM)', sfmHss: 400, sfmCarbide: 900, sfmCoated: 1000, chipLoadIn: 0.005, hpFactor: 0.15 },
  { id: 'nylon_hdpe', name: 'Nylon / HDPE', sfmHss: 350, sfmCarbide: 800, sfmCoated: 900, chipLoadIn: 0.0045, hpFactor: 0.14 },
  { id: 'ti_6al4v', name: 'Titanium Ti-6Al-4V', sfmHss: 30, sfmCarbide: 120, sfmCoated: 175, chipLoadIn: 0.0015, hpFactor: 1.50 },
];

export const TOOL_TYPES = [
  { id: 'hss', label: 'HSS', sfmKey: 'sfmHss', chipMult: 0.75 },
  { id: 'carbide', label: 'Carbide', sfmKey: 'sfmCarbide', chipMult: 1.0 },
  { id: 'coated', label: 'TiAlN Carbide', sfmKey: 'sfmCoated', chipMult: 1.15 },
];

// Expanded ISO Metric (Coarse & Fine) + Unified UNC/UNF Tap Drill Chart (24 standard threads)
export const THREAD_CHART = [
  { id: 'M3x0.5', std: 'metric', majorMm: 3.0, pitchMm: 0.5, drill75Mm: 2.5 },
  { id: 'M4x0.7', std: 'metric', majorMm: 4.0, pitchMm: 0.7, drill75Mm: 3.3 },
  { id: 'M5x0.8', std: 'metric', majorMm: 5.0, pitchMm: 0.8, drill75Mm: 4.2 },
  { id: 'M6x1.0', std: 'metric', majorMm: 6.0, pitchMm: 1.0, drill75Mm: 5.0 },
  { id: 'M8x1.25', std: 'metric', majorMm: 8.0, pitchMm: 1.25, drill75Mm: 6.8 },
  { id: 'M8x1.0 Fine', std: 'metric', majorMm: 8.0, pitchMm: 1.0, drill75Mm: 7.0 },
  { id: 'M10x1.5', std: 'metric', majorMm: 10.0, pitchMm: 1.5, drill75Mm: 8.5 },
  { id: 'M10x1.25 Fine', std: 'metric', majorMm: 10.0, pitchMm: 1.25, drill75Mm: 8.8 },
  { id: 'M12x1.75', std: 'metric', majorMm: 12.0, pitchMm: 1.75, drill75Mm: 10.2 },
  { id: 'M12x1.25 Fine', std: 'metric', majorMm: 12.0, pitchMm: 1.25, drill75Mm: 10.8 },
  { id: 'M14x2.0', std: 'metric', majorMm: 14.0, pitchMm: 2.0, drill75Mm: 12.0 },
  { id: 'M16x2.0', std: 'metric', majorMm: 16.0, pitchMm: 2.0, drill75Mm: 14.0 },
  { id: '#6-32 UNC', std: 'imperial', majorIn: 0.138, tpi: 32, drillName: '#36 (0.1065")' },
  { id: '#8-32 UNC', std: 'imperial', majorIn: 0.164, tpi: 32, drillName: '#29 (0.1360")' },
  { id: '#10-24 UNC', std: 'imperial', majorIn: 0.190, tpi: 24, drillName: '#25 (0.1495")' },
  { id: '#10-32 UNF', std: 'imperial', majorIn: 0.190, tpi: 32, drillName: '#21 (0.1590")' },
  { id: '1/4-20 UNC', std: 'imperial', majorIn: 0.250, tpi: 20, drillName: '#7 (0.2010")' },
  { id: '1/4-28 UNF', std: 'imperial', majorIn: 0.250, tpi: 28, drillName: '#3 (0.2130")' },
  { id: '5/16-18 UNC', std: 'imperial', majorIn: 0.3125, tpi: 18, drillName: 'F (0.2570")' },
  { id: '5/16-24 UNF', std: 'imperial', majorIn: 0.3125, tpi: 24, drillName: 'I (0.2720")' },
  { id: '3/8-16 UNC', std: 'imperial', majorIn: 0.375, tpi: 16, drillName: '5/16" (0.3125")' },
  { id: '3/8-24 UNF', std: 'imperial', majorIn: 0.375, tpi: 24, drillName: 'Q (0.3320")' },
  { id: '1/2-13 UNC', std: 'imperial', majorIn: 0.500, tpi: 13, drillName: '27/64" (0.4219")' },
  { id: '5/8-11 UNC', std: 'imperial', majorIn: 0.625, tpi: 11, drillName: '17/32" (0.5313")' },
];

export function mmToIn(mm) {
  return mm / 25.4;
}

export function inToMm(inch) {
  return inch * 25.4;
}

export function sfmToMmin(sfm) {
  return sfm * 0.3048;
}

export function mminToSfm(mmin) {
  return mmin / 0.3048;
}

/**
 * Milling Speeds & Feeds Calculator with optional Radial Chip Thinning (RCT) compensation.
 */
export function calculateMilling({
  unitSystem = 'metric',
  diameter,
  flutes,
  surfaceSpeed,
  chipLoad,
  doc,
  woc,
  maxRpm = 12000,
  hpFactor = 0.3,
  useRct = true,
}) {
  if (!(diameter > 0) || !(flutes >= 1) || !(surfaceSpeed > 0) || !(chipLoad > 0)) {
    throw new Error('Diameter, flutes, surface speed, and chip load must be positive');
  }

  const diaIn = unitSystem === 'metric' ? mmToIn(diameter) : diameter;
  const sfm = unitSystem === 'metric' ? mminToSfm(surfaceSpeed) : surfaceSpeed;
  const baseIpt = unitSystem === 'metric' ? mmToIn(chipLoad) : chipLoad;
  const docIn = unitSystem === 'metric' ? mmToIn(doc || 0) : (doc || 0);
  const wocIn = unitSystem === 'metric' ? mmToIn(woc || 0) : (woc || 0);

  // Radial Chip Thinning factor when WOC < 50% of cutter diameter
  let rctFactor = 1.0;
  let rctActive = false;
  if (useRct && wocIn > 0 && wocIn < diaIn * 0.5) {
    const ratio = (2 * wocIn) / diaIn; // in (0, 1)
    const denom = Math.sqrt(Math.max(1e-6, 1 - Math.pow(1 - ratio, 2)));
    rctFactor = Math.min(2.0, 1 / denom);
    rctActive = rctFactor > 1.02;
  }

  const effectiveIpt = baseIpt * rctFactor;

  const rawRpm = (12 * sfm) / (Math.PI * diaIn);
  const clamped = maxRpm > 0 && rawRpm > maxRpm;
  const rpm = Math.round(clamped ? maxRpm : rawRpm);

  const ipm = rpm * flutes * effectiveIpt;
  const mmPerMin = inToMm(ipm);

  const actualSfm = (rpm * Math.PI * diaIn) / 12;
  const actualMmin = sfmToMmin(actualSfm);

  const mrrIn3 = docIn * wocIn * ipm;
  const mrrCm3 = mrrIn3 * 16.387064;

  const spindleHp = (mrrIn3 * hpFactor) / 0.8;
  const spindleKw = spindleHp * 0.7457;

  return {
    rpm,
    rawRpm: Math.round(rawRpm),
    clamped,
    rctActive,
    rctFactor: Number(rctFactor.toFixed(2)),
    effectiveChipLoad: Number((unitSystem === 'metric' ? inToMm(effectiveIpt) : effectiveIpt).toFixed(4)),
    ipm: Number(ipm.toFixed(2)),
    mmPerMin: Number(mmPerMin.toFixed(1)),
    actualSfm: Number(actualSfm.toFixed(1)),
    actualMmin: Number(actualMmin.toFixed(1)),
    mrrIn3: Number(mrrIn3.toFixed(3)),
    mrrCm3: Number(mrrCm3.toFixed(2)),
    spindleHp: Number(spindleHp.toFixed(2)),
    spindleKw: Number(spindleKw.toFixed(2)),
  };
}

/**
 * Lathe / Turning Calculator + Theoretical Surface Roughness (Ra ≈ f^2 / 32r)
 */
export function calculateTurning({
  unitSystem = 'metric',
  partDiameter,
  surfaceSpeed,
  feedPerRev,
  noseRadius,
  maxRpm = 3500,
}) {
  if (!(partDiameter > 0) || !(surfaceSpeed > 0) || !(feedPerRev > 0) || !(noseRadius > 0)) {
    throw new Error('All turning parameters must be positive');
  }
  const diaIn = unitSystem === 'metric' ? mmToIn(partDiameter) : partDiameter;
  const sfm = unitSystem === 'metric' ? mminToSfm(surfaceSpeed) : surfaceSpeed;
  const ipr = unitSystem === 'metric' ? mmToIn(feedPerRev) : feedPerRev;
  const radiusIn = unitSystem === 'metric' ? mmToIn(noseRadius) : noseRadius;

  const rawRpm = (12 * sfm) / (Math.PI * diaIn);
  const clamped = maxRpm > 0 && rawRpm > maxRpm;
  const rpm = Math.round(clamped ? maxRpm : rawRpm);

  const ipm = rpm * ipr;
  const mmPerMin = inToMm(ipm);

  const raIn = (ipr * ipr) / (32 * radiusIn);
  const raMicroIn = raIn * 1e6;
  const raMicroM = raIn * 25400;

  return {
    rpm,
    clamped,
    ipm: Number(ipm.toFixed(2)),
    mmPerMin: Number(mmPerMin.toFixed(1)),
    raMicroIn: Number(raMicroIn.toFixed(1)),
    raMicroM: Number(raMicroM.toFixed(2)),
  };
}

/**
 * Tap Drill Size Calculator for Custom Thread Engagement % (50–90%)
 */
export function calculateTapDrill({ std = 'metric', major, pitchOrTpi, engagementPct = 75 }) {
  if (!(major > 0) || !(pitchOrTpi > 0) || engagementPct < 50 || engagementPct > 90) {
    throw new Error('Invalid thread parameters (engagement must be 50–90%)');
  }
  if (std === 'metric') {
    const drillMm = major - (engagementPct / 76.98) * pitchOrTpi;
    return {
      drillMm: Number(drillMm.toFixed(3)),
      drillIn: Number(mmToIn(drillMm).toFixed(4)),
    };
  }
  const pitchIn = 1 / pitchOrTpi;
  const drillIn = major - (engagementPct / 76.98) * pitchIn;
  return {
    drillIn: Number(drillIn.toFixed(4)),
    drillMm: Number(inToMm(drillIn).toFixed(3)),
  };
}

/**
 * Bolt Circle (PCD) Coordinate Generator + Ready-to-Run G81 / G83 Peck Drilling G-Code
 */
export function calculateBoltCircle({
  bcd,
  holes,
  startAngleDeg = 0,
  centerX = 0,
  centerY = 0,
  unitSystem = 'metric',
  retractZ = 5,
  depthZ = -12,
  feed = 120,
  cycle = 'G81',
  peckQ = 3,
  spindleRpm = 1800,
}) {
  if (!(bcd > 0) || !(holes >= 2) || holes > 120) {
    throw new Error('Bolt circle diameter must be > 0 and holes between 2 and 120');
  }
  const radius = bcd / 2;
  const stepDeg = 360 / holes;
  const coords = [];

  for (let i = 0; i < holes; i++) {
    const angleDeg = (startAngleDeg + i * stepDeg) % 360;
    const rad = (angleDeg * Math.PI) / 180;
    const x = centerX + radius * Math.cos(rad);
    const y = centerY + radius * Math.sin(rad);
    coords.push({
      index: i + 1,
      angleDeg: Number(angleDeg.toFixed(2)),
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
    });
  }

  const unitCode = unitSystem === 'metric' ? 'G21' : 'G20';
  const dec = unitSystem === 'metric' ? 3 : 4;
  const cycleCode = cycle === 'G83' ? 'G83' : 'G81';
  const qPart = cycleCode === 'G83' ? ` Q${Math.abs(Number(peckQ) || 1).toFixed(dec)}` : '';

  const lines = [
    `(MachinistCalc Pro v1.1 - Bolt Circle PCD=${bcd} N=${holes} ${cycleCode})`,
    `${unitCode} G90 G17 G40 G49 G80`,
    `T1 M06`,
    `S${Math.round(spindleRpm || 1800)} M03`,
    `G00 Z${Number(retractZ).toFixed(dec)}`,
    `${cycleCode} X${coords[0].x.toFixed(dec)} Y${coords[0].y.toFixed(dec)} Z${Number(depthZ).toFixed(dec)} R${Number(retractZ).toFixed(dec)}${qPart} F${Number(feed).toFixed(1)}`,
  ];
  for (let i = 1; i < coords.length; i++) {
    lines.push(`X${coords[i].x.toFixed(dec)} Y${coords[i].y.toFixed(dec)}`);
  }
  lines.push('G80');
  lines.push(`G00 Z${Number(retractZ).toFixed(dec)}`);
  lines.push('M05');
  lines.push('M30');

  return {
    radius: Number(radius.toFixed(4)),
    stepDeg: Number(stepDeg.toFixed(2)),
    coords,
    gcode: lines.join('\n'),
  };
}

/**
 * Drill Point Tip Length & Full-Diameter Z Depth
 * L_tip = (D / 2) / tan(pointAngle / 2)
 */
export function calculateDrillPoint({ drillDiameter, pointAngleDeg = 118, fullDepth = 15 }) {
  if (!(drillDiameter > 0) || !(pointAngleDeg > 30 && pointAngleDeg < 180) || fullDepth < 0) {
    throw new Error('Invalid drill geometry parameters');
  }
  const halfRad = ((pointAngleDeg / 2) * Math.PI) / 180;
  const tipLength = (drillDiameter / 2) / Math.tan(halfRad);
  const totalDepth = fullDepth + tipLength;
  return {
    tipLength: Number(tipLength.toFixed(3)),
    totalDepth: Number(totalDepth.toFixed(3)),
  };
}

/**
 * Countersink / Chamfer Z-Plunge Depth Calculator
 * Z_depth = (D_chamfer - D_pilot) / (2 * tan(angle / 2))
 */
export function calculateCountersink({ chamferDiameter, pilotDiameter = 0, includedAngleDeg = 90 }) {
  if (!(chamferDiameter > 0) || pilotDiameter < 0 || pilotDiameter >= chamferDiameter || !(includedAngleDeg > 30 && includedAngleDeg < 180)) {
    throw new Error('Chamfer diameter must exceed pilot diameter');
  }
  const halfRad = ((includedAngleDeg / 2) * Math.PI) / 180;
  const plungeFromTop = chamferDiameter / (2 * Math.tan(halfRad));
  const radialDepth = (chamferDiameter - pilotDiameter) / (2 * Math.tan(halfRad));
  return {
    plungeFromTop: Number(plungeFromTop.toFixed(3)),
    radialDepth: Number(radialDepth.toFixed(3)),
  };
}

/**
 * End-Mill Cantilever Deflection & Chatter Risk Estimator
 * delta = (F * L^3) / (3 * E * I), where I = pi * (0.8 * D)^4 / 64 (flute core factor 0.8)
 */
export function calculateDeflection({
  unitSystem = 'metric',
  diameter,
  stickout,
  spindleKw,
  rpm,
  toolId = 'carbide',
}) {
  if (!(diameter > 0) || !(stickout > 0) || !(rpm > 0)) {
    throw new Error('Diameter, stickout, and RPM must be positive');
  }
  const diaMm = unitSystem === 'metric' ? diameter : inToMm(diameter);
  const lenMm = unitSystem === 'metric' ? stickout : inToMm(stickout);
  const kw = Math.max(0.01, Number(spindleKw) || 0.05);

  // Tangential cutting force F (N) from power: P(W) = T * omega -> F = (P / omega) / (D/2)
  const omega = (2 * Math.PI * rpm) / 60;
  const torqueNm = (kw * 1000) / omega;
  const radiusM = (diaMm / 1000) / 2;
  const forceN = torqueNm / radiusM;

  // Young's modulus E (N/mm^2 = MPa): Carbide ~600,000 MPa, HSS ~210,000 MPa
  const E = toolId === 'hss' ? 210_000 : 600_000;
  const effD = diaMm * 0.8;
  const I = (Math.PI * Math.pow(effD, 4)) / 64;
  const deflMm = (forceN * Math.pow(lenMm, 3)) / (3 * E * I);
  const deflIn = mmToIn(deflMm);

  let status = 'SAFE';
  if (deflMm > 0.05) status = 'HIGH';
  else if (deflMm > 0.025) status = 'WATCH';

  return {
    forceN: Number(forceN.toFixed(1)),
    deflMm: Number(deflMm.toFixed(4)),
    deflIn: Number(deflIn.toFixed(5)),
    status,
  };
}
