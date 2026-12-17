'use strict';
/* ====== kolejność nowych słówek: najpierw najbardziej przydatne ====== */
const PRIORITY=['my','start','zwroty','rede','fehler','alltag','essen','verkehr','verben','pytania','liczby','ski','berge'];
function newQueue(n){
  const rank=w=>{const i=PRIORITY.indexOf(w.deck); return i<0?99:i;};
  let pool=newWords().filter(w=>w.de&&w.pl);
  if(S.focus) pool=pool.filter(w=>w.deck===S.focus||w.deck==='my');
  // przeplatamy talie, żeby nie uczyć się 20 słów z jednej kategorii naraz
  const by={}; pool.sort((a,b)=>rank(a)-rank(b)).forEach(w=>(by[w.deck]??=[]).push(w));
  const out=[], groups=Object.values(by);
  for(let i=0; out.length<n && groups.some(g=>g[i]); i++) for(const g of groups.slice(0,8)) if(g[i]&&out.length<n) out.push(g[i]);
  return out;
}

/* ====== prowadzona sesja ====== */
let SES=null;
function startSession(mins){
  const d=DLG[new Date().getDate()%DLG.length].id, ex=['szyk','rodzaj','luki','trenn','sluch','liczby'][new Date().getDay()%6];
  const steps=[];
  if(dueWords().length) steps.push(['fiszki/due','Powtórki']);
  steps.push(['fiszki/new','Nowe słówka']);
  if(mins>=20) steps.push(['tlumacz/mix','Tłumaczenia']);
  steps.push([ex==='liczby'?'liczby':'cwicz/'+ex,'Ćwiczenie']);
  if(mins>=20) steps.push(['dialogi/'+d,'Dialog']);
  if(mins>=40) steps.push(['sym','Symulacja rozmowy'],['mowienie','Mówienie']);
  SES={steps,i:0}; go(steps[0][0]);
}
function sessionNext(){
  if(!SES) return go('start');
  SES.i++;
  if(SES.i>=SES.steps.length){ SES=null; view.innerHTML=head('Trening zrobiony','')+`<div class="card center"><div class="big">🏔️</div><p>Seria: ${streak()} dni. Dziś: ${S.days[today()]||0} odpowiedzi.</p><a class="btn primary" href="#/start">Na start</a></div>`; return; }
  go(SES.steps[SES.i][0]);
}
const baseDone=done;
done=function(title,msg,back){
  baseDone(title,msg,back);
  if(SES){ $('#view .card .row').innerHTML='<button class="btn primary" id="snext">Następny etap →</button>'; $('#snext').onclick=sessionNext; }
};
function sessionBar(){
  $('#sbar')?.remove(); if(!SES) return;
  view.insertAdjacentHTML('afterbegin',`<div id="sbar" class="sbar"><span>Trening ${SES.i+1}/${SES.steps.length}: ${SES.steps[SES.i][1]}</span><span><button class="mini" id="sskip">pomiń</button> <button class="mini" id="squit">zakończ</button></span></div>`);
  $('#sskip').onclick=sessionNext; $('#squit').onclick=()=>{SES=null;$('#sbar').remove();};
}

/* ====== rozmówki + tryb "pokaż rozmówcy" ====== */
function bigShow(de,pl){
  const o=document.createElement('div'); o.className='big-show';
  o.innerHTML=`<div><p class="bs-de">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row center">${say(de,'Odtwórz')}<button class="btn">Zamknij</button></div></div>`;
  document.body.append(o); $('.btn',o).onclick=()=>o.remove();
}
const vPhrases=()=>{
  const all=PHRASES.map(([n,t])=>[n,lines(t)]);
  view.innerHTML=head('Rozmówki','Na szybko, gdy trzeba coś powiedzieć teraz. „Pokaż” wyświetla zdanie na cały ekran. Numery alarmowe: 112 (ogólny), 144 (pogotowie).')+
  `<input class="search" id="q" placeholder="Szukaj…"><div id="list"></div>`;
  const draw=()=>{const q=fold($('#q').value);
    $('#list').innerHTML=all.map(([n,ls],i)=>{const f=ls.filter(([a,b])=>fold(a+' '+b).includes(q)); return f.length?`<details class="card" ${q||i===0?'open':''}><summary><b>${n}</b></summary><ul class="words">${f.map(([a,b])=>`<li><div>${say(a)}<span><b>${tap(a)}</b><br>${esc(b)}</span></div><button class="mini" data-big="${esc(a)}" data-pl="${esc(b)}">pokaż</button></li>`).join('')}</ul></details>`:'';}).join('')||'<p class="muted">Brak wyników.</p>';
    $$('[data-big]').forEach(x=>x.onclick=()=>bigShow(x.dataset.big,x.dataset.pl));};
  $('#q').oninput=draw; draw();
};

