const MEDALS_KEY = 'totaltrap_cm_medals_v1';
const BEST_KEY = 'totaltrap_cm_best_v1';
const LAST_KEY = 'totaltrap_cm_last_v1';

export function createPlatformAdapter(handlers) {
  async function init() {
    window.addEventListener('resize', () => handlers.onResize());
    document.addEventListener('visibilitychange', () => handlers.onVisibilityState(!document.hidden));
    window.addEventListener('blur', () => handlers.onPauseState(true));
    window.addEventListener('focus', () => handlers.onPauseState(false));

    let medals = {};
    let bestDeaths = null;
    let lastLevel = 0;
    try {
      const rawM = window.localStorage.getItem(MEDALS_KEY);
      if (rawM) medals = JSON.parse(rawM);
      const rawB = window.localStorage.getItem(BEST_KEY);
      if (rawB !== null && rawB !== undefined && rawB !== '') {
        const n = parseInt(rawB, 10);
        if (!Number.isNaN(n)) bestDeaths = n;
      }
      const rawL = window.localStorage.getItem(LAST_KEY);
      if (rawL) lastLevel = parseInt(rawL, 10) || 0;
    } catch {}

    const rawLang = String(navigator.language || 'en').toLowerCase();
    const language = rawLang.startsWith('es') ? 'es' : 'en';
    const isDesktop = !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && window.innerWidth < 1024);

    return {
      language,
      isAudioEnabled: true,
      isDesktop,
      medals,
      bestDeaths,
      lastLevel
    };
  }

  function setLoadingProgress() {}
  function ready() {}

  function saveState(medals, bestDeaths, lastLevel) {
    try {
      window.localStorage.setItem(MEDALS_KEY, JSON.stringify(medals));
      if (bestDeaths !== null) window.localStorage.setItem(BEST_KEY, String(bestDeaths));
      window.localStorage.setItem(LAST_KEY, String(lastLevel || 0));
    } catch {}
  }

  function isRewardedSupported() { return false; }
  function showInterstitial() { return Promise.resolve(false); }
  function showRewarded() { return Promise.resolve(false); }
  function onLevelChange() {}
  function onLevelWin() {}
  function track() {}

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
    onLevelChange,
    onLevelWin
  };
}
