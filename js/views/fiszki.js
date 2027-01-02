'use strict';
/* fiszki: rundy, czytanie na głos, przesuwanie, cofanie oceny */
// @@FLASHCARDS: vFiszki, ocena Nie wiem / Trudne / Wiem (przesunięcie, 1/2/3, ←/→, ↑ dalej, ↓ wstecz), tryb pisania
/* ---------- fiszki ---------- */
/* ile nowych w „Ucz się słówek” przy tylu zaległych: razem ok. 20, nowych od 5 do 15 */
const naukaNowe=d=>Math.max(5,Math.min(15,20-d));
const vFiszki=(src='due',ile)=>{ /* ile: „Jeszcze 5” po nowych */
  const newN = ile ? ile : SES?.fewNew ? Math.max(3,Math.round((S.newN||10)/2)) : S.newN||10; /* duża zaległość: w treningu mniej nowych */
  /* po odświeżeniu w treningu tylko reszta z porcji, nie kolejna cała */
  const zrobione=src==='new'&&!ile&&odKtorego(1e9)?(SES.nowe||[]).length:0;
  const extra=Array.isArray(src), missed=[]; /* extra: „powtórz te” po sesji, bez zmiany terminów powtórek */
  /* do postępu liczy się pierwsza odpowiedź. Powtórka po rundzie jej nie poprawia: pomyłka zostaje zapisana,
     dobra powtórka tylko odkłada słówko na jutro, zła albo pominięta zostawia je w dzisiejszych powtórkach */
  const mark=(w,g,forma='fiszka')=>{
    if(!g){ if(!missed.includes(w)) missed.push(w); if(!zle.includes(w)) zle.push(w); }
    if(g==='syn'){ jutro(w.id); return track(1); } /* synonim: bez kary i bez punktów */
    if(!extra&&!powt){ if(forma==='wybor'&&g&&!S.srs[w.id]) drugie.push(w); return rate(w.id,g,false,{forma,pomoc:pomoc>0}); }
    const c=S.srs[w.id]; if(powt&&c&&c.ivl===0){ c.due=g?new Date().setHours(3,0,0,0)+DAY:Date.now()+6e5; c.t=Date.now(); }
    track(1);
  };
  /* @@NAUKA: „Ucz się słówek” w Biznesowym (#/fiszki/nauka): zaległe (do 15), potem nowe; im mniej zaległych, tym więcej nowych */
  const nauka=()=>{ const d=shuffle(duePortion().slice(0,15)); return [...d,...newQueue(naukaNowe(d.length))]; };
  let q = extra ? shuffle(src) : src==='nauka' ? nauka() : src==='due' ? shuffle(duePortion()) : src==='new' ? newQueue(Math.max(1,newN-zrobione))
        : freeMode() ? dobierz(deckWords(src).filter(w=>w.de&&w.pl),20)
        : shuffle(deckWords(src)).sort((a,b)=>(S.srs[a.id]?.due||0)-(S.srs[b.id]?.due||0)).slice(0,20);
  q=q.filter(w=>w.de&&w.pl);
  /* @@FLASH-ROUNDS: rundy po RUNDA kart; po rundzie pytanie, czy powtórzyć nieumiane (losowo, ostatnia karta nie wychodzi pierwsza) */
  const RUNDA=10; let total=q.length, reszta=q.slice(RUNDA), zle=[], powt=false; q=q.slice(0,RUNDA);
  /* @@DRUGI-RAZ: nowe słówko trafione w wyborze wraca pod koniec tej samej rundy, już do przypomnienia sobie z głowy (forma o jedną trudniejsza) */
  let drugie=[], ileWRundzie=q.length, pomoc=0; /* pomoc = ile podpowiedzi odsłonięto na tej karcie */
  let i=0, shown=false, rev=S.rev??true; const przeczytane=new Set(), kier=new Map();
  /* „Na zmianę” (S.mix): kierunek losowany raz na słówko */
  const kierunek=w=>{ if(!S.mix) return S.rev??true; if(!kier.has(w.id)) kier.set(w.id,Math.random()<.5); return kier.get(w.id); };
  /* przerwana runda (wyjście, zamknięcie apki) wraca na tej samej karcie (js/fiszki-stan.js) */
  const trwala=!extra&&!ile, stan=trwala?fiszkiWczytaj(src):null;
  if(stan){ ({q,reszta,zle,powt,drugie,i,total,ileWRundzie}=stan); missed.push(...stan.missed);
    stan.przeczytane.forEach(x=>przeczytane.add(x)); stan.kier.forEach(([k,v])=>kier.set(k,v)); }
  const zapiszStan=()=>{ if(trwala) fiszkiZapisz(src,i||powt||q.length+reszta.length<total?{q,reszta,zle,missed,drugie,powt,i,total,ileWRundzie,przeczytane:[...przeczytane],kier:[...kier]}:null); };
  const ustaw=(karty,p)=>{ q=karty; powt=p; zle=[]; drugie=[]; ileWRundzie=karty.length; pomoc=0; i=0; shown=false; said=''; undo.length=0; draw(); };
  const powtorz=()=>{ const ost=q[q.length-1], k=shuffle(zle);
    if(k.length>1&&k[0]===ost){ const j=1+Math.floor(Math.random()*(k.length-1)); [k[0],k[j]]=[k[j],k[0]]; }
    ustaw(k,true); };
  const dalej=()=>reszta.length?ustaw(reszta.splice(0,RUNDA),false):koniec();
  const pytaj=()=>{
    const n=zle.length, dal=Math.min(RUNDA,reszta.length); stopSpeak();
    if(S.poRundzie==='od') return powtorz(); if(S.poRundzie==='dalej') return dalej();
    /* @@KONIEC-RUNDY: kreski = karty rundy, pod nimi słówka do powtórki */
    view.innerHTML=head(powt?'Koniec powtórki':'Koniec rundy','','slowka')+`<section class="card center" id="runda">
      <div class="rkreski" aria-hidden="true">${Array.from({length:ileWRundzie},(_,k)=>`<i${k<ileWRundzie-n?'':' class="zle"'}></i>`).join('')}</div>
      <p class="prompt">Do powtórki: ${n} z ${ileWRundzie}</p>
      <ul class="rlista">${zle.map(w=>`<li><b class="${gender(w.de)}" lang="de">${esc(w.de)}</b><span>${esc(w.pl)}</span></li>`).join('')}</ul>
      <button class="btn primary wide" id="rpow">Powtórz ${n===1?'to słówko':'te '+n}</button>
      <div class="dwa"><button type="button" class="linklike" id="rdal">${dal?`Pomiń, następne ${dal}`:'Pomiń i zakończ'}</button>${undo.length?'<button type="button" class="linklike" id="undo">Cofnij ocenę</button>':''}</div></section>`;
    $('#rpow').onclick=powtorz; $('#rdal').onclick=dalej; const u=$('#undo'); if(u) u.onclick=takeBack;
  };
  const undo=[]; /* oceny do cofnięcia w tej rundzie, ostatnia na końcu */
  /* @@FLASHCARDS-AUDIO: czytanie na głos przy nowej karcie (przód) i po odwróceniu (tył), żeby dało się uczyć bez patrzenia */
  let said='';
  const readSide=(w,force)=>{
    const key=i+':'+shown+':'+w.id; if(!force&&key===said) return; said=key;
    if(!(S.readCards??true)||!wolno('sluch')) return;
    const de=rev===shown; /* rev: przód po polsku, tył po niemiecku */
    if(S.czytajDe&&!de) return stopSpeak();
    stopSpeak(); say1(de?w.de:w.pl.replace(/\([^)]*\)/g,' '),false,null,de?'de-DE':'pl-PL');
  };
  const koniec=()=>{
      if(trwala) fiszkiZapisz(src,null);
      if(!total){ done('Na teraz nic',src==='due'?'Nie ma nic do powtórki. Możesz wziąć nowe słówka.':'Nie ma tu słówek do ćwiczenia.','slowka');
        const rz=view.querySelector('.row.center'), ile=Math.min(S.newN||10,newWords('all').length); if(src!=='due'||!rz||!ile||wEtapie()) return;
        rz.querySelector('.primary')?.classList.remove('primary'); rz.insertAdjacentHTML('afterbegin',`<button class="btn primary" id="nowe">Weź ${ile} ${ile===1?'nowe':'nowych'}</button>`); $('#nowe').onclick=()=>vFiszki('new'); return; }
      if(src==='new') noweZrobione();
      done('Sesja skończona',missed.length?`Od razu dobrze: ${total-missed.length} z ${total}.`:`Wszystkie słówka od razu dobrze (${total}).`,'slowka',{missed,retry:()=>vFiszki([...missed])});
      if(src==='nauka'){ const r=view.querySelector('.row.center'); if(r&&newWords().length){ r.querySelector('.primary')?.classList.remove('primary'); r.insertAdjacentHTML('afterbegin','<button class="btn primary" id="more">Ucz się dalej</button>'); $('#more').onclick=()=>vFiszki('nauka'); } return; }
      if(src==='new'){ const r=view.querySelector('.row.center'); if(r&&!wEtapie()&&newWords().length){ r.querySelector('.primary')?.classList.remove('primary'); r.insertAdjacentHTML('afterbegin','<button class="btn primary" id="jeszcze5">Jeszcze 5</button>'); $('#jeszcze5').onclick=()=>vFiszki('new',5); } return; }
      const left=src==='due'?duePortion().length&&dueWords().length:0; if(!left) return;
      const row=view.querySelector('.row.center'); if(!row||wEtapie()) return; row.querySelector('.primary')?.classList.remove('primary');
      row.insertAdjacentHTML('afterbegin',`<button class="btn primary" id="more">Jeszcze ${Math.min(left,dueSize())} (zostało ${left})</button>`);
      $('#more').onclick=()=>vFiszki('due');
  };
  const odslon=()=>{ const k=RUCH.kopia($('#flash')); shown=true; draw(); RUCH.odwroc(k); };
  /* „…” od razu otwiera „Jak się uczyć” (js/jak-sie-uczyc.js); zmiany działają od bieżącej karty */
  const menuDziala=()=>{ $('#jak').onclick=()=>jakSieUczyc(()=>{ shown=false; said=''; pomoc=0; stopSpeak(); draw(); }); };
  /* @@FISZKA-EKRAN: karta wypełnia ekran, nad nią sam pasek postępu, pod nią przyciski (.fi, @@CSS-FISZKA) */
  /* @@ZNASZ: pasek 0–100 pod słówkiem (js/pasek.js) */
  const znasz=w=>pasekHTML(w.id);
  /* @@PODPOWIEDZ-EKRAN: „Podpowiedź” odsłania po kolei literę i zdanie z luką (js/formy.js podpowiedzi); przy dwuznacznym polskim słowie litera jest od razu, za darmo */
  const pomocStan=(w,forma)=>{ const l=podpowiedzi(w,forma,rev||forma!=='fiszka'), darmo=l.length&&forma!=='luka'&&(rev||forma!=='fiszka')&&dwuznaczne(w)?1:0; return {l,darmo,ile:Math.min(l.length,darmo+pomoc)}; };
  const pomocSrodek=(w,forma)=>{ const {l,ile}=pomocStan(w,forma); return l.slice(0,ile).map(x=>`<p>${x}</p>`).join('')+(ile<l.length?`<button type="button" class="linklike" id="podp">${ile?'Jeszcze podpowiedź':'Podpowiedź'}</button>`:''); };
  const pomocHTML=(w,forma)=>`<div class="podp" aria-live="polite">${pomocSrodek(w,forma)}</div>`;
  const pomocDziala=(w,forma)=>{ const b=$('#podp'); if(!b) return; b.onmousedown=e=>e.preventDefault(); /* klawiatura zostaje */
    b.onclick=()=>{ pomoc++; $('.podp').innerHTML=pomocSrodek(w,forma); pomocDziala(w,forma); }; };
  const glowa=()=>exHead('Fiszki','slowka',i,q.length).replace('ph exh','ph exh fi').replace('</div></header>',cofaczHTML(undo.length)+'<button type="button" class="cofacz kropki" id="jak" aria-label="Jak się uczyć">…</button></div></header>');
  const cofaczDziala=()=>{ const u=$('#undo'); if(u) u.onclick=takeBack; };
  const draw=()=>{
    zapiszStan();
    if(i>=q.length&&drugie.length){ const ost=q[q.length-1]; q=shuffle(drugie); if(q.length>1&&q[0]===ost) q.push(q.shift()); drugie=[]; i=0; undo.length=0; toast('Jeszcze raz, teraz z głowy'); }
    if(i>=q.length) return zle.length?pytaj():dalej();
    const w=q[i]; rev=kierunek(w); const front= rev?w.pl:w.de, back=rev?w.de:w.pl;
    /* @@PIATKI: nowe słówka najpierw pięć do przeczytania, potem pytania o te pięć */
    if((src==='new'||src==='nauka')&&!powt&&!S.bezPiatek&&!S.srs[w.id]&&!przeczytane.has(w.id)) return piatka();
    /* @@FORMA-EKRAN: forma pytania z paska (js/formy.js); „fiszka” to ekran niżej */
    if(!extra){ const f=formaPytania(w);
      if(f==='wybor'){ const o=opcjeWyboru(w,rev); if(o) return wybor(w,o); }
      else if(f!=='fiszka') return ({luka,zdanie,pisanie:write})[f](w); }
    view.innerHTML=glowa()+`
    <div class="flash ${shown?'open':'slide'}" id="flash" tabindex="0">
      ${shown?'':`<p class="muted pyt">${rev?'Jak jest po niemiecku?':'Co to znaczy?'}</p>`}<div class="front ${!rev?gender(w.de):''}">${esc(front)}</div>${shown?'':znasz(w)+pomocHTML(w,'fiszka')}
      ${shown?`<hr><div class="back-side ${rev?gender(w.de):''}">${esc(back)} ${say(w.de)}</div>${znasz(w)}${w.plural?`<em>liczba mnoga: ${esc(w.plural)}</em>`:''}${drugieSlowo(w)}${synonimyHTML(w)}${skojHTML(w.id)}
        ${w.ex?`<p class="exq">${tap(w.ex.replace(/[\[\]]/g,''))} ${say(w.ex)}</p><p class="muted">${esc(w.expl)}</p>`:''}`:''}
    </div>
    ${shown?`<div class="grades"><button class="btn g0" data-g="0">Nie wiem<small class="kbd">1 lub ←</small></button><button class="btn trud" data-g="1">Trudne<small class="kbd">2</small></button><button class="btn g2" data-g="2">Wiem<small class="kbd">3 lub →</small></button></div>`:'<div class="exact"><button class="btn primary" id="pokaz">Pokaż odpowiedź<small class="kbd"> spacja</small></button></div>'}`;
    menuDziala();
    readSide(w);
    const f=$('#flash');
    f.onclick=e=>{ if(!e.target.closest('button,.w') && !shown) odslon(); };
    const po=$('#pokaz'); if(po) po.onclick=odslon; if(!shown) pomocDziala(w,'fiszka');
    swipe(f,()=>true,(right,dx)=>grade(right?2:0,dx),()=>shown&&grade(1));
    if(shown&&(S.gesty||0)<5) f.insertAdjacentHTML('beforeend','<span class="gest gl" aria-hidden="true">← Nie wiem</span><span class="gest gg" aria-hidden="true">↑ Trudne</span><span class="gest gp" aria-hidden="true">Wiem →</span>');
    $$('[data-g]').forEach(b=>press(b,()=>grade(+b.dataset.g)));
    cofaczDziala();
  };
  const piatka=()=>{
    const p=q.slice(i,i+5).filter(w=>!S.srs[w.id]);
    view.innerHTML=glowa()+`<div class="card slide" id="piatka"><p class="muted">Przeczytaj ${p.length===1?'nowe słówko':`te ${p.length}`}, potem zapytam.</p><ul class="words">${p.map(w=>`<li><div>${say(w.de)}<span><b class="${gender(w.de)}" lang="de">${esc(w.de)}</b><br>${esc(w.pl)}</span></div></li>`).join('')}</ul></div><div class="exact"><button class="btn primary" id="pdalej">Sprawdź mnie</button></div>`;
    menuDziala(); cofaczDziala();
    $('#pdalej').onclick=()=>{ p.forEach(w=>przeczytane.add(w.id)); draw(); };
  };
  /* odpowiedź na formach innych niż fiszka: ocena zapisuje się przy przejściu dalej */
  const nastepne=(w,g,forma)=>{ undo.length=0; mark(w,g,forma); pomoc=0; i++; shown=false; draw(); };
  const poOdpowiedzi=(w,{state,g,forma,html})=>{ $('#undo')?.remove(); emit('answer',!!g); return panelFb({state, html, onNext:()=>nastepne(w,g,forma)}); };
  const slowkoHTML=w=>`<p><b class="${gender(w.de)}" lang="de">${esc(w.de)}</b> ${say(w.de)}</p>${synonimyHTML(w)}${skojHTML(w.id)}`;
  /* „Wiem” bez odpowiadania (js/pasek.js znamJuz); w powtórce po rundzie to zwykła dobra odpowiedź */
  const pomin=w=>{ zapamietaj(w); powt?mark(w,2):znamJuz(w.id); pomoc=0; i++; shown=false; draw(); };
  const podpiecie=w=>{ $('#wiem').onclick=()=>pomin(w); $('#wiem').onmousedown=e=>e.preventDefault(); menuDziala(); cofaczDziala(); };
  const wybor=(w,opcje)=>{
    const dobra=rev?w.de:w.pl;
    view.innerHTML=glowa()+`
    <div class="card slide" id="wybbox"><p class="muted">${rev?'Jak jest po niemiecku?':'Co to znaczy?'}</p><p class="prompt ${rev?'':gender(w.de)}">${esc(rev?w.pl:w.de)}</p>${znasz(w)}
    <div class="opts ${opcje.every(o=>o.length<=13)?'kr':''}">${opcje.map(o=>`<button class="btn" data-o="${esc(o)}"${rev?' lang="de"':''}>${esc(o)}</button>`).join('')}</div><div class="dwa"><button type="button" class="linklike niewiem" id="dunno">Nie wiem</button><button type="button" class="linklike niewiem" id="wiem">Wiem</button></div></div>`;
    podpiecie(w); readSide(w);
    const check=b=>{
      if($('#dunno').disabled) return; $('#dunno').disabled=true; $('.dwa').hidden=true;
      $$('#wybbox [data-o]').forEach(x=>{ x.disabled=true; if(x.dataset.o===dobra) x.classList.add('right'); });
      const ok=b?.dataset.o===dobra; if(b&&!ok) b.classList.add('wrong');
      const fb=poOdpowiedzi(w,{state:ok, g:ok?2:0, forma:'wybor', html:ok?'':slowkoHTML(w)+`<p>${esc(w.pl)}</p>`});
      if(ok&&S.odrazu!==false) odRazu(fb,900,()=>nastepne(w,2,'wybor'));
    };
    $$('#wybbox [data-o]').forEach(b=>press(b,()=>check(b))); $('#dunno').onclick=()=>check();
  };
  /* wspólne dla form z polem: karta #writebox, blady przycisk, „Nie wiem”, Enter.
     ocen(odpowiedź) daje {state,g,pkt,html}; synonim to stan i ocena 'syn' */
  const zPolem=(w,forma,tresc,pole,ocen)=>{
    view.innerHTML=glowa()+`
    <div class="card slide" id="writebox">${tresc}
    ${forma==='zdanie'?'':pomocHTML(w,forma)}${pole}<div class="row exact"><button class="btn primary blady" id="go">Sprawdź</button></div><div class="dwa"><button type="button" class="linklike niewiem" id="dunno">Nie wiem</button><button type="button" class="linklike niewiem" id="wiem">Wiem</button></div></div>`;
    podpiecie(w); if(forma!=='zdanie') pomocDziala(w,forma);
    const t=$('#ti'); t.focus(); PACZKA_GOTOWA(); /* słownik do synonimów */
    const blok=b=>$('#go').disabled=$('#dunno').disabled=$('#wiem').disabled=t.disabled=b;
    const check=val=>{
      if($('#go').disabled) return; blok(true);
      poOdpowiedzi(w,ocen(val));
    };
    $('#go').onclick=()=>{ if(t.value.trim()) check(t.value); else t.focus(); }; $('#dunno').onclick=()=>check(''); $('#dunno').onmousedown=e=>e.preventDefault();
    t.oninput=()=>{ const p=!t.value.trim(); $('#go').classList.toggle('blady',p); $('.dwa').hidden=!p; };
    t.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); if(t.value.trim()) check(t.value); } };
  };
  const INPUT='<input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de">';
  const write=w=>{
    zPolem(w,'pisanie',`<p class="muted">Napisz po niemiecku${/^(der|die|das) /.test(w.de)?', z rodzajnikiem':''}</p><p class="prompt">${esc(w.pl)}</p>${znasz(w)}`,INPUT,val=>{
      const {state,article}=judgeWord(val,w), syn=!state&&!article&&synonim(val,w);
      if(syn) return {state:'syn', g:'syn', html:synonimHTML(syn,w)+slowkoHTML(w)};
      if(article){ (S.artq ||= {})[w.id]=1; save(); }
      return {state, g:state?2:0, forma:'pisanie', html:slowkoHTML(w)+`${state===true?malaNota(val,[w.de,w.de.replace(/^sich /,'')]):''}${article?'<p class="note">Zły lub brakujący rodzajnik. Słówko trafi do ćwiczenia rodzajników.</p>':''}${w.ex?`<p>${tap(w.ex.replace(/[\[\]]/g,''))}</p>`:''}`};
    });
    if(rev) readSide(w); /* tylko polska strona, niemiecka byłaby odpowiedzią */
  };
  const luka=w=>{
    const {przed,odp,po}=lukaZ(w), cale=przed+odp+po;
    zPolem(w,'luka',`<p class="muted">Uzupełnij lukę po niemiecku</p><p class="prompt" lang="de">${esc(przed)}<span class="gap">_____</span>${esc(po)}</p><p class="muted">${esc(w.expl)}<br>Szukane: ${esc(w.pl)}</p>${znasz(w)}`,INPUT,val=>{
      /* słówko z rodzajnikiem lub „sich”, choć w zdaniu już są, to dobra odpowiedź; dobre słówko w złej formie liczy się jak „Trudne” */
      const gole=w.de.replace(/^(der|die|das|sich) /,''), state=judge(val,[odp,...(norm(gole)===norm(odp)?[w.de]:[])]);
      const forma=!state&&!!judge(val,[w.de,gole]), syn=!state&&!forma&&synonim(val,w);
      if(syn) return {state:'syn', g:'syn', html:synonimHTML(syn,w)+`<p class="model" lang="de">${tap(cale)} ${say(w.ex)}</p>`+slowkoHTML(w)};
      return {state:forma?'almost':state, g:state?2:forma?1:0, forma:'luka', html:`${forma?'<p class="note">Dobre słówko, ale w tym zdaniu ma inną formę.</p>':''}<p class="model" lang="de">${tap(cale)} ${say(w.ex)}</p>${slowkoHTML(w)}${state===true?malaNota(val,[odp]):''}`};
    });
    if(rev) readSide(w);
  };
  const zdanie=w=>{
    const z=zdanieDoTlum(w); stopSpeak();
    zPolem(w,'zdanie',`<p class="muted">Napisz całe zdanie po niemiecku</p><p class="prompt">${esc(z.pl)}</p>${znasz(w)}`,
      '<textarea id="ti" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Całe zdanie po niemiecku"></textarea>',val=>{
      const mod=zSzykiem([z.de]), ok=judgeZdanie(val,mod), r=closest(val,mod), m=ok?z.de:r.m;
      /* szukane słówko jest w odpowiedzi: słówko zna, za resztę zdania nie karzemy */
      const slowa=s=>' '+norm(tokens(s).join(' '))+' ', jest=!ok&&slowa(val).includes(slowa(z.slowo));
      return {state:jest?'almost':ok, g:ok&&!drobny(val,mod)?2:ok||jest?1:0, forma:'zdanie', html:(jest?'<p class="note">Słówko dobrze, reszta zdania do poprawy.</p>':'')+
        (ok===true?`<p class="model" lang="de">${esc(m)} ${say(m)}</p>${malaNota(val,mod)}`:modelHTML(r,val,m))+slowkoHTML(w)};
    });
  };
  const zapamietaj=w=>{ undo.push({state:snapshot(w.id), i, pomoc, zle:[...zle], missed:[...missed]}); };
  const grade=(g,dx)=>{
    const w=q[i], stara=RUCH.kopia($('#flash'));
    zapamietaj(w);
    S.gesty=(S.gesty||0)+1; emit('answer',g>0); mark(w,g); pomoc=0; i++; shown=false; draw(); RUCH.rzuc(stara,g>0,dx); };
  const takeBack=()=>{ const u=undo.pop(); if(!u) return; restore(u.state); i=u.i; pomoc=u.pomoc; zle=u.zle; missed.splice(0,missed.length,...u.missed); shown=true; updateChrome(); draw(); };
  keys(e=>{ if($('#runda')){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); powtorz(); } return; } if($('#piatka')){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); $('#pdalej').click(); } return; } if($('#writebox')||!$('#flash')) return; if(e.key==='ArrowUp'){ e.preventDefault(); if(!shown) odslon(); else grade(2); return; } if(e.key==='ArrowDown'){ e.preventDefault(); if(shown){shown=false;draw();} else takeBack(); return; } if((e.key===' '||e.key==='Enter')&&!shown){e.preventDefault();odslon();} else if(shown&&['1','2','3','ArrowLeft','ArrowRight'].includes(e.key)){ e.preventDefault(); e.stopImmediatePropagation(); /* cyfra nie może od razu wybrać odpowiedzi na następnej karcie */ grade({1:0,2:1,ArrowLeft:0}[e.key]??2); } });
  draw();
};

