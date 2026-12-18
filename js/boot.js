'use strict';
/* start apki: jeden render, gdy wszystkie pliki są już wczytane */
route();
remindTick();
/* numer wersji w nagłówku: czytany z sw.js (jedno miejsce do podbijania) */
(()=>{ const top=document.getElementById('top'); if(!top) return;
  const el=document.createElement('span'); el.id='ver'; el.setAttribute('aria-hidden','true'); top.append(el);
  fetch('sw.js',{cache:'no-cache'}).then(r=>r.text()).then(t=>{ const m=/bergdeutsch-v(\d+)/.exec(t); if(m) el.textContent='v'+m[1]; }).catch(()=>{}); })();