/* ====== symulacje rozmów ====== */
const vSim=id=>{
  const sim=SIMS.find(s=>s.id===id);
  if(!sim){
    view.innerHTML=head('Symulacje rozmów','Ktoś coś mówi, Ty wybierasz odpowiedź. Złe opcje to typowe błędy.')+`<div class="grid">${SIMS.map(s=>tile('#/sym/'+s.id,s.title,s.turns.length+' wymiany',S.checks['sim:'+s.id]?'<span class="badge">✓ bezbłędnie</span>':'')).join('')}</div>`;
    if(SES){ const pick=SIMS.find(s=>!S.checks['sim:'+s.id])||SIMS[new Date().getDate()%SIMS.length]; go('sym/'+pick.id); }
    return;
  }
  let good=0;
  quizRun({title:sim.title,back:'sym',items:sim.turns,render:(box,[q,opts],end)=>{
    box.innerHTML=`<p class="muted">Słyszysz:</p><p class="prompt">${tap(q)} ${say(q)}</p><div class="opts">${shuffle(opts.map((o,i)=>i)).map(i=>`<button class="btn" data-i="${i}">${esc(opts[i][0])}</button>`).join('')}</div>`;
    speak(q);
    $$('[data-i]',box).forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.i], right=opts.find(x=>x[1]);
      $$('[data-i]',box).forEach(x=>{x.disabled=true; if(opts[+x.dataset.i][1]) x.classList.add('right');});
      if(o[1]){ if(++good===sim.turns.length){S.checks['sim:'+sim.id]=true;save();} } else b.classList.add('wrong');
      end(!!o[1],`<p class="note">${esc(o[1]?right[2]:o[2])}</p>`); });
  }});
};

/* ====== mówienie z nagrywaniem ====== */
let rec=null, timer=null;
function stopMedia(){ clearInterval(timer); if(rec&&rec.state!=='inactive') rec.stop(); rec=null; }
const vTalk=()=>{
  const topics=lines(TOPICS); let t=topics[Math.floor(Math.random()*topics.length)], len=60;
  const draw=()=>{
    stopMedia();
    view.innerHTML=head('Mówienie','Mów na głos przez cały czas, nawet z błędami. Potem odsłuchaj siebie.')+`
    <div class="card center"><p class="prompt">${esc(t[0])}</p><p class="muted">Na start: ${esc(t[1])}</p>
    <div class="seg">${[60,120,180].map(s=>`<button data-len="${s}" class="${s===len?'on':''}">${s/60} min</button>`).join('')}</div>
    <p class="clock" id="clock">${len/60}:00</p>
    <div class="row center"><button class="btn primary" id="rec">● Start</button><button class="btn" id="other">Inny temat</button></div>
    <div id="out"></div></div>`;
    $$('[data-len]').forEach(b=>b.onclick=()=>{len=+b.dataset.len;draw();});
    $('#other').onclick=()=>{t=topics[Math.floor(Math.random()*topics.length)];draw();};
    $('#rec').onclick=start;
  };
  const start=async()=>{
    const btn=$('#rec'), out=$('#out'); let stream=null; const chunks=[];
    btn.disabled=true;
    try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ out.innerHTML='<p class="note">Brak dostępu do mikrofonu. Licznik działa, nagraj się dyktafonem.</p>'; }
    if(!btn.isConnected){ stream?.getTracks().forEach(x=>x.stop()); return; }
    if(stream&&window.MediaRecorder){
      rec=new MediaRecorder(stream); rec.ondataavailable=e=>chunks.push(e.data);
      rec.onstop=()=>{ stream.getTracks().forEach(x=>x.stop()); if(!out.isConnected) return;
        out.innerHTML=`<audio controls src="${URL.createObjectURL(new Blob(chunks,{type:chunks[0]?.type}))}"></audio><p class="muted">Nagranie znika po wyjściu z ekranu.</p><button class="btn primary" id="ok">Zaliczone</button>`;
        $('#ok').onclick=()=>{track(5); SES?sessionNext():draw();}; };
      rec.start();
    }
    let left=len; btn.disabled=false; btn.textContent='■ Stop';
    const finish=()=>{ clearInterval(timer); btn.disabled=true; if(rec) stopMedia(); else { out.innerHTML='<button class="btn primary" id="ok">Zaliczone</button>'; $('#ok').onclick=()=>{track(5); SES?sessionNext():draw();}; } };
    btn.onclick=finish;
    timer=setInterval(()=>{ left--; const c=$('#clock'); if(!c) return stopMedia(); c.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); if(left<=0) finish(); },1000);
  };
  draw();
};

