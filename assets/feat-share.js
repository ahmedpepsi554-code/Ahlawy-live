/* Share cards: one-tap image for a match result or a player profile (canvas, Web Share API). */
(function(){
  var W=1080,H=1350,RED='#c8102e',DARK='#14070a',GOLD='#f5c542';
  var SITE=location.host;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function img(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}
  var botData=null;function getBot(){return botData?Promise.resolve(botData):fetch('/assets/bot-data.json').then(function(r){return r.json()}).then(function(j){botData=j;return j}).catch(function(){return {}})}
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  function fit(c,txt,font,max,size,min){size=size||60;while(size>(min||24)){c.font=font.replace('{s}',size);if(c.measureText(txt).width<=max)break;size-=2}c.font=font.replace('{s}',size);return size}
  function T(c,txt,x,y,font,color,max,align){c.fillStyle=color;c.textAlign=align||'center';c.direction='rtl';if(max)fit(c,txt,font,max,64);else c.font=font.replace('{s}',48);c.fillText(txt,x,y)}
  function base(c,crest){
    var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a0a10');g.addColorStop(.55,'#12060a');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,H);
    var r=c.createRadialGradient(W/2,260,20,W/2,260,700);r.addColorStop(0,'rgba(200,16,46,.55)');r.addColorStop(1,'rgba(200,16,46,0)');c.fillStyle=r;c.fillRect(0,0,W,H);
    c.strokeStyle=GOLD;c.lineWidth=6;rr(c,28,28,W-56,H-56,44);c.stroke();
    c.strokeStyle='rgba(245,197,66,.35)';c.lineWidth=2;rr(c,44,44,W-88,H-88,34);c.stroke();
    if(crest)c.drawImage(crest,W/2-70,70,140,140*crest.height/crest.width);
  }
  function footer(c){
    c.fillStyle='rgba(245,197,66,.9)';c.fillRect(W/2-60,H-150,120,4);
    T(c,'أخبار النادي الأهلي',W/2,H-95,'800 40px Cairo',GOLD);
    T(c,SITE,W/2,H-52,'600 28px Cairo','rgba(255,255,255,.65)');
  }
  function crestImg(){return img(document.querySelector('img[src*="crest-"]')?document.querySelector('img[src*="crest-"]').getAttribute('src'):'/assets/crest-By9WadNS.png')}
  function readMatch(a){
    var q=function(s){var e=a.querySelector(s);return e?e.textContent.trim():''};
    var vals=[].map.call(a.querySelectorAll('.ahly-mm-val'),function(e){return e.textContent.trim()});
    var t=a.querySelector('time'),dt=t?new Date(t.getAttribute('datetime')):null;
    var teams=a.querySelectorAll('.ahly-match-team'),bs=a.querySelectorAll('.ahly-match-score b');
    var stats=[].slice.call(a.querySelectorAll('.ahly-mstat')).slice(0,4).map(function(s){var v=s.querySelectorAll('.ahly-mstat-val');return{name:s.querySelector('.ahly-mstat-name').textContent.trim(),a:v[0].textContent.trim(),b:v[1].textContent.trim(),ahlyLeft:v[0].classList.contains('is-ahly'),pa:parseFloat((s.querySelector('.ahly-mstat-bar .is-ahly')||{style:{}}).style.width)||50}});
    var res=a.querySelector('.ahly-res-badge');
    return{comp:q('.ahly-match-comp'),date:dt?dt.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'}):vals[0],venue:vals[2]||'',
      home:teams[0]?teams[0].textContent.trim():'',away:teams[1]?teams[1].textContent.trim():'',hf:teams[0]&&teams[0].querySelector('img')?teams[0].querySelector('img').getAttribute('src'):null,af:teams[1]&&teams[1].querySelector('img')?teams[1].querySelector('img').getAttribute('src'):null,
      hs:bs[0]?bs[0].textContent:'',as:bs[1]?bs[1].textContent:'',res:res?res.textContent.trim():'',kind:res?(res.classList.contains('is-win')?'win':res.classList.contains('is-loss')?'loss':'draw'):'',stats:stats};
  }
  function drawMatch(m){
    return Promise.all([crestImg(),m.hf?img(m.hf):null,m.af?img(m.af):null,document.fonts.load('800 40px Cairo'),document.fonts.load('600 28px Cairo')]).then(function(r){
      var cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');base(c,r[0]);
      T(c,m.comp,W/2,300,'700 {s}px Cairo','rgba(255,255,255,.85)',W-140);
      T(c,m.date,W/2,352,'600 32px Cairo','rgba(255,255,255,.6)',W-140);
      var col=m.kind==='win'?'#22c55e':m.kind==='loss'?'#ef4444':'#facc15';
      // teams + flags
      var yF=470;[[r[1],W-190,m.home],[r[2],190,m.away]].forEach(function(t){
        if(t[0]){c.save();c.beginPath();c.arc(t[1],yF,62,0,7);c.clip();var s=Math.max(124/t[0].width,124/t[0].height);c.drawImage(t[0],t[1]-t[0].width*s/2,yF-t[0].height*s/2,t[0].width*s,t[0].height*s);c.restore();c.strokeStyle=GOLD;c.lineWidth=5;c.beginPath();c.arc(t[1],yF,62,0,7);c.stroke()}
        T(c,t[2],t[1],yF+62+70,'800 {s}px Cairo','#fff',250);});
      c.font='900 190px Cairo';c.direction='rtl';c.textAlign='center';c.fillStyle='#fff';c.shadowColor='rgba(200,16,46,.9)';c.shadowBlur=40;c.fillText(String(m.hs).replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632})+' - '+String(m.as).replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}),W/2,545);c.shadowBlur=0;
      // result pill
      if(m.res){c.fillStyle=col;rr(c,W/2-110,640,220,70,35);c.fill();T(c,m.res,W/2,691,'800 42px Cairo','#08130c')}
      // stats
      var y=800;m.stats.slice(0,3).forEach(function(s){
        var home=m.home.indexOf('الأهلي')>-1;T(c,s.name,W/2,y,'700 32px Cairo','rgba(255,255,255,.8)');
        var A=s.ahlyLeft?s.a:s.b,B=s.ahlyLeft?s.b:s.a;T(c,A,home?W-140:140,y+2,'800 38px Cairo',GOLD,null,home?'right':'left');T(c,B,home?140:W-140,y+2,'800 38px Cairo','#fff',null,home?'left':'right');
        var bx=140,bw=W-280,by=y+22;c.fillStyle='rgba(255,255,255,.14)';rr(c,bx,by,bw,16,8);c.fill();
        var f=Math.max(.05,Math.min(.95,s.pa/100));c.fillStyle=RED;rr(c,home?bx+bw*(1-f):bx,by,bw*f,16,8);c.fill();y+=120});
      if(m.venue)T(c,m.venue,W/2,H-190,'600 30px Cairo','rgba(255,255,255,.55)',W-160);
      footer(c);return cv});
  }
  function readPlayer(a){
    var q=function(s){var e=a.querySelector(s);return e?e.textContent.trim():''};
    var im=a.querySelector('.ahly-player-photo img');
    return{ar:q('.ahly-name-btn'),en:q('.ahly-player-en'),pos:q('.ahly-pos'),age:q('.ahly-age'),photo:im?im.getAttribute('src'):null,role:q('.ahly-player-role')};
  }
  function drawPlayer(p,bot){
    var st=(bot.stats||{})[p.en]||{},tot={apps:0,goals:0,assists:0},rt=[];
    Object.keys(st).forEach(function(k){tot.apps+=st[k].apps||0;tot.goals+=st[k].goals||0;tot.assists+=st[k].assists||0;if(st[k].rating)rt.push(st[k].rating)});
    var rating=rt.length?(rt.reduce(function(a,b){return a+b},0)/rt.length).toFixed(1):null;
    var n=function(x){return String(x)};
    return Promise.all([crestImg(),p.photo?img(p.photo):null,document.fonts.load('800 40px Cairo')]).then(function(r){
      var cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');base(c,r[0]);
      var px=190,py=250,pw=W-380,ph=560;
      c.save();rr(c,px,py,pw,ph,40);c.clip();
      if(r[1]){var s=Math.max(pw/r[1].width,ph/r[1].height);c.drawImage(r[1],px+(pw-r[1].width*s)/2,py+(ph-r[1].height*s)/6,r[1].width*s,r[1].height*s)}else{c.fillStyle='#2a0a10';c.fillRect(px,py,pw,ph);if(r[0]){var cs=Math.min(pw*.6/r[0].width,ph*.6/r[0].height);c.globalAlpha=.9;c.drawImage(r[0],px+(pw-r[0].width*cs)/2,py+(ph-r[0].height*cs)/2-30,r[0].width*cs,r[0].height*cs);c.globalAlpha=1}}
      var g=c.createLinearGradient(0,py+ph-220,0,py+ph);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.8)');c.fillStyle=g;c.fillRect(px,py+ph-220,pw,220);c.restore();
      c.strokeStyle=GOLD;c.lineWidth=6;rr(c,px,py,pw,ph,40);c.stroke();
      T(c,p.ar,W/2,py+ph+95,'900 {s}px Cairo','#fff',W-160);
      T(c,[p.en,p.pos].filter(Boolean).join(' · '),W/2,py+ph+148,'600 32px Cairo','rgba(255,255,255,.7)',W-160);
      var has=tot.apps>0;var cells=has?[['مباريات',tot.apps],['أهداف',tot.goals],['تمريرات حاسمة',tot.assists]]:[['السن',p.age.replace(/[^\d٠-٩]/g,'').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632})||'-'],['المركز',p.pos||'-']];if(has&&rating)cells.push(['التقييم',n(rating)]);
      var cw=(W-200)/cells.length;cells.forEach(function(x,i){var cx=W-100-cw*i-cw/2;c.fillStyle='rgba(255,255,255,.07)';rr(c,cx-cw/2+10,py+ph+185,cw-20,150,26);c.fill();
        T(c,typeof x[1]==='number'?n(x[1]):x[1],cx,py+ph+262,'900 64px Cairo',GOLD);T(c,x[0],cx,py+ph+312,'600 26px Cairo','rgba(255,255,255,.75)',cw-30)});
      footer(c);return cv});
  }
  var sheet=null,lastUrl=null;
  function close(){if(sheet){sheet.remove();sheet=null}if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null}}
  function open(cv,text,fname){
    cv.toBlob(function(blob){
      close();lastUrl=URL.createObjectURL(blob);
      sheet=el('div','fs-sheet');var box=el('div','fs-box');
      var im=el('img','fs-prev');im.src=lastUrl;im.alt='كارت المشاركة';box.appendChild(im);
      var row=el('div','fs-row');
      var file=new File([blob],fname,{type:'image/png'});var url=location.origin+'/';
      var canFile=navigator.canShare&&navigator.canShare({files:[file]});
      var b1=el('button','ahly-act fs-main',canFile?'شارك':(navigator.share?'شارك':'حمّل الصورة'));
      b1.onclick=function(){
        if(canFile)navigator.share({files:[file],text:text+'\n'+url}).catch(function(){});
        else if(navigator.share)navigator.share({text:text,url:url}).catch(function(){});
        else dl();
      };
      function dl(){var a=document.createElement('a');a.href=lastUrl;a.download=fname;document.body.appendChild(a);a.click();a.remove()}
      var wa=el('a','ahly-act fs-sec','واتساب');wa.href='https://wa.me/?text='+encodeURIComponent(text+'\n'+url);wa.target='_blank';wa.rel='noopener';
      var fb=el('a','ahly-act fs-sec','فيسبوك');fb.href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)+'&quote='+encodeURIComponent(text);fb.target='_blank';fb.rel='noopener';
      var sv=el('button','ahly-act fs-sec','حفظ الصورة');sv.onclick=dl;
      var cl=el('button','fs-x','×');cl.setAttribute('aria-label','إغلاق');cl.onclick=close;
      row.appendChild(b1);row.appendChild(wa);row.appendChild(fb);row.appendChild(sv);box.appendChild(row);
      box.appendChild(el('p','fs-note',canFile?'الصورة هتتبعت من تطبيق المشاركة اللي تختاره (واتساب، فيسبوك...).':'جهازك مش بيبعت صور مباشرة: احفظ الصورة وابعتها، أو ابعت الرابط بالنص.'));
      sheet.appendChild(cl);sheet.appendChild(box);sheet.onclick=function(e){if(e.target===sheet)close()};document.body.appendChild(sheet);
    },'image/png');
  }
  var SVG='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  function addBtns(){
    document.querySelectorAll('article.ahly-match:not([data-fs])').forEach(function(a){
      a.setAttribute('data-fs','1');var head=a.querySelector('.ahly-match-head');if(!head)return;
      var b=el('button','fs-ico');b.type='button';b.setAttribute('aria-label','مشاركة النتيجة كصورة');b.innerHTML=SVG+'<span>شارك</span>';
      b.onclick=function(e){e.stopPropagation();b.disabled=true;var m=readMatch(a);drawMatch(m).then(function(cv){open(cv,m.home+' '+m.hs+' - '+m.as+' '+m.away+' | '+m.comp,'ahly-match.png')}).catch(function(){}).then(function(){b.disabled=false})};
      head.appendChild(b);
    });
    document.querySelectorAll('article.ahly-player:not([data-fs])').forEach(function(a){
      a.setAttribute('data-fs','1');var meta=a.querySelector('.ahly-player-body');if(!meta)return;
      var b=el('button','fs-ico fs-pl');b.type='button';b.setAttribute('aria-label','مشاركة كارت اللاعب كصورة');b.innerHTML=SVG+'<span>شارك الكارت</span>';
      b.onclick=function(e){e.stopPropagation();b.disabled=true;var p=readPlayer(a);getBot().then(function(bot){return drawPlayer(p,bot)}).then(function(cv){open(cv,p.ar+' | الأهلي','ahly-player.png')}).catch(function(){}).then(function(){b.disabled=false})};
      meta.appendChild(b);
    });
  }
  var mo=new MutationObserver(function(){clearTimeout(mo.t);mo.t=setTimeout(addBtns,120)});
  function start(){mo.observe(document.body,{childList:true,subtree:true});addBtns();window.__ahlyShare={readMatch:readMatch,drawMatch:drawMatch,drawPlayer:drawPlayer}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
