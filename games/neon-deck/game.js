import { I18N } from './i18n.js';
import { ICONS } from './icons.js';
import { SoundEngine } from './audio.js';
import { createPlatformAdapter } from './adapter.js';

const sound = new SoundEngine();

const SUITS = [
  { id: 'S', iconKey: 'suitS' },
  { id: 'H', iconKey: 'suitH' },
  { id: 'D', iconKey: 'suitD' },
  { id: 'C', iconKey: 'suitC' }
];

const RANKS = [
  { v: 1, l: '1', c: 2 }, { v: 2, l: '2', c: 3 }, { v: 3, l: '3', c: 4 },
  { v: 4, l: '4', c: 5 }, { v: 5, l: '5', c: 6 }, { v: 6, l: '6', c: 7 },
  { v: 7, l: '7', c: 8 }, { v: 8, l: '8', c: 9 }, { v: 9, l: '9', c: 10 },
  { v: 10, l: '10', c: 11 }, { v: 11, l: '11', c: 12 }, { v: 12, l: '12', c: 13 },
  { v: 13, l: '13', c: 15 }
];

const HAND_DEFS = {
  royal_flush:    { baseChips: 120, baseMult: 9, upChips: 40, upMult: 4 },
  straight_flush: { baseChips: 100, baseMult: 8, upChips: 35, upMult: 3 },
  four_kind:      { baseChips: 60,  baseMult: 7, upChips: 30, upMult: 3 },
  full_house:     { baseChips: 45,  baseMult: 4, upChips: 25, upMult: 2 },
  flush:          { baseChips: 35,  baseMult: 4, upChips: 20, upMult: 2 },
  straight:       { baseChips: 30,  baseMult: 4, upChips: 25, upMult: 2 },
  three_kind:     { baseChips: 30,  baseMult: 3, upChips: 20, upMult: 2 },
  two_pair:       { baseChips: 20,  baseMult: 2, upChips: 18, upMult: 2 },
  pair:           { baseChips: 12,  baseMult: 2, upChips: 15, upMult: 1 },
  high_card:      { baseChips: 5,   baseMult: 1, upChips: 10, upMult: 1 }
};

const ANTE_TARGETS = [240, 560, 1100, 2100, 3900, 7000, 12500, 21000];

const BOSS_DEFS = [
  { id: 'wall', icon: 'wall', multTarget: 1.20 },
  { id: 'no_red', icon: 'flame', debuffSuit: ['H', 'D'] },
  { id: 'no_black', icon: 'shield', debuffSuit: ['S', 'C'] },
  { id: 'short_disc', icon: 'scissors', minusDiscard: 1 },
  { id: 'max4', icon: 'scale', maxPlay: 4 },
  { id: 'hidden2', icon: 'eye', hiddenCount: 2 },
  { id: 'no_pairs', icon: 'bolt', halvePairs: true },
  { id: 'supernova', icon: 'crown', multTarget: 1.30, faceBonus: true }
];

const SKIP_TAG_IDS = ['cash12', 'epic_joker', 'level_boost', 'holo_pack'];

const SYNERGY_DEFS = [
  {
    id: 'crimson_fire',
    check: (ctx) => ctx.scoringCards.filter((c) => c.suit === 'H' || c.suit === 'D').length >= 4 &&
      ctx.jokers.some((j) => j.id === 'heart_fire' || j.id === 'diamond_rush'),
    apply: () => ({ xMult: 1.5 })
  },
  {
    id: 'pair_fever',
    check: (ctx) => ['pair', 'two_pair'].includes(ctx.handKey) &&
      ctx.jokers.filter((j) => ['pair_duo', 'pair_tower', 'binary_star'].includes(j.id)).length >= 2,
    apply: () => ({ xMult: 1.6 })
  },
  {
    id: 'imperial_court',
    check: (ctx) => ctx.scoringCards.filter((c) => c.rank >= 11 && c.rank <= 13).length >= 3,
    apply: () => ({ xMult: 1.75 })
  },
  {
    id: 'pure_neon',
    check: (ctx) => ctx.scoringCards.filter((c) => Boolean(c.enh)).length >= 2,
    apply: () => ({ addChips: 90, addMult: 6 })
  },
  {
    id: 'high_roller',
    check: (ctx) => ctx.money >= 20,
    apply: () => ({ addChips: 60, xMult: 1.35 })
  },
  {
    id: 'ghost_strike',
    check: (ctx) => ctx.playedCards.length <= 3 && ctx.jokers.some((j) => j.id === 'minimalist'),
    apply: () => ({ xMult: 1.6 })
  }
];

const RANKING_RIVALS = [
  { bossId: 'supernova', score: 45000, icon: 'crown' },
  { bossId: 'no_pairs', score: 24000, icon: 'bolt' },
  { bossId: 'hidden2', score: 12000, icon: 'eye' },
  { bossId: 'no_black', score: 5500, icon: 'shield' },
  { bossId: 'wall', score: 2500, icon: 'wall' }
];

const JOKER_POOL = [
  { id: 'neon_jester', icon: 'spark', rarity: 'common', cost: 4, apply: () => ({ addMult: 4, label: '+4A' }) },
  { id: 'chip_thief', icon: 'gem', rarity: 'common', cost: 4, apply: () => ({ addChips: 45, label: '+45P' }) },
  { id: 'pair_duo', icon: 'bolt', rarity: 'common', cost: 5, apply: (ctx) => (['pair', 'two_pair'].includes(ctx.handKey) ? { addMult: 10, label: '+10A' } : null) },
  { id: 'pair_tower', icon: 'wall', rarity: 'common', cost: 5, apply: (ctx) => (['pair', 'two_pair'].includes(ctx.handKey) ? { addChips: 75, label: '+75P' } : null) },
  { id: 'heart_fire', icon: 'suitH', rarity: 'common', cost: 5, apply: (ctx) => { const n = ctx.scoringCards.filter((c) => c.suit === 'H').length; return n ? { addMult: n * 4, label: `+${n * 4}A` } : null; } },
  { id: 'diamond_rush', icon: 'suitD', rarity: 'common', cost: 5, apply: (ctx) => { const n = ctx.scoringCards.filter((c) => c.suit === 'D').length; return n ? { addMult: n * 4, label: `+${n * 4}A` } : null; } },
  { id: 'spade_blade', icon: 'suitS', rarity: 'common', cost: 5, apply: (ctx) => { const n = ctx.scoringCards.filter((c) => c.suit === 'S').length; return n ? { addMult: n * 4, label: `+${n * 4}A` } : null; } },
  { id: 'club_shield', icon: 'suitC', rarity: 'common', cost: 5, apply: (ctx) => { const n = ctx.scoringCards.filter((c) => c.suit === 'C').length; return n ? { addChips: n * 35, label: `+${n * 35}P` } : null; } },
  { id: 'ace_volt', icon: 'bolt', rarity: 'common', cost: 5, apply: (ctx) => { const n = ctx.scoringCards.filter((c) => c.rank === 13).length; return n ? { addChips: n * 55, addMult: n * 3, label: `+${n * 55}P/+${n * 3}A` } : null; } },
  { id: 'face_king', icon: 'crown', rarity: 'common', cost: 6, apply: (ctx) => { const n = ctx.scoringCards.filter((c) => c.rank >= 11 && c.rank <= 13).length; return n ? { addChips: n * 45, label: `+${n * 45}P` } : null; } },
  { id: 'trio_cosmic', icon: 'prism', rarity: 'rare', cost: 6, apply: (ctx) => (['three_kind', 'full_house', 'four_kind'].includes(ctx.handKey) ? { addMult: 16, label: '+16A' } : null) },
  { id: 'flush_palette', icon: 'star', rarity: 'rare', cost: 6, apply: (ctx) => (['flush', 'straight_flush', 'royal_flush'].includes(ctx.handKey) ? { addMult: 15, label: '+15A' } : null) },
  { id: 'straight_turbo', icon: 'speed', rarity: 'rare', cost: 6, apply: (ctx) => (['straight', 'straight_flush', 'royal_flush'].includes(ctx.handKey) ? { addChips: 115, label: '+115P' } : null) },
  { id: 'minimalist', icon: 'target', rarity: 'rare', cost: 6, apply: (ctx) => (ctx.playedCards.length <= 3 ? { addMult: 16, label: '+16A' } : null) },
  { id: 'banker', icon: 'coin', rarity: 'rare', cost: 6, apply: (ctx) => { const m = Math.floor(ctx.money / 4) * 2; return m > 0 ? { addMult: m, label: `+${m}A` } : null; } },
  { id: 'wallet_turbo', icon: 'coin', rarity: 'common', cost: 5, onRoundWinBonus: 4, apply: () => null },
  { id: 'holo_prism', icon: 'prism', rarity: 'rare', cost: 7, apply: () => ({ xMult: 1.5, label: 'x1.5A' }) },
  { id: 'binary_star', icon: 'star', rarity: 'rare', cost: 7, apply: (ctx) => (['pair', 'two_pair'].includes(ctx.handKey) ? { xMult: 2, label: 'x2A' } : null) },
  { id: 'royal_crown', icon: 'crown', rarity: 'epic', cost: 8, apply: (ctx) => (ctx.scoringCards.filter((c) => c.rank >= 11 && c.rank <= 13).length >= 2 ? { xMult: 2.5, label: 'x2.5A' } : null) },
  { id: 'flush_hunter', icon: 'gem', rarity: 'epic', cost: 8, apply: (ctx) => (['flush', 'straight_flush', 'royal_flush'].includes(ctx.handKey) ? { xMult: 2.5, label: 'x2.5A' } : null) },
  { id: 'phoenix_last', icon: 'flame', rarity: 'epic', cost: 8, apply: (ctx) => (ctx.handsLeftAfter === 0 ? { xMult: 3, label: 'x3A' } : null) },
  { id: 'snowball', icon: 'codex', rarity: 'epic', cost: 8, apply: (ctx) => { const x = +(1.25 + ctx.bossesBeaten * 0.25).toFixed(2); return { xMult: x, label: `x${x}A` }; } }
];

