'use strict';
/* ================= RANKING, TEST DNIA, KONTRAKT ================= */
const START_RATING=800, DECAY=5, TESTN=12, SEC=10;
const plDate=k=>k.slice(8)+'.'+k.slice(5,7);
const addDays=(k,n)=>{const d=new Date(k+'T12:00'); d.setDate(d.getDate()+n); return today(d);};
const setRating=v=>{ S.rating=Math.max(100,Math.round(v)); S.hist[today()]=S.rating; };

/* ---------- dźwięk i wibracja (dyskretnie) ---------- */
let actx;
function beep(f){ if(!S.sound) return; try{ actx ||= new (window.AudioContext||window.webkitAudioContext)(); actx.resume();
  const o=actx.createOscillator(), g=actx.createGain(), t=actx.currentTime; o.frequency.value=f;
  g.gain.setValueAtTime(.05,t); g.gain.exponentialRampToValueAtTime(.001,t+.09); o.connect(g).connect(actx.destination); o.start(t); o.stop(t+.1); }catch(e){} }
const buzz=p=>navigator.userActivation?.hasBeenActive!==false && navigator.vibrate?.(p);

/* ---------- punkty i ciąg poprawnych ---------- */
let combo=0;
function climb(n){ S.xp+=n; const d=today(); S.xpd[d]=(S.xpd[d]||0)+n; save(); }
function showCombo(){ let e=$('#combo'); if(!e){ e=document.createElement('div'); e.id='combo'; }
  /* siedzi w nagłówku ekranu, w przepływie strony, więc niczego nie zasłania */
  const host=$('#view .ph')||document.body; if(e.parentNode!==host) host.append(e);
  e.hidden=combo<3||freeMode(); e.textContent=combo+' z rzędu'+(combo>=10?' · punkty ×2':''); }
function answered(ok){
  combo=ok?combo+1:0; showCombo();
  if(!ok){ beep(160); buzz(60); return; }
  S.st.bestCombo=Math.max(S.st.bestCombo||0,combo); beep(440+Math.min(combo,12)*25); buzz(12);
  if(combo>=10&&!freeMode()) climb(1); else save();
}
function gev(k){ S.st[k]=(S.st[k]||0)+1; save(); }
on('answer',answered);
new MutationObserver(()=>{ if(combo>=3) showCombo(); }).observe(view,{childList:true});
on('route',()=>{ const e=$('#combo'); if(e) e.hidden=true; });
on('track',(n,just)=>{ climb(n);
  if(just && streak()%7===0 && S.freeze<2){ S.freeze++; toast('Zarobione zamrożenie serii.'); save(); } });

/* ---------- zamrożenie serii ---------- */
function useShelter(){
  if(freeMode()) return;
  const miss=[]; const d=new Date();
  for(let i=0;i<3;i++){ d.setDate(d.getDate()-1); const k=today(d); if(S.met[k]) break; miss.push(k); }
  if(!miss.length || miss.length>2 || miss.length>S.freeze) return;
  if(!S.met[addDays(today(),-miss.length-1)]) return;
  miss.forEach(k=>{S.met[k]=1; S.frozen[k]=1;}); S.freeze-=miss.length; save(); toast('Zużyte zamrożenie serii: '+miss.length);
}

/* ---------- ranking spada za dni bez testu ---------- */
function decay(){
  let k=addDays(S.decayed,1), lost=0;
  while(k<today()){ if(!freeMode() && !S.tests[k] && Object.keys(S.tests).length) lost+=DECAY; k=addDays(k,1); }
  S.decayed=addDays(today(),-1)>S.decayed?addDays(today(),-1):S.decayed;
  if(lost){ const before=S.rating; setRating(Math.max(START_RATING-200,S.rating-lost)); if(before>S.rating) toast(`Ranking −${before-S.rating} za dni bez testu.`); }
  save();
}

/* ---------- ile słówek siedzi w głowie (szacunek z powtórek) ---------- */
function inHead(at=Date.now()){
  return Math.round(wordCards().reduce((sum,[,c])=>{
    if(!c.ivl) return sum+.3;
    const since=Math.max(0,(at-(c.due-c.ivl*DAY))/DAY);
    return sum+Math.pow(.9,since/c.ivl); },0));
}

