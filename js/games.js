'use strict';
/* ================= GRY: solo, 1 na 1, grupa (jeden telefon) ================= */
let gameTimers=[];
const later=(f,ms)=>{ const t=setTimeout(f,ms); gameTimers.push(t); return t; };
const every=(f,ms)=>{ const t=setInterval(f,ms); gameTimers.push(t); return t; };
function stopGames(){ gameTimers.forEach(t=>{clearTimeout(t);clearInterval(t);}); gameTimers=[]; $('#duel')?.remove(); }
on('route',stopGames);

/* zakres słówek w grach: wybór gracza, a zanim coś wybierze, stos z trybu */
const ZAKRESY=[['all','Całość'],['og','Codzienne'],['biz','Biznesowe']];
const gZakres=()=>S.graZakres||pile(), wZakresie=w=>gZakres()==='all'||inPile(w,gZakres());
const zakresHTML=()=>`<div class="foldery" role="group" aria-label="Które słówka">${ZAKRESY.map(([k,n])=>`<button type="button" class="mini ${k===gZakres()?'on':''}" aria-pressed="${k===gZakres()}" data-zakres="${k}">${n}</button>`).join('')}</div>`;
const zakresKlik=po=>$$('[data-zakres]').forEach(b=>b.onclick=()=>{ S.graZakres=b.dataset.zakres; save();
  $$('[data-zakres]').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); po?.(); });
const gWords=()=>WORDS.filter(w=>wZakresie(w)&&w.de&&w.pl&&w.de.length<24&&w.pl.length<28);
const NOUNS=()=>gWords().filter(w=>/^(der|die|das) /.test(w.de));
const artOf=w=>w.de.slice(0,3), bare=w=>w.de.slice(4);
/* n słówek bez powtarzających się tłumaczeń */
function distinct(n){ const out=[]; for(const w of shuffle(gWords())){ if(!out.some(x=>x.pl===w.pl||x.de===w.de)) out.push(w); if(out.length===n) break; } return out; }
const gHead=(t,sub)=>head(t,sub,'gry');
const names=()=>S.players?.length?S.players:[...new Set([ME?.name,...PROFILES.map(p=>p.name)].filter(Boolean))];

function setup(title,sub,min,max,start,slowa){
  const init=names().slice(0,max); while(init.length<min) init.push('Gracz '+(init.length+1));
  view.innerHTML=gHead(title,sub)+(slowa?zakresHTML():'')+`<form class="card" id="pl"><label>Gracze, po jednym w linii (${min===max?min:min+'–'+max})<textarea name="p" rows="${Math.min(6,max)}">${esc(init.join('\n'))}</textarea></label><button class="btn primary wide">Start</button></form>`;
  if(slowa) zakresKlik();
  $('#pl').onsubmit=e=>{ e.preventDefault(); const p=e.target.p.value.split('\n').map(x=>x.trim().slice(0,16)).filter(Boolean).slice(0,max);
    if(p.length<min) return toast('Potrzeba co najmniej '+min+' graczy.'); S.players=p; save(); start(p); };
}

ROUTES.gry=()=>{
  stopGames();
  view.innerHTML=head('Gry','Solo, na jednym telefonie albo przez internet.')+`<div class="list">
    ${tile('#/razem','Razem przez internet','Każdy na swoim telefonie: pojedynek albo zestaw zadań.')}
    ${tile('#/laczenie','Łączenie par','Kto szybciej połączy. 1–6 osób, na zmianę.',`<p class="muted">Rekord solo: ${S.bestMatch?S.bestMatch.toFixed(1)+' s':'brak'}</p>`)}
    ${tile('#/pojedynek','Pojedynek','1 na 1, ekran podzielony na pół. Pierwszy bierze punkt.')}
    ${tile('#/bomba','Bomba','2–8 osób. der, die czy das, zanim wybuchnie.')}
    ${tile('#/przetrwanie','Przetrwanie','Solo. Trzy życia, coraz mniej czasu.',`<p class="muted">Rekord: ${S.bestSurvive||0}</p>`)}
    ${tile('#/sprint','Sprint 60 s','Solo. Jak najwięcej tłumaczeń.',`<p class="muted">Rekord: ${S.blitz||0}</p>`)}</div>`;
};

