'use strict';
/* Wyniki: kalendarz, wykresy, „słówka w głowie”, sprint 60 s */
/* ---------- widoki ---------- */
// @@RESULTS: Wyniki: duże liczby, kalendarz miesiąca, jeden wykres (ranking), reszta w spokojnych listach
const nums=list=>`<div class="nums">${list.map(([v,n,sub])=>`<div><b>${v}</b><span>${n}</span>${sub?`<small>${sub}</small>`:''}</div>`).join('')}</div>`;
const facts=list=>`<ul class="facts">${list.map(([a,b,c])=>`<li><span>${a}</span><b>${b}</b>${c?`<small>${c}</small>`:''}</li>`).join('')}</ul>`;
/* wykres rankingu z 30 dni; bez zmian w tym czasie zwraca pusty tekst, a ekran pokazuje zdanie */
function chart(){
  const ks=[...Array(30)].map((_,i)=>addDays(today(),i-29)); let v=START_RATING;
  const past=Object.keys(S.hist).filter(k=>k<ks[0]).sort(); if(past.length) v=S.hist[past.at(-1)];
  const ys=ks.map(k=>v=S.hist[k]??v), min=Math.min(...ys), max=Math.max(...ys);
  if(min===max) return '';
  const y=n=>58-(n-min)/(max-min)*52, line=ys.map((n,i)=>`${i*10},${y(n).toFixed(1)}`).join(' ');
  return `<div class="plot"><span class="hi">${max}</span><span class="lo">${min}</span><svg viewBox="0 0 290 64" preserveAspectRatio="none" role="img" aria-label="ranking z 30 dni, od ${min} do ${max}"><polygon points="0,64 ${line} 290,64"/><polyline points="${line}"/></svg></div>
    <p class="axis"><span>${plDate(ks[0])}</span><span>dziś</span></p>`;
}
/* @@GLOWA: „słówka w głowie” dzień po dniu (S.glowa), zapis od wersji v114. Wcześniejszych dni nie zmyślamy:
   od pierwszego dnia nauki (0 słówek) do pierwszego pomiaru idzie linia przerywana. Cel S.glowaCel, koniec osi = wyjazd (S.trip.d). */
