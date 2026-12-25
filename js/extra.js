'use strict';
/* ====== kolejność nowych słówek: najpierw najbardziej przydatne ====== */
const PRIORITY=['my','start','zwroty','rede','fehler','alltag','essen','verkehr','verben','pytania','liczby','ski','berge'];
function newQueue(n){
  const rank=w=>{const i=PRIORITY.indexOf(w.deck); return i<0?99:i;};
  let pool=newWords().filter(w=>w.de&&w.pl);
  if(S.focus) pool=pool.filter(w=>w.deck===S.focus||w.deck==='my');
  // przeplatamy talie, żeby nie uczyć się 20 słów z jednej kategorii naraz
  const by={}; pool.sort((a,b)=>rank(a)-rank(b)).forEach(w=>(by[w.deck]??=[]).push(w));
  /* własne słówka mają pierwszeństwo: do 7 z 10 nowych, reszta z talii */
  const out=(by.my||[]).splice(0,Math.ceil(n*.7)), groups=Object.values(by);
  for(let i=0; out.length<n && groups.some(g=>g[i]); i++) for(const g of groups.slice(0,8)) if(g[i]&&out.length<n) out.push(g[i]);
  return out;
}

// @@SESSION: Trening dnia: planSteps, startSession, sessionBar (wróć / pomiń / zakończ)
/* ====== prowadzona sesja ====== */
const SES_KEY='bergdeutsch.ses';
function planSteps(mins){
  const d=DLG[new Date().getDate()%DLG.length].id, typy=['szyk','rodzaj','luki','trenn',...(wolno('sluch')?['sluch','liczby']:[])], ex=typy[new Date().getDay()%typy.length];
  const steps=[];
  if(dueWords().length) steps.push(['fiszki/due','Powtórki']);
  steps.push(['fiszki/new','Nowe słówka']);
  if(mins>=15) steps.push(['tlumacz/mix','Tłumaczenia']);
  steps.push([ex==='liczby'?'liczby':ex==='sluch'?'dyktando':'cwicz/'+ex,'Ćwiczenie']);
  if(mins>=20) steps.push(['dialogi/'+d,'Dialog']);
  if(mins>=40) steps.push(['sym','Symulacja rozmowy'],...(wolno('mowa')?[['mowienie','Mówienie']]:[]));
  return steps;
}
/* trening przeżywa odświeżenie i zamknięcie apki przez telefon (localStorage, tylko dziś i tylko ta osoba).
   k = odpowiedzi w bieżącym etapie, nowe = przerobione w nim słówka, fin = etap skończony, pom = numery pominiętych */
