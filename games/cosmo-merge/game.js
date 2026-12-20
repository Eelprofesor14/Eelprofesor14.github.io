import { I18N } from './i18n.js';
import { ICONS } from './icons.js';
import { SoundEngine } from './audio.js';
import { createPlatformAdapter } from './adapter.js';

const W = 520;
const H = 640;
const FLOOR_Y = H - 14;
const WALL_L = 12;
const WALL_R = W - 12;
const DROP_Y = 54;
const DANGER_Y = 112;
const OVERFLOW_LIMIT = 2.4;

const TIER_DEFS = [
  { r: 16, pts: 2, mass: 1.0, c1: '#cbd5e1', c2: '#64748b', glow: '#94a3b8', type: 'rock' },
  { r: 23, pts: 5, mass: 1.5, c1: '#f8fafc', c2: '#94a3b8', glow: '#e2e8f0', type: 'moon' },
  { r: 31, pts: 12, mass: 2.2, c1: '#fde68a', c2: '#d97706', glow: '#fbbf24', type: 'mercury' },
  { r: 40, pts: 24, mass: 3.1, c1: '#fda4af', c2: '#dc2626', glow: '#f87171', type: 'mars' },
  { r: 50, pts: 45, mass: 4.3, c1: '#60a5fa', c2: '#1d4ed8', glow: '#38bdf8', type: 'earth' },
  { r: 61, pts: 80, mass: 5.8, c1: '#67e8f9', c2: '#0284c7', glow: '#22d3ee', type: 'neptune' },
  { r: 74, pts: 140, mass: 7.5, c1: '#fef08a', c2: '#ca8a04', glow: '#facc15', type: 'saturn' },
  { r: 88, pts: 230, mass: 9.6, c1: '#fdba74', c2: '#c2410c', glow: '#fb923c', type: 'jupiter' },
  { r: 103, pts: 360, mass: 12.2, c1: '#bfdbfe', c2: '#2563eb', glow: '#60a5fa', type: 'bluestar' },
  { r: 119, pts: 550, mass: 15.2, c1: '#fef9c3', c2: '#ea580c', glow: '#fbbf24', type: 'sun' },
  { r: 136, pts: 900, mass: 20.0, c1: '#a855f7', c2: '#090514', glow: '#c084fc', type: 'blackhole' }
];

const MODE_CONFIG = {
  classic: { grav: 760, delay: 0.40, mult: 1.0, timed: 0, pulses: false },
  turbo: { grav: 1140, delay: 0.24, mult: 1.5, timed: 0, pulses: false },
  chaos: { grav: 820, delay: 0.36, mult: 2.0, timed: 0, pulses: true },
  blitz: { grav: 880, delay: 0.28, mult: 1.75, timed: 120, pulses: false }
};

const THEME_CONFIG = [
  { id: 'nebula', cost: 0, rim: '#6ee7ff', bgTop: '#070b1e', bgBot: '#12183a', nebA: 'rgba(56, 189, 248, 0.16)', nebB: 'rgba(192, 132, 252, 0.15)' },
  { id: 'kawaii', cost: 90, rim: '#f9a8d4', bgTop: '#241336', bgBot: '#3a1d54', nebA: 'rgba(244, 114, 182, 0.19)', nebB: 'rgba(103, 232, 249, 0.15)' },
  { id: 'cyber', cost: 160, rim: '#22d3ee', bgTop: '#02101a', bgBot: '#06263b', nebA: 'rgba(34, 211, 238, 0.18)', nebB: 'rgba(244, 63, 94, 0.14)' },
  { id: 'solar', cost: 240, rim: '#fb923c', bgTop: '#190806', bgBot: '#36120a', nebA: 'rgba(251, 146, 60, 0.2)', nebB: 'rgba(250, 204, 21, 0.14)' }
];

const MISSIONS = [
  { id: 'earth', reward: 40, check: (s) => s.maxTierRun >= 4 },
  { id: 'combo3', reward: 50, check: (s) => s.maxComboRun >= 3 },
  { id: 'fever', reward: 60, check: (s) => s.feverCountRun >= 1 },
  { id: 'saturn', reward: 80, check: (s) => s.maxTierRun >= 6 },
  { id: 'score1800', reward: 100, check: (s) => s.score >= 1800 },
  { id: 'bluestar', reward: 130, check: (s) => s.maxTierRun >= 8 },
  { id: 'sun', reward: 180, check: (s) => s.maxTierRun >= 9 }
];

const sound = new SoundEngine();

const el = {
  scoreVal: document.getElementById('scoreVal'),
  bestVal: document.getElementById('bestVal'),
  coinsVal: document.getElementById('coinsVal'),
  timerPill: document.getElementById('timerPill'),
  timerVal: document.getElementById('timerVal'),
  feverPill: document.getElementById('feverPill'),
  feverFill: document.getElementById('feverFill'),
  feverTxt: document.getElementById('feverTxt'),
  hudTitle: document.getElementById('hudTitle'),
  btnLang: document.getElementById('btnLang'),
  langTxt: document.getElementById('langTxt'),
  btnAudio: document.getElementById('btnAudio'),
  audioIco: document.getElementById('audioIco'),
  audioTxt: document.getElementById('audioTxt'),
  btnShopHud: document.getElementById('btnShopHud'),
  shopHudTxt: document.getElementById('shopHudTxt'),
  btnPause: document.getElementById('btnPause'),
  pauseIco: document.getElementById('pauseIco'),
  pauseTxt: document.getElementById('pauseTxt'),
  btnRestartHud: document.getElementById('btnRestartHud'),
  restartHudTxt: document.getElementById('restartHudTxt'),
  queueTitle: document.getElementById('queueTitle'),
  nextLbl: document.getElementById('nextLbl'),
  holdLbl: document.getElementById('holdLbl'),
  nextName: document.getElementById('nextName'),
  holdName: document.getElementById('holdName'),
  holdSlotBox: document.getElementById('holdSlotBox'),
  nextCanvas: document.getElementById('nextCanvas'),
  holdCanvas: document.getElementById('holdCanvas'),
  mobNextCanvas: document.getElementById('mobNextCanvas'),
  mobHoldCanvas: document.getElementById('mobHoldCanvas'),
  mobNextLbl: document.getElementById('mobNextLbl'),
  mobSwapTxt: document.getElementById('mobSwapTxt'),
  mobHoldBtn: document.getElementById('mobHoldBtn'),
  powersTitle: document.getElementById('powersTitle'),
  pwrShake: document.getElementById('pwrShake'),
  pwrDestroy: document.getElementById('pwrDestroy'),
  pwrEvolve: document.getElementById('pwrEvolve'),
  shakeName: document.getElementById('shakeName'),
  shakeSub: document.getElementById('shakeSub'),
  destroyName: document.getElementById('destroyName'),
  destroySub: document.getElementById('destroySub'),
  evolveName: document.getElementById('evolveName'),
  evolveSub: document.getElementById('evolveSub'),
  cntShake: document.getElementById('cntShake'),
  cntDestroy: document.getElementById('cntDestroy'),
  cntEvolve: document.getElementById('cntEvolve'),
  mobShakeBtn: document.getElementById('mobShakeBtn'),
  mobDestroyBtn: document.getElementById('mobDestroyBtn'),
  mobEvolveBtn: document.getElementById('mobEvolveBtn'),
  mobShakeTxt: document.getElementById('mobShakeTxt'),
  mobDestroyTxt: document.getElementById('mobDestroyTxt'),
  mobEvolveTxt: document.getElementById('mobEvolveTxt'),
  mobCntShake: document.getElementById('mobCntShake'),
  mobCntDestroy: document.getElementById('mobCntDestroy'),
  mobCntEvolve: document.getElementById('mobCntEvolve'),
  missionTitle: document.getElementById('missionTitle'),
  missionText: document.getElementById('missionText'),
  missionReward: document.getElementById('missionReward'),
  evoTitle: document.getElementById('evoTitle'),
  evoList: document.getElementById('evoList'),
  boardStage: document.getElementById('boardStage'),
  canvasFrame: document.getElementById('canvasFrame'),
  canvas: document.getElementById('gameCanvas'),
  toastEl: document.getElementById('toastEl'),
  dangerBadge: document.getElementById('dangerBadge'),
  dangerTxt: document.getElementById('dangerTxt'),
  tipDesktop: document.getElementById('tipDesktop'),
  tipTouch: document.getElementById('tipTouch'),
  menuOverlay: document.getElementById('menuOverlay'),
  heroBadge: document.getElementById('heroBadge'),
  menuTitle: document.getElementById('menuTitle'),
  menuSubtitle: document.getElementById('menuSubtitle'),
  menuEvoStrip: document.getElementById('menuEvoStrip'),
  modeGrid: document.getElementById('modeGrid'),
  btnStart: document.getElementById('btnStart'),
  startBtnTxt: document.getElementById('startBtnTxt'),
  btnShopMenu: document.getElementById('btnShopMenu'),
  shopMenuTxt: document.getElementById('shopMenuTxt'),
  shopOverlay: document.getElementById('shopOverlay'),
  shopTitle: document.getElementById('shopTitle'),
  shopDesc: document.getElementById('shopDesc'),
  themeGrid: document.getElementById('themeGrid'),
  btnBuyPowers: document.getElementById('btnBuyPowers'),
  buyPowersTxt: document.getElementById('buyPowersTxt'),
  btnAdStars: document.getElementById('btnAdStars'),
  adStarsTxt: document.getElementById('adStarsTxt'),
  btnCloseShop: document.getElementById('btnCloseShop'),
  closeShopTxt: document.getElementById('closeShopTxt'),
  pauseOverlay: document.getElementById('pauseOverlay'),
  pauseTitle: document.getElementById('pauseTitle'),
  pauseDesc: document.getElementById('pauseDesc'),
  btnResume: document.getElementById('btnResume'),
  resumeBtnTxt: document.getElementById('resumeBtnTxt'),
  btnPauseRestart: document.getElementById('btnPauseRestart'),
  pauseRestartTxt: document.getElementById('pauseRestartTxt'),
  btnPauseMenu: document.getElementById('btnPauseMenu'),
  pauseMenuTxt: document.getElementById('pauseMenuTxt'),
  overOverlay: document.getElementById('overOverlay'),
  endTitle: document.getElementById('endTitle'),
  endDesc: document.getElementById('endDesc'),
  endScore: document.getElementById('endScore'),
  endBest: document.getElementById('endBest'),
  endTier: document.getElementById('endTier'),
  endScoreLbl: document.getElementById('endScoreLbl'),
  endBestLbl: document.getElementById('endBestLbl'),
  endMaxTierLbl: document.getElementById('endMaxTierLbl'),
  btnRevive: document.getElementById('btnRevive'),
  reviveBtnTxt: document.getElementById('reviveBtnTxt'),
  btnPlayAgain: document.getElementById('btnPlayAgain'),
  playAgainTxt: document.getElementById('playAgainTxt'),
  btnOverMenu: document.getElementById('btnOverMenu'),
  overModesTxt: document.getElementById('overModesTxt')
};

