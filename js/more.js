'use strict';
/* wspólne zadania: quizRun, choice, całe zdanie, wypełnianie luki */
/* ================= ĆWICZENIA ================= */
// @@QUIZ-RUNNER: quizRun() = wspólna pętla ćwiczeń z pytaniami
/* @@POPRAWKA: zadanie z błędem nie wraca w tej samej rundzie; na końcu można powtórzyć same błędy albo je pominąć (jak w fiszkach).
   Niedokończona runda (SERIE, do zamknięcia apki) czeka: po powrocie na ten sam adres to samo zadanie i wynik.
   @@OD-RAZU: po dobrym wyborze samo idzie dalej (S.odrazu, Ustawienia); dotknięcie ekranu zatrzymuje. po(zadanie, dobrze) po pierwszej odpowiedzi */
const SERIE={}, odNowa='<button class="mini" id="odnowa">zacznij od nowa</button>';
function quizRun({title,back,items,render,miss,po,powt,wyz}){
  const adr=S.mode+location.hash+'|'+title, stara=!powt&&SERIE[adr]?.day===today()?SERIE[adr]:null, od=powt?0:odKtorego(items.length);
  const swieze=items; items=stara?stara.items:items.slice(od); const n=items.length; let i=stara?.i||0, pts=stara?.pts||0; const missed=stara?.missed||[], again=stara?.again||[];
  /* wyz(zadania) = zadania do wyzwania; log = [zadanie, dobrze, ms] dla każdego zrobionego (bez pominiętych) */
  const log=stara?.log||[];
  const zapamietaj=k=>{ if(powt) return; if(k>0&&k<n) SERIE[adr]={day:today(),items,i:k,pts,missed:[...missed],again:[...again],log:[...log]}; else delete SERIE[adr]; };
  const draw=()=>{
    zapamietaj(i);
    if(i>=n) { pominZadanie=null; done('Gotowe',`Wynik: ${pts} z ${n}.`,back,{missed,retry:again.length?()=>quizRun({title,back,items:again,render,miss,po,powt:true}):null});
      if(wyz&&!powt&&log.length) WYZWANIE.przycisk(view.querySelector('.arkusz')||view,()=>[wyz(log.map(l=>l[0])),{pkt:log.filter(l=>l[1]).length,z:log.length,ms:log.reduce((s,l)=>s+l[2],0),odp:log.map(l=>l[1]).join('')}]); return; }
    const x=items[i];
    view.innerHTML=exHead(title,back,i,n,i&&!powt?odNowa:'')+'<div class="card slide" id="box"></div>';
    const on_=$('#odnowa'); if(on_) on_.onclick=()=>{ delete SERIE[adr]; if(wEtapie()){ SES.k=0; keepSession(); } if(stara) return quizRun({title,back,items:swieze,render,miss,po,wyz}); items=shuffle(items); i=pts=0; missed.length=again.length=log.length=0; draw(); };
    let answeredOnce=false;
    pominZadanie=()=>{ if(answeredOnce) return; answeredOnce=true; pts++; emit('pomin'); if(BY_ID[x?.id]) znamJuz(x.id); i++; draw(); };
    const t0=performance.now();
    render($('#box'), x, (state,info='')=>{
      if(answeredOnce) return; answeredOnce=true;
      const ok=!!state, dalej=()=>{i++;draw();}, wybor=!!$('#box .opts button')&&!$('#ti');
      if(ok) pts++; emit('answer',ok); po?.(x,ok); track(1); log.push([x,ok?1:0,Math.round(performance.now()-t0)]);
      const fb=panelFb({state, html:info, onNext:dalej});
      if(state===true&&wybor&&S.odrazu!==false) odRazu(fb,info?1700:900,dalej);
      if(!ok){ again.push(x); const m=miss?miss(x):missOf(x,$('#box')); if(m) missed.push(m); }
      zapamietaj(i+1);
    });
  };
  draw();
}
function odRazu(fb,ms,dalej){
  let t; const stop=()=>{ clearTimeout(t); document.removeEventListener('pointerdown',stop,true); fb.classList.remove('idzie'); };
  const idz=()=>{ if(!fb.isConnected||document.hidden||ARKUSZ) return stop(); if(window.speechSynthesis?.speaking||SPK.audio&&!SPK.audio.paused) return t=setTimeout(idz,250); stop(); dalej(); };
  fb.style.setProperty('--ms',ms+'ms'); fb.classList.add('idzie'); t=setTimeout(idz,ms);
  /* puszczenie palca po samej odpowiedzi nie zatrzymuje, dopiero następne dotknięcie */
  setTimeout(()=>document.addEventListener('pointerdown',stop,true),50);
}
/* @@NIE-WIEM: puste pole: „Sprawdź” jest blade i nic nie robi, przypadkowy Enter też; poddanie się to mały napis pod spodem */
/* pomija bieżące zadanie quizRun („Wiem”): bez błędu i bez punktów; poza quizRun puste */
let pominZadanie=null; on('route',()=>pominZadanie=null);
function nieWiem(t,b){ if(!t||!b) return;
  const l=document.createElement('button'); l.type='button'; l.className='linklike niewiem'; l.textContent='Nie wiem';
  const d=document.createElement('div'); d.className='dwa'; d.append(l); (b.closest('.row')||b).after(d);
  if(pominZadanie){ const m=pominZadanie, z=l.cloneNode(true); z.textContent='Wiem'; z.onmousedown=e=>e.preventDefault(); z.onclick=()=>m(); d.append(z); }
  let poddaje=false;
  const f=()=>{ const pusto=!t.value.trim(); b.classList.toggle('blady',pusto&&!t.disabled); d.hidden=!pusto||t.disabled; }; t.addEventListener('input',f); f();
  b.addEventListener('click',e=>{ if(!t.value.trim()&&!poddaje){ e.stopImmediatePropagation(); e.preventDefault(); t.focus(); } else setTimeout(f,0); },true);
  l.onmousedown=e=>e.preventDefault(); l.onclick=()=>{ poddaje=true; b.click(); poddaje=false; d.hidden=true; };
  t.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!t.value.trim()){ e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation(); } },true); }
