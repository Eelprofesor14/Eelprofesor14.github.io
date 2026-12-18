const SOUND_FILES = ['drop', 'swap', 'merge', 'fever', 'bigbang', 'power', 'over', 'click', 'bgm'];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.bgmSource = null;
    this.activeSources = new Set();
    this.htmlAudios = new Set();
    this.buffers = new Map();

    this.isUserMuted = false;
    this.isSdkMuted = false;
    this.isSdkPaused = false;
    this.isAdPlaying = false;
    this.isHiddenMuted = false;

    this.loaded = false;
    this.unlocked = false;
  }

  get userMuted() {
    return this.isUserMuted;
  }

  get platformMuted() {
    return this.isSdkMuted;
  }

  get effectiveMuted() {
    return (
      this.isUserMuted ||
      this.isSdkMuted ||
      this.isSdkPaused ||
      this.isAdPlaying ||
      this.isHiddenMuted
    );
  }

  _ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
      } catch {
        return null;
      }
    }
    if (this.ctx && !this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.effectiveMuted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && !this.bgmGain && this.masterGain) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  registerHtmlAudio(audioEl) {
    if (audioEl) this.htmlAudios.add(audioEl);
  }

  _syncHtmlAudio(mute) {
    const elements = new Set(this.htmlAudios);
    if (typeof document !== 'undefined') {
      document
        .querySelectorAll('.app audio, #appRoot audio, audio[data-game-audio]')
        .forEach((el) => elements.add(el));
    }
    for (const media of elements) {
      try {
        if (mute) {
          media.muted = true;
          if (!media.paused) {
            media.dataset.gpWasPlaying = '1';
            media.pause();
          }
        } else {
          media.muted = false;
          if (media.dataset.gpWasPlaying === '1') {
            delete media.dataset.gpWasPlaying;
            media.play().catch(() => {});
          }
        }
      } catch {}
    }
  }

  async preload() {
    if (this.loaded) return;
    this.loaded = true;
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      await Promise.all(
        SOUND_FILES.map(async (name) => {
          try {
            const res = await fetch(`./audio/${name}.mp3`);
            if (!res.ok) return;
            const arr = await res.arrayBuffer();
            const decoded = await ctx.decodeAudioData(arr);
            this.buffers.set(name, decoded);
          } catch {}
        })
      );
    } catch {}
    this.syncAudioState();
  }

  unlock() {
    this.unlocked = true;
    this._ensureContext();
    this.syncAudioState();
  }

  stopAllSources() {
    this.stopBgm();
    for (const src of this.activeSources) {
      try { src.stop(0); } catch {}
      try { src.disconnect(); } catch {}
    }
    this.activeSources.clear();
  }

  syncAudioState() {
    if (this.effectiveMuted) {
      this.stopAllSources();
      this._syncHtmlAudio(true);
      if (this.ctx && this.masterGain) {
        try {
          this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
          this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } catch {}
        this.masterGain.gain.value = 0;
      }
      return;
    }

    // Restore audio ONLY when !isUserMuted && !isSdkMuted (and no active ad / SDK pause / hidden tab)
    this._syncHtmlAudio(false);
    if (!this.ctx) return;

    if (this.masterGain) {
      try {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setValueAtTime(1, this.ctx.currentTime);
      } catch {}
      this.masterGain.gain.value = 1;
    }

    if (this.unlocked && this.ctx.state !== 'closed') {
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        this.ctx
          .resume()
          .then(() => {
            if (this.effectiveMuted && this.ctx && this.ctx.state !== 'closed') {
              if (this.masterGain) this.masterGain.gain.value = 0;
              this.stopAllSources();
              this.ctx.suspend().catch(() => {});
            } else {
              this.ensureBgm();
            }
          })
          .catch(() => {});
      }
      this.ensureBgm();
    }
  }

  setUserMuted(muted) {
    this.isUserMuted = Boolean(muted);
    this.syncAudioState();
  }

  setSdkMuted(muted) {
    this.isSdkMuted = Boolean(muted);
    this.syncAudioState();
  }

  setPlatformMuted(muted) {
    this.setSdkMuted(muted);
  }

  setSdkPaused(paused) {
    this.isSdkPaused = Boolean(paused);
    this.syncAudioState();
  }

  setAdPlaying(active) {
    this.isAdPlaying = Boolean(active);
    this.syncAudioState();
  }

  setAdMuted(muted) {
    this.setAdPlaying(muted);
  }

  setHiddenMuted(muted) {
    this.isHiddenMuted = Boolean(muted);
    this.syncAudioState();
  }

  ensureBgm() {
    if (this.effectiveMuted || !this.unlocked || !this.ctx || !this.bgmGain || this.bgmSource) return;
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
      try { this.bgmSource.stop(0); } catch {}
      try { this.bgmSource.disconnect(); } catch {}
      this.bgmSource = null;
    }
  }

  play(name, volume = 0.72, rate = 1.0) {
    if (this.effectiveMuted) return;
    this.unlock();
    if (this.effectiveMuted || !this.ctx || !this.masterGain) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      if (src.playbackRate) {
        src.playbackRate.value = Math.max(0.65, Math.min(1.65, rate));
      }
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(this.masterGain);
      this.activeSources.add(src);
      src.onended = () => {
        this.activeSources.delete(src);
        try { src.disconnect(); } catch {}
        try { gain.disconnect(); } catch {}
      };
      src.start(0);
    } catch {}
  }
}
