/* Glide SMM — QR share component; qrcode.min.js is MIT licensed */
(function(){
 'use strict';
 var filename=location.pathname.split('/').pop()||'';
 var isCase=/^case-[^/]+\.html$/i.test(filename);
 var isBlog=/^blog-[^/]+\.html$/i.test(filename);
 if(!isCase&&!isBlog)return;
 var anchor=isCase?document.querySelector('.case-hero-inner .case-tag'):
           document.querySelector('.article-hero .container .breadcrumb, .hero .hero-inner .breadcrumb');
 if(!anchor)return;
 var titleEl=isCase?document.querySelector('.case-hero h1'):document.querySelector('.article-hero h1, .hero h1');
 var title=titleEl?titleEl.textContent.replace(/\s+/g,' ').trim():document.title;
 var canonical=document.querySelector('link[rel="canonical"]');
 var url=new URL(canonical?canonical.href:location.href,location.href);
 url.hash='';url.search='';
 url.searchParams.set('utm_source','glidesmm');
 url.searchParams.set('utm_medium','share');
 url.searchParams.set('utm_campaign',filename.replace(/\.html$/i,'').replace(/-/g,'_'));
 var shareUrl=url.href;
 var heading=isCase?'Поділитися кейсом':'Поділитися статтею';
 var noun=isCase?'кейс':'статтю';
 var icoShare='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.1M8.7 13.3l6.6 4.1"/></svg>';
 var icoCopy='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
 var icoSend='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></svg>';
 var icoClose='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
 var trigger=document.createElement('button');
 trigger.type='button';trigger.className='gl-share-trigger';
 trigger.setAttribute('aria-haspopup','dialog');
 trigger.setAttribute('aria-label',heading);trigger.title=heading;
 trigger.innerHTML=icoShare;anchor.classList.add('gl-share-anchor');
 anchor.appendChild(trigger);
 var overlay=document.createElement('div');
 overlay.className='gl-share-layer';overlay.id='glShareLayer';
 overlay.setAttribute('aria-hidden','true');
 overlay.innerHTML='<div class="gl-share-panel" role="dialog" aria-modal="true" aria-labelledby="glShareTitle">'+
 '<button class="gl-share-close" type="button" aria-label="Закрити">'+icoClose+'</button>'+
 '<h2 id="glShareTitle">'+heading+'</h2>'+
 '<div class="gl-share-qr-shell"><div class="gl-share-qr-bg"><div class="gl-share-qr"></div></div></div>'+
 '<p class="gl-share-tip">Відскануйте QR-код, щоб відкрити '+noun+'</p>'+
 '<div class="gl-share-actions">'+
 '<button class="gl-share-action gl-share-copy" type="button">'+icoCopy+'<span>Копіювати посилання</span></button>'+
 '<button class="gl-share-action gl-share-send" type="button">'+icoSend+'<span>Надіслати</span></button>'+
 '</div><p class="gl-share-feedback" role="status" aria-live="polite"></p></div>';
 document.body.appendChild(overlay);
 var closeBtn=overlay.querySelector('.gl-share-close'),
     copyBtn=overlay.querySelector('.gl-share-copy'),
     sendBtn=overlay.querySelector('.gl-share-send'),
     feedback=overlay.querySelector('.gl-share-feedback');
 var previousFocus,oldOverflow='',hasQR=false;
 function renderQR(){
  if(hasQR)return;
  if(typeof window.QRCode==='undefined'){feedback.textContent='Не вдалося завантажити QR-код';return;}
  try{
   new window.QRCode(overlay.querySelector('.gl-share-qr'),{
    text:shareUrl,width:224,height:224,colorDark:'#21151b',
    colorLight:'#ffffff',correctLevel:window.QRCode.CorrectLevel.M
   });
   hasQR=true;
  }catch(e){feedback.textContent='Не вдалося створити QR-код';}
 }
 function open(){
  previousFocus=document.activeElement;oldOverflow=document.body.style.overflow;
  overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';feedback.textContent='';
  renderQR();closeBtn.focus();
 }
 function close(){
  overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');
  document.body.style.overflow=oldOverflow;
  if(previousFocus&&previousFocus.focus)previousFocus.focus();
 }
 function fallbackCopy(value){
  var t=document.createElement('textarea');t.value=value;
  t.style.position='fixed';t.style.left='-9999px';document.body.appendChild(t);t.focus();t.select();
  var success=false;try{success=document.execCommand('copy');}catch(e){}
  t.remove();return success;
 }
 async function copy(){
  var ok=false;
  try{
   if(navigator.clipboard&&window.isSecureContext){
    await navigator.clipboard.writeText(shareUrl);ok=true;
   }else ok=fallbackCopy(shareUrl);
  }catch(e){ok=fallbackCopy(shareUrl);}
  feedback.textContent=ok?'Посилання скопійовано':'Не вдалося скопіювати посилання';
  copyBtn.focus();
 }
 async function send(){
  if(navigator.share){
   try{await navigator.share({title:title,url:shareUrl});return;}
   catch(e){if(e&&e.name==='AbortError')return;}
  }
  window.location.href='mailto:?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(shareUrl);
 }
 trigger.addEventListener('click',open);
 closeBtn.addEventListener('click',close);
 copyBtn.addEventListener('click',copy);
 sendBtn.addEventListener('click',send);
 overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
 document.addEventListener('keydown',function(e){
  if(!overlay.classList.contains('open'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
  if(e.key==='Tab'){
   var order=[closeBtn,copyBtn,sendBtn],current=order.indexOf(document.activeElement);
   if(e.shiftKey&&current<=0){e.preventDefault();sendBtn.focus();}
   else if(!e.shiftKey&&current===2){e.preventDefault();closeBtn.focus();}
  }
 },true);
})();
