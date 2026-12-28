/**
 * MachinistCalc Pro — Unity Ads 4.22.0 Bridge + Play In-App Review Hook
 */

const INTERSTITIAL_COOLDOWN_MS = 90_000;
let lastInterstitialTs = 0;

function hasNative() {
  return typeof window !== 'undefined' && typeof window.MachinistNative !== 'undefined';
}

if (typeof window !== 'undefined') {
  window.__mcAdCallbacks = {};
  window.__onUnityAdResult = (reqId, status) => {
    const cb = window.__mcAdCallbacks[reqId];
    if (cb) {
      delete window.__mcAdCallbacks[reqId];
      cb(status);
    }
  };
}

export function showRewardedAd(placementId, renderFallback) {
  return new Promise((resolve) => {
    if (hasNative() && typeof window.MachinistNative.showRewarded === 'function') {
      const reqId = `rew_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      window.__mcAdCallbacks[reqId] = (status) => resolve(status === 'COMPLETED');
      try {
        window.MachinistNative.showRewarded(placementId, reqId);
      } catch {
        delete window.__mcAdCallbacks[reqId];
        resolve(false);
      }
      return;
    }
    if (typeof renderFallback === 'function') {
      renderFallback(placementId, (ok) => resolve(Boolean(ok)));
    } else {
      resolve(false);
    }
  });
}

export function showSoftInterstitial(placementId = 'job_sheet_interstitial') {
  const now = Date.now();
  if (now - lastInterstitialTs < INTERSTITIAL_COOLDOWN_MS) return;
  lastInterstitialTs = now;
  if (hasNative() && typeof window.MachinistNative.showInterstitial === 'function') {
    try {
      window.MachinistNative.showInterstitial(placementId);
    } catch {}
  }
}

export function triggerInAppReview() {
  if (hasNative() && typeof window.MachinistNative.requestInAppReview === 'function') {
    try {
      window.MachinistNative.requestInAppReview();
    } catch {}
  }
}

export async function copyText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
