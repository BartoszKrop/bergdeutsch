'use strict';
/* ================= SŁUCHANIE I MÓWIENIE ================= */
(()=>{
const one=a=>a[Math.floor(Math.random()*a.length)];
const shortSentences=()=>[...SENT.map(s=>[s.de[0],s.pl]),...DLG.flatMap(d=>d.lines.map(l=>[l.de,l.pl]))].filter(([de])=>{const n=tokens(de).length; return n>=4&&n<=11;});

/* ---------- dyktando zdań ---------- */
function dictation(){
  const items=shuffle(shortSentences()).slice(0,8);
  quizRun({title:'Dyktando zdań',back:'mow',items,render:(box,[de,pl],end)=>{
    box.innerHTML=`<div class="row"><button class="btn primary" data-say="${esc(de)}">▶ Normalnie</button><button class="btn" data-say="${esc(de)}" data-slow="1">Wolno</button></div>
      <textarea id="ti" lang="de" rows="3" autocomplete="off" spellcheck="false" aria-label="Co słyszysz"></textarea><button class="btn primary" id="go">Sprawdź</button>`;
    speak(de);
    $('#go').onclick=()=>{ const v=$('#ti').value; $('#go').disabled=$('#ti').disabled=true;
      end(judge(v,[de]),`<p>${diff(v,de)}</p><p class="model">${esc(de)}</p><p class="muted">${esc(pl)}</p>`); };
  }});
}

/* ---------- rozumienie dialogu bez tekstu ---------- */
function readAloud(lines_,){ if(!('speechSynthesis' in window)) return toast('Ta przeglądarka nie czyta na głos.');
  speechSynthesis.cancel(); lines_.forEach(l=>{ const u=new SpeechSynthesisUtterance(l.de); u.lang='de-DE'; u.rate=S.rate; u.pitch=l.who==='Du'?0.9:1.15; const v=germanVoice(); if(v) u.voice=v; speechSynthesis.speak(u); }); }
function comprehension(id){
  const d=DLG.find(x=>x.id===id);
  if(!d||!DIALOG_Q[id]){
    view.innerHTML=head('O czym była rozmowa','Słuchasz bez tekstu, potem trzy pytania.','mow')+`<div class="grid">${DLG.filter(x=>DIALOG_Q[x.id]).map(x=>tile('#/rozumienie/'+x.id,x.title,x.where)).join('')}</div>`; return; }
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
let recorder=null;
const stopRec=()=>{ if(recorder&&recorder.state!=='inactive') recorder.stop(); recorder=null; };
on('route',stopRec);
async function record(onDone){
  const stream=await navigator.mediaDevices.getUserMedia({audio:true}), chunks=[];
  recorder=new MediaRecorder(stream); recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.onstop=()=>{ stream.getTracks().forEach(t=>t.stop()); onDone(new Blob(chunks,{type:chunks[0]?.type})); };
  recorder.start();
}
const TABS=[['wymowa','Wymowa'],['shadow','Powtarzanie'],['pytania','Pytania']];
function speaking(tab='wymowa'){
  const frame=body=>{ view.innerHTML=head('Wymowa','Mów, porównuj, poprawiaj.','mow')+`<div class="seg">${TABS.map(([id,n])=>`<button data-tab="${id}" class="${id===tab?'on':''}">${n}</button>`).join('')}</div><div class="card">${body}</div>`;
    $$('[data-tab]').forEach(b=>b.onclick=()=>speaking(b.dataset.tab)); };
  if(tab==='shadow'){
    const [de,pl]=one(shortSentences());
    frame(`<p class="prompt">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Wzór</button><button class="btn primary" id="rec">● Nagraj</button><button class="btn" id="next">Następne</button></div><div id="out"></div>`);
    speak(de); $('#next').onclick=()=>speaking(tab);
    $('#rec').onclick=async()=>{ const b=$('#rec'); if(recorder) return stopRec();
      try{ await record(blob=>{ if(!b.isConnected) return; b.textContent='● Nagraj';
        const url=URL.createObjectURL(blob); $('#out').innerHTML=`<audio controls src="${url}"></audio><button class="btn" id="both">▶ Wzór, potem ja</button>`;
        $('#both').onclick=()=>{ const u=new SpeechSynthesisUtterance(de); u.lang='de-DE'; u.rate=S.rate; u.onend=()=>new Audio(url).play(); speechSynthesis.cancel(); speechSynthesis.speak(u); };
        track(1); }); b.textContent='■ Stop'; }
      catch(e){ $('#out').innerHTML='<p class="note">Brak dostępu do mikrofonu.</p>'; } };
    return;
  }
  if(tab==='pytania'){
    const [q,pl]=one(lines(QUESTIONS));
    frame(`<p class="prompt">${esc(q)} ${say(q)}</p><p class="muted">${esc(pl)}</p><textarea id="ans" lang="de" rows="4" aria-label="Twoja odpowiedź"></textarea>
      <div class="row">${SR?'<button class="btn primary" id="mic">Odpowiedz głosem</button>':''}<button class="btn" id="send">Skopiuj do oceny</button><button class="btn" id="next">Następne</button></div>`);
    speak(q); $('#next').onclick=()=>speaking(tab);
    const m=$('#mic'); if(m) m.onclick=()=>listen(t=>{ const a=$('#ans'); a.value=(a.value?a.value+' ':'')+t; track(2); });
    $('#send').onclick=()=>$('#ans').value.trim()?copy(`Oceń moją odpowiedź po niemiecku (small talk), popraw błędy i podaj, jak powiedziałby to native.\nPytanie: ${q}\nOdpowiedź: ${$('#ans').value}`):toast('Najpierw odpowiedz.');
    return;
  }
  const [de,pl]=one(shortSentences());
  frame(`<p class="prompt">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Posłuchaj</button>${SR?'<button class="btn primary" id="mic">Powiedz</button>':''}<button class="btn" id="next">Następne</button></div>
    <div id="out">${SR?'':'<p class="note">Ta przeglądarka nie rozpoznaje mowy. Spróbuj w Chrome albo użyj zakładki „Powtarzanie”.</p>'}</div>`);
  $('#next').onclick=()=>speaking(tab);
  const m=$('#mic'); if(m) m.onclick=()=>listen(t=>{ const r=score(t,de); logPron(r.pct); track(1); emit('answer',r.pct>=80);
    $('#out').innerHTML=`<p class="gain">${r.pct}%</p><p>${r.html}</p><p class="muted">Usłyszane: ${esc(t)}</p>`; });
}

/* historia wymowy w Wynikach */
on('routed',name=>{
  if(name!=='wyniki') return;
  const days=Object.entries(S.pron||{}).sort().slice(-14);
  view.insertAdjacentHTML('beforeend',`<section class="card"><h2>Wymowa</h2>${days.length?`<div class="bars">${days.map(([d,[s,n]])=>`<div title="${d}"><span>${Math.round(s/n)}</span><i style="height:${s/n}%"></i>${+d.slice(8)}</div>`).join('')}</div><p class="muted">Średni procent rozpoznanych słów, ostatnie dni ćwiczeń.</p>`:'<p class="muted">Jeszcze nic. Zacznij w „Mów → Wymowa”.</p>'}</section>`);
});

/* tempo mowy rośnie po dobrych odpowiedziach w ćwiczeniach ze słuchu */
on('answer',ok=>{
  const r=location.hash.slice(2).split('/')[0];
  if(S.autoRate===false || !['dyktando','liczby','rozumienie'].includes(r)) return;
  S.rate=Math.round(Math.min(1.2,Math.max(0.7,S.rate+(ok?0.02:-0.03)))*100)/100; save();
});

Object.assign(ROUTES,{dyktando:dictation,rozumienie:comprehension,wymowa:speaking});
})();
