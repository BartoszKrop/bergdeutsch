'use strict';
/* ================= START: jedna decyzja, jedna linia stanu, trzy skróty. Reszta jest w Wynikach ================= */
const PHASES=[['2026-12-04','2026-12-21','Reaktywacja'],['2026-12-22','2027-01-18','Słownictwo i mówienie'],['2027-01-19','2027-02-01','Finalizacja']];

/* jedna linia pod kartą "Dziś", od najpilniejszej */
function statusLine(){
  const d=today(), run=streak();
  if(!S.met[d] && run && new Date().getHours()>=18) return {cls:'bad', text:`Seria ${run} dni przepadnie o północy.`};
  if(!S.tests[d]) return {text:`Test dnia czeka. Dzień bez testu: −${DECAY} do rankingu.`, href:'#/test'};
  const c=S.contract;
  if(c && !c.result){ const n=[...Array(c.days)].filter((_,i)=>S.met[addDays(c.from,i)]).length;
    return {text:`Kontrakt: ${n}/${c.days} dni, stawka ${c.stake}.`}; }
  const rival=rivalLine(); if(rival) return {text:rival, raw:true, href:'#/wyniki'};
  const loss=Math.max(0,inHead()-inHead(Date.now()+DAY));
  return {text:loss?`Bez powtórek do jutra wyleci ok. ${loss} słówek.`:'Do jutra nic nie ucieka.'};
}

// @@HILLS: górki (tylko start i ekran ukończenia). Szlak do 1 lutego, potem przez semestr do końca czerwca, później bez odliczania
const TRIP={from:PHASES[0][0], go:'2027-02-01', end:'2027-06-30'};
function trip(d=today()){
  const t=k=>Date.parse(k), part=(a,b)=>Math.min(1,Math.max(0,(t(d)-t(a))/(t(b)-t(a)))), days=k=>Math.round((t(k)-t(d))/DAY);
  if(d<TRIP.go){ const n=days(TRIP.go); return {p:part(TRIP.from,TRIP.go), text:n===1?'Jutro Liechtenstein':`${n} dni do Liechtensteinu`}; }
  if(d<=TRIP.end) return {p:part(TRIP.go,TRIP.end), text:`Liechtenstein, tydzień ${Math.floor(-days(TRIP.go)/7)+1} z ${Math.ceil((t(TRIP.end)-t(TRIP.go))/DAY/7)}`};
  const k=known(), goal=[500,1000,1500,2000,3000,5000].find(x=>x>k)||k; return {p:k/goal, text:`Utrwalone słówka: ${k}`};
}
const TRAIL=[[8,112],[58,96],[100,101],[160,72],[205,79],[262,44],[300,22]];
function hills(p){
  const len=TRAIL.slice(1).map(([x,y],i)=>Math.hypot(x-TRAIL[i][0],y-TRAIL[i][1])), pt=[TRAIL[0]];
  let left=p*len.reduce((a,b)=>a+b,0);
  for(let i=0;i<len.length&&left>0;i++){ const k=Math.min(1,left/len[i]), [a,b]=TRAIL[i], [c,d]=TRAIL[i+1]; pt.push([a+(c-a)*k,b+(d-b)*k]); left-=len[i]; }
  const [x,y]=pt.at(-1), line=a=>a.map(q=>q.map(n=>n.toFixed(1)).join(',')).join(' ');
  return `<svg class="hills" viewBox="0 0 360 128" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path class="far" d="M0 92L46 58l30 20 52-48 40 36 34-22 44 34 40-26 74 44v40H0z"/>
    <path class="near" d="M0 115L${TRAIL.slice(0).map(q=>q.join(' ')).join('L')}L326 50l34 14v64H0z"/>
    <polyline class="todo" points="${line(TRAIL)}"/><polyline class="walked" points="${line(pt)}"/>
    <path class="flagp" d="M300 22V4"/><path class="flagf" d="M300 4l14 4-14 5z"/>
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/></svg>`;
}

/* obrazek karty głównej: górki, a w trybie Biznesowym fasada z kolumnami */
const COLS='<svg class="cols" viewBox="0 0 360 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14L180 1l180 13z"/>'+[26,76,126,176,226,276,326].map(x=>`<rect x="${x-9}" y="19" width="18" height="38" rx="2"/>`).join('')+'<rect x="0" y="57" width="360" height="7"/></svg>';
const scene=()=>S.mode==='sgh'?COLS:hills(trip().p);

/* co czeka w treningu, z liczbami */
const waiting=()=>planSteps(S.sesLen).map(([r,n])=>r==='fiszki/due'?`${dueWords().length} do powtórki`:n.toLowerCase());

const vStart=()=>{
  emit('before:start');
  const test=S.tests[today()], st=statusLine(), tr=trip();
  view.innerHTML=`
  <section class="card today">
    <small>${tr.text}</small>
    <h1>Dziś</h1>
    <p>${SES?`Przerwane na etapie ${SES.i+1}/${SES.steps.length}: ${SES.steps[SES.i][1]}`:waiting().join(' · ')}</p>
    <button class="btn primary big" id="start">${SES?'Kontynuuj':'Zaczynamy'}</button>
    <p class="muted">${SES?'<button class="mini" id="restart">zacznij od nowa</button>':`ok. ${S.sesLen} min · <a href="#/wiecej" data-sopen="nauka">zmień</a>`}</p>
    ${hills(tr.p)}
  </section>
  <${st.href?`a href="${st.href}"`:'p'} class="status ${st.cls||''}" id="status">${st.raw?st.text:esc(st.text)}</${st.href?'a':'p'}>
  <nav class="tiles3" aria-label="Skróty">
    <a class="tile sec-ucz" href="#/test">${svgIc('timer')}<b>Test dnia</b><span>${test?`${test.a.filter(Boolean).length}/${TESTN} (${test.d>=0?'+':''}${test.d})`:'1 próba'}</span></a>
    <a class="tile sec-gry" href="#/gry">${svgIc('trophy')}<b>Gry</b><span>solo i 1 na 1</span></a>
    <a class="tile sec-mow" href="#/rozmowki">${svgIc('chat')}<b>Rozmówki</b><span>na szybko</span></a>
  </nav>
  ${storageOk?'':'<p class="note">Przeglądarka nie pozwala zapisać postępów.</p>'}`;
  $('#start').onclick=()=>SES?resumeSession():startSession(S.sesLen);
  if(SES) $('#restart').onclick=()=>startSession(S.sesLen);
  emit('render:start');
};
