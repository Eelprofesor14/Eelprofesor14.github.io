import { I18N } from './i18n.js';
import { ICONS } from './icons.js';
import { SoundEngine } from './audio.js';
import { createPlatformAdapter } from './adapter.js';

const ROWS = 5;
const COLS = 9;
const STAGE_ORDER = ['plaza', 'night', 'storm', 'studio', 'gala', 'ballot'];

const STAGES = {
  plaza: {
    id: 'plaza', levelNum: 1, waves: 5,
    turfA: '#166534', turfB: '#15803d', skyA: '#1e3a5f', skyB: '#090f1d',
    skyVoteInterval: 5.6, startVotes: 175, speedBonus: 1.0, hpBonus: 1.0, scoreMult: 1.0, doubleBoss: false
  },
  night: {
    id: 'night', levelNum: 2, waves: 6,
    turfA: '#0f2942', turfB: '#133454', skyA: '#0b1120', skyB: '#020617',
    skyVoteInterval: 9.2, startVotes: 200, speedBonus: 1.05, hpBonus: 1.08, scoreMult: 1.25, doubleBoss: false
  },
  storm: {
    id: 'storm', levelNum: 3, waves: 6,
    turfA: '#14332b', turfB: '#112924', skyA: '#0f172a', skyB: '#020617',
    skyVoteInterval: 6.4, startVotes: 210, speedBonus: 1.1, hpBonus: 1.14, scoreMult: 1.4, doubleBoss: false
  },
  studio: {
    id: 'studio', levelNum: 4, waves: 7,
    turfA: '#1e1b4b', turfB: '#26215e', skyA: '#31104a', skyB: '#09071a',
    skyVoteInterval: 5.8, startVotes: 225, speedBonus: 1.15, hpBonus: 1.22, scoreMult: 1.6, doubleBoss: false
  },
  gala: {
    id: 'gala', levelNum: 5, waves: 7,
    turfA: '#1e3a5f', turfB: '#172e4d', skyA: '#3b0764', skyB: '#0f172a',
    skyVoteInterval: 4.9, startVotes: 250, speedBonus: 1.2, hpBonus: 1.28, scoreMult: 1.75, doubleBoss: false
  },
  ballot: {
    id: 'ballot', levelNum: 6, waves: 8,
    turfA: '#3b1520', turfB: '#2d1018', skyA: '#450a0a', skyB: '#09090b',
    skyVoteInterval: 5.2, startVotes: 300, speedBonus: 1.24, hpBonus: 1.38, scoreMult: 2.2, doubleBoss: true
  }
};

const FACTIONS = {
  blue: {
    id: 'blue', primary: '#3b82f6', dark: '#1d4ed8', light: '#93c5fd', accent: '#38bdf8',
    enemyPrimary: '#ef4444', enemyDark: '#991b1b', enemyLight: '#fca5a5', badgeClass: 'blue'
  },
  red: {
    id: 'red', primary: '#ef4444', dark: '#991b1b', light: '#fca5a5', accent: '#fb923c',
    enemyPrimary: '#3b82f6', enemyDark: '#1d4ed8', enemyLight: '#93c5fd', badgeClass: 'red'
  }
};

const UNIT_DEFS = [
  { id: 'fundraiser', key: '1', cost: 50, upgradeBase: 75, cooldown: 4.2, hp: 95 },
  { id: 'speaker', key: '2', cost: 100, upgradeBase: 90, cooldown: 3.8, hp: 115, fireRate: 1.28, damage: 25 },
  { id: 'podium', key: '3', cost: 50, upgradeBase: 60, cooldown: 9.2, hp: 680 },
  { id: 'factcheck', key: '4', cost: 150, upgradeBase: 110, cooldown: 5.8, hp: 120, fireRate: 1.42, damage: 22, slow: 0.50 },
  { id: 'doublemic', key: '5', cost: 200, upgradeBase: 140, cooldown: 7.2, hp: 135, fireRate: 1.3, damage: 24, burst: 2 },
  { id: 'pollbomb', key: '6', cost: 150, cooldown: 14.5, hp: 100, instant: true }
];

const ENEMY_TYPES = {
  canvasser: { hp: 115, speed: 0.34, dps: 22, score: 100, size: 1.0, ult: 6 },
  megaphone: { hp: 92, speed: 0.60, dps: 26, score: 140, size: 0.94, ult: 8 },
  armored: { hp: 270, armor: 155, speed: 0.28, dps: 30, score: 220, size: 1.08, ult: 11 },
  vaulter: { hp: 175, speed: 0.56, dps: 32, score: 210, size: 1.0, ult: 11, canVault: true },
  boss: { hp: 1400, armor: 460, speed: 0.20, dps: 62, score: 1400, size: 1.44, ult: 35 }
};

const WAVES = [
  { count: 8, interval: 4.4, pool: ['canvasser', 'canvasser', 'megaphone'] },
  { count: 12, interval: 3.7, pool: ['canvasser', 'megaphone', 'armored'] },
  { count: 16, interval: 3.1, pool: ['canvasser', 'megaphone', 'armored', 'vaulter'] },
  { count: 20, interval: 2.6, pool: ['megaphone', 'armored', 'vaulter', 'armored'] },
  { count: 23, interval: 2.25, pool: ['megaphone', 'armored', 'vaulter', 'armored'] },
  { count: 26, interval: 2.0, pool: ['megaphone', 'armored', 'vaulter', 'vaulter'] },
  { count: 29, interval: 1.82, pool: ['armored', 'vaulter', 'megaphone', 'armored'] },
  { count: 32, interval: 1.68, pool: ['armored', 'vaulter', 'armored', 'vaulter'] }
];

const sfx = new SoundEngine();

const appEl = document.getElementById('appRoot');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const stageWrap = document.getElementById('stageWrap');
const deckBar = document.getElementById('deckBar');
const votesDisplay = document.getElementById('votesDisplay');
const scoreDisplay = document.getElementById('scoreDisplay');
const bestDisplay = document.getElementById('bestDisplay');
const waveText = document.getElementById('waveText');
const waveFill = document.getElementById('waveFill');
const factionBadge = document.getElementById('factionBadge');
const unitDesc = document.getElementById('unitDesc');
const tipShortcut = document.getElementById('tipShortcut');
const waveBanner = document.getElementById('waveBanner');
const onboardPill = document.getElementById('onboardPill');
const bossHud = document.getElementById('bossHud');
const bossHudTitle = document.getElementById('bossHudTitle');
const bossFill = document.getElementById('bossFill');
const bossHpText = document.getElementById('bossHpText');

const startOverlay = document.getElementById('startOverlay');
const pauseOverlay = document.getElementById('pauseOverlay');
const endOverlay = document.getElementById('endOverlay');