let glowaT=null; const mierzGlowe=()=>{ clearTimeout(glowaT); glowaT=null; const n=inHead(), g=(S.glowa||={}), d=today(); if(n&&g[d]!==n){ g[d]=n; save(); } };
on('rated',()=>{ glowaT??=setTimeout(mierzGlowe,1500); }); on('routed',()=>{ if(!S.glowa?.[today()]) mierzGlowe(); });
function wykresGlowa(){
  mierzGlowe(); const teraz=inHead(); if(!teraz) return '<p class="muted">Wykres ruszy po pierwszych fiszkach.</p>';
  if(!S.glowaCel){ S.glowaCel=[50,100,200,300,500,750,1000,1500,2000,3000,5000].find(x=>x>teraz*1.2)||teraz+1000; save(); }
  const cel=S.glowaCel, dni=Object.keys(S.glowa).sort(), p0=[...Object.keys(S.days),dni[0]].sort()[0], t=k=>Math.round(Date.parse(k)/DAY);
  const wyjazd=S.trip?.d>today()?S.trip.d:'', kon=wyjazd||addDays(today(),14), dl=Math.max(1,t(kon)-t(p0)), max=Math.max(cel,...dni.map(d=>S.glowa[d]))*1.12;
  const x=d=>(t(d)-t(p0))/dl*100, y=n=>100-n/max*100, pkt=dni.map(d=>[x(d),y(S.glowa[d])]), l=a=>a.map(q=>q.map(n=>n.toFixed(2)).join(',')).join(' '), [ex,ey]=pkt.at(-1);
  const zost=t(kon)-t(today()), brak=cel-teraz;
  return `<p class="gteraz" aria-live="polite"><b>${teraz}</b> <span>dziś</span></p>
    <div class="gwyk" data-od="${p0}" data-dl="${dl}" role="img" aria-label="Słówka w głowie: dziś ${teraz}, cel ${cel}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <line class="cel" x1="0" x2="100" y1="${y(cel)}" y2="${y(cel)}"/>${p0<dni[0]?`<polyline class="przed" points="0,100 ${l([pkt[0]])}"/>`:''}
      <polygon points="${pkt[0][0]},100 ${l(pkt)} ${ex},100"/><polyline points="${l(pkt)}"/></svg>
      <span class="gcel" style="top:${y(cel)}%">cel ${cel}</span><i class="gkur" hidden></i><i class="gdot" style="left:${ex}%;top:${ey}%"></i></div>
    <p class="gos"><span>${plDate(p0)}</span><span>${wyjazd?plDate(kon)+', '+esc(S.trip.n||'cel'):plDate(kon)}</span></p>
    <p class="muted">${brak<=0?'Cel osiągnięty. Możesz ustawić wyższy.':wyjazd?`Do celu brakuje ${brak}, czyli ok. ${Math.ceil(brak/zost)} dziennie.`:`Do celu brakuje ${brak}.`}${p0<dni[0]?` Dokładny pomiar jest od ${plDate(dni[0])}.`:''}</p>
    <label class="gcelu">Cel<input type="number" id="gcel" min="10" max="20000" step="10" inputmode="numeric" value="${cel}"></label>`;
}
function bindGlowa(){
  const w=$('.gwyk'), box=$('#glowa'); if(!w) return; $('#gcel').onchange=e=>{ S.glowaCel=Math.min(20000,Math.max(10,Math.round(+e.target.value)||S.glowaCel)); save(); box.innerHTML='<h2>Słówka w głowie</h2>'+wykresGlowa(); bindGlowa(); };
  const dni=Object.keys(S.glowa).sort(), kur=$('.gkur',w), dot=$('.gdot',w), t=k=>Math.round(Date.parse(k)/DAY), poz=d=>(t(d)-t(w.dataset.od))/w.dataset.dl*100, dom=dot.getAttribute('style');
  const pokaz=d=>{ $('.gteraz').innerHTML=`<b>${S.glowa[d]}</b> <span>${d===today()?'dziś':plDate(d)}</span>`; };
  w.onpointermove=w.onpointerdown=e=>{ const r=w.getBoundingClientRect(), p=(e.clientX-r.left)/r.width*100, d=dni.reduce((a,b)=>Math.abs(poz(b)-p)<Math.abs(poz(a)-p)?b:a);
    kur.hidden=false; kur.style.left=poz(d)+'%'; dot.style.left=poz(d)+'%'; const pl=$$('polyline:not(.przed)',w)[0].getAttribute('points').split(' ')[dni.indexOf(d)]; dot.style.top=pl.split(',')[1]+'%'; pokaz(d); };
  w.onpointerleave=()=>{ kur.hidden=true; dot.setAttribute('style',dom); pokaz(dni.at(-1)); };
}
/* @@ILE-PAMIETASZ: odsetek słówek przypomnianych bez podpowiedzi przy powtórkach z ostatnich 30 dni i jak apka przez to zmienia odstępy (js/pamiec.js mnoznik) */
function ilePamietasz(){
  const {n,o}=bilansPamieci(30); if(n<20) return `<p class="muted">Pokaże się po 20 powtórkach zrobionych co najmniej dzień po nauce${n?` (na razie ${n})`:''}.</p>`;
  const p=Math.round(o/n*100), m=mnoznik(), zm=Math.round(Math.abs(m-1)*100);
  return `<p class="gteraz"><b>${p}%</b> <span>z ${n} powtórek w 30 dni</span></p><p class="muted">Bez podpowiedzi. Cel to ok. ${CEL_PAMIECI*100}%: wyżej szkoda czasu na za częste powtórki, niżej za dużo uczysz się od nowa. ${zm<3?'Odstępy są takie, jak dla przeciętnej pamięci.':`Odstępy są dopasowane do Ciebie: o ${zm}% ${m>1?'dłuższe':'krótsze'} niż zwykle.`}</p>`;
}
/* kalendarz miesiąca: pełne kółko = cel zrobiony, jasne = była nauka */
let calShift=0;
function calendar(){
  const d=new Date(); d.setDate(1); d.setHours(12); d.setMonth(d.getMonth()+calShift);
  const n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(), lead=(d.getDay()+6)%7, key=i=>today(new Date(d.getFullYear(),d.getMonth(),i,12));
  const met=[...Array(n)].filter((_,i)=>S.met[key(i+1)]).length;
  return `<div class="calh"><button class="mini" id="calp" aria-label="Poprzedni miesiąc">‹</button><h2>${d.toLocaleDateString('pl-PL',{month:'long',year:'numeric'})}</h2><button class="mini" id="caln" aria-label="Następny miesiąc" ${calShift>=0?'disabled':''}>›</button></div>
    <div class="cal">${['pn','wt','śr','cz','pt','so','nd'].map(x=>`<span>${x}</span>`).join('')}${'<i></i>'.repeat(lead)}${[...Array(n)].map((_,i)=>{ const k=key(i+1);
      return `<b class="${S.frozen[k]?'frozen':S.met[k]?'met':S.days[k]?'some':''}${k===today()?' now':''}" title="${plDate(k)}: ${S.days[k]||0}">${i+1}</b>`; }).join('')}</div>
    <p class="muted">Dni z celem: ${met}. Jasne kółko to dzień z nauką, ale bez celu.</p>`;
}
const bindCal=()=>{ const go=n=>{ calShift+=n; $('#calbox').innerHTML=calendar(); bindCal(); }; $('#calp').onclick=()=>go(-1); $('#caln').onclick=()=>go(1); };
ROUTES.wyniki=()=>{
  const tests=Object.keys(S.tests).sort().reverse(), best=Math.max(S.rating,...Object.values(S.hist)), plot=chart();
  const row=k=>{ const x=S.tests[k]; return [`${plDate(k)} <span class="squares" aria-hidden="true">${squares(x.a)}</span>`,`${x.a.filter(Boolean).length}/${TESTN}`,`${x.d>=0?'+':''}${x.d}`]; };
  calShift=0;
  view.innerHTML=head('Wyniki','','start')+
  nums([[streak(),'dni z rzędu',`rekord ${bestStreak()}`+(S.freeze?`, zamrożenia: ${S.freeze}`:'')],[inHead(),'słówek w głowie',`z ${wordCards().length} w obiegu`],[known(),'utrwalonych','7 dni i więcej'],[activeWords(),'piszesz z pamięci','']])+
  `<section class="card" id="glowa"><h2>Słówka w głowie</h2>${wykresGlowa()}</section>
  <section class="card" id="ilepam"><h2>Ile pamiętasz przy powtórce</h2>${ilePamietasz()}</section>
  <section class="card" id="calbox">${calendar()}</section>
  <section class="card"><h2>Ranking</h2><p class="rating">${S.rating}</p>${plot?plot+`<p class="muted">Ostatnie 30 dni. Szczyt: ${best}.</p>`:`<p class="muted">${tests.length?'Bez zmian od 30 dni. Ranking ruszy po następnym teście dnia.':'Ranking ruszy po pierwszym teście dnia. Wtedy pojawi się tu wykres.'}</p>`}${S.tests[today()]?'':'<a class="btn" href="#/test">Test dnia</a>'}</section>
  ${contractCard()}
  <section class="card" id="recs"></section>
  ${tests.length?`<section class="card"><h2>Testy dnia</h2>${facts(tests.slice(0,5).map(row))}${tests.length>5?`<details><summary>Starsze (${tests.length-5})</summary>${facts(tests.slice(5).map(row))}</details>`:''}</section>`:''}
  ${PROFILES.length>1?`<section class="card"><h2>Na tym telefonie</h2>${facts(board().map(r=>[r.me?`<b>${esc(r.name)}</b>`:esc(r.name),r.r,`${r.m} pkt w 7 dni`]))}</section>`:''}`;
  bindCal(); bindContract(); bindGlowa();
};

