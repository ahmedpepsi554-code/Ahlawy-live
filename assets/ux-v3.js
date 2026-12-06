(function(){
  var K='ahly_ux3',st={on:true,card:'gold'};
  try{st=Object.assign(st,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
  function apply(){
    document.body.classList.toggle('ux3',!!st.on);
    document.body.setAttribute('data-ux3card',st.card);
    try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}
    if(pop){pop.querySelectorAll('[data-card]').forEach(function(b){b.classList.toggle('on',b.dataset.card===st.card)});var t=pop.querySelector('[data-toggle]');t.classList.toggle('on',!st.on);t.textContent=st.on?'قارن بالشكل القديم':'ارجع للشكل الجديد'}
  }
  var pop,fab;
  function build(){
    fab=document.createElement('button');fab.className='ux3-fab';fab.type='button';fab.setAttribute('aria-label','شكل الكروت');fab.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>';
    pop=document.createElement('div');pop.className='ux3-pop';pop.hidden=true;
    pop.innerHTML='<h4>نسخة تجريبية: شكل الكروت</h4><button data-card="gold">١ حافة ذهبية</button><button data-card="side">٢ شريط أحمر</button><button data-card="shadow">٤ ظل أحمر</button><button data-card="dark">٨ داكن كامل</button><button data-toggle="1" style="margin-top:8px"></button><small>التجربة دي في النسخة التجريبية بس.</small>';
    document.body.appendChild(fab);document.body.appendChild(pop);
    fab.onclick=function(){pop.hidden=!pop.hidden};
    pop.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.card)st.card=b.dataset.card;if(b.dataset.toggle)st.on=!st.on;apply()});
    apply();
  }
  /* admin-only tool: ask the worker whether this browser holds a valid admin session;
     nothing is built (no button, no popover) for anyone else */
  function ux3adminok(){try{fetch('/api/adm-who',{credentials:'same-origin',cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.admin)build()}).catch(function(){})}catch(e){}}
  if(document.body)ux3adminok();else document.addEventListener('DOMContentLoaded',ux3adminok);
  apply();
})();

