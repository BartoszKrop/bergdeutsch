'use strict';
/* dodatki z przeglądu, część 2: tempa, gry, pasmo, wzorce błędów, przeciąganie klocków, skoki w szukaniu, rozpoznanie */
/* @@ZESTAWY-TEMPA: zamiast dziesięciu pól wybierasz tempo; szczegóły zostają poniżej */
const TEMPA=[['spokojnie','Spokojnie',{goal:15,newN:5,sesLen:10,dueN:10}],['normalnie','Normalnie',{goal:30,newN:10,sesLen:20,dueN:20}],['wyjazd','Przed wyjazdem',{goal:60,newN:20,sesLen:40,dueN:40}]];
on('render:settings',()=>setTimeout(()=>{
  const body=$('#view .sgroup[data-s=nauka]>div'); if(!body) return;
  const jest=()=>TEMPA.find(([,,v])=>Object.entries(v).every(([k,x])=>(S[k]??(k==='newN'?10:k==='dueN'?20:0))===x))?.[0];
  body.insertAdjacentHTML('afterbegin',`<div class="tempa"><p><b>Tempo</b></p><div class="seg" role="group" aria-label="Tempo">${TEMPA.map(([k,n])=>`<button type="button" data-tempo="${k}" class="${jest()===k?'on':''}" aria-pressed="${jest()===k}">${n}</button>`).join('')}</div></div>`);
  $$('[data-tempo]',body).forEach(b=>b.onclick=()=>{ Object.assign(S,TEMPA.find(t=>t[0]===b.dataset.tempo)[2]); markGoal(); save(); updateChrome(); openSettings.add('nauka'); const y=scrollY; route(); scrollTo(0,y); });
},0));
/* @@GRY-ILU: najpierw ilu was jest, przy grach na jedną osobę pasek „ostatnio wobec rekordu” */
const GRY_ILU={laczenie:'123',pojedynek:'2',bomba:'23',przetrwanie:'1',sprint:'1',wyscig:'23',tabu:'3',czolo:'23',liczby1v1:'2',kategorie:'23',pary1v1:'2',wisielec:'23',turniej:'3',kto:'3'};
on('solo',(n,v)=>{ (S.ostGra ||= {})[n]=v; save(); });
let ilu='';
on('routed',name=>{
  if(name!=='gry') return; const l=$('#view .list'); if(!l) return;
  l.insertAdjacentHTML('beforebegin',`<div class="seg ilu" role="group" aria-label="Ilu was jest">${[['','Wszystkie'],['1','Sam'],['2','We dwoje'],['3','Grupa']].map(([k,t])=>`<button type="button" data-ilu="${k}" class="${ilu===k?'on':''}" aria-pressed="${ilu===k}">${t}</button>`).join('')}</div>`);
  const pokaz=()=>$$(':scope>a',l).forEach(a=>{ const g=a.getAttribute('href').split('/')[1]; a.hidden=!!ilu&&!(GRY_ILU[g]||'123').includes(ilu); });
  $$('[data-ilu]').forEach(b=>b.onclick=()=>{ ilu=b.dataset.ilu; $$('[data-ilu]').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); pokaz(); });
  [['sprint',S.blitz,'sprint'],['przetrwanie',S.bestSurvive,'survive']].forEach(([g,rek,k])=>{ const a=$(`a[href="#/${g}"]>div`,l), o=S.ostGra?.[k]??S.ostGra?.[g]; if(a&&rek&&o!==undefined) a.insertAdjacentHTML('beforeend',`<div class="bar rek" title="Ostatnio ${o}, rekord ${rek}"><i style="width:${Math.min(100,o/rek*100)}%"></i></div>`); });
  pokaz();
});
/* @@PASMO: po treningu niebo przechodzi w wieczorne, a pod spodem pasmo z ostatnich siedmiu dni: dzień z celem to szczyt, bez to dolina */
function pasmo(){
  const dni=[...Array(7)].map((_,i)=>addDays(today(),i-6));
  const p=dni.map((d,i)=>{ const x=i*56+28; return S.met[d]?`L${x-22} 58L${x} ${18+(i%3)*5}L${x+22} 58`:`L${x-22} 58Q${x} 70 ${x+22} 58`; }).join('');
  const ile=dni.filter(d=>S.met[d]).length;
  return `<div class="pasmo"><svg viewBox="0 0 392 76" role="img" aria-label="Ostatnie 7 dni: ${ile} z celem"><path d="M0 76V60${p}L392 58V76Z"/></svg><p class="muted">Pasmo z tygodnia: ${ileCzego(ile,['szczyt','szczyty','szczytów'])}.</p></div>`;
}
new MutationObserver(()=>{ const f=$('#view .fin'); if(f&&!f.dataset.pasmo&&$('h1',f)?.textContent==='Trening zrobiony'){ f.dataset.pasmo=1; f.classList.add('zachod'); $('.arkusz',f)?.insertAdjacentHTML('beforeend',pasmo()); } }).observe(view,{childList:true});
/* @@WZORCE: potknięcia z tłumaczeń pogrupowane według rodzaju, z przykładem, ćwiczeniem i wykresem tygodniami */
const WZORCE={rodzajnik:['Rodzajnik i przypadek','#/gramatyka/przypadki/powtorka'],koncowka:['Końcówki','#/gramatyka/przymiotnik'],szyk:['Szyk zdania','#/cwicz/szyk'],umlaut:['Umlauty','#/cwicz/pisz'],brak:['Brakujące słowa','#/tlumacz/due']};
function rodzajeBledu(x){
  const n=diff(x.you||'',x.de||'').notes, o=[];
  if(/Zła końcówka: [^<]*\b(der|die|das|den|dem|des|ein\w*|kein\w*|mein\w*)\b/.test(n)) o.push('rodzajnik'); else if(/Zła końcówka/.test(n)) o.push('koncowka');
  if(/Zły szyk/.test(n)) o.push('szyk'); if(/Umlaut/.test(n)) o.push('umlaut'); if(/Brakuje/.test(n)) o.push('brak'); return o;
}
on('routed',name=>{
  if(name!=='slabe') return; const log=S.log||[], by={}; log.forEach(x=>rodzajeBledu(x).forEach(r=>(by[r]||=[]).push(x)));
  const top=Object.entries(by).sort((a,b)=>b[1].length-a[1].length).slice(0,3); if(!top.length) return;
  const tyg=t=>Math.floor((Date.parse(today())-Date.parse(t))/(7*DAY)), zd=log.filter(x=>x.d), tyle=zd.length?Math.min(6,Math.max(...zd.map(x=>tyg(x.d)))+1):0;
  const wykres=tyle<2?'':`<h2>W czasie</h2>${top.map(([r])=>{ const l=[...Array(tyle)].map((_,i)=>by[r].filter(x=>x.d&&tyg(x.d)===tyle-1-i).length), m=Math.max(1,...l);
    return `<p class="wzl">${WZORCE[r][0]}</p><svg class="wz" viewBox="0 0 100 24" preserveAspectRatio="none" role="img" aria-label="${l.join(', ')}"><polyline points="${l.map((v,i)=>`${i/(tyle-1)*100},${22-v/m*20}`).join(' ')}"/></svg>`; }).join('')}<p class="muted">Ostatnie ${tyle} tygodnie, od lewej.</p>`;
  $('#view .ph')?.insertAdjacentHTML('afterend',`<section class="card" id="wzorce"><h2>Wzorce błędów</h2>${top.map(([r,l])=>{ const x=l.at(-1), d=diff(x.you||'',x.de); return `<div class="errlog"><b>${WZORCE[r][0]}: ${l.length}×</b><br>${d.morf||esc(x.de)}<br><a class="btn" href="${WZORCE[r][1]}">Poćwicz</a></div>`; }).join('')}${wykres}</section>`);
});
/* @@CIAGNIECIE: klocek w ułożonym zdaniu można przeciągnąć w inne miejsce; zwykłe dotknięcie działa jak dawniej. przenies(skad, dokad) */
function ciagnij(line,przenies){
  if(!line) return;
  [...line.children].forEach((b,od)=>{ b.onpointerdown=e=>{ if(e.button) return; const x0=e.clientX,y0=e.clientY; let rusza=false;
    const ruch=m=>{ const dx=m.clientX-x0, dy=m.clientY-y0; if(!rusza&&Math.hypot(dx,dy)<8) return; rusza=true; b.style.transform=`translate(${dx}px,${dy}px) scale(1.06)`; b.style.zIndex=5; };
    const koniec=u=>{ removeEventListener('pointermove',ruch); removeEventListener('pointerup',koniec); removeEventListener('pointercancel',koniec); if(!rusza) return; b.style.transform=b.style.zIndex='';
      addEventListener('click',c=>{ c.stopPropagation(); c.preventDefault(); },{capture:true,once:true});
      if(u.type!=='pointerup') return; let przed=0; [...line.children].forEach(x=>{ if(x===b) return; const r=x.getBoundingClientRect(); if(u.clientY>r.bottom||u.clientY>=r.top&&u.clientX>r.left+r.width/2) przed++; }); if(przed!==od) przenies(od,przed); };
    addEventListener('pointermove',ruch); addEventListener('pointerup',koniec); addEventListener('pointercancel',koniec); }; });
}
/* @@SKOKI: szukanie znajduje też ekrany i reguły */
const SKOKI=[['wyniki statystyki seria ranking','wyniki','Wyniki'],['ustawienia motyw głos kopia','wiecej','Ustawienia'],['fiszki powtórki','fiszki/due','Powtórki'],['słówka foldery','slowka','Słówka'],['gry zabawa','gry','Gry'],['dyktando','dyktando','Dyktando'],['liczby godziny ceny','liczby','Liczby'],['słuchawki słuchanie audio','sluchanie','Słuchanie'],['mówienie monolog','mowienie','Mówienie'],['dialogi sytuacje rozmówki','sytuacje','Sytuacje'],['artykuły czytanie','artykuly','Artykuły'],
  ['perfekt przeszły haben sein','gramatyka/perfekt','Gramatyka: Perfekt'],['weil dass wenn obwohl szyk czasownik na końcu','gramatyka/szyk','Reguła: po weil czasownik na koniec'],['przypadki dativ akkusativ mit nach bei von zu für ohne','gramatyka/przypadki','Gramatyka: przypadki'],['przymiotnik końcówki','gramatyka/przymiotnik','Gramatyka: przymiotniki'],['konjunktiv hätte wäre würde','gramatyka/konjunktiv','Gramatyka: Konjunktiv II'],['strona bierna passiv','gramatyka/bierna','Gramatyka: strona bierna']];