/* przełącznik Prościej (wybór, klocki) / Trudniej (wpisz sam) / Całe zdanie; zapamiętany w S.hard i S.full.
   „Całe zdanie” jest tylko tam, gdzie host ma data-cale (ćwiczenie z luką w zdaniu) */
window.dsw=(host,redo,where='afterbegin',tylko=false)=>{
  host.querySelector('.dsw')?.remove();
  const cale=!!host.closest('[data-cale]')||!!host.querySelector('[data-cale]'), tryb=cale&&S.full?2:S.hard?1:0;
  /* tylko = ćwiczenie, w którym i tak się wpisuje: zostaje wybór między słowem a całym zdaniem */
  const lista=[['Prościej','Wybierasz z opcji albo układasz z klocków',0],[tylko?'Jedno słowo':'Trudniej','Wpisujesz samodzielnie',1],...(cale?[['Całe zdanie','Piszesz całe zdanie, nie tylko brakujące słowo',2]]:[])].slice(tylko?1:0);
  host.insertAdjacentHTML(where,`<div class="seg dsw${cale?' trzy':''}" role="group" aria-label="Poziom trudności">${lista.map(([n,t,i])=>{ const on=tylko?(tryb===2)===(i===2):tryb===i; return `<button data-h="${i}" class="${on?'on':''}" aria-pressed="${on}" title="${t}">${n}</button>`; }).join('')}</div>`);
  host.querySelectorAll('.dsw [data-h]').forEach(b=>b.onclick=()=>{ const h=+b.dataset.h; if(tryb===h||(tylko&&h===1&&tryb<2)) return; if(!tylko) S.hard=h>0; else if(h===2) S.hard=true; S.full=h===2; save(); redo(); });
};
/* @@CALE: „Całe zdanie”. zdanieZLuki() składa pełne zdanie z pytania z luką i dobrych odpowiedzi (null, gdy to nie zdanie),
   caleZdanie() pyta o nie: widać tłumaczenie, zdanie z luką pod przyciskiem (bez tłumaczenia widać je od razu) */
