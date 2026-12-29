'use strict';
/* @@WIECZOR: tryb wieczorny (#/wieczor): zwykłe fiszki bez końca na ciemnym ekranie. W prawo „Wiem”, w lewo „Nie wiem”, dotknięcie odsłania i czyta.
   Żadnych piątek, form pytań, rund ani ekranu końca. Oceny liczą się jak na zwykłych fiszkach. */
(()=>{
  const BEZCZYNNOSC=5*60e3; /* po tylu minutach bez dotknięcia ekran może zgasnąć; sesja zostaje */
  let W=null, blokada=null, spi=null, wyjscie=false;

  /* ---------- kolejka bez końca: zaległe, dzisiejsze nowe, najbliższe powtórki, potem od nowa ---------- */
  function dolej(){
    const byly=W.byly, wolne=l=>l.filter(w=>w.de&&w.pl&&!byly.has(w.id));
    let l=wolne(shuffle(duePortion()));
    if(!l.length) l=wolne(shuffle(dueWords()));
    if(!l.length&&!W.nowe&&S.noweDzien!==today()){ l=wolne(newQueue(S.newN||10)); W.nowe=new Set(l.map(w=>w.id)); }
    if(!l.length) l=wolne(allWords().filter(w=>inPile(w)&&S.srs[w.id])).sort((a,b)=>S.srs[a.id].due-S.srs[b.id].due).slice(0,20);
    if(!l.length) l=wolne(newQueue(S.newN||10));
    if(!l.length&&byly.size){ const ost=W.kol.at(-1)||W.ost; byly.clear(); if(ost) byly.add(ost.id); W.kol.forEach(w=>byly.add(w.id)); l=wolne(shuffle(allWords().filter(w=>inPile(w)&&S.srs[w.id]))); if(!l.length&&ost) l=[ost]; }
    l.forEach(w=>byly.add(w.id)); W.kol.push(...l);
  }
  const nowaSesja=()=>({kol:[],byly:new Set(),zle:new Set(),kier:new Map(),cofki:[],nowe:null,ost:null,odkryta:false,czytane:''});

  const kierunek=w=>{ if(!S.mix) return S.rev??true; if(!W.kier.has(w.id)) W.kier.set(w.id,Math.random()<.5); return W.kier.get(w.id); };
  const mow=(t,de)=>{ if(wolno('sluch')){ stopSpeak(); say1(de?t:t.replace(/\([^)]*\)/g,' '),false,null,de?'de-DE':'pl-PL'); } };

  function rysuj(){
    if(W.kol.length<1) dolej();
    const w=W.kol[0]; if(!w){ view.innerHTML=`<section class="wiecz"><p>Nie ma jeszcze słówek.</p><button type="button" class="btn" id="wyjdz">Wyjdź</button></section>`; $('#wyjdz').onclick=wyjdz; return; }
    const rev=kierunek(w), o=W.odkryta, przod=rev?w.pl:w.de, tyl=rev?w.de:w.pl, n=S.days[today()]||0;
    view.innerHTML=`<section class="wiecz"><h1 class="sr">Tryb wieczorny</h1>
      <div class="wg"><button type="button" class="wx" id="wyjdz" aria-label="Wyjdź z trybu wieczornego">${icon('M6 6l12 12M18 6L6 18')}</button><span class="wn">${freeMode()?'':`${n} z ${S.goal}`}</span>${cofaczHTML(W.cofki.length)}</div>
      <div class="wk" id="wk" tabindex="0"><div class="wp ${rev?'':gender(w.de)}" lang="${rev?'pl':'de'}">${esc(przod)}</div>
        ${o?`<div class="wt ${rev?gender(w.de):''}" lang="${rev?'de':'pl'}">${esc(tyl)}</div>${say(w.de)}${synonimyHTML(w)}${w.ex?`<p class="wz" lang="de">${tap(w.ex.replace(/[\[\]]/g,''))}</p>`:''}${skojHTML(w.id)}`:'<p class="wh">dotknij, żeby odsłonić</p>'}</div>
      ${S.wieczWidzial?'':'<p class="wpom">W prawo wiem, w lewo nie wiem, dotknięcie odsłania odpowiedź.</p>'}
      <div class="wd"><button type="button" data-g="0">Nie wiem</button><button type="button" data-g="2">Wiem</button></div></section>`;
    $('#wyjdz').onclick=wyjdz; $('#undo').onclick=cofnij;
    const k=$('#wk');
    k.onclick=e=>{ if(e.target.closest('button,.w')) return; if(!W.odkryta){ W.odkryta=true; rysuj(); } mow(w.de,true); };
    swipe(k,()=>true,right=>ocen(right?2:0));
    $$('.wd [data-g]').forEach(b=>press(b,()=>ocen(+b.dataset.g)));
    /* nowa karta czytana raz; przód zgodnie z „Czytaj na głos” */
    if(!o&&W.czytane!==w.id){ W.czytane=w.id; if((S.readCards??true)&&(!rev||!S.czytajDe)) mow(przod,!rev); else stopSpeak(); }
  }

  function ocen(g){
    const w=W.kol[0]; if(!w) return; czuwaj();
    W.cofki.push({w,stan:snapshot(w.id),kol:[...W.kol],zle:new Set(W.zle),byly:new Set(W.byly),odkryta:W.odkryta}); if(W.cofki.length>30) W.cofki.shift();
    if(!S.wieczWidzial) S.wieczWidzial=1;
    stopSpeak(); emit('answer',g>0);
    const powtorka=W.zle.has(w.id); W.kol.shift(); W.ost=w; W.odkryta=false; W.czytane='';
    if(!powtorka) rate(w.id,g,false,{forma:'fiszka'});
    else { /* jak powtórka po rundzie: pierwsza ocena zostaje, dobra tylko odkłada na jutro */
      const c=S.srs[w.id]; if(c&&c.ivl===0){ c.due=g?new Date().setHours(3,0,0,0)+DAY:Date.now()+6e5; c.t=Date.now(); } track(1); }
    if(W.kol.length<6) dolej();
    if(!g){ W.zle.add(w.id); W.kol.splice(Math.min(W.kol.length,4+Math.floor(Math.random()*3)),0,w); }
    if(W.nowe?.size&&S.noweDzien!==today()&&[...W.nowe].every(id=>S.srs[id])) noweZrobione();
    rysuj();
  }
  function cofnij(){
    const c=W.cofki.pop(); if(!c) return; czuwaj(); stopSpeak(); restore(c.stan);
    W.kol=c.kol; W.zle=c.zle; W.byly=c.byly; W.odkryta=true; W.czytane=c.w.id; updateChrome(); rysuj();
  }

  /* ---------- ekran nie gaśnie, dopóki ktoś klika ---------- */
  function blokuj(){ if(blokada||!W||document.hidden) return; const ja=W;
    navigator.wakeLock?.request('screen').then(l=>{ if(W!==ja||blokada) return l.release(); blokada=l; l.addEventListener('release',()=>{ if(blokada===l) blokada=null; }); }).catch(()=>{}); }
  const pusc=()=>{ blokada?.release().catch(()=>{}); blokada=null; };
  function czuwaj(){ clearTimeout(spi); spi=setTimeout(pusc,BEZCZYNNOSC); blokuj(); }
  document.addEventListener('visibilitychange',()=>{ if(W&&!document.hidden) czuwaj(); });

  /* ---------- wyjście tylko przyciskiem: „wstecz” (na iPhonie przesunięcie od krawędzi) trafia w zapasowy wpis historii ---------- */
  function wyjdz(){ wyjscie=true; history.back(); }
  addEventListener('popstate',()=>{
    if(wyjscie){ wyjscie=false; location.replace('#/start'); return; }
    if(W&&location.hash==='#/wieczor'&&!history.state?.wiecz) history.pushState({wiecz:1},'');
  });
  function koniec(){ if(!W) return; W=null; clearTimeout(spi); pusc(); stopSpeak(); document.body.classList.remove('wieczor'); applyTheme(); }
  on('route',()=>{ if(location.hash!=='#/wieczor') koniec(); });
  ROUTES.wieczor=()=>{
    W||=nowaSesja();
    if(!history.state?.wiecz) history.pushState({wiecz:1},'');
    document.body.classList.add('wieczor'); document.querySelector('meta[name=theme-color]').content='#050505';
    keys(e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); $('#wk')?.click(); } else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); ocen(e.key==='ArrowRight'?2:0); } });
    czuwaj(); rysuj();
  };
})();

/* ---------- wejścia: Słówka zawsze, start od 20 do 5 ---------- */
const KSIEZYC='M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z';
const wieczorem=(h=new Date().getHours())=>h>=20||h<5;
const wieczorKafel=()=>`<a class="tile" href="#/wieczor"><span class="ti">${icon(KSIEZYC)}</span><div><h3>Tryb wieczorny</h3><p>Same fiszki bez końca, ciemny ekran</p></div></a>`;
const wieczorWiersz=()=>`<div class="list wwiersz">${wieczorKafel()}</div>`;
