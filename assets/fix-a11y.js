/* fix-a11y · 2026-12-05 · alt text for feed images, and "اعرف أكتر" on the long
   explainer paragraphs in the prediction and leaderboard cards. */
(function () {
  function altFor(img) {
    var a = img.closest('a');
    var t = a ? (a.textContent || '').replace(/\s+/g, ' ').trim() : '';
    if (t.length > 4) return t.slice(0, 140);
    var cls = String(img.className || '') + ' ' + String(img.getAttribute('src') || '');
    if (/crest|logo|badge/i.test(cls)) return 'شعار النادي الأهلي';
    if (/flag/i.test(cls)) return '';
    var fig = img.closest('figure');
    if (fig) {
      var fc = fig.querySelector('figcaption');
      if (fc && fc.textContent.trim()) return fc.textContent.trim().slice(0, 140);
    }
    var sib = img.nextElementSibling;
    if (sib && sib.textContent && sib.textContent.trim().length > 4) return sib.textContent.trim().slice(0, 140);
    var par = img.parentElement;
    if (par && par.textContent && par.textContent.trim().length > 4) return par.textContent.replace(/\s+/g, ' ').trim().slice(0, 140);
    return '';
  }
  function imgs() {
    document.querySelectorAll('img:not([alt])').forEach(function (i) {
      try { i.setAttribute('alt', altFor(i)); } catch (e) {}
    });
  }
  var MORE = 'اعرف أكتر', LESS = 'أقل';
  function more() {
    document.querySelectorAll('.ahly-fineprint, .fp-box .fp-p, .ahly-season-note').forEach(function (p) {
      if (p.dataset.uxMore) return;
      var txt = (p.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt.length < 90) return;
      p.dataset.uxMore = '1';
      p.classList.add('ux-more');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ux-more-btn';
      b.textContent = MORE;
      b.addEventListener('click', function () {
        var open = p.classList.toggle('is-open');
        b.textContent = open ? LESS : MORE;
      });
      p.insertAdjacentElement('afterend', b);
    });
  }
  function all() { try { imgs(); } catch (e) {} try { more(); } catch (e) {} }
  [500, 1500, 3000, 6000].forEach(function (ms) { setTimeout(all, ms); });
  window.addEventListener('load', all);
  var t = null;
  try {
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(all, 200); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
