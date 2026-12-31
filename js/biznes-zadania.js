'use strict';
/* zadania egzaminu: luki, słuchanie, streszczenie, pisma, ustny, próbny egzamin */
(()=>{
const {E,M,B,dla,dom,wroc,words,mark,lab,list,grid,speakAll,draftBox,bindDraft,reveal,bindReveal}=BIZ;
/* ---------- strony główne ---------- */
function hub(){
  view.innerHTML=head('SGH i biznes','Niemiecki biznesowy i egzaminy.')+
  grid(tile('#/biznes/lic','Egzamin licencjacki','Słuchanie, luki, streszczenie, pisma, ustny')+
    tile('#/biznes/mgr','Egzamin magisterski','To samo plus słówka, tabele i tłumaczenia'));
}
function level(lv){
  const f=E.formats[lv], b=`biznes/${lv}`;
  const table=(t,rows)=>`<h2>${t}</h2><table><tbody>${rows.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p} pkt</td></tr>`).join('')}</tbody></table>`;
  let html=head(f.name,f.note,'biznes')+
    `<details class="card"><summary>Jak wygląda egzamin</summary>${table('Pisemny',f.written)}${table('Ustny',f.oral)}<p class="muted">Według <a href="${E.source}" target="_blank" rel="noopener">zasad SGH na 2025/26</a>. Przed egzaminem sprawdź aktualne.</p></details>`+
    `<a class="btn primary wide" href="#/${b}/proba">Próbny egzamin pisemny</a><h2>Część pisemna</h2>`+
    grid(tile(`#/${b}/sluch`,'Słuchanie','Nagranie i pytania')+tile(`#/${b}/nagr`,'Nagrania z egzaminów','Nagrania od lektorki i własne mp3')+tile(`#/${b}/luki`,'Luki w tekście','10 luk, 15 słów')+
      tile(`#/${b}/stresz`,'Streszczenie','Polski artykuł, niemiecki tekst')+tile(`#/${b}/pisma`,'Pisma','Wzory, zwroty i zadania'))+
    '<h2>Część ustna</h2>'+
    grid(tile(`#/${b}/auto`,'Autoprezentacja','Ułóż swoją i przećwicz')+tile(`#/${b}/tematy`,'Tematy i pytania',E.topics.length+' tematów gospodarczych')+
      (lv==='lic'?tile(`#/${b}/prasa`,'Tekst prasowy','Przeczytaj i omów'):tile(`#/${b}/tlum`,'Tłumaczenie','Z polskiego, ok. 70 słów')));
  if(lv==='mgr') html+='<h2>Powtórka do magisterki</h2>'+
    grid(tile(`#/${b}/slowka`,'Słówka','Fiszki z przykładami')+tile(`#/${b}/zdania`,'Zdania z lukami',M.sentences.length+' zdań')+
      tile(`#/${b}/czasowniki`,'Czasowniki','Odmiana i rekcja')+tile(`#/${b}/tabele`,'Tabele','Gramatyka w pigułce')+
      tile(`#/${b}/teksty`,'Teksty z pliku','Wczytaj własne teksty z lukami'));
  view.innerHTML=html;
}

/* ---------- luki w tekście: bank słów, klikasz lukę i słowo ---------- */
const parseGap=g=>{ const gaps=[]; const parts=g.text.split(/\{([^}]+)\}/).map((p,i)=>i%2?{gap:gaps.push(p.split('|'))-1}:p);
  return {parts,gaps,bank:shuffle([...gaps.map(x=>x[0]),...g.extra])}; };