/* ---------- sprint 60 s ---------- */
let blitzTimer=null;
ROUTES.sprint=()=>{
  clearInterval(blitzTimer);
  view.innerHTML=head('Sprint','60 sekund. Błąd kosztuje 3 sekundy.',S.mode==='sgh'?'gry':'start')+`<div class="card center"><p>Rekord: <b>${S.blitz||0}</b></p>${zakresHTML()}<button class="btn primary" id="go">Start</button></div>`;
  zakresKlik();
  $('#go').onclick=()=>{
    const wszystkie=raz(allWords().filter(w=>wZakresie(w)&&w.de&&w.pl)), seen=wszystkie.filter(w=>S.srs[w.id]);
    const pool=seen.length>=30?wazone(seen):shuffle(wszystkie);
    let i=0, score=0, end=Date.now()+60000;
    const finish=()=>{ clearInterval(blitzTimer); blitzTimer=null; keys(null); const old=S.blitz||0, rec=score>old; if(rec) S.blitz=score; save();
      view.innerHTML=head('Sprint','','start')+`<div class="card center"><p class="rating">${score}</p><p>${rec?`Nowy rekord, +${score-old}.`:score===old?'Wyrównany rekord. Jeden więcej i jest Twój.':`Do rekordu: ${old-score+1}.`}</p><div class="row center"><button class="btn primary" id="again">Jeszcze raz</button><a class="btn" href="#/start">Na start</a></div></div>`;
      $('#again').onclick=()=>{ ROUTES.sprint(); $('#go').click(); }; emit('solo','sprint',score); };
    const next=()=>{
      const w=pool[i++%pool.length];
      const wrong=preferPos(w,shuffle(allWords().filter(x=>x.pl&&x.deck===w.deck)).concat(shuffle(WORDS)).filter(x=>x.pl!==w.pl));
      const opts=shuffle([w.pl,...[...new Set(wrong.map(x=>x.pl))].slice(0,3)]);
      view.innerHTML=head('Sprint','','start')+`<div class="bar timer"><i id="tl"></i></div><div class="card center"><p class="muted" id="sc">${score} · rekord ${S.blitz||0}</p><p class="prompt ${gender(w.de)}">${esc(w.de)}</p><div class="opts">${opts.map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
      tick();
      const btns=$$('[data-o]');
      const pickOpt=b=>{ if(btns[0].disabled) return; btns.forEach(x=>{x.disabled=true; if(x.dataset.o===w.pl) x.classList.add('right');});
        const ok=b.dataset.o===w.pl; emit('answer',ok);
        punkt(w.id,ok,PKT.pary); if(ok){ score++; track(1); } else { b.classList.add('wrong'); end-=3000; }
        setTimeout(()=>{ if(location.hash==='#/sprint' && blitzTimer) next(); },ok?200:900); };
      btns.forEach(b=>b.onclick=()=>pickOpt(b)); keys(e=>{ const b=btns[+e.key-1]; if(b) pickOpt(b); });
    };
    const tick=()=>{ const left=end-Date.now(), bar=$('#tl'); if(bar) bar.style.width=Math.max(0,left/600)+'%'; if(left<=0&&blitzTimer) finish(); };
    blitzTimer=setInterval(tick,200); next();
  };
};

/* po rundzie: co zyskane i ile do celu */
let roundXp=S.xp;
on('route',()=>{ roundXp=S.xp; combo=0; showCombo();
  if(location.hash!=='#/sprint'){ clearInterval(blitzTimer); blitzTimer=null; } if(location.hash!=='#/test') clearInterval(testTimer); });
on('done',(title,msg,back,real)=>{
  if(!real||freeMode()) return;
  const left=S.goal-(S.days[today()]||0), card=$('#view .card');
  if(card) $('.row',card).insertAdjacentHTML('beforebegin',`<p class="gain">+${S.xp-roundXp} pkt</p><p class="muted">${left>0?`Do celu dziennego zostało ${left}.`:!S.tests[today()]?'Cel zrobiony. Test dnia wciąż czeka.':'Cel zrobiony.'}</p>`);
});

/* ustawienia: dźwięk i PIN */
on('render:settings',()=>{
  view.querySelector('.ph').nextElementSibling.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn" id="pinset">${ME?.pin?'Zmień PIN':'Ustaw PIN'}</button>${ME?.pin?'<button class="btn" id="pindel">Usuń PIN</button>':''}</div>
    <label class="switch"><input type="checkbox" id="snd" ${S.sound?'checked':''}> Dźwięki</label>`);
  const setPin=v=>{ const p=PROFILES.find(x=>x.id===ME.id); p.pin=v?pinHash(v):''; ME.pin=p.pin; saveProfiles(); CHMURA.pin(p); toast(v?'PIN zapisany':'PIN usunięty'); route(); };
  $('#pinset').onclick=()=>{ const v=prompt('Nowy PIN:'); if(v) setPin(v.slice(0,12)); };
  const del=$('#pindel'); if(del) del.onclick=()=>setPin('');
  $('#snd').onchange=e=>{ S.sound=e.target.checked; save(); };
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ useShelter(); decay(); settle(); } });