/* ====== słuchanie bez patrzenia ====== */
let play=null;
function stopPlay(){ if(!play) return; clearTimeout(play.t); play.lock?.release?.().catch(()=>{}); play=null; window.speechSynthesis?.cancel(); }
const vListen=()=>{
  view.innerHTML=head('Słuchanie','Najpierw polski, pauza na Twoją odpowiedź, potem niemiecki dwa razy. Ekran musi zostać włączony.')+`
  <div class="card"><label>Co odtwarzać<select id="src"><option value="phr">Rozmówki</option><option value="my">Moje słówka</option><option value="hard">Trudne słówka</option><option value="sent">Zdania</option>${VOCAB.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
  <label>Pauza na odpowiedź (s)<input type="range" id="gap" min="2" max="10" value="4"></label>
  <div class="row"><button class="btn primary" id="go">▶ Start</button><button class="btn" id="st">■ Stop</button></div></div><div class="card center" id="now"><p class="muted">Tu pojawi się to, czego słuchasz.</p></div>`;
  const items=v=> v==='phr'?PHRASES.flatMap(([,t])=>lines(t)) : v==='sent'?SENT.map(s=>[s.de[0],s.pl]) : deckWords(v).filter(w=>w.de&&w.pl).map(w=>[w.de,w.pl]);
  $('#st').onclick=()=>stopPlay();
  $('#go').onclick=async()=>{
    stopPlay(); if(!('speechSynthesis' in window)) return toast('Ta przeglądarka nie czyta na głos.');
    const q=shuffle(items($('#src').value)); if(!q.length) return toast('Ta lista jest pusta.');
    const me=play={t:null,lock:null};
    navigator.wakeLock?.request('screen').then(l=>{ if(play===me) me.lock=l; else l.release(); }).catch(()=>{});
    const talk=(text,lang,then)=>{ const u=new SpeechSynthesisUtterance(text); u.lang=lang; u.rate=lang==='de-DE'?S.rate:1; u.onend=()=>{ if(play===me) then(); }; u.onerror=u.onend; speechSynthesis.speak(u); };
    const wait=(ms,f)=>me.t=setTimeout(()=>{ if(play===me) f(); },ms);
    const next=i=>{ if(!$('#now')) return stopPlay(); const [de,pl]=q[i%q.length];
      $('#now').innerHTML=`<p class="prompt">${esc(pl)}</p><p class="model muted">…</p>`;
      talk(pl,'pl-PL',()=>wait($('#gap').value*1000,()=>{ $('#now .model').textContent=de; talk(de,'de-DE',()=>wait(1500,()=>talk(de,'de-DE',()=>wait(1200,()=>{track(1);next(i+1);})))); })); };
    next(0);
  };
};

/* ====== liczby, ceny, godziny ====== */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function numberTask(){
  const k=rnd(0,3);
  if(k===0){ const n=rnd(13,999); return {label:'Liczba',text:String(n),answers:[String(n)],hint:'wpisz cyframi'}; }
  if(k===1){ const f=rnd(1,95), r=[0,20,50,80,90][rnd(0,4)]; return {label:'Cena',text:`Das macht ${f} Franken${r?' '+r:''}.`,answers:[`${f}.${String(r).padStart(2,'0')}`,...(r?[]:[String(f)])],hint:'np. 12.50'}; }
  if(k===2){ const h=rnd(1,11), v=rnd(0,3), m=['halb','Viertel nach','Viertel vor','fünf vor halb'][v];
    const [hh,mm]=[[h,30],[h+1,15],[h,45],[h,25]][v];
    return {label:'Godzina',text:`Wir treffen uns um ${m} ${h+1===1?'eins':h+1}.`,answers:[`${hh}:${mm}`,`${hh+12}:${mm}`],hint:'np. 7:30'}; }
  const g=rnd(1,30), n=rnd(1,9); return {label:'Przystanek i linia',text:`Nehmen Sie die Linie ${g} von Gleis ${n}.`,answers:[`${g} ${n}`],hint:'linia i tor, np. 11 3'};
}
const vNumbers=()=>{
  quizRun({title:'Liczby ze słuchu',back:'start',items:[...Array(10)].map(numberTask),render:(box,x,end)=>{
    box.innerHTML=`<p class="prompt">${x.label}</p><div class="row"><button class="btn" data-say="${esc(x.text)}">▶ Jeszcze raz</button><button class="btn" data-say="${esc(x.text)}" data-slow="1">🐢 Wolno</button></div><input id="ni" inputmode="text" autocomplete="off" placeholder="${x.hint}"><button class="btn primary" id="go">Sprawdź</button>`;
    speak(x.text); const i=$('#ni'); i.focus();
    const norm=s=>s.trim().replace(',','.').replace(/\./g,':').replace(/[\s/]+/g,' ').replace(/^0/,'');
    const run=()=>{ if($('#go').disabled) return; $('#go').disabled=i.disabled=true; end(x.answers.some(a=>norm(a)===norm(i.value)),`<p>Poprawnie: <b>${esc(x.answers[0])}</b><br><span class="muted">${esc(x.text)}</span></p>`); };
    $('#go').onclick=run; i.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();run();} };
  }});
};

