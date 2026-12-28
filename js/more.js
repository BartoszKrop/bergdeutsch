'use strict';
/* wspólne zadania: quizRun, choice, całe zdanie, wypełnianie luki */
/* ================= ĆWICZENIA ================= */
// @@QUIZ-RUNNER: quizRun() = wspólna pętla ćwiczeń z pytaniami
/* @@POPRAWKA: zadanie z błędem wraca raz w tej samej rundzie, po trzech innych; wynik i statystyki liczą pierwszą odpowiedź.
   @@OD-RAZU: po dobrym wyborze samo idzie dalej (S.odrazu, Ustawienia); dotknięcie ekranu zatrzymuje. po(zadanie, dobrze) po pierwszej odpowiedzi */
function quizRun({title,back,items,render,miss,po}){
  items=items.slice(odKtorego(items.length)); const n=items.length, popr=new Set(); let i=0,nr=0,pts=0; const missed=[], again=[]; let kol=items.map(x=>({x}));
  const draw=()=>{
    if(i>=kol.length) return done('Gotowe',`Wynik: ${pts} z ${n}.`,back,{missed,retry:again.length?()=>quizRun({title,back,items:again,render,miss,po}):null});
    const {x,drugi}=kol[i]; if(!drugi) nr++;
    view.innerHTML=exHead(title,back,Math.max(0,nr-1),n)+'<div class="card slide" id="box"></div>';
    if(drugi) $('.cnt').textContent='jeszcze raz';
    let answeredOnce=false;
    render($('#box'), x, (state,info='')=>{
      if(answeredOnce) return; answeredOnce=true;
      const ok=!!state, dalej=()=>{i++;draw();}, wybor=!!$('#box .opts button')&&!$('#ti');
      if(!drugi){ if(ok) pts++; emit('answer',ok); po?.(x,ok); if(!ok) kol.splice(Math.min(i+4,kol.length),0,{x,drugi:true}); } track(1);
      const fb=panelFb({state, html:info, onNext:dalej});
      if(state===true&&wybor&&S.odrazu!==false) odRazu(fb,info?1700:900,dalej);
      if(!ok&&!drugi){ again.push(x); const m=miss?miss(x):missOf(x,$('#box')); if(m) missed.push(m); }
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
function nieWiem(t,b){ if(!t||!b) return;
  const l=document.createElement('button'); l.type='button'; l.className='linklike niewiem'; l.textContent='Nie wiem'; (b.closest('.row')||b).after(l);
  let poddaje=false;
  const f=()=>{ const pusto=!t.value.trim(); b.classList.toggle('blady',pusto&&!t.disabled); l.hidden=!pusto||t.disabled; }; t.addEventListener('input',f); f();
  b.addEventListener('click',e=>{ if(!t.value.trim()&&!poddaje){ e.stopImmediatePropagation(); e.preventDefault(); t.focus(); } else setTimeout(f,0); },true);
  l.onmousedown=e=>e.preventDefault(); l.onclick=()=>{ poddaje=true; b.click(); poddaje=false; l.hidden=true; };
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
  const znow=()=>typed(box,html,right,end,info,pl,slowko); let pytany=false;
  if(probujCale(box,html,right,pl,end,info,znow,true)) return;
  box.innerHTML=html+`<input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
  const t=$('#ti'); t.focus();
  const run=()=>{ if($('#go').disabled) return;
    const syn=slowko&&!pytany&&!judge(t.value,right)&&synonim(t.value,slowko);
    if(syn){ pytany=true; t.insertAdjacentHTML('afterend',`<p class="note" id="syn" role="status">${synonimHTML(syn,slowko)}</p>`); t.value=''; t.focus(); return; }
    $('#go').disabled=true; t.disabled=true; wypelnij(box,right[0]);
    const oc=judge(t.value,right); end(oc, `<p>Poprawnie: <b>${esc(right[0])}</b></p>`+(oc===true?malaNota(t.value,right):'')+(info?info():'')); };
  $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();e.stopPropagation();run();} }; nieWiem(t,$('#go'));
  if(box.hasAttribute('data-cale')) dsw(box,znow,'afterbegin',true);
};
/* słowa do ćwiczeń: do 3 własnych, których jeszcze nie było w zadaniu, i do połowy z pomylonym rodzajnikiem; resztę dobiera pasek słówka (js/pasek.js) */
function pick(deck,filter,n){
  const pool=deckWords(deck||'all').filter(w=>w.de&&w.pl&&filter(w)), wl=wazone(pool.filter(doZadan)).slice(0,3), out=[...wl];
  out.push(...wazone(pool.filter(w=>S.artq?.[w.id]&&!out.includes(w))).slice(0,Math.floor(n/2)));
  const mam=new Set(out); return [...wl,...shuffle([...out.slice(wl.length),...dobierz(pool.filter(w=>!mam.has(w)),n-out.length)])].slice(0,n);
}
