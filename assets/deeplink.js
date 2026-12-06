/* 2026-12-05: the app has no deep links, so a section link from an article page
   ("/#news") lands on the home tab. This picks the section from the hash and clicks
   the matching tab, so the nav on article pages actually moves between sections.
   Cheap loose asset: one line in index.html. */
(function () {
  var MAP = { home: "الرئيسية", news: "أخبار", matches: "ماتشات", transfers: "انتقالات", table: "ترتيب", players: "لاعيبة", absences: "غيابات", saved: "المحفوظة" };
  function norm(s) { return (s || "").replace(/[\u064B-\u0652]/g, "").replace(/\s+/g, " ").trim(); }
  function target() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h) return null;
    var want = MAP[h];
    if (!want) return null;
    var btns = [].slice.call(document.querySelectorAll(".ahly-bnav-btn,.ahly-tab"));
    for (var i = 0; i < btns.length; i++) {
      var t = norm(btns[i].getAttribute("aria-label") || btns[i].textContent || "");
      if (t.indexOf(want) === 0) return btns[i];
    }
    return null;
  }
  function go() {
    var b = target();
    if (!b) return false;
    if (b.getAttribute("aria-pressed") === "true") return true;
    b.click();
    return true;
  }
  function boot() {
    if (go()) return;
    var n = 0;
    var iv = setInterval(function () { if (go() || ++n > 40) clearInterval(iv); }, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.addEventListener("hashchange", function () { go(); });
})();
