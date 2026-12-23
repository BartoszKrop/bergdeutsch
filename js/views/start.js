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

/* odliczanie na starcie: S.trip={n:'do czego',d:'od kiedy',e:'do kiedy',m:'gdzie potem'}; ustawia się je w Ustawieniach (Nauka).
   Bez odliczania szlak pokazuje utrwalone słówka, więc apka pasuje do każdego */
function trip(d=today()){
  const T=S.trip, t=k=>Date.parse(k), part=(a,b)=>Math.min(1,Math.max(0,(t(d)-t(a))/(t(b)-t(a)))), days=k=>Math.round((t(k)-t(d))/DAY);
  const out=(p,big,small)=>({p,big,small,text:big+' '+small});
  if(T?.d&&d<T.d){ const n=days(T.d); return out(part(T.f||addDays(T.d,-60),T.d),n===1?'1 dzień':n+' dni',T.n||'do celu'); }
  if(T?.e&&d<=T.e) return out(part(T.d,T.e),`Tydzień ${Math.floor(-days(T.d)/7)+1} z ${Math.ceil((t(T.e)-t(T.d))/DAY/7)}`,T.m||'');
  const k=known(), goal=[50,100,200,300,500,1000,1500,2000,3000,5000].find(x=>x>k)||k; return out(k/goal,String(k),`z ${goal} utrwalonych słówek`);
}
// @@HILLS: scena na starcie i na ekranie ukończenia: góry ze szlakiem, w trybie Biznesowym świątynia. Szlak wygładzony (Catmull-Rom)
const TRAIL=(()=>{ const P=[[64,212],[104,204],[128,184],[118,160],[126,140],[146,124],[158,104]], out=[];
  for(let i=0;i<P.length-1;i++) for(let k=0;k<8;k++){ const [a,b,c,d]=[P[i-1]||P[i],P[i],P[i+1],P[i+2]||P[i+1]], u=k/8;
    out.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*u+(2*a[z]-5*b[z]+4*c[z]-d[z])*u*u+(3*b[z]-a[z]-3*c[z]+d[z])*u*u*u))); }
  return [...out,P.at(-1)]; })();
function hills(p){
  const at=Math.round(Math.min(1,Math.max(0,p))*(TRAIL.length-1)), line=a=>a.map(q=>q.map(n=>n.toFixed(1)).join(',')).join(' '), [x,y]=TRAIL[at];
  return `<svg class="hills" viewBox="0 0 390 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="matrix(-1 0 0 1 390 0)">
    <circle class="slonce" cx="56" cy="62" r="19"/>
    <path class="g1" d="M0 150l42-34 34 22 62-62 38 32 30-20 46 40 42-30 40 28 56-36v146H0z"/>
    <path class="g2" d="M0 198l54-46 26 16 92-118 40 46 20-14 62 70 30-22 66 58v48H0z"/>
    <path class="snieg" d="M172 50l42 48-11 5-10 14-13-16-13 12-6-11-17 11z"/><path class="krzyz" d="M172 51V35M167 40h10"/>
    <path class="g3" d="M0 236v-24l48-20 70 18 74-26 82 30 58-20 58 18v24z"/>
    <polyline class="todo" points="${line(TRAIL)}"/><polyline class="walked" points="${line(TRAIL.slice(0,at+1))}"/><circle class="tu" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/></g></svg>`;
}
const swiatynia=()=>`<svg class="cols" viewBox="0 0 390 236" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle class="s0" cx="195" cy="84" r="82"/><path class="s1" d="M62 94L195 42l133 52z"/><path class="s2" d="M98 89l97-37 97 37z"/><path class="s3" d="M62 94h266v12H62z"/>${[0,1,2,3,4,5,6].map(i=>{ const x=76+i*36.5; return `<path class="s1" d="M${x} 112h18v82h-18zM${x-3} 106h24v7h-24zM${x-3} 192h24v7h-24z"/><path class="s2" d="M${x+11.5} 113h6.5v79h-6.5z"/>`; }).join('')}<path class="s3" d="M62 199h266v9H62z"/><path class="s2" d="M52 208h286v10H52z"/><path class="s1" d="M40 218h310v18H40z"/></svg>`;
const scene=()=>S.mode==='sgh'?swiatynia():hills(trip().p);

/* co jest w dzisiejszym treningu: nazwa i konkret po prawej */
const STEP_INFO={'cwicz/szyk':'szyk zdania','cwicz/rodzaj':'rodzajniki','cwicz/luki':'luki w zdaniach','cwicz/trenn':'czasowniki rozdzielne',dyktando:'dyktando',liczby:'liczby'};
const stepInfo=r=>{ if(r==='fiszki/due') return dueWords().length+' słówek'; if(r==='fiszki/new') return (S.newN||10)+' słówek';
  if(r.startsWith('dialogi/')) return DLG.find(d=>d.id===r.slice(8))?.title||''; return STEP_INFO[r]||''; };

const vStart=()=>{
  emit('before:start');
  const test=S.tests[today()], st=statusLine(), tr=trip();
  view.innerHTML=`
  <section class="today">
    <div class="hero">${hills(tr.p)}<p class="odl"><b>${esc(tr.big)}</b><span>${esc(tr.small)}</span></p></div>
    <div class="arkusz">
      <div class="dzis"><h1>Dziś</h1><span>${S.days[today()]||0} z ${S.goal}${streak()?`, seria ${streak()} dni`:''}</span></div>
      <ol class="kroki">${(SES?SES.steps:planSteps(S.sesLen)).map(([r,n],i)=>`<li class="${SES&&i<SES.i?'juz':SES&&i===SES.i?'teraz':''}"><span>${esc(n)}</span><span>${SES&&i<SES.i?'zrobione':esc(stepInfo(r))}</span></li>`).join('')}</ol>
      <button class="btn primary big" id="start">${SES?'Kontynuuj':'Zaczynamy'}</button>
      <p class="muted center">${SES?`etap ${SES.i+1}/${SES.steps.length} · <button class="linklike" id="restart">zacznij od nowa</button>`:`ok. ${S.sesLen} min · <a href="#/wiecej" data-sopen="nauka">zmień</a>`}</p>
    </div>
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
