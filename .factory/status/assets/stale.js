// Shows the stale banner when the page's build time is more than 2 hours old (FQ-270).
// A failed refresh cannot update the page that reports it, so the browser checks.
(function () {
  var THRESHOLD_MS = 2 * 60 * 60 * 1000;

  function isStale(builtAtIso, nowMs, thresholdMs) {
    var built = Date.parse(builtAtIso);
    if (typeof builtAtIso !== 'string' || isNaN(built)) return true;
    return nowMs - built > (thresholdMs || THRESHOLD_MS);
  }

  globalThis.factoryIsStale = isStale;

  if (typeof document === 'undefined') return;
  var meta = document.querySelector('meta[name="factory-built-at"]');
  var banner = document.getElementById('stale-banner');
  if (banner && isStale(meta ? meta.getAttribute('content') : null, Date.now())) {
    banner.hidden = false;
  }
})();