/* ---------- łączenie par ---------- */
ROUTES.laczenie=()=>{
  stopGames();
  setup('Łączenie par','6 par. Pomyłka to +3 sekundy. Wszyscy dostają te same słówka.',1,6,players=>{
    const set=distinct(6), results=[]; let turn=0;
    const ready=()=>{ view.innerHTML=gHead('Łączenie par')+`<div class="card center"><p class="rating">${esc(players[turn])}</p><button class="btn primary" id="go">Pokaż słówka</button></div>`; $('#go').onclick=play; };
    const play=()=>{
      const t0=performance.now(); let pen=0, left=set.length, sel=null;
      const col=(k)=>shuffle(set).map(w=>`<button class="btn pair" data-k="${k}" data-id="${esc(w.id)}">${esc(w[k])}</button>`).join('');
      view.innerHTML=gHead(esc(players[turn]))+`<p class="rating center" id="clock">0.0</p><div class="pairs2"><div>${col('de')}</div><div>${col('pl')}</div></div>`;
      const time=()=>(performance.now()-t0)/1000+pen;
      const clock=every(()=>{ const c=$('#clock'); if(c) c.textContent=time().toFixed(1); },100);
      $$('.pair').forEach(b=>b.onclick=()=>{
        if(!sel||sel.dataset.k===b.dataset.k){ sel?.classList.remove('sel'); sel=b; b.classList.add('sel'); return; }
        const a=sel; sel=null; a.classList.remove('sel');
        if(a.dataset.id===b.dataset.id){ [a,b].forEach(x=>{x.disabled=true;x.classList.add('right');}); if(players.length===1){ emit('answer',true); track(1); }
          if(!--left){ clearInterval(clock); results.push({n:players[turn],t:time()}); turn++; later(turn<players.length?ready:end,500); } }
        else { pen+=3; [a,b].forEach(x=>{x.classList.add('wrong'); later(()=>x.classList.remove('wrong'),350);}); }
      });
    };
    const end=()=>{
      results.sort((a,b)=>a.t-b.t);
      if(players.length>1) emit('match',{game:'laczenie',players,winner:results[0].n});
      const solo=players.length===1, t=results[0].t, rec=solo&&(!S.bestMatch||t<S.bestMatch); if(rec){ S.bestMatch=t; save(); }
      view.innerHTML=gHead('Wynik')+`<div class="card center">${solo?`<p class="rating">${t.toFixed(1)} s</p><p>${rec?'Nowy rekord.':`Do rekordu zabrakło ${(t-S.bestMatch).toFixed(1)} s.`}</p>`
        :`<table class="board">${results.map((r,i)=>`<tr class="${i?'':'on'}"><td>${i+1}. ${esc(r.n)}</td><td>${r.t.toFixed(1)} s</td></tr>`).join('')}</table>`}
        <button class="btn primary" id="again">Rewanż</button></div>`;
      $('#again').onclick=ROUTES.laczenie;
    };
    players.length===1?play():ready();
  },true);
};

/* ---------- pojedynek na jednym ekranie ---------- */
ROUTES.pojedynek=()=>{
  stopGames();
  setup('Pojedynek','Połóżcie telefon między sobą. Kto pierwszy trafi, ma punkt. Błąd blokuje do końca rundy. Gra do 7.',2,2,players=>{
    const score=[0,0]; const box=document.createElement('div'); box.id='duel'; document.body.append(box);
    const close=()=>{ stopGames(); ROUTES.gry(); };
    const round=()=>{
      const ws=distinct(4), w=ws[0], opts=shuffle(ws.map(x=>x.pl)); let done_=false; const out=[false,false];
      const side=p=>`<div class="side s${p}"><small>${esc(players[p])} · ${score[p]}:${score[1-p]}</small><p class="prompt">${esc(w.de)}</p><div class="quad">${opts.map(o=>`<button class="btn" data-p="${p}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
      box.innerHTML=side(1)+'<button class="mini" id="dx">zakończ</button>'+side(0);
      $('#dx').onclick=close;
      $$('[data-p]',box).forEach(b=>b.onpointerdown=()=>{
        const p=+b.dataset.p; if(done_||out[p]) return;
        if(b.dataset.o!==w.pl){ out[p]=true; b.classList.add('wrong'); $(`.s${p}`,box).classList.add('out'); if(!out[1-p]) return; }
        else { score[p]++; }
        done_=true; $$('[data-o]',box).forEach(x=>{ if(x.dataset.o===w.pl) x.classList.add('right'); });
        later(score[p]>=7?()=>win(p):round,1000);
      });
    };
    const win=p=>{ emit('match',{game:'pojedynek',players,winner:players[p]}); box.innerHTML=`<div class="side center"><p class="rating">${esc(players[p])}</p><p>wygrywa ${score[p]}:${score[1-p]}</p><div class="row center"><button class="btn primary" id="again">Rewanż</button><button class="btn" id="dx">Wyjdź</button></div></div>`;
      $('#dx').onclick=close; $('#again').onclick=()=>{ score[0]=score[1]=0; round(); }; };
    round();
  },true);
};

