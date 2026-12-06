/* Ahly video entry: plays a short intro once per session, then fades into the site. Falls back to the site on any failure. */
(function(){
var root=document.documentElement;
function done(){root.classList.remove('portal-on')}
try{
if(!root.classList.contains('portal-on'))return;
var ov=document.createElement('div');ov.className='ahly-portal';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','مقدمة الأهلي');
var v=document.createElement('video');
v.muted=true;v.defaultMuted=true;v.autoplay=true;v.loop=false;v.playsInline=true;v.controls=false;
v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('disablepictureinpicture','');v.setAttribute('disableremoteplayback','');
v.preload='auto';v.poster='/assets/portal-poster.jpg';v.setAttribute('aria-hidden','true');
var skip=document.createElement('button');skip.type='button';skip.className='ahly-portal-skip';skip.textContent='تخطي';skip.setAttribute('aria-label','تخطي المقدمة');
var snd=document.createElement('button');snd.type='button';snd.className='ahly-portal-snd';snd.setAttribute('aria-label','تشغيل الصوت');
snd.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="off" d="m16 9 5 6M21 9l-5 6"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
ov.appendChild(v);ov.appendChild(skip);ov.appendChild(snd);
var ended=false,started=false,tmo=[];
function finish(fast){
  if(ended)return;ended=true;tmo.forEach(clearTimeout);
  ov.classList.add('out');
  setTimeout(function(){try{v.pause();v.removeAttribute('src');v.load()}catch(e){}if(ov.parentNode)ov.parentNode.removeChild(ov)},fast?60:800);
  done();
}
skip.addEventListener('click',function(){finish(false)});
snd.addEventListener('click',function(){v.muted=!v.muted;snd.classList.toggle('is-on',!v.muted);snd.setAttribute('aria-label',v.muted?'تشغيل الصوت':'كتم الصوت');if(!v.muted&&v.paused)v.play().catch(function(){})});
v.addEventListener('playing',function(){started=true});
v.addEventListener('ended',function(){finish(false)});
v.addEventListener('error',function(){finish(true)});
v.addEventListener('timeupdate',function(){if(v.duration&&v.currentTime>=v.duration-.6)finish(false)});
document.body.appendChild(ov);
v.src='/assets/portal-intro.mp4?v=chant2';
var p=v.play();if(p&&p.catch)p.catch(function(){finish(true)});
/* slow network or stuck: do not keep the visitor waiting */
tmo.push(setTimeout(function(){if(!started)finish(false)},5000));
tmo.push(setTimeout(function(){finish(false)},13000));
}catch(e){done()}
})();
