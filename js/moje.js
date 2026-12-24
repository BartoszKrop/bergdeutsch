'use strict';
/* @@MOJE: listy słówek: porcje po 60 („Pokaż więcej”), edycja w miejscu (formularz z js/dodaj.js @@EDYCJA) i zaznaczanie wielu własnych słówek naraz. */
const LISTA_ILE=60;
/* pokazuje n pozycji, resztę po dotknięciu; wiersz(x) → html */
function wPorcjach(ul,l,wiersz,pusto='',n=LISTA_ILE){
  ul.innerHTML=l.slice(0,n).map(wiersz).join('')||pusto; ul.nextElementSibling?.classList.contains('wiecej')&&ul.nextElementSibling.remove();
  if(l.length>n){ ul.insertAdjacentHTML('afterend',`<button class="btn wide wiecej">Pokaż więcej (${l.length-n})</button>`); ul.nextElementSibling.onclick=()=>wPorcjach(ul,l,wiersz,pusto,n+LISTA_ILE); }
}
const listaSlowek=(ul,ws,pusto)=>wPorcjach(ul,ws,wordRow,`<li>${pusto}</li>`);
(()=>{
  /* „edytuj” na dowolnej liście: wiersz zamienia się w formularz, po zapisie wraca */
  document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-edit]'); if(!b) return; const w=S.custom.find(w=>w.id===b.dataset.edit), li=b.closest('li'); if(!w||!li) return;
    $$('li.edyt').forEach(wroc); li._id=w.id; li.classList.add('edyt'); li.innerHTML=EDYCJA.html(w); const f=$('form',li); f.pl.focus();
    f.onsubmit=x=>{ x.preventDefault(); li._id=EDYCJA.zapisz(f)?.id; wroc(li); window.syncPush&&syncPush(); }; $('[data-anuluj]',f).onclick=()=>wroc(li);
    /* znaczenia do wyboru, gdy słownik dopiero się wczytuje */
    if(!PACZKA.gotowa) PACZKA_GOTOWA().then(ok=>{ if(!ok||!f.isConnected||$('.znacz',f)) return; const t=document.createElement('div'); t.innerHTML=EDYCJA.html(w); const z=$('.znacz',t); if(z) f.pl.after(z); }); });
  function wroc(li){ const w=S.custom.find(w=>w.id===li._id); if(!w) return li.remove(); li.outerHTML=wordRow(w); }
})();
/* tryb „Zaznacz”: całe wiersze są polami wyboru, na dole pasek z folderem i usuwaniem */
function zaznaczanie(ws){
  const ul=$('#talia'), wyb=new Set(); let bar=null; const y=()=>{ const t=scrollY; route(); scrollTo(0,t); };
  const wiersz=w=>`<li><label class="zw"><input type="checkbox" data-z="${esc(w.id)}" ${wyb.has(w)?'checked':''}><span><b class="${gender(w.de)}" lang="de">${esc(w.de||'(uzupełnij)')}</b><br>${esc(w.pl||'(brak tłumaczenia)')}</span></label></li>`;
  const pasek=()=>{ const n=wyb.size; $('#zile').textContent=n?'Zaznaczone: '+n:'Dotknij słówek'; $('#zusun').disabled=$('#zfold').disabled=!n; $('#zwsz').textContent=n===wlasne.length?'Odznacz':'Wszystkie'; };
  const wlasne=ws.filter(w=>w.deck==='my');
  const start=()=>{
    $('#zazn').hidden=true; wPorcjach(ul,wlasne,wiersz);
    view.insertAdjacentHTML('beforeend',`<div id="zbar" role="toolbar" aria-label="Zaznaczone słówka"><span id="zile" role="status"></span><button class="mini" id="zwsz">Wszystkie</button><select id="zfold" aria-label="Przenieś do folderu"><option value="-" selected>Do folderu…</option>${S.folders.map(f=>`<option value="${f.id}">${esc(f.n)}</option>`).join('')}<option value="">bez folderu</option><option value="+">+ nowy folder</option></select><button class="mini" id="zusun">Usuń</button><button class="mini" id="zkon">Gotowe</button></div>`);
    pasek(); $('#zkon').onclick=y;
    ul.onchange=e=>{ const w=wlasne.find(w=>w.id===e.target.dataset.z); if(!w) return; e.target.checked?wyb.add(w):wyb.delete(w); pasek(); };
    $('#zwsz').onclick=()=>{ const wsz=wyb.size===wlasne.length; wyb.clear(); if(!wsz) wlasne.forEach(w=>wyb.add(w)); $$('[data-z]',ul).forEach(c=>c.checked=!wsz); pasek(); };
    $('#zusun').onclick=()=>{ usunSlowka([...wyb],y); window.syncPush&&syncPush(); };
    const przenies=id=>{ const byly=[...wyb].map(w=>[w,w.f]); byly.forEach(([w])=>{ if(id) w.f=id; else delete w.f; }); save(); y(); window.syncPush&&syncPush();
      snack(`${id?'W folderze '+folderName(id):'Bez folderu'}: ${byly.length}`,'Cofnij',()=>{ byly.forEach(([w,f])=>{ if(f) w.f=f; else delete w.f; }); save(); y(); }); };
    $('#zfold').onchange=e=>{ const v=e.target.value; if(v==='-') return; if(v==='+'){ e.target.value='-'; nowyFolder($('#zazn'),przenies); $('.nowyf')?.scrollIntoView({block:'center'}); } else przenies(v); };
  };
  $('#zazn').onclick=start;
}
