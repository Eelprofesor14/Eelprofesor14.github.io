import { I18N } from './i18n.js';
import { ICONS } from './icons.js';
import { SoundEngine } from './audio.js';
import { LEVELS } from './levels.js';
import { createPlatformAdapter } from './adapter.js';

const W = 960;
const H = 540;
const GRAVITY = 1950;
const JUMP_VEL = -660;
const MOVE_SPEED = 315;
const PLAYER_W = 26;
const PLAYER_H = 34;

const CHAPTERS = [
  { bgA: '#172554', bgB: '#070b14', block: '#2c3a4f', blockDark: '#1e293b', blockTop: '#60a5fa', accent: '#facc15', mote: 'rgba(250,204,21,0.35)' },
  { bgA: '#2e1065', bgB: '#080514', block: '#3a2257', blockDark: '#231338', blockTop: '#c084fc', accent: '#38bdf8', mote: 'rgba(192,132,252,0.4)' },
  { bgA: '#0f342d', bgB: '#061311', block: '#1b433c', blockDark: '#102a26', blockTop: '#2dd4bf', accent: '#fb923c', mote: 'rgba(45,212,191,0.35)' },
  { bgA: '#3b1533', bgB: '#0c0710', block: '#4a1d3d', blockDark: '#2d1025', blockTop: '#f472b6', accent: '#38bdf8', mote: 'rgba(244,114,182,0.4)' },
  { bgA: '#450a0a', bgB: '#090707', block: '#4c1818', blockDark: '#2c0d0d', blockTop: '#f87171', accent: '#fde047', mote: 'rgba(251,146,60,0.45)' }
];

const sfx = new SoundEngine();

const appEl = document.getElementById('appRoot');
const stageWrap = document.getElementById('stageWrap');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const view = { w: W, h: H, dpr: 1, scale: 1, ox: 0, oy: 0 };
const chapterBadge = document.getElementById('chapterBadge');
const deathsDisplay = document.getElementById('deathsDisplay');
const timeDisplay = document.getElementById('timeDisplay');
const progDisplay = document.getElementById('progDisplay');
const levelToast = document.getElementById('levelToast');
const levelHint = document.getElementById('levelHint');
const controlsHint = document.getElementById('controlsHint');

const startOverlay = document.getElementById('startOverlay');
const pauseOverlay = document.getElementById('pauseOverlay');
const levelsOverlay = document.getElementById('levelsOverlay');
const winOverlay = document.getElementById('winOverlay');
const chapterTabs = document.getElementById('chapterTabs');
const levelGrid = document.getElementById('levelGrid');

const startBtn = document.getElementById('startBtn');
const continueBtn = document.getElementById('continueBtn');
const openLevelsFromMenuBtn = document.getElementById('openLevelsFromMenuBtn');
const closeLevelsBtn = document.getElementById('closeLevelsBtn');
const resumeBtn = document.getElementById('resumeBtn');
const pauseMenuBtn = document.getElementById('pauseMenuBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const radarBtn = document.getElementById('radarBtn');
const skipBtn = document.getElementById('skipBtn');
const levelsBtn = document.getElementById('levelsBtn');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');
const muteBtn = document.getElementById('muteBtn');
const langBtn = document.getElementById('langBtn');

const winDeaths = document.getElementById('winDeaths');
const winTime = document.getElementById('winTime');
const winBest = document.getElementById('winBest');

const keys = { left: false, right: false, jump: false, jumpPressed: false };
let activeSelectorChap = 0;

const state = {
  lang: 'en',
  isDesktop: true,
  phase: 'menu',
  isAdPlaying: false,
  isSdkPaused: false,
  isSdkMuted: false,
  isUserMuted: false,
  isUserPaused: false,
  isHidden: false,
  levelIdx: 0,
  lastLevel: 0,
  medals: {},
  bestDeaths: null,
  deaths: 0,
  levelDeaths: 0,
  elapsed: 0,
  radar: false,
  time: 0,
  shake: 0,
  flash: 0,
  flashColor: '#ef4444',
  respawnTimer: 0,
  invisPulse: 0,
  sweatTimer: 0,
  player: null,
  platforms: [],
  spikes: [],
  crushers: [],
  springs: [],
  saws: [],
  movers: [],
  lasers: [],
  keyItem: null,
  hasKey: true,
  door: null,
  fakeDoor: null,
  chaser: null,
  lowGravZone: null,
  invertZone: null,
  ice: false,
  pulseInvisibleOnJump: false,
  particles: [],
  shockwaves: [],
  popups: [],
  ghosts: [],
  trails: [],
  deathMarks: [],
  bgStars: [],
  motes: []
};

for (let i = 0; i < 48; i++) {
  state.bgStars.push({ x: Math.random() * W, y: Math.random() * 320, r: 0.9 + Math.random() * 2, p: Math.random() * Math.PI * 2 });
}
for (let i = 0; i < 24; i++) {
  state.motes.push({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 2.5, vy: -12 - Math.random() * 20, vx: (Math.random() - 0.5) * 14 });
}

function t() {
  return I18N[state.lang] || I18N.en;
}

function clearKeys() {
  keys.left = false;
  keys.right = false;
  keys.jump = false;
  keys.jumpPressed = false;
}

function isGameplayBlocked() {
  return state.isAdPlaying || state.isSdkPaused || state.isUserPaused || state.isHidden;
}

function syncPauseUi() {
  const tr = t();
  const showPause =
    state.phase === 'paused' &&
    state.isUserPaused &&
    !state.isAdPlaying &&
    !state.isSdkPaused;
  pauseOverlay.classList.toggle('hidden', !showPause);
  pauseBtn.innerHTML = `${showPause ? ICONS.play : ICONS.pause}<span>${showPause ? tr.resumeHudBtn : tr.pauseBtn}</span>`;
  pauseBtn.classList.toggle('active', showPause);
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
    state.isSdkPaused = Boolean(paused);
    clearKeys();
    sfx.setSdkPaused(state.isSdkPaused);
    if (!state.isSdkPaused && !state.isAdPlaying) {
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
    if (!visible) clearKeys();
    sfx.setHiddenMuted(!visible);
  },
  onAdState(open) {
    state.isAdPlaying = Boolean(open);
    clearKeys();
    sfx.setAdPlaying(state.isAdPlaying);
    if (!state.isAdPlaying) {
      state.isSdkPaused = false;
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
  onResize() { resizeCanvas(); }
});

function persistProgress() {
  platform.saveState(state.medals, state.bestDeaths, state.lastLevel);
}

function saveMedal(idx, deathsOnLevel) {
  const rank = deathsOnLevel <= 1 ? 3 : deathsOnLevel <= 4 ? 2 : 1;
  if (!state.medals[idx] || rank > state.medals[idx]) {
    state.medals[idx] = rank;
  }
  state.lastLevel = Math.max(state.lastLevel, Math.min(LEVELS.length - 1, idx + 1));
  persistProgress();
}

function saveBestDeaths(d) {
  if (state.bestDeaths === null || d < state.bestDeaths) {
    state.bestDeaths = d;
    persistProgress();
  }
}

let toastTimer = null;
function showToast(txt) {
  levelToast.textContent = txt;
  levelToast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => levelToast.classList.remove('show'), 2100);
}

function addParticles(x, y, color, count, speed, gravity) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (0.3 + Math.random() * 0.95) * (speed || 180);
    const ml = 0.32 + Math.random() * 0.36;
    state.particles.push({
      x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 55,
      r: 2.2 + Math.random() * 3.8, color,
      gravity: gravity !== undefined ? gravity : 520, life: ml, maxLife: ml
    });
  }
}

