/* Fan predictions leaderboard: nickname only, no accounts. Hooks into the local "توقّع الماتش الجاي" card. */
(function(){
  var LSK='ahly-fan', SYNC='ahly-fan-sync', PRK='ahly-pred.v1';
  var AR='٠١٢٣٤٥٦٧٨٩';function n(x){return String(x).replace(/\d/g,function(d){return AR[d]})}
  function ls(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}}
  function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function api(path,opt){return fetch('/api/predict'+path,opt).then(function(r){return r.json().catch(function(){return{}}).then(function(j){j._s=r.status;return j})})}
  function post(path,o){return api(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)})}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  var box=null,state={board:null,matches:null,msg:'',busy:false,open:false};
  function fan(){return ls(LSK,null)}
  function syncPicks(){
    var f=fan();if(!f||!state.matches)return Promise.resolve();
    var pr=ls(PRK,{}),done=ls(SYNC,{}),jobs=[];
    Object.keys(pr).forEach(function(k){
      var p=pr[k],t=Date.parse(k);
      var m=state.matches.filter(function(x){return String(x.id)===String(p.sid)})[0]||state.matches.filter(function(x){return Math.abs(x.start*1e3-t)<12*36e5})[0];
      if(!m||m.locked)return;
      var sig=p.h+'-'+p.a;if(done[m.id]===sig)return;
      jobs.push(post('/pick',{nick:f.nick,token:f.token,mid:m.id,h:p.h,a:p.a}).then(function(j){if(j.ok){done[m.id]=sig;sv(SYNC,done)}else if(j._s===401){state.msg='الاسم ده مش مربوط بالجهاز ده. اختار اسم جديد.';localStorage.removeItem(LSK)}}));
    });
    return Promise.all(jobs);
  }
  function load(){
    return Promise.all([api('/matches'),api('/board')]).then(function(r){state.matches=r[0].matches||[];state.board=r[1];return syncPicks()}).then(function(){return api('/board?x='+Date.now())}).then(function(j){if(j&&j.rows)state.board=j}).then(render).catch(function(){state.msg='مش قادر أوصل للوحة دلوقتي.';render()});
  }
  function join(nick){
    state.busy=true;state.msg='ثانية...';render();
    post('/join',{nick:nick}).then(function(j){
      state.busy=false;
      if(j.ok){sv(LSK,{nick:j.nick,token:j.token});state.msg='';load()}
      else{state.msg=j._s===409?'الاسم ده واخده حد. جرب اسم تاني.':j._s===400?'الاسم لازم يكون من ٢ لـ ١٦ حرف (عربي أو إنجليزي أو أرقام)، من غير روابط أو ألفاظ.':j._s===429?'محاولات كتير، جرب بعد شوية.':'حصلت مشكلة، جرب تاني.';render()}
    });
  }
  function render(){
    if(!box)return;box.textContent='';
    var head=el('div','ahly-hcard-head');head.appendChild(el('span','ahly-hcard-label','لوحة صدارة الجمهور'));
    var f=fan();var tag=el('span','r2-tag',f?f.nick:'بالاسم المستعار');head.appendChild(tag);box.appendChild(head);
    if(!f){
      box.appendChild(el('p','fp-p','ادخل بأي اسم مستعار (من غير حساب ولا إيميل) وتوقعاتك اللي بتحفظها فوق هتتحسب وتظهر في الترتيب. النقاط: نتيجة بالظبط ٥، الفايز أو التعادل صح ٢.'));
      var row=el('div','fp-row'),inp=el('input','fp-in');inp.maxLength=16;inp.placeholder='اسمك المستعار';inp.setAttribute('aria-label','الاسم المستعار');inp.autocomplete='off';
      var b=el('button','ahly-act fp-go','ادخل اللوحة');b.disabled=state.busy;
      b.onclick=function(){join(inp.value)};inp.onkeydown=function(e){if(e.key==='Enter')join(inp.value)};
      row.appendChild(inp);row.appendChild(b);box.appendChild(row);
    }else{
      var mine=(state.board&&state.board.rows||[]).filter(function(r){return r.nick===f.nick})[0];
      var pr=ls(PRK,{}),cnt=Object.keys(pr).length;
      var m=state.matches&&state.matches[0];
      box.appendChild(el('p','fp-p',mine?('نقاطك ('+n(mine.pts)+') من '+n(mine.settled)+' ماتش اتحسب، و'+n(mine.picks)+' توقع مسجّل.'):(cnt?'توقعك اتسجل، هتظهر في الترتيب أول ما تتحسب أول نتيجة.':'احفظ توقعك للماتش الجاي فوق وهيتسجل هنا لوحده.')));
    }
    var rows=state.board&&state.board.rows||[];
    if(rows.length){
      var ol=el('ol','fp-list');
      rows.slice(0,state.open?30:5).forEach(function(r,i){
        var li=el('li',f&&r.nick===f.nick?'me':'');
        li.appendChild(el('span','fp-rk',n(i+1)));li.appendChild(el('span','fp-nm',r.nick));
        li.appendChild(el('span','fp-ex',r.exact?('بالظبط '+n(r.exact)):''));li.appendChild(el('b','fp-pt',n(r.pts)));ol.appendChild(li);
      });
      box.appendChild(ol);
      if(rows.length>5){var t=el('button','fp-more',state.open?'أقل':'كل الترتيب');t.onclick=function(){state.open=!state.open;render()};box.appendChild(t)}
    }else box.appendChild(el('p','fp-p fp-dim','لسه محدش في الترتيب. كن أول واحد.'));
    if(state.msg)box.appendChild(el('p','fp-msg',state.msg));
    box.appendChild(el('p','ahly-fineprint','بنحفظ: اسمك المستعار، توقعاتك، ومفتاح سري للجهاز (متخزن مشفّر) عشان محدش ينتحل اسمك. وبنحتفظ ببصمة مشفّرة من الـ IP يومين بس لمنع التكرار. مفيش إيميل ولا رقم ولا مكان. الاسم بيظهر للكل. لو عايز اسمك يتشال كلمنا.'));
  }
  function mount(){
    var card=null;document.querySelectorAll('.r2-card').forEach(function(c){if(c.textContent.indexOf('توقّع الماتش الجاي')>-1)card=c});
    if(!card){return}
    if(box&&box.isConnected&&box.previousElementSibling===card)return;
    if(!box){box=el('div','ahly-hcard r2-card fp-box')}
    card.after(box);render();if(!state.matches)load()
  }
  var mo=new MutationObserver(function(){clearTimeout(mo.t);mo.t=setTimeout(mount,150)});
  function start(){mo.observe(document.body,{childList:true,subtree:true});mount();
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.r2-card .ahly-act');if(b&&/احفظ|محفوظ/.test(b.textContent)&&fan())setTimeout(function(){syncPicks().then(function(){return api('/board?x='+Date.now())}).then(function(j){state.board=j;render()})},500)});
    setInterval(function(){if(box&&box.isConnected&&!document.hidden)api('/board').then(function(j){if(j&&j.rows){state.board=j;render()}})},60000)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
