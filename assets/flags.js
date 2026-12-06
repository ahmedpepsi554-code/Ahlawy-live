(function () {
  var TABS = { tab_news: "أخبار", tab_matches: "ماتشات", tab_transfers: "انتقالات", tab_table: "ترتيب", tab_players: "لاعيبة", tab_absences: "غيابات", tab_saved: "المحفوظة" };
  var SEL = { ticker: ".ahly-ticker", news_imgs: ".ahly-nimg", share_cards: ".ahly-share,.ahly-act[data-act='share']", live_badge: ".ahly-live", install_btn: "#ahly-install,.ahly-install", saved_btn: ".ahly-savedbtn", push_btn: "#ahly-push,.ahly-push,.ahly-bell" };
  var off = [];
  function css() {
    var s = document.getElementById("ahly-flag-css");
    if (!s) { s = document.createElement("style"); s.id = "ahly-flag-css"; document.head.appendChild(s); }
    s.textContent = off.map(function (id) { var q = SEL[id]; return q ? q.split(",").map(function (x) { return x.trim() + "{display:none!important}"; }).join("") : ""; }).join("");
  }
  function tabs() {
    var hide = Object.keys(TABS).filter(function (k) { return off.indexOf(k) >= 0; }).map(function (k) { return TABS[k]; });
    var all = document.querySelectorAll(".ahly-tab");
    for (var i = 0; i < all.length; i++) {
      var b = all[i], t = (b.textContent || "").trim();
      var hit = hide.some(function (h) { return t === h || t.indexOf(h) === 0 || t.indexOf(h) > -1; });
      if (hit) b.style.setProperty("display", "none", "important");
      else if (b.style.getPropertyValue("display") === "none" && b.getAttribute("data-flag-hidden") === "1") { b.style.removeProperty("display"); b.removeAttribute("data-flag-hidden"); }
      if (hit) b.setAttribute("data-flag-hidden", "1");
    }
  }
  function apply() { css(); tabs(); }
  function boot() {
    fetch("/api/flags", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      off = (d && d.off) || []; apply();
      var t = null;
      new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; tabs(); }, 200); }).observe(document.body, { childList: true, subtree: true });
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
