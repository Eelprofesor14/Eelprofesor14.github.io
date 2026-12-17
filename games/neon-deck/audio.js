const FILES = {
  click: 'audio/click.mp3',
  deselect: 'audio/deselect.mp3',
  discard: 'audio/discard.mp3',
  cardScore: 'audio/cardScore.mp3',
  multHit: 'audio/multHit.mp3',
  synergy: 'audio/synergy.mp3',
  bigScore: 'audio/bigScore.mp3',
  buy: 'audio/buy.mp3',
  lose: 'audio/lose.mp3',
  bgm: 'audio/bgm.mp3'
};

export class SoundEngine {
  constructor() {
    this.buffers = new Map();
    this.ctx = null;
    this.unlocked = false;
    this.userMuted = false;
    this.platformMuted = false;
    this.adMuted = false;
    this.hiddenMuted = false;
    this.bgmEl = null;
    this.loaded = false;
  }

  isMuted() {
    return this.userMuted || this.platformMuted || this.adMuted || this.hiddenMuted;
  }

  async preload() {
    if (this.loaded) return;
    this.bgmEl = new Audio(FILES.bgm);
    this.bgmEl.loop = true;
    this.bgmEl.volume = 0.20;
    this.bgmEl.preload = 'auto';

    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && !this.ctx) {
      try { this.ctx = new AC(); } catch {}
    }

    await Promise.all(
      Object.entries(FILES).map(async ([name, url]) => {
        if (name === 'bgm') return;
        try {
          const resp = await fetch(url);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          if (this.ctx) {
            const dec = await this.ctx.decodeAudioData(arr);
            this.buffers.set(name, dec);
          }
        } catch {}
      })
    );
    this.loaded = true;
  }

  unlock() {
    this.unlocked = true;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.syncAudioState();
  }

  syncAudioState() {
    const muted = this.isMuted();
    if (this.bgmEl) {
      this.bgmEl.muted = muted;
      if (!muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      } else if (muted && !this.bgmEl.paused) {
        this.bgmEl.pause();
      }
    }
  }

  setUserMuted(m) { this.userMuted = Boolean(m); this.syncAudioState(); }
  setPlatformMuted(m) { this.platformMuted = Boolean(m); this.syncAudioState(); }
  setAdMuted(m) { this.adMuted = Boolean(m); this.syncAudioState(); }
  setHiddenMuted(m) { this.hiddenMuted = Boolean(m); this.syncAudioState(); }

  play(name, volume = 0.72, rate = 1.0) {
    if (this.isMuted() || !this.unlocked) return;
    const buf = this.buffers.get(name);
    if (buf && this.ctx && this.ctx.state === 'running') {
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate));
        gain.gain.value = Math.max(0, Math.min(1, volume));
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
        return;
      } catch {}
    }
    const path = FILES[name];
    if (path) {
      try {
        const a = new Audio(path);
        a.volume = Math.max(0, Math.min(1, volume));
        a.playbackRate = Math.max(0.5, Math.min(2.0, rate));
        a.play().catch(() => {});
      } catch {}
    }
  }
}
