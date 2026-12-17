const SOUND_FILES = [
  'shoot', 'crit', 'ice', 'place', 'vault', 'collect',
  'upgrade', 'ult', 'hit', 'boom', 'cart', 'boss',
  'win', 'lose', 'click', 'bgm'
];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.userMuted = false;
    this.platformMuted = false;
    this.adMuted = false;
    this.hiddenMuted = false;
    this.bgmSource = null;
    this.bgmGain = null;
    this.loaded = false;
    this.unlocked = false;
  }

  get effectiveMuted() {
    return this.userMuted || this.platformMuted || this.adMuted || this.hiddenMuted;
  }

  async preload() {
    if (this.loaded) return;
    this.loaded = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.ctx.destination);

      await Promise.all(SOUND_FILES.map(async (name) => {
        try {
          const res = await fetch(`./audio/${name}.mp3`);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {}
      }));
    } catch {}
  }

  unlock() {
    this.unlocked = true;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    this.syncAudioState();
  }

  syncAudioState() {
    if (!this.ctx) return;
    if (this.effectiveMuted) {
      this.stopBgm();
      if (this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.unlocked) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.ensureBgm();
    }
  }

  setUserMuted(muted) {
    this.userMuted = Boolean(muted);
    this.syncAudioState();
  }

  setPlatformMuted(muted) {
    this.platformMuted = Boolean(muted);
    this.syncAudioState();
  }

  setAdMuted(muted) {
    this.adMuted = Boolean(muted);
    this.syncAudioState();
  }

  setHiddenMuted(muted) {
    this.hiddenMuted = Boolean(muted);
    this.syncAudioState();
  }

  ensureBgm() {
    if (this.effectiveMuted || !this.unlocked || !this.ctx || this.bgmSource) return;
    const buf = this.buffers.get('bgm');
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.bgmGain);
      src.start(0);
      this.bgmSource = src;
    } catch {}
  }

  stopBgm() {
    if (this.bgmSource) {
      try { this.bgmSource.stop(); } catch {}
      try { this.bgmSource.disconnect(); } catch {}
      this.bgmSource = null;
    }
  }

  play(name, volume = 0.72) {
    if (this.effectiveMuted || !this.ctx) return;
    this.unlock();
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {}
  }
}
