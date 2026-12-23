'use strict';
/* @@CHAPTER-DRILL: powtórka na końcu każdego działu gramatyki (#/gramatyka/<dział>/powtorka[/typ]).
   Zdania: data/zdania-gram.js, data/zdania-gram2.js, data/zdania-gram3.js i przykłady z kompendium; przekształcenia: GRAMTRANS.
   Z jednego zdania powstaje kilka typów zadań; kolejność jest losowa, a ostatnio widziane zdania wracają dopiero po reszcie. */
(()=>{
  const CH=window.CHAPTERS, N=10, strip=s=>s.replace(/\*\*/g,'');
  const same=(a,b)=>a.trim().replace(/\s+/g,' ').replace(/[.!?]$/,'').toLowerCase()===b.trim().replace(/\s+/g,' ').replace(/[.!?]$/,'').toLowerCase();
  const rows=(src,id)=>String(src||'').trim().split('\n').map(l=>l.split('|')).filter(p=>p[0]===id);
  /* zdania działu: {de z **, pl, złe odpowiedzi} */
  function sents(id){
    const own=rows(window.GRAMSENT,id).map(([,de,pl,d])=>({de,pl,bad:(d||'').split(',').filter(Boolean)}));
    const ch=CH.find(c=>c.id===id), seen=new Set(own.map(x=>strip(x.de)));
    const ex=ch.body.filter(l=>l.startsWith('> ')).map(l=>l.slice(2).split(' = ')).filter(([de,pl])=>pl&&/\*\*/.test(de)&&/^[A-ZÄÖÜ]/.test(strip(de))&&/[.!?]$/.test(de)&&!/[+/(…]/.test(de)&&!seen.has(strip(de))).map(([de,pl])=>({de,pl,bad:[]}));
    return [...own,...ex];
  }
  const target=x=>/\*\*([^*]+)\*\*/.exec(x.de)[1];
  const gap=(x,w)=>strip(x.de.replace(/\*\*[^*]+\*\*/,w));
  const one=a=>a[Math.floor(Math.random()*a.length)];
  const wordsOf=x=>strip(x.de).split(/\s+/);
  const TYPES={
    wybor:{n:'Wybierz',from:id=>sents(id).filter(x=>x.bad.length>1),q:(box,x,end)=>{ const t=target(x);
      choice(box,`<p class="prompt">${esc(gap(x,'___'))}</p><p class="muted">${esc(x.pl)}</p>`,[t,...x.bad.slice(0,3)],t,end,null,x.pl); }},
    wpisz:{n:'Wpisz',from:id=>sents(id).filter(x=>!target(x).includes(' ')),q:(box,x,end)=>{ const t=target(x);
      typed(box,`<p class="prompt">${esc(gap(x,'___'))}</p><p class="muted">${esc(x.pl)}</p>`,[t],(r,i)=>box._miss?end(r,i):end(r===true,r===true?'':`<p>Poprawnie: <b>${esc(t)}</b></p>`),null,x.pl); }},
    uloz:{n:'Ułóż',from:id=>sents(id).filter(x=>{ const n=wordsOf(x).length; return n>=4&&n<=11&&!/—/.test(x.de); }),q:(box,x,end)=>{
      const full=strip(x.de), ws=full.split(/\s+/); let left=shuffle(ws.map((w,i)=>({w,i}))), line=[];
      const draw=()=>{ box.innerHTML=`<p class="muted">Ułóż zdanie</p><p class="prompt">${esc(x.pl)}</p><div class="chips line">${line.map(c=>`<button data-r="${c.i}">${esc(c.w)}</button>`).join('')}</div><div class="chips">${left.map(c=>`<button data-a="${c.i}">${esc(c.w)}</button>`).join('')}</div><div class="row exact"><button class="btn primary" id="go" ${left.length?'disabled':''}>Sprawdź</button></div>`;
        $$('[data-a]',box).forEach(b=>b.onclick=()=>{ const c=left.find(z=>z.i==b.dataset.a); left=left.filter(z=>z!==c); line.push(c); draw(); });
        $$('[data-r]',box).forEach(b=>b.onclick=()=>{ const c=line.find(z=>z.i==b.dataset.r); line=line.filter(z=>z!==c); left.push(c); draw(); });
        $('#go',box).onclick=()=>{ const ok=line.map(c=>c.w).join(' ')===ws.join(' '); $$('button',box).forEach(b=>b.disabled=true); end(ok,`<p class="model">${esc(full)} ${say(full)}</p>${ok?'':'<p class="muted">Czasem poprawna jest też inna kolejność. Porównaj miejsce czasownika.</p>'}`); }; };
      draw(); }},
    blad:{n:'Znajdź błąd',from:id=>sents(id).filter(x=>!target(x).includes(' ')&&x.bad.some(b=>!b.includes(' '))),q:(box,x,end)=>{
      const t=target(x), wrong=one(x.bad.filter(b=>!b.includes(' '))), at=x.de.slice(0,x.de.indexOf('**')).trim(), k=at?at.split(/\s+/).length:0, ws=gap(x,wrong).split(/\s+/);
      /* gdy cel jest częścią słowa, numer słowa się zgadza, bo liczymy tylko pełne słowa przed nim */
      const pos=at&&!/\s$/.test(x.de.slice(0,x.de.indexOf('**')))?k-1:k;
      box.innerHTML=`<p class="muted">Jedno słowo jest złe. Dotknij go.</p><p class="prompt">${esc(x.pl)}</p><div class="chips err">${ws.map((w,i)=>`<button data-e="${i}">${esc(w)}</button>`).join('')}</div>`;
      $$('[data-e]',box).forEach(b=>b.onclick=()=>{ const ok=+b.dataset.e===pos; $$('[data-e]',box).forEach(z=>{ z.disabled=true; if(+z.dataset.e===pos) z.classList.add('hit'); });
        end(ok,`<p>${esc(wrong)} → <b>${esc(t)}</b></p><p class="model">${esc(strip(x.de))} ${say(strip(x.de))}</p>`); }); }},
    zmien:{n:'Przekształć',from:id=>rows(window.GRAMTRANS,id).map(([,task,src,res])=>({task,src,res:res.split('##')})),q:(box,x,end)=>{
      box.innerHTML=`<p class="muted">${esc(x.task)}</p><p class="prompt">${esc(x.src)}</p><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Twoja odpowiedź"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
      const t=$('#ti'); t.focus();
      const run=()=>{ if(t.disabled) return; t.disabled=$('#go').disabled=true; const best=closest(t.value,x.res), ok=x.res.some(r=>same(t.value,r));
        end(ok,ok?'':modelHTML(best,t.value,best.m)); };
      $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); run(); } }; }}
  };
  const keyOf=x=>x.de||x.task+x.src;
  const missOf_=({x})=>x.de?{de:strip(x.de),pl:x.pl}:{de:x.res[0],pl:x.task+': '+x.src};
  function build(id,type){
    const types=type?[type]:Object.keys(TYPES), seen=(S.gSeen ||= {})[id]||[], used=new Set(), out=[];
    const pools=types.map(t=>{ const p=shuffle(TYPES[t].from(id)); return [t,p.sort((a,b)=>seen.indexOf(keyOf(a))-seen.indexOf(keyOf(b)))]; });
    for(let i=0;out.length<N&&pools.some(([,p])=>p.length);i++){ const [t,p]=pools[i%pools.length]; let x; while((x=p.shift())&&used.has(keyOf(x))); if(!x) continue; used.add(keyOf(x)); out.push({t,x}); }
    S.gSeen[id]=[...seen.filter(k=>!used.has(k)),...used].slice(-120); save();
    return shuffle(out);
  }
  const total=id=>Object.values(TYPES).reduce((n,t)=>n+t.from(id).length,0);
  function drill(id,type){
    const ch=CH.find(c=>c.id===id), back='gramatyka/'+id;
    quizRun({title:'Powtórka: '+ch.title,back,items:build(id,TYPES[type]?type:''),miss:missOf_,render:(box,{t,x},end)=>TYPES[t].q(box,x,end)});
  }
  window.chapterDrill={total,build,TYPES};
  const prev=ROUTES.gramatyka;
  ROUTES.gramatyka=(id,a,b)=>a==='powtorka'&&CH.some(c=>c.id===id)?drill(id,b):prev(id,a,b);
  on('routed',(name,args)=>{
    if(name!=='gramatyka'||args.length!==1||!CH.some(c=>c.id===args[0])) return;
    const id=args[0], art=$('article.komp'); if(!art) return;
    art.insertAdjacentHTML('afterend',`<section class="card lead drill"><h2>Powtórka działu</h2><p>${total(id)} zadań, za każdym razem inna dziesiątka.</p><a class="btn primary wide" href="#/gramatyka/${id}/powtorka">Wymieszane typy</a>
      <div class="row">${Object.entries(TYPES).map(([k,t])=>t.from(id).length>=3?`<a class="btn" href="#/gramatyka/${id}/powtorka/${k}">${t.n}</a>`:'').join('')}</div></section>`);
  });
})();
