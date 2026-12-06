(function () {
  var ALM = '\u061c', LRM = '\u200e';
  var NEG = /^\s*[\u061c\u200e]?[-\u2212]\s*([0-9\u0660-\u0669]+(?:[.\u066b][0-9\u0660-\u0669]+)?)\s*$/;
  function fixCell(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, changed = false;
    while ((n = w.nextNode())) {
      /* negative number in an RTL cell: keep the minus on the left of the digits (LTR isolate) */
      var mm = NEG.exec(n.nodeValue);
      if (mm) { n.nodeValue = '\u2066-' + mm[1] + '\u2069'; changed = true; continue; }
      if (n.nodeValue.indexOf(ALM) > -1) { n.nodeValue = n.nodeValue.split(ALM).join(LRM); changed = true; }
    }
    return changed;
  }
  function scan() {
    var cells = document.querySelectorAll('table td, table th');
    for (var i = 0; i < cells.length; i++) fixCell(cells[i]);
  }
  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; scan(); }, 200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
  try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
