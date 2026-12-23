'use strict';
/* @@RADIO: najnowsze audycje Deutschlandfunk. Przeglądarka sama pobiera publiczny kanał RSS, a dźwięk leci prosto z ich serwera;
   niczego nie kopiujemy do repozytorium. Gdy kanał nie odpowie, zostaje link do strony stacji. */
(()=>{
  const DLF='https://www.deutschlandfunk.de/';
  const KANALY=[
    {id:'leicht',n:'Nachrichtenleicht',o:'Wiadomości prostym językiem, czytane powoli. Od poniedziałku do piątku.',rss:DLF+'podcast-nachrichtenleicht-der-wochenrueckblick-in-einfacher-sprache-100.xml',www:'https://www.nachrichtenleicht.de/'},
    {id:'tag',n:'Der Tag',o:'Najważniejsze tematy dnia, normalne tempo.',rss:DLF+'podcast-104.xml',www:DLF+'podcast-104.html'},
    {id:'tlo',n:'Hintergrund',o:'Dłuższe analizy polityki i gospodarki. Najtrudniejsze.',rss:DLF+'hintergrund-102.xml',www:DLF+'hintergrund-102.html'}];
  const ILE=20, MEM={}, https=u=>{ try{ const x=new URL(u); if(x.protocol==='http:') x.protocol='https:'; return x.protocol==='https:'?x.href:''; }catch(e){ return ''; } };
  const goly=h=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').replace(/\s+/g,' ').trim();
  const minuty=t=>{ if(!t) return ''; const s=t.split(':').reduce((a,b)=>a*60+(+b||0),0); return s?Math.max(1,Math.round(s/60))+' min':''; };
  function czytaj(xml){
    const d=new DOMParser().parseFromString(xml,'text/xml'); if(d.querySelector('parsererror')) throw new Error('xml');
    const t=(it,n)=>it.getElementsByTagName(n)[0]?.textContent.trim()||'';
    return [...d.getElementsByTagName('item')].map(it=>{ const kiedy=new Date(t(it,'pubDate'));
      return {src:https(it.getElementsByTagName('enclosure')[0]?.getAttribute('url')||''),t:goly(t(it,'title')),o:goly(t(it,'description')||t(it,'itunes:summary')),min:minuty(t(it,'itunes:duration')),d:isNaN(kiedy)?'':kiedy.toLocaleDateString('pl-PL',{day:'numeric',month:'long'}),id:t(it,'guid')||t(it,'title')}; })
      .filter(x=>x.src&&x.t).slice(0,ILE);
  }
  async function pobierz(k){
    if(MEM[k.id]&&Date.now()-MEM[k.id].kiedy<6e5) return MEM[k.id].l;
    const r=await fetch(k.rss,{signal:AbortSignal.timeout?.(15000)}); if(!r.ok) throw new Error(r.status);
    const l=czytaj(await r.text()); if(!l.length) throw new Error('pusto');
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
