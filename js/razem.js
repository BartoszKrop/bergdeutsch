'use strict';
/* @@RAZEM: wspólna gra i zadania przez internet, każdy na swoim telefonie: pokoje, zaproszenia, odświeżanie stanu.
   Stan pokoju leży w Supabase (docs/supabase.sql @@POKOJE); apka pyta o zmiany co sekundę, więc zgaszony ekran niczego nie psuje.
   Pojedynek: js/razem-gra.js, zestaw zadań: js/razem-zestaw.js. Teksty innych osób zawsze przez esc(). */
const RAZEM=(()=>{
  const CZ='bergdeutsch.razem.'+(ME?.id||''), rpc=(f,a)=>CHMURA.slownik(f,a), ja=ME?.id||'', imie=()=>String(ME?.name||'?').slice(0,24);
  const EKRAN={}; let P=null, off=0, tok=0, brak=0, rysuj=null, wysyla=null;
  const czeka=()=>readJSON(CZ,{}), zapiszCz=o=>{ try{ Object.keys(o).length?localStorage.setItem(CZ,JSON.stringify(o)):localStorage.removeItem(CZ); }catch(e){} };
  const teraz=()=>Date.now()+off, tu=id=>location.hash.startsWith('#/razem/'+id);
  const moj=()=>P?.gracze[ja]||{}, inni=()=>Object.entries(P?.gracze||{}).filter(([id])=>id!==ja), gracze=()=>[[ja,moj()],...inni()].filter(([,g])=>g.n);
  /* wiersz z bazy + to, czego jeszcze nie udało się wysłać */
  function przyjmij(w){
    if(w.teraz) off=Date.parse(w.teraz)-Date.now();
    if(!w.gracze||P&&P.id===w.id&&w.rev<P.rev) return false;
    const c=czeka()[w.id]; if(c) w.gracze[ja]={n:imie(),...w.gracze[ja],...c}; P=w; return true;
  }
  /* zapis własnego stanu: najpierw u siebie, potem w bazie; bez sieci czeka i idzie przy następnym odświeżeniu */
  /* @@SOLO: egzamin testowy robiony samemu to „pokój” tylko w telefonie (#/razem/SAM): bez bazy, sieci i zaproszeń. zKims() zakłada z niego prawdziwy pokój
     z tymi samymi zadaniami, odpowiedziami i szkicami */
  const SOLO='SAM', SL='bergdeutsch.egzamin.'+ja, solo=()=>readJSON(SL,null), zapiszSolo=x=>{ try{ x?localStorage.setItem(SL,JSON.stringify(x)):localStorage.removeItem(SL); }catch(e){} };
  const szkice=id=>P.dane.z.map((z,i)=>`bergdeutsch.szkic.${ja}.${id}.${i}`);
  function sam(dane){ zapiszSolo({id:SOLO,typ:'zestaw',autor:ja,dane,gracze:{[ja]:{n:imie()}},rev:1}); P=solo(); szkice(SOLO).forEach(k=>localStorage.removeItem(k)); P=null; go('razem/'+SOLO); }
  async function zKims(b){
    if(!CHMURA.kod) return bezChmury(); const x=P, id=await nowy('zestaw',x.dane,b); if(!id) return;
    const c=czeka(); c[id]=x.gracze[ja]; zapiszCz(c); const na=szkice(id); szkice(SOLO).forEach((k,i)=>{ const v=localStorage.getItem(k); if(v!==null){ localStorage.setItem(na[i],v); localStorage.removeItem(k); } });
    zapiszSolo(null); P=null; go('razem/'+id);
  }
  function stan(o){ if(!P) return Promise.resolve(); if(P.id===SOLO){ P.gracze[ja]={...P.gracze[ja],...o}; zapiszSolo(P); return Promise.resolve(); } P.gracze[ja]={n:imie(),...P.gracze[ja],...o}; const c=czeka(); c[P.id]={...c[P.id],...o}; zapiszCz(c); return wyslij(P.id); }
  function wyslij(id){
    if(wysyla) return wysyla.then(()=>czeka()[id]?wyslij(id):null);
    const co=czeka()[id]; if(!co) return Promise.resolve();
    return wysyla=rpc('pokoj_stan',{pokoj:id,profil:ja,nazwa:imie(),stan:co}).then(w=>{
      const c=czeka(); if(c[id]){ Object.keys(co).forEach(k=>{ if(JSON.stringify(c[id][k])===JSON.stringify(co[k])) delete c[id][k]; }); if(!Object.keys(c[id]).length) delete c[id]; zapiszCz(c); }
      if(w?.brak||w?.pelny){ const d=czeka(); delete d[id]; zapiszCz(d); if(w.pelny&&tu(id)){ toast('W tym pokoju jest już 8 osób.'); go('razem'); } }
      else if(P?.id===id){ /* z odpowiedzią na zapis mogły przyjść zmiany innych: następne pytanie do bazy już ich nie zgłosi */
        const przed=JSON.stringify([inni(),P.start]); if(przyjmij(w)&&tu(id)&&JSON.stringify([inni(),P.start])!==przed) rysuj?.(); } siec(true);
    },()=>siec(false)).finally(()=>{ wysyla=null; });
  }
  const siec=ok=>{ brak=ok?0:brak+1; const el=$('#rsiec'); if(el) el.hidden=brak<3; };
  async function petla(id,my){
    let raz1=true;
    while(my===tok&&tu(id)){
      await new Promise(r=>setTimeout(r,raz1?150:document.hidden?5000:P?.dane.tryb==='kto'||P?.typ==='bomba'?600:P?.typ==='zestaw'||P?.typ==='kategorie'?2500:1000)); raz1=false;
      if(my!==tok||!tu(id)) return; if(document.hidden) continue;
      if(czeka()[id]) await wyslij(id);
      try{ const w=await rpc('pokoj_czytaj',{pokoj:id,znana:P?.rev||0}); siec(true); if(my!==tok) return; if(w.brak) return nieMa(); if(przyjmij(w)) rysuj?.(); }catch(e){ siec(false); }
    }
  }
  const nieMa=()=>{ P=null; view.innerHTML=head('Nie ma takiego pokoju','Mógł zostać usunięty albo w kodzie jest literówka.','razem')+'<a class="btn primary wide" href="#/razem">Do pokoi</a>'; };
  const bezChmury=()=>{ view.innerHTML=head('Razem','Wspólna gra i zadania przez internet.',wroc())+'<section class="card"><p>Najpierw połącz to urządzenie wspólnym kodem. Potem każdy gra na swoim telefonie.</p><a class="btn primary wide" href="#/wiecej">Ustawienia: Kilka urządzeń</a></section>'; };
  async function pokoj(id,rest){
    const my=++tok; id=id.toUpperCase(); rysuj=null;
    if(id===SOLO){ P=solo(); if(!P) return location.replace('#/razem/egzamin'); rysuj=EKRAN.zestaw(rest)||null; return; }
    if(P?.id!==id){
      P=null; view.innerHTML=head('Razem','','razem')+'<p class="muted center">Łączę…</p>';
      try{ const w=await rpc('pokoj_czytaj',{pokoj:id,znana:0}); if(my!==tok||!tu(id)) return; if(w.brak) return nieMa(); przyjmij(w); }
      catch(e){ if(my===tok) view.innerHTML=head('Razem','','razem')+`<p class="note">${esc(CHMURA.tekst(e))}</p><button class="btn primary wide" onclick="route()">Spróbuj jeszcze raz</button>`; return; }
      if(!P.gracze[ja]) await stan({}); if(my!==tok||!P) return;
    }
    const ekran=EKRAN[P.dane.roz?'rozmowa':P.typ]; if(!ekran) return nieMa();
    rysuj=ekran(rest)||null; petla(id,my);
  }
  async function nowy(typ,dane,b){
    if(b) b.disabled=true;
    try{ const id=await rpc('pokoj_nowy',{profil:ja,nazwa:imie(),typ_:typ,dane_:dane}); return id; }
    catch(e){ toast(CHMURA.tekst(e)); if(b) b.disabled=false; return null; }
  }
  const adres=id=>location.href.split('#')[0]+'#/razem/'+id;
  /* zaproszenie: kod i link; każdy, kto ma profil w apce, widzi je też na swoim starcie */
  const zapros=()=>`<section class="card center zapros"><p class="muted">Kod pokoju</p><p class="kodp" aria-label="Kod ${P.id.split('').join(' ')}">${esc(P.id)}</p><button class="btn wide" id="rlink">Wyślij zaproszenie</button><p class="muted">${P.dane.wyz?.dla?`${esc(P.dane.wyz.dlaN||'Wybrana osoba')} zobaczy to wyzwanie u siebie na starcie.`:'Znajomi z apki zobaczą je też u siebie na starcie.'}</p></section>`;
  document.addEventListener('click',async e=>{ if(!e.target.closest?.('#rlink')||!P) return; const u=adres(P.id), t=P.dane.wyz?`Rzucam Ci wyzwanie po niemiecku. ${P.dane.wyz.nazwa}`:RAZEM.SLUCH.jest(P.dane)?`Posłuchajmy tego samego po niemiecku i sprawdźmy się. ${P.dane.tytul}`:P.typ==='zestaw'?'Zróbmy razem zestaw zadań z niemieckiego':`Zagrajmy po niemiecku. ${P.dane.tytul}`;
    try{ if(navigator.share) await navigator.share({title:'Bergdeutsch',text:`${t}. Kod: ${P.id}`,url:u}); else { await navigator.clipboard.writeText(u); toast('Link skopiowany.'); } }catch(x){ if(x.name!=='AbortError') prompt('Link do pokoju:',u); } });
  const pasekSieci='<p class="note" id="rsiec" role="status" hidden>Brak połączenia. Odpowiedzi są zapisane i wyślą się same.</p>';

  /* ---------- lista pokoi ---------- */
  const TYP={pojedynek:'Pojedynek',zestaw:'Zestaw',bomba:'Bomba',kategorie:'Kategorie',tabu:'Tabu'}, IKONA={pojedynek:'#/pojedynek',zestaw:'#/proba',bomba:'#/bomba',kategorie:'#/kategorie',tabu:'#/tabu'};
  /* gry do wyboru poza pojedynkiem i zestawem: [ekran zakładania, ikona, nazwa, opis] */
  const WIECEJ=[['rozmowa','rozmowa','Rozmowa na dwa telefony','Na głos. Każde z was wie coś innego'],['bomba','bomba','Bomba','Na żywo. Bomba leci z telefonu na telefon'],['tabu','tabu','Tabu','Na żywo. Jedno opisuje, reszta zgaduje'],['kategorie','kategorie','Kategorie','Państwa-miasta po niemiecku'],['zdania','wyscig','Wyścig zdań','Ułóżcie zdanie z klocków'],['pary','pary1v1','Łączenie par','3 rundy po 6 par'],
    ['rodzaj','przetrwanie','Rodzajniki','der, die czy das na czas'],['liczby','liczby1v1','Liczby ze słuchu','Ceny i godziny'],['wisielec','wisielec','Wisielec','To samo słowo dla wszystkich'],['skad','skad','Gdzie to padło?','Zdanie z dialogu, zgadnijcie sytuację']], reszta=x=>Object.entries(x.gracze||{}).filter(([id])=>id!==ja).map(([,g])=>g.n);
  const wMoim=x=>!!x.gracze?.[ja], obcy=x=>!wMoim(x)&&(!x.dla||x.dla===ja), gotowy=x=>Object.keys(x.gracze||{}).length>1&&Object.values(x.gracze).every(g=>g.koniec);
  const opis=x=>{ const g=Object.entries(x.gracze||{}), z=reszta(x);
    if(gotowy(x)&&RAZEM.SLUCH.jest(x)) return 'oddane, sprawdźcie się nawzajem · z: '+esc(z.join(', '));
    if(gotowy(x)) return g.sort(([,a],[,b])=>(b.pkt||0)-(a.pkt||0)).map(([,a])=>`${esc(a.n)} ${a.pkt||0}${x.typ==='zestaw'?'%':''}`).join(' · ');
    return !z.length?'czeka na drugą osobę':x.gracze[ja]?.koniec?'czekasz: '+esc(g.filter(([,a])=>!a.koniec).map(([,a])=>a.n).join(', ')):'z: '+esc(z.join(', ')); };
  const wiersz=x=>`<a class="tile" href="#/razem/${esc(x.id)}">${tileIcon(RAZEM.SLUCH.jest(x)?'#/radio':RAZEM.rozmowa(x)?'#/rozmowa':IKONA[x.typ]||'#/pojedynek')}<div><h3>${esc(x.tytul||TYP[x.typ]||'')}</h3><p>${obcy(x)?(x.dla===ja?'wyzwanie od: ':'zaprasza: ')+esc(x.gracze?.[x.autor]?.n||''):opis(x)}</p></div></a>`;
  /* bilans pojedynków z każdą osobą, tylko gry we dwoje */
  function bilans(l){ const b={}; l.filter(x=>x.typ==='pojedynek'&&wMoim(x)&&gotowy(x)&&Object.keys(x.gracze).length===2).forEach(x=>{ const [id,o]=Object.entries(x.gracze).find(([k])=>k!==ja), m=x.gracze[ja], r=b[id]||=[o.n,0,0]; if(m.pkt>o.pkt) r[1]++; else if(m.pkt<o.pkt) r[2]++; }); return Object.values(b); }
  const lista=async()=>await rpc('pokoje_lista',{profil:ja})||[];
  /* @@RAZEM-LISTA: w trybie codziennym wszystko razem; w biznesowym „Egzamin testowy” (razem/egzamin: sam albo z kimś) i osobno gry (z „Ucz się”) */
  const wroc=()=>'gry';
  function start(egz){
    P=null; const my=++tok, sgh=S.mode==='sgh', tu_=x=>egz?x.typ==='zestaw'&&!RAZEM.SLUCH.jest(x):!sgh||x.typ!=='zestaw';
    const moj_=egz&&solo(), ile=moj_?moj_.dane.z.filter((z,i)=>moj_.gracze[ja]['z'+i]).length:0, wToku=moj_&&ile<moj_.dane.z.length;
    const kodf=!CHMURA.kod?'':`<form class="row kodf" id="rkod"><input name="k" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Kod pokoju" aria-label="Kod pokoju"><button class="btn">Dołącz</button></form><div id="rlista"><p class="muted">Szukam pokoi…</p></div>`;
    view.innerHTML=egz?head('Egzamin testowy','Rozwiązujesz sam albo z kimś, na tych samych zadaniach.','sghstart')+(moj_?`<div class="list"><a class="tile" href="#/razem/${SOLO}">${tileIcon('#/proba')}<div><h3>${wToku?'Wróć do egzaminu':'Ostatni egzamin'}</h3><p>${esc(moj_.dane.tytul)} · oddane ${ile} z ${moj_.dane.z.length}</p></div></a></div>`:'')+`<button type="button" class="btn ${wToku?'':'primary'} wide" id="elos">Losuj egzamin</button><p class="center"><a href="#/razem/nowy/zestaw">Wybiorę zadania</a></p>`+(kodf?'<h2 class="sec">Z kimś</h2>'+kodf:'')
      :head('Razem','Każdy na swoim telefonie, w tym samym czasie albo gdy ma chwilę.',wroc())+
      `<div class="list"><a class="tile" href="#/razem/nowy/pojedynek">${tileIcon('#/pojedynek')}<div><h3>Pojedynek na słówka</h3><p>Te same pytania, liczy się też szybkość</p></div></a>${sgh?'':`
      <a class="tile" href="#/razem/nowy/zestaw">${tileIcon('#/proba')}<div><h3>Zestaw zadań</h3><p>Robicie to samo, potem sprawdzacie się nawzajem</p></div></a>`}</div>
      ${kodf}<h2 class="sec">Więcej gier</h2><div class="list">${WIECEJ.map(([g,i,n,o])=>`<a class="tile" href="#/razem/nowy/${g}">${tileIcon('#/'+i)}<div><h3>${n}</h3><p>${o}</p></div></a>`).join('')}</div>`;
    const el=$('#elos'); if(el) el.onclick=()=>{ if(wToku&&ile&&!confirm('Masz niedokończony egzamin. Zastąpić go nowym?')) return; EKRAN.losuj(); };
    if(!CHMURA.kod) return;
    $('#rkod').onsubmit=e=>{ e.preventDefault(); const k=e.target.k.value.trim().toUpperCase(); /^[A-Z]{4}$/.test(k)?go('razem/'+k):toast('Kod ma cztery litery.'); };
    lista().then(w=>{ if(my!==tok||!$('#rlista')) return; const l=w.filter(x=>tu_(x)&&(wMoim(x)||obcy(x))), cz=(t,x)=>x.length?`<h2 class="sec">${t}</h2><div class="list">${x.map(wiersz).join('')}</div>`:'', m=l.filter(wMoim), b=bilans(l);
      $('#rlista').innerHTML=cz('Zaproszenia',l.filter(x=>obcy(x)&&!gotowy(x)))+cz('W trakcie',m.filter(x=>!gotowy(x)))+(b.length?`<h2 class="sec">Bilans pojedynków</h2><table class="board">${b.map(([n,w,p])=>`<tr><td>${esc(n)}</td><td>Ty ${w} : ${p} ${esc(n)}</td></tr>`).join('')}</table>`:'')+cz('Zakończone',m.filter(gotowy).slice(0,12)); },
      e=>{ if(my===tok&&$('#rlista')) $('#rlista').innerHTML=`<p class="note">${esc(CHMURA.tekst(e))}</p>`; });
  }
  ROUTES.razem=(id,...rest)=>!ME?null:!CHMURA.kod&&!(id===SOLO||S.mode==='sgh'&&(id==='egzamin'||id==='nowy'&&rest[0]==='zestaw'))?bezChmury():!id||id==='egzamin'?start(!!id&&S.mode==='sgh'):id==='nowy'?(tok++,P=null,EKRAN['nowy-'+rest[0]]||start)():pokoj(id,rest);
  on('route',n=>{ if(n!=='razem') tok++; });
  /* @@RAZEM-ZAPROSZENIA: świeże zaproszenie znajomego na górze startu; pytanie do bazy co pół minuty, tylko gdy start jest na ekranie */
  let spr=0, zapr=[];
  const pokaz=()=>{ $('#zaproszenie')?.remove(); const x=zapr[0], h=location.hash.slice(2)||'start'; if(!x||!/^(sgh)?start$/.test(h)) return;
    const a=document.createElement('a'); a.id='zaproszenie'; a.className='zaproszenie'; a.href='#/razem/'+x.id; a.innerHTML=`<b>${esc(x.gracze?.[x.autor]?.n||'Ktoś')} ${x.dla===ja?'rzuca Ci wyzwanie':'zaprasza'}</b><span>${esc(x.tytul||TYP[x.typ])}</span>`;
    const p=$('#view>.ph'), d=$('#view .rusz'); p?p.after(a):d?d.append(a):view.prepend(a); };
  const naStarcie=()=>/^(sgh)?start$/.test(location.hash.slice(2)||'start')&&CHMURA.kod&&ME;
  const sprawdz=ile=>{ if(!naStarcie()||document.hidden) return; pokaz(); if(Date.now()-spr<ile) return; spr=Date.now();
    lista().then(l=>{ zapr=l.filter(x=>obcy(x)&&x.autor!==ja&&!gotowy(x)); pokaz(); },()=>{}); };
  on('routed',()=>sprawdz(1e4)); setInterval(()=>sprawdz(25e3),3e4); document.addEventListener('visibilitychange',()=>sprawdz(1e4));
  return {lista,wiersz,EKRAN,SOLO,sam,zKims,rpc,nowy,stan,moj,inni,gracze,teraz,zapros,pasekSieci,ja,wejdzDo:id=>{ P=null; go('razem/'+id); },odswiez:()=>rysuj?.(),przyjmij,get P(){ return P; }};
})();
