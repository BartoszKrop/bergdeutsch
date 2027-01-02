'use strict';
/* Słówka: lista talii, tematy, jedna talia */
/* ================= SŁÓWKA ================= */
const wordRow=w=>`<li><div>${say(w.de||w.pl)}<span><b class="${gender(w.de)}">${esc(w.de||'(uzupełnij)')}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<br><span class="wpl">${esc(w.pl||'(brak tłumaczenia)')}</span>${w.ex?`<small>${tap(w.ex.replace(/[\[\]]/g,''))}</small>`:''}</span></div>
 ${w.deck==='my'?`<span class="acts own"><button class="mini" data-edit="${esc(w.id)}" aria-label="Popraw ${esc(w.de||w.pl)}" title="Popraw">${svgIc('edit')}</button><button class="mini" data-del="${esc(w.id)}" aria-label="Usuń ${esc(w.de||w.pl)}" title="Usuń">×</button></span>`:`<span class="acts"><button class="mini star ${wMoich(w.de)?'on':''}" aria-pressed="${wMoich(w.de)}" data-star="${esc(w.id)}" title="${wMoich(w.de)?'Usuń z moich':'Dodaj do moich'}" aria-label="W moich słówkach: ${esc(w.de)}">${svgIc('star')}</button><button class="mini" data-rep="${esc(w.id)}" title="Zgłoś błąd w tym słówku" aria-label="Zgłoś błąd: ${esc(w.de)}">${svgIc('flag')}</button></span>`}</li>`;
const gender=de=>/^der /.test(de)?'g-m':/^die /.test(de)?'g-f':/^das /.test(de)?'g-n':'';
// @@DECK-LIST: ekran Słówka: Powtórki, Nowe, foldery, wejście do tematów, Szukaj; tematy (@@TEMATY): „W trakcie”, potem zwinięte grupy (pole talii `grupa`)
const DECK_GROUPS=[['podstawy','Podstawy według kategorii'],['zycie','Życie codzienne'],['gory','Góry i podróże'],['studia','Studia'],['zwroty','Wypełniacze i zwroty'],['sgh','SGH'],['','Inne']];
const openGroups=new Set();
const deckRow=(d,ws)=>{ const k=ws.filter(w=>S.srs[w.id]?.ivl>=7).length;
  return `<a class="deck" href="#/slowka/${d.id}">${tileIcon('#/slowka/'+d.id)}<span>${esc(d.name)}</span><small>${ws.length}</small><div class="bar"><i style="width:${ws.length?k/ws.length*100:0}%"></i></div></a>`; };