const fromImport=t=>{ const gaps=[]; const parts=t.segments.map(s=>s.g?{gap:gaps.push(s.g)-1}:s.t); return {parts,gaps,bank:shuffle(gaps.map(x=>x[0]))}; };
/* forma podstawowa słowa z banku: bierzemy ją ze słownika (INDEX); jeśli jej nie znamy, zostaje forma z tekstu */
const lem=a=>{ if(!/^[A-Za-zÄÖÜäöüß]{4,}$/.test(a)||/^[a-zäöüß]+en$/.test(a)) return a; const f=fold(a), c=[]; let m;
  if((m=/^(.*?)ge(.{2,})t$/i.exec(a))) c.push(m[1]+m[2].replace(/e$/,'')+'en',m[1]+m[2]+'en');
  c.push(a.replace(/(en|em|er|es|e)$/,''),a.replace(/(en|n|e|s)$/,''),a.replace(/(en|n)$/,'')+'e',a.replace(/(e|st|t|en)$/,'')+'en');
  for(const x of c){ if(!x||fold(x)===f) continue; const h=INDEX[fold(x)]; if(h){ const b=h.de.replace(/^(der|die|das|sich) /,''); if(!/\s/.test(b)&&/^[A-ZÄÖÜ]/.test(b)===/^[A-ZÄÖÜ]/.test(a)) return b; } }
  return a; };
window.gapLem=lem;
function gapText(box,{parts,gaps,bank},done){
  const val=gaps.map(()=>null), ed=gaps.map(()=>null); let cur=0, checked=false, editing=null;
  /* w banku jest forma podstawowa; wstawiona i nieodmieniona świeci na żółto, dotknięcie luki pozwala ją poprawić */
  const disp=i=>lem(bank[i]), txt=g=>ed[g]??disp(val[g]), okg=g=>val[g]!==null&&gaps[g].some(a=>a.toLowerCase()===txt(g).trim().toLowerCase());
  const setTop=()=>document.documentElement.style.setProperty('--toph',($('#top').offsetHeight-1)+'px'); setTop(); addEventListener('resize',setTop);
  const draw=()=>{
    const yellow=g=>!checked&&val[g]!==null&&ed[g]===null&&!okg(g);
    box.innerHTML=`${checked?'':`<div class="chips bank sticky">${bank.map((w,i)=>`<button data-w="${i}" data-ans="${esc(bank[i])}" ${val.includes(i)?'disabled':''}>${esc(disp(i))}</button>`).join('')}</div>`}<p style="white-space:pre-line;line-height:2.3">${parts.map(p=>typeof p==='string'?esc(p):
      p.gap===editing?`<input class="gapin" id="gin" value="${esc(txt(p.gap))}" size="${Math.max(6,txt(p.gap).length+1)}" autocapitalize="off" autocorrect="off" spellcheck="false" lang="de" aria-label="odmień słowo">`:
      `<button class="gapbtn ${checked?(okg(p.gap)?'right':'wrong'):yellow(p.gap)?'unfl':p.gap===cur?'sel':''}" data-g="${p.gap}" ${yellow(p.gap)?'title="nieodmienione: dotknij i odmień"':''}>${val[p.gap]===null?p.gap+1:esc(txt(p.gap))}</button>${checked&&!okg(p.gap)?` <b class="ok">${esc(gaps[p.gap][0])}</b>`:''}`).join('')}</p>
      ${!checked&&gaps.some((_,g)=>yellow(g))?'<p class="muted"><small>Żółte słowo jest w formie podstawowej. Dotknij go i wpisz właściwą formę.</small></p>':''}
      ${checked?'':'<button class="btn primary" id="chk">Sprawdź</button>'}`;
    $$('[data-g]',box).forEach(b=>b.onclick=()=>{ if(checked) return; const g=+b.dataset.g; cur=g; if(val[g]!==null) editing=g; draw(); });
    const gi=$('#gin',box); if(gi){ gi.focus(); gi.select();
      const commit=()=>{ if(editing===null) return; const g=editing, v=gi.value.trim(); editing=null; if(!v){ val[g]=null; ed[g]=null; } else ed[g]=v===disp(val[g])?null:v; draw(); };
      gi.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); commit(); } }; gi.onblur=commit; }
    $$('[data-w]',box).forEach(b=>b.onclick=()=>{ val[cur]=+b.dataset.w; ed[cur]=null; const nxt=val.findIndex(v=>v===null); if(nxt>=0) cur=nxt; draw(); });
    const c=$('#chk',box); if(c) c.onclick=()=>{ checked=true; const n=gaps.filter((g,i)=>okg(i)).length; draw(); track(gaps.length); emit('answer',n*2>=gaps.length); done(n,gaps.length,gaps.map((_,i)=>[val[i]===null?'':txt(i),okg(i)?1:0])); };
  };
  draw();
}
function gapsView(lv,id){
  const b=dom(lv), g=E.gaps.find(x=>x.id===id);
  if(!g){ view.innerHTML=head('Luki w tekście','Na egzaminie tekst jest dłuższy (ok. 300–400 słów).',b)+grid(list(dla(lv,'gaps'),b+'/luki')); return; }
  view.innerHTML=head(esc(g.title),lab(g)+'Dotknij słowa, żeby wpisać je w zaznaczoną lukę.',wroc(lv,'luki'))+'<div class="card" id="gbox"></div><div id="res"></div>';
  gapText($('#gbox'),parseGap(g),(n,m)=>{ mark('g:'+g.id,n,m); $('#res').innerHTML=`<p class="note">Wynik: ${n} z ${m}.</p>`; });
}

