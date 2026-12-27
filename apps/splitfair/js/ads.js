/**
 * SplitFair — Unity Ads 4.22.0 Native Bridge + Web Preview Fallback
 * Placements:
 *  - export_pdf_report (Rewarded)
 *  - unlock_multi_currency (Rewarded)
 *  - unlock_backup_export (Rewarded)
 *  - trip_settled_interstitial (Soft Interstitial, 90s cooldown, NEVER on app open/expense add)
 */

const INTERSTITIAL_COOLDOWN_MS = 90_000;
let lastInterstitialTs = 0;

function hasNativeBridge() {
  return typeof window !== 'undefined' && typeof window.SplitFairNative !== 'undefined';
}

// Global callback registry for Android @JavascriptInterface async completion
if (typeof window !== 'undefined') {
  window.__splitFairAdCallbacks = {};
  window.__onUnityAdResult = (requestId, status) => {
    const cb = window.__splitFairAdCallbacks[requestId];
    if (cb) {
      delete window.__splitFairAdCallbacks[requestId];
      cb(status);
    }
  };
}

/**
 * Show a Rewarded Video Ad.
 * Resolves to `true` ONLY when ad returns COMPLETED.
 * Never grants reward on SKIPPED, FAILED, or CANCELLED.
 */
export function showRewardedAd(placementId, renderWebFallbackModal) {
  return new Promise((resolve) => {
    if (hasNativeBridge() && typeof window.SplitFairNative.showRewarded === 'function') {
      const reqId = `rew_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      window.__splitFairAdCallbacks[reqId] = (status) => {
        resolve(status === 'COMPLETED');
      };
      try {
        window.SplitFairNative.showRewarded(placementId, reqId);
      } catch {
        delete window.__splitFairAdCallbacks[reqId];
        resolve(false);
      }
      return;
    }

    // Web / PWA / QA preview mode: show transparent 3-second simulated ad modal
    if (typeof renderWebFallbackModal === 'function') {
      renderWebFallbackModal(placementId, (completed) => resolve(Boolean(completed)));
    } else {
      resolve(false);
    }
  });
}

/**
 * Soft interstitial fired ONLY when a trip is fully settled.
 * Respects strict 90s cooldown and never blocks UX on failure.
 */
export function showSoftInterstitial(placementId = 'trip_settled_interstitial') {
  const now = Date.now();
  if (now - lastInterstitialTs < INTERSTITIAL_COOLDOWN_MS) {
    return;
  }
  lastInterstitialTs = now;
  if (hasNativeBridge() && typeof window.SplitFairNative.showInterstitial === 'function') {
    try {
      window.SplitFairNative.showInterstitial(placementId);
    } catch {
      // Non-blocking
    }
  }
}

/**
 * Share text natively on Android or fallback to Web Share / Clipboard.
 */
export async function shareOrCopyText(text) {
  if (hasNativeBridge() && typeof window.SplitFairNative.shareText === 'function') {
    try {
      window.SplitFairNative.shareText(text);
      return true;
    } catch {
      // fall through
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through
    }
  }
  // Legacy textarea fallback
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