const chooseBlueBtn = document.getElementById('chooseBlue');
const chooseRedBtn = document.getElementById('chooseRed');
const stageChoiceBtns = document.querySelectorAll('.stage-choice');
const startBtn = document.getElementById('startBtn');
const ultBtn = document.getElementById('ultBtn');
const autoVoteBtn = document.getElementById('autoVoteBtn');
const speedBtn = document.getElementById('speedBtn');
const pauseBtn = document.getElementById('pauseBtn');
const muteBtn = document.getElementById('muteBtn');
const langBtn = document.getElementById('langBtn');
const menuBtn = document.getElementById('menuBtn');
const resumeBtn = document.getElementById('resumeBtn');
const pauseRestartBtn = document.getElementById('pauseRestartBtn');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const endlessBtn = document.getElementById('endlessBtn');
const reviveBtn = document.getElementById('reviveBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const endMenuBtn = document.getElementById('endMenuBtn');

const endTitle = document.getElementById('endTitle');
const endDesc = document.getElementById('endDesc');
const endScore = document.getElementById('endScore');
const endWave = document.getElementById('endWave');
const endDefeated = document.getElementById('endDefeated');

const state = {
  lang: 'en',
  isDesktop: true,
  phase: 'menu',
  pausedByPlatform: false,
  adOpen: false,
  isUserPaused: false,
  isSdkMuted: false,
  isHidden: false,
  faction: 'blue',
  stage: 'plaza',
  endless: false,
  revivedThisRun: false,
  onboardStep: 0,
  votes: 175,
  score: 0,
  bestScore: 0,
  clearedStages: [],
  defeated: 0,
  wave: 0,
  waveSpawned: 0,
  waveTimer: 2.2,
  nextSpawnRow: 2,
  bossSpawned: false,
  skyVoteTimer: 4.0,
  ultCharge: 0,
  ultWaveX: -1,
  autoCollect: false,
  speedMult: 1,
  selectedUnit: 'fundraiser',
  cooldowns: {},
  units: [],
  enemies: [],
  projectiles: [],
  tokens: [],
  flyingTokens: [],
  particles: [],
  shockwaves: [],
  popups: [],
  mowers: [],
  confetti: [],
  weather: [],
  muzzleFlashes: [],
  screenFlash: 0,
  screenFlashColor: '#ffffff',
  lightningTimer: 5.5,
  shake: 0,
  time: 0,
  hoverCell: null
};

const geom = {
  w: 960, h: 540, dpr: 1,
  gridX: 118, gridY: 42, gridW: 792, gridH: 465, cellW: 88, cellH: 93
};

function t() {
  return I18N[state.lang] || I18N.en;
}

function isGameplayBlocked() {
  return state.adOpen || state.pausedByPlatform || state.isUserPaused || state.isHidden;
}

function syncPauseUi() {
  const tr = t();
  const showPause =
    state.phase === 'paused' &&
    state.isUserPaused &&
    !state.adOpen &&
    !state.pausedByPlatform;
  pauseOverlay.classList.toggle('hidden', !showPause);
  pauseBtn.innerHTML = `${showPause ? ICONS.play : ICONS.pause}<span>${showPause ? tr.resumeHudBtn : tr.pauseBtn}</span>`;
  pauseBtn.classList.toggle('active', showPause);
  updateDeckUI();
}

const platform = createPlatformAdapter({
  onAudioState(enabled) {
    state.isSdkMuted = !enabled;
    if (enabled && !document.hidden) {
      state.isHidden = false;
      sfx.setHiddenMuted(false);
    }
    sfx.setSdkMuted(state.isSdkMuted);
    updateMuteButton();
  },
  onPauseState(paused) {
    state.pausedByPlatform = Boolean(paused);
    sfx.setSdkPaused(state.pausedByPlatform);
    if (!state.pausedByPlatform && !state.adOpen) {
      state.isUserPaused = false;
      if (!document.hidden) {
        state.isHidden = false;
        sfx.setHiddenMuted(false);
      }
      if (state.phase === 'paused') state.phase = 'playing';
    }
    syncPauseUi();
  },
  onVisibilityState(visible) {
    state.isHidden = !visible;
    sfx.setHiddenMuted(!visible);
  },
  onAdState(open) {
    state.adOpen = Boolean(open);
    sfx.setAdPlaying(state.adOpen);
    if (!state.adOpen) {
      state.pausedByPlatform = false;
      state.isUserPaused = false;
      sfx.setSdkPaused(false);
      if (!document.hidden) {
        state.isHidden = false;
        sfx.setHiddenMuted(false);
      }
      if (state.phase === 'paused') state.phase = 'playing';
    }
    syncPauseUi();
  },
  onResize() {
    resizeCanvas();
  }
});

function getWaveConfig(waveIndex) {
  const stg = STAGES[state.stage];
  const maxW = stg.waves;
  if (waveIndex < maxW) {
    const base = WAVES[Math.min(waveIndex, WAVES.length - 1)];
    const isFinal = waveIndex === maxW - 1;
    return {
      count: base.count,
      interval: base.interval,
      pool: base.pool,
      boss: isFinal,
      doubleBoss: isFinal && stg.doubleBoss,
      hpScale: stg.hpBonus * (1 + waveIndex * 0.04)
    };
  }
  const extra = waveIndex - maxW + 1;
  return {
    count: 28 + extra * 5,
    interval: Math.max(1.05, 1.85 - extra * 0.12),
    pool: ['megaphone', 'armored', 'vaulter', 'armored'],
    boss: true,
    doubleBoss: extra >= 2 || stg.doubleBoss,
    hpScale: stg.hpBonus * (1.25 + extra * 0.24)
  };
}

function persistProgress() {
  platform.saveState(state.bestScore, state.clearedStages);
}

function markStageCleared(stageId) {
  if (!state.clearedStages.includes(stageId)) {
    state.clearedStages.push(stageId);
    persistProgress();
  }
}

function resizeCanvas() {
  const vw = Math.max(1, Math.floor(window.innerWidth || document.documentElement.clientWidth || 620));
  const vh = Math.max(1, Math.floor(window.innerHeight || document.documentElement.clientHeight || 349));
  if (appEl) {
    appEl.style.width = `${vw}px`;
    appEl.style.height = `${vh}px`;
  }

  const rect = stageWrap.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  geom.dpr = dpr;
  geom.w = Math.max(1, Math.floor(rect.width));
  geom.h = Math.max(1, Math.floor(rect.height));
  canvas.width = Math.floor(geom.w * dpr);
  canvas.height = Math.floor(geom.h * dpr);
  canvas.style.width = `${geom.w}px`;
  canvas.style.height = `${geom.h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const padLeft = Math.max(30, Math.min(92, geom.w * 0.105));
  const padRight = Math.max(10, geom.w * 0.028);
  const padTop = Math.max(8, Math.min(22, geom.h * 0.05));
  const padBottom = Math.max(8, Math.min(18, geom.h * 0.04));

  const availW = Math.max(100, geom.w - padLeft - padRight);
  const availH = Math.max(80, geom.h - padTop - padBottom);
  const cellW = availW / COLS;
  const maxCellH = cellW * 1.38;
  const gridH = Math.min(availH, maxCellH * ROWS);

  geom.gridX = padLeft;
  geom.gridW = availW;
  geom.gridH = gridH;
  geom.gridY = padTop + Math.max(0, (availH - gridH) * 0.45);
  geom.cellW = cellW;
  geom.cellH = gridH / ROWS;
  render();
}

function applyStaticIcons() {
  document.getElementById('brandIcon').innerHTML = ICONS.stage;
  document.getElementById('votesIcon').innerHTML = ICONS.beat;
  document.getElementById('scoreIcon').innerHTML = ICONS.score;
  document.getElementById('bestIcon').innerHTML = ICONS.trophy;
  document.getElementById('blueTeamIcon').innerHTML = ICONS.blueTeam;
  document.getElementById('redTeamIcon').innerHTML = ICONS.redTeam;
  menuBtn.innerHTML = `${ICONS.restart}<span></span>`;
  langBtn.innerHTML = `${ICONS.globe}<span></span>`;
}

function updateMuteButton() {
  const tr = t();
  const muted = sfx.userMuted || sfx.platformMuted;
  muteBtn.innerHTML = `${muted ? ICONS.audioOff : ICONS.audioOn}<span>${muted ? tr.audioOff : tr.audioOn}</span>`;
  muteBtn.classList.toggle('active', muted);
}

function applyLanguage() {
  const tr = t();
  document.documentElement.lang = state.lang;
  document.title = tr.gameTitle;
  document.getElementById('brandTitle').textContent = tr.gameTitle;
  document.getElementById('startTitle').textContent = tr.gameTitle;
  document.getElementById('startSubtitle').textContent = tr.subtitle;
  document.getElementById('teamSectionLabel').textContent = tr.teamSection;
  document.getElementById('stageSectionLabel').textContent = tr.stageSection;
  startBtn.textContent = tr.startBtn;
  document.getElementById('tipLegalNote').textContent = tr.tipNote;

  document.getElementById('blueTeamTitle').textContent = tr.teams.blue.name;
  document.getElementById('blueTeamSub').textContent = `vs ${tr.teams.blue.enemyName}`;
  document.getElementById('redTeamTitle').textContent = tr.teams.red.name;
  document.getElementById('redTeamSub').textContent = `vs ${tr.teams.red.enemyName}`;

  document.getElementById('pauseTitle').textContent = tr.pauseTitle;
  document.getElementById('pauseDesc').textContent = tr.pauseDesc;
  resumeBtn.textContent = tr.resumeBtn;
  pauseRestartBtn.textContent = tr.pauseRestartBtn;

  document.getElementById('endScoreLbl').textContent = tr.scoreLabel;
  document.getElementById('endWaveLbl').textContent = tr.waveLabel;
  document.getElementById('endDefeatedLbl').textContent = tr.defeatedLabel;
  endlessBtn.textContent = tr.endlessBtn;
  reviveBtn.innerHTML = `${ICONS.bolt}<span>${tr.reviveBtn}</span>`;
  playAgainBtn.textContent = tr.playAgainBtn;
  endMenuBtn.textContent = tr.backMenuBtn;

  bossHudTitle.textContent = tr.bossHudTitle;
  autoVoteBtn.innerHTML = `${ICONS.magnet}<span>${state.autoCollect ? tr.autoOn : tr.autoOff}</span>`;
  speedBtn.innerHTML = `${ICONS.fast}<span>${state.speedMult}x</span>`;
  pauseBtn.innerHTML = `${state.phase === 'paused' ? ICONS.play : ICONS.pause}<span>${state.phase === 'paused' ? tr.resumeHudBtn : tr.pauseBtn}</span>`;
  menuBtn.querySelector('span').textContent = tr.menuBtn;
  langBtn.querySelector('span').textContent = state.lang.toUpperCase();
  tipShortcut.textContent = isTouchLayout() ? tr.tipTouch : tr.tipDesktop;

  refreshStageBadges();
  buildDeck();
  selectTool(state.selectedUnit);
  updateMuteButton();
  updateHUD();
  updateOnboarding();
}

function buildDeck() {
  const tr = t();
  deckBar.innerHTML = '';
  UNIT_DEFS.forEach((u) => {
    const uTr = tr.units[u.id];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'unit-card';
    card.dataset.id = u.id;
    card.innerHTML = `
      <span class="key-hint">${u.key}</span>
      <span class="icon">${ICONS.units[u.id]}</span>
      <span class="name">${uTr.name}</span>
      <span class="cost">${ICONS.beat}<span>${u.cost}</span></span>
      <div class="cd-overlay"></div>
    `;
    card.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('click', 0.5);
      selectTool(u.id);
    });
    deckBar.appendChild(card);
  });

  const upg = document.createElement('button');
  upg.type = 'button';
  upg.className = 'unit-card tool-upgrade';
  upg.dataset.id = 'upgrade';
  upg.innerHTML = `
    <span class="key-hint">U</span>
    <span class="icon">${ICONS.units.upgrade}</span>
    <span class="name">${tr.toolUpgradeName}</span>
    <span class="cost" style="color:#d8b4fe;">${tr.toolUpgradeCost}</span>
  `;
  upg.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('click', 0.5);
    selectTool('upgrade');
  });
  deckBar.appendChild(upg);

  const shovel = document.createElement('button');
  shovel.type = 'button';
  shovel.className = 'unit-card';
  shovel.dataset.id = 'shovel';
  shovel.innerHTML = `
    <span class="key-hint">R</span>
    <span class="icon">${ICONS.units.shovel}</span>
    <span class="name">${tr.toolRemoveName}</span>
    <span class="cost" style="color:#94a3b8;">${tr.toolRemoveCost}</span>
  `;
  shovel.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('click', 0.5);
    selectTool('shovel');
  });
  deckBar.appendChild(shovel);
  updateDeckUI();
}

function getUpgradeCost(unit) {
  if (!unit || unit.level >= 3) return null;
  const def = UNIT_DEFS.find((d) => d.id === unit.type);
  if (!def || !def.upgradeBase) return null;
  return Math.round(def.upgradeBase * (unit.level === 1 ? 1 : 1.55));
}

function selectTool(id) {
  const tr = t();
  state.selectedUnit = id;
  if (id === 'shovel') {
    unitDesc.innerHTML = tr.toolRemoveDesc;
  } else if (id === 'upgrade') {
    unitDesc.innerHTML = tr.toolUpgradeDesc;
  } else {
    const def = UNIT_DEFS.find((u) => u.id === id);
    const uTr = tr.units[id];
    if (def && uTr) unitDesc.innerHTML = tr.unitDescFmt(uTr.name, def.cost, uTr.desc);
  }
  updateDeckUI();
}

function updateOnboarding() {
  if (state.phase !== 'playing' || state.onboardStep === 0 || state.stage !== 'plaza') {
    onboardPill.classList.add('hidden');
    return;
  }
  const tr = t();
  onboardPill.textContent = state.onboardStep === 1 ? tr.onboardStep1 : tr.onboardStep2;
  onboardPill.classList.remove('hidden');
}

function updateDeckUI() {
  const cards = deckBar.querySelectorAll('.unit-card');
  cards.forEach((card) => {
    const id = card.dataset.id;
    card.classList.toggle('selected', state.selectedUnit === id);
    if (id === 'shovel' || id === 'upgrade') return;
    const def = UNIT_DEFS.find((u) => u.id === id);
    const cd = state.cooldowns[id] || 0;
    const disabled = state.votes < def.cost || cd > 0 || state.phase !== 'playing';
    card.classList.toggle('disabled', disabled);
    const ov = card.querySelector('.cd-overlay');
    if (ov) {
      const pct = cd > 0 ? Math.min(100, (cd / def.cooldown) * 100) : 0;
      ov.style.height = pct + '%';
    }
  });
}

function updateHUD() {
  const tr = t();
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    persistProgress();
  }
  votesDisplay.textContent = Math.floor(state.votes);
  scoreDisplay.textContent = state.score;
  bestDisplay.textContent = state.bestScore;

  const stg = STAGES[state.stage];
  const wNum = state.wave + 1;
  waveText.textContent = state.endless
    ? tr.endlessCounter(wNum)
    : tr.waveCounter(stg.levelNum, Math.min(wNum, stg.waves), stg.waves);

  if (state.endless) {
    const cfg = getWaveConfig(state.wave);
    waveFill.style.width = Math.min(100, (state.waveSpawned / (cfg.count + 1)) * 100) + '%';
  } else {
    let totalBase = 0;
    for (let wi = 0; wi < stg.waves; wi++) {
      const c = getWaveConfig(wi);
      totalBase += c.count + (c.boss ? (c.doubleBoss ? 2 : 1) : 0);
    }
    waveFill.style.width = Math.min(100, (state.defeated / Math.max(1, totalBase)) * 100) + '%';
  }

  const f = FACTIONS[state.faction];
  factionBadge.textContent = tr.teams[state.faction].name;
  factionBadge.className = 'faction-pill ' + f.badgeClass;

  const pctUlt = Math.min(100, Math.floor(state.ultCharge));
  ultBtn.innerHTML = `${ICONS.bolt}<span>${pctUlt >= 100 ? tr.ultReady : tr.ultCharging(pctUlt)}</span>`;
  ultBtn.disabled = state.phase !== 'playing' || pctUlt < 100;
  ultBtn.classList.toggle('ult-ready', state.phase === 'playing' && pctUlt >= 100);

  const boss = state.enemies.find((e) => e.type === 'boss');
  if (boss && state.phase === 'playing') {
    const ratio = Math.max(0, (boss.hp + boss.armor) / (boss.maxHp + boss.maxArmor));
    bossHud.classList.add('show');
    bossFill.style.width = (ratio * 100) + '%';
    bossHpText.textContent = Math.ceil(ratio * 100) + '%';
  } else {
    bossHud.classList.remove('show');
  }
  updateDeckUI();
}

let bannerTimeout = null;
function showBanner(msg) {
  waveBanner.textContent = msg;
  waveBanner.classList.add('show');
  if (bannerTimeout) clearTimeout(bannerTimeout);
  bannerTimeout = setTimeout(() => waveBanner.classList.remove('show'), 2500);
}

function refreshStageBadges() {
  const tr = t();
  stageChoiceBtns.forEach((btn) => {
    const id = btn.dataset.stage;
    const stg = STAGES[id];
    const sTr = tr.stages[id];
    if (!stg || !sTr) return;
    const isCleared = state.clearedStages.includes(stg.id);
    btn.classList.toggle('cleared', isCleared);
    const lbl = btn.querySelector('.s-lvl');
    const titleEl = btn.querySelector('.s-title');
    const subEl = btn.querySelector('.s-sub');
    if (lbl) lbl.textContent = sTr.lvlLine(isCleared);
    if (titleEl) titleEl.textContent = sTr.name;
    if (subEl) subEl.textContent = sTr.sub;
  });
}

function initAmbientConfetti() {
  state.confetti = [];
  state.weather = [];
  if (state.stage === 'gala') {
    const colors = ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#fb923c'];
    for (let i = 0; i < 46; i++) {
      state.confetti.push({
        x: Math.random() * geom.w, y: Math.random() * geom.h,
        vy: 26 + Math.random() * 40, vx: (Math.random() - 0.5) * 24,
        size: 3.5 + Math.random() * 4.5, color: colors[i % colors.length], rot: Math.random() * Math.PI * 2
      });
    }
  } else if (state.stage === 'storm') {
    for (let i = 0; i < 75; i++) {
      state.weather.push({
        kind: 'rain', x: Math.random() * geom.w, y: Math.random() * geom.h,
        len: 12 + Math.random() * 14, vy: 360 + Math.random() * 160, vx: -75 - Math.random() * 35
      });
    }
  } else if (state.stage === 'ballot') {
    for (let i = 0; i < 42; i++) {
      state.weather.push({
        kind: 'ember', x: Math.random() * geom.w, y: Math.random() * geom.h,
        r: 1.5 + Math.random() * 2.5, vy: -18 - Math.random() * 30, vx: (Math.random() - 0.5) * 22,
        alpha: 0.35 + Math.random() * 0.6
      });
    }
  } else if (state.stage === 'night') {
    for (let i = 0; i < 36; i++) {
      state.weather.push({
        kind: 'star', x: Math.random() * geom.w, y: Math.random() * geom.h * 0.45,
        r: 0.9 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2
      });
    }
  } else if (state.stage === 'studio') {
    for (let i = 0; i < 16; i++) {
      state.weather.push({
        kind: 'bokeh', x: Math.random() * geom.w, y: Math.random() * geom.h,
        r: 8 + Math.random() * 16, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 10,
        color: i % 2 === 0 ? 'rgba(56,189,248,0.08)' : 'rgba(232,121,249,0.08)'
      });
    }
  }
}

function startGame() {
  const tr = t();
  sfx.unlock();
  sfx.play('click', 0.55);
  const stg = STAGES[state.stage];
  state.phase = 'playing';
  state.isUserPaused = false;
  state.pausedByPlatform = false;
  state.endless = false;
  state.revivedThisRun = false;
  state.onboardStep = state.stage === 'plaza' ? 1 : 0;
  state.votes = stg.startVotes;
  state.score = 0;
  state.defeated = 0;
  state.wave = 0;
  state.waveSpawned = 0;
  state.waveTimer = 2.6;
  state.nextSpawnRow = Math.floor(Math.random() * ROWS);
  state.bossSpawned = false;
  state.skyVoteTimer = stg.skyVoteInterval * 0.65;
  state.ultCharge = 0;
  state.ultWaveX = -1;
  state.speedMult = 1;
  state.cooldowns = {};
  state.units = [];
  state.enemies = [];
  state.projectiles = [];
  state.tokens = [];
  state.flyingTokens = [];
  state.particles = [];
  state.shockwaves = [];
  state.popups = [];
  state.muzzleFlashes = [];
  state.screenFlash = 0;
  state.lightningTimer = 4.5;
  state.shake = 0;
  state.time = 0;
  initAmbientConfetti();

  state.mowers = [];
  for (let r = 0; r < ROWS; r++) {
    state.mowers.push({ row: r, x: -0.36, active: false, used: false });
  }

  speedBtn.innerHTML = `${ICONS.fast}<span>1x</span>`;
  speedBtn.classList.remove('active');
  pauseBtn.innerHTML = `${ICONS.pause}<span>${tr.pauseBtn}</span>`;
  pauseBtn.classList.remove('active');

  startOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  endOverlay.classList.add('hidden');

  selectTool('fundraiser');
  updateHUD();
  updateOnboarding();
  platform.onStageStart(stg.levelNum);
  platform.track('stage_start', { stage: stg.id, level: stg.levelNum });
  showBanner(tr.bannerWave1(tr.stages[stg.id].name));
}

function continueEndless() {
  const tr = t();
  sfx.unlock();
  state.endless = true;
  state.phase = 'playing';
  state.wave += 1;
  state.waveSpawned = 0;
  state.bossSpawned = false;
  state.waveTimer = 3.0;
  state.votes += 150;
  endOverlay.classList.add('hidden');
  updateHUD();
  showBanner(tr.bannerEndlessStart(state.wave + 1));
}

function endGame(won) {
  const tr = t();
  const stg = STAGES[state.stage];
  state.phase = won ? 'won' : 'lost';
  updateOnboarding();
  if (won) {
    markStageCleared(stg.id);
    refreshStageBadges();
    platform.onStageWin();
  } else {
    platform.track('progression_failed', { step_id: 'tour_venue', step_index: stg.levelNum, wave: state.wave + 1 });
  }
  platform.onScoreUpdate(state.score);
  platform.track(won ? 'stage_win' : 'stage_loss', { stage: stg.id, score: state.score, wave: state.wave + 1 });
  sfx.play(won ? 'win' : 'lose', 0.8);

  const stageName = tr.stages[stg.id].name;
  const teamName = tr.teams[state.faction].name;
  endTitle.textContent = won ? tr.winTitle(stg.levelNum) : tr.loseTitle;
  endDesc.textContent = won ? tr.winDesc(stageName, teamName, stg.waves) : tr.loseDesc(stageName);
  endScore.textContent = state.score;
  endWave.textContent = state.endless ? `#${state.wave + 1}` : `${Math.min(state.wave + 1, stg.waves)}/${stg.waves}`;
  endDefeated.textContent = state.defeated;

  const nextIdx = STAGE_ORDER.indexOf(state.stage) + 1;
  const hasNext = won && nextIdx < STAGE_ORDER.length;
  nextLevelBtn.style.display = hasNext ? 'block' : 'none';
  if (hasNext) {
    const nextStg = STAGES[STAGE_ORDER[nextIdx]];
    nextLevelBtn.textContent = tr.nextLevelBtn(nextStg.levelNum, tr.stages[nextStg.id].name);
  }
  endlessBtn.style.display = won ? 'block' : 'none';
  reviveBtn.style.display = (!won && !state.revivedThisRun && platform.isRewardedSupported()) ? 'inline-flex' : 'none';
  endOverlay.classList.remove('hidden');
  updateHUD();
}

function addPopup(x, y, text, color, scale) {
  state.popups.push({ x, y, text, color: color || '#facc15', life: 1.05, maxLife: 1.05, scale: scale || 1 });
}

function addParticles(x, y, color, count, speed, opts) {
  const o = opts || {};
  const shape = o.shape || 'circle';
  const grav = o.gravity || 0;
  const glow = Boolean(o.glow);
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (0.35 + Math.random() * 0.95) * (speed || 90);
    const maxLife = (o.life || 0.45) + Math.random() * 0.35;
    state.particles.push({
      x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - (grav > 0 ? 45 : 0),
      r: (o.size || 2.8) + Math.random() * 3.4, color, shape, gravity: grav, glow,
      rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 10, life: maxLife, maxLife
    });
  }
}