/* ux3 round2: unified square player cards */
(function(){
  var NUMS={"Mostafa Shobeir": "31", "Mohamed El Shenawy": "1", "Hamza Alaa": "33", "Achraf Dari": "3", "Hady Reyad": "5", "Yassin Marei": "2", "Amr El Gazar": "26", "Yasser Ibrahim": "6", "Youssef Belammari": "20", "Tawfik Mohamed": "24", "Karim El Debes": "11", "Karim Fouad": "28", "Mohamed Hany": "30", "Ahmed Eid": "4", "Marwan Attia": "13", "Ahmed Nabil (Koka)": "36", "Akram Tawfik": "12", "Emam Ashour": "22", "Ali Mahmoud": "21", "Ahmed Reda": "8", "Omar El Saaiy": "15", "Ahmed Khaled (Kabaka)": "34", "Mohamed Magdy (Afsha)": "19", "Achraf Bencharki": "17", "Mahmoud Salah": "39", "Hussein El Shahat": "14", "Ahmed Sayed (Zizo)": "25", "Reda Slim": "29", "Taher Mohamed": "7", "Mohamed Abdallah": "38", "Omar Moawad": "18", "Monsef Bakrar": "10", "Soufiane Benjdida": "9", "Aqtay Abdallah": "27", "Mohamed Raafat": "32"};
  var STUDIO={"Mohamed El Shenawy":1,"Yassin Marei":1,"Achraf Dari":1,"Ahmed Eid":1,"Hady Reyad":1,"Yasser Ibrahim":1,"Taher Mohamed":1,"Marwan Attia":1,"Hussein El Shahat":1,"Achraf Bencharki":1,"Emam Ashour":1,"Ahmed Sayed (Zizo)":1,"Karim Fouad":1,"Mohamed Hany":1,"Mostafa Shobeir":1,"Ahmed Nabil (Koka)":1};
  var OFF={"Ali Mahmoud": "/assets/off/aaly-mhmod.jpg", "Omar El Saaiy": "/assets/off/aamr-alsaaay.jpg", "Omar Moawad": "/assets/off/aamr-syd-maaod.jpg", "Ahmed Khaled (Kabaka)": "/assets/off/ahmd-khald-kbaka.jpg", "Ahmed Reda": "/assets/off/ahmd-rda.jpg", "Akram Tawfik": "/assets/off/akrm-tofyk.jpg", "Aqtay Abdallah": "/assets/off/aktay-aabd-allh.jpg", "Hamza Alaa": "/assets/off/hmz-aalaaa.jpg", "Karim El Debes": "/assets/off/krym-aldbys.jpg", "Mohamed Abdallah": "/assets/off/mhmd-aabd-allh.jpg", "Mohamed Magdy (Afsha)": "/assets/off/mhmd-mgdy-afsh.jpg", "Mohamed Raafat": "/assets/off/mhmd-raft.jpg", "Monsef Bakrar": "/assets/off/mnsf-bkrar.jpg", "Reda Slim": "/assets/off/rda-slym.jpg", "Soufiane Benjdida": "/assets/off/sfyan-bn-gdyd.jpg", "Tawfik Mohamed": "/assets/off/tofyk-mhmd.jpg"};
  for(var k in OFF)STUDIO[k]=1;
  var BLANK={"Youssef Belammari":1,"Amr El Gazar":1};
  function sur(en){var m=en.match(/\(([^)]+)\)/);if(m)return m[1].toUpperCase();var w=en.replace(/\(.*\)/,'').trim().split(/\s+/);return w[w.length-1].toUpperCase()}
  function esc(s){return s.replace(/[&<>"]/g,'')}
  function tpl(en,pos,num){
    var gk=pos==='GK',kit=gk?'#1f8fd6':'#c8102e',kit2=gk?'#136aa3':'#8e0a1f',n=esc(sur(en)),fs=n.length>7?40:n.length>5?52:64;
    return '<svg direction="ltr" class="ux3-tpl" viewBox="0 0 240 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
    '<defs><linearGradient id="ux3k'+(gk?'g':'r')+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+kit+'"/><stop offset="1" stop-color="'+kit2+'"/></linearGradient>'+
    '<radialGradient id="ux3bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#3a0a12"/><stop offset="1" stop-color="#070203"/></radialGradient></defs>'+
    '<rect width="240" height="300" fill="url(#ux3bg)"/>'+
    '<g fill="none" stroke="#e0162e" stroke-width="16" opacity=".85" stroke-linecap="round"><path d="M-10 60 C50 20 90 110 150 60 S230 20 260 50"/><path d="M-10 130 C40 90 100 180 160 130 S230 100 260 120"/><path d="M-10 210 C60 170 90 260 160 210 S230 180 260 200"/></g>'+
    '<text x="120" y="150" text-anchor="middle" textLength="216" lengthAdjust="spacingAndGlyphs" font-family="Impact,Arial Black,sans-serif" font-weight="900" font-size="78" fill="#ff2a44" opacity=".68">'+n+'</text>'+
    '<ellipse cx="120" cy="98" rx="24" ry="28" fill="#4a3236"/><rect x="108" y="118" width="24" height="18" fill="#4a3236"/>'+
    '<path d="M70 150 L100 136 Q120 146 140 136 L170 150 L196 214 L172 224 L162 196 L162 262 L78 262 L78 196 L68 224 L44 214 Z" fill="url(#ux3k'+(gk?'g':'r')+')" stroke="#0007" stroke-width="2"/>'+
    '<path d="M100 136 Q120 150 140 136" fill="none" stroke="#fff" stroke-width="4" opacity=".9"/>'+
    '<rect x="80" y="262" width="80" height="38" fill="#f4f4f4"/>'+
    '<image href="/assets/crest-By9WadNS.png" x="143" y="162" width="20" height="20"/>'+
    (num?'<text x="224" y="52" text-anchor="end" font-family="Impact,Arial Black,sans-serif" font-size="46" font-weight="900" fill="#fff" stroke="#0005" stroke-width="1">'+esc(String(num))+'</text>':'')+
    '</svg>';
  }
  function ov(num,en){return (num?'<b class="ux3-num">'+esc(String(num))+'</b>':'')+'<i class="ux3-nm">'+esc(sur(en))+'</i>'}
  function proc(box,en,pos){
    if(!en||box.querySelector('.ux3-ov,.ux3-tpl'))return;
    var img=box.querySelector('img'),num=NUMS[en];
    if(OFF[en]){if(!img){img=document.createElement('img');img.alt=en;box.insertBefore(img,box.firstChild);var sp0=box.querySelector(':scope > span');if(sp0)sp0.style.display='none'}img.style.display='';img.src=OFF[en];img.removeAttribute('srcset');box.classList.add('ux3-studio');return}
    var role=box.querySelector('.ahly-player-role');
    if(img&&!BLANK[en]){
      box.classList.add(STUDIO[en]?'ux3-studio':'ux3-photo');
      if(!STUDIO[en]){var o=document.createElement('div');o.className='ux3-ov';o.innerHTML=ov(num,en);box.appendChild(o)}
    }else{
      if(img)img.style.display='none';
      var sp=box.querySelector(':scope > span');if(sp)sp.style.display='none';
      box.classList.add('ux3-ph');
      var w=document.createElement('div');w.className='ux3-ov ux3-phwrap';w.innerHTML=tpl(en,pos,num);box.insertBefore(w,box.firstChild);
    }
  }
  function scan(){
    document.querySelectorAll('.ahly-player').forEach(function(a){
      var en=(a.querySelector('.ahly-player-en')||{}).textContent,m=(a.className.match(/is-pos-(\w+)/)||[])[1];
      var b=a.querySelector('.ahly-player-photo');if(b)proc(b,en&&en.trim(),m)});
    document.querySelectorAll('.ahly-dlg-body').forEach(function(d){
      var e=d.querySelector('.ahly-player-en'),p=d.querySelector('.ahly-pos'),m=p&&(p.className.match(/is-(\w+)/)||[])[1],b=d.querySelector('.ahly-dlg-photo');
      if(b&&e)proc(b,e.textContent.trim(),m)});
  }
  var t;new MutationObserver(function(){cancelAnimationFrame(t);t=requestAnimationFrame(scan)}).observe(document.documentElement,{childList:true,subtree:true});
  scan();
})();

/* ux3 round3: competition filter dropdown */
(function(){
  var CARET='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function parts(ch){var n=ch.querySelector('.ahly-chip-n');return {n:n?n.textContent:'',t:ch.textContent.replace(n?n.textContent:'','').trim()}}
  function sync(){
    document.querySelectorAll('.ahly-mchips').forEach(function(g){
      g.classList.add('ux3-hide');
      var dd=g.previousElementSibling;
      if(!dd||!dd.classList.contains('ux3-dd')){
        dd=document.createElement('div');dd.className='ux3-dd';dd.innerHTML='<button type="button" aria-haspopup="listbox" aria-expanded="false"><span></span>'+CARET+'</button><ul role="listbox"></ul>';
        g.parentNode.insertBefore(dd,g);
        dd.querySelector('button').onclick=function(e){e.stopPropagation();var o=dd.classList.toggle('open');this.setAttribute('aria-expanded',o)};
        dd.querySelector('ul').onclick=function(e){var li=e.target.closest('li');if(!li)return;var chips=g.querySelectorAll('.ahly-chip');chips[+li.dataset.i].click();dd.classList.remove('open')};
      }
      var chips=[].slice.call(g.querySelectorAll('.ahly-chip')),sig=chips.map(function(c){return c.textContent+c.getAttribute('aria-pressed')}).join('|');
      if(dd.dataset.sig===sig)return;dd.dataset.sig=sig;
      var cur=chips.filter(function(c){return c.getAttribute('aria-pressed')==='true'})[0]||chips[0];
      if(cur){var p=parts(cur);dd.querySelector('button span').innerHTML='🏆 '+p.t+' <b>'+p.n+'</b>'}
      dd.querySelector('ul').innerHTML=chips.map(function(c,i){var p=parts(c);return '<li role="option" data-i="'+i+'" aria-selected="'+(c===cur)+'"><span>'+p.t+'</span><b>'+p.n+'</b></li>'}).join('');
    });
  }
  document.addEventListener('click',function(e){document.querySelectorAll('.ux3-dd.open').forEach(function(d){if(!d.contains(e.target))d.classList.remove('open')})});
  new MutationObserver(function(){sync()}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  sync();
})();

/* ux3 round4: label competitions without a standings source */
(function(){
  function note(){
    var t=[].slice.call(document.querySelectorAll('.ahly-section-title')).filter(function(x){return /مجموعة الأهلي في كأس الكونفدرالية/.test(x.textContent)})[0];
    if(!t)return;var host=t.closest('section,div.ahly-card,div[class*=block]')||t.parentElement;
    if(document.querySelector('.ux3-note'))return;
    var n=document.createElement('div');n.className='ux3-note';
    n.innerHTML='<b>باقي البطولات:</b> كأس مصر وكأس عاصمة مصر مفيش ليهم جدول ترتيب في مصدر بياناتنا. بنعرض نتايج ماتشاتهم في تاب «ماتشات» بس، ومش بنألف جدول مش حقيقي.';
    var after=host.nextElementSibling&&host.parentNode===host.parentNode?host:host;after.parentNode.insertBefore(n,after.nextSibling);
  }
  new MutationObserver(note).observe(document.documentElement,{childList:true,subtree:true});note();
})();
/* ux4: country flags next to country names and club names */
(function(){
  var EG='eg',MA='ma',AO='ao',TG='tg',UG='ug',DZ='dz';
  var M={};
  function add(c,l){l.split('|').forEach(function(n){M[n]=c;});}
  add(EG,'الأهلي|الزمالك|بيراميدز|سيراميكا كليوباترا|الاتحاد السكندري|المقاولون العرب|مودرن سبورت|المصري|سموحة|إنبي|زد|القناة|السكة الحديد|بترول أسيوط|أبو قير للأسمدة|غزل المحلة|الجونة|البنك الأهلي|بتروجيت|طلائع الجيش|وادي دجلة|مصر');
  add(EG,'Al Ahly FC|Zamalek SC|Pyramids FC|Cleopatra FC|Al-Ittihad Alexandria|Arab Contractors FC|Modern Sport FC|Al-Masry|Smouha|El-Sharkia Enppi FC|ZED FC|Canal SC|El Sekka Al Hadid SC|Asyut Petroleum|Abu Qir Fertilizers SC|Ghazl El Mahalla FC|El Gouna FC|National Bank of Egypt|Suez Petrojet FC|Tala\'ea El-Gaish|Wadi Degla|Egypt|EGY');
  add(MA,'الرجاء البيضاوي|المغرب|Raja Club Athletic|Morocco|MAR|حسنية أكادير|نهضة بركان|الجيش الملكي|اتحاد طنجة');
  add(EG,'بتروجت|كهرباء الإسماعيلية|اتحاد الشرطة|بور فؤاد|مصر للمقاصة');
  add(AO,'ويليتي|ريكرياتيفو دو ليبولو|ساو سلفادور|كابوسكوربو');
  add(AO,'بريميرو دي أغوستو|أنغولا|Primeiro de Agosto|Angola');
  add(TG,'أسكو دي كارا|توجو|ASKO Kara|Togo');
  add(UG,'كيتارا|أوغندا|Kitara FC|Uganda');
  add(DZ,'الجزائر|Algeria|ALG|شباب بلوزداد');
  var FIX={EGY:'مصر',MAR:'المغرب',ALG:'الجزائر'};
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SELECT:1,BUTTON:1,NOSCRIPT:1};
  function run(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
    while((n=w.nextNode())){var p=n.parentNode;if(!p||SKIP[p.tagName]||p.closest('button,select,.ahly-bnav,.ahly-ticker,[class*=ticker]'))continue;var t=n.nodeValue.trim();if(t&&M[t]&&!(p.previousSibling&&p.previousSibling.className==='ux4-flag')&&!p.querySelector('.ux4-flag'))list.push([n,t]);}
    list.forEach(function(x){var n=x[0],t=x[1];if(!n.parentNode||(n.previousSibling&&n.previousSibling.className==='ux4-flag'))return;
      var i=document.createElement('img');i.className='ux4-flag';i.alt='';i.src='/assets/flags/'+M[t]+'.png';i.loading='lazy';
      n.parentNode.insertBefore(i,n);if(FIX[t])n.nodeValue=n.nodeValue.replace(t,FIX[t]);});
  }
  var tm;function sched(){clearTimeout(tm);tm=setTimeout(run,120);}
  new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});sched();
})();

