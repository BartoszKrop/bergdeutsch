'use strict';
/* @@RADIO: najnowsze audycje Deutschlandfunk. Listę odcinków daje publiczne API katalogu Apple Podcasts (kanał RSS stacji
   nie wpuszcza innych stron), a dźwięk leci prosto z serwera stacji; niczego nie kopiujemy do repozytorium.
   Gdy lista się nie wczyta, zostaje link do strony stacji. */
(()=>{
  const DLF='https://www.deutschlandfunk.de/';
  /* ap: numer audycji w Apple Podcasts */
  const KANALY=[
    {id:'leicht',n:'Nachrichtenleicht',o:'Wiadomości prostym językiem, czytane powoli. Od poniedziałku do piątku.',ap:1456279684,www:'https://www.nachrichtenleicht.de/'},
    {id:'tag',n:'Der Tag',o:'Najważniejsze tematy dnia, normalne tempo.',ap:1288506235,www:DLF+'podcast-104.html'},
    {id:'wirtschaft',n:'Wirtschaft am Mittag',o:'Gospodarka, firmy i giełda. Dobre do egzaminu z biznesowego.',ap:433615403,www:DLF},
    {id:'tlo',n:'Hintergrund',o:'Dłuższe analizy polityki i gospodarki. Najtrudniejsze.',ap:88277837,www:DLF+'hintergrund-102.html'}];
  const ILE=20, MEM={}, https=u=>{ try{ const x=new URL(u); if(x.protocol==='http:') x.protocol='https:'; return x.protocol==='https:'?x.href:''; }catch(e){ return ''; } };
  const goly=h=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').replace(/\s+/g,' ').trim();
  function czytaj(j){
    return (j?.results||[]).filter(x=>x.kind==='podcast-episode').map(x=>{ const d=new Date(x.releaseDate);
      return {src:https(x.episodeUrl),t:goly(x.trackName),o:goly(x.description||x.shortDescription),min:x.trackTimeMillis?Math.max(1,Math.round(x.trackTimeMillis/6e4))+' min':'',kiedy:+d||0,d:isNaN(d)?'':d.toLocaleDateString('pl-PL',{day:'numeric',month:'long'}),id:x.episodeGuid||x.trackId||x.trackName}; })
      .filter(x=>x.src&&x.t).sort((a,b)=>b.kiedy-a.kiedy).slice(0,ILE);
  }
  /* API odpowiada skryptem (JSONP), więc uruchamiamy go w odizolowanej ramce bez dostępu do apki; wraca sam tekst JSON */
  const katalog=ap=>new Promise((ok,nie)=>{
    const f=document.createElement('iframe'); f.hidden=true; f.setAttribute('sandbox','allow-scripts');
    const koniec=(g,v)=>{ clearTimeout(t); removeEventListener('message',sluchaj); f.remove(); g(v); };
    const sluchaj=e=>{ if(e.source!==f.contentWindow) return; try{ koniec(ok,JSON.parse(e.data)); }catch(x){ koniec(nie,x); } };
    const t=setTimeout(()=>koniec(nie,new Error('czas')),15000); addEventListener('message',sluchaj);
    f.srcdoc=`<script>function cb(x){parent.postMessage(JSON.stringify(x),'*')}function zle(){parent.postMessage('blad','*')}<\/script><script src="https://itunes.apple.com/lookup?id=${ap}&country=DE&media=podcast&entity=podcastEpisode&limit=${ILE}&callback=cb" onerror="zle()"><\/script>`;
    document.body.append(f);
  });
  async function pobierz(k){
    if(MEM[k.id]&&Date.now()-MEM[k.id].kiedy<6e5) return MEM[k.id].l;
    const l=czytaj(await katalog(k.ap)); if(!l.length) throw new Error('pusto');
    MEM[k.id]={kiedy:Date.now(),l}; return l;
  }
  const zrodlo='<p class="muted">Źródło: Deutschlandfunk, © Deutschlandradio. Potrzebny internet.</p>', tyl=()=>S.mode==='sgh'?'slucha':'mow';
  const klucz=x=>String(x.id).slice(-80), znane=x=>(S.radio||[]).includes(klucz(x));
  async function radio(kid,nr){
    const k=KANALY.find(x=>x.id===kid)||KANALY[S.mode==='sgh'?2:0], tu=location.hash;
    const gora=()=>head('Radio',k.o,tyl())+`<div class="seg">${KANALY.map(x=>`<a href="#/radio/${x.id}" class="${x===k?'on':''}">${x.n}</a>`).join('')}</div>`;
    view.innerHTML=gora()+'<p class="muted">Pobieram listę audycji…</p>';
    let l; try{ l=await pobierz(k); }catch(e){ if(location.hash!==tu) return;
      view.innerHTML=gora()+`<div class="card"><p>${navigator.onLine===false?'Brak internetu.':'Lista audycji teraz się nie wczytała.'}</p><div class="row"><button class="btn primary" id="znow">Spróbuj ponownie</button><a class="btn" href="${k.www}" target="_blank" rel="noopener">Otwórz stronę audycji</a></div></div>`+zrodlo;
      $('#znow').onclick=()=>radio(kid,nr); return; }
    if(location.hash!==tu) return;
    const x=nr!==undefined&&l[+nr]; if(x) return audycja(k,x);
    view.innerHTML=gora()+`<div class="list">${l.map((a,i)=>`<a class="tile" href="#/radio/${k.id}/${i}"><div><h3 lang="de">${esc(a.t)}</h3><p>${esc([znane(a)?'odsłuchane':'',a.d,a.min].filter(Boolean).join(' · '))}</p></div></a>`).join('')}</div>`+zrodlo;
  }
  function audycja(k,x){
    view.innerHTML=head(esc(x.t),esc([x.d,x.min].filter(Boolean).join(' · ')),'radio/'+k.id)+
      `<div class="card"><audio controls preload="none" src="${esc(x.src)}" id="ra"></audio><div class="row"><button class="btn" id="cof">10 s wstecz</button><button class="btn" id="wol" aria-pressed="false">Wolniej</button></div><p class="note" id="rerr" hidden>Nagranie się nie wczytało. <a href="${k.www}" target="_blank" rel="noopener">Otwórz stronę audycji</a></p></div>
      ${x.o?`<details class="card"><summary>Opis audycji po niemiecku</summary><p lang="de">${tap(x.o)}</p></details>`:''}
      <div class="card"><h2>Po odsłuchaniu</h2><p class="muted">Napisz po niemiecku w 2–3 zdaniach: worum geht es, wer kommt vor, was ist neu?</p><textarea id="rt" lang="de" rows="5" aria-label="Streszczenie po niemiecku"></textarea><div class="row"><button class="btn" id="rk">Skopiuj do sprawdzenia</button><button class="btn primary" id="ok">${znane(x)?'Wróć do listy':'Odsłuchane'}</button></div></div>`+zrodlo;
    const a=$('#ra'); a.onerror=()=>$('#rerr').hidden=false; a.onplay=()=>stopSpeak();
    $('#cof').onclick=()=>a.currentTime=Math.max(0,a.currentTime-10);
    $('#wol').onclick=e=>{ const w=a.playbackRate===1; a.playbackRate=a.defaultPlaybackRate=w?.8:1; e.target.textContent=w?'Normalne tempo':'Wolniej'; e.target.setAttribute('aria-pressed',w); };
    $('#rk').onclick=()=>copy(`Sprawdź moje streszczenie audycji „${x.t}” (Deutschlandfunk). Popraw błędy i krótko je wyjaśnij.\n\n${$('#rt').value}`);
    $('#ok').onclick=()=>{ if(!znane(x)){ S.radio=[...(S.radio||[]),klucz(x)].slice(-200); save(); track(5); } go('radio/'+k.id); };
  }
  ROUTES.radio=radio; window.RADIO={czytaj,KANALY};
})();
