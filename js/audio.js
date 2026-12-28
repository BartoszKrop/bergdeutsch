'use strict';
/* ================= SŁUCHANIE I MÓWIENIE ================= */
(()=>{
const one=a=>a[Math.floor(Math.random()*a.length)];
const shortSentences=()=>[...SENT.map(s=>[s.de[0],s.pl]),...DLG.flatMap(d=>d.lines.map(l=>[l.de,l.pl]))].filter(([de])=>{const n=tokens(de).length; return n>=4&&n<=11;});

/* ---------- dyktando zdań ---------- */
function dictation(){
  const items=shuffle(shortSentences()).slice(0,8);
  quizRun({title:'Dyktando zdań',back:'mow',items,miss:([de,pl])=>({de,pl}),render:(box,[de,pl],end)=>{
    /* @@DYKTANDO-LUKI: domyślnie brakują dwa dłuższe słowa; „Całe zdanie” zostaje w przełączniku */
    const seg=()=>`<div class="seg dyk" role="group" aria-label="Ile wpisujesz">${[['','Dwa słowa'],['1','Całe zdanie']].map(([v,n])=>`<button type="button" data-dyk="${v}" class="${(S.dyktPelne?'1':'')===v?'on':''}">${n}</button>`).join('')}</div>`;
    const przelacz=()=>$$('[data-dyk]',box).forEach(x=>x.onclick=()=>{ S.dyktPelne=!!x.dataset.dyk; save(); rysuj(); });
    const rysuj=()=>{
      const slowa=de.split(/\s+/), goly=w=>w.replace(/[.,!?;:„“"…()]/g,''), dlugie=slowa.map((w,i)=>i).filter(i=>goly(slowa[i]).length>2).sort((a,b)=>goly(slowa[b]).length-goly(slowa[a]).length).slice(0,2);
      if(S.dyktPelne||dlugie.length<2) return pelne();
      box.innerHTML=seg()+`<p class="prompt">Uzupełnij, co słyszysz</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Jeszcze raz</button><button class="btn" data-say="${esc(de)}" data-slow="1">Wolno</button></div>
        <p class="luki" lang="de">${slowa.map((w,i)=>dlugie.includes(i)?`<input lang="de" data-luka="${i}" size="${goly(w).length+1}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Brakujące słowo">${esc(w.slice(goly(w).length+w.indexOf(goly(w))))}`:esc(w)).join(' ')}</p><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
      przelacz(); const pola=$$('[data-luka]',box); pola[0].focus({preventScroll:true});
      pola.forEach((p,k)=>p.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); if(k<pola.length-1&&!pola[k+1].value) pola[k+1].focus(); else $('#go').click(); } });
      $('#go').onclick=()=>{ if(pola.every(p=>!p.value.trim())) return pola[0].focus(); $('#go').disabled=true;
        const v=slowa.map((w,i)=>{ const p=pola.find(p=>+p.dataset.luka===i); return p?p.value.trim()+w.slice(goly(w).length+w.indexOf(goly(w))):w; }).join(' '); pola.forEach(p=>p.disabled=true);
        const ok=judge(v,[de]); end(ok,(ok===true?`<p class="model">${tap(de)} ${say(de)}</p>`:modelHTML(diff(v,de),v,de))+`<p class="muted">${esc(pl)}</p>`); };
    };
    const pelne=()=>{
    box.innerHTML=seg()+`<p class="prompt">Napisz, co słyszysz</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Jeszcze raz</button><button class="btn" data-say="${esc(de)}" data-slow="1">Wolno</button></div>
      <textarea id="ti" lang="de" rows="3" autocomplete="off" spellcheck="false" placeholder="Po niemiecku…" aria-label="Co słyszysz"></textarea><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
    przelacz(); $('#ti').focus({preventScroll:true}); $('#ti').onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); $('#go').click(); } }; nieWiem($('#ti'),$('#go'));
    $('#go').onclick=()=>{ const v=$('#ti').value; $('#go').disabled=$('#ti').disabled=true;
      const ok=judge(v,[de]); end(ok,(ok===true?`<p class="model">${tap(de)} ${say(de)}</p>`:modelHTML(diff(v,de),v,de))+`<p class="muted">${esc(pl)}</p>`); };
    };
    rysuj(); speak(de);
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
/* @@ODSLUCH: własne nagranie obok wzoru, w „Wymowie” i „Powtarzaniu”. Kasuje je MIK.porzuc() */
function odsluch(host,blob,de){
  host.innerHTML=MIK.audio(blob)+'<button class="btn" id="both">▶ Wzór, potem ja</button>'; const au=$('audio',host);
  $('#both',host).onclick=()=>{ au.pause(); stopSpeak(); say1(de,false,()=>{ if(au.isConnected){ au.currentTime=0; au.play().catch(()=>toast('Dotknij ▶ przy nagraniu.')); } }); };
}
/* telefon bywa, że nie umie naraz rozpoznawać mowy i nagrywać, tam nagranie ma osobny przycisk */
const osobno=()=>/iP(hone|ad|od)|Android/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const TABS=[['wymowa','Wymowa'],['shadow','Powtarzanie'],['pytania','Pytania']];
function speaking(tab='wymowa'){
  const frame=body=>{ view.innerHTML=head('Wymowa','Mów, porównuj, poprawiaj.','mow')+`<div class="seg">${TABS.map(([id,n])=>`<button data-tab="${id}" class="${id===tab?'on':''}">${n}</button>`).join('')}</div><div class="card">${body}</div>`;
    $$('[data-tab]').forEach(b=>b.onclick=()=>{ MIK.porzuc(); MIK.stop(); speaking(b.dataset.tab); }); };
  if(tab==='shadow'){
    const [de,pl]=one(shortSentences());
    frame(`<p class="prompt">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Wzór</button><button class="btn primary" id="rec">● Nagraj</button><button class="btn" id="next">Następne</button></div><div id="out"></div>`);
    speak(de); $('#next').onclick=()=>{ MIK.porzuc(); MIK.stop(); speaking(tab); };
    $('#rec').onclick=async()=>{ const b=$('#rec'), out=$('#out'); if(MIK.nagrywa) return MIK.zakoncz(); b.disabled=true; out.innerHTML='';
      try{ const ok=await MIK.nagraj(blob=>{ if(!b.isConnected) return; b.textContent='● Nagraj jeszcze raz'; b.classList.remove('slucham'); if(!blob.size){ out.innerHTML='<p class="note">Nagranie jest puste. Spróbuj jeszcze raz.</p>'; return; }
        odsluch(out,blob,de);
        track(1); }); if(ok){ b.textContent='■ Stop'; b.classList.add('slucham'); } }
      catch(e){ if(b.isConnected) out.innerHTML=`<p class="note">${MIK.blad(e)}</p>`; } b.disabled=false; };
    return;
  }
  if(tab==='pytania'){
    const [q,pl]=one(allQuestions());
    frame(`<p class="prompt">${esc(q)} ${say(q)}</p><p class="muted">${esc(pl)}</p><textarea id="ans" lang="de" rows="4" aria-label="Twoja odpowiedź"></textarea>
      <div class="row">${SR?'<button class="btn primary" id="mic">Odpowiedz głosem</button>':''}<button class="btn" id="send">Skopiuj do oceny</button><button class="btn" id="next">Następne</button></div>`);
    speak(q); $('#next').onclick=()=>{ MIK.porzuc(); MIK.stop(); speaking(tab); };
    const m=$('#mic'); if(m) m.onclick=()=>listen(t=>{ const a=$('#ans'); a.value=(a.value?a.value+' ':'')+t; track(2); },{dlugo:true});
    $('#send').onclick=()=>$('#ans').value.trim()?copy(`Oceń moją odpowiedź po niemiecku (small talk), popraw błędy i podaj, jak powiedziałby to native.\nPytanie: ${q}\nOdpowiedź: ${$('#ans').value}`):toast('Najpierw odpowiedz.');
    return;
  }
  const [de,pl]=one(shortSentences());
  frame(`<p class="prompt">${esc(de)}</p><p class="muted">${esc(pl)}</p><div class="row"><button class="btn" data-say="${esc(de)}">▶ Posłuchaj</button>${SR?'<button class="btn primary" id="mic">Powiedz</button>':''}${osobno()||!SR?'<button class="btn" id="rec">● Nagraj się</button>':''}<button class="btn" id="next">Następne</button></div>
    <div id="nagr"></div><div id="out">${SR?'':'<p class="note">Ta przeglądarka nie rozpoznaje mowy. Spróbuj w Chrome albo użyj zakładki „Powtarzanie”.</p>'}</div>`);
  $('#next').onclick=()=>{ MIK.porzuc(); MIK.stop(); speaking(tab); };
  const m=$('#mic'), rb=$('#rec'), nagr=$('#nagr'), gotowe=blob=>{ if(!nagr.isConnected) return; if(rb){ rb.textContent='● Nagraj się'; rb.classList.remove('slucham'); } if(blob.size) odsluch(nagr,blob,de); };
  if(m) m.onclick=()=>{ const sluchal=MIK.slucha;
    listen(t=>{ const r=score(t,de); logPron(r.pct); track(1); emit('answer',r.pct>=80);
      $('#out').innerHTML=`<p class="gain">${r.pct}%</p><p>${r.html}</p><p class="muted">Usłyszane: ${esc(t)}</p>`; },{pelne:t=>score(t,de).pct===100});
    if(rb) return; if(sluchal) return MIK.zakoncz();
    /* nagranie idzie obok rozpoznawania; gdy się nie uda, wynik i tak jest */
    nagr.innerHTML=''; MIK.nagraj(gotowe,true).then(ok=>{ if(!ok) return; if(!MIK.slucha) return MIK.porzuc(); const c=setInterval(()=>{ if(!MIK.slucha){ clearInterval(c); MIK.zakoncz(); } },300); }).catch(()=>{}); };
  if(rb) rb.onclick=async()=>{ if(MIK.nagrywa) return MIK.zakoncz(); rb.disabled=true; nagr.innerHTML='';
    try{ if(await MIK.nagraj(gotowe)){ rb.textContent='■ Stop'; rb.classList.add('slucham'); } }catch(e){ if(rb.isConnected) $('#out').innerHTML=`<p class="note">${MIK.blad(e)}</p>`; } rb.disabled=false; };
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
