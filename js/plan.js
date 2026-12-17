'use strict';
const PLAN={
 goals:['Przedstawię się i poprowadzę 5 minut small talku bez przechodzenia na angielski','Zamówię jedzenie, kupię bilet i zapytam o drogę bez przygotowania','Zgłoszę problem w mieszkaniu i umówię wizytę przez telefon','Umówię się ze znajomymi: kiedy, gdzie, jak dojedziemy','Opowiem, co robiłem w weekend (Perfekt)','Opowiem o swoim kanale, górach i nartach','Zrozumiem większość potocznej rozmowy w Hochdeutsch, gdy proszę o wolniej','Rozpoznam podstawowe powitania i słowa dialektu','600 słówek w obiegu i 250 utrwalonych'],
 phases:[
  {name:'Faza 1: Reaktywacja',dates:'do 21 grudnia',goal:'obudzić to, co już umiesz',tasks:['Przerób talie: Small talk, Dom, Sklep','Zalicz gramatykę: czasownik na końcu i Perfekt','Tłumaczenia: Small talk i Życie codzienne','3 odcinki Easy German z napisami DE','Nagraj 1-minutowe przedstawienie się']},
  {name:'Faza 2: Słownictwo i mówienie',dates:'22 grudnia – 18 stycznia',goal:'codziennie coś powiedzieć na głos',tasks:['Wszystkie talie w obiegu (ok. 10 nowych słówek dziennie)','Wszystkie dialogi w trybie „Zagraj rolę”','Partner do tandemu (Tandem / HelloTalk), 2 razy w tygodniu','Gramatyka: rozdzielne, przypadki, Konjunktiv II','Jeden serial z niemieckimi napisami','4 razy: 3 minuty monologu o swoim dniu']},
  {name:'Faza 3: Finalizacja',dates:'19 stycznia – 1 lutego',goal:'symulacje i pewność siebie',tasks:['Tłumaczenia „Wyższa poprzeczka” na 80%','Dialogi w trybie „Tylko słuchaj”','Zakładki Slang i Schwiizerdütsch','Przygotuj zwroty na pierwszy dzień: mieszkanie, uczelnia, bilet','Nagraj to samo przedstawienie co w grudniu i porównaj','2–3 rozmowy na żywo (tandem albo lekcja konwersacji)']}
 ],
 daily:['Minimum (15 min): powtórki + 10 nowych słówek','Standard (35 min): minimum + 8 tłumaczeń + 1 dialog na głos','Na bogato (60+ min): standard + ćwiczenie + 15 min Easy German lub tandem']
};
const vPlan=()=>{
  const box=(k,t)=>`<label class="check"><input type="checkbox" data-c="${k}" ${S.checks[k]?'checked':''}><span>${t}</span></label>`;
  view.innerHTML=head('Plan i cele','Cel: swobodnie dogadywać się na co dzień po niemiecku od 1 lutego 2027.')+
  `<section class="card"><h2>Codzienna dawka</h2><ul>${PLAN.daily.map(x=>`<li>${x}</li>`).join('')}</ul></section>
  ${PLAN.phases.map((p,i)=>`<section class="card"><h2>${p.name}</h2><p class="muted">${p.dates} · ${p.goal}</p>${p.tasks.map((t,j)=>box(`p${i}.${j}`,t)).join('')}</section>`).join('')}
  <section class="card"><h2>Na 1 lutego potrafię…</h2>${PLAN.goals.map((g,i)=>box('goal'+i,g)).join('')}</section>`;
  $$('[data-c]').forEach(c=>c.onchange=()=>{S.checks[c.dataset.c]=c.checked;save();});
};

/* ================= USTAWIENIA ================= */
const vSet=()=>{
  view.innerHTML=head('Ustawienia','Postępy są zapisane tylko w tej przeglądarce. Rób czasem kopię.')+
  `<section class="card"><label>Cel dzienny (odpowiedzi)<input type="number" id="goal" min="5" max="500" value="${S.goal}"></label>
  <label>Tempo mowy <input type="range" id="rate" min="0.6" max="1.2" step="0.05" value="${S.rate}"></label>
  <label>Motyw<select id="theme">${[['auto','jak w systemie'],['light','jasny'],['dark','ciemny']].map(([v,n])=>`<option value="${v}" ${S.theme===v?'selected':''}>${n}</option>`).join('')}</select></label>
  <button class="btn" data-say="Grüezi Bartosz, wie geht es dir heute?">Test głosu</button></section>
  <section class="card"><h2>Kopia zapasowa</h2><div class="row"><button class="btn primary" id="exp">Pobierz kopię</button><label class="btn">Wczytaj kopię<input type="file" id="imp" accept=".json" hidden></label><button class="btn" id="reset">Wyzeruj postępy</button></div></section>
  <section class="card prose"><h2>Instalacja na telefonie</h2><p>iPhone (Safari): Udostępnij → Do ekranu początkowego. Android (Chrome): menu ⋮ → Zainstaluj aplikację. Po pierwszym otwarciu działa bez internetu.</p><p class="muted">W bazie: ${WORDS.length} słówek, ${SENT.length} zdań, ${DLG.length} dialogów, ${SLANGS.length} wyrażeń slangowych.</p></section>`;
  $('#goal').onchange=e=>{S.goal=Math.max(5,+e.target.value||30);markGoal();save();updateChrome();};
  $('#rate').onchange=e=>{S.rate=+e.target.value;save();speak('So klingt das jetzt.');};
  $('#theme').onchange=e=>{S.theme=e.target.value;save();applyTheme();};
  $('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='bergdeutsch-'+today()+'.json';a.click();};
  $('#imp').onchange=e=>e.target.files[0]?.text().then(t=>{try{const d=JSON.parse(t); if(!d.srs||!Array.isArray(d.custom)) throw 0; localStorage.setItem(KEY,t); location.reload();}catch(x){toast('To nie jest kopia z tej apki.');}});
  $('#reset').onclick=()=>{ if(confirm('Na pewno usunąć wszystkie postępy i własne słówka?')){ try{localStorage.removeItem(KEY);}catch(e){} location.reload(); } };
  emit('render:settings');
};
function applyTheme(){ document.documentElement.dataset.theme = S.theme==='auto' ? (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light') : S.theme; }

/* ================= ROUTER + słownik podręczny ================= */
const ROUTES={start:vStart,slowka:vSlowka,fiszki:vFiszki,tlumacz:vTlumacz,cwicz:vCwicz,dialogi:vDialogi,gramatyka:vGram,slang:vSlang,swiss:vSwiss,plan:vPlan,wiecej:vSet};
function go(p){ if(location.hash==='#/'+p) route(); else location.hash='#/'+p; }
function route(){
  route.count=(route.count||0)+1;
  const [name='start',...args]=location.hash.slice(2).split('/').map(decodeURIComponent);
  keys(null); window.speechSynthesis?.cancel(); $('#pop').hidden=true;
  emit('route',name,args);
  (ROUTES[name]||ROUTES.start)(...args);
  const nav={fiszki:'slowka'}[name]||name||'start';
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.id===nav));
  $('#nav a.on')?.scrollIntoView({block:'nearest',inline:'center'});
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
