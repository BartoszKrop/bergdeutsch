'use strict';
/* router, motyw, aktualizacja apki */
function applyTheme(){ document.documentElement.dataset.size = S.textSize||'n';
  document.documentElement.dataset.theme = S.theme==='auto' ? (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light') : S.theme;
  document.querySelector('meta[name=theme-color]').content = (d=>S.mode==='sgh'?(d?'#161d26':'#f2f4f7'):d?'#31506b':'#c4e1f6')(document.documentElement.dataset.theme==='dark'); }

/* ================= ROUTER + słownik podręczny ================= */
// @@ROUTER: tabela tras ROUTES, go(), route(); inne pliki dopisują ROUTES.xxx=
const ROUTES={start:vStart,slowka:vSlowka,fiszki:vFiszki,tlumacz:vTlumacz,cwicz:vCwicz,dialogi:vDialogi,slang:vSlang,swiss:vSwiss,plan:vPlan,wiecej:vSet};
function go(p){ if(location.hash==='#/'+p) route(); else location.hash='#/'+p; }
/* @@POWROT: „wróć” i wstecz stawiają listę tam, gdzie była; dotknięcie zakładki zaczyna od góry. SLAD = odwiedzone ekrany {h, y} */
const SLAD=[]; let klik=''; history.scrollRestoration='manual';
document.addEventListener('click',e=>{ klik=e.target.closest?.('#nav a')?'nav':e.target.closest?.('a.back')?'back':'';
  /* „wróć” do tego samego adresu (ćwiczenie uruchomione na ekranie działu): adres się nie zmieni, więc ekran rysujemy sami */
  const w=e.target.closest?.('a.back'); if(w&&w.getAttribute('href')===location.hash){ e.preventDefault(); route(); } },true);
function slad(){
  const h=location.hash||'#/start', ost=SLAD.at(-1); if(ost?.h===h) return 0; if(ost) ost.y=scrollY;
  const k=klik==='back'?SLAD.findLastIndex(x=>x.h===h):klik!=='nav'&&SLAD.at(-2)?.h===h?SLAD.length-2:-1; klik='';
  if(k>=0) return SLAD.splice(k+1),SLAD[k].y; SLAD.push({h,y:0}); if(SLAD.length>40) SLAD.shift(); return 0;
}
function route(){
  const y=slad();
  route.count=(route.count||0)+1;
  const [name='start',...args]=location.hash.slice(2).split('/').map(decodeURIComponent);
  keys(null); stopSpeak(); $('#pop').hidden=true;
  emit('route',name,args);
  (ROUTES[name]||(S.mode==='sgh'?ROUTES.sghstart:ROUTES.start))(...args);
  window.scrollTo(0,y); updateChrome();
  emit('routed',name,args);
}
function popup(el){
  const form=el.dataset.w, hit=lookup(form), mini=MINI[form.toLowerCase()];
  const sentence=el.closest('p,small,li')?.textContent.trim()||'';
  const p=$('#pop'); p.hidden=false;
  const de=hit?hit.de:form;
  p.innerHTML=`<button class="x" aria-label="Zamknij">×</button><h3>${esc(form)} ${say(form)}</h3>
   ${mini?`<p>${esc(mini)}</p>`:''}${hit?`<p><b class="${gender(hit.de)}">${esc(hit.de)}</b> — ${esc(hit.pl)}</p>`:mini?'':'<p class="muted">Nie mam tego w słowniku. Sprawdź i dopisz.</p>'}
   <input id="pde" value="${esc(de)}" aria-label="niemiecki"><input id="ppl" value="${esc(hit?hit.pl:mini||'')}" placeholder="po polsku (może zostać puste)">
   <div class="row"><button class="btn primary" id="padd">★ Do moich słówek</button><a class="btn" target="_blank" rel="noopener" href="https://de.pons.com/%C3%BCbersetzung/deutsch-polnisch/${encodeURIComponent(form)}">PONS</a></div>`;
  $('.x',p).onclick=()=>p.hidden=true;
  $('#padd').onclick=()=>{addCustom($('#pde').value,$('#ppl').value,sentence);p.hidden=true;toast('Zapisane. Wróci w fiszkach i ćwiczeniach.');};
}
document.addEventListener('click',e=>{
  const t=e.target;
  const sp=t.closest('[data-say]'); if(sp){ speak(sp.dataset.say, sp.dataset.slow); return; }
  const w=t.closest('.w'); if(w){ popup(w,e); return; }
  const st=t.closest('[data-star]'); if(st){ gwiazdkaSlowa(BY_ID[st.dataset.star],st); return; }
  const sl=t.closest('[data-slang]'); if(sl){ gwiazdkaSlowa(SLANGS.find(s=>s.de===sl.dataset.slang),sl); return; }
  const del=t.closest('[data-del]'); if(del){ const x=S.custom.find(w=>w.id===del.dataset.del); if(x){ const y=scrollY; usunSlowko(x,()=>{ route(); scrollTo(0,y); }); } return; }
});
window.addEventListener('hashchange',route);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);
applyTheme();
/* @@UPDATE: nowa wersja instaluje się w tle i czeka. Włącza się przy następnym otwarciu apki, i to tylko na Starcie,
   więc nic nie przeładowuje się w środku nauki, gry ani czytania */
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  let prosba=false;
  const wolne=()=>/^(#\/start)?$/.test(location.hash)&&!ARKUSZ&&!document.querySelector('#login')&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'');
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(prosba&&wolne()){ prosba=false; location.reload(); } });
  const rej=navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>null);
  const sprawdz=()=>rej.then(r=>r?.update()).catch(()=>{});
  rej.then(r=>{ if(r?.waiting&&navigator.serviceWorker.controller&&wolne()){ prosba=true; r.waiting.postMessage('teraz'); } else sprawdz(); });
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') sprawdz(); });
}
