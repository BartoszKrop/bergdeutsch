'use strict';
function applyTheme(){ document.documentElement.dataset.size = S.textSize||'n';
  document.documentElement.dataset.theme = S.theme==='auto' ? (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light') : S.theme;
  document.querySelector('meta[name=theme-color]').content = (d=>S.mode==='sgh'?(d?'#0c1a33':'#10254a'):d?'#31506b':'#c4e1f6')(document.documentElement.dataset.theme==='dark'); }

/* ================= ROUTER + słownik podręczny ================= */
// @@ROUTER: tabela tras ROUTES, go(), route(); inne pliki dopisują ROUTES.xxx=
const ROUTES={start:vStart,slowka:vSlowka,fiszki:vFiszki,tlumacz:vTlumacz,cwicz:vCwicz,dialogi:vDialogi,gramatyka:vGram,slang:vSlang,swiss:vSwiss,plan:vPlan,wiecej:vSet};
function go(p){ if(location.hash==='#/'+p) route(); else location.hash='#/'+p; }
function route(){
  route.count=(route.count||0)+1;
  const [name='start',...args]=location.hash.slice(2).split('/').map(decodeURIComponent);
  keys(null); stopSpeak(); $('#pop').hidden=true;
  emit('route',name,args);
  (ROUTES[name]||ROUTES.start)(...args);
  window.scrollTo(0,0); updateChrome();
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
  const w=t.closest('.w'); if(w){ popup(w); return; }
  const st=t.closest('[data-star]'); if(st){ const x=BY_ID[st.dataset.star]; addCustom(x.de,x.pl,x.ex.replace(/[\[\]]/g,'')); st.classList.add('on'); toast('W Twoich słówkach'); return; }
  const sl=t.closest('[data-slang]'); if(sl){ const x=SLANGS.find(s=>s.de===sl.dataset.slang); addCustom(x.de,x.pl,x.ex); sl.classList.add('on'); toast('W Twoich słówkach'); return; }
  const del=t.closest('[data-del]'); if(del){ const id=del.dataset.del; if(confirm('Usunąć to słówko?')){S.custom=S.custom.filter(w=>w.id!==id); delete S.srs[id]; save(); route();} return; }
  const ed=t.closest('[data-edit]'); if(ed){ const x=S.custom.find(w=>w.id===ed.dataset.edit);
    const de=prompt('Po niemiecku:',x.de); if(de===null) return; const pl=prompt('Po polsku:',x.pl); if(pl===null) return;
    if(de.trim()!==x.de) x.ex=''; x.de=de.trim(); x.pl=pl.trim(); save(); indexWord(x); route(); }
});
window.addEventListener('hashchange',route);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);
applyTheme();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