/* ---------- bomba ---------- */
ROUTES.bomba=()=>{
  stopGames();
  setup('Bomba','Traf rodzajnik i podaj telefon dalej. Kto go trzyma przy wybuchu, traci życie. Lont jest ukryty.',2,8,players=>{
    const lives=players.map(()=>2); let turn=Math.floor(Math.random()*players.length), deck=shuffle(NOUNS()), i=0, fuse=null;
    const alive=()=>lives.filter(x=>x>0).length;
    const nextPlayer=()=>{ do{ turn=(turn+1)%players.length; }while(!lives[turn]); };
    const arm=()=>{ fuse=later(boom,15000+Math.random()*25000); question(); };
    const question=()=>{
      const w=deck[i++%deck.length];
      view.innerHTML=gHead('Bomba')+`<div class="card center bomb"><p class="rating">${esc(players[turn])}</p><p class="prompt">___ ${esc(bare(w))}</p><p class="muted">${esc(w.pl)}</p><div class="trio">${['der','die','das'].map(a=>`<button class="btn" data-a="${a}">${a}</button>`).join('')}</div></div>`;
      const btns=$$('[data-a]');
      btns.forEach(b=>b.onclick=()=>{ const ok=b.dataset.a===artOf(w);
        btns.forEach(x=>{x.disabled=true; if(x.dataset.a===artOf(w)) x.classList.add('right');}); if(!ok) b.classList.add('wrong');
        later(()=>{ if(!fuse) return; if(ok) nextPlayer(); question(); },ok?350:1500); });
    };
    const boom=()=>{ fuse=null; lives[turn]--; navigator.vibrate?.(400);
      const over=alive()<2;
      if(over) emit('match',{game:'bomba',players,winner:players[lives.findIndex(x=>x>0)]});
      view.innerHTML=gHead('Bomba')+`<div class="card center boom"><p class="rating">Bum.</p><p>${esc(players[turn])} traci życie.</p><table class="board">${players.map((p,k)=>`<tr><td>${esc(p)}</td><td>${lives[k]||'odpada'}</td></tr>`).join('')}</table>
        ${over?`<h2>Wygrywa ${esc(players[lives.findIndex(x=>x>0)])}</h2>`:''}<button class="btn primary" id="go">${over?'Jeszcze raz':'Następna runda'}</button></div>`;
      $('#go').onclick=over?ROUTES.bomba:()=>{ if(!lives[turn]) nextPlayer(); arm(); };
    };
    arm();
  },true);
};

/* ---------- przetrwanie ---------- */
ROUTES.przetrwanie=()=>{
  stopGames();
  view.innerHTML=gHead('Przetrwanie','der, die czy das. Trzy życia, czas na odpowiedź maleje z 5 do 1,5 sekundy.')+`<div class="card center"><p>Rekord: <b>${S.bestSurvive||0}</b></p>${zakresHTML()}<button class="btn primary" id="go">Start</button></div>`;
  zakresKlik();
  $('#go').onclick=()=>{
    const deck=shuffle(NOUNS()); let i=0, score=0, lives=3, ms=0; const odp=[];
    const next=()=>{
      const w=deck[i++%deck.length], limit=Math.max(1500,5000-score*120), end=Date.now()+limit, t0=Date.now();
      view.innerHTML=gHead('Przetrwanie')+`<div class="bar timer"><i id="tl"></i></div><div class="card center"><p class="muted">${score} · życia: ${lives} · rekord ${S.bestSurvive||0}</p><p class="prompt">___ ${esc(bare(w))}</p><p class="muted">${esc(w.pl)}</p><div class="trio">${['der','die','das'].map(a=>`<button class="btn" data-a="${a}">${a}</button>`).join('')}</div></div>`;
      const btns=$$('[data-a]');
      const answer=b=>{ if(btns[0].disabled) return; clearInterval(tick); btns.forEach(x=>{x.disabled=true; if(x.dataset.a===artOf(w)) x.classList.add('right');});
        const ok=!!b&&b.dataset.a===artOf(w); emit('answer',ok); odp.push(ok?1:0); ms+=Date.now()-t0;
        if(ok){ score++; track(1); } else { lives--; b?.classList.add('wrong'); }
        later(lives?next:over,ok?250:1400); };
      btns.forEach(b=>b.onclick=()=>answer(b)); keys(e=>{ const b=btns[+e.key-1]; if(b) answer(b); });
      const tick=every(()=>{ const left=end-Date.now(), bar=$('#tl'); if(bar) bar.style.width=Math.max(0,left/limit*100)+'%'; if(left<=0) answer(null); },50);
    };
    const over=()=>{ keys(null); const old=S.bestSurvive||0; if(score>old){ S.bestSurvive=score; save(); }
      view.innerHTML=gHead('Przetrwanie')+`<div class="card center"><p class="rating">${score}</p><p>${score>old?'Nowy rekord.':`Do rekordu: ${old-score+1}.`}</p><div id="akcje"><button class="btn primary wide" id="again">Jeszcze raz</button></div></div>`;
      $('#again').onclick=()=>{ ROUTES.przetrwanie(); $('#go').click(); };
      WYZWANIE.przycisk($('#akcje'),()=>[{w:'czas',nazwa:'rodzajniki',i:Array.from({length:Math.min(100,deck.length)},(_,k)=>{ const x=deck[k]; return {w:[x.de,x.pl],h:'___ '+bare(x),s:x.pl,o:['der','die','das'],a:['der','die','das'].indexOf(artOf(x))}; })},{pkt:score,z:odp.length,ms,odp:odp.join('')}]); emit('solo','przetrwanie',score); };
    next();
  };
};

