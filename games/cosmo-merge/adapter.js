const KEY = 'cosmo_merge_cm_save_v1';

export function createPlatformAdapter(handlers) {
  async function init() {
    window.addEventListener('resize', () => handlers.onResize());
    document.addEventListener('visibilitychange', () => handlers.onVisibilityState(!document.hidden));
    window.addEventListener('blur', () => handlers.onPauseState(true));
    window.addEventListener('focus', () => handlers.onPauseState(false));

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
      bestScore: Number(saved.bestScore || 0),
      discovered: Array.isArray(saved.discovered) && saved.discovered.length ? saved.discovered : [0, 1, 2, 3, 4],
      coins: Number(saved.coins ?? 40),
      ownedThemes: Array.isArray(saved.ownedThemes) && saved.ownedThemes.length ? saved.ownedThemes : ['nebula'],
      activeTheme: saved.activeTheme || 'nebula'
    };
  }

  function setLoadingProgress() {}
  function ready() {}

  function saveState(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        bestScore: data.bestScore || 0,
        discovered: data.discovered || [0, 1, 2, 3, 4],
        coins: data.coins ?? 40,
        ownedThemes: data.ownedThemes || ['nebula'],
        activeTheme: data.activeTheme || 'nebula'
      }));
    } catch {}
  }

  function isRewardedSupported() { return false; }
  function showInterstitial() { return Promise.resolve(false); }
  function showRewarded() { return Promise.resolve(false); }
  function track() {}
  function onScoreUpdate() {}
  function onBigMerge() {}

  return {
    name: 'coolmath', init, setLoadingProgress, ready, saveState,
    isRewardedSupported, showInterstitial, showRewarded, track, onScoreUpdate, onBigMerge
  };
}
