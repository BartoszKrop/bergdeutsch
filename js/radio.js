'use strict';
/* @@RADIO: najnowsze audycje Deutschlandfunk. Listę odcinków daje publiczne API katalogu Apple Podcasts (kanał RSS stacji
   nie wpuszcza innych stron), a dźwięk leci prosto z serwera stacji; niczego nie kopiujemy do repozytorium.
   Tylko odcinki od OD do DO sekund, ze wszystkich programów stacji w katalogu. Gdy lista się nie wczyta, zostaje link do strony stacji. */
(()=>{
  const DLF='https://www.deutschlandfunk.de/';
  /* ap: numer programu w Apple Podcasts */
  const KANALY=[
    {id:'komentarze',n:'Komentarze',ap:207431234},{id:'gospodarka',n:'Gospodarka',ap:414180136},{id:'prasa',n:'Przegląd prasy',ap:298764679},
    {id:'nauka',n:'Nauka',ap:79538418},{id:'aktualne',n:'Aktualne',ap:474475469},{id:'leicht',n:'Prosty język',ap:1456279684}];
  /* STACJA: numer Deutschlandfunk w katalogu. Pozostałe programy bierzemy z jego spisu, po PACZKA w jednym zapytaniu
     (katalog pozwala na ok. 20 zapytań na minutę) */
  const STACJA=909679435, PACZKA=8, ILE_INNE=100;
  const OD=120, DO=240;
  const ILE=200, POKAZ=60; let MEM=null; const https=u=>{ try{ const x=new URL(u); if(x.protocol==='http:') x.protocol='https:'; return x.protocol==='https:'?x.href:''; }catch(e){ return ''; } };
  const goly=h=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').replace(/\s+/g,' ').trim();
  const czas=ms=>{ const n=Math.round(ms/1e3); return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+' min'; };
  function czytaj(j){
    return (j?.results||[]).filter(x=>x.kind==='podcast-episode'&&x.trackTimeMillis>=OD*1e3&&x.trackTimeMillis<=DO*1e3).map(x=>{ const d=new Date(x.releaseDate);
      return {prog:goly(x.collectionName),src:https(x.episodeUrl),t:goly(x.trackName),o:goly(x.description||x.shortDescription),min:czas(x.trackTimeMillis),sek:x.trackTimeMillis/1e3,kiedy:+d||0,d:isNaN(d)?'':d.toLocaleDateString('pl-PL',{day:'numeric',month:'long'}),id:x.episodeGuid||x.trackId||x.trackName}; })
      .filter(x=>x.src&&x.t);
  }
  /* API odpowiada skryptem (JSONP), więc uruchamiamy go w odizolowanej ramce bez dostępu do apki; wraca sam tekst JSON */
  const katalog=(id,co='podcastEpisode',ile=ILE)=>new Promise((ok,nie)=>{
    const f=document.createElement('iframe'); f.hidden=true; f.setAttribute('sandbox','allow-scripts');
    const koniec=(g,v)=>{ clearTimeout(t); removeEventListener('message',sluchaj); f.remove(); g(v); };
    const sluchaj=e=>{ if(e.source!==f.contentWindow) return; try{ koniec(ok,JSON.parse(e.data)); }catch(x){ koniec(nie,x); } };
    const t=setTimeout(()=>koniec(nie,new Error('czas')),25000); addEventListener('message',sluchaj);
    f.srcdoc=`<script>function cb(x){parent.postMessage(JSON.stringify(x),'*')}function zle(){parent.postMessage('blad','*')}<\/script><script src="https://itunes.apple.com/lookup?id=${id}&country=DE&media=podcast&entity=${co}&limit=${ile}&callback=cb" onerror="zle()"><\/script>`;
    document.body.append(f);
  });
  /* spis programów stacji bez tych z KANALY, potem ich odcinki paczkami */
  async function inne(){
    const znane=new Set(KANALY.map(k=>k.ap)), ids=((await katalog(STACJA,'podcast',200)).results||[]).map(x=>x.kind==='podcast'&&x.collectionId).filter(id=>id&&!znane.has(id));
    const paczki=Array.from({length:Math.ceil(ids.length/PACZKA)},(_,i)=>ids.slice(i*PACZKA,(i+1)*PACZKA));
    const w=await Promise.allSettled(paczki.map(async p=>czytaj(await katalog(p.join(),'podcastEpisode',ILE_INNE))));
    return w.flatMap(x=>x.value||[]).map(x=>({...x,k:'inne',kn:x.prog}));
  }
  /* wszystkie programy naraz; ten sam odcinek bywa w dwóch, zostaje raz. Pojedyncze zapytanie może się nie udać */
  async function pobierz(){
    if(MEM&&Date.now()-MEM.kiedy<6e5) return MEM.l;
    const w=await Promise.allSettled([...KANALY.map(async k=>czytaj(await katalog(k.ap)).map(x=>({...x,k:k.id,kn:k.n}))),inne()]), seen=new Set();
    if(w.every(x=>x.status==='rejected')) throw new Error('katalog');
    const l=w.flatMap(x=>x.value||[]).filter(x=>!seen.has(x.src)&&seen.add(x.src)).sort((a,b)=>b.kiedy-a.kiedy);
    if(!l.length) throw new Error('pusto');
    MEM={kiedy:Date.now(),l}; return l;
  }
  /* pytania zależą od programu, nie od treści odcinka (nagrania nikt tu wcześniej nie słucha) */
  const PYTANIA={
    komentarze:['Worum geht es in diesem Kommentar?','Welche Meinung vertritt die Person, die kommentiert?','Mit welchen Argumenten oder Beispielen begründet sie ihre Meinung?','Sehen Sie das auch so? Warum (nicht)?'],
    gospodarka:['Welches Wirtschaftsthema wird behandelt?','Welche Zeitungen werden zitiert?','Welche Positionen vertreten sie, und worin unterscheiden sie sich?','Welche Folgen für Firmen oder Verbraucher werden genannt?'],
    prasa:['Welches Thema oder welche Themen kommentieren die Zeitungen?','Welche Zeitungen werden zitiert?','Welche Zeitung ist dafür, welche dagegen, und warum?','Welches Argument überzeugt Sie am meisten?'],
    nauka:['Was wurde untersucht oder entdeckt?','Wer hat daran gearbeitet?','Was ist das wichtigste Ergebnis?','Warum ist das für den Alltag wichtig?'],
    aktualne:['Was ist passiert?','Wo und wann ist es passiert, und wer ist beteiligt?','Welche Reaktionen werden erwähnt?','Wie könnte es weitergehen?'],
    inne:['Worum geht es?','Wer kommt vor oder wer spricht?','Welche Einzelheiten oder Zahlen werden genannt?','Welche Meinungen oder Folgen werden erwähnt?'],
    leicht:['Was ist passiert?','Wer kommt in der Nachricht vor?','Nennen Sie zwei Einzelheiten, die Sie verstanden haben.','Welches Wort war neu für Sie, und was bedeutet es wohl?']};
  const zrodlo='<p class="muted">Źródło: Deutschlandfunk, © Deutschlandradio. Potrzebny internet.</p>', tyl=()=>S.mode==='sgh'?'slucha':'mow';
  const klucz=x=>String(x.id).slice(-80), znane=x=>(S.radio||[]).includes(klucz(x));
  /* potencjalne egzaminy: audycje ze stycznia i lutego roku, w którym jest egzamin (od października liczy się już następny),
     na jeden temat gospodarczy albo polityczny (komentarz też). Wiadomości, przeglądy, sport, kultura i serie odpadają.
     Szansa 0–100: bliskość przełomu stycznia i lutego (do 80) i długość bliska 3 min (do 20) */
  const rokEgz=(dzis=new Date())=>dzis.getFullYear()+(dzis.getMonth()>=9?1:0);
  const wSezonie=(a,rok=rokEgz())=>{ const d=new Date(a.kiedy); return d.getFullYear()===rok&&d.getMonth()<2; };
  const WIELE=/nachricht|presseschau|das wichtigste|^der tag$|sternzeit|kalenderblatt|sport|kirche|religion|büch|corso|kultur|serie|sonntagsspaziergang/i;
  const ODCINEK=/(folge|teil) ?\d|\(\d+ ?\/ ?\d+\)/i;
  const GOSPODARKA=/wirtschaft|handel|zoll|zölle|export|import|konjunktur|wachstum|unternehmen|konzern|industrie|inflation|preis|markt|märkte|börse|finanz|bank|steuer|haushalt|schulden|invest|arbeitslos|arbeitsmarkt|rente|krise|werb|\bEU\b|europa|polit|regierung|minister|wahl|parlament|gesetz|reform|präsident|kanzler|koalition|sanktion|gipfel/i;
  const pasuje=a=>!WIELE.test(a.prog||'')&&!ODCINEK.test(a.t)&&GOSPODARKA.test(a.t+' '+a.o);
  function szansa(a){
    const d=new Date(a.kiedy), ile=Math.abs(d-new Date(d.getFullYear(),1,1))/864e5;
    return 80*Math.max(0,1-ile/32)+20*Math.max(0,1-Math.abs(a.sek-180)/60);
  }
  let wgDaty=false;
  /* @@CZEMU: znak zapytania przy potencjalnych egzaminach; po dotknięciu tłumaczy zasady z pasuje() i szansa() */
  const czemu=()=>`<button type="button" class="czemu" aria-label="Skąd ta lista?" title="Skąd ta lista?" aria-expanded="false" aria-controls="czemu"><span aria-hidden="true">?</span></button><div class="card" id="czemu" hidden>
    <h2>Skąd ta lista?</h2><p>To audycje podobne do nagrań, które bywały na egzaminach. Apka zgaduje, to nie jest informacja z uczelni.</p>
    <h3>Trafia tu audycja, która</h3><ul><li>trwa od 2 do 4 minut,</li><li>jest ze stycznia albo lutego ${rokEgz()} (z 8 dawnych nagrań egzaminacyjnych w apce 5 pochodzi z tych miesięcy),</li><li>ma jeden temat, gospodarczy albo polityczny; komentarze też się liczą.</li></ul>
    <h3>Odpadają</h3><p>Wiadomości, przeglądy prasy, sport, kultura, religia, odcinki serii i inne tematy. Większość z nich nadal jest w Treningu słuchanki.</p>
    <h3>Jak to jest sprawdzane</h3><p>Apka patrzy tylko na nazwę programu, tytuł i opis, i szuka słów takich jak Wirtschaft, Zoll czy Regierung. Nagrania nie słucha, więc coś może się prześlizgnąć albo wypaść.</p>
    <h3>Według szansy</h3><p>Do 80 punktów za datę bliską przełomu stycznia i lutego, do 20 za długość bliską 3 minutom. Służy tylko do ustawienia kolejności, to nie jest prawdopodobieństwo.</p></div>`;
  const czemuKlik=()=>{ const b=$('.czemu'); if(b) b.onclick=()=>b.setAttribute('aria-expanded',!($('#czemu').hidden=!$('#czemu').hidden)); };
  async function radio(kid='wszystko',nr){
    const tu=location.hash; let l=[];
    const sgh=S.mode==='sgh', egz=kid==='egzamin';
    const gora=()=>head(egz?'★ Potencjalne egzaminy':sgh?'Trening słuchanki':'Radio',egz?`Tylko styczeń i luty ${rokEgz()}. Jeden temat, gospodarka albo polityka.`:sgh?'Potencjalne słuchanki: Deutschlandfunk, to samo radio co w nagraniach z egzaminów. Od 2 do 4 minut.':'Krótkie audycje Deutschlandfunk, od 2 do 4 minut.',tyl())+
      (l.length&&egz?`<div class="foldery zczemu">${[['Według szansy',false],['Od najnowszych',true]].map(([n,w],i)=>`<button type="button" class="mini ${w===wgDaty?'on':''}" data-sort="${i}">${n}</button>`).join('')}${czemu()}</div>`:'')+
      (l.length&&!egz?`<div class="foldery">${[{id:'temat',n:'Temat egzaminowy'},{id:'wszystko',n:'Wszystko'},...[...KANALY,{id:'inne',n:'Inne programy'}].filter(k=>l.some(x=>x.k===k.id))].map(x=>`<a href="#/radio/${x.id}" class="mini ${x.id===kid?'on':''}">${x.n}</a>`).join('')}</div>`:'');
    if(!MEM) view.innerHTML=gora()+'<p class="muted">Pobieram listę audycji…</p>';
    try{ l=await pobierz(); }catch(e){ if(location.hash!==tu) return;
      view.innerHTML=gora()+`<div class="card"><p>${navigator.onLine===false?'Brak internetu.':'Lista audycji teraz się nie wczytała.'}</p><div class="row"><button class="btn primary" id="znow">Spróbuj ponownie</button><a class="btn" href="${DLF}" target="_blank" rel="noopener">Otwórz stronę radia</a></div></div>`+zrodlo;
      $('#znow').onclick=()=>radio(kid,nr); return; }
    if(location.hash!==tu) return;
    /* bez audycji ze stycznia i lutego: sam tytuł i jedno zdanie */
    if(egz&&!l.some(a=>wSezonie(a)&&pasuje(a))){ view.innerHTML=head('★ Potencjalne egzaminy','',tyl())+`<div class="foldery zczemu"><p class="note">Jeszcze żadna potencjalna egzaminowa słuchanka nie została wykryta.</p>${czemu()}</div>`; czemuKlik(); return; }
    if(!egz&&kid!=='temat'&&!l.some(x=>x.k===kid)) kid='wszystko';
    /* l jest już od najnowszych; potencjalne egzaminy bez limitu POKAZ */
    const sezon=egz?l.filter(a=>wSezonie(a)&&pasuje(a)):[], m=egz?(wgDaty?sezon:sezon.sort((a,b)=>szansa(b)-szansa(a))):l.filter(x=>kid==='temat'?pasuje(x):kid==='wszystko'||x.k===kid).slice(0,POKAZ), x=nr!==undefined&&m[+nr]; if(x) return audycja(kid,x);
    const dzien=a=>egz?new Date(a.kiedy).toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric'}):a.d;
    view.innerHTML=gora()+`<div id="rzkim"></div><div class="list">${m.map((a,i)=>`<a class="tile" href="#/radio/${kid}/${i}"><div><h3 lang="de">${esc(a.t)}</h3><p>${esc([znane(a)?'odsłuchane':'',kid==='wszystko'||kid==='temat'||egz?a.kn:'',dzien(a),a.min].filter(Boolean).join(' · '))}</p></div></a>`).join('')}</div>`+zrodlo;
    czemuKlik(); RAZEM.SLUCH.lista($('#rzkim'));
    $$('[data-sort]').forEach(b=>b.onclick=()=>{ wgDaty=b.dataset.sort==='1'; radio(kid); });
  }
  /* odtwarzacz ze sterowaniem; tego samego używa słuchanka z kimś (js/razem-sluch.js), a tam adres nagrania przychodzi z pokoju, stąd https() */
  const gracz=x=>`<div class="card"><audio controls preload="none" src="${esc(https(x.src))}" id="ra"></audio><div class="row"><button class="btn" id="cof">10 s wstecz</button><button class="btn" id="wol" aria-pressed="false">Wolniej</button>${x.o?'<button type="button" class="btn" id="opb" aria-expanded="false" aria-controls="opis">Opis</button>':''}</div>${x.o?`<p lang="de" id="opis" hidden>${tap(x.o)}</p>`:''}<p class="note" id="rerr" hidden>Nagranie się nie wczytało. <a href="${DLF}" target="_blank" rel="noopener">Otwórz stronę radia</a></p></div>`;
  function podepnij(){
    const a=$('#ra'), w=$('#wol'); if(!a) return; const napis=()=>{ const z=a.playbackRate<1; w.textContent=z?'Normalne tempo':'Wolniej'; w.setAttribute('aria-pressed',z); }; napis();
    a.onerror=()=>$('#rerr')&&($('#rerr').hidden=false); a.onplay=()=>stopSpeak();
    const o=$('#opb'); if(o) o.onclick=()=>o.setAttribute('aria-expanded',!($('#opis').hidden=!$('#opis').hidden));
    $('#cof').onclick=()=>a.currentTime=Math.max(0,a.currentTime-10);
    w.onclick=()=>{ a.playbackRate=a.defaultPlaybackRate=a.playbackRate<1?1:.8; napis(); };
  }
  const pytania=k=>PYTANIA[k]||PYTANIA.inne, odsluchane=x=>{ if(!znane(x)){ S.radio=[...(S.radio||[]),klucz(x)].slice(-200); save(); } };
  /* ekran audycji: nagranie, potem wybór: sam (pytania od razu) albo z kimś (@@RAZEM-SLUCH) */
  function audycja(kid,x){
    const Q=pytania(x.k), odp=()=>$$('[data-q]').map(t=>t.value.trim());
    view.innerHTML=head(esc(x.t),esc([x.d,x.min].filter(Boolean).join(' · ')),'radio/'+kid)+gracz(x)+
      `<div class="seg" id="jak"><button type="button" class="on" aria-pressed="true" data-jak="sam">Sam</button><button type="button" aria-pressed="false" data-jak="ktos">Z kimś</button></div>
      <div class="card" id="jsam"><h2>Pytania</h2><p class="muted">Odpowiedz po niemiecku, możesz słuchać kilka razy.</p>${Q.map((q,i)=>`<p lang="de">${i+1}. ${q}</p><textarea lang="de" rows="3" data-q="${i}" aria-label="Odpowiedź ${i+1}"></textarea>`).join('')}<div class="row"><button class="btn" id="pk">Skopiuj odpowiedzi do sprawdzenia</button><button class="btn primary" id="ok">${znane(x)?'Wróć do listy':'Odsłuchane'}</button></div></div>
      <div class="card" id="jktos" hidden><h2>Ta sama słuchanka we dwoje</h2><ol class="jkroki"><li>Każdy słucha u siebie i odpowiada na te same pytania.</li><li>Cudze odpowiedzi zobaczysz, gdy oddasz swoje.</li><li>Na końcu sprawdzacie się nawzajem.</li></ol><button class="btn primary wide" id="zapr">Zaproś kogoś</button></div>`+zrodlo;
    podepnij();
    $$('[data-jak]').forEach(b=>b.onclick=()=>{ const k=b.dataset.jak==='ktos'; $('#jsam').hidden=k; $('#jktos').hidden=!k; $$('[data-jak]').forEach(y=>{ y.classList.toggle('on',y===b); y.setAttribute('aria-pressed',y===b); }); });
    $('#zapr').onclick=e=>RAZEM.SLUCH.zaloz(x,odp(),e.target);
    $('#pk').onclick=()=>copy(`Sprawdź moje odpowiedzi do audycji „${x.t}” (Deutschlandfunk). Popraw błędy i krótko je wyjaśnij. Opis audycji: ${x.o}\n\n`+Q.map((q,i)=>`${i+1}. ${q}\n${odp()[i]}`).join('\n\n'));
    $('#ok').onclick=()=>{ if(!znane(x)){ odsluchane(x); track(5); } go('radio/'+kid); };
  }
  ROUTES.radio=radio; window.RADIO={gracz,podepnij,pytania,odsluchane,czytaj,KANALY,szansa,pasuje,rokEgz,wSezonie};
})();