// Deterministic PRNG for Daily Challenge
let rngState = Date.now() >>> 0;
function setSeed(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  rngState = h >>> 0;
}
function rand() {
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  let tVal = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  tVal = (tVal + Math.imul(tVal ^ (tVal >>> 7), 61 | tVal)) ^ tVal;
  return ((tVal ^ (tVal >>> 14)) >>> 0) / 4294967296;
}
const todayStr = new Date().toISOString().slice(0, 10);

// Global App State
let platform = null;
let lang = 'en';
let isTouch = false;
let fastMode = false;
let userMuted = false;
let isSdkMuted = false;
let isSdkPaused = false;
let isAdPlaying = false;
let isHidden = false;
let chosenDeck = 'neon';
let chosenMode = 'campaign';
let bestRecord = 0;
let unlockedSynergies = new Set();
let gamesPlayed = 0;
let paused = false;

function isGameplayBlocked() {
  return isAdPlaying || isSdkPaused || paused || isHidden;
}

function syncAudioBtnUi() {
  const muted = userMuted || isSdkMuted;
  const ico = document.getElementById('audioIco');
  const txt = document.getElementById('audioBtnTxt');
  if (ico) ico.innerHTML = muted ? ICONS.audioOff : ICONS.audioOn;
  if (txt) txt.textContent = muted ? tr().audioOff : tr().audioOn;
}

function syncPauseOverlayUi() {
  const showPause = paused && !isAdPlaying && !isSdkPaused;
  const ov = document.getElementById('pauseOverlay');
  const txt = document.getElementById('pauseBtnTxt');
  if (ov) ov.classList.toggle('show', showPause);
  if (txt) txt.textContent = showPause ? tr().resumeBtn : tr().pauseBtn;
}
let endVictory = false;
let currentGuideTab = 'hands';
let lastCashInfo = null;
let state = null;

function tr() {
  return I18N[lang] || I18N.en;
}
function fmt(n) {
  return Number(n || 0).toLocaleString(tr().locale);
}
function injectIcons() {
  document.querySelectorAll('[data-icon]').forEach((node) => {
    const key = node.getAttribute('data-icon');
    if (ICONS[key]) node.innerHTML = ICONS[key];
  });
}

// Background & Particle Canvases
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
const fxCanvas = document.getElementById('fxCanvas');
const fxCtx = fxCanvas.getContext('2d');
let cw = window.innerWidth;
let ch = window.innerHeight;
const bgOrbs = Array.from({ length: 22 }, () => ({
  x: Math.random(), y: Math.random(), r: 50 + Math.random() * 120,
  vx: (Math.random() - 0.5) * 0.00018, vy: (Math.random() - 0.5) * 0.00018,
  hue: [195, 275, 340, 160][Math.floor(Math.random() * 4)]
}));
const particles = [];

function resizeCanvases() {
  cw = window.innerWidth;
  ch = window.innerHeight;
  bgCanvas.width = cw;
  bgCanvas.height = ch;
  fxCanvas.width = cw;
  fxCanvas.height = ch;
}

function spawnBurst(x, y, color, count = 24) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 2 + Math.random() * 6.5;
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
      life: 1, decay: 0.02 + Math.random() * 0.022, size: 3 + Math.random() * 5, color
    });
  }
}

let bgTick = 0;
function animLoop() {
  if (!isGameplayBlocked()) {
    bgTick += 0.014;
    bgCtx.clearRect(0, 0, cw, ch);

    // Subtle cyber-grid horizon + drifting neon shards
    const cell = 56;
    const shift = (bgTick * 18) % cell;
    bgCtx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    bgCtx.lineWidth = 1;
    bgCtx.beginPath();
    for (let x = (cw * 0.5) % cell; x < cw; x += cell) {
      bgCtx.moveTo(x, 0);
      bgCtx.lineTo(x, ch);
    }
    for (let y = shift; y < ch; y += cell) {
      bgCtx.moveTo(0, y);
      bgCtx.lineTo(cw, y);
    }
    bgCtx.stroke();

    for (const o of bgOrbs) {
      o.x = (o.x + o.vx + 1) % 1;
      o.y = (o.y + o.vy + 1) % 1;
      const gx = o.x * cw;
      const gy = o.y * ch;
      const g = bgCtx.createRadialGradient(gx, gy, 0, gx, gy, o.r);
      g.addColorStop(0, `hsla(${o.hue}, 85%, 55%, 0.11)`);
      g.addColorStop(1, `hsla(${o.hue}, 85%, 55%, 0)`);
      bgCtx.fillStyle = g;
      bgCtx.beginPath();
      bgCtx.arc(gx, gy, o.r, 0, Math.PI * 2);
      bgCtx.fill();
    }
    fxCtx.clearRect(0, 0, cw, ch);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      fxCtx.globalAlpha = p.life;
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;
  }
  requestAnimationFrame(animLoop);
}

// Cloud Save
function persistProgress() {
  if (platform) {
    platform.saveState({
      bestRecord,
      unlockedSynergies: [...unlockedSynergies]
    });
  }
}

// Toast & Log
let toastTimer = null;
function showToast(msg) {
  const tEl = document.getElementById('toast');
  tEl.textContent = msg;
  tEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => tEl.classList.remove('show'), 2100);
}
function addLog(msg) {
  const box = document.getElementById('logBox');
  const line = document.createElement('div');
  line.textContent = msg;
  box.prepend(line);
  while (box.children.length > 10) box.lastChild.remove();
}

// Card & Deck helpers
function makeCard(suit, rankObj, enh = null) {
  return {
    uid: Math.floor(rand() * 1e9).toString(36) + Math.random().toString(36).slice(2, 5),
    suit,
    rank: rankObj.v,
    label: rankObj.l,
    chips: rankObj.c,
    enh,
    facedown: false
  };
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function createBaseDeck(deckType) {
  const cards = [];
  for (const s of SUITS) {
    for (const r of RANKS) cards.push(makeCard(s.id, r, null));
  }
  const sh = shuffle(cards);
  if (deckType === 'crimson') { for (let i = 0; i < 3; i++) sh[i].enh = 'mult'; }
  else if (deckType === 'gold') { for (let i = 0; i < 3; i++) sh[i].enh = 'gold'; }
  else if (deckType === 'quantum') { for (let i = 0; i < 2; i++) sh[i].enh = 'holo'; }
  return sh;
}

function getMaxPlayCards() {
  return state && state.currentBoss && state.currentBoss.maxPlay ? state.currentBoss.maxPlay : 5;
}
function isCardDebuffed(card) {
  return Boolean(state && state.currentBoss && state.currentBoss.debuffSuit && state.currentBoss.debuffSuit.includes(card.suit));
}
function getAnteBaseTarget(ante) {
  let base = ante <= ANTE_TARGETS.length
    ? ANTE_TARGETS[ante - 1]
    : Math.round(ANTE_TARGETS[ANTE_TARGETS.length - 1] * Math.pow(1.62, ante - ANTE_TARGETS.length));
  if (state && state.mode === 'chaos') base = Math.round(base * 1.3);
  return base;
}

function drawUpTo(n) {
  while (state.hand.length < n && state.drawPile.length > 0) state.hand.push(state.drawPile.pop());
}
function sortHand() {
  const suitOrder = { S: 0, H: 1, D: 2, C: 3 };
  if (state.sortMode === 'rank') state.hand.sort((a, b) => b.rank - a.rank || suitOrder[a.suit] - suitOrder[b.suit]);
  else state.hand.sort((a, b) => suitOrder[a.suit] - suitOrder[b.suit] || b.rank - a.rank);
}

function evaluateHand(cards) {
  if (!cards.length) return null;
  const byRank = {};
  for (const c of cards) {
    if (!byRank[c.rank]) byRank[c.rank] = [];
    byRank[c.rank].push(c);
  }
  const groups = Object.values(byRank).sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);
  const isFlush = cards.length === 5 && cards.every((c) => c.suit === cards[0].suit);
  let isStraight = false;
  if (cards.length === 5 && groups.length === 5) {
    const vals = cards.map((c) => c.rank).sort((a, b) => a - b);
    isStraight = (vals[4] - vals[0] === 4);
  }

  let handKey = 'high_card';
  let scoringCards = [];
  if (isFlush && isStraight) {
    const vals = cards.map((c) => c.rank).sort((a, b) => a - b);
    handKey = vals[0] === 9 ? 'royal_flush' : 'straight_flush';
    scoringCards = [...cards];
  } else if (groups[0].length === 4) { handKey = 'four_kind'; scoringCards = [...groups[0]]; }
  else if (groups[0].length === 3 && groups[1] && groups[1].length === 2) { handKey = 'full_house'; scoringCards = [...cards]; }
  else if (isFlush) { handKey = 'flush'; scoringCards = [...cards]; }
  else if (isStraight) { handKey = 'straight'; scoringCards = [...cards]; }
  else if (groups[0].length === 3) { handKey = 'three_kind'; scoringCards = [...groups[0]]; }
  else if (groups[0].length === 2 && groups[1] && groups[1].length === 2) { handKey = 'two_pair'; scoringCards = [...groups[0], ...groups[1]]; }
  else if (groups[0].length === 2) { handKey = 'pair'; scoringCards = [...groups[0]]; }
  else { handKey = 'high_card'; scoringCards = [groups[0][0]]; }

  const def = HAND_DEFS[handKey];
  const lvl = state.handLevels[handKey] || 1;
  return {
    handKey,
    name: tr().hands[handKey],
    lvl,
    baseChips: def.baseChips + (lvl - 1) * def.upChips,
    baseMult: def.baseMult + (lvl - 1) * def.upMult,
    scoringCards
  };
}