function addMuzzleFlash(x, y, color) {
  state.muzzleFlashes.push({ x, y, color: color || '#facc15', life: 0.14, maxLife: 0.14 });
}

function triggerFlash(color, strength) {
  state.screenFlashColor = color || '#ffffff';
  state.screenFlash = Math.max(state.screenFlash, strength || 0.35);
}

function addShockwave(x, y, maxR, color) {
  state.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.42, maxLife: 0.42 });
}

function spawnToken(colX, startY, targetY, value) {
  state.tokens.push({
    x: colX, y: startY, targetY, value: value || 25, life: 11.0, bob: Math.random() * Math.PI * 2
  });
}

function collectToken(idx) {
  const token = state.tokens[idx];
  const tx = geom.gridX + token.x * geom.cellW;
  const ty = geom.gridY + token.y * geom.cellH;
  state.tokens.splice(idx, 1);
  state.votes += token.value;
  state.score += Math.round(10 * STAGES[state.stage].scoreMult);
  if (state.onboardStep === 2) {
    state.onboardStep = 0;
    updateOnboarding();
  }
  sfx.play('collect', 0.65);
  addParticles(tx, ty, '#facc15', 9, 75);
  addPopup(tx, ty - 10, `+${token.value}`, '#facc15');
  state.flyingTokens.push({ x: tx, y: ty, tx: 42, ty: 18, life: 0.36, maxLife: 0.36 });
  updateHUD();
}