/* ---------- kontrakt: stawiasz punkty rankingu ---------- */
function settle(){
  const c=S.contract; if(!c||c.result) return;
  for(let i=0;i<c.days;i++){ const k=addDays(c.from,i);
    if(k>today() || (k===today()&&!S.met[k])) return;
    if(!S.met[k]){ c.result='lost'; setRating(S.rating-c.stake); save(); return; } }
  c.result='won'; setRating(S.rating+c.stake); save();
}
function contractCard(){
  const c=S.contract;
  if(c && !c.result){
    const n=[...Array(c.days)].map((_,i)=>S.met[addDays(c.from,i)]?1:0);
    return `<section class="card"><h2>Kontrakt: ${c.days} dni, stawka ${c.stake}</h2><div class="pips">${n.map(x=>`<i class="${x?'on':''}"></i>`).join('')}</div>
      <p class="muted">${n.filter(Boolean).length}/${c.days}. Jeden dzień bez celu i tracisz ${c.stake} punktów rankingu.</p></section>`;
  }
  return `<section class="card"><h2>Kontrakt</h2>${c?`<p class="${c.result==='won'?'ok':'bad'}">Ostatni: ${c.result==='won'?'+':'−'}${c.stake} (${c.days} dni)</p>`:''}
    <p class="muted">Postaw punkty rankingu na to, że zrobisz cel każdego dnia.</p>
    <div class="row">${[[3,15],[7,40],[14,100]].map(([d,s])=>`<button class="btn" data-ct="${d}:${s}">${d} dni · ±${s}</button>`).join('')}</div></section>`;
}
function bindContract(){ $$('[data-ct]').forEach(b=>b.onclick=()=>{ const [days,stake]=b.dataset.ct.split(':').map(Number);
  if(!confirm(`Kontrakt na ${days} dni za ${stake} punktów. Nie da się go anulować. Wchodzisz?`)) return;
  S.contract={from:S.met[today()]?addDays(today(),1):today(),days,stake}; save(); route(); }); }

/* ---------- test dnia: jedna próba, te same pytania dla każdego ---------- */
function seeded(seed){ let h=2166136261; for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
  return ()=>{ h=Math.imul(h^(h>>>15),2246822507); h=Math.imul(h^(h>>>13),3266489909); return ((h^=h>>>16)>>>0)/4294967296; }; }