function addShockwave(x, y, maxR, color) {
  state.shockwaves.push({ x, y, r: 6, maxR, color, life: 0.34, maxLife: 0.34 });
}

function addPopup(x, y, text, color) {
  state.popups.push({ x, y, text, color: color || '#fde047', life: 1.15, maxLife: 1.15 });
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function applyStaticIcons() {
  document.getElementById('brandIcon').innerHTML = ICONS.brand;
  document.getElementById('deathsIcon').innerHTML = ICONS.skull;
  document.getElementById('timeIcon').innerHTML = ICONS.clock;
  document.getElementById('progIcon').innerHTML = ICONS.medal;
  document.getElementById('winTrophyIcon').innerHTML = ICONS.trophy;
  document.getElementById('touchLeft').innerHTML = ICONS.arrowLeft;
  document.getElementById('touchRight').innerHTML = ICONS.arrowRight;
  document.getElementById('touchJump').innerHTML = ICONS.arrowUp;
}

function updateMuteButton() {
  const tr = t();
  const muted = state.isUserMuted || state.isSdkMuted;
  muteBtn.innerHTML = `${muted ? ICONS.audioOff : ICONS.audioOn}<span>${muted ? tr.audioOff : tr.audioOn}</span>`;
  muteBtn.classList.toggle('active', muted);
}

function updateHUD() {
  const tr = t();
  const chapIdx = Math.floor(state.levelIdx / 10);
  chapterBadge.textContent = tr.chapterBadge(chapIdx + 1, state.levelIdx + 1, LEVELS.length);
  deathsDisplay.textContent = state.deaths;
  timeDisplay.textContent = formatTime(state.elapsed);
  const clearedCount = Object.keys(state.medals).length;
  progDisplay.textContent = `${clearedCount}/${LEVELS.length}`;
  radarBtn.classList.toggle('active', state.radar);
  radarBtn.innerHTML = `${ICONS.radar}<span>${state.radar ? tr.radarOn : tr.radarOff}</span>`;

  const [lvlName, lvlHint] = tr.levels[state.levelIdx] || ['', ''];
  levelHint.innerHTML = tr.hintFmt(state.levelIdx + 1, lvlName, lvlHint);
}

function applyLanguage() {
  const tr = t();
  document.documentElement.lang = state.lang;
  document.title = tr.gameTitle;
  document.getElementById('brandTitle').textContent = tr.gameTitle;
  document.getElementById('startTitle').textContent = tr.gameTitle;
  document.getElementById('startSubtitle').innerHTML = tr.subtitle;
  document.getElementById('feat1Title').textContent = tr.feat1Title;
  document.getElementById('feat1Desc').textContent = tr.feat1Desc;
  document.getElementById('feat2Title').textContent = tr.feat2Title;
  document.getElementById('feat2Desc').textContent = tr.feat2Desc;
  document.getElementById('feat3Title').textContent = tr.feat3Title;
  document.getElementById('feat3Desc').textContent = tr.feat3Desc;
  startBtn.textContent = tr.startBtn;
  if (state.lastLevel > 0) {
    continueBtn.style.display = 'block';
    continueBtn.textContent = tr.continueBtn(state.lastLevel + 1);
  } else {
    continueBtn.style.display = 'none';
  }
  openLevelsFromMenuBtn.innerHTML = `${ICONS.grid}<span> ${tr.chooseLevelsBtn}</span>`;

  document.getElementById('levelsTitle').textContent = tr.levelsTitle;
  document.getElementById('levelsSub').textContent = tr.levelsSub;
  closeLevelsBtn.textContent = tr.closeLevelsBtn;

  document.getElementById('pauseTitle').textContent = tr.pauseTitle;
  document.getElementById('pauseDesc').textContent = tr.pauseDesc;
  resumeBtn.textContent = tr.resumeBtn;
  pauseMenuBtn.textContent = tr.pauseMenuBtn;

  document.getElementById('winTitle').textContent = tr.winTitle;
  document.getElementById('winDesc').textContent = tr.winDesc;
  document.getElementById('winDeathsLbl').textContent = tr.winDeathsLbl;
  document.getElementById('winTimeLbl').textContent = tr.winTimeLbl;
  document.getElementById('winBestLbl').textContent = tr.winBestLbl;
  playAgainBtn.textContent = tr.playAgainBtn;

  skipBtn.innerHTML = `${ICONS.skip}<span>${tr.skipAdBtn}</span>`;
  skipBtn.style.display = platform.isRewardedSupported() ? 'inline-flex' : 'none';
  levelsBtn.innerHTML = `${ICONS.grid}<span>${tr.levelsBtn}</span>`;
  restartBtn.innerHTML = `${ICONS.restart}<span>${tr.restartBtn}</span>`;
  pauseBtn.innerHTML = `${state.phase === 'paused' ? ICONS.play : ICONS.pause}<span>${state.phase === 'paused' ? tr.resumeHudBtn : tr.pauseBtn}</span>`;
  langBtn.innerHTML = `${ICONS.globe}<span>${state.lang.toUpperCase()}</span>`;
  controlsHint.textContent = state.isDesktop ? tr.controlsDesktop : tr.controlsTouch;

  updateMuteButton();
  updateHUD();
  if (!levelsOverlay.classList.contains('hidden')) buildLevelGrid();
}

function loadLevel(idx, announce, resetMarks) {
  const tr = t();
  const changedLevel = idx !== state.levelIdx || resetMarks;
  state.levelIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
  if (changedLevel) {
    state.deathMarks = [];
    state.levelDeaths = 0;
  }
  const def = LEVELS[state.levelIdx];

  state.respawnTimer = 0;
  state.sweatTimer = 0;
  state.trails = [];
  state.invisPulse = def.pulseInvisibleOnJump ? 1.4 : 0;
  state.player = {
    x: def.spawn.x, y: def.spawn.y, vx: 0, vy: 0, w: PLAYER_W, h: PLAYER_H,
    grounded: false, coyote: 0, jumpBuf: 0, facing: 1, squash: 1, walkCycle: 0,
    blinkTimer: 2.5, scarfX: def.spawn.x, scarfY: def.spawn.y + 18, dead: false
  };

  state.platforms = (def.platforms || []).map((p) => ({
    ...p, origY: p.y, vy: 0, triggered: false, crumbleTimer: p.delay || 0.28, gone: false, revealed: !p.invisible
  }));

  state.spikes = (def.spikes || []).map((s) => ({ ...s, popped: !s.hidden, popAnim: s.hidden ? 0 : 1 }));
  state.crushers = (def.crushers || []).map((c) => ({ ...c, origY: c.y, state: 'idle', vy: 0, wait: 0 }));
  state.springs = (def.springs || []).map((sp) => ({ ...sp, bounce: 0 }));
  state.saws = (def.saws || []).map((sw) => ({ ...sw, angle: 0 }));
  state.movers = (def.movers || []).map((m) => ({ ...m, t: 0, dir: 1, dx: 0, dy: 0 }));
  state.lasers = (def.lasers || []).map((ls) => ({ ...ls, timer: ls.phase || 0, active: false, warning: false }));

  state.keyItem = def.key ? { x: def.key.x, y: def.key.y, collected: false } : null;
  state.hasKey = !def.key;

  state.door = {
    x: def.door.x, y: def.door.y, w: 40, h: 60,
    fleeX: def.door.fleeX, targetX: def.door.targetX, targetY: def.door.targetY, fled: false
  };

  state.fakeDoor = def.fakeDoor ? { x: def.fakeDoor.x, y: def.fakeDoor.y, w: 40, h: 60, triggered: false } : null;
  state.chaser = def.chaser ? { x: def.chaser.x, speed: def.chaser.speed } : null;
  state.lowGravZone = def.lowGravZone ? { ...def.lowGravZone } : null;
  state.invertZone = def.invertZone ? { ...def.invertZone } : null;
  state.ice = Boolean(def.ice);
  state.pulseInvisibleOnJump = Boolean(def.pulseInvisibleOnJump);

  platform.onLevelChange(state.levelIdx + 1);
  updateHUD();
  if (announce) {
    const [lvlName] = tr.levels[state.levelIdx] || [''];
    showToast(tr.toastLevel(state.levelIdx + 1, lvlName));
  }
}

function killPlayer(customMsg) {
  if (state.player.dead) return;
  const tr = t();
  state.player.dead = true;
  state.deaths += 1;
  state.levelDeaths += 1;
  state.respawnTimer = 0.38;
  state.shake = 0.3;
  state.flash = 0.28;
  state.flashColor = '#ef4444';
  sfx.play('die', 0.72);
  const cx = state.player.x + state.player.w / 2;
  const cy = state.player.y + state.player.h / 2;
  state.deathMarks.push({ x: cx, y: Math.min(H - 12, cy), r: 10 + Math.random() * 6 });
  if (state.deathMarks.length > 22) state.deathMarks.shift();
  addParticles(cx, cy, '#38bdf8', 22, 260, 620);
  addParticles(cx, cy, '#facc15', 12, 210, 480);
  addShockwave(cx, cy, 46, '#ef4444');
  state.ghosts.push({ x: cx, y: cy, life: 0.9, maxLife: 0.9 });
  const msg = customMsg || tr.quips[state.deaths % tr.quips.length];
  addPopup(Math.max(110, Math.min(W - 110, cx)), Math.max(60, cy - 28), msg, '#fca5a5');
  platform.track('progression_failed', { step_id: 'trap_level', step_index: state.levelIdx + 1 });
  updateHUD();
}

async function winLevel() {
  saveMedal(state.levelIdx, state.levelDeaths);
  sfx.play('win', 0.8);
  const cx = state.door.x + state.door.w / 2;
  const cy = state.door.y + state.door.h / 2;
  addParticles(cx, cy, '#facc15', 28, 280, 420);
  addParticles(cx, cy, '#4ade80', 20, 230, 420);
  addShockwave(cx, cy, 72, '#facc15');
  state.flash = 0.22;
  state.flashColor = '#4ade80';

  platform.onLevelWin(Object.keys(state.medals).length);
  platform.track('level_clear', { level: state.levelIdx + 1, deaths: state.levelDeaths });

  if (state.levelIdx + 1 >= LEVELS.length) {
    saveBestDeaths(state.deaths);
    state.phase = 'won';
    winDeaths.textContent = state.deaths;
    winTime.textContent = formatTime(state.elapsed);
    winBest.textContent = state.bestDeaths !== null ? state.bestDeaths : state.deaths;
    winOverlay.classList.remove('hidden');
    updateHUD();
  } else {
    const nextIdx = state.levelIdx + 1;
    if (nextIdx >= 2) {
      await platform.showInterstitial('level_clear');
    }
    loadLevel(nextIdx, true, true);
  }
}

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update(rawDt) {
  if (isGameplayBlocked()) return;
  const tr = t();
  const dt = Math.min(rawDt, 0.035);
  state.time += dt;

  if (state.shake > 0) state.shake = Math.max(0, state.shake - rawDt);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - rawDt * 1.45);
  if (state.sweatTimer > 0) state.sweatTimer = Math.max(0, state.sweatTimer - dt);

  state.motes.forEach((m) => {
    m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.y < -8) { m.y = H + 8; m.x = Math.random() * W; }
    if (m.x < -8) m.x = W + 8;
    if (m.x > W + 8) m.x = -8;
  });

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.vy += pt.gravity * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.life -= rawDt; sw.r = sw.maxR * (1 - Math.max(0, sw.life / sw.maxLife));
    if (sw.life <= 0) state.shockwaves.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pp = state.popups[i];
    pp.y -= 36 * dt; pp.life -= dt;
    if (pp.life <= 0) state.popups.splice(i, 1);
  }
  for (let i = state.ghosts.length - 1; i >= 0; i--) {
    const g = state.ghosts[i];
    g.y -= 55 * dt; g.life -= dt;
    if (g.life <= 0) state.ghosts.splice(i, 1);
  }
  for (let i = state.trails.length - 1; i >= 0; i--) {
    state.trails[i].life -= dt;
    if (state.trails[i].life <= 0) state.trails.splice(i, 1);
  }

  if (state.phase !== 'playing' || isGameplayBlocked()) return;

  state.elapsed += dt;
  timeDisplay.textContent = formatTime(state.elapsed);

  if (state.invisPulse > 0) state.invisPulse = Math.max(0, state.invisPulse - dt);

  if (state.player.dead) {
    state.respawnTimer -= rawDt;
    if (state.respawnTimer <= 0) loadLevel(state.levelIdx, false, false);
    return;
  }

  const p = state.player;
  const pcx = p.x + p.w / 2;
  const pcy = p.y + p.h / 2;

  const inverted = state.invertZone && pcx >= state.invertZone.x && pcx <= state.invertZone.x + state.invertZone.w;
  const goLeft = inverted ? keys.right : keys.left;
  const goRight = inverted ? keys.left : keys.right;

  const targetVx = (goRight ? 1 : 0) * MOVE_SPEED - (goLeft ? 1 : 0) * MOVE_SPEED;
  if (state.ice) {
    const accel = p.grounded ? 6.2 : 8.0;
    p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
  } else {
    p.vx = targetVx;
  }
  if (targetVx !== 0) {
    p.facing = targetVx > 0 ? 1 : -1;
    if (p.grounded) p.walkCycle += dt * 16;
  } else {
    p.walkCycle = 0;
  }

  const targetSX = pcx - p.facing * 12;
  const targetSY = p.y + 18 - Math.min(8, Math.abs(p.vy) * 0.012);
  p.scarfX += (targetSX - p.scarfX) * Math.min(1, 14 * dt);
  p.scarfY += (targetSY - p.scarfY) * Math.min(1, 14 * dt);

  p.blinkTimer -= dt;
  if (p.blinkTimer <= -0.11) p.blinkTimer = 2.2 + Math.random() * 2.4;

  if (keys.jumpPressed) {
    p.jumpBuf = 0.12;
    keys.jumpPressed = false;
  }
  if (p.jumpBuf > 0) p.jumpBuf -= dt;
  if (p.grounded) p.coyote = 0.11;
  else if (p.coyote > 0) p.coyote -= dt;

  const inLowGrav = state.lowGravZone && pcx >= state.lowGravZone.x && pcx <= state.lowGravZone.x + state.lowGravZone.w;
  const g = inLowGrav ? GRAVITY * 0.56 : GRAVITY;

  if (p.jumpBuf > 0 && p.coyote > 0) {
    p.vy = inLowGrav ? JUMP_VEL * 0.92 : JUMP_VEL;
    p.grounded = false;
    p.coyote = 0;
    p.jumpBuf = 0;
    p.squash = 1.3;
    if (state.pulseInvisibleOnJump) state.invisPulse = 1.05;
    sfx.play('jump', 0.55);
    addParticles(pcx, p.y + p.h, '#cbd5e1', 7, 95, 220);
  }

  if (!keys.jump && p.vy < -240) p.vy *= 0.84;
  p.vy = Math.min(980, p.vy + g * dt);
  p.squash += (1 - p.squash) * Math.min(1, 14 * dt);

  if (Math.abs(p.vy) > 480 && Math.random() < 0.55) {
    state.trails.push({ x: p.x, y: p.y, life: 0.16, maxLife: 0.16 });
  }

  state.movers.forEach((m) => {
    const oldX = m.x; const oldY = m.y;
    const dist = Math.hypot(m.x2 - m.x1, m.y2 - m.y1) || 1;
    m.t += (m.speed / dist) * dt * m.dir;
    if (m.t >= 1) { m.t = 1; m.dir = -1; }
    if (m.t <= 0) { m.t = 0; m.dir = 1; }
    m.x = m.x1 + (m.x2 - m.x1) * m.t;
    m.y = m.y1 + (m.y2 - m.y1) * m.t;
    m.dx = m.x - oldX; m.dy = m.y - oldY;
  });

  state.platforms.forEach((pl) => {
    if (pl.gone) return;
    if (pl.trap === 'fall' && !pl.triggered && pcx >= pl.triggerX) {
      pl.triggered = true;
      state.sweatTimer = 0.8;
      sfx.play('trap', 0.6);
      addParticles(pl.x + pl.w / 2, pl.y, '#94a3b8', 9, 100, 400);
    }
    if (pl.trap === 'fall' && pl.triggered) {
      pl.vy += 1850 * dt; pl.y += pl.vy * dt;
      if (pl.y > H + 120) pl.gone = true;
    }
    if (pl.trap === 'crumble' && pl.triggered) {
      pl.crumbleTimer -= dt;
      if (pl.crumbleTimer <= 0) {
        pl.gone = true;
        sfx.play('trap', 0.6);
        addParticles(pl.x + pl.w / 2, pl.y + 10, '#facc15', 11, 135, 480);
      }
    }
  });

  const solids = [];
  state.platforms.forEach((pl) => { if (!pl.gone) solids.push(pl); });
  state.movers.forEach((m) => solids.push(m));

  p.x += p.vx * dt;
  if (p.x < 0) p.x = 0;
  if (p.x + p.w > W) p.x = W - p.w;

  solids.forEach((s) => {
    if (aabb(p, s)) {
      if (s.invisible) s.revealed = true;
      if (p.vx > 0) p.x = s.x - p.w;
      else if (p.vx < 0) p.x = s.x + s.w;
      p.vx = 0;
    }
  });

  const wasGrounded = p.grounded;
  p.grounded = false;
  p.y += p.vy * dt;

  solids.forEach((s) => {
    if (aabb(p, s)) {
      if (s.invisible) s.revealed = true;
      if (p.vy >= 0) {
        p.y = s.y - p.h;
        p.vy = 0;
        p.grounded = true;
        if (!wasGrounded) {
          p.squash = 0.76;
          addParticles(p.x + p.w / 2, p.y + p.h, '#94a3b8', 5, 70, 240);
        }
        if (s.trap === 'crumble' && !s.triggered) {
          s.triggered = true;
          state.sweatTimer = 0.6;
        }
        if (s.dx || s.dy) { p.x += s.dx; p.y += s.dy; }
      } else if (p.vy < 0) {
        p.y = s.y + s.h;
        p.vy = 0;
      }
    }
  });

  if (p.y > H + 30) { killPlayer(tr.popVoid); return; }

  if (state.keyItem && !state.keyItem.collected) {
    if (Math.hypot(pcx - state.keyItem.x, pcy - state.keyItem.y) < 28) {
      state.keyItem.collected = true;
      state.hasKey = true;
      sfx.play('key', 0.72);
      addParticles(state.keyItem.x, state.keyItem.y, '#fde047', 16, 170, 320);
      addShockwave(state.keyItem.x, state.keyItem.y, 44, '#fde047');
      addPopup(state.keyItem.x, state.keyItem.y - 20, tr.popKey, '#fde047');
    }
  }

  state.springs.forEach((sp) => {
    if (sp.bounce > 0) sp.bounce = Math.max(0, sp.bounce - dt * 5);
    if (aabb(p, sp) && p.vy >= 0) {
      p.vy = sp.power; p.grounded = false; p.squash = 1.42; sp.bounce = 1;
      sfx.play('spring', 0.68);
      addParticles(sp.x + sp.w / 2, sp.y, '#4ade80', 14, 175, 320);
      addShockwave(sp.x + sp.w / 2, sp.y, 38, '#4ade80');
    }
  });

  for (let i = 0; i < state.spikes.length; i++) {
    const sp = state.spikes[i];
    if (!sp.popped) {
      const dist = Math.hypot((sp.x + sp.w / 2) - pcx, (sp.y + sp.h / 2) - pcy);
      if (dist <= (sp.triggerDist || 90)) {
        sp.popped = true;
        state.sweatTimer = 0.7;
        sfx.play('trap', 0.6);
        addParticles(sp.x + sp.w / 2, sp.y + sp.h, '#ef4444', 8, 120, 320);
      }
    }
    if (sp.popped) {
      sp.popAnim = Math.min(1, sp.popAnim + dt * 11);
      const hitBox = { x: sp.x + 5, y: sp.y + 6, w: sp.w - 10, h: sp.h - 6 };
      if (aabb(p, hitBox)) { killPlayer(tr.popSpike); return; }
    }
  }

  for (let i = 0; i < state.lasers.length; i++) {
    const ls = state.lasers[i];
    ls.timer = (ls.timer + dt) % ls.period;
    ls.active = ls.timer < ls.onDur;
    ls.warning = !ls.active && ls.timer > ls.period - 0.42;
    if (ls.active) {
      const beam = { x: ls.x - 6, y: ls.y1, w: 12, h: ls.y2 - ls.y1 };
      if (aabb(p, beam)) { killPlayer(tr.popLaser); return; }
    }
  }

  for (let i = 0; i < state.crushers.length; i++) {
    const c = state.crushers[i];
    if (c.state === 'idle' && pcx >= c.triggerX) {
      c.state = 'falling'; state.sweatTimer = 0.7; sfx.play('trap', 0.6);
    } else if (c.state === 'falling') {
      c.vy += 2650 * dt; c.y += c.vy * dt;
      if (c.y >= c.floorY) {
        c.y = c.floorY; c.vy = 0; c.state = 'down'; c.wait = 0.52;
        state.shake = Math.max(state.shake, 0.24);
        addParticles(c.x + c.w / 2, c.y + c.h, '#facc15', 12, 150, 360);
        addShockwave(c.x + c.w / 2, c.y + c.h, 46, '#facc15');
      }
    } else if (c.state === 'down') {
      c.wait -= dt; if (c.wait <= 0) c.state = 'rising';
    } else if (c.state === 'rising') {
      c.y -= 175 * dt; if (c.y <= c.origY) { c.y = c.origY; c.state = 'idle'; }
    }
    if (aabb(p, c)) { killPlayer(tr.popCrusher); return; }
  }

  for (let i = 0; i < state.saws.length; i++) {
    const sw = state.saws[i];
    sw.x += sw.vx * dt; sw.angle += dt * 13 * Math.sign(sw.vx);
    if (sw.x < sw.minX) { sw.x = sw.minX; sw.vx = Math.abs(sw.vx); }
    if (sw.x > sw.maxX) { sw.x = sw.maxX; sw.vx = -Math.abs(sw.vx); }
    if (Math.hypot(pcx - sw.x, pcy - sw.y) < sw.r + 11) { killPlayer(tr.popSaw); return; }
  }

  if (state.chaser) {
    state.chaser.x += state.chaser.speed * dt;
    if (p.x < state.chaser.x + 28) { killPlayer(tr.popChaser); return; }
  }

  if (state.fakeDoor && aabb(p, state.fakeDoor)) {
    state.fakeDoor.triggered = true;
    killPlayer(tr.popFakeDoor);
    return;
  }

  if (state.door.fleeX && !state.door.fled && pcx >= state.door.fleeX) {
    state.door.fled = true;
    state.sweatTimer = 0.9;
    sfx.play('flee', 0.65);
    addPopup(state.door.x, state.door.y - 16, tr.popFlee, '#facc15');
  }
  if (state.door.fled) {
    if (typeof state.door.targetX === 'number') state.door.x += (state.door.targetX - state.door.x) * Math.min(1, 10 * dt);
    if (typeof state.door.targetY === 'number') state.door.y += (state.door.targetY - state.door.y) * Math.min(1, 10 * dt);
  }

  if (aabb(p, state.door)) {
    if (state.hasKey) winLevel();
    else if (Math.random() < 0.08) addPopup(state.door.x + 20, state.door.y - 14, tr.popNeedKey, '#fde047');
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

function drawDoor(d, isFake) {
  const tr = t();
  const locked = !isFake && !state.hasKey;
  ctx.save();
  ctx.translate(d.x, d.y);

  ctx.fillStyle = '#1e293b';
  roundRect(ctx, -6, -6, d.w + 12, d.h + 6, 14);
  ctx.fill();
  ctx.strokeStyle = locked ? '#64748b' : '#facc15';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.shadowColor = locked ? '#64748b' : isFake ? '#fb7185' : '#facc15';
  ctx.shadowBlur = locked ? 4 : 18;
  const grad = ctx.createLinearGradient(0, 0, 0, d.h);
  if (locked) {
    grad.addColorStop(0, '#475569');
    grad.addColorStop(1, '#1e293b');
  } else {
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#facc15');
    grad.addColorStop(1, '#ca8a04');
  }
  ctx.fillStyle = grad;
  roundRect(ctx, 0, 0, d.w, d.h, 9);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (!locked) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    const pulse = 5 + Math.sin(state.time * 5) * 2.5;
    ctx.beginPath();
    ctx.ellipse(d.w / 2, d.h / 2, pulse, pulse * 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Clean vector padlock
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(d.w / 2, d.h * 0.45, 6, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, d.w / 2 - 8, d.h * 0.45, 16, 13, 3);
    ctx.fill();
  }

  if (isFake && (state.radar || d.triggered)) {
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tr.fakeDoorLabel, d.w / 2, -12);
  }
  ctx.restore();
}

