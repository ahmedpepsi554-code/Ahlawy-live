/* show-more paging for the news list: caps the first view and reveals the rest on tap */
(function () {
  var STEP = 12;
  var shown = STEP;
  var wrap = null, btn = null, cnt = null, list = null;

  function articles() {
    if (!list) return [];
    return Array.prototype.filter.call(list.children, function (el) {
      return el.tagName === "ARTICLE";
    });
  }

  function build() {
    wrap = document.createElement("div");
    wrap.className = "ahly-more-wrap";
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ahly-more-btn";
    cnt = document.createElement("span");
    cnt.className = "ahly-more-cnt";
    btn.appendChild(document.createTextNode("شوف المزيد"));
    btn.appendChild(cnt);
    btn.addEventListener("click", function () {
      shown += STEP;
      paint();
    });
    wrap.appendChild(btn);
  }

  function paint() {
    if (!list || !document.body.contains(list)) return;
    var arr = articles();
    var total = arr.length;
    for (var i = 0; i < total; i++) {
      arr[i].classList.toggle("ahly-more-off", i >= shown);
    }
    if (!wrap) build();
    if (wrap.parentNode !== list.parentNode || wrap.previousElementSibling !== list) {
      if (list.parentNode) list.parentNode.insertBefore(wrap, list.nextSibling);
    }
    var left = total - shown;
    if (total <= STEP) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = left > 0 ? "flex" : "none";
    cnt.textContent = left > 0 ? "· باقي " + left.toLocaleString("ar-EG") : "";
  }

  var timer = null;
  function sync() {
    var next = document.querySelector("main.ahly-list");
    if (next !== list) {
      list = next;
      shown = STEP;
    }
    paint();
  }
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () {
      timer = null;
      sync();
    }, 160);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule);
  } else {
    schedule();
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest(".ahly-tab, .ahly-bnav-btn")) schedule();
  }, true);
})();
