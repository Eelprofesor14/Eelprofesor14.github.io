const BEST_KEY = 'encore_cm_best_v1';
const CLEARED_KEY = 'encore_cm_cleared_v1';

export function createPlatformAdapter(handlers) {
  async function init() {
    window.addEventListener('resize', () => handlers.onResize());
    document.addEventListener('visibilitychange', () => handlers.onVisibilityState(!document.hidden));
    window.addEventListener('blur', () => handlers.onPauseState(true));

    let bestScore = 0;
    let clearedStages = [];
    try {
      bestScore = parseInt(window.localStorage.getItem(BEST_KEY) || '0', 10) || 0;
      const raw = window.localStorage.getItem(CLEARED_KEY);
      if (raw) clearedStages = JSON.parse(raw);
    } catch {}

    const rawLang = String(navigator.language || 'en').toLowerCase();
    const language = rawLang.startsWith('es') ? 'es' : 'en';
    const isDesktop = !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && window.innerWidth < 1024);

    return {
      language,
      isAudioEnabled: true,
      isDesktop,
      bestScore,
      clearedStages
    };
  }

  function setLoadingProgress() {}
  function ready() {}

  function saveState(bestScore, clearedStages) {
    try {
      window.localStorage.setItem(BEST_KEY, String(bestScore));
      window.localStorage.setItem(CLEARED_KEY, JSON.stringify(clearedStages));
    } catch {}
  }

  function isRewardedSupported() { return false; }
  function showInterstitial() { return Promise.resolve(false); }
  function showRewarded() { return Promise.resolve(false); }
  function track() {}
  function onStageStart() {}
  function onStageWin() {}
  function onScoreUpdate() {}

  return {
    name: 'coolmath',
    init,
    setLoadingProgress,
    ready,
    saveState,
    isRewardedSupported,
    showInterstitial,
    showRewarded,
    track,
    onStageStart,
    onStageWin,
    onScoreUpdate
  };
}