function applySkipTag(tagId) {
  const t = tr().skipTags[tagId];
  if (tagId === 'cash12') {
    state.money += 12;
    showToast(t.toast);
  } else if (tagId === 'epic_joker') {
    const owned = new Set(state.jokers.map((j) => j.id));
    const pool = shuffle(JOKER_POOL.filter((j) => !owned.has(j.id) && j.rarity !== 'common'));
    if (pool.length && state.jokers.length < state.maxJokers) {
      state.jokers.push({ ...pool[0] });
      showToast(t.toast(tr().jokers[pool[0].id].name));
    } else {
      state.money += 10;
      showToast(t.fullToast);
    }
  } else if (tagId === 'level_boost') {
    state.handLevels.pair += 2;
    state.handLevels.flush += 2;
    state.handLevels.straight += 2;
    showToast(t.toast);
  } else if (tagId === 'holo_pack') {
    state.masterDeck.push(makeCard('H', RANKS[12], 'holo'), makeCard('S', RANKS[11], 'holo'));
    showToast(t.toast);
  }
}

function moveJoker(idx, delta) {
  if (!state || state.busy) return;
  const target = idx + delta;
  if (target < 0 || target >= state.jokers.length) return;
  const tmp = state.jokers[idx];
  state.jokers[idx] = state.jokers[target];
  state.jokers[target] = tmp;
  sound.play('click', 0.65);
  showToast(tr().toastReordered);
  renderJokers();
  if (document.getElementById('shopOverlay').classList.contains('show')) renderShop();
}

// Run Lifecycle
function startNewRun() {
  if (chosenMode === 'daily') setSeed('NEONDECK-' + todayStr);
  else setSeed(String(Date.now()) + '-' + Math.random());

  const handLevels = {};
  for (const k of Object.keys(HAND_DEFS)) handLevels[k] = 1;

  const startMoney = chosenDeck === 'gold' ? 14 : chosenDeck === 'neon' ? 5 : 4;
  const baseDiscards = chosenDeck === 'crimson' ? 4 : 3;
  const maxJokers = chosenDeck === 'quantum' ? 6 : 5;
  const starterJokers = [];
  if (chosenDeck === 'neon') starterJokers.push({ ...JOKER_POOL[0] });
  if (chosenMode === 'chaos') {
    const extra = shuffle(JOKER_POOL.filter((j) => !starterJokers.some((s) => s.id === j.id))).slice(0, 2);
    extra.forEach((j) => starterJokers.push({ ...j }));
  }

  paused = false;
  lastCashInfo = null;
  state = {
    mode: chosenMode,
    ante: 1,
    isBoss: false,
    endless: false,
    bossesBeaten: 0,
    money: startMoney,
    baseHands: 4,
    baseDiscards,
    maxJokers,
    handsLeft: 4,
    discardsLeft: baseDiscards,
    roundScore: 0,
    targetScore: 240,
    totalScore: 0,
    bestHand: 0,
    riskDoubled: false,
    handsPlayedInRound: 0,
    masterDeck: createBaseDeck(chosenDeck),
    drawPile: [],
    hand: [],
    selectedIds: new Set(),
    jokers: starterJokers,
    handLevels,
    sortMode: 'rank',
    currentBoss: null,
    currentSkipTagId: null,
    busy: false,
    bonusDiscardUsed: false,
    secondChanceUsed: false,
    shop: { jokers: [], upgrades: [], freeRerollUsed: false, bossPackAvailable: false, rerollCost: 4 }
  };

  document.getElementById('startOverlay').classList.remove('show');
  document.getElementById('endOverlay').classList.remove('show');
  document.getElementById('shopOverlay').classList.remove('show');
  document.getElementById('pathOverlay').classList.remove('show');
  document.getElementById('pauseOverlay').classList.remove('show');
  beginRound();
}

function beginRound() {
  const t = tr();
  state.busy = false;
  state.roundScore = 0;
  state.handsLeft = state.baseHands;
  state.discardsLeft = state.baseDiscards;
  state.selectedIds.clear();
  state.bonusDiscardUsed = false;
  state.riskDoubled = false;
  state.handsPlayedInRound = 0;

  const baseT = getAnteBaseTarget(state.ante);
  if (state.isBoss) {
    const bossDef = BOSS_DEFS[(state.ante - 1) % BOSS_DEFS.length];
    state.currentBoss = bossDef;
    state.targetScore = Math.round(baseT * 1.42 * (bossDef.multTarget || 1));
    if (bossDef.minusDiscard) state.discardsLeft = Math.max(1, state.discardsLeft - bossDef.minusDiscard);
  } else {
    state.currentBoss = null;
    state.targetScore = baseT;
  }

  state.drawPile = shuffle(state.masterDeck.map((c) => ({ ...c, facedown: false })));
  state.hand = [];
  drawUpTo(8);
  if (state.currentBoss && state.currentBoss.hiddenCount) {
    for (let i = 0; i < Math.min(state.currentBoss.hiddenCount, state.hand.length); i++) {
      state.hand[i].facedown = true;
    }
  }
  sortHand();

  document.getElementById('playedRow').innerHTML = `<div class="stage-hint">${isTouch ? t.stageHintTouch(getMaxPlayCards()) : t.stageHintDesktop(getMaxPlayCards())}</div>`;
  document.getElementById('bigCallout').classList.remove('show');
  document.getElementById('synergyBanner').classList.remove('show');
  document.getElementById('riskBadge').classList.remove('show');

  if (state.isBoss) {
    const bTxt = t.bosses[state.currentBoss.id];
    addLog(`${bTxt.name}: ${bTxt.intro}`);
  } else {
    addLog(t.logRoundStart(state.ante, fmt(state.targetScore)));
  }

  if (platform) platform.onRoundStart(state.ante, state.isBoss);
  renderAll();
}

function openPathChoice() {
  const t = tr();
  const bossDef = BOSS_DEFS[(state.ante - 1) % BOSS_DEFS.length];
  const bossTxt = t.bosses[bossDef.id];
  const baseT = getAnteBaseTarget(state.ante);
  const tagId = SKIP_TAG_IDS[Math.floor(rand() * SKIP_TAG_IDS.length)];
  state.currentSkipTagId = tagId;
  const tagTxt = t.skipTags[tagId];

  document.getElementById('pathTitle').textContent = t.pathTitle(state.ante);
  document.getElementById('pathMoneyPill').textContent = `${state.money} Cr`;
  document.getElementById('bossPreviewBar').innerHTML = `
    <span class="icon" style="font-size:1.5rem;">${ICONS[bossDef.icon] || ICONS.crown}</span>
    <div>${t.nextBossLabel(bossTxt.name, bossTxt.rule)}</div>
  `;
  document.getElementById('safeBlindTitle').textContent = t.safeBlindTitle(state.ante);
  document.getElementById('safeBlindDesc').textContent = t.safeBlindDesc(fmt(baseT));
  document.getElementById('skipTagTitle').textContent = tagTxt.title;
  document.getElementById('skipTagDesc').textContent = tagTxt.desc;
  document.getElementById('pathOverlay').classList.add('show');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, fastMode ? Math.round(ms * 0.48) : ms));

