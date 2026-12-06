(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR='٠١٢٣٤٥٦٧٨٩';
  function toEn(s){return s.replace(/[٠-٩]/g,function(d){return AR.indexOf(d)})}
  function toAr(n){return String(n).replace(/\d/g,function(d){return AR[d]})}
  var SEL_NUM='.ahly-numtile-value,.ahly-numcell b,.ahly-hrec-cell b,.ahly-msum-value';
  var SEL_CARD='.ahly-hcard,.ahly-match,.ahly-numtile,.ahly-fx-row,.ahly-home-block,.ahly-table-wrap,.ahly-mstat';
  var SEL_BAR='.ahly-season-bar span,.ahly-mstat-bar span';
  var SEL_LIVE='.ahly-live .ahly-score,[class*="live-score"],[class*="livebar-sc"],[class*="live-num"]';
  var done=new WeakSet();
  var batch=0,batchT=0;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
      if(el.__v8k==='card'){var d=Math.min(batch,6)*70;batch++;clearTimeout(batchT);batchT=setTimeout(function(){batch=0},160);
        el.style.setProperty('--v8-d',d+'ms');requestAnimationFrame(function(){el.classList.add('v8-in');el.classList.remove('v8-pre')});
        setTimeout(function(){el.classList.remove('v8-in');el.style.removeProperty('--v8-d')},d+700)}
      else if(el.__v8k==='num')countUp(el);
      else if(el.__v8k==='bar'){el.classList.add('v8-fill')}
    });
  },{threshold:.15});
  function countUp(el){
    var raw=el.textContent.trim();if(!/^[٠-٩0-9]+$/.test(raw))return;
    var target=parseInt(toEn(raw),10);if(!(target>0)||target>9999)return;
    var arabic=/[٠-٩]/.test(raw),t0=performance.now(),dur=900;
    el.__v8cnt=1;
    (function step(now){var u=Math.min(1,(now-t0)/dur);u=1-Math.pow(1-u,3);var v=Math.round(target*u);
      el.textContent=arabic?toAr(v):String(v);
      if(u<1)requestAnimationFrame(step);else el.__v8cnt=0})(t0);
  }
  function reg(el,k){if(done.has(el))return;done.add(el);el.__v8k=k;
    if(k==='card'){var r=el.getBoundingClientRect();el.classList.add('v8-pre')}
    io.observe(el)}
  function scan(root){
    if(RM)return;
    if(root.nodeType!==1)return;
    var q=function(sel,k){if(root.matches&&root.matches(sel))reg(root,k);root.querySelectorAll&&root.querySelectorAll(sel).forEach(function(e){
      if(e.closest('dialog'))return;reg(e,k)})};
    q(SEL_CARD,'card');q(SEL_NUM,'num');q(SEL_BAR,'bar');
  }
  /* countdown: flip on change, red pulse near kickoff */
  function parseCd(cells){var m={};cells.forEach(function(c){var l=c.querySelector('span'),b=c.querySelector('b');if(l&&b)m[l.textContent.trim()]=parseInt(toEn(b.textContent.trim()),10)||0});return m}
  function cdCheck(){
    document.querySelectorAll('.ahly-cd-cell').forEach(function(c){
      var p=c.parentElement;if(!p)return;var cells=[].slice.call(p.querySelectorAll('.ahly-cd-cell'));
      var m=parseCd(cells);var days=m['يوم']||0,hrs=m['ساعة']||0;
      var hot=(days===0&&hrs<3&&Object.keys(m).length>0);
      cells.forEach(function(x){x.classList.toggle('v8-hot',hot)});
    });
  }
  var cdSeen=new WeakSet();
  function onAdded(n){
    if(n.nodeType!==1)return;
    scan(n);
    if(n.matches&&n.matches('.ahly-cd-cell b')&&n.parentElement&&cdSeen.has(n.parentElement)){n.classList.add('v8-flip')}
    n.querySelectorAll&&n.querySelectorAll('.ahly-cd-cell').forEach(function(c){cdSeen.add(c)});
    if(n.matches&&n.matches('.ahly-cd-cell'))cdSeen.add(n);
    var live=(n.matches&&n.matches(SEL_LIVE))?[n]:(n.querySelectorAll?[].slice.call(n.querySelectorAll(SEL_LIVE)):[]);
    live.forEach(watchLive);
  }
  var liveTxt=new WeakMap();
  function watchLive(el){if(liveTxt.has(el))return;liveTxt.set(el,el.textContent)}
  function liveCheck(el){
    var t=el.textContent;if(!liveTxt.has(el)){liveTxt.set(el,t);return}
    if(liveTxt.get(el)!==t){liveTxt.set(el,t);if(!RM){el.classList.remove('v8-goal');void el.offsetWidth;el.classList.add('v8-goal');setTimeout(function(){el.classList.remove('v8-goal')},1600)}}
  }
  var mo=new MutationObserver(function(ms){
    var cd=false;
    ms.forEach(function(m){
      m.addedNodes.forEach(onAdded);
      var t=m.target.nodeType===1?m.target:m.target.parentElement;
      if(t){var l=t.closest&&t.closest(SEL_LIVE);if(l)liveCheck(l);
        if(t.closest&&t.closest('.ahly-cd-cell'))cd=true}
    });
    if(cd)cdCheck();
  });
  function init(){
    var r=document.getElementById('root');if(!r){setTimeout(init,100);return}
    onAdded(r);mo.observe(r,{childList:true,subtree:true,characterData:true});cdCheck();
    setInterval(cdCheck,30000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
