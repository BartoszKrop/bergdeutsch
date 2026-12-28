'use strict';
/* ranking, punkty, kontrakt, test dnia */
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
  const rnd=seeded('test:'+day), pool=WORDS.filter(w=>!BIZ_DECKS.has(w.deck)&&w.de&&w.pl), nouns=pool.filter(w=>/^(der|die|das) /.test(w.de)), take=a=>a[Math.floor(rnd()*a.length)];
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
        emit('answer',ok); punkt(q.w.id,ok,q.kind==='type'?PKT.luka:PKT.wybor); if(ok) track(1); else addCustomStar(q.w);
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
