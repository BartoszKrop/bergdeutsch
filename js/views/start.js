'use strict';
/* ================= START: jedna decyzja, jedna linia stanu, trzy skróty. Reszta jest w Wynikach ================= */
const PHASES=[['2026-12-04','2026-12-21','Reaktywacja'],['2026-12-22','2027-01-18','Słownictwo i mówienie'],['2027-01-19','2027-02-01','Finalizacja']];

/* jedna linia pod kartą "Dziś", od najpilniejszej */
function statusLine(){
  const d=today(), run=streak();
  if(!S.met[d] && run && new Date().getHours()>=18) return {cls:'bad', text:`Seria (${ileCzego(run,['dzień','dni','dni'])}) przepadnie o północy.`};
  /* test dnia ma swój kafel; w linii dopiero wieczorem, gdy dzień zaraz przepadnie */
  if(!S.tests[d] && new Date().getHours()>=18) return {text:`Test dnia czeka. Dzień bez testu: −${DECAY} do rankingu.`, href:'#/test'};
  const c=S.contract;
  if(c && !c.result){ const n=[...Array(c.days)].filter((_,i)=>S.met[addDays(c.from,i)]).length;
    return {text:`Kontrakt: ${n}/${c.days} dni, stawka ${c.stake}.`}; }
  const rival=rivalLine(); if(rival) return {text:rival, raw:true, href:'#/wyniki'};
  const loss=Math.max(0,inHead()-inHead(Date.now()+DAY));
  return {text:loss?`Bez powtórek do jutra wyleci ok. ${ileCzego(loss,['słówko','słówka','słówek'])}.`:'Do jutra nic nie ucieka.'};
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
// @@HILLS: scena na starcie i na ekranie ukończenia: góry ze szlakiem; tryb Biznesowy nie ma sceny. Szlak wygładzony (Catmull-Rom)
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
const scene=()=>hills(trip().p);

/* @@SZLAK-DNIA: plan dnia jako wejście na szczyt. Pozycje etapów w % sceny (--x, --y), lewe i prawe na zmianę; na komputerze ta sama lista stoi w poziomie (@@CSS-DESKTOP) */
const etapy=n=>[...Array(n)].map((_,i)=>{ const t=n>1?i/(n-1):0; return [i%2?64-6*t:21+27*t, 91-56*t]; });
function gora(n){
  const P=etapy(n).map(([x,y])=>[x*3.9,y*5.6]), f=v=>v.toFixed(1);
  const d='M'+P[0].map(f)+P.slice(1).map(([x,y],i)=>{ const [a,b]=P[i]; return `C${f(a+(x-a)*.75)},${f(b)} ${f(x)},${f(b+(y-b)*.4)} ${f(x)},${f(y)}`; }).join('');
  return `<svg class="gora" viewBox="0 0 390 560" preserveAspectRatio="none" aria-hidden="true"><path class="g1" d="M-700 420l160-110 130 70 170-120 120 90 120-20 70-90 70 80 120-120 130 130 110-90 160 100 130-60 200 120v180H-700z"/>
    <path class="g2" d="M-160 560L60 350 110 300 210 126l90 154 40 50 210 230z"/><path class="cien" d="M210 126l90 154 40 50 210 230H262l-22-150 18-90-34-70z"/><path class="snieg" d="M210 126l48 82-20-6-14 22-18-20-16 18-20-28z"/>
    <path class="g3" d="M-700 540l220-60 200 40 180-50L0 520l110-60 110 45 100-50 70 35 180-30 180 50 160-30v80H-700z"/>${[[352,536,40],[374,530,54],[398,534,42],[8,532,46],[-16,534,38]].map(a=>swierk(...a)).join('')}<path class="todo" d="${d}"/></svg>`;
}

/* świerki na pierwszym planie i szeroka panorama na komputer */
const swierk=(x,y,h)=>`<path class="las" d="M${x} ${y-h}l${h*.2} ${h*.36}h-${h*.09}l${h*.17} ${h*.3}h-${h*.09}l${h*.15} ${h*.34}h-${h*.68}l${h*.15}-${h*.34}h-${h*.09}l${h*.17}-${h*.3}h-${h*.09}z"/>`;
const panorama=()=>`<svg class="panorama" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="chmura" d="M520 58a16 16 0 0116-16 24 24 0 0145-6 18 18 0 0127 22zM690 34a10 10 0 0110-10 15 15 0 0128-4 11 11 0 0117 14z"/>
    <path class="g1" d="M0 170L90 120 160 155 280 70 370 130 480 60 610 150 700 100 820 170 930 75 1030 150 1120 110 1200 155V260H0z"/><path class="g2" d="M0 225L120 155 180 185 330 62 440 155 500 122 590 190 700 135 860 44 985 150 1050 118 1200 200V260H0z"/>
    <path class="cien" d="M330 62L440 155 420 260H362L340 150zM860 44L985 150 962 260H884L874 140z"/><path class="snieg" d="M330 62L364 91 350 88 338 102 324 90 308 98 290 95zM860 44L900 78 884 74 870 90 854 74 832 84 800 78z"/>
    <path class="g3" d="M0 240L140 205 300 238 470 200 640 236 820 206 1000 240 1200 205V260H0z"/>${[[36,246,34],[62,240,44],[92,238,32],[118,234,40],[1062,246,32],[1090,240,44],[1120,238,34],[1148,232,46],[1178,234,34]].map(a=>swierk(...a)).join('')}</svg>`;

/* co jest w dzisiejszym treningu: nazwa i konkret po prawej */
const STEP_INFO={'cwicz/szyk':'szyk zdania','cwicz/rodzaj':'rodzajniki','cwicz/luki':'luki w zdaniach','cwicz/trenn':'czasowniki rozdzielne',dyktando:'dyktando',liczby:'liczby','tlumacz/mix':'8 zdań'};
const slowek=n=>typeof n==='string'&&/\D/.test(n)?n+' słówek':ileCzego(+n,['słówko','słówka','słówek']);
const stepInfo=r=>{ if(r==='fiszki/due') return slowek(porcja()); if(r==='fiszki/new') return slowek(S.newN||10);
  if(r.startsWith('dialogi/')) return DLG.find(d=>d.id===r.slice(8))?.title||''; return STEP_INFO[r]||''; };

const vStart=()=>{
  emit('before:start');
  const test=S.tests[today()], st=statusLine(), tr=trip(), plan=SES?SES.steps:planSteps(S.sesLen), miejsca=etapy(plan.length), swoje=S.custom.filter(w=>w.de&&w.pl&&w.deck==='my'&&inPile(w)).slice(-3).reverse();
  view.innerHTML=`
  <section class="today dzien">
    <div class="hero"><i class="slonko"></i><i class="oblok"></i>${panorama()}<div class="scena">${gora(plan.length)}</div><p class="odl"><b>${esc(tr.big)}</b><span>${esc(tr.small)}</span></p></div>
    <ol class="kroki" aria-label="Plan na dziś">${plan.map(([r,n],i)=>{ const juz=SES&&i<SES.i, [x,y]=miejsca[i]; return `<li class="${juz?'juz':i===(SES?SES.i:0)?'teraz':''} ${i%2?'pr':''}" style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%"><i aria-hidden="true">${juz?'✓':i+1}</i><div><b>${esc(n)}</b> <span>${juz?(SES.pom?.includes(i)?'pominięte':'zrobione'):esc(stepInfo(r))}</span></div></li>`; }).join('')}</ol>
    <div class="arkusz">
      <div class="dzis"><h1>Dziś</h1><span>${S.days[today()]||0} z ${S.goal}${streak()?`, seria ${ileCzego(streak(),['dzień','dni','dni'])}`:''}</span></div>
      <div class="rusz"><button class="btn primary big" id="start">${SES?'Kontynuuj':'Zaczynamy'}</button>
      <p class="muted center">${SES?`etap ${SES.i+1}/${SES.steps.length} · <button class="linklike" id="restart">zacznij od nowa</button>`:`ok. ${S.sesLen} min · <a href="#/wiecej" data-sopen="nauka">zmień</a>`}</p></div>
    </div>
  </section>
  <${st.href?`a href="${st.href}"`:'p'} class="status ${st.cls||''}" id="status">${st.raw?st.text:esc(st.text)}</${st.href?'a':'p'}>
  <div class="dolne"><nav class="tiles3" aria-label="Skróty">
    <a class="tile sec-ucz" href="#/test">${svgIc('timer')}<b>Test dnia</b><span>${test?`${test.a.filter(Boolean).length}/${TESTN} (${test.d>=0?'+':''}${test.d})`:'1 próba'}</span></a>
    <a class="tile sec-gry" href="#/gry">${svgIc('trophy')}<b>Gry</b><span>solo i 1 na 1</span></a>
    <a class="tile sec-mow" href="#/sytuacje">${svgIc('chat')}<b>Sytuacje</b><span>co powiedzieć</span></a>
  </nav>
  ${swoje.length?`<section class="ostatnie"><h2>Ostatnio dodane</h2>${swoje.map(w=>`<a href="#/slowka/my"><b lang="de" class="${gender(w.de)}">${esc(w.de)}</b><span>${esc(w.pl)}</span></a>`).join('')}</section>`:''}</div>
  ${storageOk?'':'<p class="note">Przeglądarka nie pozwala zapisać postępów.</p>'}`;
  $('#start').onclick=()=>SES?resumeSession():startSession(S.sesLen);
  if(SES) $('#restart').onclick=()=>startSession(S.sesLen);
  emit('render:start');
};