/* ux5: swap LTR score runs so the team on the right (home/Al Ahly side) keeps its goals next to it.
   direction:rtl cannot reorder a single number-dash-number text run, so swap the two numbers. */
(function(){
  var RE=/^\s*([0-9٠-٩]+)\s*-\s*([0-9٠-٩]+)\s*$/;
  function swapEl(el){
    var t=el.textContent||'';
    var orig=el.getAttribute('data-ux5orig');
    if(!orig){
      var m=t.match(RE); if(!m) return;
      el.setAttribute('data-ux5orig',t);
      el.textContent=m[2]+' - '+m[1];
    }else{
      var m=orig.match(RE); if(!m) return;
      var want=m[2]+' - '+m[1];
      if(t!==want) el.textContent=want;
    }
  }
  function run(){
    document.querySelectorAll('.ahly-md-score>b[dir="ltr"],.ahly-fchip em[dir="ltr"]').forEach(swapEl);
  }
  var tm;function sched(){clearTimeout(tm);tm=setTimeout(run,120);}
  new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});sched();
})();
/* ux6: every Al Ahly player name in a table/list/dialog opens that player's profile in the squad (players) tab */
(function(){
  var NAMES=["أشرف بن شرقي","طاهر محمد طاهر","حسين الشحات","أحمد سيد زيزو","عمر الساعي","محمد مجدي أفشة","أشرف داري","ياسر إبراهيم","محمد الشناوي","مصطفى شوبير","حمزة علاء","ياسين مرعي","أحمد عيد","هادي رياض","كريم الدبيس","يوسف بلعمري","توفيق محمد","عمرو الجزار","محمد هاني","إبراهيم الأسيوطي","أحمد رضا هاشم","أكرم توفيق","مروان عطية","علي محمود","إمام عاشور متولي عبد الغني","أحمد خالد","أحمد نبيل كوكا","سفيان بنجديدة","منصف بقرار","عمر معوض","أقطاي عبد الله","كريم فؤاد","رضا سليم","محمد رأفت","محمد عبد الله","محمود صلاح"];
  var EXTRA={'زيزو':'أحمد سيد زيزو','أفشة':'محمد مجدي أفشة','كوكا':'أحمد نبيل كوكا','بن شرقي':'أشرف بن شرقي','الشناوي':'محمد الشناوي','شوبير':'مصطفى شوبير','عاشور':'إمام عاشور متولي عبد الغني','إمام عاشور':'إمام عاشور متولي عبد الغني','داري':'أشرف داري','الدبيس':'كريم الدبيس','بلعمري':'يوسف بلعمري','الجزار':'عمرو الجزار','الأسيوطي':'إبراهيم الأسيوطي','بنجديدة':'سفيان بنجديدة','بن جديدة':'سفيان بنجديدة','بقرار':'منصف بقرار','الشحات':'حسين الشحات','معوض':'عمر معوض','مرعي':'ياسين مرعي','عطية':'مروان عطية','الساعي':'عمر الساعي','أحمد رضا':'أحمد رضا هاشم','كبكا':'أحمد خالد','كابكا':'أحمد خالد','طاهر محمد':'طاهر محمد طاهر'};
  function nz(s){return s.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ');}
  var A={},canon={};
  NAMES.forEach(function(n){A[nz(n)]=n;canon[nz(n)]=n;});
  Object.keys(EXTRA).forEach(function(k){A[nz(k)]=EXTRA[k];});
  var keys=Object.keys(A).sort(function(a,b){return b.length-a.length;});
  var AR='\\u0621-\\u064A';
  var RE=new RegExp('(^|[^'+AR+'])('+keys.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('|')+')(?![' +AR+'])','g');
  var EXCL='a,button,select,option,script,style,textarea,input,.ahly-ticker,.ahly-squad,.ahly-name-btn,.ahly-absname,.ux6-pl,.ab-panel,.ahly-dlg-top,.ahly-dlg-h,.ahly-item,.ahly-top,.ahly-sbar,[class*=ticker],.ahly-bnav,.r2-namerow';
  function ahlyOnly(el){
    var c=el.closest('.ahly-ev-col');
    if(c){var t=c.querySelector('.ahly-ev-team');if(t&&!/is-ahly/.test(t.className))return false;}
    var l=el.closest('.ahly-lineup');
    if(l){var lt=l.querySelector('.ahly-lineup-title');if(lt&&!/الاهلي|الأهلي|تشكيل/.test(lt.textContent))return false;}
    return true;
  }
  function mk(name,text){
    var s=document.createElement('span');s.className='ux6-pl';s.setAttribute('role','link');s.tabIndex=0;
    s.setAttribute('data-ux6',name);s.textContent=text;return s;
  }
  function run(){
    var root=document.body;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,list=[];
    while((n=w.nextNode())){
      var v=n.nodeValue; if(!v||v.length<3)continue;
      var p=n.parentElement; if(!p||p.closest(EXCL))continue;
      if(!ahlyOnly(p))continue;
      list.push(n);
    }
    list.forEach(function(n){
      var v=n.nodeValue,nv=nz(v),m,hits=[];
      RE.lastIndex=0;
      while((m=RE.exec(nv))){var st=m.index+m[1].length;hits.push([st,st+m[2].length,A[m[2]]]);}
      if(!hits.length)return;
      var p=n.parentElement;
      // whole element is just the name: tag the element itself (React-safe)
      if(hits.length===1&&!p.children.length&&nv.trim()===nz(v.slice(hits[0][0],hits[0][1]))&&p.textContent.trim().length===v.trim().length&&p.tagName!=='LI'){
        p.classList.add('ux6-pl');p.setAttribute('role','link');p.tabIndex=0;p.setAttribute('data-ux6',hits[0][2]);return;
      }
      var frag=document.createDocumentFragment(),pos=0;
      hits.forEach(function(h){
        if(h[0]>pos)frag.appendChild(document.createTextNode(v.slice(pos,h[0])));
        frag.appendChild(mk(h[2],v.slice(h[0],h[1])));pos=h[1];
      });
      if(pos<v.length)frag.appendChild(document.createTextNode(v.slice(pos)));
      n.parentNode.replaceChild(frag,n);
    });
  }
  function tabBtn(txt){return [].slice.call(document.querySelectorAll('.ahly-bnav-btn')).filter(function(b){return b.textContent.indexOf(txt)>-1;})[0];}
  function openProfile(name){
    var c=document.querySelector('.ahly-dlg-close');if(c)c.click();
    var tb=tabBtn('لاعيبة');if(tb)tb.click();
    var tries=0,target=nz(name);
    (function go(){
      var btns=[].slice.call(document.querySelectorAll('.ahly-player-open')).filter(function(b){return nz((b.getAttribute('aria-label')||'').replace('فتح كارت ',''))===target;});
      if(btns.length){
        setTimeout(function(){
          var card=btns[0].closest('.ahly-player');if(card&&card.scrollIntoView)card.scrollIntoView({block:'center'});
          btns[0].click();
        },60);return;
      }
      if(++tries<30)setTimeout(go,100);
    })();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('.ux6-pl');if(!t)return;
    e.preventDefault();e.stopPropagation();openProfile(t.getAttribute('data-ux6'));
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter')return;var t=e.target.closest&&e.target.closest('.ux6-pl');if(!t)return;
    e.preventDefault();openProfile(t.getAttribute('data-ux6'));
  },true);
  var tm;function sched(){clearTimeout(tm);tm=setTimeout(run,150);}
  new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});sched();
})();

/* ux7: fade the palette handle while scrolling so it never sits over content */
(function(){var t,f;function g(){return f||(f=document.querySelector('.ux3-fab'))}
addEventListener('scroll',function(){var b=g();if(!b)return;b.classList.add('ux7-hide');clearTimeout(t);t=setTimeout(function(){b.classList.remove('ux7-hide')},700)},{passive:true});
document.addEventListener('click',function(e){var b=g();if(!b)return;var p=document.querySelector('.ux3-pop');b.classList.toggle('ux7-open',!!(p&&!p.hidden))},true)})();
