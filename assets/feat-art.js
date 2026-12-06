/* 2026-12-05: news cards open our own article page (/a-<hash>) instead of jumping straight to the
   publisher. The title anchor becomes a real internal link, so the article URL is in the rendered
   DOM as a link, and clicking anywhere on the card opens it. The "read at source" and share links
   inside the card keep working as they are. */
(function () {
  var map = null;
  var busy = false;

  function load() {
    if (map) return Promise.resolve(map);
    return fetch('/api/news', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        map = {};
        (d.items || []).forEach(function (it) {
          if (it.h && it.link) map[it.link] = it.h;
        });
        return map;
      })
      .catch(function () { map = {}; return map; });
  }

  function hashFor(href) {
    if (!href) return null;
    if (map[href]) return map[href];
    try {
      var dec = decodeURI(href);
      if (map[dec]) return map[dec];
    } catch (e) {}
    var noSlash = href.replace(/\/+$/, '');
    if (map[noSlash]) return map[noSlash];
    return null;
  }

  function wire(card, title) {
    var h = hashFor(title.getAttribute('href'));
    if (!h) return;
    var url = '/a-' + h;
    card.setAttribute('data-art', url);
    title.setAttribute('href', url);
    title.removeAttribute('target');
    title.removeAttribute('rel');
    card.style.cursor = 'pointer';
    card.addEventListener('click', function (ev) {
      if (ev.defaultPrevented) return;
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var el = ev.target;
      while (el && el !== card) {
        if (el.tagName === 'A' && el !== title) return;
        el = el.parentElement;
      }
      window.location.href = url;
    });
  }

  function patch() {
    if (busy || !map) return;
    busy = true;
    try {
      var cards = document.querySelectorAll('article.ahly-item');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        if (card.getAttribute('data-art')) continue;
        var title = card.querySelector('a.ahly-item-title');
        if (!title) continue;
        wire(card, title);
      }
    } finally {
      busy = false;
    }
  }

  function start() {
    load().then(function () {
      patch();
      var n = 0;
      var iv = setInterval(function () {
        patch();
        if (++n > 40) clearInterval(iv);
      }, 1000);
      try {
        new MutationObserver(function () { patch(); }).observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