async function playSelectedHand() {
  if (!state || state.busy || paused || state.selectedIds.size === 0 || state.handsLeft <= 0) return;
  const t = tr();
  state.busy = true;
  state.handsLeft -= 1;
  state.handsPlayedInRound += 1;

  const played = state.hand.filter((c) => state.selectedIds.has(c.uid));
  played.forEach((c) => { c.facedown = false; });
  state.hand = state.hand.filter((c) => !state.selectedIds.has(c.uid));
  state.selectedIds.clear();

  const evalRes = evaluateHand(played);
  const scoringSet = new Set(evalRes.scoringCards.map((c) => c.uid));

  renderTopBar();
  renderHand();
  renderPlayedStage(played, scoringSet);
  document.getElementById('riskBtn').disabled = true;

  let chips = evalRes.baseChips;
  let mult = evalRes.baseMult;
  if (state.currentBoss && state.currentBoss.halvePairs && ['pair', 'two_pair'].includes(evalRes.handKey)) {
    mult = Math.max(1, Math.floor(mult / 2));
    showToast(t.toastHalvePairs);
  }

  updateFormulaDisplay(evalRes.name, evalRes.lvl, chips, mult, false);
  await sleep(200);

  let step = 0;
  for (const c of played) {
    if (!scoringSet.has(c.uid)) continue;
    const cardEl = document.querySelector(`.played-row [data-uid="${c.uid}"]`);
    if (cardEl) cardEl.classList.add('scoring-active');

    if (!isCardDebuffed(c)) {
      let addC = c.chips;
      if (c.enh === 'bonus') addC += 30;
      if (state.currentBoss && state.currentBoss.faceBonus && c.rank >= 11 && c.rank <= 13) addC += 25;
      chips += addC;
      sound.play('cardScore', 0.72, Math.min(1.5, 0.9 + step * 0.05));
      step += 1;
      addCardPop(cardEl, `+${addC}`, 'chip');
      bumpBox('chipsBox');

      if (c.enh === 'mult') {
        mult += 4;
        addCardPop(cardEl, '+4A', 'mult');
        bumpBox('multBox');
      } else if (c.enh === 'holo') {
        mult = +(mult * 1.5).toFixed(1);
        sound.play('multHit', 0.76);
        addCardPop(cardEl, 'x1.5A', 'mult');
        bumpBox('multBox');
      } else if (c.enh === 'gold') {
        state.money += 3;
        addCardPop(cardEl, '+3 Cr', 'gold');
        renderTopBar();
      }
    } else {
      addCardPop(cardEl, t.cardBlocked, 'mult');
    }

    updateFormulaDisplay(evalRes.name, evalRes.lvl, chips, mult, false);
    await sleep(220);
    if (cardEl) cardEl.classList.remove('scoring-active');
  }

  const jCtx = {
    handKey: evalRes.handKey,
    scoringCards: evalRes.scoringCards,
    playedCards: played,
    money: state.money,
    handsLeftAfter: state.handsLeft,
    bossesBeaten: state.bossesBeaten,
    jokers: state.jokers
  };

  for (let i = 0; i < state.jokers.length; i++) {
    const jk = state.jokers[i];
    if (!jk.apply) continue;
    const res = jk.apply(jCtx);
    if (!res) continue;

    const jEl = document.querySelector(`#jokerRack [data-jidx="${i}"]`);
    if (jEl) {
      jEl.classList.add('triggered');
      const b = document.createElement('div');
      b.className = 'joker-badge';
      b.textContent = res.label;
      jEl.appendChild(b);
    }
    if (res.addChips) { chips += res.addChips; bumpBox('chipsBox'); sound.play('cardScore', 0.7, 1.1); }
    if (res.addMult) { mult += res.addMult; bumpBox('multBox'); sound.play('cardScore', 0.7, 1.18); }
    if (res.xMult) { mult = +(mult * res.xMult).toFixed(1); bumpBox('multBox'); sound.play('multHit', 0.78); }
    updateFormulaDisplay(evalRes.name, evalRes.lvl, chips, mult, false);
    await sleep(280);
    if (jEl) {
      jEl.classList.remove('triggered');
      const oldB = jEl.querySelector('.joker-badge');
      if (oldB) oldB.remove();
    }
  }

  for (const syn of SYNERGY_DEFS) {
    if (!syn.check(jCtx)) continue;
    const bonus = syn.apply();
    const isNew = !unlockedSynergies.has(syn.id);
    if (isNew) {
      unlockedSynergies.add(syn.id);
      persistProgress();
      document.getElementById('codexBtnTxt').textContent = t.codexBtnFmt(unlockedSynergies.size);
    }
    if (bonus.addChips) { chips += bonus.addChips; bumpBox('chipsBox'); }
    if (bonus.addMult) { mult += bonus.addMult; bumpBox('multBox'); }
    if (bonus.xMult) { mult = +(mult * bonus.xMult).toFixed(1); bumpBox('multBox'); }

    const synTxt = t.synergies[syn.id];
    const banner = document.getElementById('synergyBanner');
    document.getElementById('synergyBannerTxt').textContent = t.newSynBanner(isNew, synTxt.name, synTxt.bonusText);
    banner.classList.add('show');
    sound.play('synergy', 0.85);
    addLog(`${synTxt.name} (${synTxt.bonusText})`);
    updateFormulaDisplay(evalRes.name, evalRes.lvl, chips, mult, false);
    await sleep(480);
    banner.classList.remove('show');
  }

  const handTotal = Math.round(chips * mult);
  state.roundScore += handTotal;
  state.totalScore += handTotal;
  if (handTotal > state.bestHand) state.bestHand = handTotal;
  if (state.totalScore > bestRecord) {
    bestRecord = state.totalScore;
    persistProgress();
  }

  const callout = document.getElementById('bigCallout');
  callout.textContent = `+${fmt(handTotal)} ${t.chipsShort}`;
  callout.classList.add('show');

  const rect = document.getElementById('playStage').getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, handTotal >= 450 ? '#fbbf24' : '#38bdf8', handTotal >= 650 ? 44 : 24);
  if (handTotal >= 380) {
    sound.play('bigScore', 0.85);
    const root = document.getElementById('appRoot');
    root.classList.remove('shake');
    void root.offsetWidth;
    root.classList.add('shake');
    if (state.isBoss && state.currentBoss) {
      document.getElementById('rivalQuote').textContent = t.bosses[state.currentBoss.id].scared;
    }
  } else {
    sound.play('cardScore', 0.72, 1.25);
  }

  addLog(t.logHandPlayed(evalRes.name, chips, mult, fmt(handTotal)));
  renderSidebar();
  renderTopBar();
  await sleep(580);

  if (state.roundScore >= state.targetScore) {
    if (state.isBoss && state.currentBoss) {
      document.getElementById('rivalQuote').textContent = t.bosses[state.currentBoss.id].lose;
      await sleep(500);
    }
    onRoundCleared();
    return;
  }

  if (state.handsLeft <= 0) {
    onGameOver();
    return;
  }

  drawUpTo(8);
  sortHand();
  state.busy = false;
  renderAll();
}

function discardSelected() {
  if (!state || state.busy || paused || state.selectedIds.size === 0 || state.discardsLeft <= 0) return;
  sound.play('discard', 0.75);
  const count = state.selectedIds.size;
  state.discardsLeft -= 1;
  state.hand = state.hand.filter((c) => !state.selectedIds.has(c.uid));
  state.selectedIds.clear();
  drawUpTo(8);
  sortHand();
  addLog(tr().logDiscard(count));
  renderAll();
}

function onRoundCleared() {
  sound.play('bigScore', 0.85);
  if (platform) platform.onRoundWin(state.ante, state.roundScore);

  if (state.isBoss) {
    state.bossesBeaten += 1;
    if (state.ante === 8 && !state.endless) {
      gamesPlayed += 1;
      showEndModal(true);
      return;
    }
  }

  const baseReward = state.isBoss ? 6 : 4;
  const handBonus = state.handsLeft;
  const interest = Math.min(5, Math.floor(state.money / 5));
  const jokerBonus = state.jokers.reduce((acc, j) => acc + (j.onRoundWinBonus || 0), 0);
  const riskBonus = state.riskDoubled ? 6 : 0;
  if (state.riskDoubled) {
    const s = SUITS[Math.floor(rand() * SUITS.length)];
    const r = RANKS[8 + Math.floor(rand() * 5)];
    state.masterDeck.push(makeCard(s.id, r, 'holo'));
  }
  const totalEarned = baseReward + handBonus + interest + jokerBonus + riskBonus;
  state.money += totalEarned;

  const wasBoss = state.isBoss;
  if (state.isBoss) { state.ante += 1; state.isBoss = false; }
  else { state.isBoss = true; }

  openShop({ baseReward, handBonus, interest, jokerBonus, riskBonus, totalEarned, wasBoss });
}

function onGameOver() {
  sound.play('lose', 0.8);
  gamesPlayed += 1;
  if (platform) platform.onGameOver(state.ante, state.bestHand, state.totalScore);
  showEndModal(false);
}

function showEndModal(victory) {
  endVictory = victory;
  const t = tr();
  document.getElementById('endIco').innerHTML = victory ? ICONS.trophy : ICONS.flame;
  document.getElementById('endTitle').textContent = victory ? t.endVictoryTitle : t.endDefeatTitle;
  const opp = state.isBoss && state.currentBoss ? t.bosses[state.currentBoss.id].name : t.blindName(state.ante);
  document.getElementById('endSubtitle').textContent = victory ? t.endVictorySub : t.endDefeatSub(state.ante, opp);
  document.getElementById('endAnte').textContent = String(state.ante);
  document.getElementById('endBestHand').textContent = fmt(state.bestHand);
  document.getElementById('endTotalScore').textContent = fmt(state.totalScore);
  document.getElementById('endSynergies').textContent = `${unlockedSynergies.size}/6`;
  document.getElementById('continueEndlessBtn').style.display = victory ? 'inline-flex' : 'none';
  const canRevive = !victory && !state.secondChanceUsed && platform && platform.isRewardedSupported();
  document.getElementById('reviveSecondChanceBtn').style.display = canRevive ? 'inline-flex' : 'none';
  document.getElementById('endOverlay').classList.add('show');
}

// Shop Logic
function discPrice(p) {
  return state && state.mode === 'chaos' ? Math.max(2, Math.floor(p * 0.75)) : p;
}

function rollShopItems() {
  const ownedIds = new Set(state.jokers.map((j) => j.id));
  const availJokers = shuffle(JOKER_POOL.filter((j) => !ownedIds.has(j.id)));
  state.shop.jokers = availJokers.slice(0, 3).map((j) => ({ ...j, cost: discPrice(j.cost), bought: false }));

  const handKeys = shuffle(['pair', 'two_pair', 'three_kind', 'straight', 'flush', 'full_house', 'four_kind']);
  const upgrades = [];
  for (let i = 0; i < 2; i++) {
    upgrades.push({ type: 'planet', handKey: handKeys[i], cost: discPrice(4), bought: false });
  }
  const enhDefs = [
    { id: 'holo', cost: 5, rarity: 'rare' },
    { id: 'mult', cost: 4, rarity: 'common' },
    { id: 'bonus', cost: 4, rarity: 'common' },
    { id: 'gold', cost: 4, rarity: 'common' }
  ];
  for (let i = 0; i < 2; i++) {
    const e = enhDefs[Math.floor(rand() * enhDefs.length)];
    const s = SUITS[Math.floor(rand() * SUITS.length)];
    const r = RANKS[6 + Math.floor(rand() * 7)];
    upgrades.push({
      type: 'card',
      card: makeCard(s.id, r, e.id),
      enhId: e.id,
      cost: discPrice(e.cost),
      rarity: e.rarity,
      bought: false
    });
  }
  state.shop.upgrades = upgrades;
}

function openShop(info) {
  lastCashInfo = info;
  state.shop.rerollCost = discPrice(4);
  state.shop.freeRerollUsed = false;
  state.shop.bossPackAvailable = Boolean(info.wasBoss);
  rollShopItems();
  renderShop();
  document.getElementById('shopOverlay').classList.add('show');
}

