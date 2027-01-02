'use strict';
/* Dodawanie słówek, ekran: #/dodaj i arkusz „+”, pole z podpowiedziami, karty do zatwierdzenia, lista. Silnik (szukanie, zapis) jest w js/dodaj-silnik.js. */
(()=>{
  const D=window.DODAJ, {info,queue,brak,tkniete,poId,wlasne,wstaw,zApki,dopisz,dodajWynik,naPotem,podpowiedzMT,zListy,pump,para,wpisz,enqueue,naGore,folder,edycjaHTML,zapiszEdycje}=D; let ile=30, edyt='';
  const wiersz=w=>{ const i=info.get(w.id)||{}, id=esc(w.id);
    if(edyt===w.id) return `<li class="dw">${edycjaHTML(w)}</li>`;
    return `<li class="dw"><button class="dtxt" data-edytuj="${id}" aria-label="Popraw: ${esc(w.de)}"><b lang="de" class="${gender(w.de)}">${esc(w.de)}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<span>${w.pl?esc(w.pl):'bez tłumaczenia'}</span>${w.syn?.length?`<small lang="de">podobne: ${esc(w.syn.slice(0,3).join(', '))}</small>`:''}${i.note||w.u?`<small>${esc(i.note||'tłumaczenie maszynowe')}</small>`:''}</button><button class="dx" data-usun="${id}" aria-label="Usuń ${esc(w.de)}">×</button>
      ${i.mt&&!w.pl?`<div class="dalt"><small>Podpowiedź tłumacza:</small><button class="mini" data-mt="${id}">${esc(i.mt)}</button></div>`:''}${i.alts?.length?`<div class="dalt"><small>Chodziło o inne?</small>${i.alts.map((a,k)=>`<button class="mini" data-alt="${k}" data-id="${id}"><b lang="de" class="${gender(a.de)}">${esc(a.de)}</b>${a.pl?' '+esc(a.pl):''}</button>`).join('')}</div>`:''}</li>`; };
  function draw(){
    const b=$('#dbrak'), ul=$('#dlist'); if(!ul) return;
    /* @@KARTY (dawniej @@DODAJ-NIEZNANE): to, czego apka nie jest pewna. co: wybor (polskie słowo z kilkoma znaczeniami), literowka, polski (brak odpowiednika),
       znacz (słowo lub złożenie bez polskiego znaczenia), zwrot; bez co: nieznane słowo. Przerysowanie tylko gdy karty się zmienią, żeby nie gubić kursora. */
    const TL='to podpowiedź tłumacza. Sprawdź i zapisz.', LIM='dzienny limit tłumacza jest wyczerpany. ';
    const opis=x=>x.co==='wybor'?`<b>${esc(x.de)}</b> po niemiecku. Dotknij, żeby dodać:`
      :x.co==='polski'?`<b>${esc(x.de)}</b>: ${x.mde?'nie ma w słowniku, '+TL:x.siec===false?'brak połączenia ze słownikiem. Wpisz niemieckie słowo albo spróbuj później.':(x.limit?LIM:'nie znam odpowiednika. ')+'Wpisz niemieckie słowo.'}`
      :x.co==='znacz'?`<b lang="de" class="${gender(x.nde0)}">${esc(x.nde0)}</b>${x.plural?` <small>mn. ${esc(x.plural)}</small>`:''}${x.opis?`<br>${esc(x.opis)}`:''}<br>${x.mt?'Polskie znaczenie '+TL:(x.limit?'Dzienny limit tłumacza jest wyczerpany. ':'')+'Dopisz polskie znaczenie.'}`
      :x.co==='zwrot'?`<b lang="de">${esc(x.de)}</b>: ${x.mt?'nie ma w słowniku, '+TL:(x.limit?LIM:'nie ma w słowniku. ')+'Wpisz tłumaczenie.'}`
      :`<b ${x.polski?'':'lang="de"'}>${esc(x.de)}</b>: ${x.siec===false?'nie znam tego słowa, a słownik w internecie nie odpowiada.':'nie ma takiego słowa w słowniku.'}${x.sug.length&&!x.open?' Chodziło o:':''}`;
    const karty=brak.map((x,i)=>{ x.nde0??=x.nde||''; const sug=x.sug?.length&&(!x.open||x.co==='znacz')?`<div class="opts">${x.sug.map((s,k)=>`<button class="btn" data-fix="${esc(goly(s.de))}" data-k="${k}" data-i="${i}"><b lang="de" class="${gender(s.de)}">${esc(s.de)}</b>${s.pl?`<small>${esc(s.pl)}</small>`:''}</button>`).join('')}</div>`:'';
      return `<section class="card dnie${x.co?' dpol':''}"><p>${opis(x)}</p>${x.pol
      ?`<div class="opts">${x.pol.map((s,k)=>`<button class="btn" data-pol="${k}" data-i="${i}"><b lang="de" class="${gender(s.de)}">${esc(s.de)}</b>${s.opis||s.pl?`<small>${esc(s.opis||s.pl)}</small>`:''}</button>`).join('')}</div><div class="row"><button class="mini" data-pomin="${i}">${x.wziete?'Gotowe':'Pomiń'}</button></div>`:x.open
      ?`<form class="dedit dnowe" data-i="${i}"><input name="de" lang="de" aria-label="po niemiecku, z rodzajnikiem" placeholder="po niemiecku, z der / die / das" autocapitalize="off" autocorrect="off" spellcheck="false"><input name="pl" aria-label="tłumaczenie po polsku" placeholder="tłumaczenie po polsku"><div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-pomin="${i}">Anuluj</button></div></form>${sug?`<p class="muted">Chodziło o inne słowo?</p>${sug}`:''}`
      :`${sug}<div class="row"><button class="mini" data-mimo="${i}">Dodaj mimo to</button>${x.siec===false?`<button class="mini" data-potem="${i}">Sprawdź później</button>`:''}<button class="mini" data-pomin="${i}">Pomiń</button></div>`}</section>`; }).join('');
    if(b._karty!==karty){ b._karty=karty; b.innerHTML=karty; $$('.dnowe',b).forEach(f=>{ const x=brak[+f.dataset.i]; f.de.value=x.nde??x.de; f.pl.value=x.pl??x.mt??''; }); }
    const f=folder(), m=(f?deckWords('f:'+f):S.custom.filter(w=>w.deck==='my'&&inPile(w))).filter(w=>!D.przed||!D.przed.has(w.id)||tkniete.has(w.id)).reverse();
    if(!D.przed){ $('#dfold').innerHTML=[['','Wszystkie'],...S.folders.map(x=>[x.id,x.n])].map(([id,n])=>`<button type="button" class="mini ${id===f?'on':''}" data-f="${id}" aria-pressed="${id===f}">${id?`<i class="kropka t${folderKol(id)}"></i>`:''}${esc(n)}</button>`).join('')+'<button type="button" class="mini nowy" data-nowy>+ Nowy folder</button>';
    $('#dnazwa').textContent=f?'Folder '+folderName(f):'Twoje słówka';
    $('#dgdzie').innerHTML=f?`Nowe słówka trafią do tego folderu. <a href="#/slowka/f:${f}">Fiszki i ćwiczenia z folderu</a>`:m.length?'Dotknij słówka, żeby je poprawić. <a href="#/fiszki/my">Ćwicz swoje słówka</a>':''; }
    ul.innerHTML=[...queue,...(D.biezacy?[D.biezacy]:[])].filter(q=>q.nowe).slice(0,5).map(q=>`<li class="dw"><span class="dtxt"><b>${esc(q.zpl||q.de)}</b><span>szukam…</span></span></li>`).join('')+m.slice(0,ile).map(wiersz).join('')||`<li class="muted">${f?'Ten folder jest jeszcze pusty.':D.przed?'Po polsku albo po niemiecku. Zamkniesz i jesteś tam, gdzie byłeś.':'Tu pojawią się Twoje słówka.'}</li>`;
    if(D.przed) return; $('#dile').textContent=m.length; const wi=$('#dwiecej'); wi.hidden=m.length<=ile;
  }
  /* @@PODPOWIEDZI: lista pod polem w trakcie pisania. Dotknięcie dodaje i zostawia kursor w polu (klawiatura się nie chowa);
     na komputerze strzałki i Enter. Bez zaznaczenia Enter działa jak zwykłe „Dodaj”. */
  function podpowiedzi(inp,dodane){
    const ul=$('#dpod'), wArk=!!ul.closest('#ark'); let lista=[], ktory=-1, t=null;
    const skad=x=>{ const s=x.opis||(x.typ==='forma'&&x.jak?'forma: '+x.jak:x.lang==='pl'&&x.jak&&!low(x.pl).includes(low(x.jak))?'jak: '+x.jak:''); return s.length>70?s.slice(0,67).trim()+'…':s; };
    const mam=x=>S.custom.some(w=>low(w.de)===low(x.de));
    const zaznacz=k=>{ ktory=k; $$('li',ul).forEach((l,i)=>l.setAttribute('aria-selected',i===k)); if(k<0) inp.removeAttribute('aria-activedescendant'); else { inp.setAttribute('aria-activedescendant','dp'+k); ul.children[k]?.scrollIntoView({block:'nearest'}); } };
    const zamknij=()=>{ clearTimeout(t); lista=[]; zaznacz(-1); ul.hidden=true; ul._h=''; inp.setAttribute('aria-expanded','false'); };
    function pokaz(){
      const v=inp.value; if(!inp.isConnected) return;
      const w=v.trim().length<2||para(v)||/[,\n]/.test(v)?[]:PACZKA.podpowiedz(v); if(!w.length) return zamknij();
      lista=w.map(x=>zPaczki(x,x.wpis||v.trim()));
      const h=lista.map((x,i)=>`<li id="dp${i}" role="option" aria-selected="false" data-k="${i}"><span><b lang="de" class="${gender(x.de)}">${esc(x.de)}</b> ${esc(x.pl)}${x.plural?`<small>liczba mnoga: ${esc(x.plural)}</small>`:''}${skad(x)?`<small>${esc(skad(x))}</small>`:''}</span>${mam(x)?'<em>masz</em>':`<em class="dplus" aria-hidden="true">${svgIc('plus')}</em>`}</li>`).join('');
      if(ul._h!==h){ ul._h=h; ul.innerHTML=h; ul.scrollTop=0; } zaznacz(-1); const byl=ul.hidden; ul.hidden=false; inp.setAttribute('aria-expanded','true'); if(byl) miejsce(); else wysokosc();
    }
    /* lista ma się zmieścić nad klawiaturą i paskiem z umlautami: gdy brakuje miejsca, pole podjeżdża pod górny pasek */
    const dol=()=>{ const b=$('#umlbar'), kb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))||0; return innerHeight-kb-8; };
    const wysokosc=()=>{ if(wArk) return; ul.style.maxHeight=Math.max(104,dol()-ul.getBoundingClientRect().top)+'px'; };
    function miejsce(){ if(wArk) return; ul.style.maxHeight=''; if(ul.getBoundingClientRect().bottom>dol()&&innerWidth<960){ $('#dluz').style.height='60vh'; const g=$('#top'); scrollBy(0,inp.getBoundingClientRect().top-(g&&getComputedStyle(g).display!=='none'?g.getBoundingClientRect().bottom:0)-10); } wysokosc(); }
    const wez=k=>{ const x=lista[k]; if(!x) return; const v=inp.value.trim(); inp.value=''; zamknij(); dodajWynik(x,{wpisane:x.typ==='forma'?v:'',f:folder(),alts:[]}); inp.focus({preventScroll:true}); dodane(); };
    inp.oninput=()=>{ clearTimeout(t); t=setTimeout(()=>PACZKA.pelna?pokaz():PACZKA_PELNA().then(ok=>ok&&pokaz()),40); };
    inp.onkeydown=e=>{ if(ul.hidden||e.isComposing) return; if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const n=lista.length, d=e.key==='ArrowDown'?1:-1; zaznacz(ktory<0?(d>0?0:n-1):(ktory+d+n)%n); } else if(e.key==='Enter'&&ktory>=0){ e.preventDefault(); wez(ktory); } else if(e.key==='Escape'){ e.preventDefault(); zamknij(); } };
    /* lista zostaje po schowaniu klawiatury; znika po dodaniu, wyczyszczeniu pola, Esc albo dotknięciu czegoś innego na stronie */
    inp.onfocus=()=>{ if(inp.value.trim()&&ul.hidden) inp.oninput(); };
    const obok=e=>{ if(!inp.isConnected) return document.removeEventListener('click',obok); if(!wArk&&!e.target.closest('#dform,#umlbar')) zamknij(); }; document.addEventListener('click',obok);
    ul.onpointerdown=ul.onmousedown=e=>e.preventDefault();
    ul.onclick=e=>{ const l=e.target.closest('li'); if(l) wez(+l.dataset.k); };
    return zamknij;
  }
  const formularz=()=>`<form class="dform" id="dform" autocomplete="off"><input id="dde" lang="de" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="dpod" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="np. Hund, pies" aria-label="Słówko po niemiecku lub po polsku">${SR&&wolno('mowa')?'<button type="button" class="btn mikon" id="dmic" aria-label="Powiedz słówko po niemiecku"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>':''}<button class="btn primary">Dodaj</button><ul id="dpod" role="listbox" aria-label="Podpowiedzi" hidden></ul></form>`;
  /* @@Z-QUIZLETA: wklejZestaw() = ten sam ekran od razu z otwartym polem zestawu; strzałka wraca wtedy do folderu */
  let doZestawu=false;
  window.wklejZestaw=()=>{ doZestawu=true; go('dodaj'); };
  function page(start=''){
    edyt=''; ile=30; D.przed=null; const zq=doZestawu, wstecz=zq?'slowka/'+(folder()?'f:'+S.folder:'my'):''; doZestawu=false;
    view.innerHTML=head('Dodaj słówka',S.mode==='sgh'?'W dowolnej formie. Trafi do biznesowych.':'Po niemiecku albo po polsku, w dowolnej formie.',wstecz||(S.mode==='sgh'?'sghstart':'start'))+
      `<div class="foldery" id="dfold" role="group" aria-label="Folder"></div>${formularz()}
      <div id="dbrak"></div><h2 class="deckh"><span id="dnazwa">Twoje słówka</span> <small class="muted" id="dile"></small></h2><p class="muted dpod" id="dgdzie"></p>
      <ul class="words" id="dlist"></ul><button class="btn wide" id="dwiecej" hidden>Pokaż więcej</button>
      <details class="card" id="dzestaw"><summary>Wklej cały zestaw (np. z Quizleta)</summary><p class="muted">Jedna para albo jedno słówko w linii. Rozdzielenie (tabulator, średnik, = lub myślnik) i języki apka rozpozna sama.</p>
        <p class="muted">Z Quizleta: swój zestaw na quizlet.com → ⋯ → Eksportuj → Kopiuj tekst. <button type="button" class="linklike" id="dquiz">Dokładniej</button></p>
        <label>Która strona jest niemiecka<select id="dord"><option value="">rozpoznaj sam</option><option value="de">pierwsza</option><option value="pl">druga</option></select></label>
        <textarea id="dbulk" rows="6" placeholder="jedna para w linii"></textarea><button class="btn primary" id="dgo" type="button">Pokaż podgląd</button><div id="dpodgl"></div></details><div id="dluz"></div>`;
    zepnij(start);
    /* po tym, jak ekran dostanie swoje dodatki (js/dodatki4.js) */
    if(zq){ $('#dzestaw').open=true; $('#dbulk').focus({preventScroll:true}); setTimeout(()=>$('#dzestaw')?.scrollIntoView()); }
  }
  /* @@SZYBKO: „+” nad bieżącym ekranem (js/arkusz.js); ten sam formularz i te same karty co na #/dodaj */
  function szybko(){
    edyt=''; ile=30; D.przed=new Set(S.custom.map(w=>w.id)); tkniete.clear();
    const a=arkusz('Dodaj słówko',`${formularz()}<div class="arkl"><div id="dpodgl"></div><div id="dbrak"></div><ul class="words" id="dlist"></ul></div>`,
      {cls:'szybko',link:'<a class="mini" href="#/dodaj">Wszystkie</a>',po:trasa=>{ const n=tkniete.size||S.custom.some(w=>!D.przed?.has(w.id)); D.przed=null; if(n&&!trasa&&/^#\/slowka/.test(location.hash)&&!$('#zbar')){ const y=scrollY; route(); scrollTo(0,y); } }});
    zepnij(''); return a;
  }
  document.addEventListener('click',e=>{ const l=e.target.closest?.('#nav a[data-id=dodaj]'); if(!l||e.ctrlKey||e.metaKey||e.shiftKey||/^#\/dodaj/.test(location.hash)) return; e.preventDefault(); szybko(); });
  function zepnij(start){
    PACZKA_PELNA().then(ok=>{ WSPOLNE.pobierz(true);
      /* starsze słówka bez zdania: jedno szukanie w treści apki (z:2 = już szukane w obecnych źródłach) */
      if(ok){ const l=S.custom.filter(w=>w.de&&!w.ex&&!(w.z>1)); if(l.length){ l.forEach(w=>{ zApki(w); w.z=2; }); save(); } } }); const inp=$('#dde'); inp.focus();
    const zamknij=podpowiedzi(inp,()=>{ draw(); window.syncPush&&syncPush(); }); $('#dform .btn.primary').onpointerdown=e=>e.preventDefault();
    /* powiedziane słówko trafia do pola z podpowiedziami; dodaje je dopiero dotknięcie */
    const mik=$('#dmic'); if(mik) mik.onclick=()=>listen(t=>{ inp.value=t.replace(/[.!?]+$/,''); inp.oninput(); inp.focus({preventScroll:true}); });
    if(start){ inp.value=start; inp.oninput(); }
    /* wklejone kilka linii w zwykłe pole: od razu cały zestaw */
    const poZestawie=()=>{ if($('#dbulk')) $('#dbulk').value=''; draw(); if(!queue.length) window.syncPush&&syncPush(); };
    const podglad=(t,kier)=>{ if(!D.podglad($('#dpodgl'),t,kier,poZestawie)) return toast('Najpierw wklej zestaw'); $('#dpodgl').scrollIntoView({block:'nearest'}); };
    inp.onpaste=e=>{ const t=e.clipboardData?.getData('text')||''; if(!/\n/.test(t.trim())) return; e.preventDefault(); if($('#dzestaw')){ $('#dzestaw').open=true; $('#dbulk').value=t; } inp.blur(); podglad(t); };
    $('#dform').onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v) return; zamknij(); wpisz(v); inp.value=''; inp.focus({preventScroll:true}); draw(); };
    if(!D.przed){ $('#dquiz').onclick=()=>quizletPomoc();
      $('#dgo').onclick=()=>{ const t=$('#dbulk').value.trim(); if(/^\S*quizlet\.com\S*$/i.test(t)) return quizletPomoc(); podglad(t,$('#dord').value); }; }
    if(!D.przed) $('#dwiecej').onclick=()=>{ ile+=50; draw(); };
    if(!D.przed) $('#dfold').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if('nowy' in b.dataset) return nowyFolder(id=>{ S.folder=id; save(); ile=30; draw(); inp.focus(); }); if(!('f' in b.dataset)) return; S.folder=b.dataset.f; save(); ile=30; draw(); inp.focus(); };
    const pole=(x,n)=>{ const f=$$('.dnowe',$('#dbrak')).find(f=>brak[+f.dataset.i]===x); return f?.[n]; };
    $('#dbrak').onclick=e=>{ const b=e.target.closest('button'); if(!b||b.type==='submit'&&b.form) return; const i=+(b.dataset.i??b.dataset.mimo??b.dataset.potem??b.dataset.pomin), x=brak[i]; if(!x) return;
      if('mimo' in b.dataset){ x.open=true; if(x.polski){ x.nde=''; x.pl=x.de; } draw(); pole(x,x.polski?'de':'pl')?.focus();
        /* podpowiedź z tłumacza, tylko gdy pole nadal puste */
        if(!x.polski) podpowiedzMT(x.de).then(m=>{ x.mt=m.mt; const p=pole(x,'pl'); if(p&&!p.value) p.value=x.pl=m.mt; }); return; }
      if('pol' in b.dataset){ const [o]=x.pol.splice(+b.dataset.pol,1); x.wziete=true; const f=x.f; if(!x.pol.length) brak.splice(i,1); zListy(o,x.de,f); draw(); return; }
      brak.splice(i,1); if('potem' in b.dataset) naPotem(x.de,x.f); if(b.dataset.fix){ const s=x.sug[+b.dataset.k]; if(s?.title) dodajWynik({...s,note:''},{f:x.f,alts:[]}); else if(s) enqueue(s.de); window.syncPush&&syncPush(); } draw(); };
    $('#dbrak').oninput=e=>{ const f=e.target.form, x=f&&brak[+f.dataset.i]; if(x){ x.nde=f.de.value; x.pl=f.pl.value; } };
    $('#dbrak').onsubmit=e=>{ e.preventDefault(); const f=e.target, x=brak[+f.dataset.i]; if(!x) return; const de=f.de.value.trim().replace(/\s+/g,' ')||(x.co==='polski'||x.polski?'':x.de), pl=f.pl.value.trim();
      if(!de){ f.de.focus(); toast('Wpisz słowo po niemiecku'); return; }
      if(!pl){ f.pl.focus(); toast('Wpisz tłumaczenie'); return; }
      const w=wlasne(de)||wstaw(de,pl); if(!w) return; w.pl=pl; w.s=1; delete w.n; if(x.mt&&pl===x.mt||x.mde&&de===x.mde) w.u=1; else delete w.u; zApki(w); if(low(de)===low(x.nde0)){ if(x.plural) w.plural=x.plural; dopisz(w,x); } WSPOLNE.dodaj(w,w.u?'maszyna':'reczne');
      if(x.f||folder()) w.f=x.f||folder(); info.set(w.id,{note:w.u?'tłumaczenie maszynowe':''}); naGore(w); save(); brak.splice(+f.dataset.i,1); draw(); window.syncPush&&syncPush(); $('#dde').focus(); };
    $('#dlist').onclick=async e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
      if(d.usun){ const w=poId(d.usun); if(w) usunSlowko(w,()=>{ draw(); window.syncPush&&syncPush(); }); }
      else if(d.edytuj){ edyt=d.edytuj; draw(); $('.dedit [name=pl]')?.focus(); }
      else if('anuluj' in d){ edyt=''; draw(); }
      else if(d.mt){ const w=poId(d.mt), t=info.get(d.mt)?.mt; if(!w||!t) return; w.pl=t; w.u=1; delete w.n; info.delete(w.id); indexWord(w); save(); WSPOLNE.dodaj(w,'maszyna'); draw(); window.syncPush&&syncPush(); }
      /* inna możliwość zastępuje słówko, które właśnie weszło; słówko, które było wcześniej, zostaje */
      else if(d.alt){ const w=poId(d.id), i=info.get(d.id), a=i?.alts[+d.alt]; if(!w||!a) return; const f=w.f, reszta=i.alts.filter(x=>x!==a), bylo={de:w.de,title:goly(w.de),pl:w.pl,plural:w.plural,syn:w.syn,ex:'',zn:i.zn};
        if(!i.byl){ info.delete(w.id); removeCustom(w,false); reszta.unshift(bylo); } const r=a.title?a:await slowo(a.de); dodajWynik({...(r.state==='ok'?r:{}),...a,pl:a.pl||r.pl||'',note:''},{f,alts:reszta}); draw(); window.syncPush&&syncPush(); } };
    $('#dlist').onsubmit=e=>{ e.preventDefault(); edyt=''; zapiszEdycje(e.target); draw(); window.syncPush&&syncPush(); };
    /* słówka dodane bez internetu */
    S.custom.filter(w=>w.n&&!queue.some(q=>q.w===w)&&D.biezacy?.w!==w).forEach(w=>{ info.set(w.id,{note:'sprawdzam…'}); queue.push({w}); });
    /* starsze wpisy z tłumaczeniem maszynowym albo rzeczowniki bez rodzajnika: jedno ponowne sprawdzenie (s:1) */
    S.custom.filter(w=>w.deck==='my'&&!w.s&&!w.n&&(w.u||/^[A-ZÄÖÜ][a-zäöüß]+$/.test(w.de))&&!queue.some(q=>q.w===w)).slice(-30).forEach(w=>queue.push({w})); pump();
    draw();
  }
  D.draw=draw; ROUTES.dodaj=page;
})();