function testSet(day){
  const rnd=seeded('test:'+day), pool=WORDS.filter(w=>w.de&&w.pl), nouns=pool.filter(w=>/^(der|die|das) /.test(w.de)), take=a=>a[Math.floor(rnd()*a.length)];
  const mix=a=>a.map(o=>[rnd(),o]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  const qs=[];
  /* 4 rozpoznania, 4 rodzajniki, 2 wpisywane, 2 ze słuchu */
  for(const kind of mix(['rec','rec','rec','rec','art','art','art','art','type','type','ear','ear'])){
    const from=kind==='art'?nouns:kind==='type'?pool.filter(w=>w.de.length<22):pool;
    let w; do{ w=take(from); }while(qs.some(q=>q.w===w));
    const key=kind==='ear'?'pl':'de', near0=pool.filter(x=>x.deck===w.deck&&x.de!==w.de&&x.pl!==w.pl), near1=near0.filter(x=>posOf(x.de)===posOf(w.de)), near=near1.length>=3?near1:near0, opts=[w[key]];
    for(let i=0;i<60&&opts.length<4;i++){ const x=take(near); if(x&&!opts.includes(x[key])) opts.push(x[key]); }
    const q={w,kind,right:kind==='art'?w.de.slice(0,3):w[key]};
    q.opts=kind==='art'?['der','die','das']:kind==='type'?[]:mix(opts);
    qs.push(q); }
  return qs;
}
const testNo=d=>Math.round((Date.parse(d)-Date.parse('2026-12-01'))/DAY)+1;
/* oczekiwany wynik rośnie z rankingiem, więc coraz trudniej zyskać */
const delta=(r,hits,fast)=>Math.round((hits+fast*.15-TESTN*Math.min(.92,Math.max(.3,(r-500)/700)))*6);
const squares=a=>a.map(x=>x?'■':'□').join('');
let testTimer=null;
ROUTES.test=()=>{
  clearInterval(testTimer);
  const d=today(), t=S.tests[d];
  if(t) return testResult(d);
  view.innerHTML=head('Test dnia',`${TESTN} pytań, ${SEC} sekund na każde. Jedna próba dziennie.`,'start')+
   `<div class="card center"><p class="rating">${S.rating}</p><p class="muted">Po starcie nie ma odwrotu: wyjście liczy się jako błędy.</p><button class="btn primary" id="go">Zaczynam</button></div>`;
  $('#go').onclick=()=>{
    const qs=testSet(d), before=S.rating, res=S.tests[d]={a:Array(TESTN).fill(0),fast:0,before,d:delta(before,0,0),ms:0};
    setRating(before+res.d); save();
    let i=0; const t0=Date.now();
    const next=()=>{
      if(i>=TESTN) return testResult(d);
      const q=qs[i], sec=q.kind==='type'?SEC*2:SEC, end=Date.now()+sec*1000;
      view.innerHTML=exHead('Test dnia','start',i,TESTN)+`<div class="bar timer"><i id="tl"></i></div><div class="card center">${testPrompt(q)}</div>`;
      if(q.kind==='ear') samo(q.w.de);
      const btns=$$('[data-o]');
      let answeredQ=false;
      const pickOpt=b=>{ if(answeredQ) return; answeredQ=true; clearInterval(testTimer);
        btns.forEach(x=>{x.disabled=true; if(x.dataset.o===q.right) x.classList.add('right');});
        let ok;
        if(q.kind==='type'){ const t=$('#tt'); t.disabled=$('#tgo').disabled=true; ok=!!judge(t.value,[q.right]); if(!ok) $('#tres').textContent=q.right; }
        else { ok=!!b&&b.dataset.o===q.right; if(b&&!ok) b.classList.add('wrong'); }
        if(ok){ res.a[i]=1; if(end-Date.now()>sec*600) res.fast++; }
        emit('answer',ok); if(ok) track(1); else { addCustomStar(q.w); if(S.srs[q.w.id]) rate(q.w.id,0,true); }
        res.d=delta(before,res.a.filter(Boolean).length,res.fast); res.ms=Date.now()-t0; setRating(before+res.d); save(); i++;
        setTimeout(()=>{ if(location.hash==='#/test') next(); },ok?350:1200); };
      btns.forEach(b=>b.onclick=()=>pickOpt(b)); keys(e=>{ const b=btns[+e.key-1]; if(b) pickOpt(b); });
      if(q.kind==='type'){ const t=$('#tt'); t.focus(); $('#tgo').onclick=()=>pickOpt(t); t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();pickOpt(t);} }; }
      testTimer=setInterval(()=>{ const left=end-Date.now(), bar=$('#tl'); if(bar) bar.style.width=Math.max(0,left/sec/10)+'%'; if(left<=0) pickOpt(null); },100);
    };
    next();
  };
};
function testPrompt(q){
  const opts=`<div class="opts">${q.opts.map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  if(q.kind==='art') return `<p class="prompt">___ ${esc(q.w.de.slice(4))}</p><p class="muted">${esc(q.w.pl)}</p>${opts}`;
  if(q.kind==='ear') return wolno('sluch')?`<p class="muted">Co słyszysz?</p>${say(q.w.de)}${opts}`:`<p class="muted">Co to znaczy?</p><p class="prompt">${esc(q.w.de)}</p>${opts}`;
  if(q.kind==='type') return `<p class="prompt">${esc(q.w.pl)}</p><input id="tt" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Po niemiecku"><p class="muted" id="tres"></p><div class="row exact"><button class="btn primary" id="tgo">Sprawdź</button></div>`;
  return `<p class="prompt">${esc(q.w.pl)}</p>${opts}`;
}
function addCustomStar(w){ w.starred=true; S.stars[w.id]=1; }
Object.keys(S.stars||{}).forEach(id=>{ if(BY_ID[id]) BY_ID[id].starred=true; });
function testResult(d){
  const t=S.tests[d], hits=t.a.filter(Boolean).length, qs=testSet(d);
  const others=PROFILES.filter(p=>p.id!==ME?.id).map(p=>{const o=readJSON(p.key,{}).tests?.[d]; return o?`${esc(p.name)}: ${o.a.filter(Boolean).length}/${TESTN}`:`${esc(p.name)}: jeszcze nie grał(a)`;});
  view.innerHTML=head('Test dnia',`nr ${testNo(d)}, ${plDate(d)}`,'start')+`<div class="card center"><p class="rating">${S.tests[d].before+t.d} <em class="${t.d<0?'bad':'ok'}">${t.d>=0?'+':''}${t.d}</em></p><p><b>${hits}/${TESTN}</b></p><p class="squares">${squares(t.a)}</p>
    ${others.length?`<p class="muted">${others.join(' · ')}</p>`:''}<div class="row center"><button class="btn primary" id="share">Kopiuj wynik</button><a class="btn" href="#/start">Na start</a></div></div>
    <section class="card"><h2>Błędy</h2>${qs.filter((q,i)=>!t.a[i]).map(q=>`<p>${esc(q.w.pl)} — <b class="${gender(q.w.de)}">${esc(q.w.de)}</b> ${say(q.w.de)}</p>`).join('')||'<p>Brak.</p>'}${t.a.some(x=>!x)?'<button class="btn wide" id="retry">Powtórz te na fiszkach</button>':''}<p class="muted">Jutro nowy zestaw. Błędne słówka trafiły do Twoich.</p></section>`;
  const rt=$('#retry'); if(rt) rt.onclick=()=>vFiszki(qs.filter((q,i)=>!t.a[i]).map(q=>q.w));
  $('#share').onclick=()=>navigator.clipboard?.writeText(`Bergdeutsch test nr ${testNo(d)}, ${plDate(d)}: ${hits}/${TESTN}, ranking ${t.before+t.d}\n${squares(t.a)}`).then(()=>toast('Skopiowane'),()=>toast('Nie udało się skopiować'));
}

