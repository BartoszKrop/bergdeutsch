'use strict';
/* ================= SŁÓWKA ================= */
const wordRow=w=>`<li><div>${say(w.de||w.pl)}<span><b class="${gender(w.de)}">${esc(w.de||'(uzupełnij)')}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<br>${esc(w.pl||'(brak tłumaczenia)')}${w.ex?`<small>${tap(w.ex.replace(/[\[\]]/g,''))}</small>`:''}</span></div>
 ${w.deck==='my'?`<span class="acts own"><button class="mini" data-edit="${esc(w.id)}" aria-label="Popraw ${esc(w.de||w.pl)}" title="Popraw">${svgIc('edit')}</button><button class="mini" data-del="${esc(w.id)}" aria-label="Usuń ${esc(w.de||w.pl)}" title="Usuń">×</button></span>`:`<span class="acts"><button class="mini star ${w.starred||S.custom.some(c=>c.de===w.de)?'on':''}" data-star="${esc(w.id)}" title="Dodaj do moich" aria-label="Dodaj do moich: ${esc(w.de)}">${svgIc('star')}</button><button class="mini" data-rep="${esc(w.id)}" title="Zgłoś błąd w tym słówku" aria-label="Zgłoś błąd: ${esc(w.de)}">${svgIc('flag')}</button></span>`}</li>`;
const gender=de=>/^der /.test(de)?'g-m':/^die /.test(de)?'g-f':/^das /.test(de)?'g-n':'';
// @@DECK-LIST: ekran Słówka: Powtórki, Nowe, foldery, wejście do tematów, Szukaj; tematy (@@TEMATY): „W trakcie”, potem zwinięte grupy (pole talii `grupa`)
const DECK_GROUPS=[['zycie','Życie codzienne'],['gory','Góry i podróże'],['studia','Studia'],['zwroty','Wypełniacze i zwroty'],['sgh','SGH'],['','Inne']];
const openGroups=new Set();
const deckRow=(d,ws)=>{ const k=ws.filter(w=>S.srs[w.id]?.ivl>=7).length;
  return `<a class="deck" href="#/slowka/${d.id}">${tileIcon('#/slowka/'+d.id)}<span>${esc(d.name)}</span><small>${ws.length}</small><div class="bar"><i style="width:${ws.length?k/ws.length*100:0}%"></i></div></a>`; };