/* ====== słabe punkty i statystyki ====== */
const hardWords=()=>allWords().filter(w=>S.srs[w.id]?.lapses>0 && S.srs[w.id].ivl<21).sort((a,b)=>S.srs[b.id].lapses-S.srs[a.id].lapses);
const vWeak=()=>{
  const hw=hardWords(), log=(S.log||[]).slice().reverse();
  const per=VOCAB.map(d=>{const ws=deckWords(d.id); return [d,ws.filter(w=>S.srs[w.id]).length,ws.length];}).filter(x=>x[1]).sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
  view.innerHTML=head('Słabe punkty','Rzeczy, które Ci uciekają. Warto tu zajrzeć raz na kilka dni.')+`
  <section class="card"><h2>Trudne słówka (${hw.length})</h2>${hw.length?`<div class="row"><a class="btn primary" href="#/fiszki/hard">Fiszki</a><a class="btn" href="#/cwicz/pisz/hard">Pisanie</a><a class="btn" href="#/cwicz/luki/hard">Luki</a></div><ul class="words">${hw.slice(0,15).map(wordRow).join('')}</ul>`:'<p class="muted">Jeszcze nic. Pojawią się po pierwszych „Nie wiem”.</p>'}</section>
  <section class="card"><h2>Ostatnie potknięcia w tłumaczeniach</h2>${log.length?`<button class="btn" id="copylog">Skopiuj do analizy przez Claude’a</button>${log.slice(0,20).map(x=>`<div class="errlog"><p>${esc(x.pl)}</p><p class="bad">${esc(x.you||'—')}</p><p class="ok">${esc(x.de)}</p></div>`).join('')}`:'<p class="muted">Pusto.</p>'}</section>
  <section class="card"><h2>Postęp w taliach</h2>${per.length?per.map(([d,k,n])=>`<a href="#/slowka/${d.id}">${d.icon} ${esc(d.name)}</a> <span class="muted">${k}/${n}</span><div class="bar"><i style="width:${k/n*100}%"></i></div>`).join(''):'<p class="muted">Zacznij od fiszek.</p>'}</section>`;
  const c=$('#copylog'); if(c) c.onclick=()=>copy('Przeanalizuj moje błędy w niemieckim, znajdź 3 powtarzające się wzorce i daj mi po 3 zdania do przećwiczenia każdego (bez pogrubień).\n\n'+log.slice(0,20).map(x=>`PL: ${x.pl}\nJa: ${x.you}\nWzorzec: ${x.de}`).join('\n\n'));
};

/* ====== wyszukiwarka wszystkiego ====== */
const vSearch=()=>{
  view.innerHTML=head('Szukaj','Po polsku lub niemiecku: słówka, zdania, rozmówki, slang, dialogi.')+'<input class="search" id="q" placeholder="np. klucz, Schlüssel"><ul class="words" id="res"></ul>';
  const pool=[...allWords().map(w=>[w.de,w.pl,'słówko']),...SENT.map(s=>[s.de[0],s.pl,'zdanie']),...PHRASES.flatMap(([,t])=>lines(t).map(([a,b])=>[a,b,'rozmówki'])),...SLANGS.map(s=>[s.de,s.pl,'slang']),...DLG.flatMap(d=>d.lines.map(l=>[l.de,l.pl,'dialog']))];
  const i=$('#q'); i.focus();
  i.oninput=()=>{const q=fold(i.value.trim()); const hit=q.length<2?[]:pool.filter(([a,b])=>fold(a+' '+b).includes(q)).sort((a,b)=>a[0].length-b[0].length).slice(0,40);
    $('#res').innerHTML=hit.map(([a,b,k])=>`<li><div>${say(a)}<span><b>${tap(a)}</b> <em class="tag">${k}</em><br>${esc(b)}</span></div></li>`).join('')||(q.length<2?'':'<li>Nic nie znalazłem.</li>');};
};