/* ---------- ranking profili ---------- */
const weekXp=xpd=>[...Array(7)].reduce((sum,_,i)=>sum+((xpd||{})[addDays(today(),-i)]||0),0);
const board=()=>PROFILES.map(p=>{ const s=p.id===ME?.id?S:readJSON(p.key,{}); return {name:p.name,me:p.id===ME?.id,r:s.rating||START_RATING,m:weekXp(s.xpd)}; }).sort((a,b)=>b.r-a.r||b.m-a.m);
function rivalLine(){
  const r=board(), i=r.findIndex(x=>x.me); if(r.length<2||i<0) return '';
  if(i===0) return `${esc(r[1].name)} traci do Ciebie ${r[0].r-r[1].r}.`;
  return `${esc(r[i-1].name)} jest przed Tobą o ${r[i-1].r-r[i].r}.`;
}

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
  view.innerHTML=head('Sprint','60 sekund. Błąd kosztuje 3 sekundy.','start')+`<div class="card center"><p>Rekord: <b>${S.blitz||0}</b></p><button class="btn primary" id="go">Start</button></div>`;
  $('#go').onclick=()=>{
    const seen=allWords().filter(w=>S.srs[w.id]&&w.de&&w.pl);
    const pool=shuffle(seen.length>=30?seen:allWords().filter(w=>w.de&&w.pl));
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
        if(ok){ score++; track(1); } else { b.classList.add('wrong'); end-=3000; if(S.srs[w.id]) rate(w.id,0,true); }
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
    <label class="switch"><input type="checkbox" id="snd" ${S.sound?'checked':''}> dźwięki</label>`);
  const setPin=v=>{ const p=PROFILES.find(x=>x.id===ME.id); p.pin=v?pinHash(v):''; ME.pin=p.pin; saveProfiles(); CHMURA.pin(p); toast(v?'PIN zapisany':'PIN usunięty'); route(); };
  $('#pinset').onclick=()=>{ const v=prompt('Nowy PIN:'); if(v) setPin(v.slice(0,12)); };
  const del=$('#pindel'); if(del) del.onclick=()=>setPin('');
  $('#snd').onchange=e=>{ S.sound=e.target.checked; save(); };
});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ useShelter(); decay(); settle(); } });
