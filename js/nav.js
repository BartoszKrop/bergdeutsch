'use strict';
/* ---------- nawigacja: 5 zakładek na telefonie, pełna lista w grupach na komputerze ---------- */
(()=>{
  const ITEMS={}; Object.entries({
    start:['Start','M3 11l9-8 9 8v10h-6v-6H9v6H3z'],
    slowka:['Słówka','M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm2 5h10M7 12h10M7 16h6'],
    tlumacz:['Tłumaczenia','M3 5h10M8 3v2M11 5c-1 5-4 8-8 10M5 9c1 3 4 5 7 6M13 21l4-10 4 10M14.5 18h5'],
    cwicz:['Ćwiczenia','M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10'],
    sytuacje:['Sytuacje','M4 4h16v12H9l-5 4z'],
    gramatyka:['Gramatyka','M4 5c3-2 6-1 8 1 2-2 5-3 8-1v14c-3-2-6-1-8 1-2-2-5-3-8-1zM12 6v14'],
    regio:['Slang i dialekty','M13 2L4 14h7l-1 8 9-12h-7z'],
    plan:['Plan i cele','M5 21V4h11l-1.5 4L16 12H5'],
    wiecej:['Ustawienia','M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'],
    mowienie:['Mówienie','M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3'],
    sluchanie:['Słuchanie','M4 14v-2a8 8 0 0116 0v2M4 14h4v6H4zM16 14h4v6h-4z'],
    slabe:['Słabe punkty','M12 3l10 17H2zM12 10v4M12 17v.5'],
    szukaj:['Szukaj','M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5'],
    tydzien:['Tydzień','M5 5h14v15H5zM5 10h14M9 3v4M15 3v4'],
    wyniki:['Wyniki','M4 20V10M10 20V4M16 20v-7M22 20H2'],
    gry:['Gry','M7 8h10a4 4 0 014 4v3a3 3 0 01-5 2l-1-1H9l-1 1a3 3 0 01-5-2v-3a4 4 0 014-4zM8 11v3M6.5 12.5h3M16 12h.01'],
    liczby:['Liczby i ceny','M5 9h14M5 15h14M10 3L8 21M16 3l-2 18'],
    biznes:['SGH i biznes','M4 8h16v11H4zM9 8V5h6v3M4 13h16'],
    dyktando:['Dyktando','M4 20h16M6 16l10-10 3 3-10 10H6z'],
    rozumienie:['Rozumienie','M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17v.5'],
    wymowa:['Wymowa','M8 9v6M12 5v14M16 8v8M4 11v2M20 11v2'],
    namiejscu:['Na miejscu','M12 21s7-6.5 7-11.5a7 7 0 10-14 0C5 14.500 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z'],
    sghstart:['Start','M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
    ustna:['Ustna','M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3'],
    pisemna:['Pisemna','M4 20h16M6 16l10-10 3 3-10 10H6z'],
    radio:['Radio','M4 9h16v11H4zM7 9l10-5M8 14h.01M12 13h5M12 16h5'],
    slucha:['Słuchanie','M4 14v-2a8 8 0 0116 0v2M4 14h4v6H4zM16 14h4v6h-4z'],
    dodaj:['Dodaj','M12 6v12M6 12h12'],
    egzamin:['Egzamin','M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5'],
    mow:['Mów','M4 4h16v12H9l-5 4z'],
    artykuly:['Artykuły','M5 4h14v16H5zM8 8h8M8 12h8M8 16h5'],
    historia:['Historia','M6 3h12v18l-6-4-6 4z']
  }).forEach(([id,[name,d]])=>ITEMS[id]={name, svg:icon(d)});

  const GROUPS={
    ucz:{name:'Ucz się', sub:'Słówka, zdania i rozmowa.', svg:icon('M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5'),
      parts:[['Słowa',['slowka','slabe','regio']],['Zdania',['tlumacz','cwicz','artykuly']],['Rozmowa',['mow']]], items:{
      gramatyka:'Zasady z kolorami i quizem', slowka:'Fiszki i Twoje słówka', mow:'Rozmowa, słuchanie i wymowa', tlumacz:'Zdania z polskiego na niemiecki', cwicz:'Szyk, rodzajniki i inne', artykuly:'Czytanie, słuchanie i pytania',
      slabe:'To, co szło źle', regio:'Slang, Austria i Szwajcaria: lista i ćwiczenia'}},
    mow:{name:'Mów', sub:'Rozmowa, słuchanie i wymowa.', svg:ITEMS.sytuacje.svg,
      parts:[['Rozmowa',['sytuacje','historia','namiejscu']],['Słuchanie',['sluchanie','radio','dyktando','rozumienie','liczby']],['Wymowa',['wymowa','mowienie']]], items:{
      historia:'Semestr w odcinkach', namiejscu:'Misje, usłyszane, dziennik', sytuacje:'Zwroty, dialogi i ćwiczenia na każdą okazję', mowienie:'Mów na głos',
      sluchanie:'Tryb słuchawek', radio:'Nowe audycje Deutschlandfunk', dyktando:'Zapisz, co słyszysz', rozumienie:'O czym była rozmowa', wymowa:'Ocena, powtarzanie, pytania', liczby:'Ceny i liczby ze słuchu'}},
    profil:{name:'Profil', sub:'Postępy, plan i ustawienia.', svg:icon('M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6'), items:{
      wyniki:'Wykres słówek, seria i ranking', tydzien:'Podsumowanie i cel', plan:'Cele na 1 lutego', wiecej:'Kopia, profile, motyw'}}
  };
  // tryb nauki: zakładki zależą od wyboru „Ogólny niemiecki” albo „SGH”
  const TABS_BY={ogolny:['start','ucz','dodaj','gramatyka','gry'], sgh:['sghstart','slowka','dodaj','gramatyka','ucz']};
  const tabs=()=>TABS_BY[S.mode==='sgh'?'sgh':'ogolny'];
  /* „Mów” leży w „Ucz się”, części egzaminu na Starcie trybu SGH */
  const EGZ=['ustna','pisemna','slucha'], wMow=id=>id==='mow'||id in GROUPS.mow.items;
  const groupOf=id=>tabs().includes(id)?id:EGZ.includes(id)||id==='egzamin'?'sghstart':wMow(id)?'ucz':tabs().find(t=>GROUPS[t]?.items[id]) || id;
  // pozycja, która w tym trybie jest osobną zakładką, nie powtarza się w grupie
  const itemsOf=g=>Object.entries(GROUPS[g].items).filter(([id])=>!tabs().includes(id)&&!(S.mode==='sgh'&&['wyniki','tydzien','plan','artykuly'].includes(id)));

  const link=(id,cls,x=GROUPS[id]||ITEMS[id])=>`<a href="#/${id}" data-id="${id}" class="${cls}">${x.svg}<span>${x.name}</span></a>`;
  // telefon: same zakładki; komputer: zakładki, a na stronie z działu także jego zawartość pod zakładką (.side.open, ustawia mark), na końcu Profil
  const boczne=g=>itemsOf(g).map(([id])=>link(id,'side').replace('<a ',`<a data-g="${g}" `)).join('');
  const buildNav=()=>{ $('#nav').innerHTML = tabs().map(t=>link(t,GROUPS[t]?'tab':'tab both')+(GROUPS[t]?boczne(t)+(t==='ucz'?boczne('mow'):''):'')).join('')+link('profil','tab desk')+boczne('profil'); };
  buildNav();

  const menu=list=>`<div class="menu">${list.map(([id,d])=>
    `<a class="card tile" href="#/${id}">${ITEMS[id].svg}<div><h3>${ITEMS[id].name}</h3><p>${d}</p></div>${id==='slowka'&&dueWords().length?`<em class="ile" aria-label="do powtórki">${Math.min(dueWords().length,dueSize())}</em>`:''}</a>`).join('')}</div>`;
  for(const [g,x] of Object.entries(GROUPS)) ROUTES[g]=()=>{
    const all=itemsOf(g), cicho=g==='mow'?all.map(([id])=>id).filter(id=>!wolno(CISZA.trasy[id])):[], parts0=g==='ucz'&&S.mode==='sgh'?[['Biznesowe',['slowka','cwicz','slabe']],['Z codziennego niemieckiego',['tlumacz','mow','regio']]]:x.parts,
      /* wyłączone słuchanie lub mówienie: kafle na dole, nadal do otwarcia */
      parts=cicho.length?[...parts0.map(([n,ids])=>[n,ids.filter(id=>!cicho.includes(id))]).filter(([,ids])=>ids.length),['Wyłączone teraz',cicho]]:parts0;
    view.innerHTML=head(x.name,g==='profil'&&S.mode==='sgh'?'Tryb nauki i ustawienia.':x.sub)+(parts
      ? `<div class="dzialy">${parts.map(([name,ids])=>`<section><h2 class="menuh">${name}</h2>${menu(ids.map(id=>all.find(a=>a[0]===id)).filter(Boolean))}</section>`).join('')}</div>`
      : menu(all));
    /* gry w trybie biznesowym: z „Ucz się” (nie są zakładką), ten sam ekran co w codziennym */
    if(g==='ucz'&&S.mode==='sgh') view.querySelector('.dzialy').insertAdjacentHTML('beforeend',`<section><h2 class="menuh">Gry</h2><div class="menu"><a class="card tile" href="#/gry">${tileIcon('#/gry')}<div><h3>Gry</h3><p>Solo, na jednym telefonie albo przez internet</p></div></a></div></section>`);
  };

  // profil: kółko z pierwszą literą imienia w prawym górnym rogu
  $('#top .hud').insertAdjacentHTML('beforeend',`<a href="#/profil" id="avatar" aria-label="Profil: ${esc(ME?.name||'')}" title="Profil">${esc((ME?.name||'?').trim().charAt(0).toUpperCase())}</a>`);
  $('#avatar').innerHTML=`<span>${$('#avatar').textContent}</span>`;
  $('#avatar').onclick=e=>{ if(freeMode()||e.ctrlKey||e.metaKey) return; e.preventDefault(); const n=S.days[today()]||0, zost=S.goal-n, s=streak();
    arkusz(ME?.name||'Profil',`<div class="dzienk"><div class="kolko ${zost>0?'':'pelne'}" style="--p:${Math.min(100,n/S.goal*100)}%"><b>${n}</b><small>z ${S.goal}</small></div><div><p>${zost>0?`Do dzisiejszego celu: ${ileCzego(zost,['odpowiedź','odpowiedzi','odpowiedzi'])}.`:'Dzisiejszy cel zrobiony.'}</p><p class="muted">${s?`Seria: ${ileCzego(s,['dzień','dni','dni'])}, rekord ${bestStreak()}.`:'Seria ruszy, gdy zrobisz cel.'}<br>W głowie: ${ileCzego(inHead(),['słówko','słówka','słówek'])}.</p></div></div>
      <div class="list">${tile('#/wyniki','Wyniki','Wykres słówek, kalendarz, ranking')}${tile('#/profil','Profil','Ustawienia, plan i tryb nauki')}</div>`); };
  updateChrome();
  // lupa w górnym pasku
  $('#top .hud').insertAdjacentHTML('beforeend',`<a href="#/szukaj" id="find" aria-label="Szukaj" title="Szukaj">${ITEMS.szukaj.svg}</a>`);

  const mark=()=>{
    const name=(location.hash.slice(2).split('/')[0]||'start').replace('fiszki','slowka').replace('sprawdz','slowka').replace('sprint','gry').replace(/^(randka|dialogi|sym|rozmowki|rozmowa)$/,'sytuacje');
    const gameIds=['laczenie','pojedynek','bomba','przetrwanie'];
    const PART_OF={auto:'ustna',prasa:'ustna',tematy:'ustna',tlum:'ustna',sluch:'slucha',nagr:'slucha',slownik:'sghstart',slowka:'sghstart',zdania:'sghstart',czasowniki:'sghstart',tabele:'sghstart',teksty:'sghstart'};
    let id=gameIds.includes(name)?'gry':name==='razem'?(S.mode!=='sgh'?'gry':/razem\/(egzamin|nowy\/zestaw)/.test(location.hash)?'sghstart':'ucz'):name==='test'?'start':name==='biznes'&&S.mode==='sgh'?(PART_OF[location.hash.split('/')[3]]||'pisemna'):name==='start'&&S.mode==='sgh'?'sghstart':name==='radio'&&S.mode==='sgh'?'slucha':name;
    const dzialGry=S.mode==='sgh'&&(id==='gry'||GAME_PAGES.includes(id)&&id!=='razem') /* egzamin testowy zostaje przy Starcie */; /* w biznesowym gry leżą w „Ucz się” */
    if(dzialGry) id='ucz';
    document.body.dataset.sec=S.mode==='sgh'?'sgh':wMow(id)?'mow':groupOf(id); /* kolor ikon działu, @@CSS-ICONS */
    $('#avatar')?.classList.toggle('on',id==='profil'||!!GROUPS.profil.items[id]);
    const dz=id==='profil'||GROUPS.profil.items[id]?'profil':groupOf(id);
    $$('#nav a').forEach(a=>{ a.classList.toggle('on', a.dataset.id===(a.classList.contains('tab')?dz:id)); if(a.dataset.g) a.classList.toggle('open',wMow(id)?a.dataset.g==='mow'&&id!=='mow':a.dataset.g===dz&&id!==dz); });
  };
  on('routed',mark);
  /* @@PASEK-RUCH: plama jedzie pod aktywną zakładkę (przy „Dodaj” znika), a przy przewijaniu w dół pasek zjeżdża */
  const plama=()=>{ const n=$('#nav'), a=$('#nav a.tab.on'); if(!a||a.dataset.id==='dodaj') return n.style.setProperty('--po','0');
    n.style.setProperty('--px',a.offsetLeft+4+'px'); n.style.setProperty('--pw',a.offsetWidth-8+'px'); n.style.setProperty('--po','1'); };
  on('routed',plama); addEventListener('resize',plama);
  let byloY=0; addEventListener('scroll',()=>{ const y=Math.max(0,scrollY), d=y-byloY; if(Math.abs(d)<6) return; byloY=y;
    document.body.classList.toggle('nschowany',d>0&&y>80&&y+innerHeight<document.documentElement.scrollHeight-40); },{passive:true});
  on('route',()=>{ byloY=0; document.body.classList.remove('nschowany'); });

  /* „wróć” na każdym ekranie poza zakładkami dolnego paska; prowadzi do działu, w którym ekran leży */
  const home=()=>S.mode==='sgh'?'sghstart':'start';
  const GAME_PAGES=['razem','laczenie','pojedynek','bomba','przetrwanie','sprint','wyscig','tabu','czolo','liczby1v1','kategorie','pary1v1','wisielec','turniej','kto'];
  function parentOf(name){
    const g=Object.keys(GROUPS).find(g=>name in GROUPS[g].items);
    if(g) return g;
    if(GAME_PAGES.includes(name)) return 'gry';
    if(name==='gry'&&S.mode==='sgh') return 'ucz';
    if(name==='fiszki'||name==='sprawdz') return 'slowka';
    if(['randka','dialogi','sym','rozmowa'].includes(name)) return 'sytuacje';
    return home();
  }
  function ensureBack(){
    const [name='start',...args]=location.hash.slice(2).split('/');
    const n=name||'start';
    if(tabs().includes(n)||(n==='start'&&S.mode!=='sgh')||(n==='biznes'&&args.length)) return;
    const ph=view.querySelector('.ph'); if(!ph) return;
    const to=args.length?n:parentOf(n), a=ph.querySelector('.back');
    if(!a) ph.insertAdjacentHTML('afterbegin',`<a class="back" href="#/${to}">← wróć</a>`);
    else if(!args.length && a.getAttribute('href')==='#/start') a.setAttribute('href','#/'+to);
  }
  on('routed',ensureBack);
  /* pasek systemowy telefonu w kolorze góry ekranu */
  on('routed',()=>{ const t=$('#top'), k=getComputedStyle(t.offsetParent||t.offsetHeight?t:document.body).backgroundColor; if(k&&!/, 0\)/.test(k)) document.querySelector('meta[name=theme-color]').content=k; });
  new MutationObserver(ensureBack).observe(view,{childList:true});

  /* @@TRYB: wybór trybu pokazuje się raz po wejściu na profil, potem przełącznik Normal/Business w lewym górnym rogu (#msw) */
  const MODES={ogolny:'Codzienny',sgh:'Biznesowy'};
  function applyMode(){
    const sgh=S.mode==='sgh'; document.body.dataset.mode=sgh?'sgh':'ogolny'; applyTheme();
    $('#msw').dataset.on=sgh?'sgh':'ogolny'; $$('#msw [data-tryb]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.tryb==='sgh')===sgh));
    document.title=sgh?'Wirtschaftsdeutsch SGH':'Bergdeutsch';
  }
  window.applyMode=applyMode;
  /* przełącznik trybu: na początku ekranu Profil, żeby nie zabierał miejsca w górnym pasku */
  const profil=ROUTES.profil;
  ROUTES.profil=()=>{ profil();
    view.querySelector('.ph').insertAdjacentHTML('afterend',`<button id="modechip" class="btn wide" aria-label="Przełącz na tryb ${MODES[drugi()]}">Przełącz na ${MODES[drugi()]} ⇄</button>`);
    $('#modechip').onclick=przelacz; };
  function pickLevel(then){
    const box=document.createElement('div'); box.id='login'; document.body.append(box);
    box.innerHTML=hej('Który egzamin?','Ustawisz to raz. Zmiana: Ustawienia → Tryb nauki.',`
      <button class="btn wide" data-lv="lic">Licencjat</button><button class="btn wide" data-lv="mgr">Magisterka</button>`);
    box.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{ S.sghLv=b.dataset.lv; save(); box.remove(); then(); });
  }
  /* tryby są dwa, więc przełącznik od razu wybiera ten drugi; okno wyboru tylko przy pierwszym wejściu na profil */
  function ustawTryb(m){
    if(m==='sgh'&&!S.sghLv) return pickLevel(()=>ustawTryb(m));
    S.mode=m; save(); buildNav(); applyMode(); mark(); /* zaproszenie z linku zostaje na ekranie także po pierwszym wyborze trybu */ if(!/^#\/(fiszki-od|razem)\//.test(location.hash)) location.hash=m==='sgh'?'#/sghstart':'#/start'; route(); }
  const drugi=()=>S.mode==='sgh'?'ogolny':'sgh', przelacz=()=>{ ustawTryb(drugi()); if(!$('#login')) toast('Tryb: '+MODES[S.mode]); };
  function pickMode(first){
    const box=document.createElement('div'); box.id='login'; document.body.append(box);
    box.innerHTML=hej('Czego się uczysz?','Zmienisz to w każdej chwili przełącznikiem w lewym górnym rogu.',`
      <button class="btn wide ${S.mode==='ogolny'?'primary':''}" data-m="ogolny">Niemiecki codzienny<br><small>rozmowa, słówka, życie na miejscu</small></button>
      <button class="btn wide ${S.mode==='sgh'?'primary':''}" data-m="sgh">Niemiecki biznesowy (SGH)<br><small>egzamin z niemieckiego, Wirtschaftsdeutsch</small></button>
      ${first?'':'<button class="btn wide" id="mclose">Zamknij</button>'}`);
    const done=m=>{ box.remove(); if(m) ustawTryb(m); };
    box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>done(b.dataset.m));
    const c=box.querySelector('#mclose'); if(c) c.onclick=()=>done(null);
  }
  on('render:settings',()=>view.querySelector('.ph').insertAdjacentHTML('afterend',`<section class="card"><h2>Tryb nauki</h2><p class="muted">Teraz: ${S.mode==='sgh'?'niemiecki biznesowy (SGH)':'niemiecki codzienny'}.</p><button class="btn primary" id="modebtn">Przełącz na ${MODES[drugi()]}</button>
    ${S.mode==='sgh'?`<h3>Egzamin</h3><div class="seg" id="lvseg"><button data-lv="lic" class="${S.sghLv!=='mgr'?'on':''}">Licencjat</button><button data-lv="mgr" class="${S.sghLv==='mgr'?'on':''}">Magisterka</button></div>`:''}</section>`));
  document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#lvseg [data-lv]'); if(!b) return;
    S.sghLv=b.dataset.lv; save(); $$('#lvseg button').forEach(x=>x.classList.toggle('on',x===b)); toast('Ustawione: '+(S.sghLv==='mgr'?'magisterka':'licencjat')); });
  document.addEventListener('click',e=>{ if(e.target.id==='modebtn'||e.target.id==='modeback') przelacz(); });
  $$('#msw [data-tryb]').forEach(b=>b.onclick=()=>{ if(b.dataset.tryb!==(S.mode==='sgh'?'sgh':'ogolny')) ustawTryb(b.dataset.tryb); });
  applyMode(); mark();
  // w trybie SGH „Start” prowadzi do własnego startu
  on('route',name=>{ if(S.mode==='sgh' && (!name||name==='start')) location.replace('#/sghstart'); });
  if(ME && !S.mode) document.addEventListener('DOMContentLoaded',()=>pickMode(true));
  window.pickMode=pickMode;
})();
