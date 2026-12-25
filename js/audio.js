'use strict';
/* ================= SŁUCHANIE I MÓWIENIE ================= */
(()=>{
const one=a=>a[Math.floor(Math.random()*a.length)];
const shortSentences=()=>[...SENT.map(s=>[s.de[0],s.pl]),...DLG.flatMap(d=>d.lines.map(l=>[l.de,l.pl]))].filter(([de])=>{const n=tokens(de).length; return n>=4&&n<=11;});

/* ---------- dyktando zdań ---------- */
function dictation(){
  const items=shuffle(shortSentences()).slice(0,8);
  quizRun({title:'Dyktando zdań',back:'mow',items,miss:([de,pl])=>({de,pl}),render:(box,[de,pl],end)=>{
    box.innerHTML=`<p class="prompt">Napisz, co słyszysz</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Jeszcze raz</button><button class="btn" data-say="${esc(de)}" data-slow="1">Wolno</button></div>
      <textarea id="ti" lang="de" rows="3" autocomplete="off" spellcheck="false" placeholder="Po niemiecku…" aria-label="Co słyszysz"></textarea><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
    speak(de); $('#ti').focus({preventScroll:true}); $('#ti').onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); $('#go').click(); } }; nieWiem($('#ti'),$('#go'));
    $('#go').onclick=()=>{ const v=$('#ti').value; $('#go').disabled=$('#ti').disabled=true;
      const ok=judge(v,[de]); end(ok,(ok===true?`<p class="model">${tap(de)} ${say(de)}</p>`:modelHTML(diff(v,de),v,de))+`<p class="muted">${esc(pl)}</p>`); };
  }});
}

/* ---------- rozumienie dialogu bez tekstu ---------- */
function readAloud(lines_){ speakSeq(lines_); }
function comprehension(id){
  const d=DLG.find(x=>x.id===id);
  if(!d||!DIALOG_Q[id]){
    view.innerHTML=head('O czym była rozmowa','Słuchasz bez tekstu, potem trzy pytania.','mow')+`<div class="list">${DLG.filter(x=>DIALOG_Q[x.id]).map(x=>tile('#/rozumienie/'+x.id,x.title,x.where)).join('')}</div>`; return; }
  quizRun({title:d.title,back:'rozumienie',items:DIALOG_Q[id],render:(box,row,end)=>{
    const [q,right,...wrong]=row.split('|');
    choice(box,`<div class="row"><button class="btn" id="again">▶ Odtwórz rozmowę</button></div><p class="prompt">${esc(q)}</p>`,[right,...wrong],right,end);
    $('#again').onclick=()=>readAloud(d.lines);
    if(row===DIALOG_Q[id][0]) readAloud(d.lines);
  }});
}

/* ---------- wymowa, shadowing, pytania ---------- */
const score=(said,model)=>{ const a=tokens(said).map(fold), b=tokens(model); const pool=[...a];
  const marks=b.map(w=>{ const i=pool.indexOf(fold(w)); if(i<0) return false; pool.splice(i,1); return true; });
  return {pct:Math.round(marks.filter(Boolean).length/b.length*100), html:b.map((w,i)=>`<span class="${marks[i]?'ok':'bad'}">${esc(w)}</span>`).join(' ')}; };
const logPron=p=>{ const d=(S.pron ||= {}), k=today(), [sum,n]=d[k]||[0,0]; d[k]=[sum+p,n+1]; save(); };
let recorder=null, proba=0;
const stopRec=()=>{ proba++; if(recorder&&recorder.state!=='inactive') recorder.stop(); recorder=null; };
on('route',stopRec);
/* zwraca false, gdy w czasie pytania o zgodę ktoś wyszedł z ekranu: mikrofon od razu się wyłącza */
async function record(onDone,obok=false){
  const nr=++proba, stream=await MIK.strumien(obok), chunks=[], zamknij=()=>stream.getTracks().forEach(t=>t.stop());
  if(nr!==proba){ zamknij(); return false; }
  try{ const r=recorder=new MediaRecorder(stream); r.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
    r.onstop=()=>{ zamknij(); if(recorder===r) recorder=null; onDone(new Blob(chunks,{type:chunks[0]?.type||r.mimeType})); }; r.start(); }
  catch(e){ zamknij(); recorder=null; throw e; }
  return true;
}
/* @@ODSLUCH: własne nagranie obok wzoru. Jest tylko w pamięci: następne zdanie, nowe nagranie albo wyjście z ekranu je kasuje */
let naUrl='', naAudio=null; const skasuj=()=>{ naAudio?.pause(); naAudio=null; if(naUrl) URL.revokeObjectURL(naUrl); naUrl=''; $('.nagr')?.remove(); };
on('route',skasuj);
function odsluch(host,blob,de){
  skasuj(); if(!host) return; naUrl=URL.createObjectURL(blob); const au=naAudio=new Audio(naUrl), graj=()=>{ stopSpeak(); au.currentTime=0; au.play().catch(()=>toast('Dotknij jeszcze raz.')); };
  host.insertAdjacentHTML('beforeend','<div class="nagr"><button class="btn" id="ja">▶ Ja</button><button class="btn" id="both">▶ Wzór, potem ja</button></div>');
  $('#ja').onclick=graj; $('#both').onclick=()=>{ au.pause(); stopSpeak(); say1(de,false,()=>{ if(naAudio===au) graj(); }); };
}
/* iPhone nie umie naraz rozpoznawać mowy i nagrywać, tam nagranie jest osobnym przyciskiem */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const TABS=[['wymowa','Wymowa'],['shadow','Powtarzanie'],['pytania','Pytania']];
function speaking(tab='wymowa'){
  const frame=body=>{ view.innerHTML=head('Wymowa','Mów, porównuj, poprawiaj.','mow')+`<div class="seg">${TABS.map(([id,n])=>`<button data-tab="${id}" class="${id===tab?'on':''}">${n}</button>`).join('')}</div><div class="card">${body}</div>`;
    $$('[data-tab]').forEach(b=>b.onclick=()=>{ stopRec(); skasuj(); MIK.stop(); speaking(b.dataset.tab); }); };
  if(tab==='shadow'){
    const [de,pl]=one(shortSentences());
    frame(`<p class="prompt">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Wzór</button><button class="btn primary" id="rec">● Nagraj</button><button class="btn" id="next">Następne</button></div><div id="out"></div>`);
    speak(de); $('#next').onclick=()=>{ stopRec(); skasuj(); MIK.stop(); speaking(tab); };
    $('#rec').onclick=async()=>{ const b=$('#rec'); if(recorder) return stopRec(); b.disabled=true;
      try{ const ok=await record(blob=>{ if(!b.isConnected) return; b.textContent='● Nagraj'; b.classList.remove('slucham'); if(!blob.size){ $('#out').innerHTML='<p class="note">Nagranie jest puste. Spróbuj jeszcze raz.</p>'; return; }
        odsluch($('#out'),blob,de);
        track(1); }); if(ok){ b.textContent='■ Stop'; b.classList.add('slucham'); } }
      catch(e){ if(b.isConnected) $('#out').innerHTML=`<p class="note">${MIK.blad(e)}</p>`; } b.disabled=false; };
    return;
  }
  if(tab==='pytania'){
    const [q,pl]=one(allQuestions());
    frame(`<p class="prompt">${esc(q)} ${say(q)}</p><p class="muted">${esc(pl)}</p><textarea id="ans" lang="de" rows="4" aria-label="Twoja odpowiedź"></textarea>
      <div class="row">${SR?'<button class="btn primary" id="mic">Odpowiedz głosem</button>':''}<button class="btn" id="send">Skopiuj do oceny</button><button class="btn" id="next">Następne</button></div>`);
    speak(q); $('#next').onclick=()=>{ stopRec(); skasuj(); MIK.stop(); speaking(tab); };
    const m=$('#mic'); if(m) m.onclick=()=>listen(t=>{ const a=$('#ans'); a.value=(a.value?a.value+' ':'')+t; track(2); },{dlugo:true});
    $('#send').onclick=()=>$('#ans').value.trim()?copy(`Oceń moją odpowiedź po niemiecku (small talk), popraw błędy i podaj, jak powiedziałby to native.\nPytanie: ${q}\nOdpowiedź: ${$('#ans').value}`):toast('Najpierw odpowiedz.');
    return;
  }
  const [de,pl]=one(shortSentences());
  frame(`<p class="prompt">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Posłuchaj</button>${SR?'<button class="btn primary" id="mic">Powiedz</button>':''}${IOS||!SR?'<button class="btn" id="rec">● Nagraj się</button>':''}<button class="btn" id="next">Następne</button></div>
    <div id="nagr"></div><div id="out">${SR?'':'<p class="note">Ta przeglądarka nie rozpoznaje mowy. Spróbuj w Chrome albo użyj zakładki „Powtarzanie”.</p>'}</div>`);
  $('#next').onclick=()=>{ stopRec(); skasuj(); MIK.stop(); speaking(tab); };
  const m=$('#mic'), rb=$('#rec'), gotowe=blob=>{ if(rb){ rb.textContent='● Nagraj się'; rb.classList.remove('slucham'); } if(view.contains(m||rb)&&blob.size) odsluch($('#nagr'),blob,de); };
  if(m) m.onclick=()=>{ const sluchal=MIK.slucha; if(sluchal) stopRec();
    listen(t=>{ const r=score(t,de); logPron(r.pct); track(1); emit('answer',r.pct>=80);
      $('#out').innerHTML=`<p class="gain">${r.pct}%</p><p>${r.html}</p><p class="muted">Usłyszane: ${esc(t)}</p>`; stopRec(); });
    /* nagranie idzie obok rozpoznawania; gdy się nie uda, wynik i tak jest */
    if(!IOS&&!sluchal){ skasuj(); let zdazyl=false; record(b=>zdazyl&&gotowe(b),true).then(ok=>{ if(!ok) return; zdazyl=MIK.slucha; const c=setInterval(()=>{ if(!MIK.slucha){ clearInterval(c); stopRec(); } },300); }).catch(()=>{}); } };
  if(rb) rb.onclick=async()=>{ if(recorder) return stopRec(); rb.disabled=true; skasuj();
    try{ if(await record(gotowe)){ rb.textContent='■ Stop'; rb.classList.add('slucham'); } }catch(e){ if(rb.isConnected) $('#out').innerHTML=`<p class="note">${MIK.blad(e)}</p>`; } rb.disabled=false; };
}

/* historia wymowy w Wynikach */
on('routed',name=>{
  if(name!=='wyniki') return;
  const days=Object.entries(S.pron||{}).sort().slice(-14);
  if(!days.length) return;
  view.insertAdjacentHTML('beforeend',`<section class="card"><h2>Wymowa</h2>${`<div class="bars">${days.map(([d,[s,n]])=>`<div title="${d}"><span>${Math.round(s/n)}</span><i style="height:${s/n}%"></i>${+d.slice(8)}</div>`).join('')}</div><p class="muted">Średni procent rozpoznanych słów, ostatnie dni ćwiczeń.</p>`}</section>`);
});

/* tempo mowy rośnie po dobrych odpowiedziach w ćwiczeniach ze słuchu */
on('answer',ok=>{
  const r=location.hash.slice(2).split('/')[0];
  if(S.autoRate===false || !['dyktando','liczby','rozumienie'].includes(r)) return;
  S.rate=Math.round(Math.min(1.2,Math.max(0.7,S.rate+(ok?0.02:-0.03)))*100)/100; save();
});

Object.assign(ROUTES,{dyktando:dictation,rozumienie:comprehension,wymowa:speaking});
})();
