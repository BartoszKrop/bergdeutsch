'use strict';
/* ================= GRY cd.: 1 na 1 i grupowe (jeden telefon) ================= */
/* losowa cena albo godzina ze słuchu; też dla gry online (js/razem-rodzaje.js) */
function liczbaPytanie(){
  const rnd=n=>Math.floor(Math.random()*n);
  if(rnd(2)){ const fr=2+rnd(88), rp=rnd(19)*5+5; const f=(a,b)=>`CHF ${a}.${String(b).padStart(2,'0')}`;
    return {text:`Das macht ${fr} Franken ${rp}.`, right:f(fr,rp), wrong:[...new Set([f(fr+10,rp),f(fr,100-rp),f((fr%10)*10+Math.floor(fr/10)||fr+1,rp),f(fr+1,rp),f(fr+2,rp)])].filter(x=>x!==f(fr,rp)).slice(0,3)}; }
  const h=1+rnd(11), kind=rnd(3), f=(a,m)=>`${a}:${m}`;
  if(kind===0) return {text:`Es ist halb ${h+1}.`, right:f(h,30), wrong:[f(h+1,30),f(h+1,15),f(h,15)]};
  if(kind===1) return {text:`Es ist Viertel nach ${h}.`, right:f(h,15), wrong:[f(h,45),f(h-1,45),f(h+1,15)]};
  return {text:`Es ist Viertel vor ${h+1}.`, right:f(h,45), wrong:[f(h+1,45),f(h+1,15),f(h,15)]};
}
const CATS=[['ein Land oder eine Stadt','kraj lub miasto'],['ein Tier','zwierzę'],['etwas zu essen','coś do jedzenia'],['ein Beruf','zawód'],['etwas im Rucksack','coś w plecaku'],['ein Verb','czasownik'],['ein Adjektiv','przymiotnik'],['etwas in der Wohnung','coś w mieszkaniu'],['Kleidung','ubranie'],['etwas in den Bergen','coś w górach'],['ein Verkehrsmittel','środek transportu'],['ein Körperteil','część ciała']];
(()=>{
const finish=(game,players,scores,again)=>{
  const order=players.map((p,i)=>[p,scores[i]]).sort((a,b)=>b[1]-a[1]);
  const winner=order.length>1&&order[0][1]>order[1][1]?order[0][0]:null;
  if(winner) emit('match',{game,players,winner});
  stopGames(); keys(null);
  view.innerHTML=gHead('Wynik')+`<div class="card center">${winner?`<p class="rating">${esc(winner)}</p>`:order.length>1?'<p class="rating">Remis</p>':''}<table class="board">${order.map(([p,s])=>`<tr><td>${esc(p)}</td><td>${s}</td></tr>`).join('')}</table>
    <div class="row center"><button class="btn primary" id="again">Jeszcze raz</button><a class="btn" href="#/gry">Gry</a></div></div>`;
  $('#again').onclick=again;
};
const screen=()=>{ const box=document.createElement('div'); box.id='duel'; document.body.append(box); return box; };
/* ekran podzielony: górna połowa obrócona dla drugiej osoby */
const halves=(box,html)=>{ box.innerHTML=`<div class="side s1">${html(1)}</div><button class="mini" id="dx">zakończ</button><div class="side s0">${html(0)}</div>`;
  $('#dx').onclick=()=>{ stopGames(); ROUTES.gry(); }; return [$('.s0',box),$('.s1',box)]; };

/* ---------- wyścig zdań ---------- */
ROUTES.wyscig=()=>{
  stopGames();
  setup('Wyścig zdań','Te same klocki dla obu. Kto pierwszy ułoży zdanie, ma punkt. Zły klocek się nie przykleja. Gra do 5.',2,2,players=>{
    const box=screen(), score=[0,0];
    const pool=shuffle(SENT.filter(s=>{const n=s.de[0].split(' ').length; return n>=4&&n<=8;})); let i=0;
    const round=()=>{
      const s=pool[i++%pool.length], words=s.de[0].split(' '), mixed=shuffle(words), pos=[0,0]; let over=false;
      const sides=halves(box,p=>`<small>${esc(players[p])} · ${score[p]}:${score[1-p]}</small><p>${esc(s.pl)}</p><p class="built prompt"></p><div class="bricks">${mixed.map(w=>`<button class="btn" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`);
      sides.forEach((side,p)=>$$('[data-w]',side).forEach(b=>b.onpointerdown=()=>{
        if(over||b.disabled) return;
        if(b.dataset.w!==words[pos[p]]){ b.classList.add('wrong'); later(()=>b.classList.remove('wrong'),400); return; }
        b.disabled=true; pos[p]++; $('.built',side).textContent=words.slice(0,pos[p]).join(' ');
        if(pos[p]===words.length){ over=true; score[p]++; side.classList.add('won'); later(score[p]>=5?()=>finish('wyscig',players,score,ROUTES.wyscig):round,1800); }
      }));
    };
    round();
  });
};

/* ---------- liczby ze słuchu 1 na 1 ---------- */
ROUTES.liczby1v1=()=>{
  stopGames();
  setup('Liczby 1 na 1','Telefon mówi cenę albo godzinę. Kto pierwszy wybierze dobrą, ma punkt. Gra do 7.',2,2,players=>{
    const box=screen(), score=[0,0];
    const round=()=>{
      const q=liczbaPytanie(), opts=shuffle([q.right,...new Set(q.wrong.filter(x=>x!==q.right))]), out=[false,false]; let over=false;
      const sides=halves(box,p=>`<small>${esc(players[p])} · ${score[p]}:${score[1-p]}</small><button class="btn say">▶ Jeszcze raz</button><div class="quad">${opts.map(o=>`<button class="btn" data-o="${o}">${o}</button>`).join('')}</div>`);
      sides.forEach((side,p)=>{ $('.say',side).onclick=()=>speak(q.text);
        $$('[data-o]',side).forEach(b=>b.onpointerdown=()=>{
          if(over||out[p]) return;
          if(b.dataset.o!==q.right){ out[p]=true; b.classList.add('wrong'); side.classList.add('out'); if(!out[1-p]) return; }
          else score[p]++;
          over=true; $$('[data-o]',box).forEach(x=>{ if(x.dataset.o===q.right) x.classList.add('right'); });
          later(score[p]>=7?()=>finish('liczby1v1',players,score,ROUTES.liczby1v1):round,1500);
        }); });
      speak(q.text);
    };
    round();
  });
};

/* ---------- pary 1 na 1 ---------- */
ROUTES.pary1v1=()=>{
  stopGames();
  setup('Pary 1 na 1','Każde z was ma swoje 6 par. Pomyłka blokuje na sekundę. Kto skończy pierwszy, wygrywa.',2,2,players=>{
    const box=screen(), all=distinct(12), sets=all.length<12?[all.slice(0,6),all.slice(0,6)]:[all.slice(0,6),all.slice(6)], left=[6,6]; let over=false;
    const sides=halves(box,p=>{ const col=k=>shuffle(sets[p]).map(w=>`<button class="btn pair" data-k="${k}" data-id="${esc(w.id)}">${esc(w[k])}</button>`).join('');
      return `<small>${esc(players[p])}</small><div class="pairs2"><div>${col('de')}</div><div>${col('pl')}</div></div>`; });
    sides.forEach((side,p)=>{ let sel=null, locked=false;
      $$('.pair',side).forEach(b=>b.onpointerdown=()=>{
        if(over||locked||b.disabled) return;
        if(!sel||sel.dataset.k===b.dataset.k){ sel?.classList.remove('sel'); sel=b; b.classList.add('sel'); return; }
        const a=sel; sel=null; a.classList.remove('sel');
        if(a.dataset.id===b.dataset.id){ a.disabled=b.disabled=true;
          if(!--left[p]){ over=true; const score=[6-left[0],6-left[1]]; later(()=>finish('pary1v1',players,score,ROUTES.pary1v1),600); } }
        else { locked=true; [a,b].forEach(x=>x.classList.add('wrong')); later(()=>{ locked=false; [a,b].forEach(x=>x.classList.remove('wrong')); },1000); }
      }); });
  },GRA_SL);
};

/* ---------- tabu ---------- */
const timerBar=(sec,done_)=>{ const end=Date.now()+sec*1000;
  const t=every(()=>{ const left=end-Date.now(), bar=$('#tl'); if(bar) bar.style.width=Math.max(0,left/sec/10)+'%'; if(left<=0){ clearInterval(t); done_(); } },100); };
ROUTES.tabu=()=>{
  stopGames();
  setup('Tabu','Opisujesz słowo po niemiecku bez trzech zakazanych. Drużyna zgaduje, 60 sekund na turę.',2,4,teams=>{
    const deck=shuffle(lines(TABU)), score=teams.map(()=>0); let i=0, turn=0, rounds=teams.length*3;
    const ready=()=>{ view.innerHTML=gHead('Tabu',`Zostało tur: ${rounds}`)+`<div class="card center"><p class="rating">${esc(teams[turn])}</p><p class="muted">Opisujący bierze telefon. Reszta nie patrzy.</p><button class="btn primary" id="go">Start, 60 s</button></div>`; $('#go').onclick=play; };
    const play=()=>{
      const card=()=>{ const [w,no]=deck[i++%deck.length];
        $('#card').innerHTML=`<p class="prompt ${gender(w)}">${esc(w)}</p><p class="muted">Nie mów:</p><p class="bad">${no.split(',').map(esc).join('<br>')}</p><p class="muted">${score[turn]} pkt</p>`; };
      view.innerHTML=gHead('Tabu',esc(teams[turn]))+`<div class="bar timer"><i id="tl"></i></div><div class="card center"><div id="card"></div><div class="trio"><button class="btn primary" id="ok">Zgadnięte</button><button class="btn" id="skip">Pomiń</button><button class="btn" id="foul">Wpadka −1</button></div></div>`;
      $('#ok').onclick=()=>{ score[turn]++; card(); }; $('#skip').onclick=card; $('#foul').onclick=()=>{ score[turn]--; card(); };
      card(); timerBar(60,()=>{ navigator.vibrate?.(300); stopGames(); turn=(turn+1)%teams.length; if(--rounds) ready(); else finish('tabu',teams,score,ROUTES.tabu); });
    };
    ready();
  },null,['Drużyny','Drużyna','Dodaj drużynę']);
};

/* ---------- słowo na czole ---------- */
let tilt=null;
const stopTilt=()=>{ if(tilt){ removeEventListener('deviceorientation',tilt); tilt=null; } };
on('route',stopTilt);
ROUTES.czolo=()=>{
  stopGames(); stopTilt();
  setup('Słowo na czole','Telefon przy czole, ekranem do reszty. Opisują po niemiecku, ty zgadujesz. W dół: zgadnięte. W górę: pomiń. Można też stukać.',1,8,players=>{
    const nouns=shuffle(NOUNS()), score=players.map(()=>0); let i=0, turn=0;
    const ready=()=>{ view.innerHTML=gHead('Słowo na czole')+`<div class="card center"><p class="rating">${esc(players[turn])}</p><p class="muted">Obróć telefon poziomo i przyłóż do czoła.</p><button class="btn primary" id="go">Start, 60 s</button></div>`;
      $('#go').onclick=async()=>{ let motion=true;
        try{ if(window.DeviceOrientationEvent?.requestPermission) motion=await DeviceOrientationEvent.requestPermission()==='granted'; }catch(e){ motion=false; }
        if(!motion) toast('Bez czujnika ruchu: stukaj w przyciski.'); play(motion); }; };
    const play=motion=>{
      const box=screen(); let armed=false, word;
      box.innerHTML=`<div class="bar timer"><i id="tl"></i></div><div class="side center"><p class="rating" id="w"></p><p class="muted" id="m"></p></div><div class="trio"><button class="btn primary" id="ok">Zgadnięte</button><button class="btn" id="skip">Pomiń</button></div>`;
      const show=()=>{ word=nouns[i++%nouns.length]; $('#w').textContent=word.de; $('#m').textContent=word.pl; box.classList.remove('hit'); };
      let locked=false;
      const mark=ok=>{ if(locked) return; locked=true; if(ok){ score[turn]++; box.classList.add('hit'); } navigator.vibrate?.(ok?80:[40,60,40]); later(()=>{ show(); locked=false; },500); };
      $('#ok').onclick=()=>mark(true); $('#skip').onclick=()=>mark(false);
      /* telefon pionowo przy czole: |gamma| bliskie 90; przechylenie ekranu w dół lub w górę */
      if(motion){ tilt=e=>{ if(e.gamma==null||e.beta==null) return;
          const flat=Math.abs(e.gamma)<45, down=flat&&Math.abs(e.beta)<45, up=flat&&Math.abs(e.beta)>135;
          if(!flat){ armed=true; return; } if(armed&&(down||up)){ armed=false; mark(down); } };
        addEventListener('deviceorientation',tilt); }
      show();
      timerBar(60,()=>{ stopTilt(); navigator.vibrate?.(300); stopGames(); turn++;
        if(turn<players.length) ready(); else finish('czolo',players,score,ROUTES.czolo); });
    };
    ready();
  },GRA_RZ);
};

/* ---------- kategorie ---------- */
ROUTES.kategorie=()=>{
  stopGames();
  setup('Kategorie','Litera i 5 kategorii, 90 sekund na kartkach. Potem sprawdzacie razem: 2 punkty za słowo, którego nikt inny nie ma, 1 za powtórzone.',2,8,players=>{
    const letters=shuffle('ABDEFGHKLMPRSTW'.split('')), score=players.map(()=>0); let r=0;
    const play=()=>{
      const letter=letters[r%letters.length], cats=shuffle(CATS).slice(0,5);
      const list=`<p class="rating">${letter}</p><ol class="cats">${cats.map(([de,pl])=>`<li><b>${de}</b> <span class="muted">${pl}</span></li>`).join('')}</ol>`;
      view.innerHTML=gHead('Kategorie',`Runda ${r+1}`)+`<div class="bar timer"><i id="tl"></i></div><div class="card center">${list}<button class="btn primary" id="stop">Stop, sprawdzamy</button></div>`;
      const check=()=>{ stopGames();
        const pts=players.map(()=>0);
        view.innerHTML=gHead('Sprawdzanie',`Litera ${letter}`)+`<div class="card">${list}<h2>Punkty za rundę</h2>${players.map((p,k)=>`<div class="counter"><span>${esc(p)}</span><button class="btn" data-m="${k}" aria-label="mniej">−</button><b id="p${k}">0</b><button class="btn" data-a="${k}" aria-label="więcej">+</button></div>`).join('')}
          <button class="btn primary wide" id="next">Następna runda</button><button class="btn wide" id="end">Koniec gry</button></div>`;
        const set=(k,d)=>{ pts[k]=Math.max(0,pts[k]+d); $('#p'+k).textContent=pts[k]; };
        $$('[data-a]').forEach(b=>b.onclick=()=>set(+b.dataset.a,1)); $$('[data-m]').forEach(b=>b.onclick=()=>set(+b.dataset.m,-1));
        const add=()=>pts.forEach((v,k)=>score[k]+=v);
        $('#next').onclick=()=>{ add(); r++; play(); }; $('#end').onclick=()=>{ add(); finish('kategorie',players,score,ROUTES.kategorie); }; };
      $('#stop').onclick=check; timerBar(90,()=>{ navigator.vibrate?.(300); check(); });
    };
    play();
  });
};

/* ---------- wisielec ---------- */
ROUTES.wisielec=()=>{
  stopGames();
  const LIT={...GRA_RZ,filtr:w=>/^[A-Za-zÄÖÜäöüß]{4,14}$/.test(bare(w))}; let nouns=[], i=0, streakH=0;
  const round=()=>{
    const w=nouns[i++%nouns.length], word=bare(w), got=new Set(); let lives=6;
    const masked=()=>[...word].map(c=>got.has(c.toLowerCase())?c:'_').join(' ');
    view.innerHTML=gHead('Wisielec',`Seria: ${streakH}`)+`<div class="card center"><p class="muted">${esc(w.pl)}</p><p class="prompt" id="mask">${masked()}</p><p class="muted" id="lives">Pomyłki: 0 z 6</p><div id="abc" class="abc">${[...'abcdefghijklmnopqrstuvwxyzäöüß'].map(c=>`<button class="btn" data-c="${c}">${c}</button>`).join('')}</div></div>`;
    const after=(ok,msg)=>{ const box=$('#view .card');
      box.insertAdjacentHTML('beforeend',`<p class="${ok?'ok':'bad'}">${msg}</p><p><b class="${gender(w.de)}">${esc(w.de)}</b>${w.plural?` · Plural: die ${esc(w.plural)}`:''} ${say(w.de)}</p><button class="btn primary" id="next">Następne</button>`);
      $('#next').onclick=round; };
    const article=()=>{ $('#abc').innerHTML=''; $('#abc').className='trio'; $('#abc').innerHTML=['der','die','das'].map(a=>`<button class="btn" data-a="${a}">${a}</button>`).join('');
      $$('[data-a]').forEach(b=>b.onclick=()=>{ const ok=b.dataset.a===artOf(w); $$('[data-a]').forEach(x=>{x.disabled=true; if(x.dataset.a===artOf(w)) x.classList.add('right');});
        if(!ok) b.classList.add('wrong'); emit('answer',ok); if(ok){ streakH++; track(1); } else streakH=0; after(ok,ok?'Słowo i rodzajnik się zgadzają.':'Słowo tak, rodzajnik nie.'); }); };
    $$('[data-c]').forEach(b=>b.onclick=()=>{
      const c=b.dataset.c; b.disabled=true;
      if(word.toLowerCase().includes(c)){ got.add(c); b.classList.add('right'); } else { lives--; b.classList.add('wrong'); $('#lives').textContent=`Pomyłki: ${6-lives} z 6`; }
      $('#mask').textContent=masked();
      if(!masked().includes('_')) article();
      else if(!lives){ streakH=0; emit('answer',false); $('#abc').remove(); after(false,'Koniec prób.'); }
    });
  };
  ekranGry({tytul:'Wisielec',opis:'Zgadnij słowo litera po literze, potem rodzajnik. Sześć pomyłek i koniec.',mat:LIT,graj:()=>{ nouns=shuffle(MAT.pula(LIT)); round(); }});
};

/* ---------- kto to powiedział ---------- */
ROUTES.skad=()=>{
  stopGames();
  const all=shuffle(DLG.flatMap(d=>d.lines.filter(l=>tokens(l.de).length>=4).map(l=>({...l,d})))), seen=new Set(), items=[];
  for(const l of all){ if(!seen.has(l.d.id)){ seen.add(l.d.id); items.push(l); } if(items.length===8) break; }
  quizRun({title:'Gdzie to padło?',back:'gry',items,render:(box,l,end)=>{
    choice(box,`<p class="prompt">${esc(l.de)} ${say(l.de)}</p><p class="muted">W której sytuacji?</p>`,[l.d.title,...shuffle([...new Set(DLG.map(d=>d.title))].filter(t=>t!==l.d.title)).slice(0,3)],l.d.title,end,()=>`<p class="muted">${esc(l.pl)}</p>`);
  }});
};

/* ---------- turniej ---------- */
const TGAMES=[['pojedynek','Pojedynek'],['wyscig','Wyścig zdań'],['liczby1v1','Liczby 1 na 1'],['pary1v1','Pary 1 na 1'],['laczenie','Łączenie par'],['bomba','Bomba'],['tabu','Tabu'],['czolo','Słowo na czole'],['kategorie','Kategorie']];
on('match',m=>{ const t=S.tour; if(t && m.winner){ t.points[m.winner]=(t.points[m.winner]||0)+1; t.played++; save(); } });
ROUTES.turniej=()=>{
  stopGames();
  const t=S.tour, list=`<div class="opts">${TGAMES.map(([r,n])=>`<a class="btn" href="#/${r}">${n}</a>`).join('')}</div>`;
  if(!t){ view.innerHTML=gHead('Turniej','Gracie kolejne gry, każda wygrana to punkt w tabeli.')+'<div class="card center"><button class="btn primary" id="go">Zacznij turniej</button></div>';
    $('#go').onclick=()=>{ S.tour={points:{},played:0}; save(); ROUTES.turniej(); }; return; }
  const rows=Object.entries(t.points).sort((a,b)=>b[1]-a[1]);
  view.innerHTML=gHead('Turniej',`Rozegrane gry: ${t.played}`)+`<div class="card">${rows.length?`<table class="board">${rows.map(([p,n])=>`<tr><td>${esc(p)}</td><td>${n}</td></tr>`).join('')}</table>`:'<p class="muted">Wybierz pierwszą grę. Wpisujcie te same imiona lub nazwy drużyn.</p>'}</div>
    <section class="card"><h2>Następna gra</h2>${list}</section><button class="btn wide" id="end">Zakończ turniej</button>`;
  $('#end').onclick=()=>{ delete S.tour; save(); ROUTES.turniej(); };
};

/* lista gier */
const base=ROUTES.gry;
ROUTES.gry=()=>{ base(); const grid=$('#view .list');
  grid.insertAdjacentHTML('beforeend',[
    ['wyscig','Wyścig zdań','1 na 1. Kto pierwszy ułoży zdanie.'],['liczby1v1','Liczby 1 na 1','Ceny i godziny ze słuchu.'],['pary1v1','Pary 1 na 1','Każdy swoje 6 par, na czas.'],
    ['tabu','Tabu','Drużyny. Opisz bez zakazanych słów.'],['czolo','Słowo na czole','Grupa. Przechyl telefon, gdy zgadniesz.'],['kategorie','Kategorie','Państwa-miasta po niemiecku.'],
    ['wisielec','Wisielec','Solo. Słowo, rodzajnik, liczba mnoga.'],['skad','Gdzie to padło?','Solo. Zdanie z dialogu, zgadnij sytuację.'],['turniej','Turniej','Kilka gier, wspólna tabela.']
  ].map(([r,n,d])=>tile('#/'+r,n,d)).join(''));
};
})();
