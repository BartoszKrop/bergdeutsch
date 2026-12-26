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
let timer=null;
/* @@MOWIENIE-ZWROTY: pięć zwrotów do odhaczenia i podsumowanie po nagraniu (nic nie jest zapisywane) */
const ZWROTY=[['Meiner Meinung nach','Moim zdaniem'],['Zum Beispiel','Na przykład'],['Einerseits … andererseits','Z jednej strony … z drugiej'],['Das hängt davon ab','To zależy'],['Zusammenfassend','Podsumowując']];
const RUNDY=[90,60,40];
/* najdłuższa cisza w nagraniu, w sekundach; null, gdy przeglądarka nie umie go odczytać */
async function najdluzszaPauza(blob){
  try{ const C=window.AudioContext||window.webkitAudioContext, c=new C(), a=await c.decodeAudioData(await blob.arrayBuffer()), d=a.getChannelData(0), n=Math.round(a.sampleRate/10), g=[];
    for(let i=0;i+n<=d.length;i+=n){ let s=0; for(let j=i;j<i+n;j+=8) s+=d[j]*d[j]; g.push(Math.sqrt(s/(n/8))); }
    c.close(); if(!g.length) return null; const prog=[...g].sort((x,y)=>x-y)[Math.floor(g.length*.95)]*.15; let max=0,ile=0;
    g.forEach(v=>{ ile=v<prog?ile+1:0; max=Math.max(max,ile); }); return max/10; }catch(e){ return null; }
}
function podsumowanie(tekst,uzyte){
  const sl=tekst.split(/\s+/).filter(Boolean), m=' '+fold(tekst.replace(/[.,!?]/g,''))+' ';
  const moje=S.custom.filter(w=>w.de&&m.includes(' '+fold(w.de.replace(/^(der|die|das|sich) /,''))+' ')).map(w=>w.de);
  return `<ul class="podsum"><li>Zwroty: <b>${uzyte} z ${ZWROTY.length}</b></li>${sl.length?`<li>Słowa: <b>${sl.length}</b>, różnych ${new Set(sl.map(x=>x.toLowerCase())).size}</li><li>Twoje słówka w użyciu: <b>${moje.length?moje.slice(0,6).map(esc).join(', '):'żadne'}</b></li>`:''}<li id="pauza" hidden></li></ul>`;
}
/* głosu nie zapisujemy nigdzie: nagranie jest tylko w pamięci i znika przy wyjściu (MIK.porzuc). Dawne wersje trzymały monologi w tej bazie, więc ją kasujemy. */
try{ indexedDB.deleteDatabase('bergdeutsch-nagrania'); }catch(e){}
function stopMedia(){ clearInterval(timer); MIK.porzuc(); }
const vTalk=()=>{
  const topics=lines(TOPICS); let t=topics[Math.floor(Math.random()*topics.length)], len=60, runda=0;
  const sek=()=>len==='r'?RUNDY[runda]:len, zegar=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const draw=()=>{
    stopMedia();
    view.innerHTML=head('Mówienie','Mów cały czas, nawet z błędami.')+`
    <div class="card center"><p class="prompt">${esc(t[0])}</p><p class="muted">Na start: ${esc(t[1])}</p>
    <div class="seg">${[60,120,180].map(s=>`<button data-len="${s}" class="${s===len?'on':''}">${s/60} min</button>`).join('')}<button data-len="r" class="${len==='r'?'on':''}">3 rundy</button></div>
    ${len==='r'?`<p class="muted">Runda ${runda+1} z 3: ten sam temat, coraz krócej (90, 60, 40 s).</p>`:''}
    <ul class="zwroty" aria-label="Użyj tych zwrotów">${ZWROTY.map(([de,pl],i)=>`<li><button type="button" data-zw="${i}" aria-pressed="false"><span lang="de">${de}</span><small>${pl}</small></button></li>`).join('')}</ul>
    <p class="clock" id="clock">${zegar(sek())}</p>
    <div class="row center"><button class="btn primary" id="rec">● Start</button><button class="btn" id="other">Inny temat</button></div>
    <div id="out"></div></div>`;
    $$('[data-len]').forEach(b=>b.onclick=()=>{len=b.dataset.len==='r'?'r':+b.dataset.len;runda=0;draw();});
    $$('[data-zw]').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
    $('#other').onclick=()=>{runda=0;t=topics[Math.floor(Math.random()*topics.length)];draw();};
    $('#rec').onclick=start;
  };
  const start=async()=>{
    const btn=$('#rec'), out=$('#out'); let nagrywa=false;
    stopMedia(); out.innerHTML=''; btn.disabled=true;
    let tekst=''; const uzyj=()=>$$('[data-zw][aria-pressed=true]').length;
    /* rozpoznawanie obok nagrywania działa na komputerze; na telefonie zwroty odhacza się dotknięciem */
    if(SR&&!/Android|iPhone|iPad/.test(navigator.userAgent)) MIK.listen(x=>{ tekst+=' '+x; const m=fold(tekst); ZWROTY.forEach(([de],i)=>{ if(de.split(' … ').every(c=>m.includes(fold(c)))) $(`[data-zw="${i}"]`)?.setAttribute('aria-pressed','true'); }); },{btn:null,dlugo:true});
    /* po nagraniu można od razu nagrać jeszcze raz, bez zmiany tematu */
    const gotowe=html=>{ clearInterval(timer); if(!btn.isConnected) return; MIK.stop(); out.innerHTML=html+podsumowanie(tekst,uzyj())+(len==='r'&&runda<2?`<button class="btn" id="runda">Runda ${runda+2}: ${RUNDY[runda+1]} s</button>`:'')+'<button class="btn primary" id="ok">Zaliczone</button>'; btn.textContent='● Jeszcze raz';
      if($('#runda')) $('#runda').onclick=()=>{ runda++; draw(); }; btn.disabled=false; btn.onclick=start;
      $('#ok').onclick=()=>{ track(5); SES?sessionNext():draw(); }; };
    try{ nagrywa=await MIK.nagraj(blob=>{ if(!btn.isConnected) return; if(!blob.size) return gotowe('<p class="note">Nagranie jest puste. Spróbuj jeszcze raz.</p>');
      gotowe(MIK.audio(blob)+'<p class="muted">Nagranie nie jest nigdzie zapisywane. Zniknie, gdy stąd wyjdziesz.</p>');
      najdluzszaPauza(blob).then(p=>{ const li=$('#pauza'); if(li&&p!=null){ li.hidden=false; li.innerHTML=`Najdłuższa przerwa: <b>${p.toFixed(1).replace('.',',')} s</b>`; } }); },true); if(!nagrywa) return; }
    catch(e){ if(!btn.isConnected) return; out.innerHTML=`<p class="note">${MIK.blad(e)} Licznik i tak działa.</p>`; }
    let left=sek(); const licz=()=>{ const c=$('#clock'); if(c) c.textContent=zegar(left); return c; };
    licz(); btn.disabled=false; btn.textContent='■ Stop';
    const finish=()=>{ clearInterval(timer); btn.disabled=true; nagrywa?MIK.zakoncz():gotowe(''); };
    btn.onclick=finish;
    timer=setInterval(()=>{ left--; if(!licz()) return stopMedia(); if(left<=0) finish(); },1000);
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
  view.innerHTML=head('Słuchanie','Polski, pauza, potem niemiecki dwa razy.')+`
  <div class="card center" id="now" aria-live="polite"><p class="muted">Naciśnij start. Możesz schować telefon.</p></div>
  <div class="odtw"><button type="button" class="btn" id="wstecz" aria-label="Poprzedni">⏮</button><button class="btn primary" id="go">▶ Start</button><button type="button" class="btn" id="dalej" aria-label="Następny">⏭</button></div>
  <div class="row center"><button class="btn" id="st">■ Stop</button></div>
  <details class="card"><summary>Ustawienia słuchania</summary><label>Co odtwarzać<select id="src"><option value="phr">Rozmówki</option><option value="my">Moje słówka</option>${S.folders.map(f=>`<option value="f:${f.id}">${esc(f.n)}</option>`).join('')}<option value="hard">Trudne słówka</option><option value="sent">Zdania</option>${VOCAB.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
  <label>Pauza na odpowiedź (s)<input type="range" id="gap" min="2" max="10" value="4"></label><p class="muted">Na części telefonów, zwłaszcza iPhonie, wygaszenie ekranu może przerwać czytanie.</p></details>`;
  const items=v=> v==='phr'?PHRASES.flatMap(([,t])=>lines(t)) : v==='sent'?SENT.map(s=>[s.de[0],s.pl]) : deckWords(v).filter(w=>w.de&&w.pl).map(w=>[w.de,w.pl]);
  let kol=[], gdzie=0;
  $('#st').onclick=()=>stopPlay();
  $('#wstecz').onclick=()=>kol.length&&graj(Math.max(0,gdzie-1)); $('#dalej').onclick=()=>kol.length&&graj(gdzie+1);
  $('#go').onclick=()=>{ kol=shuffle(items($('#src').value)); if(!kol.length) return toast('Ta lista jest pusta.'); graj(0); };
  const graj=async start=>{
    stopPlay(); stopSpeak(); const q=kol;
    const me=play={t:null,lock:null,audio:mediaControls()};
    navigator.wakeLock?.request('screen').then(l=>{ if(play===me) me.lock=l; else l.release(); }).catch(()=>{});
    const talk=(text,lang,then)=>say1(text,false,()=>{ if(play===me) then(); },lang);
    const wait=(ms,f)=>me.t=setTimeout(()=>{ if(play===me) f(); },ms);
    const next=i=>{ if(!$('#now')) return stopPlay(); gdzie=i; const [de,pl]=q[i%q.length];
      $('#now').innerHTML=`<p class="prompt">${esc(pl)}</p><p class="model muted">…</p>`;
      talk(pl,'pl-PL',()=>wait($('#gap').value*1000,()=>{ $('#now .model').textContent=de; talk(de,'de-DE',()=>wait(1500,()=>talk(de,'de-DE',()=>wait(1200,()=>{track(1);next(i+1);})))); })); };
    next(start);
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
