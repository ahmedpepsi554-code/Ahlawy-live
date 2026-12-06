/* fix-score · 2026-12-05
   In the match dialog the score chip is forced to `direction:rtl` by ux-v3.css while
   ux5 (ux-v3.js) has already swapped the numbers, so the swap and the direction cancel
   out and Ahly's goals end up on the far side: a 4-0 win read as 0 next to Al Ahly.
   Draw the score as three ordered tokens in an LTR run instead: away - home, left to
   right, so the number next to each club is that club's goals. Fixture chips keep the
   stock behaviour (their run is LTR already, so ux5's swap is correct there). */
(function () {
  var RE = /^\s*([0-9\u0660-\u0669]+)\s*-\s*([0-9\u0660-\u0669]+)\s*$/;

  function tok(txt, extra) {
    var e = document.createElement('i');
    e.style.cssText = 'font-style:normal;display:inline-block' + (extra || '');
    e.textContent = txt;
    return e;
  }

  function fixOne(el) {
    if (el.getAttribute('data-fixscore') === '1' && el.children.length === 3) return;
    var src = el.getAttribute('data-ux5orig') || el.textContent || '';
    var m = src.match(RE);
    if (!m) return;
    el.removeAttribute('dir');
    el.style.direction = 'ltr';
    el.setAttribute('data-fixscore', '1');
    el.textContent = '';
    el.appendChild(tok(m[2]));                 /* away */
    el.appendChild(tok('-', ';margin:0 6px'));
    el.appendChild(tok(m[1]));                 /* home, next to the home club */
  }

  function run() {
    var list = document.querySelectorAll('.ahly-md-score>b');
    for (var i = 0; i < list.length; i++) fixOne(list[i]);
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; run(); }, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sched);
  else sched();
  try { new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
