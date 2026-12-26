'use strict';
/* start apki: jeden render, gdy wszystkie pliki są już wczytane */
/* numer wersji na dole Ustawień: czytany z sw.js (jedno miejsce do podbijania) */
(()=>{ let ver='';
  const paint=()=>{ const el=document.getElementById('ver'); if(el) el.textContent=ver?'Wersja '+ver:''; };
  on('render:settings',()=>{ view.insertAdjacentHTML('beforeend','<p class="muted center" id="ver"></p>'); paint(); });
  fetch('sw.js',{cache:'no-cache'}).then(r=>r.text()).then(t=>{ const m=/bergdeutsch-v(\d+)/.exec(t); if(m){ ver='v'+m[1]; paint(); } }).catch(()=>{});
})();
CHMURA.start();
on('render:settings',groupSettings);
route();
pasekPamieci();
remindTick();