const ctx = el.canvas.getContext('2d');

const state = {
  lang: 'en',
  isTouch: false,
  mode: 'classic',
  screen: 'menu', // 'menu' | 'playing' | 'paused' | 'over'
  shopOpen: false,
  isAdPlaying: false,
  isSdkPaused: false,
  isSdkMuted: false,
  isUserMuted: false,
  isUserPaused: false,
  isHidden: false,
  bestScore: 0,
  coins: 40,
  discovered: [0, 1, 2, 3, 4],
  ownedThemes: ['nebula'],
  activeTheme: 'nebula',
  missionIdx: 0,
  score: 0,
  blitzLeft: 0,
  fever: 0,
  feverTimer: 0,
  comboCount: 0,
  comboTimer: 0,
  maxComboRun: 0,
  feverCountRun: 0,
  maxTierRun: 0,
  secondChanceUsed: false,
  gamesPlayed: 0,
  currentTier: 0,
  nextTier: 1,
  holdTier: null,
  holdUsedThisTurn: false,
  dropCooldown: 0,
  aimX: W * 0.5,
  hoverPlanetId: null,
  activePowerMode: null, // null | 'destroy' | 'evolve'
  powers: { shake: 2, destroy: 2, evolve: 1 },
  planets: [],
  particles: [],
  rings: [],
  floatTexts: [],
  nextPlanetId: 1,
  overflowTimer: 0,
  pulseTimer: 9,
  shakeAmt: 0,
  flashAlpha: 0,
  toastTimer: 0,
  bgStars: Array.from({ length: 68 }, (_, idx) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 0.7 + Math.random() * 1.9,
    phase: Math.random() * Math.PI * 2,
    spd: 0.8 + Math.random() * 1.8,
    tint: ['#ffffff', '#bae6fd', '#f5d0fe', '#fde68a'][idx % 4]
  })),
  shootingStars: [],
  shootTimer: 2.2,
  keys: { left: false, right: false }
};

let platform = null;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let canvasPxW = W;
let canvasPxH = H;
let endReason = 'overflow';
let lastRunStars = 0;

function t() {
  return I18N[state.lang] || I18N.en;
}

function injectIcons() {
  document.querySelectorAll('[data-icon]').forEach((node) => {
    const key = node.getAttribute('data-icon');
    if (ICONS[key]) node.innerHTML = ICONS[key];
  });
}

function setTouchMode(isTouch) {
  state.isTouch = Boolean(isTouch);
  document.body.classList.toggle('is-touch', state.isTouch);
  updatePowerLabels();
}

function showToast(msg, dur = 2.0) {
  el.toastEl.textContent = msg;
  el.toastEl.classList.add('show');
  state.toastTimer = dur;
}

function syncAudioUi() {
  const muted = state.isUserMuted || state.isSdkMuted;
  el.audioIco.innerHTML = muted ? ICONS.audioOff : ICONS.audioOn;
  el.audioTxt.textContent = muted ? t().audioOff : t().audioOn;
}

function applyThemeCss() {
  document.body.classList.remove('theme-nebula', 'theme-kawaii', 'theme-cyber', 'theme-solar');
  document.body.classList.add(`theme-${state.activeTheme}`);
}

function saveProgress() {
  if (!platform) return;
  platform.saveState({
    bestScore: state.bestScore,
    discovered: state.discovered,
    coins: state.coins,
    ownedThemes: state.ownedThemes,
    activeTheme: state.activeTheme
  });
}

function weightedSpawnTier() {
  const r = Math.random();
  if (r < 0.34) return 0;
  if (r < 0.62) return 1;
  if (r < 0.82) return 2;
  if (r < 0.94) return 3;
  return 4;
}

function renderMiniCanvas(cvs, tier) {
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;
  c.clearRect(0, 0, w, h);
  if (tier === null || tier === undefined) return;
  const def = TIER_DEFS[tier];
  const r = Math.min(w, h) * 0.34;
  drawPlanetBody(c, w * 0.5, h * 0.5, r, tier, 0, 'calm', def, 0, 1, 1);
}

function renderMenuEvoStrip() {
  if (!el.menuEvoStrip) return;
  el.menuEvoStrip.innerHTML = '';
  const showcase = [0, 2, 4, 6, 8, 9, 10];
  showcase.forEach((tier, i) => {
    const cvs = document.createElement('canvas');
    const sz = 26 + Math.min(12, i * 2);
    cvs.width = sz;
    cvs.height = sz;
    cvs.title = t().tiers[tier] || '';
    const c = cvs.getContext('2d');
    const def = TIER_DEFS[tier];
    drawPlanetBody(c, sz * 0.5, sz * 0.5, sz * 0.34, tier, 0, tier >= 9 ? 'happy' : 'calm', def, 0, 1, 1);
    el.menuEvoStrip.appendChild(cvs);
    if (i < showcase.length - 1) {
      const arr = document.createElement('span');
      arr.className = 'menu-evo-arrow';
      arr.textContent = '›';
      el.menuEvoStrip.appendChild(arr);
    }
  });
}

function updatePowerLabels() {
  const tr = t();
  el.shakeName.textContent = tr.shakeName;
  el.shakeSub.textContent = state.isTouch ? tr.shakeSubTouch : tr.shakeSubDesktop;
  el.destroyName.textContent = tr.destroyName;
  el.destroySub.textContent = state.isTouch ? tr.destroySubTouch : tr.destroySubDesktop;
  el.evolveName.textContent = tr.evolveName;
  el.evolveSub.textContent = state.isTouch ? tr.evolveSubTouch : tr.evolveSubDesktop;
}

function applyI18n() {
  const tr = t();
  document.documentElement.lang = state.lang;
  document.title = tr.gameTitle;
  el.langTxt.textContent = state.lang.toUpperCase();
  el.hudTitle.textContent = tr.gameTitle;
  el.shopHudTxt.textContent = tr.shopBtn;
  el.restartHudTxt.textContent = tr.restartBtn;
  el.pauseTxt.textContent = state.screen === 'paused' ? tr.resumeHudBtn : tr.pauseBtn;
  el.pauseIco.innerHTML = state.screen === 'paused' ? ICONS.play : ICONS.pause;

  el.queueTitle.textContent = tr.queueTitle;
  el.nextLbl.textContent = tr.nextLbl;
  el.holdLbl.textContent = tr.holdLbl;
  el.mobNextLbl.textContent = tr.nextLbl;
  el.mobSwapTxt.textContent = tr.mobSwap;
  el.mobShakeTxt.textContent = tr.mobShake;
  el.mobDestroyTxt.textContent = tr.mobDestroy;
  el.mobEvolveTxt.textContent = tr.mobEvolve;

  el.powersTitle.textContent = tr.powersTitle;
  updatePowerLabels();

  el.missionTitle.textContent = tr.missionTitle;
  el.evoTitle.textContent = tr.evoTitle;
  el.tipDesktop.textContent = tr.tipDesktop;
  el.tipTouch.textContent = tr.tipTouch;

  el.heroBadge.textContent = tr.heroBadge;
  el.menuTitle.textContent = tr.gameTitle;
  el.menuSubtitle.innerHTML = tr.subtitle;
  renderMenuEvoStrip();
  el.startBtnTxt.textContent = tr.startBtn;
  el.shopMenuTxt.textContent = tr.shopBtn;

  el.shopTitle.textContent = tr.shopTitle;
  el.shopDesc.textContent = tr.shopDesc;
  el.buyPowersTxt.textContent = tr.buyPowersBtn;
  el.adStarsTxt.textContent = tr.adStarsBtn;
  el.closeShopTxt.textContent = tr.closeShopBtn;

  el.pauseTitle.textContent = tr.pauseTitle;
  el.pauseDesc.textContent = tr.pauseDesc;
  el.resumeBtnTxt.textContent = tr.resumeBtn;
  el.pauseRestartTxt.textContent = tr.restartBtn;
  el.pauseMenuTxt.textContent = tr.pauseMenuBtn;

  el.endScoreLbl.textContent = tr.endScoreLbl;
  el.endBestLbl.textContent = tr.endBestLbl;
  el.endMaxTierLbl.textContent = tr.endMaxTierLbl;
  el.reviveBtnTxt.textContent = tr.reviveBtn;
  el.playAgainTxt.textContent = tr.playAgainBtn;
  el.overModesTxt.textContent = tr.modesBtn;

  syncAudioUi();
  renderModeGrid();
  renderShopThemes();
  renderEvoList();
  renderMissionUi();
  renderSlotsAndHud();
  renderEndCopy();
}