function renderShop() {
  if (!state) return;
  const t = tr();
  if (lastCashInfo) {
    const parts = [t.cashBase(lastCashInfo.baseReward), t.cashHands(lastCashInfo.handBonus), t.cashInterest(lastCashInfo.interest)];
    if (lastCashInfo.jokerBonus) parts.push(t.cashJokers(lastCashInfo.jokerBonus));
    if (lastCashInfo.riskBonus) parts.push(t.cashRisk(lastCashInfo.riskBonus));
    document.getElementById('cashBreakdown').innerHTML = t.cashBreakdownFmt(lastCashInfo.totalEarned, parts);
  }
  document.getElementById('shopMoneyPill').textContent = `${state.money} Cr`;
  document.getElementById('shopNextAntePill').textContent = t.shopNextFmt(state.ante, state.isBoss);
  document.getElementById('rerollBtnTxt').textContent = t.rerollFmt(state.shop.rerollCost);
  document.getElementById('rerollBtn').disabled = state.money < state.shop.rerollCost;

  const rewardOk = platform ? platform.isRewardedSupported() : false;
  document.getElementById('freeRerollAdBtn').style.display = rewardOk && !state.shop.freeRerollUsed ? 'inline-flex' : 'none';
  document.getElementById('bossPackAdBtn').style.display = rewardOk && state.shop.bossPackAvailable && state.jokers.length < state.maxJokers ? 'inline-flex' : 'none';

  const jGrid = document.getElementById('shopJokersGrid');
  jGrid.innerHTML = '';
  state.shop.jokers.forEach((jk, idx) => {
    const jTxt = t.jokers[jk.id];
    const full = state.jokers.length >= state.maxJokers;
    const canBuy = !jk.bought && !full && state.money >= jk.cost;
    const div = document.createElement('div');
    div.className = `shop-item ${jk.rarity}`;
    div.innerHTML = `
      <div>
        <div class="shop-item-head"><span class="shop-item-head-l"><span class="icon">${ICONS[jk.icon] || ICONS.spark}</span><span>${jTxt.name}</span></span><span style="color:#fbbf24;">${jk.cost} Cr</span></div>
        <div class="shop-item-desc">${jTxt.desc}</div>
      </div>
      <button class="btn-buy" data-buy-joker="${idx}" type="button" ${canBuy ? '' : 'disabled'}>
        ${jk.bought ? t.boughtLabel : full ? t.slotsFullFmt(state.maxJokers) : t.buyFmt(jk.cost)}
      </button>`;
    jGrid.appendChild(div);
  });

  const uGrid = document.getElementById('shopUpgradesGrid');
  uGrid.innerHTML = '';
  state.shop.upgrades.forEach((up, idx) => {
    const canBuy = !up.bought && state.money >= up.cost;
    let title = '';
    let desc = '';
    let ico = ICONS.planet;
    if (up.type === 'planet') {
      const hName = t.hands[up.handKey];
      const hd = HAND_DEFS[up.handKey];
      title = t.planetTitle(hName);
      desc = t.planetDesc(hName, state.handLevels[up.handKey] + 1, hd.upChips, hd.upMult);
    } else {
      const enhT = t.enhShop[up.enhId];
      const sObj = SUITS.find((x) => x.id === up.card.suit);
      ico = ICONS[sObj.iconKey];
      title = `${up.card.label} ${enhT.label}`;
      desc = t.cardShopDesc(enhT.desc);
    }
    const div = document.createElement('div');
    div.className = `shop-item ${up.rarity || ''}`;
    div.innerHTML = `
      <div>
        <div class="shop-item-head"><span class="shop-item-head-l"><span class="icon">${ico}</span><span>${title}</span></span><span style="color:#fbbf24;">${up.cost} Cr</span></div>
        <div class="shop-item-desc">${desc}</div>
      </div>
      <button class="btn-buy" data-buy-upg="${idx}" type="button" ${canBuy ? '' : 'disabled'}>
        ${up.bought ? t.appliedLabel : t.buyFmt(up.cost)}
      </button>`;
    uGrid.appendChild(div);
  });

  const ownedRack = document.getElementById('shopOwnedJokers');
  ownedRack.innerHTML = '';
  if (state.jokers.length === 0) {
    ownedRack.innerHTML = `<div class="joker-slot-empty">${t.noJokersYet}</div>`;
  } else {
    state.jokers.forEach((jk, idx) => {
      const jTxt = t.jokers[jk.id];
      const sellVal = Math.max(2, Math.floor(jk.cost / 2));
      const card = document.createElement('div');
      card.className = `joker-card ${jk.rarity}`;
      card.innerHTML = `
        <div class="joker-top">
          <div class="joker-id-grp"><span class="icon joker-icon">${ICONS[jk.icon]}</span><span>${jTxt.name}</span></div>
          <div class="joker-move-btns">
            <button class="mini-mv" data-move-j="${idx}:-1" type="button" ${idx === 0 ? 'disabled' : ''}>${ICONS.chevL}</button>
            <button class="mini-mv" data-move-j="${idx}:1" type="button" ${idx === state.jokers.length - 1 ? 'disabled' : ''}>${ICONS.chevR}</button>
          </div>
        </div>
        <div class="joker-desc">${jTxt.desc}</div>
        <button class="btn-sell" data-sell-joker="${idx}" type="button">${t.sellFmt(sellVal)}</button>`;
      ownedRack.appendChild(card);
    });
  }
}

// Rendering
function renderAll() {
  if (!state) return;
  renderTopBar();
  renderSidebar();
  renderJokers();
  renderHand();
  updateSelectionPreview();
}

function renderTopBar() {
  if (!state) return;
  const t = tr();
  const antePill = document.getElementById('antePill');
  antePill.textContent = t.anteFmt(state.ante, state.endless, state.isBoss);
  antePill.className = state.isBoss ? 'pill boss' : 'pill ante';
  document.getElementById('modePill').textContent = t.modes[state.mode] || t.modes.campaign;
  document.getElementById('moneyPill').textContent = `${state.money} Cr`;
  document.getElementById('handsPill').textContent = t.handsPillFmt(state.handsLeft);
  document.getElementById('discardsPill').textContent = t.discardsPillFmt(state.discardsLeft);
  document.getElementById('bestPill').textContent = t.bestPillFmt(fmt(bestRecord));
  document.getElementById('deckBtnTxt').textContent = t.deckBtnFmt(state.drawPile.length);
  document.getElementById('codexBtnTxt').textContent = t.codexBtnFmt(unlockedSynergies.size);
}

function renderSidebar() {
  if (!state) return;
  const t = tr();
  const rc = document.getElementById('rivalCard');
  rc.className = state.isBoss ? 'rival-card is-boss' : 'rival-card';
  if (state.isBoss && state.currentBoss) {
    const bTxt = t.bosses[state.currentBoss.id];
    document.getElementById('rivalAvatar').innerHTML = `<span class="icon">${ICONS[state.currentBoss.icon]}</span>`;
    document.getElementById('rivalName').textContent = bTxt.name;
    document.getElementById('rivalReward').textContent = t.bossReward;
    document.getElementById('rivalQuote').textContent = bTxt.intro;
    document.getElementById('rivalRule').textContent = bTxt.rule;
  } else {
    const nextBoss = BOSS_DEFS[(state.ante - 1) % BOSS_DEFS.length];
    const nextTxt = t.bosses[nextBoss.id];
    document.getElementById('rivalAvatar').innerHTML = `<span class="icon">${ICONS.target}</span>`;
    document.getElementById('rivalName').textContent = t.blindName(state.ante);
    document.getElementById('rivalReward').textContent = t.blindReward;
    document.getElementById('rivalQuote').textContent = t.blindQuoteFmt(nextTxt.name, nextTxt.rule);
    document.getElementById('rivalRule').textContent = t.blindRule;
  }

  document.getElementById('roundScore').textContent = fmt(state.roundScore);
  document.getElementById('roundTarget').textContent = `/ ${fmt(state.targetScore)}`;
  document.getElementById('progressFill').style.width = `${Math.min(100, Math.round((state.roundScore / Math.max(1, state.targetScore)) * 100))}%`;
  document.getElementById('deckCountTile').textContent = String(state.drawPile.length);
  document.getElementById('bestHandTile').textContent = fmt(state.bestHand);
  document.getElementById('riskBtn').disabled = state.riskDoubled || state.handsPlayedInRound > 0 || state.busy;

  const nextRival = [...RANKING_RIVALS].reverse().find((r) => r.score > state.totalScore);
  document.getElementById('nextRankHint').textContent = nextRival
    ? t.nextRankHint(t.bosses[nextRival.bossId].name, fmt(nextRival.score))
    : t.topRankHint;
}

function renderJokers() {
  const t = tr();
  const maxJ = state ? state.maxJokers : 5;
  const list = state ? state.jokers : [];
  document.getElementById('jokerRackTitle').textContent = t.jokerRackTitle(list.length, maxJ);
  const rack = document.getElementById('jokerRack');
  rack.innerHTML = '';
  for (let i = 0; i < maxJ; i++) {
    const jk = list[i];
    if (jk) {
      const jTxt = t.jokers[jk.id];
      const card = document.createElement('div');
      card.className = `joker-card ${jk.rarity}`;
      card.dataset.jidx = String(i);
      card.innerHTML = `
        <div class="joker-top">
          <div class="joker-id-grp"><span class="icon joker-icon">${ICONS[jk.icon]}</span><span>${jTxt.name}</span></div>
          <div class="joker-move-btns">
            <button class="mini-mv" data-move-j="${i}:-1" type="button" ${i === 0 ? 'disabled' : ''}>${ICONS.chevL}</button>
            <button class="mini-mv" data-move-j="${i}:1" type="button" ${i === list.length - 1 ? 'disabled' : ''}>${ICONS.chevR}</button>
          </div>
        </div>
        <div class="joker-desc">${jTxt.desc}</div>`;
      rack.appendChild(card);
    } else {
      const empty = document.createElement('div');
      empty.className = 'joker-slot-empty';
      empty.textContent = t.freeSlot;
      rack.appendChild(empty);
    }
  }
}

function buildCardEl(card, interactive = true, comboUidSet = null) {
  const t = tr();
  const cardEl = document.createElement('div');
  const debuffed = isCardDebuffed(card);
  const eliteCls = !card.facedown && card.rank >= 11 ? 'elite-node' : '';
  const comboCls = interactive && comboUidSet && comboUidSet.has(card.uid) ? 'in-combo' : '';
  cardEl.className = `pcard suit-card-${card.suit} ${card.enh ? 'enh-' + card.enh : ''} ${card.facedown ? 'facedown' : ''} ${debuffed && !card.facedown ? 'debuffed' : ''} ${eliteCls} ${comboCls}`.trim();
  cardEl.dataset.uid = card.uid;

  if (card.facedown) {
    cardEl.innerHTML = `<div style="font-size:1.5rem;font-weight:900;">?</div>`;
  } else {
    const sObj = SUITS.find((s) => s.id === card.suit);
    const suitSvg = ICONS[sObj.iconKey];
    const tagHtml = card.enh ? `<div class="enh-tag ${card.enh}">${t.enhLabels[card.enh]}</div>` : '';
    const debuffSvg = debuffed
      ? '<div class="debuff-x"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg></div>'
      : '';
    cardEl.innerHTML = `
      ${tagHtml}
      <div class="card-corner suit-${card.suit}"><span>${card.label}</span><span class="suit-ico">${suitSvg}</span></div>
      <div class="card-center suit-${card.suit}"><span class="suit-ico">${suitSvg}</span></div>
      <div class="card-corner bottom suit-${card.suit}"><span>${card.label}</span><span class="suit-ico">${suitSvg}</span></div>
      ${debuffSvg}`;
  }

  if (interactive) {
    if (state.selectedIds.has(card.uid)) cardEl.classList.add('selected');
    cardEl.addEventListener('click', () => toggleSelectCard(card.uid));
  }
  return cardEl;
}