/* ---------- przesunięcie fiszki palcem ---------- */
function swipe(el,ready,act,gora){
  let x0=null, y0=0, dx=0, dy=0;
  el.onpointerdown=e=>{ if(!ready() || e.target.closest('button,.w')) return; x0=e.clientX; y0=e.clientY; dx=dy=0; el.setPointerCapture?.(e.pointerId); };
  el.onpointermove=e=>{ if(x0===null) return; dx=e.clientX-x0; dy=e.clientY-y0; const wGore=gora&&dy<0&&-dy>Math.abs(dx), a=Math.min(.35,Math.abs(wGore?dy:dx)/300);
    el.style.transform=wGore?`translateY(${dy}px)`:`translateX(${dx}px) rotate(${dx/30}deg)`; el.style.boxShadow=`inset 0 0 0 100vmax ${wGore?`rgba(188,76,10,${a})`:dx>0?`rgba(20,128,74,${a})`:`rgba(192,43,60,${a})`}`; };
  el.onpointerup=el.onpointercancel=e=>{ if(x0===null) return; x0=null; const z=el.style.transform; el.style.transform=el.style.boxShadow=''; const ok=e.type==='pointerup';
    if(ok&&gora&&dy<-90&&-dy>Math.abs(dx)) gora(); else if(ok&&Math.abs(dx)>90) act(dx>0,dx); else if(z) RUCH.graj(el,[{transform:z},{transform:'none'}],280,{easing:'cubic-bezier(.3,1.5,.5,1)'}); };
}

/* ---------- cofnięcie oceny: stan sprzed odpowiedzi ---------- */
/* przycisk stoi zawsze w tym samym miejscu nagłówka; bez czego cofać jest wygaszony */
const cofaczHTML=ma=>`<button type="button" class="cofacz" id="undo" aria-label="Cofnij ocenę" title="Cofnij ocenę" ${ma?'':'disabled'}>${icon('M9 7L4 12l5 5M4 12h10a6 6 0 016 6')}</button>`;
function snapshot(id){
  const d=today();
  return {id, d, card:S.srs[id]?{...S.srs[id]}:null, pam:S.pam?.[d]?{...S.pam[d]}:null, n:S.days[d], met:S.met[d], xp:S.xp, xpd:S.xpd[d]};
}
function restore(x){
  const put=(o,k,v)=>v===undefined||v===null?delete o[k]:o[k]=v;
  put(S.srs,x.id,x.card); put(S.days,x.d,x.n); put(S.met,x.d,x.met); put(S.xpd,x.d,x.xpd); if(S.pam) put(S.pam,x.d,x.pam); S.xp=x.xp; save();
}