function renderModeGrid() {
  const tr = t();
  el.modeGrid.innerHTML = '';
  Object.keys(MODE_CONFIG).forEach((key) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mode-card${state.mode === key ? ' selected' : ''}`;
    btn.innerHTML = `<span class="mode-name">${tr.modes[key].name}</span><span class="mode-sub">${tr.modes[key].sub}</span>`;
    btn.addEventListener('click', () => {
      sound.unlock();
      sound.play('click', 0.65);
      state.mode = key;
      renderModeGrid();
    });
    el.modeGrid.appendChild(btn);
  });
}

function renderShopThemes() {
  const tr = t();
  el.themeGrid.innerHTML = '';
  THEME_CONFIG.forEach((th) => {
    const owned = state.ownedThemes.includes(th.id);
    const equipped = state.activeTheme === th.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-card${equipped ? ' equipped' : ''}`;
    const status = equipped ? tr.equipped : owned ? tr.equip : tr.unlockFmt(th.cost);
    btn.innerHTML = `<span class="theme-name">${tr.themes[th.id]}</span><span class="theme-status">${status}</span>`;
    btn.addEventListener('click', () => {
      sound.unlock();
      sound.play('click', 0.65);
      if (owned) {
        state.activeTheme = th.id;
        applyThemeCss();
        saveProgress();
        renderShopThemes();
      } else if (state.coins >= th.cost) {
        state.coins -= th.cost;
        state.ownedThemes.push(th.id);
        state.activeTheme = th.id;
        applyThemeCss();
        saveProgress();
        renderSlotsAndHud();
        renderShopThemes();
        showToast(tr.toastTheme(tr.themes[th.id]));
      } else {
        showToast(tr.toastNeedStars(th.cost - state.coins));
      }
    });
    el.themeGrid.appendChild(btn);
  });

  const rewardedOk = platform ? platform.isRewardedSupported() : false;
  el.btnAdStars.style.display = rewardedOk ? '' : 'none';
}

function renderEvoList() {
  const tr = t();
  el.evoList.innerHTML = '';
  TIER_DEFS.forEach((def, idx) => {
    const unlocked = state.discovered.includes(idx);
    const row = document.createElement('div');
    row.className = `evo-item${unlocked ? ' unlocked' : ''}`;
    row.innerHTML = `
      <span class="evo-dot" style="background:radial-gradient(circle at 30% 30%, ${def.c1}, ${def.c2});"></span>
      <span class="evo-name">${idx + 1}. ${unlocked ? tr.tiers[idx] : '???'}</span>
      <span class="evo-pts">+${def.pts}</span>
    `;
    el.evoList.appendChild(row);
  });
}

function renderMissionUi() {
  const tr = t();
  if (state.missionIdx >= MISSIONS.length) {
    el.missionText.textContent = tr.missionDone;
    el.missionReward.textContent = tr.missionFree;
    return;
  }
  const m = MISSIONS[state.missionIdx];
  el.missionText.textContent = tr.missions[state.missionIdx];
  el.missionReward.textContent = tr.rewardFmt(m.reward);
}

function renderSlotsAndHud() {
  const tr = t();
  el.scoreVal.textContent = String(state.score);
  el.bestVal.textContent = String(state.bestScore);
  el.coinsVal.textContent = String(state.coins);

  const isBlitz = state.mode === 'blitz' && state.screen !== 'menu';
  el.timerPill.style.display = isBlitz ? 'inline-flex' : 'none';
  if (isBlitz) {
    const sec = Math.max(0, Math.ceil(state.blitzLeft));
    const mm = Math.floor(sec / 60);
    const ss = String(sec % 60).padStart(2, '0');
    el.timerVal.textContent = `${mm}:${ss}`;
  }

  const feverOn = state.feverTimer > 0;
  el.feverPill.classList.toggle('active', feverOn);
  el.canvasFrame.classList.toggle('fever', feverOn);
  el.feverFill.style.width = `${feverOn ? (state.feverTimer / 10) * 100 : state.fever}%`;
  el.feverTxt.textContent = feverOn ? tr.feverActiveLbl(Math.ceil(state.feverTimer)) : tr.feverLbl;

  el.nextName.textContent = tr.tiers[state.nextTier] || '-';
  el.holdName.textContent = state.holdTier !== null ? tr.tiers[state.holdTier] : tr.emptyHold;
  renderMiniCanvas(el.nextCanvas, state.nextTier);
  renderMiniCanvas(el.mobNextCanvas, state.nextTier);
  renderMiniCanvas(el.holdCanvas, state.holdTier);
  renderMiniCanvas(el.mobHoldCanvas, state.holdTier);

  el.cntShake.textContent = String(state.powers.shake);
  el.cntDestroy.textContent = String(state.powers.destroy);
  el.cntEvolve.textContent = String(state.powers.evolve);
  el.mobCntShake.textContent = String(state.powers.shake);
  el.mobCntDestroy.textContent = String(state.powers.destroy);
  el.mobCntEvolve.textContent = String(state.powers.evolve);

  const playing = state.screen === 'playing';
  el.pwrShake.disabled = !playing || state.powers.shake <= 0 || state.planets.length === 0;
  el.pwrDestroy.disabled = !playing || state.powers.destroy <= 0 || state.planets.length === 0;
  el.pwrEvolve.disabled = !playing || state.powers.evolve <= 0 || state.planets.length === 0;
  el.mobShakeBtn.disabled = el.pwrShake.disabled;
  el.mobDestroyBtn.disabled = el.pwrDestroy.disabled;
  el.mobEvolveBtn.disabled = el.pwrEvolve.disabled;

  el.pwrDestroy.classList.toggle('active', state.activePowerMode === 'destroy');
  el.pwrEvolve.classList.toggle('active', state.activePowerMode === 'evolve');
  el.mobDestroyBtn.classList.toggle('active', state.activePowerMode === 'destroy');
  el.mobEvolveBtn.classList.toggle('active', state.activePowerMode === 'evolve');
}

function renderEndCopy() {
  const tr = t();
  el.endTitle.textContent = endReason === 'time' ? tr.endTitleTime : tr.endTitleOverflow;
  el.endDesc.textContent = tr.endDescFmt(lastRunStars);
  el.endScore.textContent = String(state.score);
  el.endBest.textContent = String(state.bestScore);
  el.endTier.textContent = tr.tiers[state.maxTierRun] || tr.tiers[0];
  const canRevive =
    endReason !== 'time' &&
    !state.secondChanceUsed &&
    platform &&
    platform.isRewardedSupported();
  el.btnRevive.style.display = canRevive ? '' : 'none';
}

function updateOverlays() {
  const showPauseOverlay =
    state.screen === 'paused' &&
    state.isUserPaused &&
    !state.isAdPlaying &&
    !state.isSdkPaused;
  el.menuOverlay.classList.toggle('hidden', state.screen !== 'menu');
  el.pauseOverlay.classList.toggle('hidden', !showPauseOverlay);
  el.overOverlay.classList.toggle('hidden', state.screen !== 'over');
  el.shopOverlay.classList.toggle('hidden', !state.shopOpen);
  el.pauseTxt.textContent = showPauseOverlay ? t().resumeHudBtn : t().pauseBtn;
  el.pauseIco.innerHTML = showPauseOverlay ? ICONS.play : ICONS.pause;
}

function resizeCanvas() {
  const rect = el.boardStage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const targetRatio = W / H;
  let w = rect.width;
  let h = w / targetRatio;
  if (h > rect.height) {
    h = rect.height;
    w = h * targetRatio;
  }
  w = Math.max(160, Math.floor(w));
  h = Math.max(196, Math.floor(h));
  el.canvasFrame.style.width = `${w}px`;
  el.canvasFrame.style.height = `${h}px`;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasPxW = Math.round(w * dpr);
  canvasPxH = Math.round(h * dpr);
  if (el.canvas.width !== canvasPxW || el.canvas.height !== canvasPxH) {
    el.canvas.width = canvasPxW;
    el.canvas.height = canvasPxH;
  }
}

function spawnParticles(x, y, color, count = 14, speed = 220) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const sp = speed * (0.4 + Math.random() * 0.8);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: 2.2 + Math.random() * 3.4,
      color,
      life: 0.42 + Math.random() * 0.35,
      maxLife: 0.77
    });
  }
}