/* ---------- słuchanie ---------- */
function listenView(lv,id){
  const b=dom(lv), x=E.listening.find(l=>l.id===id);
  if(!x){ view.innerHTML=head('Słuchanie','Posłuchaj, potem odpowiedz po niemiecku.',b)+grid(list(dla(lv,'listening'),b+'/sluch')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+'Na egzaminie odpowiadasz pełnymi zdaniami.',wroc(lv,'sluch'))+
    `<div class="card">${x.audio?`<audio id="aud" controls preload="none" src="${x.audio}"></audio><div class="row"><button class="btn" id="slow">Wolniej (×0,8)</button><button class="btn" id="norm">Normalnie</button></div>`
      :'<div class="row"><button class="btn primary" id="play">▶ Odtwórz</button><button class="btn" id="slow">Wolno</button><button class="btn" id="stop">Stop</button></div>'}
    <details><summary>Pokaż tekst nagrania</summary><p>${tap(x.text)}</p></details></div>`+
    x.qs.map(([q,a],i)=>`<div class="card"><p><b>${i+1}. ${esc(q)}</b></p><textarea lang="de" rows="2" aria-label="Odpowiedź ${i+1}"></textarea><p class="model" data-a hidden>${esc(a)}</p>
      <label class="check" data-a hidden><input type="checkbox" data-c><span>Moja odpowiedź ma to samo</span></label></div>`).join('')+
    '<button class="btn primary" id="show">Sprawdź odpowiedzi</button>';
  if(x.audio){ const a=$('#aud'); $('#slow').onclick=()=>{ a.playbackRate=0.8; a.play(); }; $('#norm').onclick=()=>{ a.playbackRate=1; a.play(); }; }
  else { $('#play').onclick=()=>speakAll(x.text); $('#slow').onclick=()=>speakAll(x.text,true); $('#stop').onclick=()=>stopSpeak(); }
  $('#show').onclick=()=>{ $$('[data-a]').forEach(e=>e.hidden=false); $('#show').hidden=true; };
}

/* ---------- streszczenie ---------- */
const sumTask=x=>`Streść po niemiecku ten artykuł (ok. 180 słów własnego tekstu): ${x.pl}`;
function summaryView(lv,id){
  const b=dom(lv), x=E.summaries.find(s=>s.id===id);
  if(!x){ view.innerHTML=head('Streszczenie','Relacjonujesz, co pisze autor. Artykuły są krótsze niż na egzaminie (tam ok. 500 słów).',b)+grid(list(dla(lv,'summaries'),b+'/stresz')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+(lv==='og'?'Napisz kilka zdań po niemiecku, własnymi słowami.':lv==='lic'?'Napisz ok. 180 słów po niemiecku.':'Napisz co najmniej 200 słów po niemiecku.'),wroc(lv,'stresz'))+
    `<div class="card"><p style="white-space:pre-line">${esc(x.pl)}</p></div>
    ${scheme()}`+
    draftBox('s:'+x.id,'Twoje streszczenie')+reveal(x.model,x.points);
  bindDraft('s:'+x.id,sumTask(x)); bindReveal('s:'+x.id);
}

/* ---------- pisma ---------- */
// licencjat: na egzaminie jest jedno z trzech pism; odpowiedzi tylko do poćwiczenia, Lieferverzug wyłącznie na magisterce
const LIC_PISMA=['anfrage','angebot','maengel'];
const drawLetters=lv=>lv==='lic'?letters(lv).filter(l=>LIC_PISMA.includes(l.id)):letters(lv);
const letters=lv=>[...E.letters.filter(l=>lv==='mgr'||l.id!=='verzug'), ...(lv==='mgr'?Object.entries(M.letters).map(([id,l])=>({id,title:l.title,context:l.context,structure:l.structure,phrases:l.vocab.map(v=>[v.de,v.pl]),model:l.example_de,tasks:l.tasks})):[])];
/* listy do sprawdzenia tekstu; tych samych używa wzajemna ocena w js/razem-zestaw.js */
const SPR={get pisma(){ return CHECKS; },tematy:['Odpowiedź wprost na pytanie','Co najmniej trzy słowa z tematu','Przykład','Krótkie zakończenie'],
  tlum:['Czas przeszły i teraźniejszy się zgadzają','Czasownik na drugim miejscu / na końcu zdania podrzędnego','Rodzajniki i przypadki','Słownictwo gospodarcze bez opisywania']};
const CHECKS=['Temat (Betreff) i powitanie','Wszystkie informacje z polecenia','Forma Sie / Ihnen wielką literą','Po przecinku w powitaniu mała litera','Zakończenie: Mit freundlichen Grüßen'];
function lettersView(lv,id,n){
  const b=`biznes/${lv}`, l=letters(lv).find(x=>x.id===id);
  if(!l){
    const t=x=>tile(`#/${b}/pisma/${x.id}`,esc(x.title),lab(x)), ex=drawLetters(lv), inne=letters(lv).filter(x=>!ex.includes(x));
    view.innerHTML=head('Pisma',lv==='lic'?'Na egzaminie jest jedno z tych trzech pism.':'Wzór, zwroty i zadania do każdego typu.',b)+grid(ex.map(t).join(''))+
      (inne.length?'<h2>Dodatkowo do poćwiczenia</h2>'+grid(inne.map(t).join('')):''); return; }
  const k=Math.min(+n||0,l.tasks.length-1), key=`l:${l.id}:${k}`;
  view.innerHTML=head(esc(l.title),(l.src?lab(l):'')+(l.context?esc(l.context):''),b+'/pisma')+
    (l.info?`<details class="card"><summary>Informacje</summary><ul style="padding-left:20px">${l.info.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details>`:'')+
    `<details class="card"><summary>Budowa pisma</summary><ol style="padding-left:20px">${l.structure.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
    <details class="card"><summary>Zwroty (${l.phrases.filter(x=>x[1]).length})</summary><ul class="words">${l.phrases.map(([de,pl])=>pl?`<li><div><div><b>${esc(de)}</b><small>${esc(pl)}</small></div></div></li>`:`<li class="phgroup"><h2>${esc(de)}</h2></li>`).join('')}</ul></details>
    ${l.words?`<details class="card"><summary>Słówka (${l.words.length})</summary><ul class="words pary">${l.words.map(([de,pl])=>`<li><div><div><b>${esc(de).replace(/, -/g,', \u2011')}</b><small>${esc(pl)}</small></div></div></li>`).join('')}</ul></details>`:''}
    ${l.examples?`<details class="card"><summary>Przykłady (${l.examples.length})</summary>${l.examples.map(([t,x])=>`<details><summary>${esc(t)}</summary><p lang="de" style="white-space:pre-line">${esc(x)}</p></details>`).join('')}</details>`:''}
    ${l.drill?`<details class="card"><summary>Przetłumacz (${l.drill.length})</summary>${l.drill.map(([pl,de])=>`<details><summary>${esc(pl)}</summary><p lang="de">${esc(de)}</p></details>`).join('')}</details>`:''}
    <div class="seg">${l.tasks.map((t,i)=>`<button data-t="${i}" class="${i===k?'on':''}">Zadanie ${i+1}</button>`).join('')}</div>
    <p class="note">${esc(l.tasks[k])}</p>`+draftBox(key,'Twoje pismo')+reveal(l.model,CHECKS);
  $$('[data-t]').forEach(x=>x.onclick=()=>location.replace(`#/${b}/pisma/${id}/${x.dataset.t}`));
  bindDraft(key,`${l.title}. ${l.tasks[k]}`); bindReveal('l:'+l.id);
}

/* ---------- ustny ---------- */
function introView(lv){
  const d=B().intro;
  view.innerHTML=head('Autoprezentacja','Dokończ zdania po niemiecku. Całość zapisuje się na Twoim profilu.',`biznes/${lv}`)+
    E.intro.map(([k,pl,ph])=>`<label><span class="muted">${esc(pl)}</span><textarea lang="de" rows="2" data-i="${k}" placeholder="${esc(ph)}">${esc(d[k]||'')}</textarea></label>`).join('')+
    `<div class="row"><button class="btn primary" id="play">▶ Posłuchaj całości</button><button class="btn" id="send">Skopiuj do sprawdzenia</button></div>
    <div class="card"><h2>Możliwe pytania komisji</h2><ul>${E.followup.map(q=>`<li>${esc(q)} ${say(q)}</li>`).join('')}</ul></div>`;
  const all=()=>E.intro.map(([k])=>(d[k]||'').trim()).filter(Boolean).join(' ');
  $$('[data-i]').forEach(t=>t.oninput=()=>{ d[t.dataset.i]=t.value; save(); });
  $('#play').onclick=()=>all()?speakAll(all()):toast('Najpierw uzupełnij zdania.');
  $('#send').onclick=()=>all()?copy('Popraw moją autoprezentację na ustny egzamin z niemieckiego i zaproponuj, co dodać:\n'+all()):toast('Najpierw uzupełnij zdania.');
}
const oralBox=(q,key)=>`<p class="prompt">${esc(q)} ${say(q)}</p>`+draftBox(key,'Odpowiedz na głos albo napisz');
function topicsView(lv,id){
  const b=`biznes/${lv}`, t=E.topics.find(x=>x.id===id);
  if(!t){ view.innerHTML=head('Tematy i pytania','Na egzaminie losujesz dwa i wybierasz jeden.',b)+
    `<button class="btn primary wide" id="draw">Wylosuj dwa tematy</button><div id="drawn"></div><h2>Wszystkie</h2>`+grid(list(E.topics,b+'/tematy'));
    $('#draw').onclick=()=>{ $('#drawn').innerHTML=grid(list(shuffle(E.topics).slice(0,2),b+'/tematy','t:')); }; return; }
  const q=t.q[Math.floor(Math.random()*t.q.length)];
  view.innerHTML=head(esc(t.title),'Mów ok. 2 minut, zanim zajrzysz do wzoru.',b+'/tematy')+oralBox(q,'t:'+t.id)+
    `<details class="card"><summary>Słówka do tematu</summary><ul>${t.words.map(([de,pl])=>`<li><b>${esc(de)}</b> – ${esc(pl)}</li>`).join('')}</ul></details>`+
    reveal(t.model,SPR.tematy);
  bindDraft('t:'+t.id,'Odpowiedź ustna na pytanie: '+q); bindReveal('t:'+t.id);
}
function pressView(lv,id){
  const b=dom(lv), all=[...dla(lv,'press'),...dla(lv,'listening')], x=all.find(l=>l.id===id);
  if(!x){ view.innerHTML=head('Tekst prasowy','Przeczytaj, zrelacjonuj, co pisze autor, i powiedz, co o tym myślisz.',b)+grid(list(all,b+'/prasa')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+'Najpierw przeczytaj, potem mów.',wroc(lv,'prasa'))+`<div class="card"><p>${tap(x.text)}</p></div>
    ${x.ask?`<div class="card"><h2>Pytania komisji</h2><ul>${x.ask.map(q=>`<li>${esc(q)} ${say(q)}</li>`).join('')}</ul></div>`:''}
    ${scheme()}<p class="muted">Potem opinia: Meiner Meinung nach … · Einerseits …, andererseits …</p>`+
    oralBox('Worum geht es im Text und wie ist Ihre Meinung dazu?','p:'+x.id);
  bindDraft('p:'+x.id,'Omów ustnie tekst i wyraź opinię: '+x.text);
}
function translView(lv,id){
  const b=dom(lv), x=E.translations.find(t=>t.id===id);
  if(!x){ view.innerHTML=head('Tłumaczenie','Na egzaminie ok. 120 słów, ustnie.',b)+grid(list(dla(lv,'translations'),b+'/tlum')); return; }
  view.innerHTML=head(esc(x.title),'Przetłumacz na niemiecki.',wroc(lv,'tlum'))+`<div class="card"><p>${esc(x.pl)}</p></div>`+draftBox('x:'+x.id,'Twoje tłumaczenie')+
    reveal(x.de,SPR.tlum);
  bindDraft('x:'+x.id,'Przetłumacz na niemiecki: '+x.pl); bindReveal('x:'+x.id);
}

/* pytania do nagrania: własne pytania z wzorem albo zestaw z E.recQs */
const recQs=f=>f.qs||E.recQs.find(q=>q.id===f.preset).qs;
/* ---------- próbny egzamin pisemny: cztery zadania, zegar 120 minut ---------- */
function mockView(lv){
  const b=`biznes/${lv}`, one=a=>a[Math.floor(Math.random()*a.length)];
  view.innerHTML=head('Próbny egzamin pisemny','Cztery zadania, 120 minut, 50 punktów.',b)+
    '<div class="card center"><p>Przygotuj się na dwie godziny bez przerwy. Zadania zamknięte liczą się same, resztę oceniasz z listą kontrolną.</p><button class="btn primary" id="go">Zaczynam</button></div>';
  $('#go').onclick=()=>{
    const rec=one(E.recFiles.filter(f=>recQs(f).every(q=>q[1]))), h={qs:recQs(rec)}, g=one(dla(lv,'gaps')), s=one(dla(lv,'summaries')), l=one(drawLetters(lv)), task=one(l.tasks), end=Date.now()+120*6e4;
    const pts={h:0,g:0,s:0,l:0};
    view.innerHTML=head('Próbny egzamin','',b)+`<p class="clock center" id="clk"></p>
      <div class="card"><h2>1. Słuchanie (10 pkt)</h2><p class="muted">Nagranie z radia. Słuchasz dwa razy, bez przewijania.</p><div class="row"><button class="btn" id="play">▶ Odtwórz</button><span class="muted" id="plays">Odsłuchy: 0/2</span></div><audio id="aud" src="${rec.src}" preload="none" hidden></audio>${h.qs.map(([q],i)=>`<p>${esc(q)}</p><textarea lang="de" rows="2" aria-label="Pytanie ${i+1}"></textarea>`).join('')}</div>
      <div class="card"><h2>2. Luki (10 pkt)</h2><div id="gbox"></div></div>
      <div class="card"><h2>3. Streszczenie (20 pkt)</h2><p style="white-space:pre-line">${esc(s.pl)}</p><textarea lang="de" rows="10" aria-label="Streszczenie"></textarea></div>
      <div class="card"><h2>4. Pismo (10 pkt)</h2><p class="note">${esc(task)}</p><textarea lang="de" rows="10" aria-label="Pismo"></textarea></div>
      <button class="btn primary wide" id="end">Oddaję</button><div id="res"></div>`;
    let plays=0; const aud=$('#aud'), pb=$('#play');
    pb.onclick=()=>{ if(plays>=2) return toast('Na egzaminie tylko dwa odsłuchy.'); plays++; $('#plays').textContent=`Odsłuchy: ${plays}/2`; pb.disabled=true; aud.currentTime=0; aud.play().catch(()=>{ plays--; $('#plays').textContent=`Odsłuchy: ${plays}/2`; pb.disabled=false; toast('Nie udało się odtworzyć nagrania.'); }); };
    aud.onended=()=>{ pb.disabled=plays>=2; };
    let gapDone=false; gapText($('#gbox'),parseGap(g),(n)=>{ pts.g=n; gapDone=true; });
    const clock=()=>{ const c=$('#clk'); if(!c) return clearInterval(timer); const left=Math.max(0,Math.round((end-Date.now())/1000));
      c.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); if(!left){ clearInterval(timer); toast('Czas minął.'); } };
    const timer=setInterval(clock,1000); clock();
    $('#end').onclick=()=>{
      clearInterval(timer); $('#aud').pause(); $('#end').hidden=true; const chk=$('#chk'); if(chk&&!gapDone) chk.click();
      const self=(k,title,model,checks,max)=>`<div class="card"><h2>${title}</h2><p style="white-space:pre-line">${esc(model)}</p>${checks.map(c=>`<label class="check"><input type="checkbox" data-k="${k}" data-v="${max/checks.length}"><span>${esc(c)}</span></label>`).join('')}</div>`;
      $('#res').innerHTML=self('h','Słuchanie: odpowiedzi',h.qs.map(q=>q[1]).join('\n'),h.qs.map((q,i)=>'Dobrze na pytanie '+(i+1)),10)+
        self('s','Streszczenie: wzór',s.model,s.points,20)+self('l','Pismo: wzór',l.model,CHECKS,10)+'<button class="btn primary wide" id="sum">Policz wynik</button><p class="gain center" id="score"></p>';
      $('#sum').onclick=()=>{ for(const k of ['h','s','l']) pts[k]=$$(`[data-k=${k}]:checked`).reduce((a,c)=>a+ +c.dataset.v,0);
        const total=Math.round(pts.h+pts.g+pts.s+pts.l); mark('proba:'+lv,total,50); track(10); $('#score').textContent=`Wynik: ${total} z 50 (${total*2}%). Próg to 60%.`; };
      $('#res').scrollIntoView();
    };
  };
}

/* streszczenie = relacja z tekstu („autor informuje, wspomina, omawia”), a nie skrócona wersja */
const scheme=()=>`<details class="card"><summary><b>Jak streszczać: relacjonuj, nie skracaj</b></summary>
  <p class="muted">Nie przepisujesz tekstu w krótszej wersji. Piszesz po kolei, co autor mówi.</p>
  <ol class="scheme"><li><b>Wstęp:</b> Der Text, der von … geschrieben wurde, mit dem Titel „…“, auf der Seite … handelt von …</li>
  <li><b>Zunächst</b> informiert der Autor uns über …</li>
  <li><b>Dann</b> bespricht der Autor … · <b>Außerdem</b> erwähnt er, dass …</li>
  <li><b>Zum Schluss</b> werden wir informiert, dass …</li></ol>
  <p class="muted">Czasowniki: informieren über · erwähnen · besprechen · beschreiben · nennen · betonen · hinweisen auf · zu dem Schluss kommen</p></details>`;

Object.assign(window.BIZ ||= {},{hub,level,fromImport,parseGap,SPR,gapText,gapsView,listenView,summaryView,drawLetters,letters,lettersView,introView,topicsView,pressView,translView,mockView});
})();
