'use strict';
/* ================= NAWYK: tydzień, rekordy, wyzwania, bilans meczów ================= */
(()=>{
const monday=k=>{ const d=new Date(k+'T12:00'); d.setDate(d.getDate()-(d.getDay()+6)%7); return today(d); };
const sum=(o,from)=>[...Array(7)].reduce((s,_,i)=>s+((o||{})[addDays(from,i)]||0),0);
function week(from){
  const ks=[...Array(7)].map((_,i)=>addDays(from,i)), tests=ks.map(k=>S.tests[k]).filter(Boolean);
  return {answers:sum(S.days,from), xp:sum(S.xpd,from), met:ks.filter(k=>S.met[k]).length, tests:tests.length,
    hits:tests.length?Math.round(tests.reduce((s,t)=>s+t.a.filter(Boolean).length,0)/tests.length*10)/10:0};
}

/* ---------- cel tygodnia ---------- */
const GOALS={
  days:{name:n=>`Cel dzienny w ${n} dniach`, n:()=>5, now:w=>w.met},
  tests:{name:n=>`Test dnia ${n} razy`, n:()=>5, now:w=>w.tests},
  answers:{name:n=>`${n} odpowiedzi w tygodniu`, n:w=>Math.max(S.goal*4,Math.round(w.answers*1.1/10)*10), now:w=>w.answers},
};
function goalLine(){
  const g=S.weekGoal; if(!g||g.week!==monday(today())) return '';
  return `${GOALS[g.type].name(g.n)}: ${Math.min(g.n,GOALS[g.type].now(week(g.week)))}/${g.n}`;
}

/* ---------- prognoza utrwalonych słówek ---------- */
const noteKnown=()=>{ (S.knownHist ||= {})[today()]=known(); };
function forecast(){
  noteKnown();
  const now=known(), target=[500,1000,1500,2000,3000].find(t=>t>now);
  const ks=Object.keys(S.knownHist).filter(k=>k>=addDays(today(),-21)).sort(), first=ks[0];
  const days=(Date.parse(today())-Date.parse(first))/DAY, gain=now-S.knownHist[first];
  if(!target||days<5||gain<=0) return `Utrwalonych słówek: ${now}. Prognoza pojawi się po kilku dniach, w których ta liczba rośnie.`;
  return `W tym tempie ${target} utrwalonych słówek osiągniesz około ${plDate(addDays(today(),Math.ceil((target-now)/gain*days)))}.`;
}

/* słupki: ten tydzień dzień po dniu, linia = cel dzienny */
function weekBars(from){
  const ks=[...Array(7)].map((_,i)=>addDays(from,i)), v=ks.map(k=>S.days[k]||0), top=Math.max(S.goal*1.25,...v);
  return `<div class="wbars" role="img" aria-label="Odpowiedzi w tym tygodniu"><em style="bottom:${S.goal/top*100}%"><small>cel ${S.goal}</small></em>${ks.map((k,i)=>`<div><i class="${S.met[k]?'met':''}" style="height:${v[i]/top*100}%"></i></div>`).join('')}</div>
    <div class="wdays">${ks.map((k,i)=>`<span class="${k===today()?'now':''}">${['pn','wt','śr','cz','pt','so','nd'][i]}<b>${k>today()?'':v[i]}</b></span>`).join('')}</div>`;
}
ROUTES.tydzien=()=>{
  const from=monday(today()), a=week(from), b=week(addDays(from,-7)), next=addDays(from,7);
  const num=(n,k)=>{ const d=Math.round((a[k]-b[k])*10)/10; return [a[k],n,d?`${d>0?'o '+d+' więcej':'o '+-d+' mniej'} niż w zeszłym tygodniu`:'tyle co w zeszłym tygodniu']; };
  view.innerHTML=head('Tydzień',`${plDate(from)} – ${plDate(addDays(from,6))}`,'start')+
    nums([num('odpowiedzi','answers'),num('dni z celem','met'),num('punkty','xp'),num('testy dnia','tests')])+
    `<section class="card"><h2>Dzień po dniu</h2>${weekBars(from)}</section>
    ${goalLine()?`<section class="card"><h2>Cel na ten tydzień</h2><p>${goalLine()}</p></section>`:''}
    <section class="card"><h2>Cel na następny tydzień</h2><div class="opts">${Object.entries(GOALS).map(([id,g])=>{ const n=g.n(a), on=S.nextGoal?.week===next&&S.nextGoal.type===id;
      return `<button class="btn ${on?'primary':''}" data-g="${id}:${n}" aria-pressed="${on}">${g.name(n)}</button>`; }).join('')}</div></section>
    <p class="muted">${forecast()}</p>`;
  $$('[data-g]').forEach(el=>el.onclick=()=>{ const [type,n]=el.dataset.g.split(':'); S.nextGoal={week:next,type,n:+n}; save(); ROUTES.tydzien(); });
};
function rollGoal(){ if(S.nextGoal && S.nextGoal.week<=monday(today())){ S.weekGoal=S.nextGoal; delete S.nextGoal; save(); } }

/* ---------- mecze i wyzwania: wspólne dla profili na tym telefonie ---------- */
const MATCHES='bergdeutsch.matches', CH='bergdeutsch.challenges';
const GAME={pojedynek:'Pojedynek',laczenie:'Łączenie par',bomba:'Bomba',sprint:'Sprint',przetrwanie:'Przetrwanie',wyscig:'Wyścig zdań',tabu:'Tabu',czolo:'Słowo na czole',liczby1v1:'Liczby 1 na 1',kategorie:'Kategorie',pary1v1:'Pary 1 na 1'};
const write=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
on('match',m=>write(MATCHES,[...readJSON(MATCHES,[]),{d:today(),...m}].slice(-200)));
function balance(){
  const pairs={};
  readJSON(MATCHES,[]).forEach(m=>{ if(m.players.length!==2) return; const [x,y]=[...m.players].sort(), p=(pairs[x+'|'+y] ||= [x,y,0,0]); if(m.winner===x) p[2]++; else if(m.winner===y) p[3]++; });
  return Object.values(pairs);
}
const mine=()=>readJSON(CH,[]).filter(c=>c.to===ME?.id);
on('solo',(game,score)=>{
  if(!ME) return;
  const all=readJSON(CH,[]), c=all.find(c=>c.to===ME.id&&c.game===game), card=$('#view .card');
  if(c){ const won=score>c.score; write(CH,all.filter(x=>x!==c));
    if(score!==c.score) emit('match',{game,players:[c.name,ME.name],winner:won?ME.name:c.name});
    card?.insertAdjacentHTML('beforeend',`<p class="${won?'ok':'bad'}">Wyzwanie od: ${esc(c.name)}. ${score===c.score?'Remis':won?'Wygrana':'Przegrana'}: ${score} do ${c.score}.</p>`); }
  const others=PROFILES.filter(p=>p.id!==ME.id);
  if(!others.length||!score||!card) return;
  card.insertAdjacentHTML('beforeend',`<div class="row center">${others.map(p=>`<button class="btn" data-ch="${p.id}">Wyzwij: ${esc(p.name)}</button>`).join('')}</div>`);
  $$('[data-ch]',card).forEach(el=>el.onclick=()=>{
    write(CH,[...readJSON(CH,[]).filter(x=>!(x.to===el.dataset.ch&&x.from===ME.id&&x.game===game)),{from:ME.id,name:ME.name,to:el.dataset.ch,game,score,d:today()}]);
    el.disabled=true; toast('Wyzwanie czeka na drugim profilu.'); });
});

/* ---------- rekordy osobiste ---------- */
function record(key,v,higher=true){
  const r=(S.rec ||= {}), old=r[key];
  if(!v || (old && (higher?v<=old.v:v>=old.v))) return false;
  r[key]={v,d:today()}; save(); return !!old&&old.d!==today();
}
on('track',()=>{
  if(record('day',S.days[today()])) toast('Rekordowy dzień.');
  if(record('week',sum(S.xpd,monday(today())))) toast('Najlepszy tydzień do tej pory.');
  record('streak',streak()); record('combo',S.st.bestCombo);
});
on('solo',(game,score)=>record(game,score));

/* ---------- mapa roku ---------- */
function heat(){
  const start=addDays(monday(today()),-52*7);
  const cells=[...Array(53*7)].map((_,i)=>{ const k=addDays(start,i), v=S.days[k]||0;
    return k>today()?'<i class="none"></i>':`<i class="h${v?Math.min(4,1+Math.floor(v/S.goal*2)):0}" title="${k}: ${v}"></i>`; }).join('');
  return `<div class="heat" tabindex="0" role="img" aria-label="Aktywność z ostatniego roku">${cells}</div><p class="muted">Im mocniejszy kolor, tym więcej nauki. Pełny to dwa dzienne cele.</p>`;
}

on('routed',name=>{
  if(name!=='wyniki') return;
  const hist=readJSON(MATCHES,[]).slice(-12).reverse(), when=k=>S.rec?.[k]?plDate(S.rec[k].d):'', best=(k,v)=>Math.max(S.rec?.[k]?.v||0,v||0);
  const recs=[['day','Najwięcej odpowiedzi w dzień',best('day')],['week','Najwięcej punktów w tygodniu',best('week')],['combo','Poprawnych z rzędu',best('combo',S.st.bestCombo)],['sprint','Sprint 60 s',best('sprint',S.blitz)],['przetrwanie','Przetrwanie',best('przetrwanie',S.bestSurvive)]].filter(r=>r[2]);
  const box=$('#recs'); if(recs.length) box.innerHTML='<h2>Rekordy</h2>'+facts(recs.map(([k,n,v])=>[n,v,when(k)])); else box.remove();
  $('#calbox').insertAdjacentHTML('afterend',`<div class="list"><a class="tile" href="#/tydzien"><span class="ti">${svgIc('cal')}</span><div><h3>Tydzień</h3><p>${esc(goalLine()||'podsumowanie i cel')}</p></div></a></div>`);
  view.insertAdjacentHTML('beforeend',`<details class="card"><summary>Cały rok</summary>${heat()}</details>
    ${hist.length?`<section class="card"><h2>Mecze</h2>${balance().map(([x,y,a,b])=>`<p><b>${esc(x)} ${a} : ${b} ${esc(y)}</b></p>`).join('')}${facts(hist.map(m=>[GAME[m.game]||esc(m.game),esc(m.winner),plDate(m.d)]))}</section>`:''}`);
  const h=$('.heat'); h.closest('details').ontoggle=()=>h.scrollLeft=h.scrollWidth;
});

/* ---------- ekran startowy ---------- */
on('render:start',()=>{
  rollGoal(); noteKnown(); save();
  const t=today(), status=$('#status'); if(!status) return;
  /* na starcie jest jedna linia: zagrożona seria, potem wyzwanie, w niedzielę podsumowanie, a na końcu to, co wybrał statusLine */
  const put=(href,text)=>{ status.outerHTML=`<a class="status" id="status" href="#/${href}">${esc(text)}</a>`; };
  const c=mine()[0];
  if(!status.classList.contains('bad')){
    if(c) put(c.game,`${c.name} rzuca wyzwanie: ${GAME[c.game]}, wynik ${c.score}.`);
    else if(new Date().getDay()===0) put('tydzien','Podsumowanie tygodnia i cel na następny.');
  }
  const left=S.goal-(S.days[t]||0), btn=$('#start');
  if(!S.met[t] && left>0 && new Date().getHours()>=21 && btn){ btn.textContent=`Ostatnia szansa: ${left} odpowiedzi`; btn.onclick=()=>go('szansa'); }
});
ROUTES.szansa=()=>{
  const left=S.goal-(S.days[today()]||0);
  if(left<=0) return done('Cel zrobiony','Na dziś wystarczy.','start');
  const all=allWords().filter(w=>inPile(w)&&w.de&&w.pl), seen=shuffle(all.filter(w=>S.srs[w.id]));
  const items=[...seen,...shuffle(all.filter(w=>!S.srs[w.id]))].slice(0,left);
  quizRun({title:'Ostatnia szansa',back:'start',items,render:(box,w,end)=>{
    const wrong=preferPos(w,shuffle(all.filter(x=>x.deck===w.deck&&x.pl!==w.pl)).concat(shuffle(all)).filter(x=>x.pl!==w.pl));
    choice(box,`<p class="prompt ${gender(w.de)}">${esc(w.de)}</p>`,[w.pl,...[...new Set(wrong.map(x=>x.pl))].slice(0,3)],w.pl,end);
  }});
};
})();
