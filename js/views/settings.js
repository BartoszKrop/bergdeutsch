'use strict';
/* Ustawienia */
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
  /* fazę wyznacza data (PHASES ze startu): bieżąca na górze i otwarta, przyszłe zwinięte, zakończone zwinięte na dole */
  const d=today(), state=i=>d>PHASES[i][1]?2:d<PHASES[i][0]&&i>0?1:0;
  const order=PLAN.phases.map((p,i)=>i).sort((a,b)=>state(a)-state(b)||a-b);
  const phase=i=>{ const p=PLAN.phases[i], st=state(i);
    return `<details class="card phase" data-phase="${i}" ${st===0?'open':''}><summary><h2>${p.name}</h2><span class="muted">${['teraz','przed Tobą','zakończona'][st]} · ${p.dates}</span></summary><p class="muted">${p.goal}</p>${p.tasks.map((t,j)=>box(`p${i}.${j}`,t)).join('')}</details>`; };
  view.innerHTML=head('Plan i cele','Cel: swobodna rozmowa od 1 lutego 2027.')+
  `${order.map(phase).join('')}
  <section class="card"><h2>Codzienna dawka</h2><ul>${PLAN.daily.map(x=>`<li>${x}</li>`).join('')}</ul></section>
  <section class="card"><h2>Na 1 lutego potrafię…</h2>${PLAN.goals.map((g,i)=>box('goal'+i,g)).join('')}</section>`;
  $$('[data-c]').forEach(c=>c.onchange=()=>{S.checks[c.dataset.c]=c.checked;save();});
};

/* ================= KOPIA I OCHRONA POSTĘPÓW ================= */
function downloadBackup(){
  S.lastBackup=Date.now(); save();
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})); a.download='bergdeutsch-'+today()+'.json'; a.click();
}
/* prosimy przeglądarkę, żeby nie kasowała danych apki; wynik pokazują Ustawienia */
let persisted=null;
const askPersist=navigator.storage?.persist ? navigator.storage.persist().then(x=>persisted=x).catch(()=>persisted=false) : null;
const persistText=()=>!askPersist?'Ta przeglądarka nie pozwala chronić danych przed skasowaniem. Rób kopie.'
  :persisted===null?'Sprawdzam ochronę danych…'
  :persisted?'Ochrona danych włączona: przeglądarka sama nie skasuje postępów.':'Przeglądarka może skasować dane, gdy zabraknie miejsca. Dodanie apki do ekranu głównego pomaga. Rób też kopie.';

