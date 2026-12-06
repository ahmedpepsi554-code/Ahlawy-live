(function(){
  var D={'٠':0,'١':1,'٢':2,'٣':3,'٤':4,'٥':5,'٦':6,'٧':7,'٨':8,'٩':9};
  function num(s){s=String(s).replace(/[٠-٩]/g,function(d){return D[d]}).replace(/٫/g,'.').replace(/,/g,'');var m=s.match(/([\d.]+)\s*(K|M|k|m|مليون|ألف)?/);if(!m)return 0;var v=parseFloat(m[1])||0;if(m[2]){v*=(/^(k|K|ألف)$/.test(m[2]))?1e3:1e6}return v}
  function fmt(k,v){if(k==='mv'){return v>=1e6?(v/1e6).toFixed(1)+'M':Math.round(v/1e3)+'K'}if(k==='rt'||k==='pg')return (Math.round(v*10)/10).toString();return String(Math.round(v))}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function build(t){
    if(t.getAttribute('data-fc')===t.innerText.length+'')return;
    var old=t.parentNode.querySelector('.fc-wrap');if(old)old.remove();
    var names=[].map.call(t.querySelectorAll('thead th.ux6-pl'),function(h){return h.textContent.trim()});
    if(names.length<2)return;
    var rows={};[].forEach.call(t.querySelectorAll('tbody tr'),function(r){var th=r.querySelector('th');if(th)rows[th.textContent.trim()]=[r.children[0].textContent,r.children[2].textContent]});
    var apps=rows['مباريات']||['0','0'],g=rows['أهداف']||['0','0'],a=rows['تمريرات حاسمة']||['0','0'],rt=rows['متوسط التقييم']||['0','0'],mv=rows['القيمة السوقية']||['0','0'];
    var A=[0,1].map(function(i){var ap=num(apps[i]),gg=num(g[i]),aa=num(a[i]);return{ap:ap,g:gg,a:aa,pg:ap?(gg+aa)/ap:0,rt:num(rt[i]),mv:num(mv[i])}});
    var M=[['ap','مباريات'],['g','أهداف'],['a','تمريرات حاسمة'],['pg','مساهمات في الماتش'],['rt','التقييم'],['mv','القيمة السوقية']];
    var h='',s0=0,s1=0;
    var raw={ap:apps,g:g,a:a,rt:rt,mv:mv};
    M.forEach(function(m,i){var k=m[0],x=A[0][k],y=A[1][k],y0=14+i*64;
      var nx=k!=='pg'&&/^\s*[—-]\s*$/.test(raw[k][0]),ny=k!=='pg'&&/^\s*[—-]\s*$/.test(raw[k][1]);
      if(k==='pg'){nx=/^\s*[—-]\s*$/.test(apps[0]);ny=/^\s*[—-]\s*$/.test(apps[1])}
      var mx=Math.max(nx?0:x,ny?0:y,.0001),win=(nx||ny||x===y)?-1:x>y?0:1;
      if(win===0)s0++;if(win===1)s1++;
      h+='<text x="340" y="'+y0+'" text-anchor="end" class="fc-l">'+m[1]+'</text>';
      [[x,nx],[y,ny]].forEach(function(p,q){var wd=p[1]?0:Math.max(p[0]/mx*230,p[0]?4:0),yy=y0+6+q*20;
        h+='<rect x="40" y="'+yy+'" width="230" height="13" rx="6.5" class="fc-t"/>';
        if(wd)h+='<rect x="40" y="'+yy+'" width="'+wd+'" height="13" rx="6.5" fill="'+(q?'#e0a800':'#d41a2e')+'" opacity="'+(win===q||win===-1?1:.55)+'"/>';
        h+='<text x="278" y="'+(yy+11)+'" class="fc-v'+(win===q?' fc-w':'')+'">'+(p[1]?'—':(k==='mv'&&raw[k][q]&&!/^[\u2014-]$/.test(raw[k][q].trim())?esc(raw[k][q].trim()):(window.AhlyFmt?window.AhlyFmt.ar(fmt(k,p[0])):fmt(k,p[0]))))+'</text>'});
    });
    var d=document.createElement('div');d.className='fc-wrap';
    d.innerHTML='<div class="fc-h">مقارنة بالأرقام</div><div class="fc-leg"><span><i style="background:#d41a2e"></i>'+esc(names[0])+'</span><span><i style="background:#e0a800"></i>'+esc(names[1])+'</span></div><svg viewBox="0 0 340 '+(M.length*64+4)+'" role="img" aria-label="مقارنة بين '+esc(names[0])+' و'+esc(names[1])+'">'+h+'</svg><div class="fc-sum">'+(s0===s1?'تعادل في المقارنة':esc(s0>s1?names[0]:names[1])+' أفضل في '+(window.AhlyFmt?window.AhlyFmt.ar(Math.max(s0,s1)):Math.max(s0,s1))+' من '+(window.AhlyFmt?window.AhlyFmt.ar(s0+s1):(s0+s1))+' مقاييس متاحة')+'</div><div class="fc-n">الأرقام من بيانات الموسم الحالي، و«—» يعني مفيش بيانات. المساهمات = أهداف + تمريرات حاسمة ÷ المباريات.</div>';
    t.parentNode.insertBefore(d,t.nextSibling);t.setAttribute('data-fc',t.innerText.length+'');
  }
  function scan(){[].forEach.call(document.querySelectorAll('table.ahly-cmp2'),build)}
  new MutationObserver(function(){clearTimeout(scan.t);scan.t=setTimeout(scan,80)}).observe(document.documentElement,{childList:true,subtree:true});
})();
