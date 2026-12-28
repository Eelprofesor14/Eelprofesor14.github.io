/**
 * WorkSnap — Unity Ads 4.22.0 Native Bridge + Web Preview Fallback
 * Placements:
 *  - export_pdf_report (Rewarded)
 *  - export_named_zip (Rewarded)
 *  - unlock_custom_brand_stamp (Rewarded)
 *  - post_export_interstitial (Soft Interstitial, 90s cooldown, NEVER on camera capture)
 */
const INTERSTITIAL_COOLDOWN_MS = 90_000;
let lastInterstitialTs = 0;

function hasNative() {
  return typeof window !== 'undefined' && typeof window.WorkSnapNative !== 'undefined';
}

if (typeof window !== 'undefined') {
  window.__workSnapAdCallbacks = {};
  window.__onUnityAdResult = (requestId, status) => {
    const cb = window.__workSnapAdCallbacks[requestId];
    if (cb) {
      delete window.__workSnapAdCallbacks[requestId];
      cb(status);
    }
  };
}

export function showRewardedAd(placementId, webPreviewFn) {
  return new Promise((resolve) => {
    if (hasNative() && typeof window.WorkSnapNative.showRewarded === 'function') {
      const reqId = `rew_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      window.__workSnapAdCallbacks[reqId] = (status) => resolve(status === 'COMPLETED');
      try {
        window.WorkSnapNative.showRewarded(placementId, reqId);
      } catch {
        delete window.__workSnapAdCallbacks[reqId];
        resolve(false);
      }
      return;
    }
    if (typeof webPreviewFn === 'function') {
      webPreviewFn(placementId, (ok) => resolve(Boolean(ok)));
    } else {
      resolve(true);
    }
  });
}

export function showSoftInterstitial(placementId = 'post_export_interstitial') {
  const now = Date.now();
  if (now - lastInterstitialTs < INTERSTITIAL_COOLDOWN_MS) return;
  lastInterstitialTs = now;
  if (hasNative() && typeof window.WorkSnapNative.showInterstitial === 'function') {
    try { window.WorkSnapNative.showInterstitial(placementId); } catch {}
  }
}

export function requestInAppReview() {
  if (hasNative() && typeof window.WorkSnapNative.requestInAppReview === 'function') {
    try { window.WorkSnapNative.requestInAppReview(); } catch {}
  }
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function downloadOrShareBytes(bytes, filename, mimeType) {
  if (hasNative() && typeof window.WorkSnapNative.shareFileBase64 === 'function') {
    try {
      window.WorkSnapNative.shareFileBase64(bytesToBase64(bytes), filename, mimeType);
      return true;
    } catch {}
  }
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