function zdanieZLuki(html,right){
  const d=document.createElement('div'); d.innerHTML=html;
  const p=d.querySelector('.prompt'); if(!p) return null;
  p.querySelectorAll('.say,.tag,small').forEach(x=>x.remove());
  const luka=p.textContent.replace(/\s+/g,' ').trim().replace(/^[^:.!?]*[ąćęłńóśźż][^:.!?]*:\s*/i,'').replace(/\s*\([^)]*\)/g,'');
  const ile=(luka.match(/_{2,}/g)||[]).length; if(!ile) return null;
  const pelne=[].concat(right).map(r=>{
    const cz=ile>1?String(r).split(/\s*(?:…|\.\.\.|\/|,)\s*|\s+/):[r]; if(cz.length!==ile) return null;
    let i=0; const z=luka.replace(/_{2,}/g,()=>cz[i++]); return z.charAt(0).toUpperCase()+z.slice(1);
  }).filter(Boolean);
  return pelne.length&&pelne[0].split(' ').length>2?{luka,pelne}:null;
}
function caleZdanie(box,z,pl,end,info,redo,tylko){
  const luka=`<p class="prompt" lang="de">${esc(z.luka).replace(/_{2,}/g,'<span class="gap">_____</span>')}</p>`;
  const wsk=pl?.wsk; if(wsk) pl='';
  box.innerHTML=(pl?`<p class="prompt">${esc(pl)}</p><p class="muted">Napisz całe zdanie po niemiecku.</p><button class="mini" id="podp">Pokaż zdanie z luką</button>`:luka+`<p class="muted">${wsk?esc(wsk)+'<br>':''}Przepisz całe zdanie z uzupełnioną luką.</p>`)+
    `<textarea id="ti" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Całe zdanie po niemiecku"></textarea><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
  box._miss={de:z.pelne[0],pl:pl||''};
  const p=$('#podp',box); if(p) p.onclick=()=>{ p.outerHTML=luka; $('#ti',box).focus(); };
  const t=$('#ti',box); t.focus();
  const run=()=>{ if($('#go').disabled) return; $('#go').disabled=true; t.disabled=true;
    const mod=zSzykiem(z.pelne), ok=judge(t.value,mod), r=closest(t.value,mod), m=ok?z.pelne[0]:r.m;
    end(ok,(ok===true?`<p class="model" lang="de">${esc(m)} ${say(m)}</p>`:modelHTML(r,t.value,m))+(info?info():'')); };
  $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();e.stopPropagation();run();} }; nieWiem(t,$('#go'));
  dsw(box,redo,'afterbegin',tylko);
}
/* ustawia data-cale na karcie i w trybie „Całe zdanie” rysuje pytanie; true = już narysowane */
function probujCale(box,html,right,pl,end,info,redo,tylko){
  const z=zdanieZLuki(html,right); box._miss=null;
  box.toggleAttribute('data-cale',!!z);
  if(!z||!S.full) return false;
  caleZdanie(box,z,pl,end,info,redo,tylko); return true;
}
/* @@FILL: po odpowiedzi luka ___ w pytaniu wypełnia się dobrą formą, a cała grupa z rodzajnikiem dostaje tło przypadku.
   Przypadek tylko wtedy, gdy jest pewny: stały przyimek albo jednoznaczna forma (dem, einem, einen) */
const PRZYIM={dat:'aus|bei|mit|nach|seit|von|zu|gegenüber|außer|beim|vom|zum|zur|im|am',akk:'für|durch|gegen|ohne|um|bis'};
function przypadek(przed,grupa){
  const p=/([A-Za-zÄÖÜäöüß]+)\s*$/.exec(przed)?.[1]?.toLowerCase()||'', a=grupa.trim().split(/\s+/)[0].toLowerCase();
  if(/^(beim|vom|zum|zur|im|am|dem|(k|m|d|s)?einem|ihrem|unserem|diesem|jedem)$/.test(a)) return 'c-dat';
  if(/^(einen|ins|ans)$/.test(a)) return 'c-akk';
  if(new RegExp('^('+PRZYIM.dat+')$').test(p)) return 'c-dat';
  if(new RegExp('^('+PRZYIM.akk+')$').test(p)) return 'c-akk';
  return '';
}
const GRUPA=/(?:[A-Za-zäöü]*(?:der|die|das|den|dem|des|ein(?:e[nmrs]?)?|ihr(?:e[nmrs]?)?|unser(?:e[nmrs]?)?|diese[nmrs]?|jede[nmrs]?)|beim|vom|zum|zur|im|am|ins|ans)(?:\s+[a-zäöüß]+){0,2}\s+[A-ZÄÖÜ][a-zäöüß]+/g;
function wypelnij(box,right){
  const q=$('.prompt',box); if(!q||!right) return;
  const w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())&&!/_{2,}/.test(n.data));
  if(!n) return;
  /* całe zdanie do posłuchania po każdej odpowiedzi */
  const zd=zdanieZLuki(q.outerHTML,right)?.pelne[0]; if(zd&&!$('[data-say]',q)) q.insertAdjacentHTML('beforeend',' '+say(zd));
  const m=/_{2,}/.exec(n.data), t=n.data.replace(/_{2,}/,right), od=m.index, dd=od+right.length;
  const wst=document.createElement('span'); wst.className='wst'+({der:' g-m',die:' g-f',das:' g-n'}[right]&&od===0&&/^\S+\s+\S+$/.test(t.trim())?{der:' g-m',die:' g-f',das:' g-n'}[right]:''); wst.textContent=right;
  const g=[...t.matchAll(GRUPA)].find(x=>x.index<=od&&x.index+x[0].length>=dd), c=g&&od+dd>right.length&&przypadek(t.slice(0,g.index),g[0]);
  const f=document.createDocumentFragment();
  if(c){ const s=document.createElement('span'); s.className='grupa '+c; s.append(t.slice(g.index,od),wst,t.slice(dd,g.index+g[0].length)); f.append(t.slice(0,g.index),s,t.slice(g.index+g[0].length)); }
  else f.append(t.slice(0,od),wst,t.slice(dd));
  n.replaceWith(f);
}
// @@CHOICE: choice() = pytanie z przyciskami odpowiedzi (.opts); pl = tłumaczenie zdania dla „Całego zdania”
const choice=(box,html,opts,right,end,info,pl)=>{
  const znow=()=>choice(box,html,opts,right,end,info,pl);
  if(probujCale(box,html,right,pl,end,info,znow)) return;
  if(S.hard){ typed(box,html,[right],end,info,pl); dsw(box,znow); return; }
  const rodz=opts.every(o=>/^(der|die|das)$/.test(o)), krotkie=opts.every(o=>o.length<=13);
  box.innerHTML=html+`<div class="opts ${rodz?'rodz':krotkie?'kr':''}">${(rodz?['der','die','das'].filter(o=>opts.includes(o)):shuffle(opts)).map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  $$('[data-o]',box).forEach(b=>press(b,()=>{
    if(b.disabled) return;
    $$('[data-o]',box).forEach(x=>{x.disabled=true; if(x.dataset.o===right) x.classList.add('right');});
    const ok=b.dataset.o===right; if(!ok) b.classList.add('wrong'); wypelnij(box,right); end(ok,info?info():'');
  }));
  if(box.hasAttribute('data-cale')) dsw(box,znow);
};
const typed=(box,html,right,end,info,pl,slowko)=>{
  const znow=()=>typed(box,html,right,end,info,pl,slowko);
  if(probujCale(box,html,right,pl,end,info,znow,true)) return;
  box.innerHTML=html+`<input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
  const t=$('#ti'); t.focus(); if(slowko) PACZKA_GOTOWA();
  const run=()=>{ if($('#go').disabled) return;
    const syn=slowko&&!judge(t.value,right)&&synonim(t.value,slowko);
    $('#go').disabled=true; t.disabled=true; wypelnij(box,right[0]);
    const oc=syn?'syn':html.includes('Przetłumacz na niemiecki')?judgeZdanie(t.value,right):judge(t.value,right);
    /* przy całym zdaniu po błędzie pokazujemy, co było źle (jak w innych zadaniach ze zdaniami) */
    const r=!syn&&oc!==true&&tokens(right[0]).length>2&&closest(t.value,right);
    end(oc, (syn?synonimHTML(syn,slowko):'')+(r?modelHTML(r,t.value,r.m):`<p>Poprawnie: <b>${esc(right[0])}</b></p>`)+(oc===true?malaNota(t.value,right):'')+(info?info(oc):'')); };
  $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();e.stopPropagation();run();} }; nieWiem(t,$('#go'));
  if(box.hasAttribute('data-cale')) dsw(box,znow,'afterbegin',true);
};
/* słowa do ćwiczeń: do 3 własnych, których jeszcze nie było w zadaniu, i do połowy z pomylonym rodzajnikiem; resztę dobiera pasek słówka (js/pasek.js) */
function pick(deck,filter,n){
  const pool=deckWords(deck||'all').filter(w=>w.de&&w.pl&&filter(w)), wl=wazone(pool.filter(doZadan)).slice(0,3), out=[...wl];
  out.push(...wazone(pool.filter(w=>S.artq?.[w.id]&&!out.includes(w))).slice(0,Math.floor(n/2)));
  const mam=new Set(out); return [...wl,...shuffle([...out.slice(wl.length),...dobierz(pool.filter(w=>!mam.has(w)),n-out.length)])].slice(0,n);
}
