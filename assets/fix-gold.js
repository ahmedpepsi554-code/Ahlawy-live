/* fix-gold · 2026-12-05 · the last gold accents go to the site red.
   Covers the header icon buttons, the hero's inset line, the tab underline,
   the bottom nav, the leaderboard input and the bot's own chrome. */
(function () {
  var RE = /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/;
  function isGold(v) {
    var m = RE.exec(String(v || ''));
    if (!m) return false;
    var r = +m[1], g = +m[2], b = +m[3];
    if (r > 200 && g > 200) return false;          /* near-white, leave it */
    return r > 140 && g > 100 && b < 130 && (r - b) > 50 && (g - b) > 25;
  }
  function toRed(v) {
    var m = RE.exec(String(v || ''));
    var a = (m && m[4] !== undefined) ? m[4] : '1';
    return a === '1' ? 'rgb(200, 16, 46)' : 'rgba(200, 16, 46, ' + a + ')';
  }
  var PROPS = ['borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'color', 'backgroundColor'];
  function fix(el, props, red) {
    var cs = getComputedStyle(el);
    props.forEach(function (p) {
      if (isGold(cs[p])) el.style.setProperty(p.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }), red, 'important');
    });
  }
  function isLight() { return !!document.querySelector('.ahly-page[data-theme="light"]'); }
  function chrome() {
    var red = 'rgb(200, 16, 46)';
    var iconRed = isLight() ? 'rgb(143, 13, 19)' : 'rgb(255, 154, 166)';
    document.querySelectorAll('.ahly-hero2 .ahly-theme').forEach(function (b) {
      var cs = getComputedStyle(b);
      if (isGold(cs.borderTopColor)) b.style.setProperty('border-color', 'rgba(200, 16, 46, .6)', 'important');
      b.style.setProperty('color', iconRed, 'important');
      b.querySelectorAll('svg,path,circle,line').forEach(function (s) { s.style.setProperty('stroke', iconRed, 'important'); });
    });
    var hero = document.querySelector('header.ahly-hero2');
    if (hero) {
      var sh = getComputedStyle(hero).boxShadow || '';
      if (RE.test(sh) && isGold(RE.exec(sh)[0])) {
        hero.style.setProperty('box-shadow', sh.replace(RE, function (m0) { return isGold(m0) ? 'rgb(200, 16, 46)' : m0; }), 'important');
      }
    }
    document.querySelectorAll('.ahly-tabs-top, .ahly-tabs').forEach(function (n) {
      if (isGold(getComputedStyle(n).borderBottomColor)) n.style.setProperty('border-bottom-color', 'rgba(200, 16, 46, .4)', 'important');
    });
    document.querySelectorAll('.ahly-tab').forEach(function (n) {
      if (isGold(getComputedStyle(n).borderBottomColor)) n.style.setProperty('border-bottom-color', red, 'important');
    });
    document.querySelectorAll('nav.ahly-bnav').forEach(function (n) {
      fix(n, ['borderTopColor', 'borderBottomColor'], 'rgba(200, 16, 46, .45)');
    });
    document.querySelectorAll('.ahly-bnav-btn').forEach(function (n) { fix(n, ['color'], iconRed); });
    document.querySelectorAll('input.fp-in, .fp-in').forEach(function (n) { fix(n, ['borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'], 'rgba(200, 16, 46, .55)'); });
  }
  function bot() {
    var red = 'rgb(200, 16, 46)';
    var list = [];
    document.querySelectorAll('*').forEach(function (el) {
      var cls = typeof el.className === 'string' ? el.className : '';
      if (!/(^|\s)ab-/.test(cls)) return;
      list.push(el);
      el.querySelectorAll('*').forEach(function (c) { list.push(c); });
    });
    list.forEach(function (el) { fix(el, PROPS, red); });
  }
  function all() { try { chrome(); } catch (e) {} try { bot(); } catch (e) {} }
  [600, 1500, 3000, 6000].forEach(function (ms) { setTimeout(all, ms); });
  window.addEventListener('load', all);
  document.addEventListener('click', function () { setTimeout(all, 250); }, true);
})();
