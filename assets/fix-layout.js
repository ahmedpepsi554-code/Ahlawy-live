/* fix-layout · 2026-12-05 · home order: next match, then the top news, then the
   prediction/leaderboard/season cards. Reorders siblings only (safe for the app's
   own rendering), no-op once the order is right. */
(function () {
  var ORDER = [
    '.ahly-home-block:has(.ahly-hnext)',
    '.ahly-home-block:has(.ahly-htop)',
    '.ahly-hcard.r2-card:not(.fp-box)',
    '.fp-box',
    '.ahly-season',
    '.ahly-l5',
    '.ahly-home-block:has(.ahly-abslist)',
    '.ahly-home-block:has(.ahly-hgrid)',
    '.ahly-home-block:has(.ahly-numbers)'
  ];
  var busy = false;
  function run() {
    if (busy) return;
    var home = document.querySelector('section.ahly-home');
    if (!home || home.children.length < 4) return;
    var kids = [].slice.call(home.children), used = [], ordered = [];
    ORDER.forEach(function (s) {
      kids.forEach(function (k) {
        if (used.indexOf(k) > -1) return;
        var m = false;
        try { m = k.matches(s); } catch (e) { m = false; }
        if (m) { ordered.push(k); used.push(k); }
      });
    });
    kids.forEach(function (k) { if (used.indexOf(k) < 0) ordered.push(k); });
    var same = true;
    for (var i = 0; i < ordered.length; i++) { if (home.children[i] !== ordered[i]) { same = false; break; } }
    if (same) return;
    busy = true;
    ordered.forEach(function (n) { home.appendChild(n); });
    busy = false;
  }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(run, 150); }
  [400, 1200, 2600, 5000].forEach(function (ms) { setTimeout(run, ms); });
  window.addEventListener('load', later);
  try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
