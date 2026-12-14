/* NOTED para Android · puente entre la página y el teléfono (se inyecta al abrir la app) */
(function(){
  var A=window.NotedAndroid; if(!A)return;
  window.NOTED_ANDROID=true;
  document.documentElement.setAttribute('data-android','1');

  /* sin service worker: la app ya viaja completa dentro del archivo */
  try{delete Navigator.prototype.serviceWorker}catch(e){}
  try{if('serviceWorker' in navigator)Object.defineProperty(navigator,'serviceWorker',{value:undefined,configurable:true})}catch(e){}

  function toB64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var s=String(r.result);ok(s.slice(s.indexOf(',')+1))};r.onerror=no;r.readAsDataURL(blob)})}
  function blobOfUrl(u){return fetch(u).then(function(r){return r.blob()})}

  /* descargas (<a download>) → Descargas/NOTED del teléfono */
  function saveAnchor(a){
    var href=a.href||'',name=a.getAttribute('download')||'NOTED';
    if(!/^(blob|data):/.test(href))return false;
    blobOfUrl(href).then(function(b){return toB64(b).then(function(s){A.saveFile(s,name,b.type||'application/octet-stream')})}).catch(function(){});
    return true;
  }
  var click0=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){if(this.hasAttribute('download')&&saveAnchor(this))return;return click0.call(this)};
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[download]');if(a&&saveAnchor(a)){e.preventDefault()}},true);

  /* compartir con las apps del teléfono */
  navigator.canShare=function(d){return !!d};
  navigator.share=function(d){
    d=d||{};
    var f=d.files&&d.files[0];
    if(f)return toB64(f).then(function(s){A.shareFile(s,f.name||'NOTED',f.type||'application/octet-stream',d.title||'')});
    var t=[d.text,d.url].filter(Boolean).join('\n');
    A.shareText(t||d.title||'',d.title||'');
    return Promise.resolve();
  };

  /* copiar texto */
  try{
    if(!navigator.clipboard)Object.defineProperty(navigator,'clipboard',{value:{},configurable:true});
    navigator.clipboard.writeText=function(t){A.copyText(String(t));return Promise.resolve()};
  }catch(e){}

  /* botón «atrás» del teléfono: cierra lo que esté abierto; si no hay nada, vuelve al inicio; en el inicio, sale */
  function sig(){
    var q=function(s){var n=document.querySelector(s);return n?n.innerHTML.length:0};
    return [document.body.children.length,q('#modalRoot'),q('#settingsRoot'),q('#mobileMoreRoot'),document.querySelectorAll('[class~="open"],.is-open,[aria-expanded="true"]').length,location.hash].join('|');
  }
  function activeView(){var v=[].filter.call(document.querySelectorAll('.view[id^="view-"]'),function(e){return !e.classList.contains('hidden')})[0];return v?v.id:''}
  window.__notedBack=function(){
    var before=sig();
    var ae=document.activeElement;
    if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))ae.blur();
    var ev=new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true,cancelable:true});
    document.dispatchEvent(ev);
    setTimeout(function(){
      if(sig()!==before)return;
      var v=activeView();
      if(v&&v!=='view-home'){
        var b=document.querySelector('#mobileNav [data-view="home"],nav [data-view="home"],header .brand-button');
        if(b){b.click();return}
      }
      A.exitApp();
    },180);
    return 'ok';
  };

  /* barras del teléfono del mismo color que la app */
  function rgb(el){var c=getComputedStyle(el).backgroundColor;var m=c&&c.match(/\d+(\.\d+)?/g);if(!m)return null;if(m.length>3&&+m[3]===0)return null;return m}
  var last='';
  function bars(){try{var m=rgb(document.body)||rgb(document.documentElement);if(!m)return;var k=m.slice(0,3).join(',');if(k===last)return;last=k;A.setBars(+m[0],+m[1],+m[2])}catch(e){}}
  var bt=0;function later(){if(bt)return;bt=setTimeout(function(){bt=0;bars()},250)}
  document.addEventListener('DOMContentLoaded',function(){
    bars();
    var mo=new MutationObserver(later);
    mo.observe(document.documentElement,{attributes:true});
    mo.observe(document.body,{attributes:true});
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',later);
  });

  /* aviso de versión nueva de la app (se fija en GitHub como mucho cada 6 horas) */
  function newer(a,b){a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(var i=0;i<Math.max(a.length,b.length);i++){var x=a[i]||0,y=b[i]||0;if(x!==y)return x>y}return false}
  function offer(tag,url){
    if(document.getElementById('apkUpd'))return;
    var d=document.createElement('div');d.id='apkUpd';
    d.setAttribute('role','status');
    d.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:16px;background:#17171b;color:#fff;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.35)';
    d.innerHTML='<span style="flex:1">Hay una versión nueva de NOTED ('+tag+')</span><button type="button" data-go style="border:0;border-radius:999px;padding:9px 14px;background:#fff;color:#111;font:700 13px system-ui,sans-serif">Descargar</button><button type="button" data-x aria-label="Después" style="border:0;background:none;color:#fff;opacity:.7;font:700 18px system-ui;padding:4px 6px">×</button>';
    d.querySelector('[data-go]').onclick=function(){A.openUrl(url);d.remove()};
    d.querySelector('[data-x]').onclick=function(){try{localStorage.setItem('noted_apk_skip',tag)}catch(e){}d.remove()};
    document.body.appendChild(d);
  }
  function check(){
    try{var t=+localStorage.getItem('noted_apk_chk')||0;if(Date.now()-t<6*3600e3)return;localStorage.setItem('noted_apk_chk',String(Date.now()))}catch(e){}
    fetch('https://api.github.com/repos/DaniplCR/Noted/releases?per_page=10',{cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).then(function(list){
      var mine=A.version();var best=null;
      (list||[]).forEach(function(r){var m=/^android-(\d+(?:\.\d+)*)$/.exec(r.tag_name||'');if(!m||r.draft||r.prerelease)return;if(!best||newer(m[1],best.v))best={v:m[1],r:r}});
      if(!best||!newer(best.v,mine))return;
      try{if(localStorage.getItem('noted_apk_skip')===best.v)return}catch(e){}
      var asset=(best.r.assets||[]).filter(function(a){return /\.apk$/i.test(a.name)})[0];
      offer(best.v,asset?asset.browser_download_url:best.r.html_url);
    }).catch(function(){});
  }
  window.addEventListener('load',function(){setTimeout(check,4000)});
})();
