(function () {
  if (window.__railInit) return; window.__railInit = 1;
  function ready(fn){ if (document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded',fn); }
  ready(function () {
    var tries = 0;
    var iv = setInterval(function () {
      var n = document.querySelector('.ahly-bnav');
      if (n) { clearInterval(iv); boot(n); }
      if (++tries > 60) clearInterval(iv);
    }, 250);
  });
  function boot(nav) {
    if (nav.__rail) return; nav.__rail = 1;
    var handle = document.createElement('button');
    handle.className = 'ahly-rail-handle'; handle.type = 'button';
    handle.setAttribute('aria-label', 'فتح القائمة'); handle.setAttribute('aria-expanded', 'false');
    var scrim = document.createElement('div'); scrim.className = 'ahly-rail-scrim';
    document.body.appendChild(scrim); document.body.appendChild(handle);

    function open(){ document.body.classList.add('rail-open'); handle.setAttribute('aria-expanded','true'); }
    function close(){ document.body.classList.remove('rail-open'); handle.setAttribute('aria-expanded','false'); }
    function toggle(){ document.body.classList.contains('rail-open') ? close() : open(); }

    handle.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); toggle(); });
    scrim.addEventListener('click', close);
    nav.addEventListener('click', function (e) { if (e.target.closest('.ahly-bnav-btn')) setTimeout(close, 120); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    var EDGE = 28, startX = 0, startY = 0, tracking = false, openTracking = false, oX = 0;
    document.addEventListener('touchstart', function (e) {
      var t = e.touches[0]; if (!t) return;
      if (document.body.classList.contains('rail-open')) { openTracking = true; oX = t.clientX; startY = t.clientY; return; }
      if (t.clientX >= window.innerWidth - EDGE) { tracking = true; startX = t.clientX; startY = t.clientY; }
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      var t = e.touches[0]; if (!t) return;
      if (tracking) {
        var dx = startX - t.clientX, dy = Math.abs(t.clientY - startY);
        if (dx > 34 && dy < 44) { open(); tracking = false; }
      } else if (openTracking) {
        var dx2 = t.clientX - oX, dy2 = Math.abs(t.clientY - startY);
        if (dx2 > 30 && dy2 < 44) { close(); openTracking = false; }
      }
    }, { passive: true });
    document.addEventListener('touchend', function () { tracking = false; openTracking = false; }, { passive: true });

    function syncTheme() {
      var pg = document.querySelector('.ahly-page');
      var dark = document.documentElement.getAttribute('data-theme') === 'dark' ||
        document.body.classList.contains('dark') ||
        (pg && pg.getAttribute('data-theme') === 'dark');
      nav.classList.toggle('rail-dark', !!dark);
    }
    syncTheme();
    setInterval(syncTheme, 700);

    function showCoach() {
      try { if (localStorage.getItem('ahlyRailCoach') === '1') return; } catch (e) {}
      var r = handle.getBoundingClientRect();
      var wrap = document.createElement('div'); wrap.className = 'ahly-coach';
      var hole = document.createElement('div'); hole.className = 'ahly-coach-hole';
      var pad = 8;
      hole.style.top = (r.top - pad) + 'px';
      hole.style.left = (r.left - pad) + 'px';
      hole.style.width = (r.width + pad * 2) + 'px';
      hole.style.height = (r.height + pad * 2) + 'px';
      var tip = document.createElement('div'); tip.className = 'ahly-coach-tip';
      tip.innerHTML = '<b>اقسام الموقع هنا</b>دوس هنا عشان تشوف اقسام الموقع المختلفة<small>اضغط في اي مكان عشان تقفل</small>';
      tip.style.top = (r.top - 108) + 'px';
      tip.style.right = '14px';
      wrap.appendChild(hole); wrap.appendChild(tip);
      document.body.appendChild(wrap);
      function done() {
        try { localStorage.setItem('ahlyRailCoach', '1'); } catch (e) {}
        wrap.remove(); document.removeEventListener('click', done, true);
      }
      setTimeout(function () { document.addEventListener('click', done, true); }, 400);
    }
    setTimeout(showCoach, 1200);
  }
})();