function spawnEnemy(typeKey, forcedRow, hpScale) {
  const spec = ENEMY_TYPES[typeKey];
  const stg = STAGES[state.stage];
  const scale = hpScale || 1;
  const row = typeof forcedRow === 'number' ? forcedRow : state.nextSpawnRow;
  state.nextSpawnRow = Math.floor(Math.random() * ROWS);
  state.enemies.push({
    id: Math.random().toString(36).slice(2),
    type: typeKey, row, col: COLS + 0.38,
    hp: Math.round(spec.hp * scale), maxHp: Math.round(spec.hp * scale),
    armor: Math.round((spec.armor || 0) * scale), maxArmor: Math.round((spec.armor || 0) * scale),
    speed: spec.speed * stg.speedBonus, dps: spec.dps * (1 + (scale - 1) * 0.4),
    score: Math.round(spec.score * stg.scoreMult), ult: spec.ult, size: spec.size,
    canVault: Boolean(spec.canVault), vaultAnim: 0,
    summonTimer: typeKey === 'boss' ? 7.0 : 0,
    slowTimer: 0, stunTimer: 0, hitFlash: 0, walkPhase: Math.random() * Math.PI * 2, eating: false
  });
}

function triggerUltimate() {
  if (state.phase !== 'playing' || isGameplayBlocked() || state.ultCharge < 100) return;
  const tr = t();
  state.ultCharge = 0;
  state.ultWaveX = 0;
  state.shake = 0.58;
  triggerFlash('#e879f9', 0.42);
  sfx.play('ult', 0.85);
  showBanner(tr.bannerUlt);
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    e.stunTimer = 2.8;
    e.slowTimer = Math.max(e.slowTimer, 4.5);
    const ex = geom.gridX + e.col * geom.cellW;
    const ey = geom.gridY + (e.row + 0.5) * geom.cellH;
    addParticles(ex, ey, '#e879f9', 11, 100);
    damageEnemy(e, 180, i, true);
  }
  updateHUD();
}

function damageEnemy(enemy, dmg, index, isCrit) {
  const tr = t();
  enemy.hitFlash = 0.14;
  const ex = geom.gridX + enemy.col * geom.cellW;
  const ey = geom.gridY + (enemy.row + 0.42) * geom.cellH;
  if (isCrit) addPopup(ex, ey - 20, `${dmg}!`, '#fde047', 1.15);
  if (enemy.armor > 0) {
    const absorbed = Math.min(enemy.armor, dmg);
    enemy.armor -= absorbed;
    enemy.hp -= (dmg - absorbed);
    if (enemy.armor <= 0) {
      addParticles(ex, ey, '#cbd5e1', 15, 115);
      addPopup(ex, ey - 22, tr.popArmorBreak, '#e2e8f0');
    }
  } else {
    enemy.hp -= dmg;
  }

  if (enemy.hp <= 0) {
    addParticles(ex, ey, FACTIONS[state.faction].enemyPrimary, 16, 110);
    state.score += enemy.score;
    state.defeated += 1;
    state.ultCharge = Math.min(100, state.ultCharge + enemy.ult);
    if (Math.random() < 0.36 || enemy.type === 'boss') {
      spawnToken(
        Math.max(0.5, Math.min(COLS - 0.5, enemy.col)),
        enemy.row + 0.25, enemy.row + 0.65,
        enemy.type === 'boss' ? 75 : 25
      );
    }
    state.enemies.splice(index, 1);
    updateHUD();
  } else if (enemy.type === 'boss') {
    updateHUD();
  }
}

function getCanvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function handlePointerDown(evt) {
  if (state.phase !== 'playing' || isGameplayBlocked()) return;
  const tr = t();
  sfx.unlock();
  const pos = getCanvasPos(evt);

  for (let i = state.tokens.length - 1; i >= 0; i--) {
    const tk = state.tokens[i];
    const tx = geom.gridX + tk.x * geom.cellW;
    const ty = geom.gridY + tk.y * geom.cellH;
    if (Math.hypot(pos.x - tx, pos.y - ty) <= Math.max(32, geom.cellW * 0.54)) {
      collectToken(i);
      return;
    }
  }

  const col = Math.floor((pos.x - geom.gridX) / geom.cellW);
  const row = Math.floor((pos.y - geom.gridY) / geom.cellH);
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;

  const existingIdx = state.units.findIndex((u) => u.row === row && u.col === col);
  const cx = geom.gridX + (col + 0.5) * geom.cellW;
  const cy = geom.gridY + (row + 0.5) * geom.cellH;

  if (state.selectedUnit === 'shovel') {
    if (existingIdx !== -1) {
      const removed = state.units[existingIdx];
      const refund = Math.floor(removed.invested * 0.5);
      state.votes += refund;
      state.units.splice(existingIdx, 1);
      sfx.play('place', 0.6);
      addPopup(cx, cy - 10, `+${refund}`, '#cbd5e1');
      addParticles(cx, cy, '#94a3b8', 8, 60);
      updateHUD();
    }
    return;
  }

  if (state.selectedUnit === 'upgrade') {
    if (existingIdx !== -1) {
      const u = state.units[existingIdx];
      const cost = getUpgradeCost(u);
      if (cost !== null && state.votes >= cost) {
        state.votes -= cost;
        u.invested += cost;
        u.level += 1;
        u.maxHp = Math.round(u.maxHp * 1.48);
        u.hp = u.maxHp;
        u.pulse = 1.25;
        sfx.play('upgrade', 0.75);
        addParticles(cx, cy, '#facc15', 18, 98);
        addShockwave(cx, cy, geom.cellW * 0.72, '#d8b4fe');
        addPopup(cx, cy - 18, `★${u.level}`, '#f5d0fe', 1.15);
        updateHUD();
      } else if (u.level >= 3) {
        addPopup(cx, cy - 12, tr.popMax, '#94a3b8');
      } else if (cost !== null) {
        addPopup(cx, cy - 12, tr.popNeed(cost - Math.floor(state.votes)), '#f87171');
      }
    }
    return;
  }

  const def = UNIT_DEFS.find((u) => u.id === state.selectedUnit);
  if (!def) return;
  if (state.votes < def.cost || (state.cooldowns[def.id] || 0) > 0) return;

  if (def.instant) {
    state.votes -= def.cost;
    state.cooldowns[def.id] = def.cooldown;
    sfx.play('boom', 0.85);
    state.shake = 0.48;
    triggerFlash('#fde047', 0.45);
    addParticles(cx, cy, '#facc15', 28, 220, { shape: 'star', gravity: 180, glow: true, size: 4 });
    addParticles(cx, cy, '#ef4444', 24, 190, { shape: 'spark', gravity: 140, glow: true, size: 3.5 });
    addParticles(cx, cy, '#38bdf8', 18, 160, { shape: 'shard', gravity: 160, glow: true });
    addShockwave(cx, cy, geom.cellW * 1.75, '#facc15');
    addShockwave(cx, cy, geom.cellW * 1.25, '#f472b6');
    addPopup(cx, cy - 18, tr.popBomb, '#fde047', 1.2);
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (Math.abs(e.row - row) <= 1 && Math.abs(e.col - (col + 0.5)) <= 1.72) {
        damageEnemy(e, 500, i, false);
      }
    }
    updateHUD();
    return;
  }

  if (existingIdx !== -1) return;

  state.votes -= def.cost;
  state.cooldowns[def.id] = def.cooldown;
  state.units.push({
    type: def.id, row, col, level: 1, invested: def.cost,
    hp: def.hp, maxHp: def.hp, timer: def.id === 'fundraiser' ? 3.2 : 0.35, recoil: 0, pulse: 0.7
  });
  if (state.onboardStep === 1) {
    state.onboardStep = 2;
    updateOnboarding();
  }
  sfx.play('place', 0.7);
  addParticles(cx, cy, FACTIONS[state.faction].light, 11, 68);
  updateHUD();
}

function handlePointerMove(evt) {
  if (state.phase !== 'playing' || isGameplayBlocked()) { state.hoverCell = null; return; }
  const pos = getCanvasPos(evt);
  const col = Math.floor((pos.x - geom.gridX) / geom.cellW);
  const row = Math.floor((pos.y - geom.gridY) / geom.cellH);
  state.hoverCell = (col >= 0 && col < COLS && row >= 0 && row < ROWS) ? { row, col } : null;
}

