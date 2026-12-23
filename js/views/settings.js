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
  /* fazę wyznacza data (PHASES ze startu): bieżąca na górze i otwarta, przyszłe zwinięte, zakończone zwinięte na dole */
  const d=today(), state=i=>d>PHASES[i][1]?2:d<PHASES[i][0]&&i>0?1:0;
  const order=PLAN.phases.map((p,i)=>i).sort((a,b)=>state(a)-state(b)||a-b);
  const phase=i=>{ const p=PLAN.phases[i], st=state(i);
    return `<details class="card phase" data-phase="${i}" ${st===0?'open':''}><summary><h2>${p.name}</h2><span class="muted">${['teraz','przed Tobą','zakończona'][st]} · ${p.dates}</span></summary><p class="muted">${p.goal}</p>${p.tasks.map((t,j)=>box(`p${i}.${j}`,t)).join('')}</details>`; };
  view.innerHTML=head('Plan i cele','Cel: swobodnie dogadywać się na co dzień po niemiecku od 1 lutego 2027.')+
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
  view.innerHTML=head('Ustawienia','Postępy są zapisane tylko w tej przeglądarce. Rób czasem kopię.')+
  `<section class="card"><label>Cel dzienny (odpowiedzi)<input type="number" id="goal" min="5" max="500" value="${S.goal}"></label>
  <label>Długość sesji<select id="seslen">${[10,15,20,40].map(m=>`<option value="${m}" ${S.sesLen===m?'selected':''}>${m} min</option>`).join('')}</select></label>
  <label>Tempo mowy <input type="range" id="rate" min="0.6" max="1.2" step="0.05" value="${S.rate}"></label>
  <label>Głos niemiecki <select id="voice"><option value="">Automatycznie</option>${voices.filter(v=>/^de/.test(v.lang)).map(v=>`<option value="${esc(v.name)}" ${v.name===S.voice?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label>
  <label class="switch"><input type="checkbox" id="auto" ${S.autoRate?'checked':''}> <span>Przyspieszaj mowę, gdy dobrze idzie ze słuchu</span></label>
  <label>Motyw<select id="theme">${[['auto','jak w systemie'],['light','jasny'],['dark','ciemny']].map(([v,n])=>`<option value="${v}" ${S.theme===v?'selected':''}>${n}</option>`).join('')}</select></label>
  <button class="btn" data-say="Grüezi Bartosz, wie geht es dir heute?">Test głosu</button></section>
  <section class="card"><h2>Kopia zapasowa</h2><div class="row"><button class="btn primary" id="exp">Pobierz kopię</button><label class="btn">Wczytaj kopię<input type="file" id="imp" accept=".json" hidden></label><button class="btn" id="reset">Wyzeruj postępy</button></div><p class="muted" id="persist">${persistText()}</p></section>
  <section class="card prose"><h2>Instalacja na telefonie</h2><p>iPhone (Safari): Udostępnij → Do ekranu początkowego. Android (Chrome): menu ⋮ → Zainstaluj aplikację. Po pierwszym otwarciu działa bez internetu.</p><p class="muted">W bazie: ${WORDS.length} słówek, ${SENT.length} zdań, ${DLG.length} dialogów, ${SLANGS.length} wyrażeń slangowych.</p></section>`;
  $('#goal').onchange=e=>{S.goal=Math.max(5,+e.target.value||30);markGoal();save();updateChrome();};
  $('#seslen').onchange=e=>{S.sesLen=+e.target.value;save();};
  $('#voice').onchange=e=>{S.voice=e.target.value;save();speak('So klingt diese Stimme.');};
  $('#auto').onchange=e=>{S.autoRate=e.target.checked;save();};
  $('#rate').onchange=e=>{S.rate=+e.target.value;save();speak('So klingt das jetzt.');};
  $('#theme').onchange=e=>{S.theme=e.target.value;save();applyTheme();};
  $('#exp').onclick=downloadBackup;
  askPersist?.then(()=>{ const el=$('#persist'); if(el) el.textContent=persistText(); });
  $('#imp').onchange=e=>e.target.files[0]?.text().then(t=>{try{const d=JSON.parse(t); if(!d.srs||!Array.isArray(d.custom)) throw 0; localStorage.setItem(KEY,t); location.reload();}catch(x){toast('To nie jest kopia z tej apki.');}});
  $('#reset').onclick=()=>{ if(confirm('Na pewno usunąć wszystkie postępy i własne słówka?')){ try{localStorage.removeItem(KEY);}catch(e){} location.reload(); } };
  emit('render:settings');
};