const talie=()=>{
  const by={}; allWords().forEach(w=>(by[w.deck]||=[]).push(w));
  const p=pile(), all=DECKS(), inne=all.filter(d=>d.id.startsWith('p:')), moje=all.filter(d=>d.id.startsWith('f:')), decks=all.filter(d=>d.id!=='my'&&!/^[fp]:/.test(d.id)&&BIZ_DECKS.has(d.id)===(p==='biz')).map(d=>[d,by[d.id]||[]]);
  const busy=decks.filter(([,ws])=>ws.some(w=>S.srs[w.id])&&ws.some(w=>!(S.srs[w.id]?.ivl>=21)));
  return {p,all,inne,moje,decks,busy};
};
/* @@TEMATY: gotowe talie na osobnym ekranie (#/slowka/tematy), żeby ekran Słówka był krótki */
const vTematy=()=>{
  const {p,inne,decks,busy}=talie();
  view.innerHTML=head(p==='biz'?'Talie biznesowe':'Gotowe tematy','Pasek pokazuje, ile słówek już umiesz.','slowka')+
  (busy.length&&p!=='biz'?`<h2 class="deckh">W trakcie</h2><div class="list decks">${busy.map(([d,ws])=>deckRow(d,ws)).join('')}</div>`:'')+
  (p==='biz'?`<h2 class="deckh">Talie biznesowe</h2><div class="list decks">${decks.map(([d,ws])=>deckRow(d,ws)).join('')}</div>`:DECK_GROUPS.map(([g,name])=>{ const list=decks.filter(([d])=>(d.grupa||'')===g);
    return list.length?`<details class="card deckgroup" data-g="${g}" ${openGroups.has(g)?'open':''}><summary>${name} <small>${list.length}</small></summary><div class="decks">${list.map(([d,ws])=>deckRow(d,ws)).join('')}</div></details>`:''; }).join(''));
  if(inne.length) view.insertAdjacentHTML('beforeend',`<h2 class="deckh">Słówka innych</h2><p class="muted">Osobno od Twoich. Gwiazdka przy słówku kopiuje je do Twoich.</p><div class="list decks">${inne.map(d=>deckRow(d,deckWords(d.id))).join('')}</div>`);
  CHMURA.pobierzCudze().then(zmiana=>{ if(zmiana&&/^#\/slowka(\/tematy)?$/.test(location.hash)&&!$('#q')?.value) route(); }).catch(()=>{});
  $$('.deckgroup').forEach(x=>x.ontoggle=()=>x.open?openGroups.add(x.dataset.g):openGroups.delete(x.dataset.g));
};
const vSlowka=(id)=>{
  if(id==='tematy') return vTematy();
  if(id) return vDeck(id);
  const {p,all,inne,moje,decks,busy}=talie();
  view.innerHTML=head('Słówka','Kolor rzeczownika to rodzaj: <span class="g-m">der</span>, <span class="g-f">die</span>, <span class="g-n">das</span>.')+
  (due=>`<section class="card lead powt"><h2>${due?`Do powtórki: ${Math.min(due,dueSize())}${due>dueSize()?` <small>zaległe ${due}</small>`:''}`:'Powtórki zrobione'}</h2><p>${due?'Najpierw te, które najłatwiej uciekną.':'Możesz wziąć nowe słówka.'}</p>
  <div class="row decktop">${due?`<a class="btn primary" href="#/fiszki/due">Powtarzaj</a>`:''}<a class="btn ${due?'':'primary'}" href="#/fiszki/new">Nowe słówka</a></div></section>`)(dueWords().length)+`
  <h2 class="deckh">Moje foldery</h2><div class="teczki">${[{id:'my',name:'Moje słówka'},...moje].map((d,i)=>`<a class="teczka t${d.id==='my'?0:folderKol(d.id.slice(2))}" href="#/slowka/${esc(d.id)}">${svgIc('folder')}<b>${esc(d.name)}</b><span>${ileCzego(deckWords(d.id).length,['słówko','słówka','słówek'])}</span></a>`).join('')}<button class="teczka nowa" id="newf">+ Nowy folder</button></div><button type="button" class="linklike" id="zlinku">Mam link do fiszek</button>
`+
  `<div class="wejscia"><a class="btn" href="#/wieczor">${icon(KSIEZYC)}Tryb wieczorny</a><button type="button" class="btn" id="jakw">${icon('M4 8h9M17 8h3M4 16h3M11 16h9M15 5.5v5M9 13.5v5')}Jak się uczyć</button></div>
  <div class="list"><a class="tile" href="#/slowka/tematy"><span class="ti">${svgIc('cards')}</span><div><h3>${p==='biz'?'Talie biznesowe':'Gotowe tematy'}</h3><p>${ileCzego(decks.length,['temat','tematy','tematów'])}${busy.length?`, w trakcie ${busy.length}`:''}${inne.length?' · słówka innych':''}</p></div></a></div>
  <input id="q" class="search" placeholder="Szukaj po polsku lub niemiecku…" aria-label="Szukaj"><ul class="words" id="found"></ul>`;
  CHMURA.pobierzCudze().then(zmiana=>{ if(zmiana&&/^#\/slowka(\/tematy)?$/.test(location.hash)&&!$('#q')?.value) route(); }).catch(()=>{});
  $('#jakw').onclick=()=>jakSieUczyc();
  $('#zlinku').onclick=()=>wklejLinkFiszek();
  $('#newf').onclick=()=>nowyFolder(f=>{ S.folder=f; save(); go('slowka/f:'+f); });
  $('#q').oninput=e=>{const q=fold(e.target.value.trim());
    $('#found').innerHTML= q.length<2?'':allWords().filter(w=>inPile(w)&&fold(w.de+' '+w.pl).includes(q)).slice(0,30).map(wordRow).join('')||`<li>Nic nie ma. <a href="#/dodaj/${encodeURIComponent(e.target.value.trim())}">Dodaj „${esc(e.target.value.trim())}”</a></li>`;};
};
const vDeck=id=>{
  const d=DECKS().find(x=>x.id===id); if(!d) return go('slowka');
  const ws=deckWords(id), f=id.startsWith('f:')?id.slice(2):'', moja=id==='my'||!!f;
  /* @@FOLDER-AKCJE: duży „Fiszki”, równa siatka ćwiczeń, mały rząd dodawania; rzadkie rzeczy pod „…” */
  const niepelne=moja?ws.filter(w=>!w.de||!w.pl):[], pusty=moja&&!ws.length;
  const menu=`<details class="menu-more"><summary class="btn" aria-label="Więcej">…</summary><div>${moja&&ws.length?'<button class="btn" id="zazn">Zaznacz</button><button class="btn" id="udost">Udostępnij fiszki</button>':''}${f&&ws.length?'<button class="btn" id="zmoich">Wybierz z moich</button>':''}<button class="btn" id="qz">Kopiuj do Quizleta</button>${f?'<button class="btn" id="edf">Zmień nazwę i kolor</button><button class="btn" id="delf">Usuń folder</button>':''}</div></details>`;
  view.innerHTML=head(d.name, ileCzego(ws.length,['słówko','słówka','słówek']),moja?'slowka':'slowka/tematy')+
  (ws.length?`<div class="fakcje"><a class="btn primary" href="#/fiszki/${id}">${svgIc('cards')}Fiszki</a>${[['cwicz/luki','gap','Luki'],['cwicz/pary','pairs','Pary'],['cwicz/pisz','pen','Pisanie'],['sprawdz','bolt','Gra']].map(([h,i,n])=>`<a class="btn" href="#/${h}/${id}">${svgIc(i)}${n}</a>`).join('')}</div>`:'')+
  (moja?`<div class="fdodaj"><a class="btn${pusty?' primary':''}" href="#/dodaj" id="szybko">+ Dodaj słówka</a><button type="button" class="btn" id="quizlet">Wklej z Quizleta</button>${menu}</div>${f&&pusty?'<button type="button" class="btn wide" id="zmoich">Wybierz z moich</button>':''}`:`<div class="fdodaj sam">${menu}</div>`)+
  (niepelne.length?`<p class="niepelne">${niepelne.every(w=>w.de)?niepelne.length+' bez tłumaczenia':ileCzego(niepelne.length,['niepełne słówko','niepełne słówka','niepełnych słówek'])} · <button type="button" class="linklike" id="uzup">uzupełnij</button> · <button type="button" class="linklike" id="ask">skopiuj dla Claude</button></p>`:'')+
  `<ul class="words" id="talia"></ul>`;
  const wiecej=$('.menu-more',view); wiecej.addEventListener('click',e=>{ if(e.target.closest('button')) wiecej.open=false; });
  listaSlowek($('#talia'),ws,f?'Ten folder jest jeszcze pusty.':'Pusto. Kliknij dowolne niemieckie słowo w apce, żeby je tu dodać.'); if(moja&&ws.length) zaznaczanie(ws);
  $('#qz').onclick=()=>{ const t=ws.filter(w=>w.de&&w.pl).map(w=>w.de+'\t'+w.pl).join('\n');
    if(!t) return toast('Ta talia jest pusta.');
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Skopiowane. W Quizlecie: Utwórz → Importuj i wklej.'),()=>prompt('Skopiuj:',t)); };
  if($('#udost')) $('#udost').onclick=()=>udostepnijFiszki(d.name,ws);
  if($('#zmoich')) $('#zmoich').onclick=()=>zMoich(f,()=>route());
  if($('#edf')) $('#edf').onclick=()=>nowyFolder(()=>route(),S.folders.find(x=>x.id===f));
  if($('#delf')) $('#delf').onclick=()=>{ if(confirm(`Usunąć folder „${d.name}”? Słówka zostaną w Moich słówkach.`)){ removeFolder(f); go('slowka'); } };
  if($('#szybko')) $('#szybko').onclick=()=>{ S.folder=f; save(); };
  if($('#quizlet')) $('#quizlet').onclick=()=>{ S.folder=f; save(); wklejZestaw(); };
  if(!niepelne.length) return;
  $('#ask').onclick=()=>copy('Uzupełnij te słówka (rodzajnik, tłumaczenie, przykład). Odpowiedz liniami "niemiecki = polski":\n'+niepelne.map(w=>(w.de||'?')+' = '+(w.pl||'?')).join('\n'));
  /* po kolei: zapis otwiera następne niepełne */
  const uzupelnij=()=>{ const w=ws.map(x=>S.custom.find(y=>y.id===x.id)||x).find(x=>S.custom.includes(x)&&(!x.de||!x.pl)); if(!w) return;
    const a=arkusz('Uzupełnij słówko',EDYCJA.html(w)), form=$('form',a.el); (w.de?form.pl:form.de).focus(); $('[data-anuluj]',form).onclick=()=>a.zamknij();
    form.onsubmit=e=>{ e.preventDefault(); if(!form.isConnected) return; const n=EDYCJA.zapisz(form); a.zamknij(true); const y=scrollY; route(); scrollTo(0,y); window.syncPush&&syncPush(); if(n?.de&&n.pl) toast('Uzupełnione.'); }; };
  $('#uzup').onclick=uzupelnij;
};
/* menu „…” zamyka się też dotknięciem obok */
document.addEventListener('click',e=>$$('details.menu-more:not(.exmenu)[open]').forEach(d=>{ if(!d.contains(e.target)) d.open=false; }));
