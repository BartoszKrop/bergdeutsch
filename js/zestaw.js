'use strict';
/* Gramatyka: „oczywiste” zwijane sekcje, własny zestaw zagadnień (powtórka, zadania, PDF) i pogrubione końcówki w odmianie.
   Zadania powstają ze zdań: przykłady z kompendium (słowa w ** **)   (słowa w ** **). */
(()=>{
  const CH=window.CHAPTERS;
  const hide=()=>S.gHide||(S.gHide={}), set=()=>S.gSet||(S.gSet={});
  const secKey=(ch,title)=>ch.id+':'+(title||'');

  /* ---------- „oczywiste”: sekcja zwija się do samego tytułu, stan jest zapamiętany ---------- */
  function decorate(ch){
    $$('article.komp > section').forEach(sec=>{
      const h=$('h2',sec); if(!h) return; const key=secKey(ch,h.textContent);
      const bar=document.createElement('div'); bar.className='sech'; h.replaceWith(bar); bar.append(h);
      const b=document.createElement('button'); b.className='mini obv'; b.type='button'; bar.append(b);
      const paint=()=>{ const off=!!hide()[key]; sec.classList.toggle('gmin',off); b.textContent=off?'pokaż':'oczywiste'; b.title=off?'Rozwiń z powrotem':'Zwiń: to jest dla mnie oczywiste'; };
      b.onclick=()=>{ if(hide()[key]) delete hide()[key]; else hide()[key]=1; save(); paint(); };
      paint(); });
  }

  /* ---------- odmiana: pogrubiona końcówka (wspólny rdzeń kolumny zostaje zwykły) ---------- */
  const PERSON=/^(ich|du|er|sie|es|wir|ihr|Sie)(\s*[\/,]\s*(er|sie|es|Sie|wir|ihr|du|ich))*\s*$/i;
  function boldEndings(root){
    root.querySelectorAll('table.gt').forEach(tb=>{
      const all=[...tb.tBodies[0]?.rows||[]], rows=all.filter(r=>r.cells.length>1&&PERSON.test(r.cells[0].textContent.trim()));
      if(rows.length<3||rows.length<all.length-2) return;
      const cols=rows[0].cells.length;
      for(let j=1;j<cols;j++){
        const cells=rows.map(r=>r.cells[j]).filter(c=>c&&!c.children.length);
        const first=cells.map(c=>c.textContent.trim().split(/\s+/)[0]||'');
        if(cells.length<3||first.some(w=>!w)) continue;
        let n=0; while(first.every(w=>w[n]&&w[n].toLowerCase()===first[0][n].toLowerCase())) n++;
        if(n<3) continue;
        cells.forEach((c,i)=>{ const t=c.textContent.trim(), w=first[i], end=w.slice(n); if(!end) return;
          c.innerHTML=esc(w.slice(0,n))+'<b class="end">'+esc(end)+'</b>'+esc(t.slice(w.length)); });
      }
    });
  }

  /* ---------- budowanie zestawu ---------- */
  const secsOf=ch=>chapterSections(ch).filter(s=>s.title);
  const chosen=()=>{ const out=[]; CH.forEach(ch=>{ const s=secsOf(ch).filter(x=>set()[secKey(ch,x.title)]); if(s.length) out.push({ch,secs:s}); }); return out; };
  const count=()=>Object.keys(set()).filter(k=>set()[k]).length;
  function builder(){
    view.innerHTML=head('Mój zestaw','Zaznacz zagadnienia, z którymi masz problem. Potem zrób z nich powtórkę, zadania albo PDF.','gramatyka')+
      `<div class="row sticky-actions"><a class="btn primary" href="#/gramatyka/zestaw/powtorka">Powtórka</a><a class="btn" href="#/gramatyka/zestaw/zadania/15">Zadania</a><a class="btn" href="#/gramatyka/zestaw/pdf">PDF</a></div>
      <p class="muted" id="zcount"></p>
      ${CH.map(ch=>{ const ss=secsOf(ch); if(!ss.length) return ''; const on=ss.filter(s=>set()[secKey(ch,s.title)]).length;
        return `<details class="card zset" ${on?'open':''}><summary><b>${esc(ch.title)}</b> <span class="muted" data-n="${esc(ch.id)}">${on?on+' z '+ss.length:''}</span></summary>
          <label class="check"><input type="checkbox" data-all="${esc(ch.id)}" ${on===ss.length?'checked':''}><span><b>Cały dział</b></span></label>
          ${ss.map(s=>`<label class="check"><input type="checkbox" data-k="${esc(secKey(ch,s.title))}" data-c="${esc(ch.id)}" ${set()[secKey(ch,s.title)]?'checked':''}><span>${esc(s.title)}</span></label>`).join('')}</details>`; }).join('')}
      <button class="btn" id="zclear">Wyczyść zaznaczenie</button>`;
    const refresh=()=>{ $('#zcount').textContent=count()?`Zaznaczone zagadnienia: ${count()}`:'Nic jeszcze nie zaznaczono.'; };
    $$('[data-k]').forEach(i=>i.onchange=()=>{ if(i.checked) set()[i.dataset.k]=1; else delete set()[i.dataset.k]; save(); refresh(); });
    $$('[data-all]').forEach(i=>i.onchange=()=>{ const ch=CH.find(c=>c.id===i.dataset.all); secsOf(ch).forEach(s=>{ if(i.checked) set()[secKey(ch,s.title)]=1; else delete set()[secKey(ch,s.title)]; });
      $$(`[data-c="${ch.id}"]`).forEach(x=>x.checked=i.checked); save(); refresh(); });
    $('#zclear').onclick=()=>{ S.gSet={}; save(); builder(); };
    refresh();
  }
  const needSet=()=>{ if(chosen().length) return false; view.innerHTML=head('Mój zestaw','','gramatyka/zestaw')+'<p class="note">Najpierw zaznacz zagadnienia.</p><a class="btn primary" href="#/gramatyka/zestaw">Wybierz zagadnienia</a>'; return true; };
  const theory=()=>chosen().map(({ch,secs})=>`<section class="zch"><h2>${esc(ch.title)}</h2>${secs.map(s=>`<section><h3>${esc(s.title)}</h3>${s.html}</section>`).join('')}</section>`).join('');
  function review(){
    if(needSet()) return;
    view.innerHTML=head('Powtórka z zestawu','Tylko to, co zaznaczyłeś.','gramatyka/zestaw')+
      `<div class="row"><a class="btn primary" href="#/gramatyka/zestaw/zadania/15">Zadania z tego zestawu</a><a class="btn" href="#/gramatyka/zestaw/pdf">PDF</a></div><article class="card prose komp">${theory()}</article>`;
  }

  /* ---------- generowanie zadań ---------- */
  const targets=l=>[...l.matchAll(/\*\*([^*]+)\*\*/g)].map(m=>m[1]);
    function pool(ids){
    const out=[], bank={};
    const mk=(ch,de,pl,dist)=>{ const ts=targets(de); if(!ts.length) return; bank[ch]=bank[ch]||new Set(); ts.forEach(t=>bank[ch].add(t)); out.push({ch,de,pl,ts,dist}); };
    ids.forEach(id=>{ const ch=CH.find(c=>c.id===id); ch.body.filter(l=>l.startsWith('> ')).forEach(l=>{ const [de,pl]=l.slice(2).split(' = '); mk(id,de,pl||'',null); }); });
    String(window.GRAMSENT||'').trim().split('\n').forEach(l=>{ const p=l.split('|'); if(ids.includes(p[0])) mk(p[0],p[1],p[2],(p[3]||'').split(',').filter(Boolean)); });
    const tasks=[];
    out.forEach(x=>{ const t=x.ts[Math.floor(Math.random()*x.ts.length)];
      let opts=x.dist&&x.dist.length>=2?x.dist.slice():shuffle([...bank[x.ch]].filter(w=>w!==t&&/^[A-ZÄÖÜ]/.test(w)===/^[A-ZÄÖÜ]/.test(t)&&!w.includes(' ')===!t.includes(' '))).slice(0,3);
      if(opts.length<2) return;
      let used=false; const text=x.de.replace(/\*\*([^*]+)\*\*/g,(m,w)=>{ if(!used&&w===t){ used=true; return '___'; } return w; });
      tasks.push({ch:x.ch,text,ans:t,pl:x.pl,opts:shuffle([t,...opts.slice(0,3)])}); });
    return tasks;
  }
  const draw=n=>{ const ids=chosen().map(c=>c.ch.id), all=pool(ids), by={}; all.forEach(t=>(by[t.ch]=by[t.ch]||[]).push(t));
    const lists=ids.map(id=>shuffle(by[id]||[])), out=[]; let i=0;
    while(out.length<n&&lists.some(l=>l.length)){ const l=lists[i++%lists.length]; if(l.length) out.push(l.shift()); }
    return shuffle(out); };

  let RUN=null;
  function tasks(n){
    if(needSet()) return;
    RUN={items:draw(n),i:0,ok:0,ms:0};
    if(!RUN.items.length){ view.innerHTML=head('Zadania','','gramatyka/zestaw')+'<p class="note">Do tych zagadnień nie mam jeszcze zdań. Zaznacz inne działy.</p>'; return; }
    ask();
  }
  function ask(){
    const q=RUN.items[RUN.i], n=RUN.items.length; RUN.t0=performance.now();
    view.innerHTML=exHead('Zadania z zestawu','gramatyka/zestaw',RUN.i,n)+
      `<div class="card"><p class="prompt" lang="de" style="font-size:1.2em;line-height:1.6">${esc(q.text).replace('___','<b class="gapx">&nbsp;___&nbsp;</b>')}</p>${q.pl?`<p class="muted">${esc(q.pl)}</p>`:''}</div>
      ${S.hard?`<div class="row"><input id="zin" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Wpisz brakujące słowo"></div><div class="row exact"><button class="btn primary" id="zgo">Sprawdź</button></div>`:`<div class="opts">${q.opts.map(o=>`<button class="btn block" data-o="${esc(o)}" lang="de">${esc(o)}</button>`).join('')}</div>`}`;
    const card=view.querySelector('.card'), z=zdanieZLuki(`<p class="prompt">${esc(q.text)}</p>`,q.ans); card.toggleAttribute('data-cale',!!z);
    if(z&&S.full){ $$('#view .card ~ *').forEach(x=>x.remove());
      return caleZdanie(card,z,q.pl,(ok,fb)=>{ if($('#fb')) return; if(ok) RUN.ok++; else q.bad=true; zapisz(q,ok); track(1); emit('answer',ok);
        panelFb({state:ok,html:fb,onNext:()=>{ RUN.i++; RUN.i<n?ask():done(); }}); },null,ask); }
    dsw(card,ask,'beforebegin');
    const fin=(ok,b)=>{ if($('#fb')) return; if(ok) RUN.ok++; else q.bad=true; zapisz(q,ok);
      $$('[data-o]').forEach(x=>{ x.disabled=true; if(x.dataset.o===q.ans) x.classList.add('right'); else if(x===b) x.classList.add('wrong'); });
      track(1); emit('answer',ok);
      panelFb({state:ok,html:ok?'':`Poprawnie: <b lang="de">${esc(q.ans)}</b>`,onNext:()=>{ RUN.i++; RUN.i<n?ask():done(); }}); };
    if(S.hard){ const go=()=>{ const i=$('#zin'); if(i.disabled) return; i.disabled=true; $('#zgo').disabled=true; fin(i.value.trim().toLowerCase()===q.ans.toLowerCase()); };
      $('#zgo').onclick=go; $('#zin').onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();go();} }; $('#zin').focus(); }
    else $$('[data-o]').forEach(b=>press(b,()=>fin(b.dataset.o===q.ans,b)));
  }
  /* do wyzwania: wynik i czas każdego zadania; powtórka błędów się nie liczy */
  const zapisz=(q,ok)=>{ if(q.w===undefined){ q.w=ok?1:0; RUN.ms+=performance.now()-RUN.t0; } };
  const naWyzwanie=items=>{ const hard=S.hard; return [{w:'test',nazwa:'zestaw z gramatyki',i:items.map(q=>({w:[q.text.replace('___',q.ans),q.pl||''],...(hard?{r:[q.ans],h:q.text+(q.pl?' ('+q.pl+')':'')}:{de:1,h:q.text,s:q.pl,o:q.opts,a:q.opts.indexOf(q.ans)})}))},
    {pkt:items.filter(q=>q.w).length,z:items.length,ms:Math.round(RUN.ms),odp:items.map(q=>q.w).join('')}]; };
  function done(){
    const n=RUN.items.length, bad=RUN.items.filter(q=>q.bad);
    view.innerHTML=finish('Koniec zestawu',`<p>Wynik: ${RUN.ok} z ${n}</p>`,`<div class="row center"><a class="btn primary" href="#/gramatyka/zestaw/zadania/15" id="again">Nowe losowanie</a><a class="btn" href="#/gramatyka/zestaw">Zmień zestaw</a></div>`)+
      missedList(bad.map(q=>({de:q.text.replace('___',q.ans),pl:q.pl})),true)+`<p class="center"><a href="#/gramatyka/zestaw/powtorka">Powtórka teorii</a></p>`;
    if(!RUN.powt){ const all=RUN.items; WYZWANIE.przycisk(view.querySelector('.arkusz')||view,()=>naWyzwanie(all)); }
    const r=$('#retry'); if(r) r.onclick=()=>{ bad.forEach(q=>delete q.bad); RUN={items:bad,i:0,ok:0,ms:0,powt:true}; ask(); };
    $('#again').onclick=e=>{ e.preventDefault(); tasks(15); };
  }

  /* ---------- PDF: układ do druku (Zapisz jako PDF w oknie drukowania) ---------- */
  function pdf(){
    if(needSet()) return;
    const ts=draw(20), letters='abcd';
    view.innerHTML=head('PDF do powtórek','Podgląd. Przycisk otwiera okno drukowania: wybierz „Zapisz jako PDF”.','gramatyka/zestaw')+
      `<div class="row noprint"><button class="btn primary" id="zprint">Pobierz PDF</button><a class="btn" href="#/gramatyka/zestaw/pdf" id="zagain">Inne zadania</a></div>
      <article class="pdfdoc"><h1>Powtórka z gramatyki</h1><p class="muted">Bergdeutsch · ${esc(today())} · ${esc(ME?ME.name:'')}</p>
        <p><b>Zagadnienia:</b> ${chosen().map(c=>esc(c.ch.title)).join(', ')}</p>
        <div class="prose komp">${theory()}</div>
        <section class="pdfbreak"><h2>Zadania</h2><p class="muted">Wpisz literę dobrej odpowiedzi. Klucz jest na końcu.</p>
          <ol class="pdftasks">${ts.map(t=>`<li><span lang="de">${esc(t.text).replace('___','<b>______</b>')}</span>${t.pl?` <small class="muted">(${esc(t.pl)})</small>`:''}<br>${t.opts.map((o,i)=>`<span class="pdfopt">${letters[i]}) ${esc(o)}</span>`).join(' ')}</li>`).join('')}</ol></section>
        <section class="pdfbreak"><h2>Klucz odpowiedzi</h2><p>${ts.map((t,i)=>`${i+1}. <b>${letters[t.opts.indexOf(t.ans)]}</b> (${esc(t.ans)})`).join(' &nbsp; ')}</p></section></article>`;
    $('#zprint').onclick=()=>window.print();
    $('#zagain').onclick=e=>{ e.preventDefault(); pdf(); };
  }

  /* ---------- trasy i dopiski w istniejących widokach ---------- */
  const prev=ROUTES.gramatyka;
  ROUTES.gramatyka=(id,a,b)=>{
    if(id==='zestaw'){ if(!a) return builder(); if(a==='powtorka') return review(); if(a==='zadania') return tasks(Math.min(40,+b||15)); if(a==='pdf') return pdf(); }
    return prev(id,a,b); };
  on('routed',()=>{
    const h=location.hash, m=/^#\/gramatyka\/([a-z0-9]+)$/.exec(h), ch=m&&CH.find(c=>c.id===m[1]);
    if(ch) decorate(ch);
    if(h==='#/gramatyka') view.querySelector('.gbar')?.insertAdjacentHTML('beforeend','<a class="gsm" href="#/gramatyka/zestaw" title="Powtórka, zadania, PDF">Mój zestaw</a>');
    if(/^#\/(gramatyka|biznes)/.test(h)) boldEndings(view);
  });
})();
