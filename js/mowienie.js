'use strict';
/* rozmówki, symulacje, nagrywanie, słuchanie bez patrzenia, liczby */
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
