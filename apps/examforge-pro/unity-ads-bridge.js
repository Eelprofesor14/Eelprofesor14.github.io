/**
 * ExamForge Pro — Unity Ads 4.22.0 Native Bridge + Policy-Compliant In-App Review Helper
 * Zero AdMob / Zero AdSense. Core offline functionality is always free.
 */
(function () {
  const INTERSTITIAL_COOLDOWN_MS = 90000;
  let lastInterstitialTs = 0;

  window.__appAdCallbacks = window.__appAdCallbacks || {};
  window.__onUnityAdResult = function (requestId, status) {
    const cb = window.__appAdCallbacks[requestId];
    if (cb) {
      delete window.__appAdCallbacks[requestId];
      cb(status);
    }
  };

  function hasNative() {
    return typeof window.AppNative !== 'undefined';
  }

  window.AppUnityBridge = {
    isNative: hasNative,
    showRewarded: function (placementId) {
      return new Promise((resolve) => {
        if (hasNative() && typeof window.AppNative.showRewarded === 'function') {
          const reqId = 'rew_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
          window.__appAdCallbacks[reqId] = (status) => resolve(status === 'COMPLETED');
          try {
            window.AppNative.showRewarded(placementId || 'export_backup', reqId);
          } catch (_) {
            delete window.__appAdCallbacks[reqId];
            resolve(false);
          }
          return;
        }
        // Web/PWA mode: never block offline user workflows
        resolve(true);
      });
    },
    showSoftInterstitial: function (placementId) {
      const now = Date.now();
      if (now - lastInterstitialTs < INTERSTITIAL_COOLDOWN_MS) return;
      lastInterstitialTs = now;
      if (hasNative() && typeof window.AppNative.showInterstitial === 'function') {
        try { window.AppNative.showInterstitial(placementId || 'post_action_interstitial'); } catch (_) {}
      }
    },
    requestInAppReview: function () {
      if (hasNative() && typeof window.AppNative.requestInAppReview === 'function') {
        try { window.AppNative.requestInAppReview(); } catch (_) {}
      }
    },
    shareText: async function (text) {
      if (hasNative() && typeof window.AppNative.shareText === 'function') {
        try { window.AppNative.shareText(String(text)); return true; } catch (_) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(String(text)); return true; } catch (_) {}
      }
      return false;
    }
  };
})();
