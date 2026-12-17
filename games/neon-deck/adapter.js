const KEY = 'neon_deck_cm_save_v1';

export function createPlatformAdapter(handlers) {
  async function init() {
    window.addEventListener('resize', () => handlers.onResize());
    document.addEventListener('visibilitychange', () => handlers.onVisibilityState(!document.hidden));
    window.addEventListener('blur', () => handlers.onPauseState(true));

    let saved = {};
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {}

    const rawLang = String(navigator.language || 'en').toLowerCase();
    const language = rawLang.startsWith('es') ? 'es' : 'en';
    const isDesktop = !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && window.innerWidth < 1024);

    return {
      language,
      isAudioEnabled: true,
      isDesktop,
      bestRecord: Number(saved.bestRecord || 0),
      unlockedSynergies: Array.isArray(saved.unlockedSynergies) ? saved.unlockedSynergies : []
    };
  }

  function setLoadingProgress() {}
  function ready() {}

  function saveState(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        bestRecord: data.bestRecord || 0,
        unlockedSynergies: data.unlockedSynergies || []
      }));
    } catch {}
  }

  function isRewardedSupported() { return false; }
  function showInterstitial() { return Promise.resolve(false); }
  function showRewarded() { return Promise.resolve(false); }
  function track() {}
  function onRoundStart() {}
  function onRoundWin() {}
  function onGameOver() {}

  return {
    name: 'coolmath', init, setLoadingProgress, ready, saveState,
    isRewardedSupported, showInterstitial, showRewarded, track,
    onRoundStart, onRoundWin, onGameOver
  };
}
