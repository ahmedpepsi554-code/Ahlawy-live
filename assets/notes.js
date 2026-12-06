(function () {
  function addScopeNotes() {
    var cells = document.querySelectorAll('.ahly-msum-cell');
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var label = cell.querySelector('.ahly-msum-label');
      if (!label || label.textContent.trim() !== 'الأهداف') continue;
      if (cell.querySelector('.ahly-scope-note')) continue;
      var n = document.createElement('span');
      n.className = 'ahly-scope-note';
      n.textContent = 'كل المسابقات';
      cell.appendChild(n);
    }
  }
  function schedule() { setTimeout(addScopeNotes, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
  try { new MutationObserver(function () { schedule(); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