function resizeCanvas() {
  const rect = stageWrap.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  view.dpr = dpr;
  view.w = Math.max(280, Math.floor(rect.width));
  view.h = Math.max(140, Math.floor(rect.height));
  canvas.width = Math.floor(view.w * dpr);
  canvas.height = Math.floor(view.h * dpr);
  view.scale = Math.min(view.w / W, view.h / H);
  view.ox = (view.w - W * view.scale) / 2;
  view.oy = (view.h - H * view.scale) / 2;
}

function render() {
  const tr = t();
  const chapIdx = Math.min(Math.floor(state.levelIdx / 10), CHAPTERS.length - 1);
  const chap = CHAPTERS[chapIdx];
  const px = state.player ? state.player.x : 100;

  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

  // Fill entire viewport with chapter sky + ground extension (zero empty bars in 1:1 or 9:16!)
  const fullBg = ctx.createLinearGradient(0, 0, 0, view.h);
  fullBg.addColorStop(0, chap.bgA);
  fullBg.addColorStop(1, chap.bgB);
  ctx.fillStyle = fullBg;
  ctx.fillRect(0, 0, view.w, view.h);

  const floorScreenY = view.oy + 440 * view.scale;
  if (floorScreenY < view.h) {
    const extGrad = ctx.createLinearGradient(0, floorScreenY, 0, view.h);
    extGrad.addColorStop(0, chap.blockDark);
    extGrad.addColorStop(1, '#05070e');
    ctx.fillStyle = extGrad;
    ctx.fillRect(0, floorScreenY, view.w, view.h - floorScreenY);
  }

  ctx.save();
  ctx.translate(view.ox, view.oy);
  ctx.scale(view.scale, view.scale);
  if (state.shake > 0) {
    const m = state.shake * 16;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }

  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, chap.bgA);
  bg.addColorStop(1, chap.bgB);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  state.bgStars.forEach((s) => {
    ctx.fillStyle = `rgba(248,250,252,${0.2 + Math.abs(Math.sin(state.time * 1.9 + s.p)) * 0.5})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });

  const par1 = -px * 0.04;
  ctx.fillStyle = 'rgba(255,255,255,0.036)';
  for (let i = 0; i < 8; i++) ctx.fillRect(par1 + 30 + i * 145, 70, 56, H - 70);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  for (let gy = 80; gy < H; gy += 60) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  const par2 = -px * 0.08;
  for (let i = 0; i < 5; i++) {
    const tx = par2 + 120 + i * 210;
    const ty = 170 + (i % 2) * 35;
    const glow = ctx.createRadialGradient(tx, ty, 2, tx, ty, 65);
    glow.addColorStop(0, chap.mote);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tx, ty, 65, 0, Math.PI * 2);
    ctx.fill();
  }

  state.motes.forEach((m) => {
    ctx.fillStyle = chap.mote;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  });

  if (state.lowGravZone) {
    ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
    ctx.fillRect(state.lowGravZone.x, 0, state.lowGravZone.w, H);
    ctx.fillStyle = 'rgba(216, 180, 254, 0.72)';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tr.lowGravLabel, state.lowGravZone.x + state.lowGravZone.w / 2, 34);
  }
  if (state.invertZone) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
    ctx.fillRect(state.invertZone.x, 0, state.invertZone.w, H);
    ctx.fillStyle = 'rgba(252, 165, 165, 0.78)';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tr.invertLabel, state.invertZone.x + state.invertZone.w / 2, 34);
  }

  state.platforms.forEach((pl) => {
    if (pl.gone) return;
    const showInvis = !pl.invisible || pl.revealed || state.radar || state.invisPulse > 0;
    if (!showInvis) return;

    ctx.save();
    if (pl.invisible && !pl.revealed) {
      ctx.globalAlpha = state.radar ? 0.45 : Math.min(0.65, state.invisPulse * 0.6);
    }
    if (pl.trap === 'crumble' && pl.triggered) ctx.translate((Math.random() - 0.5) * 4, 0);

    const bGrad = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + Math.min(pl.h, 110));
    bGrad.addColorStop(0, state.ice ? '#0284c7' : chap.block);
    bGrad.addColorStop(1, state.ice ? '#082f49' : chap.blockDark);
    ctx.fillStyle = bGrad;
    roundRect(ctx, pl.x, pl.y, pl.w, pl.h, 5);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let bx = pl.x + 32; bx < pl.x + pl.w; bx += 32) {
      ctx.beginPath();
      ctx.moveTo(bx, pl.y + 6);
      ctx.lineTo(bx, pl.y + Math.min(pl.h, 48));
      ctx.stroke();
    }

    ctx.fillStyle = state.ice ? '#bae6fd' : chap.blockTop;
    ctx.fillRect(pl.x, pl.y, pl.w, 6);

    if (pl.trap === 'crumble') {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pl.x + pl.w * 0.35, pl.y + 6);
      ctx.lineTo(pl.x + pl.w * 0.48, pl.y + 16);
      ctx.lineTo(pl.x + pl.w * 0.42, pl.y + Math.min(pl.h, 28));
      ctx.stroke();
    }

    if (state.radar && pl.trap) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(pl.x + 2, pl.y + 2, pl.w - 4, Math.min(pl.h, 36) - 4);
      ctx.setLineDash([]);
    }
    ctx.restore();
  });

  state.deathMarks.forEach((dm) => {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.ellipse(dm.x, dm.y, dm.r, dm.r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  state.movers.forEach((m) => {
    const mg = ctx.createLinearGradient(m.x, m.y, m.x, m.y + m.h);
    mg.addColorStop(0, '#0ea5e9');
    mg.addColorStop(1, '#0369a1');
    ctx.fillStyle = mg;
    roundRect(ctx, m.x, m.y, m.w, m.h, 6);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(m.x + 4, m.y, m.w - 8, 5);
  });

  state.springs.forEach((sp) => {
    const lift = sp.bounce * 9;
    ctx.fillStyle = '#16a34a';
    roundRect(ctx, sp.x, sp.y - lift, sp.w, sp.h + lift, 5);
    ctx.fill();
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(sp.x + 4, sp.y - lift, sp.w - 8, 5);
  });

  state.lasers.forEach((ls) => {
    ctx.fillStyle = '#334155';
    roundRect(ctx, ls.x - 10, ls.y1 - 10, 20, 14, 4);
    ctx.fill();
    ctx.fillStyle = ls.active ? '#ef4444' : ls.warning ? '#facc15' : '#64748b';
    ctx.beginPath();
    ctx.arc(ls.x, ls.y1, 4, 0, Math.PI * 2);
    ctx.fill();

    if (ls.warning) {
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(ls.x, ls.y1); ctx.lineTo(ls.x, ls.y2);
      ctx.stroke();
      ctx.restore();
    } else if (ls.active) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(ls.x, ls.y1); ctx.lineTo(ls.x, ls.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ls.x, ls.y1); ctx.lineTo(ls.x, ls.y2);
      ctx.stroke();
      ctx.restore();
    }
  });

  state.spikes.forEach((sp) => {
    if (!sp.popped && !state.radar) return;
    ctx.save();
    if (!sp.popped && state.radar) ctx.globalAlpha = 0.34;
    const h = sp.h * (sp.popped ? sp.popAnim : 1);
    const count = Math.max(1, Math.round(sp.w / 16));
    const sw = sp.w / count;
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < count; k++) {
      const sx = sp.x + k * sw;
      ctx.beginPath();
      if (sp.down) {
        ctx.moveTo(sx, sp.y); ctx.lineTo(sx + sw / 2, sp.y + h); ctx.lineTo(sx + sw, sp.y);
      } else {
        ctx.moveTo(sx, sp.y + sp.h); ctx.lineTo(sx + sw / 2, sp.y + sp.h - h); ctx.lineTo(sx + sw, sp.y + sp.h);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  });

  state.crushers.forEach((c) => {
    ctx.fillStyle = '#334155';
    roundRect(ctx, c.x, c.y, c.w, c.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(c.x + 16, c.y + c.h * 0.46, 15, 8);
    ctx.fillRect(c.x + c.w - 31, c.y + c.h * 0.46, 15, 8);
    if (state.radar) {
      ctx.strokeStyle = 'rgba(250,204,21,0.45)';
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(c.x, c.y + c.h, c.w, c.floorY - c.y);
      ctx.setLineDash([]);
    }
  });

  state.saws.forEach((sw) => {
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.rotate(sw.angle);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    for (let k = 0; k < 14; k++) {
      const a = (k * Math.PI * 2) / 14;
      const r = k % 2 === 0 ? sw.r : sw.r * 0.68;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, sw.r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Vector Golden Key
  if (state.keyItem && !state.keyItem.collected) {
    const ky = state.keyItem.y + Math.sin(state.time * 4.5) * 6;
    ctx.save();
    ctx.translate(state.keyItem.x, ky);
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(250,204,21,0.24)';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.5, 0); ctx.lineTo(12, 0);
    ctx.moveTo(7, 0); ctx.lineTo(7, 5);
    ctx.moveTo(11, 0); ctx.lineTo(11, 4);
    ctx.stroke();
    ctx.restore();
  }

  if (state.chaser) {
    const cx = state.chaser.x;
    const grad = ctx.createLinearGradient(cx - 80, 0, cx + 28, 0);
    grad.addColorStop(0, '#7f1d1d');
    grad.addColorStop(1, '#ef4444');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, Math.max(0, cx + 24), H);
    ctx.fillStyle = '#fde047';
    for (let sy = 10; sy < H; sy += 26) {
      ctx.beginPath();
      ctx.moveTo(cx + 24, sy); ctx.lineTo(cx + 38, sy + 13); ctx.lineTo(cx + 24, sy + 26);
      ctx.closePath();
      ctx.fill();
    }
  }

  if (state.fakeDoor) drawDoor(state.fakeDoor, true);
  if (state.door) {
    if (state.hasKey) {
      const pulseR = 36 + Math.sin(state.time * 4.5) * 6;
      const halo = ctx.createRadialGradient(state.door.x + state.door.w / 2, state.door.y + state.door.h / 2, 4, state.door.x + state.door.w / 2, state.door.y + state.door.h / 2, pulseR);
      halo.addColorStop(0, 'rgba(250, 204, 21, 0.36)');
      halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(state.door.x + state.door.w / 2, state.door.y + state.door.h / 2, pulseR, 0, Math.PI * 2);
      ctx.fill();
    }
    drawDoor(state.door, false);
  }

  state.trails.forEach((trItem) => {
    ctx.save();
    ctx.globalAlpha = (trItem.life / trItem.maxLife) * 0.35;
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, trItem.x, trItem.y, PLAYER_W, PLAYER_H, 7);
    ctx.fill();
    ctx.restore();
  });

  if (state.player && !state.player.dead) {
    const p = state.player;
    const cx = p.x + p.w / 2;
    const by = p.y + p.h;

    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, p.y + 18);
    ctx.quadraticCurveTo((cx + p.scarfX) / 2, p.scarfY - 4, p.scarfX - p.facing * 8, p.scarfY + Math.sin(state.time * 12) * 3);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, by);
    ctx.scale(2 - p.squash, p.squash);

    const stepOffset = Math.sin(p.walkCycle) * 3.5;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-5 + stepOffset, -2, 3.5, 0, Math.PI * 2);
    ctx.arc(5 - stepOffset, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    const pGrad = ctx.createLinearGradient(0, -p.h, 0, -2);
    pGrad.addColorStop(0, '#7dd3fc');
    pGrad.addColorStop(0.5, '#0ea5e9');
    pGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = pGrad;
    roundRect(ctx, -p.w / 2, -p.h, p.w, p.h - 2, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#f97316';
    ctx.fillRect(-p.w / 2 + 2, -16, p.w - 4, 4);

    const ex = p.facing * 3.5;
    if (p.blinkTimer < 0) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7 + ex, -p.h + 12); ctx.lineTo(-1 + ex, -p.h + 12);
      ctx.moveTo(2 + ex, -p.h + 12); ctx.lineTo(8 + ex, -p.h + 12);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4 + ex, -p.h + 12, 4.4, 0, Math.PI * 2);
      ctx.arc(5 + ex, -p.h + 12, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-3 + ex * 1.25, -p.h + 12, 2.2, 0, Math.PI * 2);
      ctx.arc(6 + ex * 1.25, -p.h + 12, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vector sweat droplet
    if (state.sweatTimer > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-p.facing * 14, -p.h - 12);
      ctx.quadraticCurveTo(-p.facing * 14 + 5, -p.h - 4, -p.facing * 14, -p.h - 2);
      ctx.quadraticCurveTo(-p.facing * 14 - 5, -p.h - 4, -p.facing * 14, -p.h - 12);
      ctx.fill();
    }
    ctx.restore();
  }

  // Vector rising spirit orb
  state.ghosts.forEach((g) => {
    const a = Math.max(0, g.life / g.maxLife) * 0.78;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(g.x, g.y, 9, Math.PI, 0);
    ctx.lineTo(g.x + 9, g.y + 8);
    ctx.lineTo(g.x + 3, g.y + 5);
    ctx.lineTo(g.x - 3, g.y + 8);
    ctx.lineTo(g.x - 9, g.y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(g.x - 3, g.y - 1, 1.8, 0, Math.PI * 2);
    ctx.arc(g.x + 3, g.y - 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  state.shockwaves.forEach((sw) => {
    const frac = Math.max(0, sw.life / sw.maxLife);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = frac;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 4 * frac + 1;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  state.particles.forEach((pt) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  state.popups.forEach((pp) => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (pp.life / pp.maxLife) * 1.4);
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeText(pp.text, pp.x, pp.y);
    ctx.fillStyle = pp.color;
    ctx.fillText(pp.text, pp.x, pp.y);
    ctx.restore();
  });

  if (state.flash > 0) {
    ctx.save();
    ctx.globalAlpha = state.flash;
    ctx.fillStyle = state.flashColor;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  ctx.restore();
}

function buildLevelGrid() {
  const tr = t();
  chapterTabs.innerHTML = '';
  CHAPTERS.forEach((_, ci) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'chap-tab' + (ci === activeSelectorChap ? ' active' : '');
    tab.textContent = `${tr.chapShort(ci + 1)} (${ci * 10 + 1}–${ci * 10 + 10})`;
    tab.addEventListener('click', () => {
      sfx.play('click', 0.5);
      activeSelectorChap = ci;
      buildLevelGrid();
    });
    chapterTabs.appendChild(tab);
  });

  levelGrid.innerHTML = '';
  const start = activeSelectorChap * 10;
  const end = Math.min(LEVELS.length, start + 10);
  for (let i = start; i < end; i++) {
    const [lvName] = tr.levels[i] || [''];
    const rank = state.medals[i] || 0;
    const icon = rank > 0 ? ICONS.medalRank(rank) : '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lvl-btn' + (rank > 0 ? ' cleared' : '') + (i === state.levelIdx ? ' current' : '');
    btn.innerHTML = `<span class="n">${i + 1}</span><span class="t">${lvName}</span><span class="m">${icon}</span>`;
    btn.addEventListener('click', () => {
      sfx.unlock(); sfx.play('click', 0.5);
      levelsOverlay.classList.add('hidden');
      startOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      winOverlay.classList.add('hidden');
      state.phase = 'playing';
      loadLevel(i, true, true);
    });
    levelGrid.appendChild(btn);
  }
}

function openLevelSelect() {
  activeSelectorChap = Math.floor(state.levelIdx / 10);
  buildLevelGrid();
  levelsOverlay.classList.remove('hidden');
}

function togglePause(forcePause) {
  if (state.isAdPlaying || state.isSdkPaused) return;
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

startBtn.addEventListener('click', () => {
  sfx.unlock(); sfx.play('click', 0.55);
  startOverlay.classList.add('hidden');
  state.isUserPaused = false;
  state.isSdkPaused = false;
  state.phase = 'playing';
  state.deaths = 0;
  state.elapsed = 0;
  syncPauseUi();
  loadLevel(0, true, true);
});

continueBtn.addEventListener('click', () => {
  sfx.unlock(); sfx.play('click', 0.55);
  startOverlay.classList.add('hidden');
  state.isUserPaused = false;
  state.isSdkPaused = false;
  state.phase = 'playing';
  state.deaths = 0;
  state.elapsed = 0;
  syncPauseUi();
  loadLevel(state.lastLevel || 0, true, true);
});

openLevelsFromMenuBtn.addEventListener('click', () => { sfx.unlock(); sfx.play('click', 0.5); openLevelSelect(); });
levelsBtn.addEventListener('click', () => { sfx.unlock(); sfx.play('click', 0.5); openLevelSelect(); });
closeLevelsBtn.addEventListener('click', () => { sfx.play('click', 0.5); levelsOverlay.classList.add('hidden'); });

resumeBtn.addEventListener('click', () => { sfx.play('click', 0.5); togglePause(); });
pauseBtn.addEventListener('click', () => { sfx.play('click', 0.5); togglePause(); });
pauseMenuBtn.addEventListener('click', () => {
  sfx.play('click', 0.5);
  state.isUserPaused = false;
  pauseOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  state.phase = 'menu';
  syncPauseUi();
  applyLanguage();
});

playAgainBtn.addEventListener('click', async () => {
  await platform.showInterstitial('campaign_end');
  winOverlay.classList.add('hidden');
  state.phase = 'playing';
  state.deaths = 0;
  state.elapsed = 0;
  loadLevel(0, true, true);
});

radarBtn.addEventListener('click', () => {
  const tr = t();
  sfx.unlock(); sfx.play('click', 0.5);
  state.radar = !state.radar;
  updateHUD();
  showToast(state.radar ? tr.toastRadarOn : tr.toastRadarOff);
});

skipBtn.addEventListener('click', async () => {
  if (state.phase !== 'playing' || state.isAdPlaying) return;
  sfx.unlock();
  const ok = await platform.showRewarded('skip_level');
  state.isUserPaused = false;
  state.isSdkPaused = false;
  syncPauseUi();
  if (!ok) return;
  saveMedal(state.levelIdx, state.levelDeaths);
  if (state.levelIdx + 1 < LEVELS.length) {
    loadLevel(state.levelIdx + 1, true, true);
  } else {
    winLevel();
  }
});

restartBtn.addEventListener('click', () => {
  if (state.phase !== 'playing' || isGameplayBlocked()) return;
  sfx.play('click', 0.5);
  loadLevel(state.levelIdx, false, false);
});

muteBtn.addEventListener('click', () => {
  state.isUserMuted = !state.isUserMuted;
  sfx.setUserMuted(state.isUserMuted);
  if (!state.isUserMuted && !state.isSdkMuted) {
    sfx.unlock();
    sfx.play('click', 0.5);
  }
  updateMuteButton();
});

langBtn.addEventListener('click', () => {
  sfx.unlock(); sfx.play('click', 0.5);
  state.lang = state.lang === 'en' ? 'es' : 'en';
  applyLanguage();
});

window.addEventListener('keydown', (e) => {
  if (!state.isDesktop) return;
  if (isGameplayBlocked()) {
    if (e.key.toLowerCase() === 'p' && state.isUserPaused && !state.isAdPlaying && !state.isSdkPaused) {
      togglePause();
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', ' '].includes(k)) e.preventDefault();
  if (k === 'arrowleft' || k === 'a') keys.left = true;
  if (k === 'arrowright' || k === 'd') keys.right = true;
  if (k === 'arrowup' || k === 'w' || k === ' ') {
    if (!keys.jump) keys.jumpPressed = true;
    keys.jump = true;
  }
  if (k === 'r' && state.phase === 'playing') loadLevel(state.levelIdx, false, false);
  if (k === 't') radarBtn.click();
  if (k === 'm') muteBtn.click();
  if (k === 'p' && (state.phase === 'playing' || state.phase === 'paused')) togglePause();
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') keys.left = false;
  if (k === 'arrowright' || k === 'd') keys.right = false;
  if (k === 'arrowup' || k === 'w' || k === ' ') keys.jump = false;
});

function bindTouch(el, onDown, onUp) {
  el.addEventListener('touchstart', (e) => { e.preventDefault(); if (isGameplayBlocked()) return; sfx.unlock(); onDown(); }, { passive: false });
  el.addEventListener('touchend', (e) => { e.preventDefault(); onUp(); }, { passive: false });
  el.addEventListener('mousedown', () => { if (isGameplayBlocked()) return; sfx.unlock(); onDown(); });
  el.addEventListener('mouseup', onUp);
  el.addEventListener('mouseleave', onUp);
}
bindTouch(document.getElementById('touchLeft'), () => { keys.left = true; }, () => { keys.left = false; });
bindTouch(document.getElementById('touchRight'), () => { keys.right = true; }, () => { keys.right = false; });
bindTouch(document.getElementById('touchJump'), () => { keys.jump = true; keys.jumpPressed = true; }, () => { keys.jump = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('visibilitychange', () => {
  const hidden = Boolean(document.hidden);
  state.isHidden = hidden;
  if (hidden) clearKeys();
  sfx.setHiddenMuted(hidden);
});

window.addEventListener('pagehide', () => {
  state.isHidden = true;
  clearKeys();
  sfx.setHiddenMuted(true);
});

window.addEventListener('pageshow', () => {
  if (!document.hidden) {
    state.isHidden = false;
    sfx.setHiddenMuted(false);
  }
});

window.addEventListener('blur', () => {
  clearKeys();
});

window.addEventListener('focus', () => {
  if (!document.hidden) {
    state.isHidden = false;
    sfx.setHiddenMuted(false);
  }
});

let lastTs = 0;
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = (ts - lastTs) / 1000;
  lastTs = ts;
  update(dt);
  render();
  window.requestAnimationFrame(loop);
}

const ro = new ResizeObserver(() => resizeCanvas());
ro.observe(stageWrap);
window.addEventListener('resize', resizeCanvas);

async function boot() {
  const info = await platform.init();
  state.lang = info.language || 'en';
  state.isDesktop = Boolean(info.isDesktop);
  state.medals = info.medals || {};
  state.bestDeaths = info.bestDeaths;
  state.lastLevel = info.lastLevel || 0;
  state.isSdkMuted = info.isAudioEnabled === false;
  sfx.setSdkMuted(state.isSdkMuted);
  document.body.classList.toggle('is-touch', !state.isDesktop);

  platform.setLoadingProgress(65);
  await sfx.preload();
  platform.setLoadingProgress(95);

  applyStaticIcons();
  loadLevel(0, false, true);
  applyLanguage();
  resizeCanvas();

  appEl.classList.add('ready');
  window.requestAnimationFrame(loop);

  platform.setLoadingProgress(100);
  platform.ready();
}

boot();