/* ================= USTAWIENIA ================= */
const vSet=()=>{
  view.innerHTML=head('Ustawienia',CHMURA.kod?'Postępy zapisują się też w chmurze.':'Postępy są tylko w tej przeglądarce. Rób kopię.')+
  `<section class="card"><label>Cel dzienny (odpowiedzi)<input type="number" id="goal" min="5" max="500" value="${S.goal}"></label>
  <label>Odliczanie do daty (na starcie)<input type="date" id="tripd" value="${esc(S.trip?.d||'')}"></label><label>Do czego<input id="tripn" maxlength="28" placeholder="np. do egzaminu" value="${esc(S.trip?.n||'')}"></label>
  <label>Długość sesji<select id="seslen">${[10,15,20,40].map(m=>`<option value="${m}" ${S.sesLen===m?'selected':''}>${m} min</option>`).join('')}</select></label>
  <label>Tempo mowy <input type="range" id="rate" min="0.6" max="1.2" step="0.05" value="${S.rate}"></label>
  <label>Głos niemiecki <select id="voice"><option value="">Automatycznie</option>${voices.filter(v=>/^de/.test(v.lang)).map(v=>`<option value="${esc(v.name)}" ${v.name===S.voice?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>
  <label class="switch"><input type="checkbox" id="odrazu" ${S.odrazu!==false?'checked':''}> <span>Po dobrej odpowiedzi od razu następne zadanie</span></label>
  <label class="switch"><input type="checkbox" id="auto" ${S.autoRate?'checked':''}> <span>Przyspieszaj mowę, gdy dobrze idzie ze słuchu</span></label>
  <label>Motyw<select id="theme">${[['auto','jak w systemie'],['light','jasny'],['dark','ciemny']].map(([v,n])=>`<option value="${v}" ${S.theme===v?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>Rozmiar tekstu<select id="tsize">${[['n','normalny'],['w','większy'],['d','duży']].map(([v,n])=>`<option value="${v}" ${(S.textSize||'n')===v?'selected':''}>${n}</option>`).join('')}</select></label>
  <button class="btn" data-say="Grüezi Bartosz, wie geht es dir heute?">Test głosu</button></section>
  <section class="card"><h2>Kopia zapasowa</h2><div class="row"><button class="btn primary" id="exp">Pobierz kopię</button><label class="btn">Wczytaj kopię<input type="file" id="imp" accept=".json" hidden></label></div><p class="muted" id="persist">${persistText()}</p></section>
  ${isAdmin()?'<section class="card"><h2>Zacznij od zera</h2><p class="muted">Kasuje wszystkie postępy i własne słówka tego profilu.</p><button class="btn" id="reset">Wyzeruj postępy</button></section>':''}
  <section class="card prose"><h2>Niemiecka klawiatura</h2><p><a href="#/klawiatura">Jak dodać ją w telefonie i ukryć podpowiedź ä ö ü ß</a></p></section>
  <section class="card prose"><h2>Instalacja na telefonie</h2><p>iPhone (Safari): Udostępnij → Do ekranu początkowego. Android (Chrome): menu ⋮ → Zainstaluj aplikację. Po pierwszym otwarciu działa bez internetu.</p><p class="muted">W bazie: ${WORDS.length} słówek, ${SENT.length} zdań, ${DLG.length} dialogów, ${SLANGS.length} wyrażeń slangowych.</p></section>`;
  $('#goal').onchange=e=>{S.goal=Math.max(5,+e.target.value||30);markGoal();save();updateChrome();};
  const odl=()=>{ const d=$('#tripd').value, n=$('#tripn').value.trim(); if(d===S.trip?.d) S.trip={...S.trip,n}; else S.trip=d?{n,d,f:today()}:null; save(); };
  $('#tripd').onchange=$('#tripn').onchange=odl;
  $('#seslen').onchange=e=>{S.sesLen=+e.target.value;save();};
  $('#voice').onchange=e=>{S.voice=e.target.value;save();speak('So klingt diese Stimme.');};
  $('#odrazu').onchange=e=>{S.odrazu=e.target.checked;save();};
  $('#auto').onchange=e=>{S.autoRate=e.target.checked;save();};
  $('#rate').onchange=e=>{S.rate=+e.target.value;save();speak('So klingt das jetzt.');};
  $('#tsize').onchange=e=>{S.textSize=e.target.value;save();applyTheme();};
  $('#theme').onchange=e=>{S.theme=e.target.value;save();applyTheme();};
  $('#exp').onclick=downloadBackup;
  askPersist?.then(()=>{ const el=$('#persist'); if(el) el.textContent=persistText(); });
  $('#imp').onchange=e=>e.target.files[0]?.text().then(t=>{try{const d=JSON.parse(t); if(!d.srs||!Array.isArray(d.custom)) throw 0; localStorage.setItem(KEY,t); location.reload();}catch(x){toast('To nie jest kopia z tej apki.');}});
  if(isAdmin()) $('#reset').onclick=()=>{ if(confirm('Na pewno usunąć wszystkie postępy i własne słówka'+(CHMURA.kod?', także na innych urządzeniach':'')+'?')){ try{localStorage.removeItem(KEY);}catch(e){} location.reload(); } };
  emit('render:settings');
};

/* ================= ZWIJANE SEKCJE USTAWIEŃ ================= */
// @@SETTINGS-GROUPS: groupSettings() rozkłada karty (dokładane przez różne pliki) do sekcji; wywoływane ostatnie (boot.js)
const openSettings=new Set();
document.addEventListener('click',e=>{ const a=e.target.closest?.('a[data-sopen]'); if(a){ openSettings.clear(); openSettings.add(a.dataset.sopen); } });
const SGROUPS=[['nauka','Nauka'],['przyp','Przypomnienie'],['dzwiek','Dźwięk'],['wyglad','Wygląd'],['slowka','Dodawanie słówek'],['kopia','Profil i kopia'],['zaaw','Zaawansowane'],['apka','O aplikacji']];
const sel=(s)=>view.querySelector(s)?.selectedOptions[0]?.textContent||'';
function settingsNow(k){
  if(k==='nauka') return `cel ${S.goal} · ${S.sesLen} min · ${S.mode==='sgh'?'biznesowy':'codzienny'}`;
  if(k==='dzwiek') return `tempo ${(+S.rate).toFixed(2).replace(/0$/,'')} · głos ${S.voice?S.voice.split(' ')[0]:'automatyczny'}${S.sound?' · dźwięki':''}${S.cicho?' · bez dźwięku':''}${S.sluch===false?' · bez słuchania':''}${S.mowa===false?' · bez mówienia':''}`;
  if(k==='wyglad') return `${sel('#theme')} · tekst ${sel('#tsize')}`;
  if(k==='przyp') return PUSH.wlaczone?'codziennie '+remindAt():'powiadomienie wyłączone';
  if(k==='slowka') return S.skrot?'Skrót na iPhonie gotowy':'Skrót, tłumacz, klawiatura';
  if(k==='zaaw') return 'import, GitHub';
  if(k==='kopia') return (ME?.name?ME.name+(ME.pin?' z PIN-em':'')+' · ':'')+(CHMURA.kod?'w chmurze':S.lastBackup>1?'kopia '+new Date(S.lastBackup).toLocaleDateString('pl-PL',{day:'numeric',month:'short'}):'brak kopii');
  return view.querySelector('#ver')?.textContent.replace('Wersja ','')||'';
}
const paintSettings=()=>view.querySelectorAll('.sgroup').forEach(d=>{ const s=d.querySelector('summary small'); if(s) s.textContent=settingsNow(d.dataset.s); });
function groupSettings(){
  const $v=s=>view.querySelector(s), card=s=>$v(s)?.closest('section'), label=s=>$v(s)?.closest('label');
  const main=card('#goal'); if(!main) return;
  const where=new Map(), put=(k,...els)=>els.forEach(el=>el&&!where.has(el)&&where.set(el,k));
  put('wyglad',label('#theme'),label('#tsize'));
  put('dzwiek',label('#rate'),label('#voice'),label('#auto'),$v('#ciszau'),label('#snd'),$v('[data-say^="Grüezi"]'));
  put('nauka',label('#goal'),label('#seslen'),label('#odrazu'),card('#jakset'),card('#modebtn'));
  const rzadkie=[card('#newN'),label('#tripd'),label('#tripn')]; put('nauka',...rzadkie);
  put('przyp',card('#remind'));
  put('slowka',card('#skrot'),card('a[href="#/klawiatura"]'),card('#tmail'));
  put('kopia',card('#pinset'),$v('#chmura'),card('#imp'));
  put('zaaw',card('a[href="#/import"]'),card('a[href="#/zgloszenia"]'),card('#rc'),$v('#osobyadm'),card('#ghtk'),card('#reset'));
  const foot=document.createElement('div'); foot.className='row center sfoot';
  ['#out'].forEach(s=>{ const b=$v(s); if(b){ b.classList.remove('primary'); foot.append(b); } });
  const rest=[...view.querySelectorAll(':scope>section,:scope>#ver')].filter(x=>x!==main&&!where.has(x));
  put('apka',...rest);
  const groups=SGROUPS.map(([k,name])=>{ const d=document.createElement('details'); d.className='card sgroup'; d.dataset.s=k; d.open=openSettings.has(k);
    d.innerHTML=`<summary><span>${name}</span><small></small></summary><div></div>`; d.ontoggle=()=>d.open?openSettings.add(k):openSettings.delete(k);
    /* jeden otwarty dział: dotknięcie nagłówka zamyka pozostałe, a nagłówek zostaje pod palcem */
    d.firstElementChild.onclick=()=>{ if(d.open) return; const gora=d.firstElementChild.getBoundingClientRect().top;
      view.querySelectorAll('.sgroup[open]').forEach(x=>{ x.open=false; openSettings.delete(x.dataset.s); });
      scrollBy(0,d.firstElementChild.getBoundingClientRect().top-gora); };
    return d; });
  where.forEach((k,el)=>{ if(el.tagName==='SECTION') el.classList.remove('card'); });
  /* w obrębie sekcji kolejność jak w tabeli powyżej */
  groups.forEach(d=>{ const body=d.lastElementChild; where.forEach((k,el)=>{ if(k===d.dataset.s) body.append(el); }); if(body.children.length) view.append(d); });
  /* rzadko zmieniane ustawienia nauki są schowane o poziom niżej */
  const wiec=document.createElement('details'); wiec.className='swiec'; wiec.innerHTML='<summary>Więcej: nowe słówka, powtórki, odliczanie</summary>'; wiec.append(...rzadkie.filter(Boolean)); view.querySelector('.sgroup[data-s=nauka]>div')?.append(wiec);
  main.remove(); if(foot.children.length) view.append(foot);
  view.querySelectorAll('.sgroup select').forEach(wierszWyboru);
  view.onchange=paintSettings; paintSettings();
}
/* @@WIERSZ-WYBORU: lista rozwijana jako wiersz z wartością; dotknięcie otwiera mały arkusz z opcjami. Sam select zostaje (schowany) i dostaje „change” */
function wierszWyboru(sel){
  const l=sel.closest('label'); if(!l||l.classList.contains('wybor')) return; l.classList.add('wybor'); sel.tabIndex=-1;
  const b=document.createElement('button'); b.type='button'; b.className='wart'; l.append(b);
  const nazwa=[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
  const pokaz=()=>{ b.textContent=sel.selectedOptions[0]?.textContent||''; b.setAttribute('aria-label',nazwa+': '+b.textContent); }; pokaz();
  sel.addEventListener('change',pokaz);
  l.onclick=e=>{ if(e.target===sel) return; e.preventDefault();
    const a=arkusz(nazwa,`<div class="wybory">${[...sel.options].map((o,i)=>`<button type="button" data-i="${i}" aria-pressed="${o.selected}">${esc(o.textContent)}</button>`).join('')}</div>`), t=$('.arkt',a.el);
    t.onclick=x=>{ const w=x.target.closest('[data-i]'); if(!w) return; sel.selectedIndex=+w.dataset.i; a.zamknij(); sel.dispatchEvent(new Event('change',{bubbles:true})); }; };
}
on('route',()=>{ view.onchange=null; });

