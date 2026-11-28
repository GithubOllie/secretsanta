/* The entire scan/upload is fictional. This timeline never accesses device data. */
(function (root) {
  'use strict';
  function frame(elapsedMilliseconds) {
    const elapsed = Math.max(0, elapsedMilliseconds);
    if (elapsed >= 8000) return { phase: 'reveal', photos: 891, upload: 100 };
    if (elapsed >= 7600) return { phase: 'finish', photos: 891, upload: 100 };
    if (elapsed >= 5100) {
      const progress = (elapsed - 5100) / 2500;
      return { phase: 'upload', photos: 891, upload: Math.min(99, Math.floor(Math.pow(progress, .83) * 100)) };
    }
    if (elapsed >= 4400) return { phase: 'upload-start', photos: 891, upload: 0 };
    if (elapsed >= 3900) return { phase: 'scan-complete', photos: 891, upload: 0 };
    if (elapsed >= 1900) return { phase: 'scan', photos: Math.floor(Math.pow((elapsed - 1900) / 2000, .78) * 891), upload: 0 };
    if (elapsed >= 1100) return { phase: 'folder-found', photos: 0, upload: 0 };
    return { phase: 'folders', photos: 0, upload: 0 };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { frame };
  else root.HuntSequence = { frame };
})(typeof window !== 'undefined' ? window : globalThis);
