'use strict';
/* ================= START: jeden przycisk, jedna linia stanu, trzy kafle ================= */
const PHASES=[['2026-12-04','2026-12-21','Reaktywacja'],['2026-12-22','2027-01-18','Słownictwo i mówienie'],['2027-01-19','2027-02-01','Finalizacja']];
let moreOpen=false;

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

function weekRow(){
  return `<ul class="week">${[...Array(7)].map((_,i)=>{const d=new Date(); d.setDate(d.getDate()-6+i); const k=today(d);
    return `<li class="${S.met[k]?'on':''} ${i===6?'now':''}"><i>${S.frozen[k]?'–':S.met[k]?'✓':''}</i>${DOW[d.getDay()]}</li>`;}).join('')}</ul>`;
}

const vStart=()=>{
  emit('before:start');
  const left=Math.ceil((new Date(2027,1,1)-new Date().setHours(0,0,0,0))/DAY);
  const t=today(), ph=PHASES.find(p=>t>=p[0]&&t<=p[1]);
  const n=S.days[t]||0, test=S.tests[t], st=statusLine();
  const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return [d,S.days[today(d)]||0];});
  view.innerHTML=`
  <section class="topbar">
    <div><b>${streak()}</b><small>seria</small></div><div><b>${S.rating}</b><small>ranking</small></div><div><b>${n}/${S.goal}</b><small>dziś</small></div>
  </section>
  <section class="card today">
    <small>${left>0?`Jeszcze ${left} dni do Liechtensteinu`:'Viel Spaß in Liechtenstein!'}</small>
    <h1>Dziś</h1>
    <p>${SES?`Przerwane na etapie ${SES.i+1}/${SES.steps.length}: ${SES.steps[SES.i][1]}`:planSteps(S.sesLen).map(s=>s[1]).join(' · ')}</p>
    <button class="btn primary big" id="start">${SES?'Kontynuuj':'Zaczynamy'}</button>
    <p class="muted">${SES?'<button class="mini" id="restart">zacznij od nowa</button>':`ok. ${S.sesLen} min · <a href="#/wiecej" data-sopen="nauka">zmień</a>`}</p>
  </section>
  <${st.href?`a href="${st.href}"`:'p'} class="status ${st.cls||''}" id="status">${st.raw?st.text:esc(st.text)}</${st.href?'a':'p'}>
  <nav class="tiles3" aria-label="Skróty">
    <a class="card tile" href="#/test"><b>Test dnia</b><span>${test?`${test.a.filter(Boolean).length}/${TESTN} (${test.d>=0?'+':''}${test.d})`:'1 próba'}</span></a>
    <a class="card tile" href="#/gry"><b>Gry</b><span>solo i 1 na 1</span></a>
    <a class="card tile" href="#/rozmowki"><b>Rozmówki</b><span>na szybko</span></a>
  </nav>
  <details class="more" ${moreOpen?'open':''}><summary>Więcej</summary>
    <section class="card streak"><div class="shead"><b>${streak()}</b><span>dni z rzędu<small>rekord: ${bestStreak()}</small></span>${S.freeze?`<em class="shelter">zamrożenia: ${S.freeze}</em>`:''}</div>
      ${weekRow()}<a href="#/wiecej" data-sopen="nauka">Przypomnienia</a></section>
    ${contractCard()}
    <section class="stats">
      <div class="card"><b>${wordCards().length}</b><span>słówek w obiegu</span></div>
      <div class="card"><b>${known()}</b><span>utrwalonych (7+ dni)</span></div>
      <div class="card"><b>${inHead()}</b><span>w głowie</span></div>
      <a class="card" href="#/slowka/my"><b>${S.custom.length}</b><span>moich słówek</span></a>
    </section>
    <section class="card"><h2>Ranking, 30 dni</h2>${chart()}<a href="#/wyniki">Wszystkie wyniki</a></section>
    <section class="card"><h2>Ostatnie 14 dni</h2><div class="bars">${days.map(([d,v])=>`<div title="${today(d)}: ${v}"><i style="height:${Math.min(100,v/S.goal*100)}%" class="${S.met[today(d)]?'full':''}"></i><span>${d.getDate()}</span></div>`).join('')}</div></section>
    <section class="card"><h2>Plan</h2><p class="muted">${ph?'Faza: '+ph[2]:'Erasmus w Liechtensteinie'}</p><a href="#/plan">Cele i fazy</a></section>
  </details>
  ${storageOk?'':'<p class="note">Przeglądarka nie pozwala zapisać postępów.</p>'}`;
  $('.more').ontoggle=e=>moreOpen=e.target.open;
  $('#start').onclick=()=>SES?resumeSession():startSession(S.sesLen);
  if(SES) $('#restart').onclick=()=>startSession(S.sesLen);
  bindContract();
  emit('render:start');
};