const skoki=q=>q.length<3?[]:SKOKI.filter(([k])=>(' '+fold(k)).includes(' '+q)).slice(0,3);
/* @@ROZPOZNANIE: nowa osoba może w dwie minuty zaznaczyć, co już zna (20 słówek od łatwych do trudnych); znane wracają dopiero za trzy tygodnie */
on('render:start',()=>{
  if(S.rozp||S.custom.length||Object.keys(S.srs).length||Object.keys(S.days).length||S.mode==='sgh'||innerWidth>=960) return;
  $('#view .dolne')?.insertAdjacentHTML('beforebegin',`<section class="card center" id="rozp"><p><b>Znasz już trochę niemiecki?</b></p><p class="muted">20 słówek, dwie minuty. Znanych nie będziesz zaczynać od zera.</p><div class="row center"><button type="button" class="btn" id="rtak">Sprawdź mnie</button><button type="button" class="linklike" id="rnie">Zaczynam od zera</button></div></section>`);
  $('#rnie').onclick=()=>{ S.rozp=1; save(); $('#rozp').remove(); };
  $('#rtak').onclick=rozpoznanie;
});
function rozpoznanie(){
  const core=WORDS.filter(w=>w.core), dalej=WORDS.filter(w=>!w.core&&!BIZ_DECKS.has(w.deck));
  const l=[...[0,1,2,3,4,5,6,7,8,9].map(i=>core[i*29]),...[0,1,2,3,4,5,6,7,8,9].map(i=>dalej[Math.floor(i*dalej.length/10)])].filter(Boolean);
  let i=0, zna=0;
  const krok=()=>{ const w=l[i];
    if(!w){ S.rozp=1; save(); view.innerHTML=head('Gotowe','','start')+`<div class="card center"><p class="prompt">Znasz ${zna} z ${l.length}</p><p class="muted">Znane słówka wrócą za trzy tygodnie na sprawdzenie.</p><a class="btn primary wide" href="#/start">Na start</a></div>`; return; }
    view.innerHTML=head('Co już znasz?',`${i+1} z ${l.length}`,'start')+`<div class="card center"><p class="prompt ${gender(w.de)}" lang="de">${esc(w.de)}</p><p class="muted" id="rpl" hidden>${esc(w.pl)}</p><button type="button" class="linklike" id="rsp">pokaż tłumaczenie</button><div class="row center"><button class="btn" id="rn">Nie znam</button><button class="btn primary" id="rz">Znam</button></div></div>`;
    $('#rsp').onclick=e=>{ $('#rpl').hidden=false; e.target.remove(); };
    $('#rn').onclick=()=>{ i++; krok(); }; $('#rz').onclick=()=>{ zna++; S.srs[w.id]={ivl:21,ease:2.4,reps:1,lapses:0,due:new Date().setHours(3,0,0,0)+21*DAY}; save(); i++; krok(); }; };
  krok();
}
