'use strict';
/* @@TYPY-ZADAN: ćwiczenia, typy zadań (EX) i ekran #/cwicz. Wspólna pętla i pytania z wyborem są w js/more.js. */
/* czasowniki, które z tym rzeczownikiem znaczą to samo: nie mogą być podane jako zła odpowiedź */
const KOLOK_TEZ={'eine Pause':'haben','Sport':'machen','in Frage':'stehen','eine Prüfung':'machen,haben','eine Vorlesung':'geben','Hausaufgaben':'machen','einen Termin':'machen','einen Vertrag':'machen,schließen','eine Rechnung':'überweisen','ein Konto':'machen','eine Versicherung':'machen','Wäsche':'machen','das Geschirr':'waschen,machen','eine Mahlzeit':'machen,kochen','Kaffee':'machen','Einkäufe':'machen','eine Tour':'machen','ein Foto':'machen','ein Video':'machen,aufnehmen','Kontakt':'haben,finden','ein Gespräch':'haben','eine Meinung':'haben','einen Vorschlag':'geben','einen Beitrag':'machen,geben','Verantwortung':'haben','Erfahrungen':'machen,haben','Kenntnisse':'sammeln,haben','Angst':'machen','in Gang':'bringen','zu Ende':'kommen','einen Unfall':'haben,machen','Hilfe':'geben','Erste Hilfe':'geben','Anzeige':'machen','Kritik':'haben','Notizen':'nehmen','den Zug':'nehmen','den Gipfel':'machen','Freundschaft':'finden','ein Praktikum':'machen','Überstunden':'machen','Urlaub':'nehmen','eine Sitzung':'führen,halten','eine Präsentation':'machen,geben','eine Studie':'machen,erstellen','Schlussfolgerungen':'machen','einen Vergleich':'machen,ziehen','Maßnahmen':'treffen,durchführen','Einfluss':'haben,nehmen','Heimweh':'bekommen','eine Reise':'machen','ein Zimmer':'mieten,buchen','eine Frist':'verpassen','Steuern':'überweisen,entrichten','Trinkgeld':'zahlen','eine Wette':'machen','einen Kurs':'machen,besuchen','Vertrauen':'geben','Zeit':'haben','Problem':'klären','Eindruck':'machen','eine Strafe':'überweisen','Gebühren':'verlangen','eine Bestellung':'machen','eine Lieferung':'bekommen','ein Angebot':'machen,geben','Rabatt':'geben','Ersatz':'leisten,geben','Schaden':'machen','Kosten':'tragen,zahlen','Gewinn':'machen,haben','Verluste':'machen,haben','Stellen':'streichen','Werbung':'betreiben'};
const EX={
  luki:{n:'Luki w zdaniach',d:'uzupełnij brakujące słowo w prawdziwym zdaniu',run:deck=>{
    const items=pick(deck,w=>/\[/.test(w.ex),10);
    quizRun({title:'Luki',back:'cwicz',items,render:(box,w,end)=>{
      const ans=[...w.ex.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]).join(' ');
      typed(box,`<p class="prompt">${esc(w.ex).replace(/\[[^\]]+\]/g,'<span class="gap">_____</span>')}</p><p class="muted">${esc(w.expl||'')}<br>Szukane: ${esc(w.pl)}</p>${mojeZnak(w)}`,[ans],(ok,...r)=>{ if(ok!=='syn'){ if(ok) zZadania(w); punkt(w.id,!!ok,PKT.luka); } end(ok,...r); },()=>say(w.ex),w.expl,w);
    }});
  }},
  szyk:{n:'Szyk zdania',d:'ułóż zdanie z klocków, ćwiczy czasownik na końcu',run:()=>{
    const sub=/\b(weil|dass|wenn|ob|obwohl|bevor|um|falls)\b/i;
    const pool=shuffle([...SENT.map(s=>({pl:s.pl,de:s.de})),...GRAMMAR_SENT]);
    const items=[...pool.filter(s=>sub.test(s.de[0])).slice(0,5),...pool.filter(s=>!sub.test(s.de[0])&&tokens(s.de[0]).length>3).slice(0,3)];
    quizRun({title:'Szyk zdania',back:'cwicz',items:shuffle(items),render:(box,s,end)=>{
      let bank=shuffle(tokens(s.de[0]).map((t,i)=>({t:i?t:klocek(t),i}))), line=[];
      if(S.hard){ typed(box,`<p class="prompt">${esc(s.pl)}</p><p class="muted">Przetłumacz na niemiecki.</p>`,zSzykiem(s.de),end,oc=>oc===true?`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p>`:''); dsw(box,()=>EX.szyk.run()); return; }
      const draw=()=>{
        box.innerHTML=`<p class="prompt">${esc(s.pl)}</p><div class="chips line">${line.map((x,k)=>`<button data-l="${k}">${esc(k?x.t:wielka(x.t))}</button>`).join('')}</div><div class="chips">${bank.map((x,k)=>`<button data-b="${k}" class="${line.includes(x)?'duch':''}" ${line.includes(x)?'disabled':''}>${esc(x.t)}</button>`).join('')}</div>`;
        ciagnij($('.chips.line',box),(a,b)=>{ line.splice(b,0,...line.splice(a,1)); draw(); });
        $$('[data-b]:not(.duch)',box).forEach(b=>b.onclick=()=>{line.push(bank[+b.dataset.b]); if(line.length===bank.length){draw(); $$('button',box).forEach(x=>x.disabled=true);
          const got=line.map(x=>x.t).join(' '); const ok=zSzykiem(s.de).some(m=>same(got,m)); end(ok,`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p>`);} else draw();});
        $$('[data-l]',box).forEach(b=>b.onclick=()=>{line.splice(+b.dataset.l,1);draw();});
        if(!$('.dsw',box)) dsw(box,()=>EX.szyk.run());
      };
      draw();
    }});
  }},
  rodzaj:{n:'der, die czy das',d:'rodzajniki, Twój drugi najczęstszy błąd',run:deck=>{
    const items=pick(deck,w=>/^(der|die|das) /.test(w.de),12);
    quizRun({title:'Rodzajniki',back:'cwicz',items,render:(box,w,end)=>{
      const [art,...r]=w.de.split(' ');
      choice(box,`<p class="prompt">___ ${esc(r.join(' '))}</p><p class="muted">${esc(w.pl)}</p>`,['der','die','das'],art,ok=>{ punkt(w.id,ok); if(ok&&S.artq) delete S.artq[w.id]; end(ok,koncowkaRodzaju(w.de)||`<p><b class="${gender(w.de)}">${esc(w.de)}</b></p>`); });
    }});
  }},
  pary:{n:'Pary',d:'połącz słówka na czas',run:deck=>{
    const ws=pick(deck,w=>true,6); if(ws.length<2) return done('Za mało słówek','Dodaj więcej słówek do tej talii.','cwicz');
    view.innerHTML=head('Pary','Dotknij słowa po niemiecku i jego tłumaczenia.','cwicz')+`<div class="pairs">${shuffle([...ws.map(w=>[w.id,w.de]),...ws.map(w=>[w.id,w.pl])]).map(([id,t])=>`<button class="btn" data-p="${esc(id)}">${esc(t)}</button>`).join('')}</div>`;
    let sel=null,left=ws.length,miss=0; const t0=Date.now();
    $$('[data-p]').forEach(b=>b.onclick=()=>{
      if(!sel){sel=b;b.classList.add('sel');return;}
      if(sel===b){b.classList.remove('sel');sel=null;return;}
      if(sel.dataset.p===b.dataset.p){[sel,b].forEach(x=>{x.disabled=true;x.classList.add('right')}); left--; punkt(b.dataset.p,true,PKT.pary); emit('answer',true); track(1);} else {miss++; emit('answer',false); [sel,b].forEach(x=>{x.classList.add('wrong'); setTimeout(()=>x.classList.remove('wrong'),500);});}
      sel.classList.remove('sel'); sel=null;
      if(!left) setTimeout(()=>done('Gotowe',`Czas: ${Math.round((Date.now()-t0)/1000)} s, pomyłki: ${miss}.`,'cwicz',{}),600);
    });
  }},
  pisz:{n:'Pisanie słówek',d:'widzisz po polsku, piszesz po niemiecku',run:deck=>{
    quizRun({title:'Pisanie',back:'cwicz',items:pick(deck,w=>true,10),render:(box,w,end)=>{
      typed(box,`<p class="prompt">${esc(w.pl)}</p>${/^(der|die|das) /.test(w.de)?'<p class="muted">z rodzajnikiem</p>':''}`,[w.de],(ok,i)=>{ok==='syn'?jutro(w.id):rate(w.id,ok?2:0,true,{forma:'pisanie'});end(ok,i);},()=>say(w.de),undefined,w);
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
      PACZKA_GOTOWA(); /* słownik daje rodzaje rzeczowników */
      $('#go').onclick=async()=>{ const v=$('#ti').value.trim(); if(!v) return toast('Napisz zdanie.');
        $('#go').disabled=true; await PACZKA_CZEKAJ(); if(!$('#go')?.disabled) return;
        const missing=ws.filter(w=>!fold(v).includes(stem(w)));
        const bledy=bledyZdania(v,ws.filter(w=>rodz(w)==='v').map(w=>w.de.replace(/^sich /,'')));
        end(missing.length||bledy.length?false:'wyglada',`${missing.length?'<p>Nie widzę: <b>'+missing.map(w=>esc(w.de)).join(', ')+'</b> (mogą być mocno odmienione).</p>':''}${bledy.map(b=>`<p>${esc(b)}</p>`).join('')}<p class="muted">${bledy.length?'Apka łapie tylko część błędów.':'Apka sprawdza tylko część gramatyki (miejsce czasownika, rodzajniki, końcówki).'}</p><button class="btn" id="copyS">Kopiuj do Claude’a do oceny</button>`);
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