function addFloatText(x, y, text, color = '#fef08a', size = 18) {
  state.floatTexts.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
}

function checkMissions() {
  while (state.missionIdx < MISSIONS.length) {
    const m = MISSIONS[state.missionIdx];
    if (!m.check(state)) break;
    state.coins += m.reward;
    showToast(t().toastMission(m.reward), 2.4);
    state.missionIdx += 1;
    saveProgress();
  }
  renderMissionUi();
}

function startNewRun() {
  state.score = 0;
  state.planets = [];
  state.particles = [];
  state.rings = [];
  state.floatTexts = [];
  state.holdTier = null;
  state.holdUsedThisTurn = false;
  state.currentTier = weightedSpawnTier();
  state.nextTier = weightedSpawnTier();
  state.dropCooldown = 0.15;
  state.aimX = W * 0.5;
  state.fever = 0;
  state.feverTimer = 0;
  state.comboCount = 0;
  state.comboTimer = 0;
  state.maxComboRun = 0;
  state.feverCountRun = 0;
  state.maxTierRun = 0;
  state.secondChanceUsed = false;
  state.overflowTimer = 0;
  state.pulseTimer = 9;
  state.activePowerMode = null;
  state.powers = { shake: 2, destroy: 2, evolve: 1 };
  state.blitzLeft = MODE_CONFIG[state.mode].timed;
  state.isUserPaused = false;
  state.isSdkPaused = false;
  state.screen = 'playing';
  state.shopOpen = false;
  lastRunStars = 0;
  endReason = 'overflow';
  el.dangerBadge.classList.remove('show');
  updateOverlays();
  renderSlotsAndHud();
  resizeCanvas();
  sound.unlock();
}

async function restartWithAd(goToMenu = false) {
  if (state.gamesPlayed > 0 && platform) {
    await platform.showInterstitial('restart');
  }
  if (goToMenu) {
    state.screen = 'menu';
    updateOverlays();
    renderSlotsAndHud();
  } else {
    startNewRun();
  }
}

function finishGame(reason) {
  if (state.screen === 'over') return;
  endReason = reason;
  state.screen = 'over';
  state.activePowerMode = null;
  state.gamesPlayed += 1;
  el.dangerBadge.classList.remove('show');

  if (state.score > state.bestScore) {
    state.bestScore = state.score;
  }
  lastRunStars = Math.max(8, Math.floor(state.score / 85) + state.maxTierRun * 2);
  state.coins += lastRunStars;
  saveProgress();

  if (platform) {
    platform.track('game_over', { mode: state.mode, score: state.score, tier: state.maxTierRun });
  }
  sound.play('over', 0.8);
  renderEndCopy();
  renderSlotsAndHud();
  updateOverlays();
}

function isGameplayBlocked() {
  return state.isAdPlaying || state.isSdkPaused || state.isUserPaused || state.isHidden;
}

function dropCurrentPlanet() {
  if (state.screen !== 'playing' || isGameplayBlocked() || state.dropCooldown > 0 || state.activePowerMode) return;
  const def = TIER_DEFS[state.currentTier];
  const minX = WALL_L + def.r + 2;
  const maxX = WALL_R - def.r - 2;
  const x = Math.max(minX, Math.min(maxX, state.aimX));

  state.planets.push({
    id: state.nextPlanetId++,
    tier: state.currentTier,
    x,
    y: DROP_Y,
    vx: (Math.random() - 0.5) * 14,
    vy: 28,
    ang: (Math.random() - 0.5) * 0.2,
    vAng: (Math.random() - 0.5) * 0.5,
    age: 0,
    aboveTimer: 0,
    blinkTimer: 1.5 + Math.random() * 2.5,
    happyTimer: 0,
    squash: 0
  });

  state.currentTier = state.nextTier;
  state.nextTier = weightedSpawnTier();
  state.holdUsedThisTurn = false;
  state.dropCooldown = MODE_CONFIG[state.mode].delay;

  sound.unlock();
  sound.play('drop', 0.72, 0.96 + Math.random() * 0.08);
  renderSlotsAndHud();
}

function swapHold() {
  if (state.screen !== 'playing' || isGameplayBlocked() || state.holdUsedThisTurn) return;
  if (state.holdTier === null) {
    state.holdTier = state.currentTier;
    state.currentTier = state.nextTier;
    state.nextTier = weightedSpawnTier();
  } else {
    const tmp = state.currentTier;
    state.currentTier = state.holdTier;
    state.holdTier = tmp;
  }
  state.holdUsedThisTurn = true;
  sound.unlock();
  sound.play('swap', 0.75);
  renderSlotsAndHud();
}

function useShakePower() {
  if (state.screen !== 'playing' || isGameplayBlocked() || state.powers.shake <= 0 || state.planets.length === 0) return;
  state.powers.shake -= 1;
  state.activePowerMode = null;
  state.shakeAmt = 14;
  for (const p of state.planets) {
    p.vy -= 210 + Math.random() * 140;
    p.vx += (Math.random() - 0.5) * 260;
    p.vAng += (Math.random() - 0.5) * 4;
  }
  sound.play('power', 0.85);
  showToast(t().toastShake);
  renderSlotsAndHud();
}

function togglePowerTarget(kind) {
  if (state.screen !== 'playing' || isGameplayBlocked()) return;
  if (state.powers[kind] <= 0 || state.planets.length === 0) return;
  state.activePowerMode = state.activePowerMode === kind ? null : kind;
  sound.play('click', 0.6);
  renderSlotsAndHud();
}

function applyTargetedPower(planet) {
  if (!planet || !state.activePowerMode) return false;
  if (state.activePowerMode === 'destroy') {
    state.powers.destroy -= 1;
    state.activePowerMode = null;
    const def = TIER_DEFS[planet.tier];
    spawnParticles(planet.x, planet.y, def.glow, 18, 250);
    state.rings.push({ x: planet.x, y: planet.y, r: def.r * 0.4, maxR: def.r * 2.1, color: '#38bdf8', life: 0.35 });
    state.planets = state.planets.filter((p) => p.id !== planet.id);
    sound.play('power', 0.85, 1.15);
    showToast(t().toastZap);
    renderSlotsAndHud();
    return true;
  }
  if (state.activePowerMode === 'evolve') {
    if (planet.tier >= TIER_DEFS.length - 1) {
      showToast(t().toastMaxTier);
      return false;
    }
    state.powers.evolve -= 1;
    state.activePowerMode = null;
    planet.tier += 1;
    planet.happyTimer = 0.9;
    if (planet.tier > state.maxTierRun) state.maxTierRun = planet.tier;
    if (!state.discovered.includes(planet.tier)) {
      state.discovered.push(planet.tier);
      saveProgress();
      renderEvoList();
      showToast(t().toastNewTier(t().tiers[planet.tier]), 2.4);
    }
    const def = TIER_DEFS[planet.tier];
    spawnParticles(planet.x, planet.y, def.glow, 20, 260);
    state.rings.push({ x: planet.x, y: planet.y, r: def.r * 0.5, maxR: def.r * 2.2, color: def.glow, life: 0.42 });
    const gained = Math.round(def.pts * MODE_CONFIG[state.mode].mult * (state.feverTimer > 0 ? 2 : 1));
    state.score += gained;
    if (state.score > state.bestScore) state.bestScore = state.score;
    addFloatText(planet.x, planet.y - def.r * 0.4, `+${gained}`, def.glow, 20);
    sound.play('merge', 0.85, 1.05);
    checkMissions();
    renderSlotsAndHud();
    return true;
  }
  return false;
}

