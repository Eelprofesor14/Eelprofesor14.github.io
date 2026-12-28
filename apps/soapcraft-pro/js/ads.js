/**
 * SoapCraft Pro — Unity Ads 4.22.0 Bridge + Play In-App Review Hook
 */

const INTERSTITIAL_COOLDOWN_MS = 90_000;
let lastInterstitialTs = 0;

function hasNative() {
  return typeof window !== 'undefined' && typeof window.SoapCraftNative !== 'undefined';
}

if (typeof window !== 'undefined') {
  window.__scAdCallbacks = {};
  window.__onUnityAdResult = (reqId, status) => {
    const cb = window.__scAdCallbacks[reqId];
    if (cb) {
      delete window.__scAdCallbacks[reqId];
      cb(status);
    }
  };
}

export function showRewardedAd(placementId, renderFallback) {
  return new Promise((resolve) => {
    if (hasNative() && typeof window.SoapCraftNative.showRewarded === 'function') {
      const reqId = `rew_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      window.__scAdCallbacks[reqId] = (status) => resolve(status === 'COMPLETED');
      try {
        window.SoapCraftNative.showRewarded(placementId, reqId);
      } catch {
        delete window.__scAdCallbacks[reqId];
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

export function showSoftInterstitial(placementId = 'batch_sheet_interstitial') {
  const now = Date.now();
  if (now - lastInterstitialTs < INTERSTITIAL_COOLDOWN_MS) return;
  lastInterstitialTs = now;
  if (hasNative() && typeof window.SoapCraftNative.showInterstitial === 'function') {
    try { window.SoapCraftNative.showInterstitial(placementId); } catch {}
  }
}

export function triggerInAppReview() {
  if (hasNative() && typeof window.SoapCraftNative.requestInAppReview === 'function') {
    try { window.SoapCraftNative.requestInAppReview(); } catch {}
  }
}

export async function copyText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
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
  } catch { return false; }
}