const talie=()=>{
  const by={}; allWords().forEach(w=>(by[w.deck]||=[]).push(w));
  const p=pile(), all=DECKS(), inne=all.filter(d=>d.id.startsWith('p:')), moje=all.filter(d=>d.id.startsWith('f:')), decks=all.filter(d=>d.id!=='my'&&!/^[fp]:/.test(d.id)&&(p!=='biz'||BIZ_DECKS.has(d.id))).map(d=>[d,by[d.id]||[]]);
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
  pileSeg()+(due=>`<section class="card lead powt"><h2>${due?`Do powtórki: ${Math.min(due,dueSize())}${due>dueSize()?` <small>zaległe ${due}</small>`:''}`:'Powtórki zrobione'}</h2><p>${due?'Najpierw te, które najłatwiej uciekną.':'Możesz wziąć nowe słówka.'}</p>
  <div class="row decktop">${due?`<a class="btn primary" href="#/fiszki/due">Powtarzaj</a>`:''}<a class="btn ${due?'':'primary'}" href="#/fiszki/new">Nowe słówka</a></div></section>`)(dueWords().length)+(p==='og'&&S.mode!=='sgh'&&dueWords('biz').length?`<p class="muted">Osobno czekają słówka biznesowe: ${dueWords('biz').length}.</p>`:'')+`
  <h2 class="deckh">Moje foldery</h2><div class="teczki">${[{id:'my',name:'Moje słówka'},...moje].map((d,i)=>`<a class="teczka t${d.id==='my'?0:folderKol(d.id.slice(2))}" href="#/slowka/${esc(d.id)}">${svgIc('folder')}<b>${esc(d.name)}</b><span>${ileCzego(deckWords(d.id).length,['słówko','słówka','słówek'])}</span></a>`).join('')}<button class="teczka nowa" id="newf">+ Nowy folder</button></div>
`+
  `<div class="list"><a class="tile" href="#/slowka/tematy"><span class="ti">${svgIc('cards')}</span><div><h3>${p==='biz'?'Talie biznesowe':'Gotowe tematy'}</h3><p>${ileCzego(decks.length,['temat','tematy','tematów'])}${busy.length?`, w trakcie ${busy.length}`:''}${inne.length?' · słówka innych':''}</p></div></a></div>
  <input id="q" class="search" placeholder="Szukaj po polsku lub niemiecku…" aria-label="Szukaj"><ul class="words" id="found"></ul>`;
  CHMURA.pobierzCudze().then(zmiana=>{ if(zmiana&&/^#\/slowka(\/tematy)?$/.test(location.hash)&&!$('#q')?.value) route(); }).catch(()=>{});
  $('#newf').onclick=()=>nowyFolder(f=>{ S.folder=f; save(); go('slowka/f:'+f); });
  $('#q').oninput=e=>{const q=fold(e.target.value.trim());
    $('#found').innerHTML= q.length<2?'':allWords().filter(w=>fold(w.de+' '+w.pl).includes(q)).slice(0,30).map(wordRow).join('')||`<li>Nic nie ma. <a href="#/dodaj/${encodeURIComponent(e.target.value.trim())}">Dodaj „${esc(e.target.value.trim())}”</a></li>`;};
};
const vDeck=id=>{
  const d=DECKS().find(x=>x.id===id); if(!d) return go('slowka');
  const ws=deckWords(id), f=id.startsWith('f:')?id.slice(2):'', moja=id==='my'||!!f;
  view.innerHTML=head(d.name, ileCzego(ws.length,['słówko','słówka','słówek']),moja?'slowka':'slowka/tematy')+
  `<div class="row"><a class="btn primary" href="#/fiszki/${id}">Fiszki</a><a class="btn" href="#/cwicz/luki/${id}">Luki w zdaniach</a><a class="btn" href="#/cwicz/pary/${id}">Pary</a><a class="btn" href="#/cwicz/pisz/${id}">Pisanie</a><details class="menu-more"><summary class="btn" aria-label="Więcej">…</summary><div><button class="btn" id="qz">Kopiuj do Quizleta</button>${f?'<button class="btn" id="edf">Zmień nazwę i kolor</button><button class="btn" id="delf">Usuń folder</button>':''}</div></details></div>`+
  (moja?`<a class="btn primary block" href="#/dodaj" id="szybko">${f?'+ Nowe słówka':'+ Dodaj słówka'}</a>${f?'<button class="btn" id="zmoich">Wybierz z moich</button>':''}
   ${S.custom.some(w=>!w.de||!w.pl)?'<button class="btn" id="ask">Skopiuj niepełne słówka, żeby Claude je uzupełnił</button>':''}`:'')+
  (moja&&ws.length?'<button class="mini zazn" id="zazn">Zaznacz</button>':'')+`<ul class="words" id="talia"></ul>`;
  listaSlowek($('#talia'),ws,f?'Ten folder jest jeszcze pusty.':'Pusto. Kliknij dowolne niemieckie słowo w apce, żeby je tu dodać.'); if(moja&&ws.length) zaznaczanie(ws);
  $('#qz').onclick=()=>{ const t=ws.filter(w=>w.de&&w.pl).map(w=>w.de+'\t'+w.pl).join('\n');
    if(!t) return toast('Ta talia jest pusta.');
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Skopiowane. W Quizlecie: Utwórz → Importuj i wklej.'),()=>prompt('Skopiuj:',t)); };
  if($('#zmoich')) $('#zmoich').onclick=()=>zMoich(f,()=>route());
  if($('#edf')) $('#edf').onclick=()=>nowyFolder(()=>route(),S.folders.find(x=>x.id===f));
  if($('#delf')) $('#delf').onclick=()=>{ if(confirm(`Usunąć folder „${d.name}”? Słówka zostaną w Moich słówkach.`)){ removeFolder(f); go('slowka'); } };
  if($('#szybko')) $('#szybko').onclick=()=>{ S.folder=f; save(); };
  {
    const a=$('#ask'); if(a) a.onclick=()=>copy('Uzupełnij te słówka (rodzajnik, tłumaczenie, przykład). Odpowiedz liniami "niemiecki = polski":\n'+S.custom.filter(w=>!w.de||!w.pl).map(w=>(w.de||'?')+' = '+(w.pl||'?')).join('\n'));
  }
};
// @@FLASHCARDS: vFiszki, ocena Nie wiem / Trudne / Wiem (przesunięcie, 1/2/3, ←/→, ↑ dalej, ↓ wstecz), tryb pisania
/* ---------- fiszki ---------- */
const vFiszki=(src='due')=>{
  const newN = SES?.fewNew ? Math.max(3,Math.round((S.newN||10)/2)) : S.newN||10; /* duża zaległość: w treningu mniej nowych */
  /* po odświeżeniu w treningu tylko reszta z porcji, nie kolejna cała */
  const zrobione=src==='new'&&odKtorego(1e9)?(SES.nowe||[]).length:0;
  const extra=Array.isArray(src), missed=[]; /* extra: „powtórz te” po sesji, bez zmiany terminów powtórek */
  /* do postępu liczy się pierwsza odpowiedź. Powtórka po rundzie jej nie poprawia: pomyłka zostaje zapisana,
     dobra powtórka tylko odkłada słówko na jutro, zła albo pominięta zostawia je w dzisiejszych powtórkach */
  const mark=(w,g)=>{
    if(!g){ if(!missed.includes(w)) missed.push(w); if(!zle.includes(w)) zle.push(w); }
    if(!extra&&!powt) return rate(w.id,g);
    const c=S.srs[w.id]; if(powt&&c&&c.ivl===0){ c.due=g?new Date().setHours(3,0,0,0)+DAY:Date.now()+6e5; c.t=Date.now(); }
    track(1);
  };
  let q = extra ? shuffle(src) : src==='due' ? shuffle(duePortion()) : src==='new' ? newQueue(Math.max(1,newN-zrobione))
        : freeMode() ? shuffle(deckWords(src).filter(w=>w.de&&w.pl)).slice(0,20)
        : shuffle(deckWords(src)).sort((a,b)=>(S.srs[a.id]?.due||0)-(S.srs[b.id]?.due||0)).slice(0,20);
  q=q.filter(w=>w.de&&w.pl);
  /* @@FLASH-ROUNDS: rundy po RUNDA kart; po rundzie pytanie, czy powtórzyć nieumiane (losowo, ostatnia karta nie wychodzi pierwsza) */
  const RUNDA=10, total=q.length; let reszta=q.slice(RUNDA), zle=[], powt=false; q=q.slice(0,RUNDA);
  let i=0, shown=false, rev=S.rev??true;
  const ustaw=(karty,p)=>{ q=karty; powt=p; zle=[]; i=0; shown=false; said=''; undo=null; draw(); };
  const powtorz=()=>{ const ost=q[q.length-1], k=shuffle(zle);
    if(k.length>1&&k[0]===ost){ const j=1+Math.floor(Math.random()*(k.length-1)); [k[0],k[j]]=[k[j],k[0]]; }
    ustaw(k,true); };
  const dalej=()=>reszta.length?ustaw(reszta.splice(0,RUNDA),false):koniec();
  const pytaj=()=>{
    const n=zle.length, dal=Math.min(RUNDA,reszta.length); stopSpeak();
    view.innerHTML=head(powt?'Koniec powtórki':'Koniec rundy','','slowka')+`<section class="card center" id="runda"><p class="prompt">Do powtórki: ${n} z ${q.length}</p>
      <p class="muted">Powtórzyć je teraz? Będą w losowej kolejności. I tak są już zapisane jako nieumiane.</p>
      <button class="btn primary wide" id="rpow">Powtórz ${n===1?'to słówko':'te '+n}</button><button class="btn wide" id="rdal">${dal?`Pomiń, następne ${dal}`:'Pomiń i zakończ'}</button>
      ${undo?'<button class="mini" id="undo">↶ cofnij ocenę</button>':''}</section>`;
    $('#rpow').onclick=powtorz; $('#rdal').onclick=dalej; const u=$('#undo'); if(u) u.onclick=takeBack;
  };
  let undo=null, undoT=null;
  /* @@FLASHCARDS-AUDIO: czytanie na głos przy nowej karcie (przód) i po odwróceniu (tył), żeby dało się uczyć bez patrzenia */
  let said='';
  const readSide=(w,force)=>{
    const key=i+':'+shown+':'+w.id; if(!force&&key===said) return; said=key;
    if(!(S.readCards??true)||!wolno('sluch')) return;
    const de=rev===shown; /* rev: przód po polsku, tył po niemiecku */
    stopSpeak(); say1(de?w.de:w.pl.replace(/\([^)]*\)/g,' '),false,null,de?'de-DE':'pl-PL');
  };
  const koniec=()=>{
      if(!total) return done('Na teraz nic',src==='due'?'Nie ma nic do powtórki. Możesz wziąć nowe słówka.':'Nie ma tu słówek do ćwiczenia.','slowka');
      done('Sesja skończona',missed.length?`Od razu dobrze: ${total-missed.length} z ${total}.`:`Wszystkie słówka od razu dobrze (${total}).`,'slowka',{missed,retry:()=>vFiszki([...missed])});
      const left=src==='due'?duePortion().length&&dueWords().length:0; if(!left) return;
      const row=view.querySelector('.row.center'); if(!row||SES) return; row.querySelector('.primary')?.classList.remove('primary');
      row.insertAdjacentHTML('afterbegin',`<button class="btn primary" id="more">Jeszcze ${Math.min(left,dueSize())} (zostało ${left})</button>`);
      $('#more').onclick=()=>vFiszki('due');
  };
  const odslon=()=>{ const k=RUCH.kopia($('#flash')); shown=true; draw(); RUCH.odwroc(k); };
  /* menu „…”: bez pisania karta z etapu pisania zostaje zwykłą fiszką (nauka na głos, np. w łóżku) */
  const menu=()=>`<label class="switch"><input type="checkbox" id="rev" ${rev?'checked':''}> pytaj po polsku (trudniej)</label> <label class="switch"><input type="checkbox" id="readc" ${(S.readCards??true)?'checked':''}> czytaj na głos, po polsku i niemiecku</label> <label class="switch"><input type="checkbox" id="bezp" ${S.bezPisania?'checked':''}> bez pisania, same fiszki</label>`;
  const menuDziala=w=>{
    $('#rev').onchange=e=>{rev=S.rev=e.target.checked;save();shown=false;said='';draw();};
    $('#readc').onchange=e=>{S.readCards=e.target.checked;save(); if(S.readCards) readSide(w,true); else stopSpeak();};
    $('#bezp').onchange=e=>{S.bezPisania=e.target.checked;save();shown=false;said='';draw();}; };
  /* @@FISZKA-EKRAN: karta wypełnia ekran, nad nią sam pasek postępu, pod nią przyciski (.fi, @@CSS-FISZKA) */
  /* @@ZNASZ: pięć kropek pod słówkiem = jak długo słówko już trzyma (odstęp powtórek: <1, <7, <21, <60 dni i więcej) */
  const znasz=w=>{ const c=S.srs[w.id], n=!c?0:c.ivl<1?1:c.ivl<7?2:c.ivl<21?3:c.ivl<60?4:5;
    return `<span class="znasz" role="img" aria-label="Znasz: ${n} z 5" title="${n?`Znasz: ${n} z 5`:'Nowe słówko'}">${[1,2,3,4,5].map(k=>`<i${k<=n?' class="on"':''}></i>`).join('')}</span>`; };
  const glowa=()=>exHead('Fiszki','slowka',i,q.length,menu()).replace('ph exh','ph exh fi');
  const draw=()=>{
    if(i>=q.length) return zle.length?pytaj():dalej();
    const w=q[i]; const front= rev?w.pl:w.de, back=rev?w.de:w.pl;
    if(!extra&&!S.bezPisania&&S.srs[w.id]?.stage===1) return write(w);
    view.innerHTML=glowa()+`
    <div class="flash ${shown?'open':'slide'}" id="flash" tabindex="0">
      ${shown?'':`<p class="muted pyt">${rev?'Jak jest po niemiecku?':'Co to znaczy?'}</p>`}<div class="front ${!rev?gender(w.de):''}">${esc(front)}</div>${shown?'':znasz(w)}
      ${shown?`<hr><div class="back-side ${rev?gender(w.de):''}">${esc(back)} ${say(w.de)}</div>${znasz(w)}${w.plural?`<em>liczba mnoga: ${esc(w.plural)}</em>`:''}
        ${w.ex?`<p class="exq">${tap(w.ex.replace(/[\[\]]/g,''))} ${say(w.ex)}</p><p class="muted">${esc(w.expl)}</p>`:''}`:''}
    </div>
    ${undo?'<button class="mini" id="undo">↶ cofnij ocenę</button>':''}
    ${shown?`<div class="grades"><button class="btn g0" data-g="0">Nie wiem<small class="kbd">1 lub ←</small></button><button class="btn trud" data-g="1">Trudne<small class="kbd">2</small></button><button class="btn g2" data-g="2">Wiem<small class="kbd">3 lub →</small></button></div>`:'<div class="exact"><button class="btn primary" id="pokaz">Pokaż odpowiedź<small class="kbd"> spacja</small></button></div>'}`;
    menuDziala(w);
    readSide(w);
    const f=$('#flash');
    f.onclick=e=>{ if(!e.target.closest('button,.w') && !shown) odslon(); };
    const po=$('#pokaz'); if(po) po.onclick=odslon;
    swipe(f,()=>true,(right,dx)=>grade(right?2:0,dx));
    $$('[data-g]').forEach(b=>press(b,()=>grade(+b.dataset.g)));
    const u=$('#undo'); if(u) u.onclick=takeBack;
  };
  const write=w=>{
    view.innerHTML=glowa()+`
    <div class="card slide" id="writebox"><p class="muted">Napisz po niemiecku${/^(der|die|das) /.test(w.de)?', z rodzajnikiem':''}</p><p class="prompt">${esc(w.pl)}</p>
    <input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button><button class="btn" id="dunno">Nie wiem</button></div><p class="note" id="syn" role="status"></p></div>`;
    menuDziala(w); if(rev) readSide(w); /* tylko polska strona, niemiecka byłaby odpowiedzią */
    const t=$('#ti'); t.focus(); let pytany=false;
    const check=val=>{
      if($('#go').disabled) return; $('#go').disabled=$('#dunno').disabled=t.disabled=true;
      const {state,article}=judgeWord(val,w), syn=!state&&!pytany&&synonim(val,w);
      if(syn){ pytany=true; $('#go').disabled=$('#dunno').disabled=t.disabled=false; $('#syn').innerHTML=synonimHTML(syn,w); t.value=''; t.focus(); return; }
      if(article){ (S.artq ||= {})[w.id]=1; save(); }
      emit('answer',!!state);
      panelFb({state, html:`<p><b class="${gender(w.de)}">${esc(w.de)}</b> ${say(w.de)}</p>${article?'<p class="note">Zły lub brakujący rodzajnik. Słówko trafi do ćwiczenia rodzajników.</p>':''}${w.ex?`<p>${tap(w.ex.replace(/[\[\]]/g,''))}</p>`:''}`,
        onNext:()=>{ undo=null; mark(w,state?2:0); i++; shown=false; draw(); }});
    };
    $('#go').onclick=()=>check(t.value); $('#dunno').onclick=()=>check('');
    t.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); check(t.value); } };
  };
  const grade=(g,dx)=>{
    const w=q[i], stara=RUCH.kopia($('#flash'));
    undo={state:snapshot(w.id), i, zle:[...zle], missed:[...missed]};
    clearTimeout(undoT); undoT=setTimeout(()=>{ undo=null; $('#undo')?.remove(); },3000);
    emit('answer',g>0); mark(w,g); i++; shown=false; draw(); RUCH.rzuc(stara,g>0,dx); };
  const takeBack=()=>{ if(!undo) return; restore(undo.state); i=undo.i; zle=undo.zle; missed.splice(0,missed.length,...undo.missed); undo=null; shown=true; updateChrome(); draw(); };
  keys(e=>{ if($('#runda')){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); powtorz(); } return; } if($('#writebox')||!$('#flash')) return; if(e.key==='ArrowUp'){ e.preventDefault(); if(!shown) odslon(); else grade(2); return; } if(e.key==='ArrowDown'){ e.preventDefault(); if(shown){shown=false;draw();} else takeBack(); return; } if((e.key===' '||e.key==='Enter')&&!shown){e.preventDefault();odslon();} else if(shown&&['1','2','3','ArrowLeft','ArrowRight'].includes(e.key)){ e.preventDefault(); grade({1:0,2:1,ArrowLeft:0}[e.key]??2); } });
  draw();
};