function handleMerge(a, b) {
  const mx = (a.x + b.x) * 0.5;
  const my = (a.y + b.y) * 0.5;
  const tier = a.tier;
  const mult = MODE_CONFIG[state.mode].mult;
  const feverMult = state.feverTimer > 0 ? 2 : 1;

  state.comboTimer = 1.15;
  state.comboCount += 1;
  if (state.comboCount > state.maxComboRun) state.maxComboRun = state.comboCount;

  if (state.feverTimer <= 0) {
    state.fever = Math.min(100, state.fever + 18 + tier * 2);
    if (state.fever >= 100) {
      state.fever = 0;
      state.feverTimer = 10;
      state.feverCountRun += 1;
      sound.play('fever', 0.9);
      showToast(t().toastFever, 2.3);
    }
  }

  if (state.comboCount >= 3) {
    showToast(t().toastCombo(state.comboCount), 1.5);
  }

  // Big Bang when two Black Holes merge
  if (tier >= TIER_DEFS.length - 1) {
    const ids = new Set([a.id, b.id]);
    const survivors = [];
    let clearedCount = 0;
    for (const p of state.planets) {
      if (ids.has(p.id)) continue;
      if (p.tier <= 4 || Math.hypot(p.x - mx, p.y - my) < 220) {
        clearedCount += 1;
        spawnParticles(p.x, p.y, TIER_DEFS[p.tier].glow, 10, 280);
      } else {
        survivors.push(p);
      }
    }
    state.planets = survivors;
    const bangPts = Math.round((2500 + clearedCount * 150) * mult * feverMult);
    state.score += bangPts;
    if (state.score > state.bestScore) state.bestScore = state.score;
    state.shakeAmt = 22;
    state.flashAlpha = 0.72;
    spawnParticles(mx, my, '#e879f9', 48, 380);
    state.rings.push({ x: mx, y: my, r: 24, maxR: 320, color: '#f0abfc', life: 0.65 });
    addFloatText(mx, my, `+${bangPts}`, '#fde047', 26);
    sound.play('bigbang', 0.95);
    showToast(t().toastBigBang, 2.6);
    if (platform) platform.onBigMerge(state.score);
    checkMissions();
    saveProgress();
    renderSlotsAndHud();
    return;
  }

  const nextTier = tier + 1;
  const def = TIER_DEFS[nextTier];
  const merged = {
    id: state.nextPlanetId++,
    tier: nextTier,
    x: Math.max(WALL_L + def.r + 1, Math.min(WALL_R - def.r - 1, mx)),
    y: Math.min(FLOOR_Y - def.r - 1, my),
    vx: (a.vx + b.vx) * 0.35,
    vy: Math.min(a.vy, b.vy) * 0.35 - 55,
    ang: 0,
    vAng: (a.vAng + b.vAng) * 0.3,
    age: 0.25,
    aboveTimer: 0,
    blinkTimer: 2.0,
    happyTimer: 0.85,
    squash: 0.28
  };

  state.planets = state.planets.filter((p) => p.id !== a.id && p.id !== b.id);
  state.planets.push(merged);

  const comboBonus = 1 + Math.min(0.6, (state.comboCount - 1) * 0.12);
  const gained = Math.round(def.pts * mult * feverMult * comboBonus);
  state.score += gained;
  if (state.score > state.bestScore) state.bestScore = state.score;

  if (nextTier > state.maxTierRun) state.maxTierRun = nextTier;
  if (!state.discovered.includes(nextTier)) {
    state.discovered.push(nextTier);
    saveProgress();
    renderEvoList();
    showToast(t().toastNewTier(t().tiers[nextTier]), 2.4);
  }

  spawnParticles(merged.x, merged.y, def.glow, 16 + nextTier * 2, 230);
  state.rings.push({ x: merged.x, y: merged.y, r: def.r * 0.5, maxR: def.r * 2.0, color: def.glow, life: 0.36 });
  addFloatText(merged.x, merged.y - def.r * 0.3, `+${gained}`, def.c1, 18 + Math.min(8, nextTier));

  const pitch = Math.max(0.72, 1.24 - nextTier * 0.045);
  sound.play('merge', 0.78, pitch);
  if (platform) platform.onScoreUpdate(state.score);
  checkMissions();
  renderSlotsAndHud();
}

function stepPhysics(dt) {
  const cfg = MODE_CONFIG[state.mode];
  const substeps = 8;
  const sdt = dt / substeps;
  const grav = cfg.grav;

  if (state.dropCooldown > 0) state.dropCooldown = Math.max(0, state.dropCooldown - dt);
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.comboCount = 0;
  }
  if (state.feverTimer > 0) {
    state.feverTimer = Math.max(0, state.feverTimer - dt);
  }
  if (cfg.timed > 0) {
    state.blitzLeft = Math.max(0, state.blitzLeft - dt);
    if (state.blitzLeft <= 0) {
      finishGame('time');
      return;
    }
  }
  if (cfg.pulses) {
    state.pulseTimer -= dt;
    if (state.pulseTimer <= 0) {
      state.pulseTimer = 8.5 + Math.random() * 2.5;
      const dir = Math.random() < 0.5 ? -1 : 1;
      for (const p of state.planets) {
        p.vx += dir * 240;
      }
      state.shakeAmt = 8;
      sound.play('power', 0.65, 0.9);
      showToast(dir < 0 ? t().toastPulseL : t().toastPulseR, 1.6);
    }
  }

  for (let s = 0; s < substeps; s++) {
    for (const p of state.planets) {
      const def = TIER_DEFS[p.tier];
      p.vy += grav * sdt;
      p.vx *= 0.996;
      p.vy *= 0.997;
      p.vAng *= 0.985;
      p.x += p.vx * sdt;
      p.y += p.vy * sdt;
      p.ang += p.vAng * sdt;

      if (p.x - def.r < WALL_L) {
        p.x = WALL_L + def.r;
        p.vx = Math.abs(p.vx) * 0.38;
      } else if (p.x + def.r > WALL_R) {
        p.x = WALL_R - def.r;
        p.vx = -Math.abs(p.vx) * 0.38;
      }

      if (p.y + def.r > FLOOR_Y) {
        p.y = FLOOR_Y - def.r;
        if (Math.abs(p.vy) > 45) {
          p.squash = Math.max(p.squash || 0, Math.min(0.24, Math.abs(p.vy) / 900));
          p.vy = -Math.abs(p.vy) * 0.25;
        } else {
          p.vy = 0;
        }
        p.vx *= 0.92;
        p.vAng = p.vx / Math.max(12, def.r);
      }
    }

    // Pairwise collisions & merges
    let mergedPair = null;
    for (let i = 0; i < state.planets.length; i++) {
      const a = state.planets[i];
      const da = TIER_DEFS[a.tier];
      for (let j = i + 1; j < state.planets.length; j++) {
        const b = state.planets[j];
        const db = TIER_DEFS[b.tier];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = da.r + db.r;
        const distSq = dx * dx + dy * dy;
        if (distSq >= minDist * minDist) continue;

        if (a.tier === b.tier && !mergedPair) {
          mergedPair = [a, b];
          break;
        }

        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;
        const invMassA = 1 / da.mass;
        const invMassB = 1 / db.mass;
        const invSum = invMassA + invMassB;

        a.x -= nx * overlap * (invMassA / invSum) * 0.85;
        a.y -= ny * overlap * (invMassA / invSum) * 0.85;
        b.x += nx * overlap * (invMassB / invSum) * 0.85;
        b.y += ny * overlap * (invMassB / invSum) * 0.85;

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const rest = 0.22;
          const jImp = (-(1 + rest) * vn) / invSum;
          a.vx -= jImp * invMassA * nx;
          a.vy -= jImp * invMassA * ny;
          b.vx += jImp * invMassB * nx;
          b.vy += jImp * invMassB * ny;

          const tx = -ny;
          const ty = nx;
          const vt = rvx * tx + rvy * ty;
          a.vAng -= (vt * 0.015) / da.r;
          b.vAng += (vt * 0.015) / db.r;
        }
      }
      if (mergedPair) break;
    }

    if (mergedPair) {
      handleMerge(mergedPair[0], mergedPair[1]);
    }
  }

  // Timers & Danger check
  let maxAbove = 0;
  for (const p of state.planets) {
    p.age += dt;
    if (p.happyTimer > 0) p.happyTimer = Math.max(0, p.happyTimer - dt);
    if (p.squash > 0) p.squash = Math.max(0, p.squash - dt * 2.6);
    p.blinkTimer -= dt;
    if (p.blinkTimer <= -0.14) p.blinkTimer = 2.0 + Math.random() * 2.8;

    const topY = p.y - TIER_DEFS[p.tier].r;
    if (p.age > 1.1 && topY < DANGER_Y && Math.hypot(p.vx, p.vy) < 190) {
      p.aboveTimer += dt;
      if (p.aboveTimer > maxAbove) maxAbove = p.aboveTimer;
    } else {
      p.aboveTimer = Math.max(0, p.aboveTimer - dt * 1.5);
    }
  }

  state.overflowTimer = maxAbove;
  if (state.overflowTimer > 0.35) {
    const left = Math.max(0, OVERFLOW_LIMIT - state.overflowTimer);
    el.dangerTxt.textContent = t().orbitalLimit(left.toFixed(1));
    el.dangerBadge.classList.add('show');
  } else {
    el.dangerBadge.classList.remove('show');
  }

  if (state.overflowTimer >= OVERFLOW_LIMIT) {
    finishGame('overflow');
  }
}

