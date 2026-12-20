'use strict';
/* Szybkie dodawanie słówek (#/dodaj).
   1) wpisujesz słówko → Enter → zapisane od razu, kursor zostaje w polu, tłumaczenie dociąga się w tle (własne słówka apki, potem MyMemory);
   2) wklejasz zestaw (np. z Quizleta) z wybranym separatorem i kolejnością (DE→PL albo PL→DE).
   Każde słówko dostaje znacznik u:1 („do weryfikacji”). Znacznik jedzie do repozytorium (data/shared/materialy.json), skąd można
   poprawić rodzajnik i tłumaczenie; po poprawce apka podmienia słówko u Ciebie (pole „was” = pisownia sprzed poprawki). */
(()=>{
  const cache={}; let queue=[], busy=false; const recent=[];
  const own=t=>{ const f=fold(t); const w=(typeof allWords==='function'?allWords():[]).find(w=>w.pl&&(fold(w.de.replace(/^(der|die|das) /i,''))===f||fold(w.de)===f)&&!w.u); return w?w.pl:''; };
  async function remote(t){
    if(cache[t]) return cache[t];
    const r=await fetch('https://api.mymemory.translated.net/get?langpair=de|pl&q='+encodeURIComponent(t));
    const j=await r.json(); let out=(j.responseData&&j.responseData.translatedText||'').trim();
    if(!out||/MYMEMORY WARNING|QUERY LENGTH/i.test(out)) throw 0;
    return cache[t]=out;
  }
  /* rzeczownik zostaje z wielkiej litery, reszta jak wpisano; tłumaczenie z małej, jeśli wpisano małą */
  const fit=(de,pl)=>{ const bare=de.replace(/^(der|die|das)\s+/i,''); return /^[A-ZÄÖÜ]/.test(bare)?pl:pl.charAt(0).toLowerCase()+pl.slice(1); };
  const find=de=>S.custom.find(w=>fold(w.de)===fold(de));
  function addWord(de,pl){
    de=de.trim(); pl=(pl||'').trim(); if(!de) return null;
    const ex=find(de); if(ex&&ex.pl&&!pl) return {w:ex,dup:true};
    const k=!ex&&typeof lookup==='function'&&lookup(de); if(k){ addCustom(k.de,k.pl); return {w:find(k.de)||{de:k.de,pl:k.pl},dup:true}; }
    addCustom(de,pl); const w=find(de); if(w&&!w.pl) w.pl=''; if(w) w.u=1; save();
    return {w,dup:false};
  }
  function pump(){
    if(busy) return; const job=queue.shift(); if(!job) return; busy=true;
    (async()=>{
      let tr=own(job.de), src=tr?'z Twoich słówek':'';
      try{ if(!tr){ tr=await remote(job.de.replace(/^(der|die|das)\s+/i,'')); src='maszynowo'; } }catch(e){ tr=''; }
      if(tr){ tr=fit(job.de,tr); job.w.pl=tr; save(); job.row.pl=tr; job.row.src=src; } else { job.row.src='brak tłumaczenia'; }
      job.row.done=true; draw(); busy=false; if(queue.length) setTimeout(pump,350); else window.syncPush&&syncPush();
    })();
  }
  function enqueue(de,pl){
    const r=addWord(de,pl); if(!r) return false;
    const row={de:r.w.de,pl:r.w.pl||'',src:r.dup?'już było':(pl?'wpisane ręcznie':'tłumaczę…'),done:r.dup||!!pl};
    recent.unshift(row); if(recent.length>40) recent.pop();
    if(!r.dup&&!pl){ queue.push({de:r.w.de,w:r.w,row}); pump(); } else window.syncPush&&syncPush();
    return true;
  }
  const rowHtml=r=>`<li class="word"><b lang="de">${esc(r.de)}</b> <span class="muted">→</span> ${r.pl?esc(r.pl):'<span class="muted">…</span>'} <small class="muted">· ${esc(r.src)}${r.done&&r.src!=='już było'?' · do weryfikacji':''}</small></li>`;
  function draw(){ const ul=$('#dlist'); if(ul) ul.innerHTML=recent.map(rowHtml).join('')||'<li class="muted">Nic jeszcze nie dodano w tej sesji.</li>';
    const n=S.custom.filter(w=>w.u).length, c=$('#dcnt'); if(c) c.textContent=n; }
  const SEPS={tab:/\t/,semi:/\s*;\s*/,eq:/\s*=\s*/,dash:/\s+[–-]\s+/};
  function page(){
    view.innerHTML=head('Dodaj słówka','Wpisz słówko i Enter. Zapisze się od razu, a Ty piszesz następne.','slowka')+
      `<form class="card" id="dform" autocomplete="off"><label>Słówko po niemiecku (najlepiej z rodzajnikiem, np. das Velo)<input id="dde" lang="de" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="np. die Seilbahn"></label>
        <p class="muted">Tłumaczenie dociąga się samo (tłumaczenie maszynowe, bez weryfikacji). Słówka z flagą „do weryfikacji”: <b id="dcnt">0</b>. Sprawdzę je i poprawię rodzajnik oraz tłumaczenie.</p></form>
      <ul class="words" id="dlist"></ul>
      <section class="card"><h2>Wklej cały zestaw</h2><p class="muted">Jedna para w linii. Wybierz, czym jest rozdzielona i która strona jest niemiecka.</p>
        <div class="row"><label>Separator<select id="dsep"><option value="tab">tabulator (Quizlet, Excel)</option><option value="semi">średnik ;</option><option value="eq">znak =</option><option value="dash">myślnik -</option></select></label>
        <label>Kolejność<select id="dord"><option value="de">niemiecki → polski</option><option value="pl">polski → niemiecki</option></select></label></div>
        <textarea id="dbulk" rows="6" placeholder="jedna para w linii"></textarea><button class="btn primary" id="dgo" type="button">Dodaj zestaw</button></section>`;
    const inp=$('#dde'); inp.focus();
    $('#dform').onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v) return; enqueue(v); inp.value=''; inp.focus(); draw(); };
    $('#dgo').onclick=()=>{ const sep=SEPS[$('#dsep').value], pl1=$('#dord').value==='pl'; let n=0,t=0;
      $('#dbulk').value.split('\n').forEach(l=>{ if(!l.trim()) return; t++; const [a,b]=l.split(sep).map(x=>(x||'').trim()); const de=pl1?b:a, pl=pl1?a:b; if(de&&enqueue(de,pl||'')) n++; });
      $('#dbulk').value=''; toast(n?`Dodano ${n} z ${t}`:'Nie rozpoznałem separatora'); draw(); };
    draw();
  }
  /* eksport dla dotknięcia słowa w tekście (js/slowo.js) */
  window.wordMeaning=async form=>{ const t=own(form); if(t) return {pl:t,src:'z Twoich słówek'}; try{ return {pl:fit(form,await remote(form)),src:'tłumaczenie maszynowe'}; }catch(e){ return {pl:'',src:''}; } };
  window.quickAdd=(de,pl,ex='')=>{ const had=find(de); if(had) return {w:had,dup:true}; const known=typeof lookup==='function'&&lookup(de);
    if(known){ addCustom(known.de,known.pl,ex); return {w:find(known.de)||known,dup:false,known:true}; }
    addCustom(de,pl||'',ex); const w=find(de); if(w){ w.u=1; save(); } window.syncPush&&syncPush(); return {w,dup:false}; };
  ROUTES.dodaj=page;
})();