/* ====== podpięcie do apki ====== */
Object.assign(ROUTES,{rozmowki:vPhrases,sym:vSim,mowienie:vTalk,sluchanie:vListen,liczby:vNumbers,slabe:vWeak,szukaj:vSearch});
const EXTRA_NAV=[['rozmowki','Rozmówki','M4 5h16v11H8l-4 4zM8 9h8M8 12h5'],['sym','Symulacje','M8 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M17 8h5M17 12h5'],
 ['mowienie','Mówienie','M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3'],['sluchanie','Słuchanie','M4 14v-2a8 8 0 0116 0v2M4 14h4v6H4zM16 14h4v6h-4z'],
 ['slabe','Słabe punkty','M12 3l10 17H2zM12 10v4M12 17v.5'],['szukaj','Szukaj','M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5']];
$('#nav a[data-id=slowka]').insertAdjacentHTML('beforebegin',EXTRA_NAV.slice(0,1).map(navLink).join(''));
$('#nav a[data-id=plan]').insertAdjacentHTML('beforebegin',EXTRA_NAV.slice(1).map(navLink).join(''));
function navLink([id,n,d]){ return `<a href="#/${id}" data-id="${id}">${icon(d)}<span>${n}</span></a>`; }
const baseStart=ROUTES.start;
ROUTES.start=()=>{
  baseStart();
  $('#view .hero').insertAdjacentHTML('afterend',`<section class="card"><h2>Trening jednym przyciskiem</h2><p class="muted">Apka sama przeprowadzi Cię przez kolejne etapy.</p><div class="row">${[[10,'Szybki · 10 min'],[20,'Normalny · 20 min'],[40,'Na bogato · 40 min']].map(([m,n],i)=>`<button class="btn ${i===1?'primary':''}" data-ses="${m}">${n}</button>`).join('')}</div></section>`);
  $('#view .stats').insertAdjacentHTML('beforebegin',`<div class="quick">${[['rozmowki','🆘 Rozmówki'],['liczby','🔢 Liczby i ceny'],['sluchanie','🎧 Słuchanie'],['mowienie','🎙️ Mówienie'],['slabe','🎯 Słabe punkty'],['szukaj','🔍 Szukaj']].map(([h,n])=>`<a class="btn" href="#/${h}">${n}</a>`).join('')}</div>`);
  $$('[data-ses]').forEach(b=>b.onclick=()=>startSession(+b.dataset.ses));
  const last=S.lastBackup||0;
  if(Object.keys(S.srs).length>50 && Date.now()-last>7*DAY) $('#view').insertAdjacentHTML('beforeend','<p class="note">Dawno nie było kopii postępów. <a href="#/wiecej">Pobierz ją w Ustawieniach.</a></p>');
};
const baseSet=ROUTES.wiecej;
ROUTES.wiecej=()=>{
  baseSet();
  view.querySelector('.ph').insertAdjacentHTML('afterend',`<section class="card"><h2>Profil: ${esc(ME?.name||'')}</h2><div class="row"><button class="btn primary" id="out">Wyloguj / zmień osobę</button><button class="btn" id="delme">Usuń ten profil</button></div></section>`);
  $('#out').onclick=logout;
  $('#delme').onclick=()=>{ if(!confirm('Usunąć profil „'+ME.name+'” razem z postępami?')) return; localStorage.removeItem(KEY); PROFILES=PROFILES.filter(p=>p.id!==ME.id); saveProfiles(); logout(); };
  $('#goal').closest('.card').insertAdjacentHTML('afterend',`<section class="card"><h2>Nowe słówka</h2><label>Ile naraz<input type="number" id="newN" min="3" max="50" value="${S.newN||10}"></label>
  <label>Na czym się skupić<select id="focus"><option value="">automatycznie (najpierw najprzydatniejsze)</option>${VOCAB.map(d=>`<option value="${d.id}" ${S.focus===d.id?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label></section>`);
  $('#newN').onchange=e=>{S.newN=Math.min(50,Math.max(3,+e.target.value||10));save();};
  $('#focus').onchange=e=>{S.focus=e.target.value;save();};
  $('#exp').addEventListener('click',()=>{S.lastBackup=Date.now();save();});
};
new MutationObserver(()=>{ if(SES&&!$('#sbar')&&$('#view .ph')) sessionBar(); }).observe(view,{childList:true});
window.addEventListener('hashchange',()=>{ stopPlay(); stopMedia(); $$('.big-show').forEach(x=>x.remove()); sessionBar(); $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.id===(location.hash.slice(2).split('/')[0]||'start').replace('fiszki','slowka'))); });
route();
