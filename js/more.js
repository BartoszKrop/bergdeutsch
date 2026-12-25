'use strict';
/* ================= ĆWICZENIA ================= */
// @@QUIZ-RUNNER: quizRun() = wspólna pętla ćwiczeń z pytaniami
/* @@POPRAWKA: zadanie z błędem wraca raz w tej samej rundzie, po trzech innych; wynik i statystyki liczą pierwszą odpowiedź.
   @@OD-RAZU: po dobrym wyborze samo idzie dalej (S.odrazu, Ustawienia); dotknięcie ekranu zatrzymuje. po(zadanie, dobrze) po pierwszej odpowiedzi */
function quizRun({title,back,items,render,miss,po}){
  items=items.slice(odKtorego(items.length)); const n=items.length, popr=new Set(); let i=0,nr=0,pts=0; const missed=[], again=[]; let kol=items.map(x=>({x}));
  const draw=()=>{
    if(i>=kol.length) return done('Gotowe',`Wynik: ${pts} z ${n}.`,back,{missed,retry:again.length?()=>quizRun({title,back,items:again,render,miss,po}):null});
    const {x,drugi}=kol[i]; if(!drugi) nr++;
    view.innerHTML=exHead(title,back,Math.max(0,nr-1),n)+'<div class="card slide" id="box"></div>';
    if(drugi) $('.cnt').textContent='jeszcze raz';
    let answeredOnce=false;
    render($('#box'), x, (state,info='')=>{
      if(answeredOnce) return; answeredOnce=true;
      const ok=!!state, dalej=()=>{i++;draw();}, wybor=!!$('#box .opts button')&&!$('#ti');
      if(!drugi){ if(ok) pts++; emit('answer',ok); po?.(x,ok); if(!ok) kol.splice(Math.min(i+4,kol.length),0,{x,drugi:true}); } track(1);
      const fb=panelFb({state, html:info, onNext:dalej});
      if(state===true&&wybor&&S.odrazu!==false) odRazu(fb,info?1700:900,dalej);
      if(!ok&&!drugi){ again.push(x); const m=miss?miss(x):missOf(x,$('#box')); if(m) missed.push(m); }
    });
  };
  draw();
}
function odRazu(fb,ms,dalej){
  let t; const stop=()=>{ clearTimeout(t); document.removeEventListener('pointerdown',stop,true); fb.classList.remove('idzie'); };
  const idz=()=>{ if(!fb.isConnected||document.hidden||ARKUSZ) return stop(); if(window.speechSynthesis?.speaking||SPK.audio&&!SPK.audio.paused) return t=setTimeout(idz,250); stop(); dalej(); };
  fb.style.setProperty('--ms',ms+'ms'); fb.classList.add('idzie'); t=setTimeout(idz,ms);
  /* puszczenie palca po samej odpowiedzi nie zatrzymuje, dopiero następne dotknięcie */
  setTimeout(()=>document.addEventListener('pointerdown',stop,true),50);
}
/* @@NIE-WIEM: puste pole: przycisk mówi „Nie wiem”, a przypadkowy Enter nic nie robi */
function nieWiem(t,b){ if(!t||!b) return; const f=()=>{ if(!t.disabled) b.textContent=t.value.trim()?'Sprawdź':'Nie wiem'; }; t.addEventListener('input',f); f();
  t.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!t.value.trim()){ e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation(); } },true); }
/* przełącznik Prościej (wybór, klocki) / Trudniej (wpisz sam) / Całe zdanie; zapamiętany w S.hard i S.full.
   „Całe zdanie” jest tylko tam, gdzie host ma data-cale (ćwiczenie z luką w zdaniu) */
window.dsw=(host,redo,where='afterbegin',tylko=false)=>{
  host.querySelector('.dsw')?.remove();
  const cale=!!host.closest('[data-cale]')||!!host.querySelector('[data-cale]'), tryb=cale&&S.full?2:S.hard?1:0;
  /* tylko = ćwiczenie, w którym i tak się wpisuje: zostaje wybór między słowem a całym zdaniem */
  const lista=[['Prościej','Wybierasz z opcji albo układasz z klocków',0],[tylko?'Jedno słowo':'Trudniej','Wpisujesz samodzielnie',1],...(cale?[['Całe zdanie','Piszesz całe zdanie, nie tylko brakujące słowo',2]]:[])].slice(tylko?1:0);
  host.insertAdjacentHTML(where,`<div class="seg dsw${cale?' trzy':''}" role="group" aria-label="Poziom trudności">${lista.map(([n,t,i])=>{ const on=tylko?(tryb===2)===(i===2):tryb===i; return `<button data-h="${i}" class="${on?'on':''}" aria-pressed="${on}" title="${t}">${n}</button>`; }).join('')}</div>`);
  host.querySelectorAll('.dsw [data-h]').forEach(b=>b.onclick=()=>{ const h=+b.dataset.h; if(tryb===h||(tylko&&h===1&&tryb<2)) return; if(!tylko) S.hard=h>0; else if(h===2) S.hard=true; S.full=h===2; save(); redo(); });
};
/* @@CALE: „Całe zdanie”. zdanieZLuki() składa pełne zdanie z pytania z luką i dobrych odpowiedzi (null, gdy to nie zdanie),
   caleZdanie() pyta o nie: widać tłumaczenie, zdanie z luką pod przyciskiem (bez tłumaczenia widać je od razu) */