function update(rawDt) {
  if (state.phase !== 'playing' || isGameplayBlocked()) return;
  const tr = t();
  const dt = Math.min(rawDt, 0.05) * state.speedMult;
  const stg = STAGES[state.stage];
  state.time += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - rawDt);

  if (state.ultWaveX >= 0) {
    state.ultWaveX += geom.w * 2.2 * rawDt;
    if (state.ultWaveX > geom.w + 120) state.ultWaveX = -1;
  }

  if (state.screenFlash > 0) state.screenFlash = Math.max(0, state.screenFlash - rawDt * 1.9);

  state.confetti.forEach((c) => {
    c.y += c.vy * rawDt;
    c.x += c.vx * rawDt + Math.sin(state.time * 2 + c.rot) * 8 * rawDt;
    c.rot += rawDt * 2.6;
    if (c.y > geom.h + 10) { c.y = -8; c.x = Math.random() * geom.w; }
  });

  state.weather.forEach((w) => {
    if (w.kind === 'rain') {
      w.x += w.vx * rawDt; w.y += w.vy * rawDt;
      if (w.y > geom.h + 16) { w.y = -16; w.x = Math.random() * (geom.w + 120); }
    } else if (w.kind === 'ember') {
      w.x += (w.vx + Math.sin(state.time * 2 + w.y * 0.02) * 14) * rawDt; w.y += w.vy * rawDt;
      if (w.y < -10) { w.y = geom.h + 10; w.x = Math.random() * geom.w; }
    } else if (w.kind === 'bokeh') {
      w.x += w.vx * rawDt; w.y += w.vy * rawDt;
      if (w.x < -30) w.x = geom.w + 30;
      if (w.x > geom.w + 30) w.x = -30;
      if (w.y < -30) w.y = geom.h + 30;
      if (w.y > geom.h + 30) w.y = -30;
    }
  });

  if (state.stage === 'storm') {
    state.lightningTimer -= rawDt;
    if (state.lightningTimer <= 0) {
      state.lightningTimer = 5.5 + Math.random() * 6.5;
      triggerFlash('#bae6fd', 0.34);
    }
  }

  if (state.stage === 'gala' && Math.random() < rawDt * 0.9) {
    const fx = geom.gridX + Math.random() * geom.gridW;
    const fy = geom.gridY + Math.random() * (geom.gridH * 0.35);
    const pal = ['#facc15', '#38bdf8', '#f472b6', '#4ade80'];
    addParticles(fx, fy, pal[Math.floor(Math.random() * pal.length)], 10, 95, { shape: 'star', gravity: 90, glow: true, size: 2.2 });
  }

  for (let i = state.muzzleFlashes.length - 1; i >= 0; i--) {
    state.muzzleFlashes[i].life -= rawDt;
    if (state.muzzleFlashes[i].life <= 0) state.muzzleFlashes.splice(i, 1);
  }

  let cdChanged = false;
  for (const k in state.cooldowns) {
    if (state.cooldowns[k] > 0) {
      state.cooldowns[k] = Math.max(0, state.cooldowns[k] - dt);
      cdChanged = true;
    }
  }
  if (cdChanged) updateDeckUI();

  state.skyVoteTimer -= dt;
  if (state.skyVoteTimer <= 0) {
    state.skyVoteTimer = stg.skyVoteInterval;
    spawnToken(0.6 + Math.random() * (COLS - 1.4), -0.35, 0.6 + Math.random() * (ROWS - 1.2), 25);
  }

  const currentWave = getWaveConfig(state.wave);
  if (state.waveSpawned < currentWave.count) {
    state.waveTimer -= dt;
    if (state.waveTimer <= 0) {
      const pick = currentWave.pool[Math.floor(Math.random() * currentWave.pool.length)];
      spawnEnemy(pick, state.nextSpawnRow, currentWave.hpScale || 1);
      state.waveSpawned += 1;
      state.waveTimer = currentWave.interval * (0.76 + Math.random() * 0.44);
    }
  } else if (currentWave.boss && !state.bossSpawned) {
    state.bossSpawned = true;
    if (currentWave.doubleBoss) {
      spawnEnemy('boss', 1, (currentWave.hpScale || 1) * 0.86);
      spawnEnemy('boss', 3, (currentWave.hpScale || 1) * 0.86);
      triggerFlash('#ef4444', 0.42);
      showBanner(tr.bannerDoubleBoss);
    } else {
      spawnEnemy('boss', 2, currentWave.hpScale || 1);
      triggerFlash('#facc15', 0.34);
      showBanner(tr.bannerBoss);
    }
    state.shake = 0.58;
    sfx.play('boss', 0.85);
    updateHUD();
  } else if (state.enemies.length === 0) {
    if (!state.endless && state.wave + 1 >= stg.waves) {
      endGame(true);
      return;
    }
    state.wave += 1;
    state.waveSpawned = 0;
    state.bossSpawned = false;
    state.waveTimer = 3.1;
    state.votes += 65;
    updateHUD();
    showBanner(state.endless ? tr.bannerEndlessWave(state.wave + 1) : tr.bannerWaveN(state.wave + 1, stg.waves));
  }

  for (let i = state.units.length - 1; i >= 0; i--) {
    const u = state.units[i];
    const def = UNIT_DEFS.find((d) => d.id === u.type);
    if (u.recoil > 0) u.recoil = Math.max(0, u.recoil - dt * 4.5);
    if (u.pulse > 0) u.pulse = Math.max(0, u.pulse - dt * 2.5);

    if (u.type === 'fundraiser') {
      u.timer -= dt;
      if (u.timer <= 0) {
        u.timer = u.level === 1 ? 5.6 : u.level === 2 ? 4.8 : 4.1;
        u.pulse = 1;
        const val = u.level === 1 ? 25 : u.level === 2 ? 35 : 45;
        spawnToken(u.col + 0.5 + (Math.random() - 0.5) * 0.25, u.row + 0.2, u.row + 0.65, val);
      }
    } else if (def && def.fireRate) {
      u.timer -= dt;
      if (u.timer <= 0) {
        const hasTarget = state.enemies.some((e) => e.row === u.row && e.col >= u.col + 0.15 && e.col <= COLS + 0.28);
        if (hasTarget) {
          const rateMult = u.level === 1 ? 1 : u.level === 2 ? 0.85 : 0.74;
          const dmgMult = u.level === 1 ? 1 : u.level === 2 ? 1.44 : 1.9;
          u.timer = def.fireRate * rateMult;
          u.recoil = 1;
          const shots = (def.burst || 1) + (u.type === 'doublemic' && u.level === 3 ? 1 : 0);
          const mx = geom.gridX + (u.col + 0.82) * geom.cellW;
          const my = geom.gridY + (u.row + 0.44) * geom.cellH;
          addMuzzleFlash(mx, my, def.slow ? '#38bdf8' : u.level === 3 ? '#fde047' : '#facc15');
          for (let s = 0; s < shots; s++) {
            const isCrit = u.level >= 2 && Math.random() < (u.level === 3 ? 0.24 : 0.14);
            state.projectiles.push({
              row: u.row, col: u.col + 0.68 - s * 0.22, speed: 6.1,
              damage: Math.round(def.damage * dmgMult * (isCrit ? 1.65 : 1)),
              slow: def.slow || 0, ice: Boolean(def.slow), gold: u.level === 3, crit: isCrit, trail: []
            });
          }
          sfx.play(def.slow ? 'ice' : 'shoot', 0.55);
        } else {
          u.timer = 0.18;
        }
      }
    }
  }

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.trail.push(p.col);
    if (p.trail.length > 7) p.trail.shift();
    p.col += p.speed * dt;
    if (p.col > COLS + 0.5) { state.projectiles.splice(i, 1); continue; }
    let hit = false;
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      if (e.row === p.row && Math.abs(e.col - p.col) < 0.36) {
        hit = true;
        if (p.slow) e.slowTimer = 3.8;
        const px = geom.gridX + p.col * geom.cellW;
        const py = geom.gridY + (p.row + 0.45) * geom.cellH;
        addParticles(px, py, p.ice ? '#38bdf8' : p.crit ? '#f472b6' : '#facc15', p.crit ? 12 : 6, p.crit ? 115 : 75, { shape: p.crit ? 'star' : p.ice ? 'shard' : 'spark', glow: true });
        if (p.crit) addShockwave(px, py, 28, '#f472b6');
        sfx.play(p.crit ? 'crit' : 'hit', 0.48);
        damageEnemy(e, p.damage, j, p.crit);
        break;
      }
    }
    if (hit) state.projectiles.splice(i, 1);
  }

  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
    if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
    if (e.vaultAnim > 0) e.vaultAnim = Math.max(0, e.vaultAnim - dt * 2.2);
    if (e.stunTimer > 0) { e.stunTimer = Math.max(0, e.stunTimer - dt); continue; }

    if (e.type === 'boss' && e.col < COLS - 0.5) {
      e.summonTimer -= dt;
      if (e.summonTimer <= 0) {
        e.summonTimer = 8.5;
        spawnEnemy('canvasser', Math.max(0, e.row - 1), 1);
        spawnEnemy('canvasser', Math.min(ROWS - 1, e.row + 1), 1);
        const bx = geom.gridX + e.col * geom.cellW;
        const by = geom.gridY + (e.row + 0.4) * geom.cellH;
        addPopup(bx, by - 30, tr.popSummon, '#fde047', 1.15);
        addShockwave(bx, by, geom.cellW * 1.1, '#facc15');
      }
    }

    const blockerIdx = state.units.findIndex(
      (u) => u.row === e.row && e.col >= u.col + 0.25 && e.col <= u.col + 0.94
    );
    const slowFactor = e.slowTimer > 0 ? 0.50 : 1.0;

    if (blockerIdx !== -1) {
      const blocker = state.units[blockerIdx];
      if (e.canVault && !(blocker.type === 'podium' && blocker.level >= 2)) {
        e.canVault = false;
        e.vaultAnim = 1.0;
        e.col = Math.max(0.1, blocker.col - 0.35);
        e.speed *= 0.68;
        sfx.play('vault', 0.65);
        const ex = geom.gridX + (blocker.col + 0.3) * geom.cellW;
        const ey = geom.gridY + (e.row + 0.3) * geom.cellH;
        addPopup(ex, ey - 16, tr.popJump, '#38bdf8');
        continue;
      } else if (e.canVault && blocker.type === 'podium' && blocker.level >= 2) {
        e.canVault = false;
        e.speed *= 0.68;
        const ex = geom.gridX + (blocker.col + 0.5) * geom.cellW;
        const ey = geom.gridY + (e.row + 0.3) * geom.cellH;
        addPopup(ex, ey - 16, tr.popBlocked, '#facc15');
      }

      e.eating = true;
      blocker.hp -= e.dps * slowFactor * dt;
      if (blocker.hp <= 0) {
        const bx = geom.gridX + (blocker.col + 0.5) * geom.cellW;
        const by = geom.gridY + (blocker.row + 0.5) * geom.cellH;
        addParticles(bx, by, '#cbd5e1', 11, 78);
        state.units.splice(blockerIdx, 1);
      }
    } else {
      e.eating = false;
      e.col -= e.speed * slowFactor * dt;
      e.walkPhase += dt * (e.slowTimer > 0 ? 4.2 : 8.2);
    }

    if (e.col <= -0.1) {
      const mower = state.mowers[e.row];
      if (mower && !mower.used) {
        mower.active = true;
        mower.used = true;
        sfx.play('cart', 0.8);
        showBanner(tr.bannerCart(e.row + 1));
      } else if (!mower || (mower.used && !mower.active)) {
        endGame(false);
        return;
      }
    }
  }

  state.mowers.forEach((m) => {
    if (!m.active) return;
    m.x += 7.6 * dt;
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const e = state.enemies[j];
      if (e.row === m.row && Math.abs(e.col - m.x) < 0.65) damageEnemy(e, 9999, j, false);
    }
    if (m.x > COLS + 1) m.active = false;
  });

  for (let i = state.tokens.length - 1; i >= 0; i--) {
    const tk = state.tokens[i];
    tk.bob += dt * 4.5;
    if (tk.y < tk.targetY) {
      tk.y = Math.min(tk.targetY, tk.y + 0.9 * dt);
    } else {
      if (state.autoCollect) { collectToken(i); continue; }
      tk.life -= dt;
      if (tk.life <= 0) state.tokens.splice(i, 1);
    }
  }

  for (let i = state.flyingTokens.length - 1; i >= 0; i--) {
    state.flyingTokens[i].life -= rawDt;
    if (state.flyingTokens[i].life <= 0) state.flyingTokens.splice(i, 1);
  }

  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.life -= rawDt;
    sw.r = sw.maxR * (1 - Math.max(0, sw.life / sw.maxLife));
    if (sw.life <= 0) state.shockwaves.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.vy += (pt.gravity || 0) * dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vx *= 0.94; pt.vy *= 0.96;
    pt.rot = (pt.rot || 0) + (pt.vrot || 0) * dt;
    pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pp = state.popups[i];
    pp.y -= 30 * dt;
    pp.life -= dt;
    if (pp.life <= 0) state.popups.splice(i, 1);
  }
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawBoard() {
  const tr = t();
  const f = FACTIONS[state.faction];
  const stg = STAGES[state.stage];

  const bgGrad = ctx.createLinearGradient(0, 0, 0, geom.h);
  bgGrad.addColorStop(0, stg.skyA);
  bgGrad.addColorStop(1, stg.skyB);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, geom.w, geom.h);

  state.weather.forEach((w) => {
    if (w.kind === 'star') {
      ctx.fillStyle = `rgba(248,250,252,${0.35 + Math.abs(Math.sin(state.time * 2.2 + w.phase)) * 0.6})`;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (w.kind === 'bokeh') {
      ctx.fillStyle = w.color;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const leftW = geom.gridX - 6;
  const capGrad = ctx.createLinearGradient(0, 0, leftW, 0);
  capGrad.addColorStop(0, f.dark);
  capGrad.addColorStop(0.55, '#1e293b');
  capGrad.addColorStop(1, '#334155');
  ctx.fillStyle = capGrad;
  ctx.fillRect(0, geom.gridY, leftW, geom.gridH);

  ctx.fillStyle = 'rgba(248, 250, 252, 0.14)';
  ctx.fillRect(leftW - 14, geom.gridY, 6, geom.gridH);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.08)';
  ctx.fillRect(leftW - 7, geom.gridY, 4, geom.gridH);
  for (let r = 0; r < ROWS; r++) {
    const py = geom.gridY + (r + 0.5) * geom.cellH;
    const danger = state.enemies.some((e) => e.row === r && e.col < 1.8);
    ctx.save();
    ctx.fillStyle = danger ? 'rgba(239, 68, 68, 0.85)' : 'rgba(250, 204, 21, 0.35)';
    if (danger) { ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 12; }
    ctx.beginPath();
    ctx.arc(leftW - 11, py, danger ? 6.5 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#facc15';
  ctx.globalAlpha = 0.65;
  ctx.fillRect(leftW - 2, geom.gridY, 3, geom.gridH);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = `900 ${Math.max(11, Math.floor(Math.min(geom.cellH * 0.22, leftW * 0.32)))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.translate(leftW * 0.22, geom.gridY + geom.gridH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(tr.stageBoardLabel, 0, 0);
  ctx.restore();

  const rightX = geom.gridX + geom.gridW;
  const rightGrad = ctx.createLinearGradient(rightX, 0, geom.w, 0);
  rightGrad.addColorStop(0, f.enemyDark);
  rightGrad.addColorStop(1, '#090f1d');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(rightX, geom.gridY, geom.w - rightX, geom.gridH);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = geom.gridX + c * geom.cellW;
      const y = geom.gridY + r * geom.cellH;
      const even = (r + c) % 2 === 0;
      ctx.fillStyle = even ? stg.turfA : stg.turfB;
      ctx.fillRect(x, y, geom.cellW + 0.5, geom.cellH + 0.5);

      ctx.fillStyle = even ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(x + 4, y + geom.cellH - 8, geom.cellW - 8, 3);
      if (state.stage === 'studio' && even) {
        ctx.strokeStyle = 'rgba(56,189,248,0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 3, y + 3, geom.cellW - 6, geom.cellH - 6);
      } else if (state.stage === 'ballot' && even) {
        ctx.fillStyle = 'rgba(250,204,21,0.045)';
        ctx.fillRect(x + 6, y + 6, geom.cellW - 12, geom.cellH - 12);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, geom.cellW, geom.cellH);
    }

    const currentWave = getWaveConfig(state.wave);
    if (state.phase === 'playing' && state.waveSpawned < currentWave.count && state.waveTimer < 1.8 && r === state.nextSpawnRow) {
      const pulse = 0.45 + Math.abs(Math.sin(state.time * 10)) * 0.55;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const ax = geom.gridX + geom.gridW + 10;
      const ay = geom.gridY + (r + 0.5) * geom.cellH;
      ctx.moveTo(ax - 7, ay);
      ctx.lineTo(ax + 4, ay - 7);
      ctx.lineTo(ax + 4, ay + 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = state.stage === 'studio' ? 'rgba(56,189,248,0.28)' : 'rgba(255,255,255,0.13)';
    ctx.lineWidth = state.stage === 'studio' ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(geom.gridX, geom.gridY + r * geom.cellH);
    ctx.lineTo(geom.gridX + geom.gridW, geom.gridY + r * geom.cellH);
    ctx.stroke();
  }

  if (state.stage === 'plaza') {
    ctx.save();
    const sun = ctx.createRadialGradient(geom.gridX + geom.gridW * 0.15, geom.gridY, 10, geom.gridX + geom.gridW * 0.25, geom.gridY + geom.gridH * 0.2, geom.gridW * 0.75);
    sun.addColorStop(0, 'rgba(254, 240, 138, 0.14)');
    sun.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(geom.gridX, geom.gridY, geom.gridW, geom.gridH);
    ctx.restore();
  } else if (state.stage === 'night') {
    ctx.save();
    const sweep1 = geom.gridX + geom.gridW * (0.3 + Math.sin(state.time * 0.85) * 0.2);
    const sweep2 = geom.gridX + geom.gridW * (0.7 + Math.cos(state.time * 0.7) * 0.2);
    [sweep1, sweep2].forEach((sx, idx) => {
      const spot = ctx.createRadialGradient(sx, geom.gridY + geom.gridH * 0.45, 16, sx, geom.gridY + geom.gridH * 0.45, geom.gridW * 0.34);
      spot.addColorStop(0, idx === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(250, 204, 21, 0.12)');
      spot.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(geom.gridX, geom.gridY, geom.gridW, geom.gridH);
    });
    ctx.restore();
  } else if (state.stage === 'studio') {
    ctx.save();
    const scanX = geom.gridX + ((state.time * 140) % (geom.gridW + 160)) - 80;
    const beam = ctx.createLinearGradient(scanX - 50, 0, scanX + 50, 0);
    beam.addColorStop(0, 'rgba(56,189,248,0)');
    beam.addColorStop(0.5, 'rgba(232,121,249,0.14)');
    beam.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(geom.gridX, geom.gridY, geom.gridW, geom.gridH);
    ctx.restore();
  } else if (state.stage === 'ballot') {
    ctx.save();
    const glow = ctx.createRadialGradient(geom.gridX + geom.gridW * 0.5, geom.gridY + geom.gridH * 0.5, 40, geom.gridX + geom.gridW * 0.5, geom.gridY + geom.gridH * 0.5, geom.gridW * 0.68);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.08)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0.26)');
    ctx.fillStyle = glow;
    ctx.fillRect(geom.gridX, geom.gridY, geom.gridW, geom.gridH);
    ctx.restore();
  }

  if (state.hoverCell && state.phase === 'playing') {
    const { row, col } = state.hoverCell;
    const x = geom.gridX + col * geom.cellW;
    const y = geom.gridY + row * geom.cellH;
    const unit = state.units.find((u) => u.row === row && u.col === col);

    // Subtle full-lane sightline to make lane alignment effortless
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fillRect(geom.gridX, geom.gridY + row * geom.cellH, geom.gridW, geom.cellH);

    if (state.selectedUnit === 'shovel') {
      ctx.fillStyle = unit ? 'rgba(239,68,68,0.4)' : 'rgba(148,163,184,0.16)';
      ctx.fillRect(x, y, geom.cellW, geom.cellH);
    } else if (state.selectedUnit === 'upgrade') {
      const cost = getUpgradeCost(unit);
      const canUpg = unit && cost !== null && state.votes >= cost;
      ctx.fillStyle = canUpg ? 'rgba(192,132,252,0.36)' : 'rgba(148,163,184,0.18)';
      ctx.fillRect(x, y, geom.cellW, geom.cellH);
      if (unit && cost !== null) {
        ctx.fillStyle = '#0f172a';
        roundRect(ctx, x + 5, y + 4, geom.cellW - 10, 20, 6);
        ctx.fill();
        ctx.fillStyle = canUpg ? '#facc15' : '#f87171';
        ctx.font = '800 10.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`★${unit.level + 1}: ${cost}`, x + geom.cellW / 2, y + 17);
      }
    } else {
      const def = UNIT_DEFS.find((u) => u.id === state.selectedUnit);
      if (def) {
        const canAfford = state.votes >= def.cost && (state.cooldowns[def.id] || 0) <= 0;
        const valid = canAfford && (def.instant || !unit);
        ctx.fillStyle = valid ? 'rgba(250, 204, 21, 0.25)' : 'rgba(239, 68, 68, 0.28)';
        ctx.fillRect(x, y, geom.cellW, geom.cellH);
        ctx.strokeStyle = valid ? '#facc15' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, geom.cellW - 4, geom.cellH - 4);
      }
    }
  }
}

function drawMowers() {
  state.mowers.forEach((m) => {
    if (m.used && !m.active) return;
    const x = geom.gridX + m.x * geom.cellW;
    const y = geom.gridY + (m.row + 0.5) * geom.cellH;
    const w = Math.min(geom.cellW * 0.58, 44);
    const h = Math.min(geom.cellH * 0.42, 34);

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, -w / 2, -h / 2, w, h, 5);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = FACTIONS[state.faction].primary;
    ctx.fillRect(-w / 2 + 2, 0, w - 4, 4);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TV', 0, -2);

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -h / 2 - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-w * 0.26, h / 2, 4.5, 0, Math.PI * 2);
    ctx.arc(w * 0.26, h / 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawUnits() {
  const f = FACTIONS[state.faction];
  state.units.forEach((u) => {
    const cx = geom.gridX + (u.col + 0.5) * geom.cellW - u.recoil * 6;
    const cy = geom.gridY + (u.row + 0.52) * geom.cellH;
    const r = Math.min(geom.cellW, geom.cellH) * 0.34;
    const bob = Math.sin(state.time * 4.2 + u.col + u.row) * 2;
    const stretch = 1 + u.pulse * 0.14;

    ctx.save();
    ctx.translate(cx, cy + bob);

    if (u.level === 3) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.94, r * 0.88, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(stretch, 2 - stretch);

    if (u.type === 'podium') {
      const hpRatio = u.hp / u.maxHp;
      const tall = u.level >= 2 ? 1.08 : 0.95;
      ctx.fillStyle = hpRatio > 0.5 ? '#b45309' : hpRatio > 0.25 ? '#92400e' : '#78350f';
      roundRect(ctx, -r * 0.85, -r * tall, r * 1.7, r * (tall + 0.85), 8);
      ctx.fill();
      ctx.strokeStyle = u.level === 3 ? '#facc15' : u.level === 2 ? '#e2e8f0' : f.light;
      ctx.lineWidth = u.level >= 2 ? 3.5 : 2.5;
      ctx.stroke();

      ctx.fillStyle = '#d97706';
      roundRect(ctx, -r * 0.98, -r * (tall + 0.12), r * 1.96, r * 0.32, 4);
      ctx.fill();

      ctx.fillStyle = f.primary;
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (hpRatio < 0.65) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.42, -r * 0.45);
        ctx.lineTo(0, -r * 0.05);
        ctx.lineTo(r * 0.35, -r * 0.35);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = u.type === 'factcheck' ? '#0369a1' : u.type === 'fundraiser' ? '#a16207' : f.dark;
      roundRect(ctx, -r * 0.68, -r * 0.1, r * 1.36, r * 0.98, 8);
      ctx.fill();
      ctx.strokeStyle = u.level === 3 ? '#facc15' : '#f8fafc';
      ctx.lineWidth = u.level === 3 ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, -r * 0.1);
      ctx.lineTo(r * 0.22, -r * 0.1);
      ctx.lineTo(0, r * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = u.type === 'fundraiser' ? '#facc15' : f.primary;
      ctx.beginPath();
      ctx.moveTo(-r * 0.09, -r * 0.05);
      ctx.lineTo(r * 0.09, -r * 0.05);
      ctx.lineTo(0, r * 0.56);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -r * 0.48, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (u.type === 'factcheck') {
        ctx.fillStyle = '#38bdf8';
        roundRect(ctx, -r * 0.4, -r * 0.64, r * 0.85, r * 0.24, 4);
        ctx.fill();
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, -r * 0.58, r * 0.46, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-r * 0.12, -r * 0.45, 2.2, 0, Math.PI * 2);
        ctx.arc(r * 0.2, -r * 0.45, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (u.type === 'fundraiser') {
        ctx.fillStyle = '#facc15';
        roundRect(ctx, r * 0.32, r * 0.15, r * 0.62, r * 0.46, 4);
        ctx.fill();
        ctx.strokeStyle = '#713f12';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (u.type === 'speaker' || u.type === 'factcheck') {
        ctx.fillStyle = u.type === 'factcheck' ? '#7dd3fc' : '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(r * 0.35, -r * 0.15);
        ctx.lineTo(r * 1.05, -r * 0.35);
        ctx.lineTo(r * 1.05, r * 0.18);
        ctx.lineTo(r * 0.35, r * 0.05);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (u.type === 'doublemic') {
        ctx.fillStyle = u.level === 3 ? '#facc15' : '#e2e8f0';
        roundRect(ctx, r * 0.4, -r * 0.38, r * 0.68, r * 0.24, 4);
        ctx.fill();
        roundRect(ctx, r * 0.4, r * 0.02, r * 0.68, r * 0.24, 4);
        ctx.fill();
      }
    }

    ctx.scale(1 / stretch, 1 / (2 - stretch));

    if (u.level > 1) {
      ctx.fillStyle = '#facc15';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★'.repeat(u.level), 0, r + 11);
    }

    if (u.hp < u.maxHp) {
      const bw = r * 1.9;
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(-bw / 2, -r - 15, bw, 5);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-bw / 2, -r - 15, bw * Math.max(0, u.hp / u.maxHp), 5);
    }

    ctx.restore();
  });
}

function drawEnemies() {
  const tr = t();
  const f = FACTIONS[state.faction];
  state.enemies.forEach((e) => {
    const cx = geom.gridX + e.col * geom.cellW;
    const jumpArc = e.vaultAnim > 0 ? Math.sin(e.vaultAnim * Math.PI) * geom.cellH * 0.55 : 0;
    const cy = geom.gridY + (e.row + 0.5) * geom.cellH - jumpArc;
    const r = Math.min(geom.cellW, geom.cellH) * 0.32 * e.size;
    const wobble = Math.sin(e.walkPhase) * 3;

    ctx.save();
    ctx.translate(cx, cy + Math.abs(wobble) * -0.5);

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.95 + jumpArc, r * 0.85, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.type === 'boss') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.5);
      ctx.lineTo(r * 1.25, r * 0.75);
      ctx.lineTo(r * 0.25, r * 0.85);
      ctx.closePath();
      ctx.fill();
    }

    const baseColor = e.hitFlash > 0 ? '#ffffff' : e.stunTimer > 0 ? '#d946ef' : e.slowTimer > 0 ? '#38bdf8' : f.enemyPrimary;
    ctx.fillStyle = baseColor;
    roundRect(ctx, -r * 0.76, -r * 0.82, r * 1.52, r * 1.62, r * 0.44);
    ctx.fill();
    ctx.strokeStyle = e.type === 'boss' ? '#facc15' : '#0f172a';
    ctx.lineWidth = e.type === 'boss' ? 3.5 : 2;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, r * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.25, r * 0.13, 0, Math.PI * 2);
    ctx.arc(r * 0.16, -r * 0.25, r * 0.13, 0, Math.PI * 2);
    ctx.fill();

    if (e.canVault) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, -r * 0.2);
      ctx.lineTo(r * 0.7, r * 0.45);
      ctx.stroke();
    }

    if (e.armor > 0) {
      ctx.fillStyle = e.type === 'boss' ? '#eab308' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(0, -r * 0.62, r * 0.74, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.7, r * 0.3);
    ctx.lineTo(r * 0.9, -r * 0.95);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    roundRect(ctx, r * 0.55, -r * 1.35, r * 0.82, r * 0.45, 3);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = `800 ${Math.max(8, Math.floor(r * 0.28))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(e.type === 'boss' ? tr.signBoss : e.canVault ? tr.signJump : tr.signFan, r * 0.96, -r * 1.07);

    if (e.stunTimer > 0) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -r - 24, r * 0.5, 4, state.time * 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    const totalHp = e.hp + e.armor;
    const totalMax = e.maxHp + e.maxArmor;
    const bw = r * 2.0;
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(-bw / 2, -r - 18, bw, 6);
    ctx.fillStyle = e.type === 'boss' ? '#facc15' : '#ef4444';
    ctx.fillRect(-bw / 2, -r - 18, bw * Math.max(0, totalHp / totalMax), 6);

    ctx.restore();
  });
}

function drawProjectiles() {
  state.projectiles.forEach((p) => {
    const x = geom.gridX + p.col * geom.cellW;
    const y = geom.gridY + (p.row + 0.44) * geom.cellH;
    const mainCol = p.ice ? '#38bdf8' : p.crit ? '#f472b6' : p.gold ? '#fde047' : '#facc15';
    ctx.save();

    if (p.trail && p.trail.length > 1) {
      for (let ti = 0; ti < p.trail.length; ti++) {
        const tx = geom.gridX + p.trail[ti] * geom.cellW;
        const frac = (ti + 1) / p.trail.length;
        ctx.globalAlpha = frac * 0.42;
        ctx.fillStyle = mainCol;
        ctx.beginPath();
        ctx.arc(tx, y, (p.crit ? 7.5 : 5.6) * frac, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = mainCol;
    ctx.shadowColor = mainCol;
    ctx.shadowBlur = p.crit ? 18 : 11;

    ctx.strokeStyle = p.ice ? 'rgba(125,211,252,0.7)' : 'rgba(254,240,138,0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x - 5, y, 9, -0.75, 0.75);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, p.crit ? 8.8 : p.gold ? 7.6 : 6.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 2, y - 2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawTokens() {
  state.tokens.forEach((tk) => {
    const x = geom.gridX + tk.x * geom.cellW;
    const y = geom.gridY + tk.y * geom.cellH + Math.sin(tk.bob) * 4;
    const alpha = tk.life < 2 ? 0.4 + Math.abs(Math.sin(tk.life * 8)) * 0.6 : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Vector star inside beat coin
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a1 = (k * Math.PI * 2) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      ctx.lineTo(Math.cos(a1) * 8, Math.sin(a1) * 8);
      ctx.lineTo(Math.cos(a2) * 3.6, Math.sin(a2) * 3.6);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  state.flyingTokens.forEach((ft) => {
    const p = 1 - Math.max(0, ft.life / ft.maxLife);
    const x = ft.x + (ft.tx - ft.x) * p;
    const y = ft.y + (ft.ty - ft.y) * p - Math.sin(p * Math.PI) * 35;
    ctx.save();
    ctx.globalAlpha = 1 - p * 0.4;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(x, y, 10 * (1 - p * 0.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawEffects() {
  state.muzzleFlashes.forEach((mf) => {
    const a = Math.max(0, mf.life / mf.maxLife);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    ctx.fillStyle = mf.color;
    ctx.beginPath();
    ctx.arc(mf.x, mf.y, 12 * a + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mf.x + 4, mf.y, 14 * (1 - a) + 4, -0.85, 0.85);
    ctx.stroke();
    ctx.restore();
  });

  state.confetti.forEach((c) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.58);
    ctx.restore();
  });

  state.weather.forEach((w) => {
    if (w.kind === 'rain') {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.vx * 0.035, w.y + w.len);
      ctx.stroke();
    } else if (w.kind === 'ember') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = w.alpha;
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  if (state.ultWaveX >= 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createLinearGradient(state.ultWaveX - 95, 0, state.ultWaveX + 35, 0);
    grad.addColorStop(0, 'rgba(192, 132, 252, 0)');
    grad.addColorStop(0.55, 'rgba(232, 121, 249, 0.65)');
    grad.addColorStop(0.85, 'rgba(250, 204, 21, 0.92)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
    ctx.fillStyle = grad;
    ctx.fillRect(state.ultWaveX - 95, geom.gridY, 130, geom.gridH);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    for (let sy = geom.gridY + 12; sy < geom.gridY + geom.gridH; sy += 26) {
      ctx.beginPath();
      ctx.moveTo(state.ultWaveX - 60, sy);
      ctx.lineTo(state.ultWaveX + 26, sy + Math.sin(sy + state.time * 30) * 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  state.shockwaves.forEach((sw) => {
    const frac = Math.max(0, sw.life / sw.maxLife);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = frac;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 5 * frac + 1.5;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  state.particles.forEach((pt) => {
    const frac = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    if (pt.glow) ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = frac;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot || 0);
    ctx.fillStyle = pt.color;
    if (pt.shape === 'spark') {
      ctx.fillRect(-pt.r * 1.5, -pt.r * 0.35, pt.r * 3, pt.r * 0.7);
    } else if (pt.shape === 'shard') {
      ctx.beginPath();
      ctx.moveTo(0, -pt.r * 1.3);
      ctx.lineTo(pt.r * 0.85, 0);
      ctx.lineTo(0, pt.r * 1.3);
      ctx.lineTo(-pt.r * 0.85, 0);
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'star') {
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a1 = (k * Math.PI * 2) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(Math.cos(a1) * pt.r * 1.4, Math.sin(a1) * pt.r * 1.4);
        ctx.lineTo(Math.cos(a2) * pt.r * 0.6, Math.sin(a2) * pt.r * 0.6);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  state.popups.forEach((pp) => {
    const frac = Math.max(0, pp.life / pp.maxLife);
    const popScale = (pp.scale || 1) * (frac > 0.82 ? 1.25 : 1);
    ctx.save();
    ctx.globalAlpha = Math.min(1, frac * 1.4);
    ctx.font = `900 ${Math.round(14 * popScale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
    ctx.strokeText(pp.text, pp.x, pp.y);
    ctx.fillStyle = pp.color;
    ctx.fillText(pp.text, pp.x, pp.y);
    ctx.restore();
  });

  if (state.screenFlash > 0) {
    ctx.save();
    ctx.globalAlpha = state.screenFlash;
    ctx.fillStyle = state.screenFlashColor;
    ctx.fillRect(0, 0, geom.w, geom.h);
    ctx.restore();
  }
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    const mag = state.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBoard();
  drawMowers();
  drawUnits();
  drawEnemies();
  drawProjectiles();
  drawTokens();
  drawEffects();
  ctx.restore();
}

let rafId = null;
let lastTs = 0;

function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = (ts - lastTs) / 1000;
  lastTs = ts;
  update(dt);
  render();
  rafId = window.requestAnimationFrame(loop);
}

function pauseGame(forcePause) {
  if (state.adOpen || state.pausedByPlatform) return;
  if (forcePause === true) {
    if (state.phase === 'playing') {
      state.isUserPaused = true;
      state.phase = 'paused';
      syncPauseUi();
    }
    return;
  }
  if (state.phase === 'playing') {
    state.isUserPaused = true;
    state.phase = 'paused';
    syncPauseUi();
  } else if (state.phase === 'paused') {
    state.isUserPaused = false;
    state.phase = 'playing';
    syncPauseUi();
  }
}

async function goToMenuWithAd() {
  await platform.showInterstitial('restart');
  goToMenu();
}

function goToMenu() {
  state.phase = 'menu';
  state.isUserPaused = false;
  pauseOverlay.classList.add('hidden');
  endOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  updateOnboarding();
  updateHUD();
}

// --- Event Wiring ---
chooseBlueBtn.addEventListener('click', () => {
  sfx.unlock(); sfx.play('click', 0.5);
  state.faction = 'blue';
  chooseBlueBtn.classList.add('selected');
  chooseRedBtn.classList.remove('selected');
  updateHUD();
  render();
});

chooseRedBtn.addEventListener('click', () => {
  sfx.unlock(); sfx.play('click', 0.5);
  state.faction = 'red';
  chooseRedBtn.classList.add('selected');
  chooseBlueBtn.classList.remove('selected');
  updateHUD();
  render();
});

stageChoiceBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.unlock(); sfx.play('click', 0.5);
    state.stage = btn.dataset.stage;
    stageChoiceBtns.forEach((b) => b.classList.toggle('selected', b === btn));
    initAmbientConfetti();
    render();
  });
});

startBtn.addEventListener('click', startGame);

nextLevelBtn.addEventListener('click', async () => {
  await platform.showInterstitial('level_end');
  const nextIdx = STAGE_ORDER.indexOf(state.stage) + 1;
  if (nextIdx < STAGE_ORDER.length) {
    state.stage = STAGE_ORDER[nextIdx];
    stageChoiceBtns.forEach((b) => b.classList.toggle('selected', b.dataset.stage === state.stage));
    startGame();
  }
});

endlessBtn.addEventListener('click', continueEndless);

reviveBtn.addEventListener('click', async () => {
  if (state.revivedThisRun || state.phase !== 'lost' || state.adOpen) return;
  const ok = await platform.showRewarded('second_wind');
  state.isUserPaused = false;
  state.pausedByPlatform = false;
  syncPauseUi();
  if (!ok) return;
  const tr = t();
  state.revivedThisRun = true;
  state.phase = 'playing';
  state.votes += 150;
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.col < 3.5) {
      if (e.type === 'boss') {
        e.col = Math.max(e.col, 5.5);
        e.stunTimer = 2.5;
      } else {
        state.enemies.splice(i, 1);
      }
    } else {
      e.stunTimer = 2.5;
    }
  }
  endOverlay.classList.add('hidden');
  updateHUD();
  showBanner(tr.bannerRevive);
});

playAgainBtn.addEventListener('click', async () => {
  await platform.showInterstitial('level_end');
  startGame();
});

endMenuBtn.addEventListener('click', goToMenuWithAd);
ultBtn.addEventListener('click', triggerUltimate);

autoVoteBtn.addEventListener('click', () => {
  const tr = t();
  sfx.unlock(); sfx.play('click', 0.5);
  state.autoCollect = !state.autoCollect;
  autoVoteBtn.classList.toggle('active', state.autoCollect);
  autoVoteBtn.innerHTML = `${ICONS.magnet}<span>${state.autoCollect ? tr.autoOn : tr.autoOff}</span>`;
});

speedBtn.addEventListener('click', () => {
  if (state.phase !== 'playing') return;
  sfx.play('click', 0.5);
  state.speedMult = state.speedMult === 1 ? 2 : 1;
  speedBtn.innerHTML = `${ICONS.fast}<span>${state.speedMult}x</span>`;
  speedBtn.classList.toggle('active', state.speedMult === 2);
});

pauseBtn.addEventListener('click', () => pauseGame());
resumeBtn.addEventListener('click', () => pauseGame());
menuBtn.addEventListener('click', () => { sfx.play('click', 0.5); goToMenu(); });
pauseRestartBtn.addEventListener('click', () => { sfx.play('click', 0.5); goToMenu(); });

muteBtn.addEventListener('click', () => {
  sfx.setUserMuted(!sfx.userMuted);
  if (!sfx.userMuted && !state.isSdkMuted) {
    sfx.unlock();
    sfx.play('click', 0.5);
  }
  updateMuteButton();
});

langBtn.addEventListener('click', () => {
  sfx.unlock();
  sfx.play('click', 0.5);
  state.lang = state.lang === 'en' ? 'es' : 'en';
  applyLanguage();
});

canvas.addEventListener('mousedown', handlePointerDown);
canvas.addEventListener('mousemove', handlePointerMove);
canvas.addEventListener('mouseleave', () => { state.hoverCell = null; });
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handlePointerDown(e); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (!state.isDesktop || state.adOpen || state.pausedByPlatform) return;
  if (state.phase !== 'playing' && state.phase !== 'paused') return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); pauseGame(); }
  else if (isGameplayBlocked()) return;
  else if (k === 'f' && state.phase === 'playing') speedBtn.click();
  else if (k === 'm') muteBtn.click();
  else if (k === 'e' && state.phase === 'playing') triggerUltimate();
  else if (k === 'u' && state.phase === 'playing') selectTool('upgrade');
  else if (k === 'r' && state.phase === 'playing') selectTool('shovel');
  else if (['1', '2', '3', '4', '5', '6'].includes(k) && state.phase === 'playing') {
    const def = UNIT_DEFS[Number(k) - 1];
    if (def) selectTool(def.id);
  }
});

document.addEventListener('visibilitychange', () => {
  const hidden = Boolean(document.hidden);
  state.isHidden = hidden;
  sfx.setHiddenMuted(hidden);
});

window.addEventListener('pagehide', () => {
  state.isHidden = true;
  sfx.setHiddenMuted(true);
});

window.addEventListener('pageshow', () => {
  if (!document.hidden) {
    state.isHidden = false;
    sfx.setHiddenMuted(false);
  }
});

window.addEventListener('focus', () => {
  if (!document.hidden) {
    state.isHidden = false;
    sfx.setHiddenMuted(false);
  }
});

function isTouchLayout() {
  return !state.isDesktop
    || window.innerWidth <= 900
    || window.innerHeight > window.innerWidth
    || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
}

function handleLayoutChange() {
  resizeCanvas();
  const touchUI = isTouchLayout();
  document.body.classList.toggle('is-touch', touchUI);
  if (tipShortcut) {
    tipShortcut.textContent = touchUI ? t().tipTouch : t().tipDesktop;
  }
}

const ro = new ResizeObserver(() => handleLayoutChange());
ro.observe(stageWrap);
window.addEventListener('resize', handleLayoutChange);

// --- Strict Startup Sequence ---
async function boot() {
  const info = await platform.init();
  state.lang = info.language || 'en';
  state.isDesktop = Boolean(info.isDesktop);
  state.bestScore = info.bestScore || 0;
  state.clearedStages = Array.isArray(info.clearedStages) ? info.clearedStages : [];
  state.isSdkMuted = info.isAudioEnabled === false;
  sfx.setSdkMuted(state.isSdkMuted);
  document.body.classList.toggle('is-touch', isTouchLayout());

  platform.setLoadingProgress(65);
  await sfx.preload();
  platform.setLoadingProgress(95);

  applyStaticIcons();
  applyLanguage();
  resizeCanvas();

  appEl.classList.add('ready');
  if (rafId) window.cancelAnimationFrame(rafId);
  rafId = window.requestAnimationFrame(loop);

  platform.setLoadingProgress(100);
  platform.ready();
}

boot();