function drawPlanetBody(c, x, y, r, tier, ang, mood, def, nowSec = 0, sx = 1, sy = 1) {
  c.save();
  c.translate(x, y);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);

  // Subtle glow aura for higher tiers
  if (tier >= 5) {
    c.save();
    const pulse = tier >= 8 ? (0.28 + 0.08 * Math.sin(nowSec * 4 + tier)) : 0.18;
    c.globalAlpha = pulse;
    const aura = c.createRadialGradient(0, 0, r * 0.65, 0, 0, r * 1.42);
    aura.addColorStop(0, def.glow);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, r * 1.42, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Solar corona flare rays for stars
  if (def.type === 'sun' || def.type === 'bluestar') {
    c.save();
    c.rotate(nowSec * (def.type === 'sun' ? 0.35 : -0.45));
    c.fillStyle = def.type === 'sun' ? 'rgba(253, 224, 71, 0.22)' : 'rgba(147, 197, 253, 0.22)';
    const rays = def.type === 'sun' ? 10 : 8;
    for (let k = 0; k < rays; k++) {
      const a = (k / rays) * Math.PI * 2;
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(-r * 0.14, r * 0.88);
      c.lineTo(0, r * 1.24);
      c.lineTo(r * 0.14, r * 0.88);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.restore();
  }

  // Back half of 3D planetary rings (behind sphere)
  if (def.type === 'saturn' || def.type === 'blackhole' || def.type === 'neptune') {
    c.save();
    c.rotate(-0.26);
    c.strokeStyle =
      def.type === 'blackhole'
        ? 'rgba(192, 132, 252, 0.55)'
        : def.type === 'neptune'
        ? 'rgba(165, 243, 252, 0.42)'
        : 'rgba(253, 224, 71, 0.55)';
    c.lineWidth = def.type === 'neptune' ? Math.max(1.5, r * 0.06) : Math.max(2, r * 0.11);
    c.beginPath();
    c.ellipse(0, 0, r * (def.type === 'neptune' ? 1.22 : 1.32), r * 0.33, 0, Math.PI, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  c.save();
  c.rotate(ang);

  const grad = c.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
  grad.addColorStop(0, def.c1);
  grad.addColorStop(1, def.c2);

  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fillStyle = grad;
  c.fill();

  // Clip surface details inside sphere
  c.save();
  c.clip();
  if (def.type === 'rock' || def.type === 'moon' || def.type === 'mercury') {
    c.fillStyle = def.type === 'mercury' ? 'rgba(146, 64, 14, 0.24)' : 'rgba(15, 23, 42, 0.22)';
    c.beginPath();
    c.arc(-r * 0.35, -r * 0.15, r * 0.22, 0, Math.PI * 2);
    c.arc(r * 0.3, r * 0.32, r * 0.18, 0, Math.PI * 2);
    c.arc(r * 0.22, -r * 0.38, r * 0.13, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.16)';
    c.lineWidth = Math.max(1, r * 0.04);
    c.beginPath();
    c.arc(-r * 0.35, -r * 0.15, r * 0.22, 0.3, Math.PI + 0.3);
    c.stroke();
  } else if (def.type === 'mars') {
    c.fillStyle = 'rgba(127, 29, 29, 0.25)';
    c.fillRect(-r, -r * 0.25, r * 2, r * 0.18);
    c.fillRect(-r, r * 0.28, r * 2, r * 0.14);
    c.fillStyle = 'rgba(255, 255, 255, 0.48)';
    c.beginPath();
    c.ellipse(0, -r * 0.85, r * 0.45, r * 0.18, 0, 0, Math.PI * 2);
    c.fill();
  } else if (def.type === 'earth') {
    c.fillStyle = '#34d399';
    c.beginPath();
    c.ellipse(-r * 0.25, -r * 0.1, r * 0.35, r * 0.22, 0.4, 0, Math.PI * 2);
    c.ellipse(r * 0.32, r * 0.24, r * 0.26, r * 0.17, -0.3, 0, Math.PI * 2);
    c.ellipse(-r * 0.1, r * 0.56, r * 0.28, r * 0.14, 0.1, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.34)';
    c.beginPath();
    c.ellipse(r * 0.22, -r * 0.36, r * 0.28, r * 0.08, -0.2, 0, Math.PI * 2);
    c.ellipse(-r * 0.32, r * 0.28, r * 0.22, r * 0.07, 0.2, 0, Math.PI * 2);
    c.fill();
  } else if (def.type === 'jupiter' || def.type === 'neptune' || def.type === 'saturn') {
    c.fillStyle = def.type === 'saturn' ? 'rgba(255, 251, 235, 0.22)' : 'rgba(255, 255, 255, 0.18)';
    c.fillRect(-r, -r * 0.46, r * 2, r * 0.16);
    c.fillRect(-r, -r * 0.08, r * 2, r * 0.11);
    c.fillRect(-r, r * 0.22, r * 2, r * 0.15);
    if (def.type === 'jupiter') {
      c.fillStyle = 'rgba(239, 68, 68, 0.55)';
      c.beginPath();
      c.ellipse(r * 0.28, r * 0.28, r * 0.2, r * 0.12, -0.15, 0, Math.PI * 2);
      c.fill();
    }
  } else if (def.type === 'sun' || def.type === 'bluestar') {
    c.fillStyle = 'rgba(255, 255, 255, 0.22)';
    c.beginPath();
    c.arc(-r * 0.12, -r * 0.12, r * 0.52, 0, Math.PI * 2);
    c.fill();
  } else if (def.type === 'blackhole') {
    c.fillStyle = '#03010a';
    c.beginPath();
    c.arc(0, 0, r * 0.64, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(240, 171, 252, 0.72)';
    c.lineWidth = Math.max(1.5, r * 0.045);
    c.beginPath();
    c.arc(0, 0, r * 0.67, 0, Math.PI * 2);
    c.stroke();
  }

  // Bottom shadow crescent for 3D spherical volume
  const shade = c.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.4, 0, 0, r * 1.05);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(0.72, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(2, 6, 23, 0.34)');
  c.fillStyle = shade;
  c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();

  // Outer rim highlight
  c.lineWidth = Math.max(1.2, r * 0.045);
  c.strokeStyle = 'rgba(255,255,255,0.32)';
  c.beginPath();
  c.arc(0, 0, r - c.lineWidth * 0.5, 0, Math.PI * 2);
  c.stroke();

  // Glossy specular sheen
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.beginPath();
  c.ellipse(-r * 0.32, -r * 0.36, r * 0.25, r * 0.12, -0.6, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Front half of 3D planetary rings (in front of sphere)
  if (def.type === 'saturn' || def.type === 'blackhole' || def.type === 'neptune') {
    c.save();
    c.rotate(-0.26);
    c.strokeStyle =
      def.type === 'blackhole'
        ? 'rgba(232, 121, 249, 0.85)'
        : def.type === 'neptune'
        ? 'rgba(165, 243, 252, 0.65)'
        : 'rgba(254, 240, 138, 0.88)';
    c.lineWidth = def.type === 'neptune' ? Math.max(1.5, r * 0.06) : Math.max(2, r * 0.11);
    c.beginPath();
    c.ellipse(0, 0, r * (def.type === 'neptune' ? 1.22 : 1.32), r * 0.33, 0, 0.02, Math.PI - 0.02);
    c.stroke();
    c.restore();
  }

  // Reactive vector face (zero emojis!)
  if (r >= 13) {
    const eyeY = -r * 0.05;
    const eyeOff = r * 0.28;
    const eyeR = Math.max(1.6, r * 0.085);
    const faceCol = def.type === 'blackhole' ? '#f5d0fe' : '#0b1024';

    c.fillStyle = faceCol;
    c.strokeStyle = faceCol;
    c.lineWidth = Math.max(1.4, r * 0.065);
    c.lineCap = 'round';

    if (r >= 24 && (mood === 'happy' || mood === 'calm')) {
      c.save();
      c.fillStyle = def.type === 'mars' || def.type === 'sun' ? 'rgba(255, 237, 213, 0.35)' : 'rgba(244, 114, 182, 0.32)';
      c.beginPath();
      c.ellipse(-eyeOff * 1.18, eyeY + r * 0.16, r * 0.11, r * 0.06, 0, 0, Math.PI * 2);
      c.ellipse(eyeOff * 1.18, eyeY + r * 0.16, r * 0.11, r * 0.06, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    if (mood === 'happy') {
      [-eyeOff, eyeOff].forEach((ex) => {
        c.beginPath();
        c.arc(ex, eyeY + eyeR * 0.3, eyeR * 1.1, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
      });
    } else if (mood === 'blink') {
      [-eyeOff, eyeOff].forEach((ex) => {
        c.beginPath();
        c.moveTo(ex - eyeR, eyeY);
        c.lineTo(ex + eyeR, eyeY);
        c.stroke();
      });
    } else {
      [-eyeOff, eyeOff].forEach((ex) => {
        c.beginPath();
        c.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
        c.fill();
        if (r >= 20) {
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(ex - eyeR * 0.28, eyeY - eyeR * 0.28, eyeR * 0.36, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = faceCol;
        }
      });
    }

    const mouthY = r * 0.2;
    c.beginPath();
    if (mood === 'worried') {
      c.arc(0, mouthY + r * 0.08, r * 0.13, Math.PI * 1.15, Math.PI * 1.85);
    } else if (mood === 'happy') {
      c.arc(0, mouthY - r * 0.02, r * 0.16, 0.15, Math.PI - 0.15);
    } else {
      c.arc(0, mouthY, r * 0.12, 0.2, Math.PI - 0.2);
    }
    c.stroke();
  }

  c.restore();
}

function predictDropLanding(ax, r) {
  let landY = FLOOR_Y - r;
  let hitPlanet = null;
  for (const p of state.planets) {
    const pr = TIER_DEFS[p.tier].r;
    const dx = Math.abs(p.x - ax);
    const sumR = r + pr;
    if (dx < sumR) {
      const cy = p.y - Math.sqrt(sumR * sumR - dx * dx);
      if (cy < landY && cy > DROP_Y) {
        landY = cy;
        hitPlanet = p;
      }
    }
  }
  return { landY, hitPlanet };
}

function renderCanvas(nowSec) {
  const scale = canvasPxW / W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const th = THEME_CONFIG.find((x) => x.id === state.activeTheme) || THEME_CONFIG[0];
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, th.bgTop);
  bg.addColorStop(1, th.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  if (state.shakeAmt > 0.2) {
    ctx.translate((Math.random() - 0.5) * state.shakeAmt, (Math.random() - 0.5) * state.shakeAmt);
  }

  // Layered drifting nebula blooms inside chamber
  const n1x = W * 0.28 + Math.sin(nowSec * 0.25) * 28;
  const n1y = H * 0.34 + Math.cos(nowSec * 0.2) * 20;
  const neb1 = ctx.createRadialGradient(n1x, n1y, 12, n1x, n1y, 210);
  neb1.addColorStop(0, th.nebA);
  neb1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, W, H);

  const n2x = W * 0.72 + Math.cos(nowSec * 0.22) * 24;
  const n2y = H * 0.68 + Math.sin(nowSec * 0.18) * 18;
  const neb2 = ctx.createRadialGradient(n2x, n2y, 12, n2x, n2y, 220);
  neb2.addColorStop(0, th.nebB);
  neb2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, W, H);

  // Twinkling background stars inside chamber
  for (const s of state.bgStars) {
    const a = 0.22 + 0.62 * (0.5 + 0.5 * Math.sin(nowSec * s.spd + s.phase));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = s.tint || '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Occasional shooting stars
  for (const st of state.shootingStars) {
    const prog = Math.max(0, st.life / st.maxLife);
    ctx.save();
    ctx.globalAlpha = prog * 0.75;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(st.x - st.vx * 0.09, st.y - st.vy * 0.09);
    ctx.stroke();
    ctx.restore();
  }

  // Cyber theme subtle grid lines
  if (state.activeTheme === 'cyber') {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 40; y < H; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  // Danger zone glow + orbital limit line
  if (state.overflowTimer > 0.25) {
    const warnAlpha = 0.08 + 0.09 * Math.abs(Math.sin(nowSec * 9));
    const warnGrad = ctx.createLinearGradient(0, 0, 0, DANGER_Y);
    warnGrad.addColorStop(0, `rgba(251, 113, 133, ${(warnAlpha * 1.6).toFixed(2)})`);
    warnGrad.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = warnGrad;
    ctx.fillRect(WALL_L, 0, WALL_R - WALL_L, DANGER_Y);
  }
  const dangerPulse = state.overflowTimer > 0.25 ? 0.45 + 0.45 * Math.sin(nowSec * 12) : 0.3;
  ctx.save();
  ctx.setLineDash([8, 7]);
  ctx.strokeStyle = state.overflowTimer > 0.25
    ? `rgba(251, 113, 133, ${dangerPulse.toFixed(2)})`
    : 'rgba(148, 163, 184, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(WALL_L, DANGER_Y);
  ctx.lineTo(WALL_R, DANGER_Y);
  ctx.stroke();
  ctx.restore();

  // Floor & side walls + corner glow beacons
  ctx.save();
  ctx.strokeStyle = state.feverTimer > 0 ? '#f472b6' : th.rim;
  ctx.globalAlpha = state.feverTimer > 0 ? 0.72 : 0.46;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(WALL_L, 14);
  ctx.lineTo(WALL_L, FLOOR_Y);
  ctx.lineTo(WALL_R, FLOOR_Y);
  ctx.lineTo(WALL_R, 14);
  ctx.stroke();
  ctx.fillStyle = state.feverTimer > 0 ? '#f472b6' : th.rim;
  [[WALL_L, 14], [WALL_R, 14], [WALL_L, FLOOR_Y], [WALL_R, FLOOR_Y]].forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Aim guide, predictive landing ghost, match highlight & pending planet
  let matchHighlightId = null;
  if (state.screen === 'playing' && !state.activePowerMode && state.dropCooldown <= 0.12) {
    const def = TIER_DEFS[state.currentTier];
    const ax = Math.max(WALL_L + def.r + 2, Math.min(WALL_R - def.r - 2, state.aimX));
    const { landY, hitPlanet } = predictDropLanding(ax, def.r);
    if (hitPlanet && hitPlanet.tier === state.currentTier) {
      matchHighlightId = hitPlanet.id;
    }

    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = matchHighlightId ? 'rgba(110, 231, 255, 0.45)' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ax, DROP_Y + def.r);
    ctx.lineTo(ax, Math.max(DROP_Y + def.r, landY));
    ctx.stroke();

    // Subtle predictive landing ring
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = matchHighlightId ? '#6ee7ff' : def.glow;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ax, landY, def.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawPlanetBody(ctx, ax, DROP_Y, def.r, state.currentTier, 0, 'calm', def, nowSec, 1, 1);
  }

  // Planets
  for (const p of state.planets) {
    const def = TIER_DEFS[p.tier];
    const mood = p.aboveTimer > 0.35
      ? 'worried'
      : p.happyTimer > 0
      ? 'happy'
      : p.blinkTimer < 0
      ? 'blink'
      : 'calm';
    const sq = p.squash || 0;
    const sx = 1 + sq * 0.55;
    const sy = 1 - sq * 0.45;
    drawPlanetBody(ctx, p.x, p.y, def.r, p.tier, p.ang, mood, def, nowSec, sx, sy);

    if (p.id === matchHighlightId) {
      ctx.save();
      ctx.strokeStyle = '#6ee7ff';
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(nowSec * 9);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, def.r + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (state.activePowerMode && p.id === state.hoverPlanetId) {
      ctx.save();
      ctx.strokeStyle = state.activePowerMode === 'destroy' ? '#fb7185' : '#4ade80';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, def.r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Shockwave rings
  for (const r of state.rings) {
    const p = 1 - r.life / 0.45;
    const rad = r.r + (r.maxR - r.r) * Math.max(0, Math.min(1, p));
    ctx.save();
    ctx.globalAlpha = Math.max(0, r.life * 2);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Particles
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Floating score popups
  for (const ft of state.floatTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = `900 ${ft.size}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // Active chain combo canvas badge
  if (state.screen === 'playing' && state.comboCount >= 2 && state.comboTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.comboTimer * 2);
    ctx.font = '900 15px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde047';
    ctx.fillText(t().comboBanner(state.comboCount), WALL_L + 12, 30);
    ctx.restore();
  }

  if (state.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255,255,255,${state.flashAlpha.toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

function pointerToBoard(ev) {
  const rect = el.canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H
  };
}

function findPlanetAt(x, y) {
  for (let i = state.planets.length - 1; i >= 0; i--) {
    const p = state.planets[i];
    const r = TIER_DEFS[p.tier].r;
    if (Math.hypot(p.x - x, p.y - y) <= r + 10) return p;
  }
  return null;
}

function bindEvents() {
  el.canvas.addEventListener('pointerdown', (ev) => {
    if (isGameplayBlocked()) return;
    setTouchMode(ev.pointerType === 'touch');
    sound.unlock();
    if (state.screen !== 'playing') return;
    const pos = pointerToBoard(ev);
    state.aimX = pos.x;

    if (state.activePowerMode) {
      const target = findPlanetAt(pos.x, pos.y);
      if (target) applyTargetedPower(target);
      return;
    }
    if (ev.pointerType !== 'touch') {
      dropCurrentPlanet();
    }
  });

  el.canvas.addEventListener('pointermove', (ev) => {
    if (state.screen !== 'playing' || isGameplayBlocked()) return;
    const pos = pointerToBoard(ev);
    state.aimX = pos.x;
    if (state.activePowerMode) {
      const target = findPlanetAt(pos.x, pos.y);
      state.hoverPlanetId = target ? target.id : null;
    } else {
      state.hoverPlanetId = null;
    }
  });

  el.canvas.addEventListener('pointerup', (ev) => {
    if (state.screen !== 'playing' || isGameplayBlocked() || state.activePowerMode) return;
    if (ev.pointerType === 'touch') {
      const pos = pointerToBoard(ev);
      state.aimX = pos.x;
      dropCurrentPlanet();
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (isGameplayBlocked()) {
      if ((ev.key === 'p' || ev.key === 'P') && state.isUserPaused && !state.isAdPlaying && !state.isSdkPaused) {
        togglePause();
      }
      return;
    }
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.keys.left = true;
    if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.keys.right = true;
    if (ev.key === ' ' || ev.key === 'ArrowDown' || ev.key === 'Enter') {
      if (state.screen === 'playing' && !state.shopOpen) {
        ev.preventDefault();
        dropCurrentPlanet();
      }
    }
    if (ev.key === 'c' || ev.key === 'C') swapHold();
    if (ev.key === 'q' || ev.key === 'Q') useShakePower();
    if (ev.key === 'w' || ev.key === 'W') togglePowerTarget('destroy');
    if (ev.key === 'e' || ev.key === 'E') togglePowerTarget('evolve');
    if (ev.key === 'p' || ev.key === 'P') togglePause();
  });

  window.addEventListener('keyup', (ev) => {
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.keys.left = false;
    if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.keys.right = false;
  });

  el.btnStart.addEventListener('click', async () => {
    if (state.isAdPlaying) return;
    sound.unlock();
    sound.play('click', 0.7);
    if (platform && platform.name === 'gamemonetize' && state.gamesPlayed === 0) {
      await platform.showInterstitial('start');
    }
    startNewRun();
  });

  el.btnLang.addEventListener('click', () => {
    sound.unlock();
    sound.play('click', 0.65);
    state.lang = state.lang === 'en' ? 'es' : 'en';
    applyI18n();
  });

  el.btnAudio.addEventListener('click', () => {
    sound.unlock();
    state.isUserMuted = !state.isUserMuted;
    sound.setUserMuted(state.isUserMuted);
    syncAudioUi();
    if (!state.isUserMuted && !state.isSdkMuted) sound.play('click', 0.65);
  });

  const openShop = () => {
    sound.unlock();
    sound.play('click', 0.65);
    state.shopOpen = true;
    renderShopThemes();
    updateOverlays();
  };
  el.btnShopHud.addEventListener('click', openShop);
  el.btnShopMenu.addEventListener('click', openShop);
  el.btnCloseShop.addEventListener('click', () => {
    sound.play('click', 0.65);
    state.shopOpen = false;
    updateOverlays();
  });

  el.btnBuyPowers.addEventListener('click', () => {
    sound.play('click', 0.65);
    if (state.coins < 60) {
      showToast(t().toastNeedStars(60 - state.coins));
      return;
    }
    state.coins -= 60;
    state.powers.shake += 1;
    state.powers.destroy += 1;
    state.powers.evolve += 1;
    saveProgress();
    renderSlotsAndHud();
    showToast(t().toastPowersRecharged);
  });

  el.btnAdStars.addEventListener('click', async () => {
    if (!platform || state.isAdPlaying) return;
    const ok = await platform.showRewarded('shop_stars');
    state.isUserPaused = false;
    state.isSdkPaused = false;
    if (state.screen === 'paused') state.screen = 'playing';
    if (ok) {
      state.coins += 60;
      saveProgress();
      renderSlotsAndHud();
      showToast(t().toastStarsAd);
    }
    updateOverlays();
  });

  el.btnPause.addEventListener('click', togglePause);
  el.btnResume.addEventListener('click', togglePause);
  el.btnRestartHud.addEventListener('click', () => {
    sound.unlock();
    sound.play('click', 0.65);
    restartWithAd(false);
  });
  el.btnPauseRestart.addEventListener('click', () => restartWithAd(false));
  el.btnPauseMenu.addEventListener('click', () => restartWithAd(true));
  el.btnPlayAgain.addEventListener('click', () => restartWithAd(false));
  el.btnOverMenu.addEventListener('click', () => restartWithAd(true));

  el.btnRevive.addEventListener('click', async () => {
    if (!platform || state.secondChanceUsed || state.isAdPlaying) return;
    const ok = await platform.showRewarded('second_chance');
    state.isUserPaused = false;
    state.isSdkPaused = false;
    if (!ok) {
      updateOverlays();
      return;
    }
    state.secondChanceUsed = true;
    // Clear top planets above Y=300 (or highest 45%)
    const sorted = [...state.planets].sort((a, b) => a.y - b.y);
    const removeCount = Math.max(2, Math.ceil(sorted.length * 0.45));
    const toRemove = new Set(sorted.slice(0, removeCount).map((p) => p.id));
    for (const p of state.planets) {
      if (toRemove.has(p.id)) {
        spawnParticles(p.x, p.y, TIER_DEFS[p.tier].glow, 12, 220);
      }
    }
    state.planets = state.planets.filter((p) => !toRemove.has(p.id));
    for (const p of state.planets) p.aboveTimer = 0;
    state.overflowTimer = 0;
    state.screen = 'playing';
    el.dangerBadge.classList.remove('show');
    showToast(t().toastSecondChance, 2.2);
    updateOverlays();
    renderSlotsAndHud();
  });

  el.holdSlotBox.addEventListener('click', swapHold);
  el.mobHoldBtn.addEventListener('click', swapHold);
  el.pwrShake.addEventListener('click', useShakePower);
  el.mobShakeBtn.addEventListener('click', useShakePower);
  el.pwrDestroy.addEventListener('click', () => togglePowerTarget('destroy'));
  el.mobDestroyBtn.addEventListener('click', () => togglePowerTarget('destroy'));
  el.pwrEvolve.addEventListener('click', () => togglePowerTarget('evolve'));
  el.mobEvolveBtn.addEventListener('click', () => togglePowerTarget('evolve'));

  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(resizeCanvas).observe(el.boardStage);
  }

  document.addEventListener('visibilitychange', () => {
    const hidden = Boolean(document.hidden);
    state.isHidden = hidden;
    state.keys.left = false;
    state.keys.right = false;
    sound.setHiddenMuted(hidden);
  });

  window.addEventListener('pagehide', () => {
    state.isHidden = true;
    state.keys.left = false;
    state.keys.right = false;
    sound.setHiddenMuted(true);
  });

  window.addEventListener('pageshow', () => {
    if (!document.hidden) {
      state.isHidden = false;
      sound.setHiddenMuted(false);
    }
  });

  window.addEventListener('blur', () => {
    state.keys.left = false;
    state.keys.right = false;
  });

  window.addEventListener('focus', () => {
    if (!document.hidden) {
      state.isHidden = false;
      sound.setHiddenMuted(false);
    }
  });
}

function togglePause() {
  if (state.isAdPlaying || state.isSdkPaused) return;
  if (state.screen === 'playing') {
    state.isUserPaused = true;
    state.screen = 'paused';
    updateOverlays();
  } else if (state.screen === 'paused') {
    state.isUserPaused = false;
    state.screen = 'playing';
    updateOverlays();
  }
}

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.033, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;

  const frozen = state.isAdPlaying || state.isSdkPaused || state.isUserPaused || state.isHidden;

  if (!frozen) {
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) el.toastEl.classList.remove('show');
    }

    if (state.shakeAmt > 0) state.shakeAmt = Math.max(0, state.shakeAmt - dt * 38);
    if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 2.2);

    state.shootTimer -= dt;
    if (state.shootTimer <= 0) {
      state.shootTimer = 2.6 + Math.random() * 3.8;
      state.shootingStars.push({
        x: Math.random() * (W * 0.7),
        y: 20 + Math.random() * (H * 0.35),
        vx: 260 + Math.random() * 140,
        vy: 110 + Math.random() * 70,
        life: 0.45,
        maxLife: 0.45
      });
    }
    for (let i = state.shootingStars.length - 1; i >= 0; i--) {
      const st = state.shootingStars[i];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.life -= dt;
      if (st.life <= 0) state.shootingStars.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.rings.length - 1; i >= 0; i--) {
      state.rings[i].life -= dt;
      if (state.rings[i].life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      state.floatTexts[i].y -= 34 * dt;
      state.floatTexts[i].life -= dt;
      if (state.floatTexts[i].life <= 0) state.floatTexts.splice(i, 1);
    }

    if (state.screen === 'playing' && !state.shopOpen) {
      if (state.keys.left) state.aimX -= 310 * dt;
      if (state.keys.right) state.aimX += 310 * dt;
      stepPhysics(dt);
      if (state.mode === 'blitz' || state.feverTimer > 0) renderSlotsAndHud();
    }
  }

  renderCanvas(ts / 1000);
  requestAnimationFrame(loop);
}

async function boot() {
  injectIcons();
  resizeCanvas();

  platform = createPlatformAdapter({
    onAudioState(enabled) {
      state.isSdkMuted = !enabled;
      if (enabled && !document.hidden) {
        state.isHidden = false;
        sound.setHiddenMuted(false);
      }
      sound.setSdkMuted(state.isSdkMuted);
      syncAudioUi();
    },
    onPauseState(paused) {
      state.isSdkPaused = Boolean(paused);
      state.keys.left = false;
      state.keys.right = false;
      sound.setSdkPaused(state.isSdkPaused);
      if (!state.isSdkPaused && !state.isAdPlaying) {
        state.isUserPaused = false;
        if (!document.hidden) {
          state.isHidden = false;
          sound.setHiddenMuted(false);
        }
        if (state.screen === 'paused') state.screen = 'playing';
      }
      updateOverlays();
    },
    onVisibilityState(visible) {
      state.isHidden = !visible;
      sound.setHiddenMuted(!visible);
    },
    onAdState(active) {
      state.isAdPlaying = Boolean(active);
      state.keys.left = false;
      state.keys.right = false;
      sound.setAdPlaying(state.isAdPlaying);
      if (!state.isAdPlaying) {
        state.isSdkPaused = false;
        state.isUserPaused = false;
        sound.setSdkPaused(false);
        if (!document.hidden) {
          state.isHidden = false;
          sound.setHiddenMuted(false);
        }
        if (state.screen === 'paused') state.screen = 'playing';
      }
      updateOverlays();
    },
    onResize: resizeCanvas
  });

  const initData = await platform.init();
  platform.setLoadingProgress(55);
  await sound.preload();
  platform.setLoadingProgress(100);

  state.lang = String(initData.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  state.bestScore = Number(initData.bestScore || 0);
  state.discovered = Array.isArray(initData.discovered) && initData.discovered.length ? initData.discovered : [0, 1, 2, 3, 4];
  state.coins = Number(initData.coins ?? 40);
  state.ownedThemes = Array.isArray(initData.ownedThemes) && initData.ownedThemes.length ? initData.ownedThemes : ['nebula'];
  state.activeTheme = state.ownedThemes.includes(initData.activeTheme) ? initData.activeTheme : 'nebula';

  state.isSdkMuted = !initData.isAudioEnabled;
  sound.setSdkMuted(state.isSdkMuted);
  syncAudioUi();
  const touchCapable = !initData.isDesktop || ('ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth <= 980);
  setTouchMode(touchCapable);

  applyThemeCss();
  applyI18n();
  bindEvents();
  updateOverlays();
  resizeCanvas();

  platform.ready();
  requestAnimationFrame(loop);
}

boot();