function zdanieZLuki(html,right){
  const d=document.createElement('div'); d.innerHTML=html;
  const p=d.querySelector('.prompt'); if(!p) return null;
  p.querySelectorAll('.say,.tag,small').forEach(x=>x.remove());
  const luka=p.textContent.replace(/\s+/g,' ').trim().replace(/^[^:.!?]*[ąćęłńóśźż][^:.!?]*:\s*/i,'').replace(/\s*\([^)]*\)/g,'');
  const ile=(luka.match(/_{2,}/g)||[]).length; if(!ile) return null;
  const pelne=[].concat(right).map(r=>{
    const cz=ile>1?String(r).split(/\s*(?:…|\.\.\.|\/|,)\s*|\s+/):[r]; if(cz.length!==ile) return null;
    let i=0; const z=luka.replace(/_{2,}/g,()=>cz[i++]); return z.charAt(0).toUpperCase()+z.slice(1);
  }).filter(Boolean);
  return pelne.length&&pelne[0].split(' ').length>2?{luka,pelne}:null;
}
function caleZdanie(box,z,pl,end,info,redo,tylko){
  const luka=`<p class="prompt" lang="de">${esc(z.luka).replace(/_{2,}/g,'<span class="gap">_____</span>')}</p>`;
  const wsk=pl?.wsk; if(wsk) pl='';
  box.innerHTML=(pl?`<p class="prompt">${esc(pl)}</p><p class="muted">Napisz całe zdanie po niemiecku.</p><button class="mini" id="podp">Pokaż zdanie z luką</button>`:luka+`<p class="muted">${wsk?esc(wsk)+'<br>':''}Przepisz całe zdanie z uzupełnioną luką.</p>`)+
    `<textarea id="ti" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Całe zdanie po niemiecku"></textarea><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
  box._miss={de:z.pelne[0],pl:pl||''};
  const p=$('#podp',box); if(p) p.onclick=()=>{ p.outerHTML=luka; $('#ti',box).focus(); };
  const t=$('#ti',box); t.focus();
  const run=()=>{ if($('#go').disabled) return; $('#go').disabled=true; t.disabled=true;
    const mod=zSzykiem(z.pelne), ok=judge(t.value,mod), r=closest(t.value,mod), m=ok?z.pelne[0]:r.m;
    end(ok,(ok===true?`<p class="model" lang="de">${esc(m)} ${say(m)}</p>`:modelHTML(r,t.value,m))+(info?info():'')); };
  $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();e.stopPropagation();run();} }; nieWiem(t,$('#go'));
  dsw(box,redo,'afterbegin',tylko);
}
/* ustawia data-cale na karcie i w trybie „Całe zdanie” rysuje pytanie; true = już narysowane */
function probujCale(box,html,right,pl,end,info,redo,tylko){
  const z=zdanieZLuki(html,right); box._miss=null;
  box.toggleAttribute('data-cale',!!z);
  if(!z||!S.full) return false;
  caleZdanie(box,z,pl,end,info,redo,tylko); return true;
}
/* @@FILL: po odpowiedzi luka ___ w pytaniu wypełnia się dobrą formą, a cała grupa z rodzajnikiem dostaje tło przypadku.
   Przypadek tylko wtedy, gdy jest pewny: stały przyimek albo jednoznaczna forma (dem, einem, einen) */
const PRZYIM={dat:'aus|bei|mit|nach|seit|von|zu|gegenüber|außer|beim|vom|zum|zur|im|am',akk:'für|durch|gegen|ohne|um|bis'};
function przypadek(przed,grupa){
  const p=/([A-Za-zÄÖÜäöüß]+)\s*$/.exec(przed)?.[1]?.toLowerCase()||'', a=grupa.trim().split(/\s+/)[0].toLowerCase();
  if(/^(beim|vom|zum|zur|im|am|dem|(k|m|d|s)?einem|ihrem|unserem|diesem|jedem)$/.test(a)) return 'c-dat';
  if(/^(einen|ins|ans)$/.test(a)) return 'c-akk';
  if(new RegExp('^('+PRZYIM.dat+')$').test(p)) return 'c-dat';
  if(new RegExp('^('+PRZYIM.akk+')$').test(p)) return 'c-akk';
  return '';
}
const GRUPA=/(?:[A-Za-zäöü]*(?:der|die|das|den|dem|des|ein(?:e[nmrs]?)?|ihr(?:e[nmrs]?)?|unser(?:e[nmrs]?)?|diese[nmrs]?|jede[nmrs]?)|beim|vom|zum|zur|im|am|ins|ans)(?:\s+[a-zäöüß]+){0,2}\s+[A-ZÄÖÜ][a-zäöüß]+/g;
function wypelnij(box,right){
  const q=$('.prompt',box); if(!q||!right) return;
  const w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())&&!/_{2,}/.test(n.data));
  if(!n) return;
  /* całe zdanie do posłuchania po każdej odpowiedzi */
  const zd=zdanieZLuki(q.outerHTML,right)?.pelne[0]; if(zd&&!$('[data-say]',q)) q.insertAdjacentHTML('beforeend',' '+say(zd));
  const m=/_{2,}/.exec(n.data), t=n.data.replace(/_{2,}/,right), od=m.index, dd=od+right.length;
  const wst=document.createElement('span'); wst.className='wst'+({der:' g-m',die:' g-f',das:' g-n'}[right]&&od===0&&/^\S+\s+\S+$/.test(t.trim())?{der:' g-m',die:' g-f',das:' g-n'}[right]:''); wst.textContent=right;
  const g=[...t.matchAll(GRUPA)].find(x=>x.index<=od&&x.index+x[0].length>=dd), c=g&&od+dd>right.length&&przypadek(t.slice(0,g.index),g[0]);
  const f=document.createDocumentFragment();
  if(c){ const s=document.createElement('span'); s.className='grupa '+c; s.append(t.slice(g.index,od),wst,t.slice(dd,g.index+g[0].length)); f.append(t.slice(0,g.index),s,t.slice(g.index+g[0].length)); }
  else f.append(t.slice(0,od),wst,t.slice(dd));
  n.replaceWith(f);
}
// @@CHOICE: choice() = pytanie z przyciskami odpowiedzi (.opts); pl = tłumaczenie zdania dla „Całego zdania”
const choice=(box,html,opts,right,end,info,pl)=>{
  const znow=()=>choice(box,html,opts,right,end,info,pl);
  if(probujCale(box,html,right,pl,end,info,znow)) return;
  if(S.hard){ typed(box,html,[right],end,info,pl); dsw(box,znow); return; }
  const rodz=opts.every(o=>/^(der|die|das)$/.test(o)), krotkie=opts.every(o=>o.length<=13);
  box.innerHTML=html+`<div class="opts ${rodz?'rodz':krotkie?'kr':''}">${(rodz?['der','die','das'].filter(o=>opts.includes(o)):shuffle(opts)).map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  $$('[data-o]',box).forEach(b=>press(b,()=>{
    if(b.disabled) return;
    $$('[data-o]',box).forEach(x=>{x.disabled=true; if(x.dataset.o===right) x.classList.add('right');});
    const ok=b.dataset.o===right; if(!ok) b.classList.add('wrong'); wypelnij(box,right); end(ok,info?info():'');
  }));
  if(box.hasAttribute('data-cale')) dsw(box,znow);
};
const typed=(box,html,right,end,info,pl,slowko)=>{
  const znow=()=>typed(box,html,right,end,info,pl,slowko); let pytany=false;
  if(probujCale(box,html,right,pl,end,info,znow,true)) return;
  box.innerHTML=html+`<input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
  const t=$('#ti'); t.focus();
  const run=()=>{ if($('#go').disabled) return;
    const syn=slowko&&!pytany&&!judge(t.value,right)&&synonim(t.value,slowko);
    if(syn){ pytany=true; t.insertAdjacentHTML('afterend',`<p class="note" id="syn" role="status">${synonimHTML(syn,slowko)}</p>`); t.value=''; t.focus(); return; }
    $('#go').disabled=true; t.disabled=true; wypelnij(box,right[0]);
    end(judge(t.value,right), `<p>Poprawnie: <b>${esc(right[0])}</b></p>`+(info?info():'')); };
  $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();e.stopPropagation();run();} }; nieWiem(t,$('#go'));
  if(box.hasAttribute('data-cale')) dsw(box,znow,'afterbegin',true);
};
/* słowa do ćwiczeń: najpierw moje i te, które sprawiają kłopot */
function pick(deck,filter,n){
  const pool=deckWords(deck||'all').filter(w=>w.de&&w.pl&&filter(w));
  const hard=w=>(doZadan(w)?3:0)+(w.deck==='my'||w.starred?2:0)+(S.srs[w.id]?.lapses?2:0)+(S.artq?.[w.id]?4:0)+(S.srs[w.id]?1:0)+Math.random()*3;
  return pool.map(w=>[hard(w),w]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
}
/* czasowniki, które z tym rzeczownikiem znaczą to samo: nie mogą być podane jako zła odpowiedź */
const KOLOK_TEZ={'eine Pause':'haben','Sport':'machen','in Frage':'stehen','eine Prüfung':'machen,haben','eine Vorlesung':'geben','Hausaufgaben':'machen','einen Termin':'machen','einen Vertrag':'machen,schließen','eine Rechnung':'überweisen','ein Konto':'machen','eine Versicherung':'machen','Wäsche':'machen','das Geschirr':'waschen,machen','eine Mahlzeit':'machen,kochen','Kaffee':'machen','Einkäufe':'machen','eine Tour':'machen','ein Foto':'machen','ein Video':'machen,aufnehmen','Kontakt':'haben,finden','ein Gespräch':'haben','eine Meinung':'haben','einen Vorschlag':'geben','einen Beitrag':'machen,geben','Verantwortung':'haben','Erfahrungen':'machen,haben','Kenntnisse':'sammeln,haben','Angst':'machen','in Gang':'bringen','zu Ende':'kommen','einen Unfall':'haben,machen','Hilfe':'geben','Erste Hilfe':'geben','Anzeige':'machen','Kritik':'haben','Notizen':'nehmen','den Zug':'nehmen','den Gipfel':'machen','Freundschaft':'finden','ein Praktikum':'machen','Überstunden':'machen','Urlaub':'nehmen','eine Sitzung':'führen,halten','eine Präsentation':'machen,geben','eine Studie':'machen,erstellen','Schlussfolgerungen':'machen','einen Vergleich':'machen,ziehen','Maßnahmen':'treffen,durchführen','Einfluss':'haben,nehmen','Heimweh':'bekommen','eine Reise':'machen','ein Zimmer':'mieten,buchen','eine Frist':'verpassen','Steuern':'überweisen,entrichten','Trinkgeld':'zahlen','eine Wette':'machen','einen Kurs':'machen,besuchen','Vertrauen':'geben','Zeit':'haben','Problem':'klären','Eindruck':'machen','eine Strafe':'überweisen','Gebühren':'verlangen','eine Bestellung':'machen','eine Lieferung':'bekommen','ein Angebot':'machen,geben','Rabatt':'geben','Ersatz':'leisten,geben','Schaden':'machen','Kosten':'tragen,zahlen','Gewinn':'machen,haben','Verluste':'machen,haben','Stellen':'streichen','Werbung':'betreiben'};
const EX={
  luki:{n:'Luki w zdaniach',d:'uzupełnij brakujące słowo w prawdziwym zdaniu',run:deck=>{
    const items=pick(deck,w=>/\[/.test(w.ex),10);
    quizRun({title:'Luki',back:'cwicz',items,render:(box,w,end)=>{
      const ans=[...w.ex.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]).join(' ');
      typed(box,`<p class="prompt">${esc(w.ex).replace(/\[[^\]]+\]/g,'<span class="gap">_____</span>')}</p><p class="muted">${esc(w.expl||'')}<br>Szukane: ${esc(w.pl)}</p>${mojeZnak(w)}`,[ans],(ok,...r)=>{ if(ok) zZadania(w); end(ok,...r); },()=>say(w.ex),w.expl);
    }});
  }},
  szyk:{n:'Szyk zdania',d:'ułóż zdanie z klocków, ćwiczy czasownik na końcu',run:()=>{
    const sub=/\b(weil|dass|wenn|ob|obwohl|bevor|um|falls)\b/i;
    const pool=shuffle([...SENT.map(s=>({pl:s.pl,de:s.de})),...GRAMMAR_SENT]);
    const items=[...pool.filter(s=>sub.test(s.de[0])).slice(0,5),...pool.filter(s=>!sub.test(s.de[0])&&tokens(s.de[0]).length>3).slice(0,3)];
    quizRun({title:'Szyk zdania',back:'cwicz',items:shuffle(items),render:(box,s,end)=>{
      let bank=shuffle(tokens(s.de[0]).map((t,i)=>({t,i}))), line=[];
      if(S.hard){ typed(box,`<p class="prompt">${esc(s.pl)}</p><p class="muted">Przetłumacz na niemiecki.</p>`,zSzykiem(s.de),end,()=>`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p>`); dsw(box,()=>EX.szyk.run()); return; }
      const draw=()=>{
        box.innerHTML=`<p class="prompt">${esc(s.pl)}</p><div class="chips line">${line.map((x,k)=>`<button data-l="${k}">${esc(x.t)}</button>`).join('')}</div><div class="chips">${bank.map((x,k)=>`<button data-b="${k}">${esc(x.t)}</button>`).join('')}</div>`;
        $$('[data-b]',box).forEach(b=>b.onclick=()=>{line.push(...bank.splice(+b.dataset.b,1)); if(!bank.length){draw(); $$('button',box).forEach(x=>x.disabled=true);
          const got=line.map(x=>x.t).join(' '); const ok=zSzykiem(s.de).some(m=>same(got,m)); end(ok,`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p>`);} else draw();});
        $$('[data-l]',box).forEach(b=>b.onclick=()=>{bank.push(...line.splice(+b.dataset.l,1));draw();});
        if(!$('.dsw',box)) dsw(box,()=>EX.szyk.run());
      };
      draw();
    }});
  }},
  rodzaj:{n:'der, die czy das',d:'rodzajniki, Twój drugi najczęstszy błąd',run:deck=>{
    const items=pick(deck,w=>/^(der|die|das) /.test(w.de),12);
    quizRun({title:'Rodzajniki',back:'cwicz',items,render:(box,w,end)=>{
      const [art,...r]=w.de.split(' ');
      choice(box,`<p class="prompt">___ ${esc(r.join(' '))}</p><p class="muted">${esc(w.pl)}</p>`,['der','die','das'],art,ok=>{ if(!ok) rate(w.id,0,true); else if(S.artq) delete S.artq[w.id]; end(ok,`<p><b class="${gender(w.de)}">${esc(w.de)}</b></p>`); });
    }});
  }},
  pary:{n:'Pary',d:'połącz słówka na czas',run:deck=>{
    const ws=pick(deck,w=>true,6); if(ws.length<2) return done('Za mało słówek','Dodaj więcej słówek do tej talii.','cwicz');
    view.innerHTML=head('Pary','Dotknij słowa po niemiecku i jego tłumaczenia.','cwicz')+`<div class="pairs">${shuffle([...ws.map(w=>[w.id,w.de]),...ws.map(w=>[w.id,w.pl])]).map(([id,t])=>`<button class="btn" data-p="${esc(id)}">${esc(t)}</button>`).join('')}</div>`;
    let sel=null,left=ws.length,miss=0; const t0=Date.now();
    $$('[data-p]').forEach(b=>b.onclick=()=>{
      if(!sel){sel=b;b.classList.add('sel');return;}
      if(sel===b){b.classList.remove('sel');sel=null;return;}
      if(sel.dataset.p===b.dataset.p){[sel,b].forEach(x=>{x.disabled=true;x.classList.add('right')}); left--; emit('answer',true); track(1);} else {miss++; emit('answer',false); [sel,b].forEach(x=>{x.classList.add('wrong'); setTimeout(()=>x.classList.remove('wrong'),500);});}
      sel.classList.remove('sel'); sel=null;
      if(!left) setTimeout(()=>done('Gotowe',`Czas: ${Math.round((Date.now()-t0)/1000)} s, pomyłki: ${miss}.`,'cwicz',{}),600);
    });
  }},
  pisz:{n:'Pisanie słówek',d:'widzisz po polsku, piszesz po niemiecku',run:deck=>{
    quizRun({title:'Pisanie',back:'cwicz',items:pick(deck,w=>true,10),render:(box,w,end)=>{
      typed(box,`<p class="prompt">${esc(w.pl)}</p>${/^(der|die|das) /.test(w.de)?'<p class="muted">z rodzajnikiem</p>':''}`,[w.de],(ok,i)=>{rate(w.id,ok?2:0,true);end(ok,i);},()=>say(w.de),undefined,w);
    }});
  }},
  trenn:{n:'Rozdzielne i Perfekt',d:'czasowniki, które się rozpadają i zmieniają w przeszłości',run:()=>{
    const items=shuffle(VERBS).slice(0,10);
    quizRun({title:'Czasowniki',back:'cwicz',items,miss:([de,pl])=>({de,pl}),render:(box,[inf,pl,pres,perf],end)=>{
      if(Math.random()<.5) typed(box,`<p class="prompt">${inf} <small>(${pl})</small></p><p>Czas teraźniejszy: Ich …</p>`,[pres],end);
      else typed(box,`<p class="prompt">${inf} <small>(${pl})</small></p><p>Perfekt: Ich …</p>`,[perf],end);
    }});
  }},
  odmiana:{n:'Odmiana czasowników',d:'ich, du, er w teraźniejszym i Perfekt',run:()=>{
    quizRun({title:'Odmiana',back:'cwicz',items:shuffle(VERB_LIST).slice(0,10),render:(box,v,end)=>{
      const person=shuffle(['ich','du','er'])[0], perf=Math.random()<.5;
      const right=perf?perfectFor(v,person):v[person];
      typed(box,`<p class="prompt">${v.inf} <small>(${v.pl})</small></p><p>${perf?'Perfekt':'Präsens'}: <b>${person==='er'?'er/sie':person}</b> …</p>`,
        [right,(person==='er'?'er':person)+' '+right],ok=>end(ok===true,ok===true?'':`<p>Poprawnie: <b>${person} ${right}</b></p>`));
    }});
  }},
  przypadki:{n:'Przypadki po przyimkach',d:'mit dem, mit der, für den…',run:()=>{
    const items=shuffle(caseNouns()).slice(0,12).map(w=>({w,prep:shuffle(PREPS)[0]}));
    if(!items.length) return done('Za mało rzeczowników','Dodaj słówka z rodzajnikiem.','cwicz');
    quizRun({title:'Przypadki',back:'cwicz',items,render:(box,{w,prep:[p,kase]},end)=>{
      const [art,noun]=w.de.split(' '), right=CASE_ART[kase][art];
      choice(box,`<p class="prompt">${p} ___ ${esc(noun)}</p><p class="muted">${esc(w.pl)} · ${art} ${esc(noun)}</p>`,['der','die','das','dem','den'],right,
        ok=>end(ok,`<p><b>${p} ${right} ${esc(noun)}</b></p><p class="muted">${p} + ${kase==='dat'?'celownik (Dativ): der→dem, die→der, das→dem':'biernik (Akkusativ): der→den, die i das bez zmian'}</p>`));
    }});
  }},
  zbuduj:{n:'Zbuduj zdanie',d:'jedno zdanie z trzema ostatnimi słówkami',run:()=>{
    const recent=wordCards().filter(([id])=>BY_ID[id]?.de).sort((a,b)=>(b[1].t||0)-(a[1].t||0)).slice(0,30).map(([id])=>BY_ID[id]);
    if(recent.length<3) return done('Najpierw fiszki','Potrzebne są co najmniej 3 przerobione słówka.','cwicz');
    /* słowa z jednej talii i w miarę możności rzeczownik, czasownik i coś trzeciego: wtedy da się z nich ułożyć sensowne zdanie */
    const rodz=w=>/^(der|die|das) /.test(w.de)?'n':/^(sich )?[a-zäöüß]+(en|ern|eln)$/.test(w.de)?'v':'x';
    const trojka=()=>{ const g=shuffle(Object.values(Object.groupBy?Object.groupBy(recent,w=>w.deck):recent.reduce((o,w)=>((o[w.deck]||=[]).push(w),o),{})).filter(x=>x.length>2))[0]||recent;
      const l=shuffle(g), t=['v','n','x'].map(k=>l.find(w=>rodz(w)===k)).filter(Boolean); return [...t,...l.filter(w=>!t.includes(w))].slice(0,3); };
    const ws=trojka();
    const stem=w=>fold(w.de.replace(/^(der|die|das|sich) /,'')).split(' ').pop().replace(/(en|n|e)$/,'');
    quizRun({title:'Zbuduj zdanie',back:'cwicz',items:[ws],render:(box,ws,end)=>{
      box.innerHTML=`<p class="prompt">${ws.map(w=>esc(w.de)).join(' · ')}</p><p class="muted">${ws.map(w=>esc(w.pl)).join(' · ')}</p>
        <textarea id="ti" rows="3" lang="de" placeholder="Jedno zdanie z tymi słowami…"></textarea><div class="row exact"><button class="btn" id="inne">Inne słowa</button><button class="btn primary" id="go">Sprawdź</button></div>`;
      $('#inne').onclick=()=>EX.zbuduj.run();
      $('#go').onclick=()=>{ const v=$('#ti').value.trim(); if(!v) return toast('Napisz zdanie.');
        const missing=ws.filter(w=>!fold(v).includes(stem(w))); $('#go').disabled=true;
        end(missing.length?false:true,`<p>${missing.length?'Nie widzę: <b>'+missing.map(w=>esc(w.de)).join(', ')+'</b> (mogą być mocno odmienione).':'Wszystkie trzy słowa są. Gramatykę sprawdź z Claude’em.'}</p><button class="btn" id="copyS">Kopiuj do Claude’a do oceny</button>`);
        $('#copyS').onclick=()=>copy(`Oceń moje zdanie po niemiecku (słowa do użycia: ${ws.map(w=>w.de).join(', ')}). Popraw błędy i krótko wyjaśnij, bez pogrubień.\n${v}`); };
    }});
  }},
  kolok:{n:'Kolokacje',d:'Który czasownik pasuje do rzeczownika',run:()=>{
    const all=deckWords('kolok'), verb=w=>w.ex.match(/\[(.+?)\]/)[1], noun=w=>w.ex.replace(/\s*\[.+?\]/,'');
    quizRun({title:'Kolokacje',back:'cwicz',items:shuffle(all).slice(0,10),render:(box,w,end)=>{
      const right=verb(w), tez=KOLOK_TEZ[noun(w)]||'', other=[...new Set(shuffle(all).map(verb))].filter(v=>v!==right&&!tez.split(',').includes(v)).slice(0,3);
      choice(box,`<p class="prompt">${esc(noun(w))} …</p><p class="muted">${esc(w.pl)}</p>`,[right,...other],right,end,()=>`<p class="model">${esc(w.de)}</p>`);
    }}); }},
  wstaw:{n:'Wypełniacze',d:'also, halt, doch: wstaw naturalnie',run:()=>{
    quizRun({title:'Wypełniacze',back:'cwicz',items:shuffle(lines(FILLERS)).slice(0,10),render:(box,[q,right,a,b,pl],end)=>
      choice(box,`<p class="prompt">${esc(q)}</p><p class="muted">${esc(pl)}</p>`,[right,a,b],right,end,()=>`<p class="model">${esc(q.replace('___',right))}</p>`,pl)}); }}
};
const VERBS=[['aufstehen','wstawać','stehe auf','bin aufgestanden'],['einkaufen','robić zakupy','kaufe ein','habe eingekauft'],['anrufen','dzwonić','rufe an','habe angerufen'],['mitkommen','iść z kimś','komme mit','bin mitgekommen'],['abholen','odbierać','hole ab','habe abgeholt'],['losgehen','wyruszać','gehe los','bin losgegangen'],['umsteigen','przesiadać się','steige um','bin umgestiegen'],['aussteigen','wysiadać','steige aus','bin ausgestiegen'],['aufräumen','sprzątać','räume auf','habe aufgeräumt'],['einziehen','wprowadzać się','ziehe ein','bin eingezogen'],['vorbereiten','przygotowywać','bereite vor','habe vorbereitet'],['hochladen','wrzucać','lade hoch','habe hochgeladen'],['ausschlafen','wysypiać się','schlafe aus','habe ausgeschlafen'],['zurückfahren','wracać (pojazdem)','fahre zurück','bin zurückgefahren'],['fahren','jechać','fahre','bin gefahren'],['essen','jeść','esse','habe gegessen'],['trinken','pić','trinke','habe getrunken'],['sehen','widzieć','sehe','habe gesehen'],['nehmen','brać','nehme','habe genommen'],['bleiben','zostawać','bleibe','bin geblieben'],['verstehen','rozumieć','verstehe','habe verstanden'],['vergessen','zapominać','vergesse','habe vergessen'],['verlieren','gubić','verliere','habe verloren'],['schreiben','pisać','schreibe','habe geschrieben'],['sprechen','mówić','spreche','habe gesprochen'],['finden','znajdować','finde','habe gefunden'],['studieren','studiować','studiere','habe studiert'],['einschlafen','zasypiać','schlafe ein','bin eingeschlafen']];
const GRAMMAR_SENT=[['Nie przyjdę, bo jestem chory.','Ich komme nicht, weil ich krank bin.'],['Myślę, że to dobry pomysł.','Ich glaube, dass das eine gute Idee ist.'],['Nie wiem, czy mam dziś czas.','Ich weiß nicht, ob ich heute Zeit habe.'],['Jeśli będzie ładnie, pójdziemy w góry.','Wenn das Wetter schön ist, gehen wir in die Berge.'],['Uczę się, żeby móc z tobą rozmawiać.','Ich lerne, um mit dir sprechen zu können.'],['Zadzwoń, kiedy będziesz w domu.','Ruf an, wenn du zu Hause bist.']].map(([pl,de])=>({pl,de:[de]}));

/* dyktando i wymowa mają jedno miejsce (Mów); stare adresy przekierowują */
const CWICZ_MOVED={sluch:'dyktando',mowa:'wymowa'};
const vCwicz=(id,deck)=>{
  if(CWICZ_MOVED[id]) return location.replace('#/'+CWICZ_MOVED[id]);
  if(id&&EX[id]) return EX[id].run(deck);
  view.innerHTML=head('Ćwiczenia','Najpierw to, co sprawia Ci kłopot.')+
    `<div class="list">${Object.entries(EX).map(([k,e])=>tile('#/cwicz/'+k,e.n,e.d)).join('')}</div>`;
};

/* ================= DIALOGI ================= */
// @@DLG-GROUPS: grupa dialogu z miejsca i tytułu (także dla dialogów z importu); pierwsze trafienie wygrywa
const DLG_GRUPY=[['Randka',/randk/i],['Mieszkanie',/akademik|mieszk|\bwg\b|pralni|zepsuł|prąd|wynajem pokoju/i],['Góry i sport',/stok|\bski|nart|szlak|gór|schronisk|fitness|siłowni|biega|sport(?!ow)|wyciąg|dolnej stacji/i],['W drodze',/autobus|przystan|pociąg|dworz|prom|lotnisk|samoch|rower|drog|bilet/i],['Zdrowie',/lekarz|przychod|aptek|szpital/i],['Zakupy i jedzenie',/sklep|super|coop|kasa|kasie|piekar|restaur|kawiar|kawa|knajp|stolik/i],['Urzędy i usługi',/urząd|gmin|poczt|bank|fryzjer|warsztat|meldun/i],['Uczelnia i znajomi',/uczel|wykład|stołówk|zajęć|imprez|znajom|czat|wieczór/i],['Inne',/./]];
const grupaDlg=d=>DLG_GRUPY.find(([,rx])=>rx.test(d.where+' '+d.title))[0];
const vDialogi=id=>{
  const d=DLG.find(x=>x.id===id); /* lista dialogów jest w Sytuacjach (js/sytuacje.js) */
  let mode='read', shown=new Set();
  /* widzisz polskie kwestie swojej postaci, mówisz albo piszesz po niemiecku */
  const reverse=()=>{
    $('.chat').innerHTML=d.lines.map((l,i)=>l.who!=='Du'
      ? `<div class="msg"><small>${esc(l.who)}</small><p>${tap(l.de)}</p>${say(l.de)}</div>`
      : `<div class="msg me" data-line="${i}"><small>Ty</small><p class="muted">${esc(l.pl)}</p><input lang="de" autocapitalize="off" aria-label="Twoja kwestia po niemiecku">
         <div class="row">${SR?'<button class="mini" data-mic>powiedz</button>':''}<button class="mini" data-cmp>porównaj</button></div><div class="res"></div></div>`).join('');
    $('#all').hidden=$('#stop').hidden=true;
    $$('.msg[data-line]').forEach(box=>{ const l=d.lines[+box.dataset.line], inp=$('input',box);
      const cmp=()=>{ const r=diff(inp.value,l.de); $('.res',box).innerHTML=`${modelHTML(r,inp.value,l.de)}<p class="muted">Zgodność ${Math.round(r.score*100)}%</p>`;
        if(!box.dataset.done){ box.dataset.done=1; emit('answer',r.score>=.7); track(1); } };
      $('[data-cmp]',box).onclick=cmp; inp.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();cmp();} };
      const mic=$('[data-mic]',box); if(mic) mic.onclick=()=>listen(x=>{inp.value=x;cmp();});
    });
  };
  const draw=()=>{
    view.innerHTML=head(d.title,d.where,SYTUACJE.dlaDialogu(d))+`
    <div class="seg">${[['read','Czytaj'],['role','Zagraj rolę'],['ear','Tylko słuchaj'],['rev','Z pamięci']].map(([m,n])=>`<button data-m="${m}" class="${mode===m?'on':''}">${n}</button>`).join('')}</div>
    <div class="row"><button class="btn" id="all">▶ Cały dialog</button><button class="btn" id="stop">■ Stop</button></div>
    <div class="chat">${d.lines.map((l,i)=>{const hide=!shown.has(i)&&(mode==='ear'||mode==='role'&&l.who==='Du');
      return `<div class="msg ${l.who==='Du'?'me':''}"><small>${esc(l.who)}</small>${hide?`<p class="muted">${mode==='ear'?'(słuchaj)':esc(l.pl)+' — powiedz po niemiecku'}</p><button class="mini" data-show="${i}">pokaż</button>`:`<p>${tap(l.de)}</p><details><summary>po polsku</summary>${esc(l.pl)}</details>`}${say(l.de)}</div>`;}).join('')}</div>
    <button class="btn primary" id="fin">Zaliczone</button>`;
    $$('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;shown.clear();draw();});
    if(mode==='rev') return reverse();
    $$('[data-show]').forEach(b=>b.onclick=()=>{shown.add(+b.dataset.show);draw();});
    $('#all').onclick=()=>speakSeq(d.lines);
    $('#stop').onclick=()=>stopSpeak();
    $('#fin').onclick=()=>{gev('dlg');track(5);toast('+5 punktów');SES?sessionNext():go(SYTUACJE.dlaDialogu(d));};
  };
  draw();
};

/* ================= GRAMATYKA ================= */
/* ściągawka kolorów: tekst = rodzaj, tło = przypadek */
const GRAM_LEGEND=`<div class="card legend"><p><b>Kolory w całej apce</b></p>
  <p>Rodzaj (kolor tekstu): <b class="g-m">der</b> męski · <b class="g-f">die</b> żeński · <b class="g-n">das</b> nijaki · <b class="g-p">die</b> liczba mnoga</p>
  <p>Przypadek (kolor tła): <b class="c-nom">Nom</b> <b class="c-akk">Akk</b> <b class="c-dat">Dat</b> <b class="c-gen">Gen</b></p></div>`;
/* ================= SLANG ================= */
const vSlang=()=>{
  let tag='';
  view.innerHTML=head('Slang i potoczne','Żebyś rozumiał, co mówią przy piwie. Etykieta „mocne” znaczy: rozpoznawaj, używaj ostrożnie. „AT” to Austria.')+
  `<div class="row"><input id="q" class="search" placeholder="Szukaj…"><button class="btn primary" id="quiz">Quiz ze slangu</button></div>
   <div class="seg">${['','spoko','młodzież','mocne','AT'].map(t=>`<button data-t="${t}" class="${t===''?'on':''}">${t||'wszystko'}</button>`).join('')}</div><ul class="words" id="list"></ul>`;
  const list=()=>{const q=fold($('#q').value);
    $('#list').innerHTML=SLANGS.filter(s=>(!tag||s.tag===tag)&&fold(s.de+s.pl).includes(q)).map(s=>`<li><div>${say(s.de)}<span><b>${esc(s.de)}</b> <em class="tag t-${s.tag}">${s.tag}</em><br>${esc(s.pl)}<small>${tap(s.ex)}</small></span></div><button class="mini star" data-slang="${esc(s.de)}" title="Do moich słówek">★</button></li>`).join('');};
  $('#q').oninput=list; $$('[data-t]').forEach(b=>b.onclick=()=>{tag=b.dataset.t;$$('[data-t]').forEach(x=>x.classList.toggle('on',x===b));list();});
  $('#quiz').onclick=()=>quizRun({title:'Slang',back:'slang',items:shuffle(SLANGS).slice(0,10),render:(box,s,end)=>
    choice(box,`<p class="prompt">${esc(s.de)}</p><p class="muted">${esc(s.ex)}</p>`,[s.pl,...shuffle(SLANGS.filter(x=>x.pl!==s.pl)).slice(0,3).map(x=>x.pl)],s.pl,end)});
  list();
};

/* ================= SZWAJCARSKI ================= */
const vSwiss=()=>{
  const all=SWISS.groups.flatMap(g=>lines(g.text));
  view.innerHTML=head('Schwiizerdütsch ','Dodatek, nie cel główny.')+`<div class="card prose"><p>${SWISS.intro}</p></div>
  <button class="btn primary" id="quiz">Quiz: co to znaczy?</button>
  <section class="card"><h2>Jak brzmi dialekt</h2><table>${SWISS.sound.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table></section>
  ${SWISS.groups.map(g=>`<h2>${g.name}</h2><ul class="words">${lines(g.text).map(([a,b])=>`<li><div><span><b>${esc(a)}</b><br>${esc(b)}</span></div></li>`).join('')}</ul>`).join('')}
  <p class="note">Bez przycisku odsłuchu, bo syntezator czyta dialekt po niemiecku i uczyłby złej wymowy. Do osłuchania: radio SRF 1 albo Radio Liechtenstein.</p>`;
  $('#quiz').onclick=()=>quizRun({title:'Dialekt',back:'swiss',items:shuffle(all).slice(0,10),miss:([de,pl])=>({de,pl,mute:true}),render:(box,[a,b],end)=>
    choice(box,`<p class="prompt">${esc(a)}</p>`,[b,...shuffle(all.filter(x=>x[1]!==b)).slice(0,3).map(x=>x[1])],b,end)});
};
