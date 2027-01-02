'use strict';
/* @@SKRZYNKA: słowa z innych apek (R2). iPhone: Skrót wysyła słowo zapytaniem POST do bergdeutsch_skrzynka_dodaj (docs/supabase-v2.sql), bez otwierania strony,
   bo strona otwarta przez Skrót trafia do Safari z osobną pamięcią. Klucz skrzynki umie tylko dopisać słowo do tego profilu; zostaje na urządzeniu, w bazie jest jego skrót.
   S.skrot = profil ma klucz, więc każde jego urządzenie pyta o nowe słowa przy synchronizacji. Android: share_target z manifestu otwiera apkę z ?text=… */
(()=>{
const KL='bergdeutsch.skrzynka.'+(ME?.id||''), D=window.DODAJ, CO=3e4;
const klucz=()=>{ try{ return localStorage.getItem(KL)||''; }catch(e){ return ''; } };
const NIEMA='Ta funkcja jeszcze nie działa: czeka na wdrożenie w bazie. Sprawdź za jakiś czas.';
const gotowe=()=>!!CHMURA.kod&&!!ME&&!ME.lokalny;

/* ---------- odbiór ---------- */
let trwa=false, ost=0;
/* pewne trafienie ze słownika wchodzi od razu; resztę sprawdzi kolejka na ekranie Dodaj (n:1), więc żadne słowo nie ginie. Zwraca, czy słówko jest gotowe */
async function wstaw(t){
  const jest=S.custom.find(w=>low(w.de)===low(t)); if(jest?.pl) return true;
  const l=await szukajP(t), x=l[0];
  if(x?.pewne&&x.pl){ D.dodajWynik(x,{wpisane:t,alts:l.slice(1).filter(y=>y.pewne)}); return true; }
  D.naPotem(t,''); return false;
}
async function odbierz(){
  if(trwa||!gotowe()||!S.skrot||Date.now()-ost<CO) return; trwa=true; ost=Date.now();
  try{
    const l=(await CHMURA.slownik('skrzynka_pobierz',{profil:ME.id})||[]).filter(x=>x&&typeof x.tekst==='string'&&x.tekst.trim()); if(!l.length) return;
    await PACZKA_PELNA().catch(()=>{});
    let braki=0; for(const x of l) if(!await wstaw(x.tekst.trim().slice(0,120))) braki++;
    save(); if(!storageOk) return; /* niezapisane zostają w skrzynce */
    await CHMURA.slownik('skrzynka_odebrane',{profil:ME.id,ids:l.map(x=>x.id)});
    toast(`Ze Skrótu: ${l.length<4?l.map(x=>x.tekst).join(', '):ileCzego(l.length,['słówko','słówka','słówek'])}.${braki?' Bez tłumaczenia: '+braki+', dokończ w Dodaj.':''}`);
    if($('#dlist')) D.draw(); window.syncPush&&syncPush();
  }catch(e){ if(!e.k) console.warn(e); }
  finally{ trwa=false; }
}
on('chmura',odbierz);

/* ---------- karta w Ustawieniach i instrukcja Skrótu ---------- */
on('render:settings',()=>{
  $('#goal').closest('.card').insertAdjacentHTML('afterend',`<section class="card" id="skrot"><h2>Słowa z innych apek</h2>
    <p class="muted">iPhone: zaznaczasz słowo, „Udostępnij” i Skrót wysyła je do Bergdeutsch. Android: „Udostępnij” i wybierasz Bergdeutsch.</p>
    <button type="button" class="btn" id="skr">${klucz()&&S.skrot?'Skrót na iPhonie: instrukcja':'Ustaw Skrót na iPhonie'}</button></section>`);
  $('#skr').onclick=instrukcja;
});
const losowy=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function instrukcja(){
  const a=arkusz('Skrót na iPhonie','',{cls:'skr'}), t=$('.arkt',a.el);
  const rys=()=>{
    if(!gotowe()) return t.innerHTML='<p>Najpierw połącz to urządzenie z chmurą: Ustawienia → Profil i kopia → Kilka urządzeń.</p>';
    if(!klucz()||!S.skrot){
      t.innerHTML=`<p>Jednorazowe ustawienie, ok. 5 minut. Najpierw utwórz klucz skrzynki: kto go ma, może tylko dopisać Ci słówko.</p>${S.skrot?'<p class="muted">Ten profil ma już klucz na innym urządzeniu. Nowy go zastąpi i tamten Skrót przestanie działać.</p>':''}<button type="button" class="btn primary wide" id="sknowy">Utwórz klucz</button><p class="note" id="skerr" role="status" hidden></p>`;
      $('#sknowy',t).onclick=nowy; return; }
    const kop=(v,n)=>`<button type="button" class="mini" data-kop="${esc(v)}" aria-label="Kopiuj: ${esc(n)}">kopiuj</button>`;
    const pole=(n,v,opis)=>`<div class="skp"><span><b>${n}</b> ${kop(n,'nazwa '+n)}</span><span>${v?`${esc(opis)} ${kop(v,opis)}`:`<em>${esc(opis)}</em>`}</span></div>`;
    t.innerHTML=`<ol class="skl">
      <li>Otwórz apkę Skróty, dotknij +. Nazwij skrót np. „Do Bergdeutsch”.</li>
      <li>Dotknij ⓘ na dole i włącz „Pokaż w arkuszu udostępniania”. W rodzajach danych u góry skrótu zostaw tylko Tekst.</li>
      <li>Dodaj czynność „Pobierz zawartość URL” i wklej w nią adres: ${kop(CHMURA.adres+'/rest/v1/rpc/bergdeutsch_skrzynka_dodaj','adres')}</li>
      <li>W tej czynności dotknij „Pokaż więcej”. Metoda: POST.</li>
      <li>Nagłówki, dodaj jeden:${pole('apikey',CHMURA.jawny,'klucz apki')}</li>
      <li>Treść żądania: JSON. Dodaj dwa pola typu Tekst:${pole('klucz',klucz(),'klucz skrzynki')}${pole('tekst','','wybierz zmienną „Dane wejściowe skrótu”')}</li>
      <li>Dodaj czynność „Pokaż powiadomienie” i wstaw w nią zmienną „Zawartość URL”.</li></ol>
      <p>Próba: zaznacz słowo np. w Safari, „Udostępnij”, „Do Bergdeutsch”. Słówko wejdzie do „Moich” po otwarciu apki.</p>
      <p class="muted">Nazwy w Skrótach mogą się trochę różnić między wersjami iOS. Nazwy pól wklejaj, bo klawiatura lubi zmienić pierwszą literę na wielką, a wtedy Skrót nie zadziała.</p>
      <button type="button" class="btn wide" id="sknowy">Nowy klucz</button><p class="note" id="skerr" role="status" hidden></p>`;
    $('#sknowy',t).onclick=()=>{ if(confirm('Utworzyć nowy klucz? Skrót z poprzednim przestanie działać.')) nowy(); };
  };
  t.onclick=e=>{ const b=e.target.closest('[data-kop]'); if(!b) return;
    (navigator.clipboard?navigator.clipboard.writeText(b.dataset.kop):Promise.reject()).then(()=>{ b.textContent='skopiowane'; setTimeout(()=>b.textContent='kopiuj',1500); },()=>prompt('Skopiuj:',b.dataset.kop)); };
  async function nowy(){
    const b=$('#sknowy',t), er=$('#skerr',t), k=losowy(); b.disabled=true; er.hidden=true;
    try{ await CHMURA.sync(); await CHMURA.slownik('skrzynka_klucz',{profil:ME.id,klucz:k}); localStorage.setItem(KL,k); S.skrot=1; save(); ost=0; rys(); }
    catch(e){ er.hidden=false; er.textContent=e.k==='baza'?NIEMA:CHMURA.tekst(e); b.disabled=false; }
  }
  rys();
}

/* @@SHARE-TARGET: Android otwiera ./?text=…; zaznaczony tekst Chrome podaje w cudzysłowie, a pod nim adres strony */
const q=new URLSearchParams(location.search);
if(['text','title','url'].some(k=>q.has(k))){
  const t=[q.get('text'),q.get('title')].map(x=>(x||'').replace(/https?:\/\/\S+/g,' ').replace(/\s+/g,' ').replace(/^[\s„”"“»«.,;:!?]+|[\s„”"“»«.,;:!?]+$/g,'')).find(Boolean)||'';
  history.replaceState(null,'',location.pathname+'#/dodaj'+(t?'/'+encodeURIComponent(t.length>120?t.slice(0,120).replace(/\s\S*$/,''):t):''));
}
})();
