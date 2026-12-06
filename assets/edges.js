(function(){
  function upd(w){var max=w.scrollWidth-w.clientWidth;if(max>4&&Math.abs(w.scrollLeft)<max-2){w.classList.add('has-more')}else{w.classList.remove('has-more')}}
  function scan(){var ws=document.querySelectorAll('.ahly-table-scroll');for(var i=0;i<ws.length;i++){upd(ws[i])}}
  document.addEventListener('scroll',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains&&t.classList.contains('ahly-table-scroll')){upd(t)}},true);
  window.addEventListener('resize',scan);
  document.addEventListener('click',function(){setTimeout(scan,150);setTimeout(scan,700)},true);
  setInterval(scan,900);
  if(document.readyState!=='loading'){scan()}else{document.addEventListener('DOMContentLoaded',scan)}

  /* mobile: tap a standings row to reveal له/عليه (columns hidden on small screens) */
  var tapped=null;
  function findT(){var ts=document.querySelectorAll('table');for(var i=0;i<ts.length;i++){if(ts[i].querySelectorAll('tbody tr').length>=15)return ts[i]}return null}
  function paint(){
    var t=findT(); if(!t)return; var wrap=t.parentElement; if(!wrap)return;
    var bar=wrap.querySelector('.ahly-rd');
    if(!tapped){ if(bar&&bar.parentNode)bar.parentNode.removeChild(bar); return }
    if(!bar){ bar=document.createElement('div'); bar.className='ahly-rd'; wrap.insertBefore(bar,wrap.firstChild) }
    if(bar.getAttribute('data-k')===tapped.nm)return;
    bar.setAttribute('data-k',tapped.nm);
    bar.innerHTML='<b>'+tapped.nm+'</b><span class="rd-i">له '+tapped.gf+'</span><span class="rd-i">عليه '+tapped.ga+'</span><span class="rd-i">الفارق '+tapped.gd+'</span>';
  }
  function isMobile(){return window.matchMedia('(max-width:640px)').matches}
  function attach(){
    if(!isMobile())return;
    var tbls=document.querySelectorAll('table');
    for(var i=0;i<tbls.length;i++){
      var t=tbls[i];
      if(t.getAttribute('data-ahly-tap'))continue;
      var rows=t.querySelectorAll('tbody tr');
      if(rows.length<15)continue;
      t.setAttribute('data-ahly-tap','1');
      paint();
      t.addEventListener('click',function(ev){
        var tr=ev.target.closest?ev.target.closest('tr'):null;
        if(!tr||!tr.parentNode||tr.parentNode.tagName!=='TBODY')return;
        var c=tr.children;
        if(!c||c.length<9)return;
        var nm=(c[1]?c[1].textContent:'').trim();
        var gf=(c[6]?c[6].textContent:'').trim(),ga=(c[7]?c[7].textContent:'').trim(),gd=(c[8]?c[8].textContent:'').trim();
        if(tapped&&tapped.nm===nm){tapped=null}else{tapped={nm:nm,gf:gf,ga:ga,gd:gd}}
        var all=t.querySelectorAll('tbody tr.is-open');for(var k=0;k<all.length;k++){all[k].classList.remove('is-open')}
        paint();
        if(tapped){var cur=t.querySelectorAll('tbody tr');for(var j=0;j<cur.length;j++){if((cur[j].children[1]||{}).textContent&&cur[j].children[1].textContent.trim()===nm){cur[j].classList.add('is-open')}}}

      });
    }
  }
  document.addEventListener('click',function(){setTimeout(attach,120);setTimeout(attach,800)},true);
  setInterval(function(){attach();paint();hookRem()},1200);
  setInterval(tick,30000);

  /* ---- next match: live countdown + push reminder ---- */
  function arNum(n){var d='٠١٢٣٤٥٦٧٨٩';return String(n).replace(/[0-9]/g,function(x){return d[+x]})}
  function remAnchor(){return document.querySelector('.ahly-strip-rem')}
  function matchAt(){
    var a=remAnchor(); if(!a)return 0;
    var m=/dates=(\d{8})T(\d{6})/.exec(a.getAttribute('href')||'');
    if(!m)return 0;
    var iso=m[1].slice(0,4)+'-'+m[1].slice(4,6)+'-'+m[1].slice(6,8)+'T'+m[2].slice(0,2)+':'+m[2].slice(2,4)+':'+m[2].slice(4,6)+'Z';
    var t=new Date(iso).getTime(); return isNaN(t)?0:t;
  }
  function tick(){
    var at=matchAt(); if(!at)return;
    var cands=document.querySelectorAll('.ahly-strip span,.ahly-strip div,.ahly-strip b');
    var el=null;
    for(var i=0;i<cands.length;i++){
      var t=(cands[i].textContent||'').trim();
      if(/^بعد\s/.test(t)&&/(يوم|ساعة|دقيقة)/.test(t)&&t.length<26&&!cands[i].children.length){el=cands[i];break}
    }
    if(!el)return;
    var diff=at-Date.now();
    if(diff<=0){el.textContent='الماتش بدأ';return}
    var d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),mi=Math.floor(diff%3600000/60000);
    var parts=[];
    var P=window.AhlyFmt&&window.AhlyFmt.pl;
    if(d)parts.push(P?P(d,['يوم','يومين','أيام','يوم']):arNum(d)+' يوم');
    if(h)parts.push(P?P(h,['ساعة','ساعتين','ساعات','ساعة']):arNum(h)+' ساعة');
    if(!d&&mi)parts.push(P?P(mi,['دقيقة','دقيقتين','دقايق','دقيقة']):arNum(mi)+' دقيقة');
    if(!parts.length)parts.push('أقل من دقيقة');
    el.textContent='بعد '+parts.join(' و');
  }
  function b64u8(b){var s=atob(b.replace(/-/g,'+').replace(/_/g,'/'));var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
  function ensureSub(){
    if(!('serviceWorker' in navigator)||!('PushManager' in window))return Promise.resolve(null);
    return navigator.serviceWorker.ready.then(function(reg){
      return reg.pushManager.getSubscription().then(function(sub){
        if(sub)return sub;
        if(typeof Notification==='undefined'||Notification.permission==='denied')return null;
        return Notification.requestPermission().then(function(perm){
          if(perm!=='granted')return null;
          return fetch('/api/push/key',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(k){
            if(!k||!k.key)return null;
            return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u8(k.key)}).then(function(s2){
              return fetch('/api/push/sub',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:s2.endpoint})}).then(function(){return s2});
            });
          });
        });
      });
    }).catch(function(){return null});
  }
  function hookRem(){
    var a=remAnchor();
    if(!a||a.getAttribute('data-rd'))return;
    a.setAttribute('data-rd','1');
    a.addEventListener('click',function(){
      try{
        var old=a.textContent;
        function say(t){try{a.textContent=t}catch(e){};setTimeout(function(){try{a.textContent=old}catch(e){}},2600)}
        var at=matchAt();
        if(!at){say('الماتش لسه بيحمّل — جرب تاني');return}
        a.textContent='بيتظبط…';
        ensureSub().then(function(){
          return fetch('/api/push/remind',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({at:at})});
        }).then(function(r){
          if(r&&r.ok){say('تم ✓');return}
          if(r&&r.status===429){say('محاولات كتير — استنى شوية');return}
          if(r&&r.status===400){say('مفيش ماتش في الوقت ده — حدّث الصفحة');return}
          say('حصلت مشكلة — جرب تاني');
        }).catch(function(){say('الشبكة وقعت — جرب تاني')});
      }catch(e){}
    });
  }

  if(document.readyState!=='loading'){attach();hookRem();tick()}else{document.addEventListener('DOMContentLoaded',function(){attach();hookRem();tick()})}
})();
(function(){
  var API='/api/live',cur=null,timer=null;
  function fmt(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
  function chip(h,a){return '<span class="ahly-live"><i></i>مباشر <b>'+fmt(h)+' - '+fmt(a)+'</b></span>'}
  function clear(){var els=document.querySelectorAll('.ahly-live');for(var i=0;i<els.length;i++){if(els[i].parentNode)els[i].parentNode.removeChild(els[i])}var rows=document.querySelectorAll('.ahly-fx-row.is-live');for(var j=0;j<rows.length;j++)rows[j].classList.remove('is-live')}
  function paint(d){
    if(!d||!d.live){clear();return}
    var strip=document.querySelector('.ahly-strip');
    if(strip&&!strip.querySelector('.ahly-live')){
      var rem=strip.querySelector('.ahly-strip-rem');
      if(rem)rem.insertAdjacentHTML('beforebegin',chip(d.h,d.a));else strip.insertAdjacentHTML('beforeend',chip(d.h,d.a));
      var when=strip.querySelector('.ahly-strip-when');
      if(when&&d.minute)when.textContent='د '+fmt(d.minute);
    }
    if(d.start){
      var rows=document.querySelectorAll('.ahly-fx-row');
      for(var i=0;i<rows.length;i++){
        if(rows[i].querySelector('.ahly-live'))continue;
        var a=rows[i].querySelector('a[href*="dates="]');if(!a)continue;
        var m=/dates=(\d{8})T(\d{6})/.exec(a.getAttribute('href')||'');if(!m)continue;
        var t=Date.UTC(+m[1].slice(0,4),+m[1].slice(4,6)-1,+m[1].slice(6,8),+m[2].slice(0,2),+m[2].slice(2,4));
        if(Math.abs(t-d.start*1000)<6*3600*1000){
          rows[i].classList.add('is-live');
          var comp=rows[i].querySelector('.ahly-fx-comp');
          if(comp)comp.insertAdjacentHTML('beforeend',' '+chip(d.h,d.a));
        }
      }
    }
  }
  function tick(){fetch(API,{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){cur=d;paint(d)}).catch(function(){})}
  function start(){if(timer)return;timer=setInterval(tick,60000);tick()}
  if(document.readyState!=='loading')start();else document.addEventListener('DOMContentLoaded',start);
  document.addEventListener('click',function(){setTimeout(function(){paint(cur)},500)},true);
})();
(function(){
  var SEL='.ahly-table-scroll,.ahly-mlist,.ahly-lineup-names,.ahly-tabwrap,.ahly-tabs,.ahly-chips';
  function inTable(t){try{return !!(t&&t.closest&&t.closest(SEL))}catch(e){return false}}
  ['touchstart','touchmove','touchend'].forEach(function(k){
    document.addEventListener(k,function(e){ if(inTable(e.target)) e.stopPropagation(); },true);
  });
})();
/* news images */
(function(){
  var map={},at=0,loading=false;
  function load(){ if(loading||Date.now()-at<300000)return; loading=true;
    fetch('/api/news',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
      map={}; (d.items||[]).forEach(function(i){ if(i.img&&i.link)map[i.link]=i.img; }); at=Date.now(); loading=false; paint();
    }).catch(function(){loading=false});
  }
  function paint(){
    var items=document.querySelectorAll('.ahly-item');
    for(var i=0;i<items.length;i++){
      var it=items[i]; if(it.querySelector('.ahly-nimg'))continue;
      var a=it.querySelector('a[href^="http"]'); if(!a)continue;
      var src=map[a.getAttribute('href')]; if(!src)continue;
      var img=document.createElement('img'); img.className='ahly-nimg'; img.loading='lazy'; img.alt=''; img.src=src;
      img.onerror=function(){this.remove()};
      it.insertBefore(img,it.firstChild);
    }
  }
  function tick(){load();paint()}
  if(document.readyState!=='loading')setTimeout(tick,1200);else document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,1200)});
  setInterval(tick,15000);
  document.addEventListener('click',function(){setTimeout(paint,700)},true);
})();
/* compact 3-column tables on mobile with tap detail bar */
(function(){
  var mq=window.matchMedia('(max-width:640px)');
  function labels(tb){return [].map.call(tb.querySelectorAll('thead th'),function(h){return (h.textContent||'').trim()});}
  function build(){
    if(!mq.matches)return;
    var tables=document.querySelectorAll('.ahly-table-scroll table.r2-table');
    for(var t=0;t<tables.length;t++){
      var tb=tables[t]; var L=labels(tb); if(L.length<4)continue;
      tb.classList.add('ahly-t3');
      var rows=tb.querySelectorAll('tbody tr');
      for(var r=0;r<rows.length;r++){
        var row=rows[r];
        if(row.classList.contains('ahly-rd-row')||row.dataset.t3)continue;
        row.dataset.t3='1';
        row.addEventListener('click',function(){
          var next=this.nextElementSibling;
          if(next&&next.classList.contains('ahly-rd-row')){next.parentNode.removeChild(next);this.classList.remove('is-open');return}
          var cells=this.children, parts=[];
          for(var c=0;c<cells.length;c++){
            if(c<2||c===cells.length-1)continue;
            var lab=L[c]||''; var val=(cells[c].textContent||'').trim();
            if(lab&&val)parts.push(lab+' '+val);
          }
          var tr=document.createElement('tr'); tr.className='ahly-rd-row';
          var shown=0; for(var z=0;z<cells.length;z++){if(z<2||z===cells.length-1)shown++;} var td=document.createElement('td'); td.colSpan=shown;
          td.innerHTML='<div class="ahly-rd">'+parts.join(' · ')+'</div>';
          tr.appendChild(td); this.parentNode.insertBefore(tr,this.nextSibling);
          this.classList.add('is-open');
        });
      }
    }
  }
  if(document.readyState!=='loading')setTimeout(build,1500);else document.addEventListener('DOMContentLoaded',function(){setTimeout(build,1500)});
  setInterval(build,20000);
  document.addEventListener('click',function(){setTimeout(build,900)},true);
})();
