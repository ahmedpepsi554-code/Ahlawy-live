(function(){
  var OFF=/رسمي[اًة]?|رسميا|يعلن (?:رسمياً|رسميا)|بيان (?:رسمي|الأهلي)|official/i;
  var PRIM=/الموقع الرسمي|alahlyegypt|cafonline|\bCAF\b|الكاف|الاتحاد المصري|الاتحاد الأفريقي|فيفا|\bFIFA\b/i;
  var L={off:['رسمي','✓✓','إعلان رسمي من النادي أو اللاعب'],ok:['مؤكد','✓','أكثر من مصدر موثوق بيأكد الخبر'],rum:['إشاعة','!','مصدر واحد أو «تقارير» لسه ماتأكدتش'],no:['مش مؤكد','?','الخبر مش واضح مصدره أو درجته']};
  function lvl(v,title,src){var t=v.textContent.trim();
    if(v.dataset.fr)return v.dataset.fr;
    var k=/مؤكد/.test(t)?'ok':/إشاعة/.test(t)?'rum':'no';
    if(k==='ok'&&OFF.test(title)&&PRIM.test(src))k='off';return k}
  function apply(){
    [].forEach.call(document.querySelectorAll('.ahly-item .ahly-verdict'),function(v){
      var it=v.closest('.ahly-item'),ti=it.querySelector('.ahly-item-title'),sr=it.querySelector('.ahly-source');var k=lvl(v,ti?ti.textContent:'',sr?sr.textContent:'');
      if(v.dataset.fr===k&&v.dataset.frt===v.textContent)return;
      v.dataset.fr=k;v.classList.add('fr-b','fr-'+k);v.title=L[k][2];
      var tx='<i>'+L[k][1]+'</i>'+L[k][0];if(v.innerHTML!==tx){v.innerHTML=tx}v.dataset.frt=v.textContent;
    });
    [].forEach.call(document.querySelectorAll('.ahly-chips .ahly-chip'),function(c){var n=[].find.call(c.childNodes,function(x){return x.nodeType===3&&x.nodeValue.indexOf('غير محدد')>-1});if(n)n.nodeValue=n.nodeValue.replace('غير محدد','مش مؤكد')});
    var tg=document.querySelector('.ahly-chips[aria-label*="الانتقالات"]');
    if(tg){var sl=tg.nextElementSibling&&tg.nextElementSibling.classList.contains('fr-sel')?tg.nextElementSibling:null;
      var bt=[].slice.call(tg.querySelectorAll('.ahly-chip'));
      if(!sl){tg.classList.add('fr-hid');sl=document.createElement('div');sl.className='fr-sel';sl.innerHTML='<label>تصنيف الأخبار</label><select aria-label="تصنيف أخبار الانتقالات"></select>';tg.parentNode.insertBefore(sl,tg.nextSibling);
        sl.querySelector('select').addEventListener('change',function(e){var b=bt.length?[].slice.call(tg.querySelectorAll('.ahly-chip'))[+e.target.value]:null;if(b)b.click()})}
      var se=sl.querySelector('select'),cur=[].slice.call(tg.querySelectorAll('.ahly-chip')),key=cur.map(function(b){return b.textContent+b.getAttribute('aria-pressed')}).join('|');
      if(se.dataset.k!==key){se.dataset.k=key;se.innerHTML=cur.map(function(b,i){return '<option value="'+i+'"'+(b.getAttribute('aria-pressed')==='true'?' selected':'')+'>'+b.textContent.replace(/\s+/g,' ').trim()+'</option>'}).join('')}}
    var ch=document.querySelector('.fr-sel')||document.querySelector('.ahly-chips');
    if(ch&&!document.querySelector('.fr-leg')&&document.querySelector('.ahly-item .ahly-verdict')){
      var d=document.createElement('div');d.className='fr-leg';
      d.innerHTML='<b>إزاي نصنّف الأخبار؟</b>'+['off','ok','rum','no'].map(function(k){return '<div><span class="fr-b fr-'+k+'"><i>'+L[k][1]+'</i>'+L[k][0]+'</span><em>'+L[k][2]+'</em></div>'}).join('')+'<small>التصنيف تلقائي من صياغة الخبر والمصدر. اتأكد من المصدر الأصلي قبل ما تصدّق.</small>';
      ch.parentNode.insertBefore(d,ch.nextSibling)}
  }
  new MutationObserver(function(){clearTimeout(apply.t);apply.t=setTimeout(apply,100)}).observe(document.documentElement,{childList:true,subtree:true});
})();
