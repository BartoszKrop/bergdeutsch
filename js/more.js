'use strict';
/* ================= ĆWICZENIA ================= */
function quizRun({title,back,items,render}){
  let i=0,pts=0;
  const draw=()=>{
    if(i>=items.length) return done('Gotowe',`Wynik: ${pts} z ${items.length}.`,back);
    view.innerHTML=head(title,`${i+1} z ${items.length}`,back)+'<div class="card" id="box"></div>';
    render($('#box'), items[i], (ok,info='')=>{
      if(ok) pts++; answered(ok); track(1);
      $('#box').insertAdjacentHTML('beforeend',`<p class="verdict ${ok?'ok':'bad'}">${ok?'✓ Dobrze':'✗ Nie tym razem'}</p>${info}<button class="btn primary" id="next">Dalej</button>`);
      const n=$('#next'); n.onclick=()=>{i++;draw();}; n.focus();
    });
  };
  draw();
}
const choice=(box,html,opts,right,end,info)=>{
  box.innerHTML=html+`<div class="opts">${shuffle(opts).map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  $$('[data-o]',box).forEach(b=>b.onclick=()=>{
    $$('[data-o]',box).forEach(x=>{x.disabled=true; if(x.dataset.o===right) x.classList.add('right');});
    const ok=b.dataset.o===right; if(!ok) b.classList.add('wrong'); end(ok,info?info():'');
  });
};
const typed=(box,html,right,end,info)=>{
  box.innerHTML=html+`<input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de">${umlauts()}<button class="btn primary" id="go">Sprawdź</button>`;
  const t=$('#ti'); t.focus(); bindUml(t);
  const run=()=>{ if($('#go').disabled) return; $('#go').disabled=true; t.disabled=true;
    const ok=right.some(r=>same(t.value,r)); end(ok, `<p>Poprawnie: <b>${esc(right[0])}</b></p>`+(info?info():'')); };
  $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();run();} };
};
/* słowa do ćwiczeń: najpierw moje i te, które sprawiają kłopot */
function pick(deck,filter,n){
  const pool=deckWords(deck||'all').filter(w=>w.de&&w.pl&&filter(w));
  const hard=w=>(w.deck==='my'||w.starred?2:0)+(S.srs[w.id]?.lapses?2:0)+(S.srs[w.id]?1:0)+Math.random()*3;
  return pool.map(w=>[hard(w),w]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
}
const EX={
  luki:{n:'✏️ Luki w zdaniach',d:'uzupełnij brakujące słowo w prawdziwym zdaniu',run:deck=>{
    const items=pick(deck,w=>/\[/.test(w.ex),10);
    quizRun({title:'Luki',back:'cwicz',items,render:(box,w,end)=>{
      const ans=[...w.ex.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]).join(' ');
      typed(box,`<p class="prompt">${esc(w.ex).replace(/\[[^\]]+\]/g,'<span class="gap">_____</span>')}</p><p class="muted">${esc(w.expl||'')}<br>Szukane: ${esc(w.pl)}</p>`,[ans],end,()=>say(w.ex));
    }});
  }},
  szyk:{n:'🧩 Szyk zdania',d:'ułóż zdanie z klocków, ćwiczy czasownik na końcu',run:()=>{
    const sub=/\b(weil|dass|wenn|ob|obwohl|bevor|um|falls)\b/i;
    const pool=shuffle([...SENT.map(s=>({pl:s.pl,de:s.de})),...GRAMMAR_SENT]);
    const items=[...pool.filter(s=>sub.test(s.de[0])).slice(0,5),...pool.filter(s=>!sub.test(s.de[0])&&tokens(s.de[0]).length>3).slice(0,3)];
    quizRun({title:'Szyk zdania',back:'cwicz',items:shuffle(items),render:(box,s,end)=>{
      let bank=shuffle(tokens(s.de[0]).map((t,i)=>({t,i}))), line=[];
      const draw=()=>{
        box.innerHTML=`<p class="prompt">${esc(s.pl)}</p><div class="chips line">${line.map((x,k)=>`<button data-l="${k}">${esc(x.t)}</button>`).join('')}</div><div class="chips">${bank.map((x,k)=>`<button data-b="${k}">${esc(x.t)}</button>`).join('')}</div>`;
        $$('[data-b]',box).forEach(b=>b.onclick=()=>{line.push(...bank.splice(+b.dataset.b,1)); if(!bank.length){draw(); $$('button',box).forEach(x=>x.disabled=true);
          const got=line.map(x=>x.t).join(' '); const ok=s.de.some(m=>same(got,m)); end(ok,`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p>`);} else draw();});
        $$('[data-l]',box).forEach(b=>b.onclick=()=>{bank.push(...line.splice(+b.dataset.l,1));draw();});
      };
      draw();
    }});
  }},
  rodzaj:{n:'🎨 der, die czy das',d:'rodzajniki, Twój drugi najczęstszy błąd',run:deck=>{
    const items=pick(deck,w=>/^(der|die|das) /.test(w.de),12);
    quizRun({title:'Rodzajniki',back:'cwicz',items,render:(box,w,end)=>{
      const [art,...r]=w.de.split(' ');
      choice(box,`<p class="prompt">___ ${esc(r.join(' '))}</p><p class="muted">${esc(w.pl)}</p>`,['der','die','das'],art,ok=>{ if(!ok) rate(w.id,0,true); end(ok,`<p><b class="${gender(w.de)}">${esc(w.de)}</b></p>`); });
    }});
  }},
  sluch:{n:'🎧 Dyktando',d:'posłuchaj i zapisz, co słyszysz',run:()=>{
    const items=shuffle(DLG.flatMap(d=>d.lines).filter(l=>tokens(l.de).length<9)).slice(0,8);
    quizRun({title:'Dyktando',back:'cwicz',items,render:(box,l,end)=>{
      typed(box,`<div class="row"><button class="btn" data-say="${esc(l.de)}">▶ Odtwórz</button><button class="btn" data-say="${esc(l.de)}" data-slow="1">🐢 Wolno</button></div>`,[l.de],end,()=>`<p class="muted">${esc(l.pl)}</p>`);
      speak(l.de);
    }});
  }},
  pary:{n:'🔗 Pary',d:'połącz słówka na czas',run:deck=>{
    const ws=pick(deck,w=>true,6); if(ws.length<2) return done('Za mało słówek','Dodaj więcej słówek do tej talii.','cwicz');
    view.innerHTML=head('Pary','Dotknij słowa po niemiecku i jego tłumaczenia.','cwicz')+`<div class="pairs">${shuffle([...ws.map(w=>[w.id,w.de]),...ws.map(w=>[w.id,w.pl])]).map(([id,t])=>`<button class="btn" data-p="${esc(id)}">${esc(t)}</button>`).join('')}</div>`;
    let sel=null,left=ws.length,miss=0; const t0=Date.now();
    $$('[data-p]').forEach(b=>b.onclick=()=>{
      if(!sel){sel=b;b.classList.add('sel');return;}
      if(sel===b){b.classList.remove('sel');sel=null;return;}
      if(sel.dataset.p===b.dataset.p){[sel,b].forEach(x=>{x.disabled=true;x.classList.add('right')}); left--; answered(true); track(1);} else {miss++; answered(false); [sel,b].forEach(x=>{x.classList.add('wrong'); setTimeout(()=>x.classList.remove('wrong'),500);});}
      sel.classList.remove('sel'); sel=null;
      if(!left) setTimeout(()=>done('Gotowe',`Czas: ${Math.round((Date.now()-t0)/1000)} s, pomyłki: ${miss}.`,'cwicz'),600);
    });
  }},
  pisz:{n:'⌨️ Pisanie słówek',d:'widzisz po polsku, piszesz po niemiecku',run:deck=>{
    quizRun({title:'Pisanie',back:'cwicz',items:pick(deck,w=>true,10),render:(box,w,end)=>{
      typed(box,`<p class="prompt">${esc(w.pl)}</p>${/^(der|die|das) /.test(w.de)?'<p class="muted">z rodzajnikiem</p>':''}`,[w.de],(ok,i)=>{rate(w.id,ok?2:0,true);end(ok,i);},()=>say(w.de));
    }});
  }},
  trenn:{n:'✂️ Rozdzielne i Perfekt',d:'czasowniki, które się rozpadają i zmieniają w przeszłości',run:()=>{
    const items=shuffle(VERBS).slice(0,10);
    quizRun({title:'Czasowniki',back:'cwicz',items,render:(box,[inf,pl,pres,perf],end)=>{
      if(Math.random()<.5) typed(box,`<p class="prompt">${inf} <small>(${pl})</small></p><p>Czas teraźniejszy: Ich …</p>`,[pres],end);
      else typed(box,`<p class="prompt">${inf} <small>(${pl})</small></p><p>Perfekt: Ich …</p>`,[perf],end);
    }});
  }},
  mowa:{n:'🗣️ Wymowa',d:'powiedz zdanie do mikrofonu i zobacz, co zrozumiał',run:()=>{
    if(!SR) return done('Brak rozpoznawania mowy','Ta przeglądarka tego nie obsługuje. Spróbuj w Chrome albo Safari.','cwicz');
    quizRun({title:'Wymowa',back:'cwicz',items:shuffle(DLG.flatMap(d=>d.lines).filter(l=>l.who==='Du')).slice(0,6),render:(box,l,end)=>{
      box.innerHTML=`<p class="prompt">${tap(l.de)} ${say(l.de)}</p><p class="muted">${esc(l.pl)}</p><div class="row"><button class="btn primary" id="rec">🎤 Mów</button><button class="btn" id="skip">Pomiń</button></div>`;
      $('#skip').onclick=()=>{ $('#skip').disabled=$('#rec').disabled=true; end(false); };
      $('#rec').onclick=()=>listen(t=>{ const r=diff(t,l.de); $('#skip').disabled=$('#rec').disabled=true;
        end(r.score>=.8,`<p><small>Usłyszane</small><br>${r.you}</p><p><small>Zgodność</small> ${Math.round(r.score*100)}%</p>`); });
    }});
  }}
};
const VERBS=[['aufstehen','wstawać','stehe auf','bin aufgestanden'],['einkaufen','robić zakupy','kaufe ein','habe eingekauft'],['anrufen','dzwonić','rufe an','habe angerufen'],['mitkommen','iść z kimś','komme mit','bin mitgekommen'],['abholen','odbierać','hole ab','habe abgeholt'],['losgehen','wyruszać','gehe los','bin losgegangen'],['umsteigen','przesiadać się','steige um','bin umgestiegen'],['aussteigen','wysiadać','steige aus','bin ausgestiegen'],['aufräumen','sprzątać','räume auf','habe aufgeräumt'],['einziehen','wprowadzać się','ziehe ein','bin eingezogen'],['vorbereiten','przygotowywać','bereite vor','habe vorbereitet'],['hochladen','wrzucać','lade hoch','habe hochgeladen'],['ausschlafen','wysypiać się','schlafe aus','habe ausgeschlafen'],['zurückfahren','wracać (pojazdem)','fahre zurück','bin zurückgefahren'],['fahren','jechać','fahre','bin gefahren'],['essen','jeść','esse','habe gegessen'],['trinken','pić','trinke','habe getrunken'],['sehen','widzieć','sehe','habe gesehen'],['nehmen','brać','nehme','habe genommen'],['bleiben','zostawać','bleibe','bin geblieben'],['verstehen','rozumieć','verstehe','habe verstanden'],['vergessen','zapominać','vergesse','habe vergessen'],['verlieren','gubić','verliere','habe verloren'],['schreiben','pisać','schreibe','habe geschrieben'],['sprechen','mówić','spreche','habe gesprochen'],['finden','znajdować','finde','habe gefunden'],['studieren','studiować','studiere','habe studiert'],['einschlafen','zasypiać','schlafe ein','bin eingeschlafen']];
const GRAMMAR_SENT=[['Nie przyjdę, bo jestem chory.','Ich komme nicht, weil ich krank bin.'],['Myślę, że to dobry pomysł.','Ich glaube, dass das eine gute Idee ist.'],['Nie wiem, czy mam dziś czas.','Ich weiß nicht, ob ich heute Zeit habe.'],['Jeśli będzie ładnie, pójdziemy w góry.','Wenn das Wetter schön ist, gehen wir in die Berge.'],['Uczę się, żeby móc z tobą rozmawiać.','Ich lerne, um mit dir sprechen zu können.'],['Zadzwoń, kiedy będziesz w domu.','Ruf an, wenn du zu Hause bist.']].map(([pl,de])=>({pl,de:[de]}));

const vCwicz=(id,deck)=>{
  if(id&&EX[id]) return EX[id].run(deck);
  view.innerHTML=head('Ćwiczenia','Wszystkie korzystają z Twoich słówek i najpierw dają to, co sprawia kłopot.')+
    `<div class="grid">${Object.entries(EX).map(([k,e])=>tile('#/cwicz/'+k,e.n,e.d)).join('')}</div>`;
};

/* ================= DIALOGI ================= */
const vDialogi=id=>{
  const d=DLG.find(x=>x.id===id);
  if(!d){ view.innerHTML=head('Dialogi','Sytuacje, które Cię czekają. Posłuchaj, a potem zagraj swoją rolę.')+
    `<div class="grid">${DLG.map(d=>tile('#/dialogi/'+d.id,d.title,`${d.where} · ${d.lines.length} kwestii`)).join('')}</div>`; return; }
  let mode='read', shown=new Set();
  const draw=()=>{
    view.innerHTML=head(d.title,d.where,'dialogi')+`
    <div class="seg">${[['read','Czytaj'],['role','Zagraj rolę'],['ear','Tylko słuchaj']].map(([m,n])=>`<button data-m="${m}" class="${mode===m?'on':''}">${n}</button>`).join('')}</div>
    <div class="row"><button class="btn" id="all">▶ Cały dialog</button><button class="btn" id="stop">■ Stop</button></div>
    <div class="chat">${d.lines.map((l,i)=>{const hide=!shown.has(i)&&(mode==='ear'||mode==='role'&&l.who==='Du');
      return `<div class="msg ${l.who==='Du'?'me':''}"><small>${esc(l.who)}</small>${hide?`<p class="muted">${mode==='ear'?'(słuchaj)':esc(l.pl)+' — powiedz po niemiecku'}</p><button class="mini" data-show="${i}">pokaż</button>`:`<p>${tap(l.de)}</p><details><summary>po polsku</summary>${esc(l.pl)}</details>`}${say(l.de)}</div>`;}).join('')}</div>
    <button class="btn primary" id="fin">Zaliczone</button>`;
    $$('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;shown.clear();draw();});
    $$('[data-show]').forEach(b=>b.onclick=()=>{shown.add(+b.dataset.show);draw();});
    $('#all').onclick=()=>{ if(!('speechSynthesis'in window)) return; speechSynthesis.cancel(); d.lines.forEach(l=>{const u=new SpeechSynthesisUtterance(l.de);u.lang='de-DE';u.rate=S.rate;u.pitch=l.who==='Du'?0.9:1.15;speechSynthesis.speak(u);}); };
    $('#stop').onclick=()=>speechSynthesis?.cancel();
    $('#fin').onclick=()=>{gev('dlg');track(5);toast('+5 punktów');SES?sessionNext():go('dialogi');};
  };
  draw();
};

/* ================= GRAMATYKA ================= */
const vGram=id=>{
  const g=GRAMMAR.find(x=>x.id===id);
  if(!g){ view.innerHTML=head('Gramatyka w pigułce','Tylko to, co realnie słychać w rozmowie.')+`<div class="grid">${GRAMMAR.map(g=>tile('#/gramatyka/'+g.id,g.title,g.short,S.checks['g:'+g.id]?'<span class="badge">✓ zaliczone</span>':'')).join('')}</div>`; return; }
  view.innerHTML=head(g.title,g.short,'gramatyka')+`<article class="card prose">${g.body}</article><button class="btn primary" id="q">Sprawdź się (${g.quiz.length} pytania)</button>`;
  $('#q').onclick=()=>{let good=0; quizRun({title:g.title,back:'gramatyka',items:g.quiz,render:(box,[q,a,opts],end)=>
    choice(box,`<p class="prompt">${esc(q)}</p>`,opts,a,ok=>{ if(ok&&++good===g.quiz.length){S.checks['g:'+g.id]=true;save();} end(ok); })});};
};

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
  view.innerHTML=head('Schwiizerdütsch 🇨🇭🇱🇮','Dodatek, nie cel główny.')+`<div class="card prose"><p>${SWISS.intro}</p></div>
  <button class="btn primary" id="quiz">Quiz: co to znaczy?</button>
  <section class="card"><h2>Jak brzmi dialekt</h2><table>${SWISS.sound.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table></section>
  ${SWISS.groups.map(g=>`<h2>${g.name}</h2><ul class="words">${lines(g.text).map(([a,b])=>`<li><div><span><b>${esc(a)}</b><br>${esc(b)}</span></div></li>`).join('')}</ul>`).join('')}
  <p class="note">Bez przycisku odsłuchu, bo syntezator czyta dialekt po niemiecku i uczyłby złej wymowy. Do osłuchania: radio SRF 1 albo Radio Liechtenstein.</p>`;
  $('#quiz').onclick=()=>quizRun({title:'Dialekt',back:'swiss',items:shuffle(all).slice(0,10),render:(box,[a,b],end)=>
    choice(box,`<p class="prompt">${esc(a)}</p>`,[b,...shuffle(all.filter(x=>x[1]!==b)).slice(0,3).map(x=>x[1])],b,end)});
};