function renderHand() {
  const wrap = document.getElementById('handCards');
  wrap.innerHTML = '';
  const selCards = state.hand.filter((c) => state.selectedIds.has(c.uid) && !c.facedown);
  const selEv = selCards.length ? evaluateHand(selCards) : null;
  const comboUidSet = selEv ? new Set(selEv.scoringCards.map((c) => c.uid)) : null;
  for (const c of state.hand) wrap.appendChild(buildCardEl(c, true, comboUidSet));
  const maxPlay = getMaxPlayCards();
  document.getElementById('selectedCountPill').textContent = tr().selectedFmt(state.selectedIds.size, maxPlay);
  document.getElementById('playHandBtn').disabled = state.busy || state.selectedIds.size === 0 || state.handsLeft <= 0;
  document.getElementById('discardBtn').disabled = state.busy || state.selectedIds.size === 0 || state.discardsLeft <= 0;
  const rewardOk = platform ? platform.isRewardedSupported() : false;
  document.getElementById('bonusDiscardBtn').style.display = rewardOk && !state.busy && state.discardsLeft === 0 && !state.bonusDiscardUsed ? 'inline-flex' : 'none';
}

function renderPlayedStage(played, scoringSet) {
  const row = document.getElementById('playedRow');
  row.innerHTML = '';
  for (const c of played) {
    const cardEl = buildCardEl(c, false);
    if (!scoringSet.has(c.uid)) cardEl.classList.add('dimmed');
    row.appendChild(cardEl);
  }
}

function toggleSelectCard(uid) {
  if (!state || state.busy || isGameplayBlocked()) return;
  if (state.selectedIds.has(uid)) {
    state.selectedIds.delete(uid);
    sound.play('deselect', 0.65);
  } else {
    const maxPlay = getMaxPlayCards();
    if (state.selectedIds.size >= maxPlay) {
      showToast(tr().toastMaxCards(maxPlay));
      return;
    }
    state.selectedIds.add(uid);
    sound.play('click', 0.65);
  }
  renderHand();
  updateSelectionPreview();
}

function updateSelectionPreview() {
  const t = tr();
  const sel = state ? state.hand.filter((c) => state.selectedIds.has(c.uid)) : [];
  const fPanel = document.getElementById('formulaPanel');
  const playBtn = document.getElementById('playHandBtn');
  fPanel.classList.remove('overdrive');
  playBtn.classList.remove('overdrive-btn');

  if (sel.length === 0) {
    document.getElementById('handNamePreview').textContent = t.selectPrompt(getMaxPlayCards());
    document.getElementById('chipsBox').textContent = '0';
    document.getElementById('multBox').textContent = '0';
    document.getElementById('handTotalPreview').textContent = t.touchToBuild;
    return;
  }
  if (sel.some((c) => c.facedown)) {
    document.getElementById('handNamePreview').textContent = t.hiddenHand;
    document.getElementById('chipsBox').textContent = '?';
    document.getElementById('multBox').textContent = '?';
    document.getElementById('handTotalPreview').textContent = t.revealedOnPlay;
    return;
  }
  const ev = evaluateHand(sel);
  updateFormulaDisplay(ev.name, ev.lvl, ev.baseChips, ev.baseMult, true);
  if (ev.baseChips * ev.baseMult >= 120) {
    fPanel.classList.add('overdrive');
    playBtn.classList.add('overdrive-btn');
  }
}

function updateFormulaDisplay(name, lvl, chips, mult, isPreview) {
  document.getElementById('handNamePreview').innerHTML = `${name} <span class="lvl-badge">Lv.${lvl}</span>`;
  document.getElementById('chipsBox').textContent = String(chips);
  document.getElementById('multBox').textContent = String(mult);
  const est = Math.round(chips * mult);
  document.getElementById('handTotalPreview').innerHTML = isPreview ? tr().baseEstimate(fmt(est)) : tr().livePartial(fmt(est));
}

function bumpBox(id) {
  const box = document.getElementById(id);
  box.classList.remove('pop-bump');
  void box.offsetWidth;
  box.classList.add('pop-bump');
  setTimeout(() => box.classList.remove('pop-bump'), 150);
}
function addCardPop(cardEl, text, type) {
  if (!cardEl) return;
  const pop = document.createElement('div');
  pop.className = `score-pop ${type}`;
  pop.textContent = text;
  cardEl.appendChild(pop);
  setTimeout(() => pop.remove(), 580);
}

// Guide / Codex / Rank / Deck Modal
function openGuideTab(tab) {
  currentGuideTab = tab;
  const t = tr();
  document.getElementById('tabHandsView').style.display = tab === 'hands' ? 'block' : 'none';
  document.getElementById('tabCodexView').style.display = tab === 'codex' ? 'block' : 'none';
  document.getElementById('tabRankView').style.display = tab === 'rank' ? 'block' : 'none';
  document.getElementById('tabDeckView').style.display = tab === 'deck' ? 'block' : 'none';
  document.getElementById('tabHandsBtn').classList.toggle('active-toggle', tab === 'hands');
  document.getElementById('tabCodexBtn').classList.toggle('active-toggle', tab === 'codex');
  document.getElementById('tabRankBtn').classList.toggle('active-toggle', tab === 'rank');
  document.getElementById('tabDeckBtn').classList.toggle('active-toggle', tab === 'deck');

  const body = document.getElementById('guideTableBody');
  body.innerHTML = '';
  for (const [k, v] of Object.entries(HAND_DEFS)) {
    const lvl = state ? state.handLevels[k] : 1;
    const c = v.baseChips + (lvl - 1) * v.upChips;
    const m = v.baseMult + (lvl - 1) * v.upMult;
    const row = document.createElement('tr');
    row.innerHTML = `<td><strong>${t.hands[k]}</strong></td><td><span class="lvl-badge">Lv.${lvl}</span></td><td style="color:#38bdf8;font-weight:800;">${c}</td><td style="color:#fb7185;font-weight:800;">x${m}</td>`;
    body.appendChild(row);
  }

  document.getElementById('tabCodexView').innerHTML = SYNERGY_DEFS.map((s) => {
    const u = unlockedSynergies.has(s.id);
    const sTxt = t.synergies[s.id];
    return `<div class="codex-item ${u ? 'unlocked' : ''}">
      <div>
        <div style="font-weight:800;font-size:0.85rem;display:flex;align-items:center;gap:6px;"><span class="icon">${u ? ICONS.codex : ICONS.lock}</span><span>${u ? sTxt.name : t.secretLocked}</span></div>
        <div style="font-size:0.73rem;color:#cbd5e1;margin-top:2px;">${sTxt.hint}</div>
      </div>
      <span class="pill" style="color:${u ? '#fbbf24' : '#94a3b8'};">${u ? sTxt.bonusText : '???'}</span>
    </div>`;
  }).join('');

  const myScore = Math.max(bestRecord, state ? state.totalScore : 0);
  const rankList = [
    ...RANKING_RIVALS.map((r) => ({ name: t.bosses[r.bossId].name, score: r.score, icon: r.icon, isMe: false })),
    { name: t.meRankLabel, score: myScore, icon: 'star', isMe: true }
  ].sort((a, b) => b.score - a.score);

  document.getElementById('tabRankView').innerHTML = rankList.map((r, i) => `
    <div class="codex-item ${r.isMe ? 'unlocked' : ''}">
      <div style="font-weight:800;font-size:0.85rem;display:flex;align-items:center;gap:6px;">#${i + 1} <span class="icon">${ICONS[r.icon]}</span><span>${r.name}</span></div>
      <span class="pill money">${fmt(r.score)} pts</span>
    </div>`).join('');

  const pile = state ? state.drawPile : [];
  const deckEl = document.getElementById('tabDeckView');
  const suitCols = SUITS.map((s) => {
    const cards = pile.filter((c) => c.suit === s.id).sort((a, b) => b.rank - a.rank);
    const chips = cards.map((c) => `<span class="mini-chip ${c.enh ? 'enh-' + c.enh : ''}">${c.label}${c.enh ? '*' : ''}</span>`).join('');
    return `<div class="deck-suit-col"><div class="suit-${s.id}" style="display:flex;align-items:center;gap:5px;font-weight:800;"><span class="icon" style="width:14px;height:14px;">${ICONS[s.iconKey]}</span><span>(${cards.length})</span></div><div class="deck-chips">${chips}</div></div>`;
  }).join('');
  deckEl.innerHTML = `<div style="margin-bottom:8px;font-size:0.8rem;color:#cbd5e1;font-weight:700;">${t.deckLeftSummary(pile.length)}</div><div class="deck-grid-view">${suitCols}</div>`;

  document.getElementById('guideOverlay').classList.add('show');
}

function togglePause(force) {
  if (!state || isAdPlaying || isSdkPaused) return;
  if (document.getElementById('startOverlay').classList.contains('show') || document.getElementById('endOverlay').classList.contains('show')) return;
  paused = typeof force === 'boolean' ? force : !paused;
  syncPauseOverlayUi();
}

