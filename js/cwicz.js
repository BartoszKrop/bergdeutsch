'use strict';
/* Ćwiczenie „Uzupełnij zdania”: bierze zdania, które już są w apce (przykłady słówek, dialogi, zdania do tłumaczenia,
   własna baza), i robi w nich dziury w rodzajniku albo w końcówce przymiotnika. Nic nie jest wymyślane przez AI. */
(()=>{
  const DEF=['der','die','das','den','dem','des'];
  const ARTRX=/\b(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner)((?:\s+[a-zäöüß]{3,}(?:e|en|er|es|em)){0,2})\s+([A-ZÄÖÜ][A-Za-zäöüßÄÖÜ-]+)/g;
  const clean=t=>t.replace(/[\[\]]/g,'').replace(/\s+/g,' ').trim();
  function parseBank(txt){ return String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{ const [de,pl]=l.split(/\s*[|\t;=]\s*/); return de&&{de:clean(de),pl:(pl||'').trim()}; }).filter(Boolean); }
  const loc=()=>Array.isArray(S.bank)?S.bank:[];
  const own=()=>{ const l=loc(), have=new Set(l.map(x=>x.de)); return [...l,...sharedArr('bank').filter(x=>!have.has(x.de))]; };
  function bank(){
    const out=[], seen=new Set(), add=(de,pl,w)=>{ de=clean(de||''); if(de.length<12||seen.has(de)) return; seen.add(de); out.push({de,pl:pl||'',w}); };
    (S.custom||[]).forEach(w=>w.ex&&add(w.ex,w.expl,w)); /* własne pierwsze: to samo zdanie z talii ma zostać oznaczone jako własne */
    WORDS.forEach(w=>w.ex&&add(w.ex,w.expl));
    DLG.forEach(d=>d.lines.forEach(l=>add(l.de,l.pl)));
    SENT.forEach(s=>s.de.forEach(x=>add(x,s.pl)));
    parseBank(typeof BANK!=='undefined'?BANK:'').forEach(x=>add(x.de,x.pl));
    own().forEach(x=>add(x.de,x.pl));
    return out;
  }
  const family=w=>{ const l=w.toLowerCase();
    if(DEF.includes(l)) return DEF;
    const m=/^(ein|kein|mein|dein)(e|en|em|er|es)?$/.exec(l); if(!m) return null;
    return ['','e','en','em','er','es'].map(e=>m[1]+e); };
  const ENDS=['e','en','er','es','em'];
  function candidates(s){
    const out=[]; let m;
    /* własne luki: „Gestern {war/bin/habe} ich im Kino.” (pierwsze = poprawne, reszta = złe opcje) */
    const br=/\{([^}]+)\}/.exec(s.de);
    if(br){ const o=br[1].split('/').map(x=>x.trim()).filter(Boolean); if(o.length>=2) out.push({kind:'free',s,start:br.index,end:br.index+br[0].length,ans:o[0],opts:o}); return out; }
    ARTRX.lastIndex=0;
    while((m=ARTRX.exec(s.de))){
      const g=window.nounClass&&window.nounClass(m[3]); if(!g) continue;
      const art=m[1], fam=family(art); const start=m.index;
      if(fam) out.push({kind:'art',s,start,end:start+art.length,ans:art,opts:fam,g});
      const adjs=[...m[2].matchAll(/[a-zäöüß]{3,}(e|en|er|es|em)\b/g)];
      if(adjs.length===1){ const a=adjs[0], from=start+art.length+a.index; out.push({kind:'end',s,start:from+a[0].length-a[1].length,end:from+a[0].length,ans:a[1],opts:ENDS,g}); }
    }
    return out;
  }
  let CW=window.CW={mode:'mix',cands:null,cur:null,done:0,ok:0,skip:new Set()};
  function pool(){ if(!CW.cands){ CW.cands=[]; bank().forEach(s=>CW.cands.push(...candidates(s))); } return CW.cands; }
  const key=c=>vhash(c.s.de)+c.kind+c.start;
  const seenSet=()=>new Set(Array.isArray(S.cwSeen)?S.cwSeen:[]);
  const inMode=c=>CW.mode==='mix'||c.kind===CW.mode;
  /* nie powtarza zadań, dopóki nie przerobisz całej puli; potem zaczyna od nowa. Pomyłki wracają w kolejnej rundzie. */
  function pick(){
    const all=pool().filter(inMode); if(!all.length) return null;
    const seen=seenSet(); let fresh=all.filter(c=>!seen.has(key(c))&&!CW.skip.has(key(c)));
    if(!fresh.length){ S.cwSeen=(S.cwSeen||[]).filter(k=>!all.some(c=>key(c)===k)); CW.skip=new Set(); save(); CW.round=(CW.round||0)+1; if(CW.done) toast('Przerobione wszystko. Zaczynamy od nowa.'); fresh=all; }
    /* co trzecie zadanie z własnych słówek, które jeszcze nie były w zadaniach (@@WLASNE-W-ZADANIACH) */
    const moje=fresh.filter(c=>c.s.w&&doZadan(c.s.w)), z=moje.length&&Math.random()<.34?moje:fresh;
    return z[Math.floor(Math.random()*z.length)];
  }
  function progressLine(){ const all=pool().filter(inMode), seen=seenSet(); return `Nowe: ${all.filter(c=>!seen.has(key(c))).length} z ${all.length}`; }
  const cap=(w,up)=>up?w[0].toUpperCase()+w.slice(1):w;
  function render(){
    const c=CW.cur=pick(); const n=pool().length;
    const all=pool().filter(inMode), seen=seenSet(), k=all.filter(x=>seen.has(key(x))).length;
    view.innerHTML=(c?exHead('Uzupełnij zdania','gramatyka',k,all.length):head('Uzupełnij zdania','Brakuje rodzajnika albo końcówki przymiotnika.','gramatyka'))+
      `<div class="seg" id="cwm">${[['mix','Wszystko'],['art','Rodzajnik'],['end','Końcówka'],['free','Własne luki']].map(([k,t])=>`<button data-m="${k}" class="${CW.mode===k?'on':''}">${t}</button>`).join('')}</div>`+
      (c?`<div class="card" id="cwq"></div><p class="muted center">Dziś: ${CW.ok} z ${CW.done} · ${progressLine()}</p>`:`<div class="card"><p>Brak zdań do tego trybu. Dodaj własne zdania poniżej.</p></div>`)+
      `<p class="center"><a href="#/import">Import dialogów, pytań i tekstów</a></p><details class="card"><summary>Baza zdań (${bank().length}), dodaj własne</summary><p class="muted">Wklej zdania od Gemini lub z innych źródeł: jedna linia, niemieckie zdanie, potem „;” albo tabulator i polskie tłumaczenie. Luka z własnymi opcjami: <code>Gestern {war/bin/habe} ich im Kino.</code> (pierwsza opcja jest poprawna).</p><textarea id="bk" rows="5" aria-label="Własne zdania"></textarea><div class="row"><button class="btn primary" id="bkgo">Dodaj</button></div></details>`;
    /* pula ma tysiące zdań, więc zamiast „1 z 1752” numer zadania z dzisiaj */
    if(c){ $('.cnt').textContent='zadanie '+(CW.done+1); $('.exh .progress')?.classList.add('pusty'); }
    $$('#cwm [data-m]').forEach(b=>b.onclick=()=>{ CW.mode=b.dataset.m; render(); });
    $('#bkgo').onclick=()=>{ const add=parseBank($('#bk').value); if(!add.length) return toast('Nic nie dodano.'); S.bank=[...loc(),...add]; save(); syncPush&&syncPush(); CW.cands=null; toast('Dodano zdań: '+add.length); render(); };
    if(c) question(c);
  }
  function question(c){
    const t=c.kind==='free'?c.s.de.replace(/\{([^}\/]+)[^}]*\}/,'$1'):c.s.de, up=c.kind==='art'&&/[A-ZÄÖÜ]/.test(t[c.start]);
    const gap=c.kind==='art'||c.kind==='free'?'<span class="gap">____</span>':'<span class="gap">__</span>';
    const html=c.kind==='free'?esc(c.s.de.slice(0,c.start))+gap+esc(c.s.de.slice(c.end)):esc(t.slice(0,c.start))+gap+esc(t.slice(c.end));
    const ans=c.kind==='free'?c.ans:c.ans.toLowerCase(), opts=c.kind==='free'?c.opts:c.opts.map(o=>o.toLowerCase());
    const z=zdanieZLuki(`<p class="prompt">${html}</p>`,ans), host=$('#cwq'); host.toggleAttribute('data-cale',!!z);
    if(z&&S.full) return caleZdanie(host,z,c.s.pl,(ok,fb)=>{
      if($('#fb')) return; CW.done++; if(ok){ CW.ok++; if(c.s.w) zZadania(c.s.w); track(1); S.cwSeen=[...(S.cwSeen||[]),key(c)]; save(); } else CW.skip.add(key(c));
      panelFb({state:ok,html:fb,buttons:'<button class="btn primary" id="next">Dalej</button>',onNext:render});
    },null,()=>question(c));
    $('#cwq').innerHTML=`<p class="prompt" lang="de">${html}</p>${c.s.pl?`<p class="muted">${esc(c.s.pl)}</p>`:''}${c.s.w?mojeZnak(c.s.w):''}${S.hard?`<div class="row"><input id="cwin" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Wpisz brakujące"></div><div class="row exact"><button class="btn primary" id="cwgo">Sprawdź</button></div>`:`<div class="chips" id="cwo">${shuffle([...new Set(opts)]).map(o=>`<button data-o="${esc(o)}">${esc(c.kind==='end'?'-'+o:c.kind==='free'?o:cap(o,up))}</button>`).join('')}</div>`}`;
    dsw($('#cwq'),()=>question(c));
    const hardGo=()=>{ const inp=$('#cwin'); if(!inp||inp.disabled) return; inp.disabled=true; $('#cwgo').disabled=true; handle({dataset:{o:inp.value.trim().toLowerCase().replace(/^-/,'')},classList:inp.classList,fake:1}); };
    if(S.hard){ $('#cwgo').onclick=hardGo; $('#cwin').onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();hardGo();} }; nieWiem($('#cwin'),$('#cwgo')); $('#cwin').focus(); }
    const handle=b=>{
      if($('#fb')) return; const good=b.dataset.o===(b.fake?ans.toLowerCase():ans); CW.done++; if(good){ CW.ok++; if(c.s.w) zZadania(c.s.w); track(1); S.cwSeen=[...(S.cwSeen||[]),key(c)]; save(); } else CW.skip.add(key(c));
      $$('#cwo button').forEach(x=>{ x.disabled=true; if(x.dataset.o===ans) x.classList.add('right'); });
      if(!good) b.classList.add('wrong');
      panelFb({state:good,html:'<p class="model" id="cwfull" lang="de"></p>',buttons:'<button class="btn primary" id="next">Dalej</button>',onNext:render});
      const m=$('#cwfull'); m.textContent=t; window.paintColors&&window.paintColors(m);
      samo(t);
    };
    $$('#cwo button').forEach(b=>press(b,()=>handle(b)));
  }
  on('route',n=>{ if(n==='gramatyka') CW.cands=null; }); /* nowe słówka od razu w puli */
  onShared(()=>{ CW.cands=null; });
  const prev=ROUTES.gramatyka;
  ROUTES.gramatyka=(id,...a)=>id==='cwicz'?render():prev(id,...a);
})();
