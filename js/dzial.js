'use strict';
/* @@CHAPTER-DRILL: powtórka z każdego działu gramatyki (#/gramatyka/<dział>/powtorka[/typ]).
   Zdania: data/zdania-gram.js, data/zdania-gram2.js, 3 i 4, i przykłady z kompendium; przekształcenia: GRAMTRANS.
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
  const wordsOf=x=>strip(x.de).split(/\s+/);
  const TYPES={
    wybor:{n:'Wybierz',from:id=>sents(id).filter(x=>x.bad.length>1),q:(box,x,end)=>{ const t=target(x);
      choice(box,`<p class="prompt">${esc(gap(x,'___'))}</p><p class="muted">${esc(x.pl)}</p>`,[t,...x.bad.slice(0,3)],t,end,null,x.pl); }},
    wpisz:{n:'Wpisz',from:id=>sents(id).filter(x=>!target(x).includes(' ')),q:(box,x,end)=>{ const t=target(x);
      typed(box,`<p class="prompt">${esc(gap(x,'___'))}</p><p class="muted">${esc(x.pl)}</p>`,[t],(r,i)=>box._miss?end(r,i):end(r===true,r===true?'':`<p>Poprawnie: <b>${esc(t)}</b></p>`),null,x.pl); }},
    uloz:{n:'Ułóż',from:id=>sents(id).filter(x=>{ const n=wordsOf(x).length; return n>=4&&n<=11&&!/—/.test(x.de); }),q:(box,x,end)=>{
      const full=strip(x.de), ws=full.replace(/[.!?]$/,'').split(/\s+/); /* kropka zdradzałaby ostatnie słowo */ let left=shuffle(ws.map((w,i)=>({w:i?w:klocek(w),i}))), line=[]; const wszystkie=left.slice();
      const draw=()=>{ box.innerHTML=`<p class="muted">Ułóż zdanie</p><p class="prompt">${esc(x.pl)}</p><div class="chips line">${line.map((c,k)=>`<button data-r="${c.i}">${esc(k?c.w:wielka(c.w))}</button>`).join('')}</div><div class="chips">${wszystkie.map(c=>`<button data-a="${c.i}" class="${line.includes(c)?'duch':''}" ${line.includes(c)?'disabled':''}>${esc(c.w)}</button>`).join('')}</div><div class="row exact"><button class="btn primary" id="go" ${left.length?'disabled':''}>Sprawdź</button></div>`;
        ciagnij($('.chips.line',box),(a,b)=>{ line.splice(b,0,...line.splice(a,1)); draw(); });
        $$('[data-a]:not(.duch)',box).forEach(b=>b.onclick=()=>{ const c=left.find(z=>z.i==b.dataset.a); left=left.filter(z=>z!==c); line.push(c); draw(); });
        $$('[data-r]',box).forEach(b=>b.onclick=()=>{ const c=line.find(z=>z.i==b.dataset.r); line=line.filter(z=>z!==c); left.push(c); draw(); });
        $('#go',box).onclick=()=>{ const got=line.map(c=>c.w).join(' '), ok=same(got,full)||szyki(full).some(m=>same(got,m)); $$('button',box).forEach(b=>b.disabled=true); end(ok,`<p class="model">${esc(full)} ${say(full)}</p>${ok?'':'<p class="muted">Czasem poprawna jest też inna kolejność. Porównaj miejsce czasownika.</p>'}`); }; };
      draw(); }},
    zmien:{n:'Przekształć',from:id=>rows(window.GRAMTRANS,id).map(([,task,src,res])=>({task,src,res:res.split('##')})),q:(box,x,end)=>{
      box.innerHTML=`<p class="muted">${esc(x.task)}</p><p class="prompt">${esc(x.src)}</p><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Twoja odpowiedź"><div class="row exact"><button class="btn primary" id="go">Sprawdź</button></div>`;
      const t=$('#ti'); t.focus();
      const run=()=>{ if(t.disabled) return; t.disabled=$('#go').disabled=true; const best=closest(t.value,x.res), ok=x.res.some(r=>same(t.value,r));
        end(ok,ok?'':modelHTML(best,t.value,best.m)); };
      nieWiem(t,$('#go')); $('#go').onclick=run; t.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); run(); } }; }}
  };
  const keyOf=x=>x.de||x.task+x.src;
  const missOf_=({x})=>x.de?{de:strip(x.de),pl:x.pl}:{de:x.res[0],pl:x.task+': '+x.src};
  function build(id,type){
    const types=type?[type]:Object.keys(TYPES), seen=(S.gSeen ||= {})[id]||[], used=new Set(), out=[];
    const pools=types.map(t=>{ const p=shuffle(TYPES[t].from(id)), bl=S.gBl?.[id]||[], m=x=>bl.includes(keyOf(x))?-2:seen.indexOf(keyOf(x)); return [t,p.sort((a,b)=>m(a)-m(b))]; });
    for(let i=0;out.length<N&&pools.some(([,p])=>p.length);i++){ const [t,p]=pools[i%pools.length]; let x; while((x=p.shift())&&used.has(keyOf(x))); if(!x) continue; used.add(keyOf(x)); out.push({t,x}); }
    S.gSeen[id]=[...seen.filter(k=>!used.has(k)),...used].slice(-120); save();
    /* zadania, w których ostatnio był błąd, idą pierwsze */
    const bl=S.gBl?.[id]||[], zle=o=>bl.includes(keyOf(o.x)), l=shuffle(out); return [...l.filter(zle),...l.filter(o=>!zle(o))];
  }
  const total=id=>Object.values(TYPES).reduce((n,t)=>n+t.from(id).length,0);
  function drill(id,type){
    const ch=CH.find(c=>c.id===id), back='gramatyka/'+id;
    quizRun({title:'Powtórka: '+ch.title,back,items:build(id,TYPES[type]?type:''),miss:missOf_,po:({x},ok)=>gramWynik(id,keyOf(x),ok),wyz:l=>({w:'gram',nazwa:ch.title,i:l}),render:(box,{t,x},end)=>TYPES[t].q(box,x,end)});
  }
  window.chapterDrill={total,build,TYPES};
  const prev=ROUTES.gramatyka;
  ROUTES.gramatyka=(id,a,b)=>a==='powtorka'&&CH.some(c=>c.id===id)?drill(id,b):prev(id,a,b);
})();