function applyI18n() {
  const t = tr();
  document.documentElement.lang = lang;
  document.title = t.pageTitle;
  document.getElementById('langTxt').textContent = lang.toUpperCase();
  document.getElementById('logoTxt').textContent = t.logo;
  document.getElementById('guideBtnTxt').textContent = t.guideBtn;
  document.getElementById('speedBtnTxt').textContent = t.speedFmt(fastMode);
  document.getElementById('audioBtnTxt').textContent = (userMuted || isSdkMuted) ? t.audioOff : t.audioOn;
  document.getElementById('audioIco').innerHTML = (userMuted || isSdkMuted) ? ICONS.audioOff : ICONS.audioOn;
  document.getElementById('pauseBtnTxt').textContent = paused ? t.resumeBtn : t.pauseBtn;
  document.getElementById('menuBtnTxt').textContent = t.menuBtn;
  document.getElementById('roundScoreLbl').textContent = t.roundScoreLabel;
  document.getElementById('riskBadgeTxt').textContent = t.riskBadge;
  document.getElementById('riskBtnTxt').textContent = t.riskBtn;
  document.getElementById('deckTileLbl').textContent = t.deckTileLbl;
  document.getElementById('bestHandTileLbl').textContent = t.bestHandTileLbl;
  document.getElementById('sortRankBtn').textContent = t.sortRank;
  document.getElementById('sortSuitBtn').textContent = t.sortSuit;
  document.getElementById('clearSelBtn').textContent = t.clearSel;
  document.getElementById('playHandBtn').textContent = t.playHand;
  document.getElementById('discardBtn').textContent = t.discard;
  document.getElementById('bonusDiscardTxt').textContent = t.bonusDiscard;

  document.getElementById('heroTitle').textContent = t.heroTitle;
  document.getElementById('heroSub').innerHTML = t.heroSub;
  document.getElementById('step1Title').textContent = t.step1Title;
  document.getElementById('modeCampName').textContent = t.modeCards.campaign.name;
  document.getElementById('modeCampSub').textContent = t.modeCards.campaign.sub;
  document.getElementById('modeDailyName').textContent = t.modeCards.daily.name;
  document.getElementById('modeDailySub').textContent = t.modeCards.daily.sub(todayStr);
  document.getElementById('modeChaosName').textContent = t.modeCards.chaos.name;
  document.getElementById('modeChaosSub').textContent = t.modeCards.chaos.sub;
  document.getElementById('step2Title').textContent = t.step2Title;
  document.getElementById('deckNeonName').textContent = t.deckCards.neon.name;
  document.getElementById('deckNeonSub').textContent = t.deckCards.neon.sub;
  document.getElementById('deckCrimsonName').textContent = t.deckCards.crimson.name;
  document.getElementById('deckCrimsonSub').textContent = t.deckCards.crimson.sub;
  document.getElementById('deckGoldName').textContent = t.deckCards.gold.name;
  document.getElementById('deckGoldSub').textContent = t.deckCards.gold.sub;
  document.getElementById('deckQuantumName').textContent = t.deckCards.quantum.name;
  document.getElementById('deckQuantumSub').textContent = t.deckCards.quantum.sub;
  document.getElementById('startGameBtn').textContent = t.startGameBtn;

  document.getElementById('safeOptionTag').textContent = t.safeOptionTag;
  document.getElementById('chooseSafeBtn').textContent = t.chooseSafeBtn;
  document.getElementById('riskOptionTag').textContent = t.riskOptionTag;
  document.getElementById('consequenceSkip').textContent = t.consequenceSkip;
  document.getElementById('chooseSkipBtn').textContent = t.chooseSkipBtn;

  document.getElementById('shopTitle').textContent = t.shopTitle;
  document.getElementById('shopJokersTitle').textContent = t.shopJokersTitle;
  document.getElementById('shopUpgradesTitle').textContent = t.shopUpgradesTitle;
  document.getElementById('shopOwnedTitle').textContent = t.shopOwnedTitle;
  document.getElementById('freeRerollAdTxt').textContent = t.freeRerollAd;
  document.getElementById('bossPackAdTxt').textContent = t.bossPackAd;
  document.getElementById('nextRoundBtn').textContent = t.nextRoundBtn;

  document.getElementById('guideModalTitle').textContent = t.guideModalTitle;
  document.getElementById('closeGuideBtn').textContent = t.closeBtn;
  document.getElementById('tabHandsBtn').textContent = t.tabHands;
  document.getElementById('tabCodexBtn').textContent = t.tabCodex;
  document.getElementById('tabRankBtn').textContent = t.tabRank;
  document.getElementById('tabDeckBtn').textContent = t.tabDeck;
  document.getElementById('thHand').textContent = t.thHand;
  document.getElementById('thLevel').textContent = t.thLevel;
  document.getElementById('thChips').textContent = t.thChips;
  document.getElementById('thMult').textContent = t.thMult;

  document.getElementById('pauseTitle').textContent = t.pauseTitle;
  document.getElementById('pauseDesc').textContent = t.pauseDesc;
  document.getElementById('resumeGameBtn').textContent = t.resumeGameBtn;
  document.getElementById('pauseRestartTxt').textContent = t.restartRunBtn;
  document.getElementById('pauseMenuTxt').textContent = t.backMenuBtn;

  document.getElementById('endAnteLbl').textContent = t.endAnteLbl;
  document.getElementById('endBestHandLbl').textContent = t.endBestHandLbl;
  document.getElementById('endTotalScoreLbl').textContent = t.endTotalScoreLbl;
  document.getElementById('endSynergiesLbl').textContent = t.endSynergiesLbl;
  document.getElementById('reviveSecondChanceTxt').textContent = t.reviveSecondChance;
  document.getElementById('continueEndlessBtn').textContent = t.continueEndlessBtn;
  document.getElementById('playAgainBtn').textContent = t.playAgainBtn;

  document.getElementById('bestPill').textContent = t.bestPillFmt(fmt(bestRecord));
  document.getElementById('codexBtnTxt').textContent = t.codexBtnFmt(unlockedSynergies.size);

  if (state) {
    renderAll();
    if (document.getElementById('shopOverlay').classList.contains('show')) renderShop();
    if (document.getElementById('guideOverlay').classList.contains('show')) openGuideTab(currentGuideTab);
    if (document.getElementById('endOverlay').classList.contains('show')) showEndModal(endVictory);
  } else {
    renderJokers();
    document.getElementById('logBox').textContent = t.initLog;
  }
}

async function restartWithAd(openMenuInstead = false) {
  if (gamesPlayed > 0 && platform) {
    await platform.showInterstitial('restart');
  }
  paused = false;
  document.getElementById('pauseOverlay').classList.remove('show');
  if (openMenuInstead) {
    document.getElementById('endOverlay').classList.remove('show');
    document.getElementById('startOverlay').classList.add('show');
  } else {
    startNewRun();
  }
}