/* ---------- przesunięcie fiszki palcem ---------- */
function swipe(el,ready,act){
  let x0=null, dx=0;
  el.onpointerdown=e=>{ if(!ready() || e.target.closest('button,.w')) return; x0=e.clientX; dx=0; el.setPointerCapture?.(e.pointerId); };
  el.onpointermove=e=>{ if(x0===null) return; dx=e.clientX-x0; const a=Math.min(.35,Math.abs(dx)/300);
    el.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`; el.style.boxShadow=`inset 0 0 0 100vmax ${dx>0?`rgba(20,128,74,${a})`:`rgba(192,43,60,${a})`}`; };
  el.onpointerup=el.onpointercancel=e=>{ if(x0===null) return; x0=null; const z=el.style.transform; el.style.transform=el.style.boxShadow=''; if(e.type==='pointerup'&&Math.abs(dx)>90) act(dx>0,dx); else if(z) RUCH.graj(el,[{transform:z},{transform:'none'}],280,{easing:'cubic-bezier(.3,1.5,.5,1)'}); };
}

/* ---------- cofnięcie oceny: stan sprzed odpowiedzi ---------- */
function snapshot(id){
  const d=today();
  return {id, d, card:S.srs[id]?{...S.srs[id]}:null, n:S.days[d], met:S.met[d], xp:S.xp, xpd:S.xpd[d]};
}
function restore(x){
  const put=(o,k,v)=>v===undefined||v===null?delete o[k]:o[k]=v;
  put(S.srs,x.id,x.card); put(S.days,x.d,x.n); put(S.met,x.d,x.met); put(S.xpd,x.d,x.xpd); S.xp=x.xp; save();
}