let SES=null, wznow=0;
try{ const x=JSON.parse(localStorage.getItem(SES_KEY)); if(Array.isArray(x?.steps)&&x.steps[x.i]&&x&&x.who===ME?.id&&x.day===today()){ x.steps.forEach(s=>{ if(s[0]==='cwicz/sluch') s[0]='dyktando'; }); SES=x; wznow=x.k||0; } }catch(e){}
function keepSession(){ try{ SES?localStorage.setItem(SES_KEY,JSON.stringify(SES)):localStorage.removeItem(SES_KEY); }catch(e){} }
function startSession(mins){ SES={who:ME?.id,day:today(),steps:planSteps(mins),i:0,xp0:S.xp,miss:[],fewNew:dueWords().length>60}; wznow=0; keepSession(); go(SES.steps[0][0]); }
function resumeSession(){ if(SES.fin) return sessionNext(); wznow=SES.k||0; go(SES.steps[SES.i][0]); }
/* czy otwarty ekran to bieżący etap, a nie wycieczka w bok w trakcie treningu */
const wEtapie=()=>{ const seg=h=>h.replace(/^#?\/?/,'').split('/')[0]; return !!SES&&seg(location.hash)===seg(SES.steps[SES.i][0]); };
/* ile odpowiedzi etapu już było przed odświeżeniem albo wyjściem; bierze się raz */
const odKtorego=ile=>{ const n=wEtapie()?wznow:0; wznow=0; return n>0&&n<ile?n:0; };
on('answer',()=>{ if(wEtapie()&&!SES.fin){ SES.k=(SES.k||0)+1; keepSession(); } });
on('rated',id=>{ if(wEtapie()&&!SES.fin){ SES.nowe=[...new Set([...(SES.nowe||[]),id])]; keepSession(); } });
function endSession(){ SES=null; keepSession(); }
function sessionNext(){
  if(!SES) return go('start');
  SES.i++; SES.k=0; wznow=0; delete SES.nowe; delete SES.fin; keepSession();
  if(SES.i>=SES.steps.length){ const {xp0=S.xp,miss=[]}=SES; S.zdobyte=today(); save(); endSession(); $('#sbar')?.remove();
    view.innerHTML=finish('Trening zrobiony',`<p>Seria: ${ileCzego(streak(),['dzień','dni','dni'])}. Dziś: ${S.days[today()]||0} odpowiedzi.</p><p class="gain">+${S.xp-xp0} pkt</p>`,
      `<div class="row center"><a class="btn primary" href="#/start">Na start</a>${S.tests[today()]?'':'<a class="btn" href="#/test">Test dnia</a>'}</div>`)+missedList(miss.slice(0,12));
    window.scrollTo(0,0); return; }
  go(SES.steps[SES.i][0]);
}
on('missed',list=>{ if(SES){ SES.miss=[...(SES.miss||[]),...list].filter((x,i,a)=>a.findIndex(y=>y.de===x.de)===i); keepSession(); } });
on('done',()=>{
  if(!SES) return; const w=wEtapie(), r=$('#view .card .row'); if(w){ SES.fin=1; keepSession(); }
  if(r){ r.innerHTML=`<button class="btn primary" id="snext">${w?(SES.i+1<SES.steps.length?'Następny etap →':'Zakończ trening →'):'Wróć do treningu →'}</button>`; $('#snext').onclick=w?sessionNext:resumeSession; }
});
function sessionBar(){
  $('#sbar')?.remove(); $('#view .exstep')?.remove(); if(!SES || !$('#view .ph')) return;
  const away=!wEtapie();
  const ex=$('#view .ph.exh'), n=SES.steps.length;
  if(ex){ /* w ćwiczeniu z serią nie ma drugiego paska: trening siedzi w menu „…” nagłówka */
    if(!$('.exmenu',ex)) $('.exrow',ex).insertAdjacentHTML('beforeend',exMenu(''));
    $('.exmenu>summary',ex).insertAdjacentHTML('afterbegin',`<span class="exstep">${SES.i+1}/${n}</span>`);
    $('.exmenu>div',ex).insertAdjacentHTML('afterbegin',`<div id="sbar" class="smenu"><small>Trening ${SES.i+1}/${n}: ${SES.steps[SES.i][1]}</small>${away?'<button class="mini" id="sback">wróć do etapu</button>':''}<button class="mini" id="sskip">pomiń etap</button><button class="mini" id="squit">zakończ trening</button></div>`);
  } else {
    /* jedna linia także przy 320 px: nazwa etapu, „pomiń”, reszta pod „…” */
  view.insertAdjacentHTML('afterbegin',`<div id="sbar" class="sbar"><span class="sname">${SES.i+1}/${SES.steps.length} ${SES.steps[SES.i][1]}</span><button class="mini" id="sskip">pomiń</button><details class="menu-more"><summary class="mini" aria-label="Więcej opcji treningu">…</summary><div>${away?'<button class="mini" id="sback">wróć do etapu</button>':''}<button class="mini" id="squit">zakończ trening</button></div></details></div>`);
  }
  if(away) $('#sback').onclick=resumeSession;
  $('#sskip').onclick=()=>{ if(!SES.fin) (SES.pom||=[]).push(SES.i); sessionNext(); }; $('#squit').onclick=()=>{ endSession(); $('#sbar').remove(); $('#view .exstep')?.remove();
    const m=$('#view .exmenu'); if(m&&!$('div',m).children.length) m.remove(); };
}

/* ====== rozmówki + tryb "pokaż rozmówcy" ====== */
function bigShow(de,pl){
  const o=document.createElement('div'); o.className='big-show';
  o.innerHTML=`<div><p class="bs-de">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row center">${say(de,'Odtwórz')}<button class="btn">Zamknij</button></div></div>`;
  document.body.append(o); $('.btn',o).onclick=()=>o.remove();
}
/* ====== symulacje rozmów ====== */
const vSim=id=>{
  const sim=SIMS.find(s=>s.id===id);
  if(!sim){ /* w treningu dnia: pierwsza jeszcze niezaliczona; lista jest w Sytuacjach */
    const pick=SIMS.find(s=>!S.checks['sim:'+s.id])||SIMS[new Date().getDate()%SIMS.length]; return go('sym/'+pick.id);
  }
  let good=0;
  quizRun({title:sim.title,back:SYTUACJE.dlaSymulacji(id),items:sim.turns,render:(box,[q,opts],end)=>{
    box.innerHTML=`<p class="muted">Słyszysz:</p><p class="prompt">${tap(q)} ${say(q)}</p><div class="opts">${shuffle(opts.map((o,i)=>i)).map(i=>`<button class="btn" data-i="${i}">${esc(opts[i][0])}</button>`).join('')}</div>`;
    samo(q);
    $$('[data-i]',box).forEach(b=>press(b,()=>{ if(b.disabled) return; const o=opts[+b.dataset.i], right=opts.find(x=>x[1]);
      $$('[data-i]',box).forEach(x=>{x.disabled=true; if(opts[+x.dataset.i][1]) x.classList.add('right');});
      if(o[1]){ if(++good===sim.turns.length){S.checks['sim:'+sim.id]=true;save();} } else b.classList.add('wrong');
      end(!!o[1],`<p class="note">${esc(o[1]?right[2]:o[2])}</p>`); }));
  }});
};

/* ====== mówienie z nagrywaniem ====== */
let rec=null, timer=null;
/* nagrania monologów w IndexedDB: po jednym na temat i dzień */
const takes=()=>new Promise((ok,no)=>{ const r=indexedDB.open('bergdeutsch-nagrania',1); r.onupgradeneeded=()=>r.result.createObjectStore('takes'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
async function keepTake(topic,blob){
  try{
    const db=await takes(), prefix=KEY+'|'+topic+'|', store=()=>db.transaction('takes','readwrite').objectStore('takes');
    const keys=await new Promise(ok=>{ const r=store().getAllKeys(IDBKeyRange.bound(prefix,prefix+'~')); r.onsuccess=()=>ok(r.result); });
    const past=keys.filter(k=>k<prefix+today());
    /* najlepiej sprzed co najmniej tygodnia, inaczej najstarsze */
    const week=prefix+today(new Date(Date.now()-7*DAY)), old=past.filter(k=>k<=week).pop()||past[0];
    store().put(blob,prefix+today());
    if(old) store().get(old).onsuccess=e=>{ const el=$('#old'); if(el) el.innerHTML=`<p class="muted">Ten sam temat, ${old.slice(prefix.length)}:</p><audio controls src="${URL.createObjectURL(e.target.result)}"></audio>`; };
  }catch(e){ toast('Nie udało się zapisać nagrania.'); }
}
function stopMedia(){ clearInterval(timer); if(rec&&rec.state!=='inactive') rec.stop(); rec=null; }
const vTalk=()=>{
  const topics=lines(TOPICS); let t=topics[Math.floor(Math.random()*topics.length)], len=60;
  const draw=()=>{
    stopMedia();
    view.innerHTML=head('Mówienie','Mów cały czas, nawet z błędami.')+`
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
    try{ stream=await MIK.strumien(); }catch(e){ out.innerHTML=`<p class="note">${MIK.blad(e)} Licznik i tak działa.</p>`; }
    if(!btn.isConnected){ stream?.getTracks().forEach(x=>x.stop()); return; }
    if(stream&&window.MediaRecorder){
      rec=new MediaRecorder(stream); rec.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
      rec.onstop=()=>{ stream.getTracks().forEach(x=>x.stop()); if(!out.isConnected) return;
        const blob=new Blob(chunks,{type:chunks[0]?.type});
        out.innerHTML=`<audio controls src="${URL.createObjectURL(blob)}"></audio><p class="muted">Zapisane na tym urządzeniu.</p><div id="old"></div><button class="btn primary" id="ok">Zaliczone</button>`;
        keepTake(t[0],blob);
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
/* cichy dźwięk w pętli daje sterowanie z ekranu blokady (Media Session) */
function silentAudio(){
  const n=8000, b=new Uint8Array(44+n), v=new DataView(b.buffer), w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
  w(0,'RIFF'); v.setUint32(4,36+n,true); w(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,8000,true); v.setUint32(28,8000,true); v.setUint16(32,1,true); v.setUint16(34,8,true); w(36,'data'); v.setUint32(40,n,true); b.fill(128,44);
  const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'}))); a.loop=true; return a;
}
function mediaControls(){
  if(!('mediaSession' in navigator)) return null;
  const a=silentAudio(); a.play().catch(()=>{});
  navigator.mediaSession.metadata=new MediaMetadata({title:'Bergdeutsch: słuchanie',artist:'Polski, potem niemiecki'});
  const set=(k,f)=>{ try{ navigator.mediaSession.setActionHandler(k,f); }catch(e){} };
  set('play',()=>{ a.play(); window.speechSynthesis?.resume(); }); set('pause',()=>{ a.pause(); window.speechSynthesis?.pause(); }); set('stop',stopPlay);
  return a;
}
function stopPlay(){ if(!play) return; play.audio?.pause(); clearTimeout(play.t); play.lock?.release?.().catch(()=>{}); play=null; stopSpeak(); }
const vListen=()=>{
  view.innerHTML=head('Słuchanie','Najpierw polski, pauza na Twoją odpowiedź, potem niemiecki dwa razy. Działa jako tryb słuchawek. Na części telefonów, zwłaszcza iPhonie, wygaszenie ekranu może przerwać czytanie.')+`
  <div class="card"><label>Co odtwarzać<select id="src"><option value="phr">Rozmówki</option><option value="my">Moje słówka</option>${S.folders.map(f=>`<option value="f:${f.id}">${esc(f.n)}</option>`).join('')}<option value="hard">Trudne słówka</option><option value="sent">Zdania</option>${VOCAB.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
  <label>Pauza na odpowiedź (s)<input type="range" id="gap" min="2" max="10" value="4"></label>
  <div class="row"><button class="btn primary" id="go">▶ Start</button><button class="btn" id="st">■ Stop</button></div></div><div class="card center" id="now"><p class="muted">Tu pojawi się to, czego słuchasz.</p></div>`;
  const items=v=> v==='phr'?PHRASES.flatMap(([,t])=>lines(t)) : v==='sent'?SENT.map(s=>[s.de[0],s.pl]) : deckWords(v).filter(w=>w.de&&w.pl).map(w=>[w.de,w.pl]);
  $('#st').onclick=()=>stopPlay();
  $('#go').onclick=async()=>{
    stopPlay(); stopSpeak();
    const q=shuffle(items($('#src').value)); if(!q.length) return toast('Ta lista jest pusta.');
    const me=play={t:null,lock:null,audio:mediaControls()};
    navigator.wakeLock?.request('screen').then(l=>{ if(play===me) me.lock=l; else l.release(); }).catch(()=>{});
    const talk=(text,lang,then)=>say1(text,false,()=>{ if(play===me) then(); },lang);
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
  const k=rnd(0,5);
  if(k===0){ const n=rnd(13,999); return {label:'Liczba',text:String(n),answers:[String(n)],hint:'wpisz cyframi'}; }
  if(k===1){ const f=rnd(1,95), r=[0,20,50,80,90][rnd(0,4)]; return {label:'Cena',text:`Das macht ${f} Franken${r?' '+r:''}.`,answers:[`${f}.${String(r).padStart(2,'0')}`,...(r?[]:[String(f)])],hint:'np. 12.50'}; }
  if(k===2){ const h=rnd(1,11), v=rnd(0,3), m=['halb','Viertel nach','Viertel vor','fünf vor halb'][v];
    const [hh,mm]=[[h,30],[h+1,15],[h,45],[h,25]][v];
    return {label:'Godzina',text:`Wir treffen uns um ${m} ${h+1===1?'eins':h+1}.`,answers:[`${hh}:${mm}`,`${hh+12}:${mm}`],hint:'np. 7:30'}; }
  if(k===4){ const d=rnd(1,28), m=rnd(1,12), mon=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][m-1];
    return {label:'Data',text:`Der Termin ist am ${d}. ${mon}.`,answers:[`${d}.${m}`,`${d}.${String(m).padStart(2,'0')}`],hint:'dzień.miesiąc, np. 3.11'}; }
  if(k===5){ const n=[...Array(3)].map(()=>rnd(10,99)); return {label:'Numer telefonu',text:`Meine Nummer ist null sieben neun, ${n.join(', ')}.`,answers:['079'+n.join(''),'079 '+n.join(' ')],hint:'same cyfry'}; }
  const g=rnd(1,30), n=rnd(1,9); return {label:'Przystanek i linia',text:`Nehmen Sie die Linie ${g} von Gleis ${n}.`,answers:[`${g} ${n}`],hint:'linia i tor, np. 11 3'};
}
/* 764 → siebenhundertvierundsechzig; inne teksty bez zmian */
function slownie(t){ if(!/^\d{1,6}$/.test(t)) return t; const E=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'], D=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
  const f=n=>n>=1000?f(Math.floor(n/1000))+'tausend'+f(n%1000):n>=100?E[Math.floor(n/100)]+'hundert'+f(n%100):n<20?E[n]:(n%10?E[n%10]+'und':'')+D[Math.floor(n/10)]; const n=+t; return n?f(n)+(n%100===1?'s':''):'null'; }
const vNumbers=()=>{
  quizRun({title:'Liczby ze słuchu',back:'start',items:[...Array(10)].map(numberTask),render:(box,x,end)=>{
    box.innerHTML=`<p class="prompt">${x.label}</p><div class="row"><button class="btn" data-say="${esc(x.text)}">▶ Jeszcze raz</button><button class="btn" data-say="${esc(x.text)}" data-slow="1">Wolno</button></div><input id="ni" inputmode="text" autocomplete="off" placeholder="${x.hint}"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
    speak(x.text); const i=$('#ni'); i.focus(); nieWiem(i,$('#go'));
    const norm=s=>s.trim().replace(',','.').replace(/\./g,':').replace(/[\s/]+/g,' ').replace(/^0/,'');
    const run=()=>{ if($('#go').disabled) return; $('#go').disabled=i.disabled=true; end(x.answers.some(a=>norm(a)===norm(i.value)),`<p>Poprawnie: <b>${esc(x.answers[0])}</b>${say(x.text)}${slownie(x.text)!==x.answers[0]?`<br><span class="muted">${esc(slownie(x.text))}</span>`:''}</p>`); };
    $('#go').onclick=run; i.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();run();} };
  }});
};

/* ====== słabe punkty i statystyki ====== */
const hardWords=()=>allWords().filter(w=>inPile(w) && S.srs[w.id]?.lapses>0 && S.srs[w.id].ivl<21).sort((a,b)=>S.srs[b.id].lapses-S.srs[a.id].lapses);
const vWeak=()=>{
  const hw=hardWords(), log=(S.log||[]).slice().reverse();
  const per=VOCAB.map(d=>{const ws=deckWords(d.id); return [d,ws.filter(w=>S.srs[w.id]).length,ws.length];}).filter(x=>x[1]).sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
  view.innerHTML=head('Słabe punkty','Rzeczy, które Ci uciekają.')+`
  <section class="card"><h2>Trudne słówka (${hw.length})</h2>${hw.length?`<div class="row"><a class="btn primary" href="#/fiszki/hard">Fiszki</a><a class="btn" href="#/cwicz/pisz/hard">Pisanie</a><a class="btn" href="#/cwicz/luki/hard">Luki</a></div><ul class="words">${hw.slice(0,15).map(wordRow).join('')}</ul>`:'<p class="muted">Jeszcze nic. Pojawią się po pierwszych „Nie wiem”.</p>'}</section>
  <section class="card"><h2>Ostatnie potknięcia w tłumaczeniach</h2>${log.length?`<button class="btn" id="copylog">Skopiuj do analizy przez Claude’a</button>${log.slice(0,20).map(x=>`<div class="errlog"><p>${esc(x.pl)}</p><p class="bad">${esc(x.you||'—')}</p><p class="ok">${esc(x.de)}</p></div>`).join('')}`:'<p class="muted">Pusto.</p>'}</section>
  <section class="card"><h2>Postęp w taliach</h2>${per.length?per.map(([d,k,n])=>`<a class="wtal" href="#/slowka/${d.id}"><b>${esc(d.name)}</b> <span class="muted">${k}/${n}</span><div class="bar"><i style="width:${k/n*100}%"></i></div></a>`).join(''):'<p class="muted">Zacznij od fiszek.</p>'}</section>`;
  const c=$('#copylog'); if(c) c.onclick=()=>copy('Przeanalizuj moje błędy w niemieckim, znajdź 3 powtarzające się wzorce i daj mi po 3 zdania do przećwiczenia każdego (bez pogrubień).\n\n'+log.slice(0,20).map(x=>`PL: ${x.pl}\nJa: ${x.you}\nWzorzec: ${x.de}`).join('\n\n'));
};

/* ====== wyszukiwarka wszystkiego ====== */
const vSearch=()=>{
  view.innerHTML=head('Szukaj','Po polsku lub niemiecku, w całej apce.')+'<input class="search" id="q" placeholder="np. klucz, Schlüssel"><ul class="words" id="res"></ul>';
  /* @@SZUKAJ: słówka z apki, potem słownik (js/paczka.js, „+” dodaje do Twoich), na końcu zdania */
  const slowa=allWords().filter(w=>w.de&&w.pl).map(w=>[w.de,w.pl,'słówko']), zdania=[...SENT.map(s=>[s.de[0],s.pl,'zdanie']),...PHRASES.flatMap(([,t])=>lines(t).map(([a,b])=>[a,b,'rozmówki'])),...SLANGS.map(s=>[s.de,s.pl,'slang']),...DLG.flatMap(d=>d.lines.map(l=>[l.de,l.pl,'dialog']))];
  const i=$('#q'), res=$('#res'); let zeSl=[]; i.focus();
  const goly=t=>fold(t).replace(/^(der|die|das|sich) /,''), rysuj=()=>{ const v=i.value.trim(), q=fold(v); if(q.length<2) return res.innerHTML='';
    /* całe słowo przed słowem w środku innego */
    const cale=([a,b])=>goly(a)===q||fold(b).split(/\s*[,;/]\s*/).includes(q)?0:1, szuk=(l,n)=>l.filter(([a,b])=>fold(a+' '+b).includes(q)).sort((a,b)=>cale(a)-cale(b)||a[0].length-b[0].length).slice(0,n);
    const pocz=b=>(' '+fold(b).replace(/[(),;/-]/g,' ')).includes(' '+q), w=szuk(slowa.filter(([a,b])=>fold(a).includes(q)||pocz(b)),12), z=szuk(zdania,28), mam=new Set(slowa.map(([a])=>a.toLowerCase()));
    zeSl=PACZKA.pelna?PACZKA.podpowiedz(v,8).map(x=>zPaczki(x,x.wpis||v)).filter(x=>x.pl&&!mam.has(x.de.toLowerCase())).slice(0,6):[];
    const wiersz=([a,b,k])=>`<li><div>${say(a)}<span><b class="${k==='słówko'?gender(a):''}">${tap(a)}</b> ${k==='słówko'?'':`<em class="tag">${k}</em>`}<br>${esc(b)}</span></div></li>`, grupa=(n,l)=>l.length?`<li class="poz"><h2>${n}</h2></li>`+l.join(''):'';
    res.innerHTML=grupa('W apce',w.map(wiersz))+grupa('Ze słownika',zeSl.map((x,k)=>`<li><div>${say(x.de)}<span><b class="${gender(x.de)}">${esc(x.de)}</b>${x.plural?` <em>mn. ${esc(x.plural)}</em>`:''}<br>${esc(x.pl)}</span></div><span class="acts"><button class="mini" data-dod="${k}" aria-label="Dodaj do słówek: ${esc(x.de)}" title="Dodaj do słówek">${svgIc('plus')}</button></span></li>`))+grupa('W zdaniach',z.map(wiersz))+(w.length||z.length||zeSl.length?'':'<li>Nic nie znalazłem.</li>')+`<li><a href="#/dodaj/${encodeURIComponent(v)}">Dodaj „${esc(v)}” do słówek</a></li>`; };
  i.oninput=rysuj; if(!PACZKA.pelna) PACZKA_PELNA().then(ok=>{ if(ok&&i.isConnected) rysuj(); });
  res.addEventListener('click',e=>{ const b=e.target.closest('[data-dod]'), x=b&&zeSl[b.dataset.dod]; if(!x) return; quickAdd(x.de,x.pl,'',x.plural,true); b.disabled=true; b.innerHTML='✓'; toast('Dodane do Twoich słówek'); });
};

/* ====== podpięcie do apki ====== */
Object.assign(ROUTES,{sym:vSim,mowienie:vTalk,sluchanie:vListen,liczby:vNumbers,slabe:vWeak,szukaj:vSearch});
on('render:start',()=>{
  if(!CHMURA.kod && Object.keys(S.srs).length>50 && Date.now()-(S.lastBackup||0)>7*DAY) {
    view.insertAdjacentHTML('beforeend','<button class="btn wide" id="bknow">Pobierz kopię</button>');
    $('#bknow').onclick=e=>{ downloadBackup(); e.target.remove(); toast('Kopia zapisana w pobranych plikach.'); }; }
});
on('render:settings',()=>{
  view.querySelector('.ph').insertAdjacentHTML('afterend',`<section class="card"><h2>Profil: ${esc(ME?.name||'')}</h2><div class="row"><button class="btn primary" id="out">Wyloguj / zmień osobę</button>${isAdmin()?'<button class="btn" id="delme">Usuń ten profil</button>':''}</div>${isAdmin()?'':'<p class="muted">Wyzerowanie albo usunięcie profilu: poproś Bartka.</p>'}</section>`);
  $('#out').onclick=logout;
  if(isAdmin()) $('#delme').onclick=async()=>{ if(!confirm('Usunąć profil „'+ME.name+'” razem z postępami'+(CHMURA.kod?', także z chmury':'')+'?')) return; try{ await CHMURA.usun(ME); }catch(e){ return toast(CHMURA.tekst(e)); } localStorage.removeItem(KEY); PROFILES=PROFILES.filter(p=>p.id!==ME.id); saveProfiles(); logout(); };
  $('#goal').closest('.card').insertAdjacentHTML('afterend',`<section class="card"><h2>Nowe słówka</h2><label>Ile naraz<input type="number" id="newN" min="3" max="50" value="${S.newN||10}"></label>
  <label>Porcja powtórek<select id="dueN">${[10,20,40,0].map(n=>`<option value="${n}" ${(S.dueN??20)===n?'selected':''}>${n||'wszystko'}</option>`).join('')}</select></label>
  <label>Na czym się skupić<select id="focus"><option value="">automatycznie (najpierw najprzydatniejsze)</option>${VOCAB.map(d=>`<option value="${d.id}" ${S.focus===d.id?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label></section>`);
  $('#dueN').onchange=e=>{S.dueN=+e.target.value;save();};
  $('#newN').onchange=e=>{S.newN=Math.min(50,Math.max(3,+e.target.value||10));save();};
  $('#focus').onchange=e=>{S.focus=e.target.value;save();};
});
new MutationObserver(()=>{ if(SES&&!$('#sbar')&&$('#view .ph')) sessionBar(); }).observe(view,{childList:true});
on('route',()=>{ stopPlay(); stopMedia(); $$('.big-show').forEach(x=>x.remove()); });
on('routed',sessionBar);
/* odświeżenie na ekranie skończonego etapu: od razu następny */
let pierwszy=true; on('routed',()=>{ if(pierwszy){ pierwszy=false; if(SES?.fin&&wEtapie()) sessionNext(); } });
