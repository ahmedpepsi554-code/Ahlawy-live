(function(){
  var data=null;
  function load(){return data?Promise.resolve(data):fetch('/assets/bot-data.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){data=j;return j}).catch(function(){return null})}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var G=[['gk','حراسة المرمى'],['def','الدفاع'],['mid','الوسط'],['fwd','الهجوم']];
  function build(h){
    if(document.querySelector('.ft-card'))return;
    load().then(function(d){if(!d||!d.travel||document.querySelector('.ft-card'))return;
      var ar={};(d.squad||[]).forEach(function(p){ar[p.en]=p.ar.replace(/\s*متولي عبد الغني/,'')});
      var t=d.travel,n=0;G.forEach(function(g){n+=(t[g[0]]||[]).length});
      var out=(d.squad||[]).filter(function(p){return !G.some(function(g){return (t[g[0]]||[]).indexOf(p.en)>-1})});
      var c=document.createElement('section');c.className='ft-card';
      c.innerHTML='<div class="ft-h"><b>قائمة السفر لتوجو</b><span>'+(window.AhlyFmt?window.AhlyFmt.pl(n,['لاعب','لاعبين','لاعبين','لاعب']):n+' لاعب')+'</span></div><div class="ft-m">أسكو دي كارا × الأهلي · الأحد ٦ ديسمبر · ٦ مساءً بتوقيت القاهرة</div>'+
        G.map(function(g){return '<div class="ft-g"><em>'+g[1]+'</em><p>'+(t[g[0]]||[]).map(function(e){return '<span>'+esc(ar[e]||e)+'</span>'}).join('')+'</p></div>'}).join('')+
        '<details><summary>مش في القائمة ('+out.length+')</summary><p class="ft-o">'+out.map(function(p){return '<span>'+esc(p.ar.replace(/\s*متولي عبد الغني/,''))+'</span>'}).join('')+'</p></details>'+
        '<small>المصدر: قائمة الأهلي المعلنة ٣ ديسمبر (الموقع الرسمي للنادي واليوم السابع والقاهرة ٢٤). التصنيف حسب المراكز من مصدر اليوم السابع.</small>';
      var box=h.closest('section')||h;(box.parentNode||h.parentNode).insertBefore(c,box)});
  }
  function scan(){
    var hs=[].slice.call(document.querySelectorAll('h2.ahly-section-title')).filter(function(e){return e.textContent.indexOf('الغيابات')>-1});
    if(hs.length)build(hs[0]);
  }
  new MutationObserver(function(){clearTimeout(scan.t);scan.t=setTimeout(scan,120)}).observe(document.documentElement,{childList:true,subtree:true});
})();