function bindEvents() {
  document.getElementById('modeChoices').addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-btn');
    if (!btn) return;
    chosenMode = btn.dataset.mode;
    document.querySelectorAll('#modeChoices .choice-btn').forEach((b) => b.classList.toggle('active', b === btn));
    sound.unlock();
    sound.play('click', 0.65);
  });

  document.getElementById('deckChoices').addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-btn');
    if (!btn) return;
    chosenDeck = btn.dataset.deck;
    document.querySelectorAll('#deckChoices .choice-btn').forEach((b) => b.classList.toggle('active', b === btn));
    sound.unlock();
    sound.play('click', 0.65);
  });

  document.getElementById('startGameBtn').addEventListener('click', () => {
    sound.unlock();
    sound.play('buy', 0.72);
    startNewRun();
  });

  document.getElementById('playHandBtn').addEventListener('click', playSelectedHand);
  document.getElementById('discardBtn').addEventListener('click', discardSelected);
  document.getElementById('clearSelBtn').addEventListener('click', () => {
    if (!state || state.busy) return;
    state.selectedIds.clear();
    sound.play('deselect', 0.65);
    renderHand();
    updateSelectionPreview();
  });

  document.getElementById('riskBtn').addEventListener('click', () => {
    if (!state || state.riskDoubled || state.handsPlayedInRound > 0 || state.busy) return;
    state.riskDoubled = true;
    state.targetScore = Math.round(state.targetScore * 1.2);
    document.getElementById('riskBadge').classList.add('show');
    sound.play('multHit', 0.78);
    showToast(tr().toastRisk);
    addLog(tr().toastRisk);
    renderSidebar();
  });

  document.getElementById('bonusDiscardBtn').addEventListener('click', async () => {
    if (!platform || !state || isAdPlaying) return;
    const ok = await platform.showRewarded('extra_discard');
    paused = false;
    isSdkPaused = false;
    syncPauseOverlayUi();
    if (ok) {
      state.discardsLeft += 1;
      state.bonusDiscardUsed = true;
      sound.play('buy', 0.75);
      showToast(tr().toastExtraDiscard);
      renderAll();
    }
  });

  document.getElementById('sortRankBtn').addEventListener('click', () => {
    if (!state || state.busy) return;
    state.sortMode = 'rank';
    sortHand();
    sound.play('click', 0.65);
    renderHand();
  });
  document.getElementById('sortSuitBtn').addEventListener('click', () => {
    if (!state || state.busy) return;
    state.sortMode = 'suit';
    sortHand();
    sound.play('click', 0.65);
    renderHand();
  });

  document.getElementById('jokerRack').addEventListener('click', (e) => {
    const mv = e.target.closest('[data-move-j]');
    if (!mv) return;
    const [idxStr, dirStr] = mv.dataset.moveJ.split(':');
    moveJoker(parseInt(idxStr, 10), parseInt(dirStr, 10));
  });

  document.getElementById('guideBtn').addEventListener('click', () => openGuideTab('hands'));
  document.getElementById('codexBtn').addEventListener('click', () => openGuideTab('codex'));
  document.getElementById('deckViewBtn').addEventListener('click', () => openGuideTab('deck'));
  document.getElementById('tabHandsBtn').addEventListener('click', () => openGuideTab('hands'));
  document.getElementById('tabCodexBtn').addEventListener('click', () => openGuideTab('codex'));
  document.getElementById('tabRankBtn').addEventListener('click', () => openGuideTab('rank'));
  document.getElementById('tabDeckBtn').addEventListener('click', () => openGuideTab('deck'));
  document.getElementById('closeGuideBtn').addEventListener('click', () => document.getElementById('guideOverlay').classList.remove('show'));

  document.getElementById('speedBtn').addEventListener('click', () => {
    fastMode = !fastMode;
    document.getElementById('speedBtn').classList.toggle('active-toggle', fastMode);
    document.getElementById('speedBtnTxt').textContent = tr().speedFmt(fastMode);
  });

  document.getElementById('langBtn').addEventListener('click', () => {
    lang = lang === 'en' ? 'es' : 'en';
    sound.play('click', 0.65);
    applyI18n();
  });

  document.getElementById('audioBtn').addEventListener('click', () => {
    sound.unlock();
    userMuted = !userMuted;
    sound.setUserMuted(userMuted);
    syncAudioBtnUi();
    if (!userMuted && !isSdkMuted) sound.play('click', 0.65);
  });

  document.getElementById('pauseBtn').addEventListener('click', () => togglePause());
  document.getElementById('resumeGameBtn').addEventListener('click', () => togglePause(false));
  document.getElementById('pauseRestartBtn').addEventListener('click', () => restartWithAd(false));
  document.getElementById('pauseMenuBtn').addEventListener('click', () => restartWithAd(true));
  document.getElementById('newRunBtn').addEventListener('click', () => restartWithAd(true));

  document.getElementById('chooseSafeBtn').addEventListener('click', () => {
    document.getElementById('pathOverlay').classList.remove('show');
    state.isBoss = false;
    beginRound();
  });
  document.getElementById('chooseSkipBtn').addEventListener('click', () => {
    document.getElementById('pathOverlay').classList.remove('show');
    if (state.currentSkipTagId) applySkipTag(state.currentSkipTagId);
    sound.play('synergy', 0.8);
    state.isBoss = true;
    beginRound();
  });

  document.getElementById('shopOverlay').addEventListener('click', (e) => {
    const t = tr();
    const mv = e.target.closest('[data-move-j]');
    if (mv) {
      const [idxStr, dirStr] = mv.dataset.moveJ.split(':');
      moveJoker(parseInt(idxStr, 10), parseInt(dirStr, 10));
      return;
    }
    const buyJ = e.target.closest('[data-buy-joker]');
    if (buyJ) {
      const idx = parseInt(buyJ.dataset.buyJoker, 10);
      const item = state.shop.jokers[idx];
      if (!item || item.bought || state.jokers.length >= state.maxJokers || state.money < item.cost) return;
      state.money -= item.cost;
      item.bought = true;
      state.jokers.push({ ...item });
      sound.play('buy', 0.78);
      showToast(t.toastBoughtJoker(t.jokers[item.id].name));
      renderShop();
      renderTopBar();
      renderJokers();
      return;
    }
    const buyU = e.target.closest('[data-buy-upg]');
    if (buyU) {
      const idx = parseInt(buyU.dataset.buyUpg, 10);
      const up = state.shop.upgrades[idx];
      if (!up || up.bought || state.money < up.cost) return;
      state.money -= up.cost;
      up.bought = true;
      if (up.type === 'planet') {
        state.handLevels[up.handKey] += 1;
        showToast(t.toastPlanetUp(t.hands[up.handKey], state.handLevels[up.handKey]));
      } else {
        state.masterDeck.push(up.card);
        showToast(t.toastCardAdded(`${up.card.label} ${t.enhShop[up.enhId].label}`));
      }
      sound.play('buy', 0.78);
      renderShop();
      renderTopBar();
      return;
    }
    const sellJ = e.target.closest('[data-sell-joker]');
    if (sellJ) {
      const idx = parseInt(sellJ.dataset.sellJoker, 10);
      const jk = state.jokers[idx];
      if (!jk) return;
      const val = Math.max(2, Math.floor(jk.cost / 2));
      state.jokers.splice(idx, 1);
      state.money += val;
      sound.play('buy', 0.72);
      showToast(t.toastSoldJoker(t.jokers[jk.id].name, val));
      renderShop();
      renderTopBar();
      renderJokers();
    }
  });

  document.getElementById('rerollBtn').addEventListener('click', () => {
    if (!state || state.money < state.shop.rerollCost) return;
    state.money -= state.shop.rerollCost;
    state.shop.rerollCost += 1;
    rollShopItems();
    sound.play('click', 0.7);
    renderShop();
    renderTopBar();
  });

  document.getElementById('freeRerollAdBtn').addEventListener('click', async () => {
    if (!platform || !state || isAdPlaying) return;
    const ok = await platform.showRewarded('shop_reroll');
    paused = false;
    isSdkPaused = false;
    syncPauseOverlayUi();
    if (ok) {
      state.shop.freeRerollUsed = true;
      rollShopItems();
      sound.play('buy', 0.75);
      showToast(tr().toastFreeReroll);
      renderShop();
    }
  });

  document.getElementById('bossPackAdBtn').addEventListener('click', async () => {
    if (!platform || !state || isAdPlaying) return;
    const ok = await platform.showRewarded('boss_rare_joker');
    paused = false;
    isSdkPaused = false;
    syncPauseOverlayUi();
    if (ok) {
      const owned = new Set(state.jokers.map((j) => j.id));
      const rares = shuffle(JOKER_POOL.filter((j) => !owned.has(j.id) && j.rarity !== 'common'));
      if (rares.length && state.jokers.length < state.maxJokers) {
        state.jokers.push({ ...rares[0] });
        state.shop.bossPackAvailable = false;
        sound.play('bigScore', 0.8);
        showToast(tr().toastBossJoker(tr().jokers[rares[0].id].name));
        renderShop();
        renderJokers();
      }
    }
  });

  document.getElementById('nextRoundBtn').addEventListener('click', () => {
    document.getElementById('shopOverlay').classList.remove('show');
    if (!state.isBoss && state.ante >= 2) openPathChoice();
    else beginRound();
  });

  document.getElementById('reviveSecondChanceBtn').addEventListener('click', async () => {
    if (!platform || !state || state.secondChanceUsed || isAdPlaying) return;
    const ok = await platform.showRewarded('second_chance');
    paused = false;
    isSdkPaused = false;
    syncPauseOverlayUi();
    if (!ok) return;
    state.secondChanceUsed = true;
    state.handsLeft += 2;
    state.busy = false;
    drawUpTo(8);
    sortHand();
    document.getElementById('endOverlay').classList.remove('show');
    sound.play('synergy', 0.85);
    showToast(tr().toastSecondChance);
    renderAll();
  });

  document.getElementById('continueEndlessBtn').addEventListener('click', () => {
    state.endless = true;
    state.ante = 9;
    state.isBoss = false;
    document.getElementById('endOverlay').classList.remove('show');
    openShop({ baseReward: 8, handBonus: state.handsLeft, interest: Math.min(5, Math.floor(state.money / 5)), jokerBonus: 0, riskBonus: 0, totalEarned: 8 + state.handsLeft, wasBoss: true });
  });

  document.getElementById('playAgainBtn').addEventListener('click', () => restartWithAd(true));

  window.addEventListener('keydown', (e) => {
    if (isAdPlaying || isSdkPaused) return;
    if (e.key.toLowerCase() === 'p') {
      togglePause();
      return;
    }
    if (!state || state.busy || isGameplayBlocked() || document.querySelector('.overlay.show')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (state.selectedIds.size > 0) playSelectedHand();
    } else if (e.key.toLowerCase() === 'd') {
      if (state.selectedIds.size > 0) discardSelected();
    } else if (e.key.toLowerCase() === 'r') {
      state.sortMode = 'rank'; sortHand(); renderHand();
    } else if (e.key.toLowerCase() === 's') {
      state.sortMode = 'suit'; sortHand(); renderHand();
    } else if (/^[1-8]$/.test(e.key)) {
      const idx = parseInt(e.key, 10) - 1;
      if (state.hand[idx]) toggleSelectCard(state.hand[idx].uid);
    }
  });

  window.addEventListener('resize', resizeCanvases);

  document.addEventListener('visibilitychange', () => {
    const hidden = Boolean(document.hidden);
    isHidden = hidden;
    sound.setHiddenMuted(hidden);
  });

  window.addEventListener('pagehide', () => {
    isHidden = true;
    sound.setHiddenMuted(true);
  });

  window.addEventListener('pageshow', () => {
    if (!document.hidden) {
      isHidden = false;
      sound.setHiddenMuted(false);
    }
  });

  window.addEventListener('focus', () => {
    if (!document.hidden) {
      isHidden = false;
      sound.setHiddenMuted(false);
    }
  });
}

async function boot() {
  injectIcons();
  resizeCanvases();
  animLoop();

  platform = createPlatformAdapter({
    onAudioState(enabled) {
      isSdkMuted = !enabled;
      if (enabled && !document.hidden) {
        isHidden = false;
        sound.setHiddenMuted(false);
      }
      sound.setSdkMuted(isSdkMuted);
      syncAudioBtnUi();
    },
    onPauseState(sdkPaused) {
      isSdkPaused = Boolean(sdkPaused);
      sound.setSdkPaused(isSdkPaused);
      if (!isSdkPaused && !isAdPlaying) {
        paused = false;
        if (!document.hidden) {
          isHidden = false;
          sound.setHiddenMuted(false);
        }
      }
      syncPauseOverlayUi();
    },
    onVisibilityState(vis) {
      isHidden = !vis;
      sound.setHiddenMuted(!vis);
    },
    onAdState(active) {
      isAdPlaying = Boolean(active);
      sound.setAdPlaying(isAdPlaying);
      if (!isAdPlaying) {
        isSdkPaused = false;
        paused = false;
        sound.setSdkPaused(false);
        if (!document.hidden) {
          isHidden = false;
          sound.setHiddenMuted(false);
        }
      }
      syncPauseOverlayUi();
    },
    onResize: resizeCanvases
  });

  const initData = await platform.init();
  platform.setLoadingProgress(55);
  await sound.preload();
  platform.setLoadingProgress(100);

  lang = String(initData.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  bestRecord = Number(initData.bestRecord || 0);
  if (Array.isArray(initData.unlockedSynergies)) {
    unlockedSynergies = new Set(initData.unlockedSynergies);
  }
  isSdkMuted = initData.isAudioEnabled === false;
  sound.setSdkMuted(isSdkMuted);
  isTouch = !initData.isDesktop || ('ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth <= 940);
  document.body.classList.toggle('is-touch', isTouch);

  applyI18n();
  bindEvents();
  platform.ready();
}

boot();
