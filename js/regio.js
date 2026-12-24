'use strict';
/* Slang (S), austriacki (A) i szwajcarski (CH): lista z tagami i grupami oraz ćwiczenia.
   Jedno wyrażenie ze zdaniem daje kilka różnych zadań (znaczenie, odwrotnie, luka, szyk, neutralny odpowiednik, rodzajnik, bezokolicznik, słuchanie). */
(()=>{
  const TAGS={
    s:{tag:'S', name:'Slang', sub:'Jak mówi się na co dzień, w sieci i na stoku.', src:()=>REGIO_S},
    a:{tag:'A', name:'Austria', sub:'Słownictwo, powitania i drobne różnice.', src:()=>REGIO_A},
    ch:{tag:'CH', name:'Szwajcaria', sub:'Szwajcarski standard i dialekt z Liechtensteinu.', src:()=>REGIO_CH}
  };
  const key=s=>fold(String(s).replace(/[!?.,]/g,'').replace(/^(der|die|das|de|s)\s+/i,'').trim());
  const ALL=[];
  const find=(ex,de)=>{ const w=String(de).replace(/[!?]/g,'').replace(/^(der|die|das)\s+/i,'').trim(), i=ex.toLowerCase().indexOf(w.toLowerCase()); return i<0?'':ex.slice(i,i+w.length); };
  Object.entries(TAGS).forEach(([t,x])=>{
    const seen=new Set();
    lines(x.src()).forEach(([cat,de,pl,exm,exPl,std])=>{
      const m=(exm||'').match(/\*([^*]+)\*/);
      ALL.push({id:t+':'+de,t,cat,de,pl,ex:(exm||'').replace(/\*/g,''),tgt:m?m[1]:'',exPl:exPl||'',std:std||''}); seen.add(key(de));
    });
    // starsze listy (data/slang.js i data/swiss.js) wchodzą jako uzupełnienie, bez powtórek
    if(t==='s'||t==='a') SLANGS.forEach(s=>{ const tt=s.tag==='AT'?'a':'s'; if(tt!==t||seen.has(key(s.de))) return; seen.add(key(s.de));
      ALL.push({id:t+':'+s.de,t,cat:'Starsza lista',de:s.de,pl:s.pl,ex:s.ex||'',tgt:find(s.ex||'',s.de),exPl:'',std:''}); });
    if(t==='ch') SWISS.groups.forEach(g=>lines(g.text).forEach(([de,pl])=>{ if(seen.has(key(de))) return; seen.add(key(de));
      ALL.push({id:'ch:'+de,t:'ch',cat:'Dialekt: starsza lista',de,pl,ex:'',tgt:'',exPl:'',std:''}); }));
  });
  window.REGIO_ALL=ALL;
  const ofTag=t=>t==='all'?ALL:ALL.filter(e=>e.t===t);
  const cats=t=>[...new Set(ofTag(t).map(e=>e.cat))];
  const dialect=e=>e.t==='ch'&&/^Dialekt/.test(e.cat);   // syntezator czyta dialekt po niemiecku, więc bez odsłuchu
  const rg=()=>S.rg||(S.rg={});
  const rec=(id,ok)=>{ const r=rg()[id]||(rg()[id]={ok:0,n:0}); r.n++; if(ok) r.ok++; save(); };
  const bold=e=>{ const t=esc(e.ex); if(!e.tgt) return t; const g=esc(e.tgt), i=t.indexOf(g); return i<0?t:t.slice(0,i)+'<b>'+g+'</b>'+t.slice(i+g.length); };
  const pickN=(arr,n)=>shuffle(arr).slice(0,n);

  /* ---------- strona główna działu ---------- */
  function hub(){
    view.innerHTML=head('Slang i dialekty','Slang (S), Austria (A) i Szwajcaria (CH).','ucz')+
      lead('#/regio/all/cwicz','Wszystko naraz','Slang, Austria i Szwajcaria wymieszane.','Ćwicz')+`<div class="list">${Object.entries(TAGS).map(([t,x])=>`<section class="tile"><div><h3>${x.name} <em class="tag">(${x.tag})</em></h3><p>${x.sub}</p><p class="muted">${ofTag(t).length} wyrażeń w ${cats(t).length} grupach</p>
        <div class="row"><a class="btn" href="#/regio/${t}/cwicz">Ćwicz</a><a class="btn" href="#/regio/${t}">Lista</a></div></div></section>`).join('')}</div>
      <p class="note">Etykiety: (S) slang, (A) Austria, (CH) Szwajcaria. Wiele wyrażeń ma obok neutralny odpowiednik, więc widzisz, co wypiera co. Zapis dialektu szwajcarskiego jest przybliżony i różni się między miejscowościami.</p>`;
  }

  /* ---------- lista ---------- */
  /* najpierw kategorie, po wyborze hasła tej kategorii (adres regio/s/k2, więc „wstecz” telefonu działa); szukanie po całości działa na obu ekranach */
  function list(t,k){
    const x=TAGS[t]; if(!x) return hub(); const kat=cats(t), cat=k===undefined?null:kat[k]; if(k!==undefined&&!cat) return location.replace('#/regio/'+t);
    view.innerHTML=head(cat?esc(cat):`${x.name} (${x.tag})`,cat?`${x.name}: ${ileCzego(ofTag(t).filter(e=>e.cat===cat).length,['wyrażenie','wyrażenia','wyrażeń'])}`:x.sub,cat?'regio/'+t:'regio')+
      `<div class="row regq"><input id="q" class="search" placeholder="Szukaj w całej liście…" aria-label="Szukaj w całej liście"><a class="btn primary" href="#/regio/${t}/cwicz">Ćwicz</a></div><div id="out"></div>`;
    const wiersz=e=>`<li><div>${dialect(e)?'':say(e.de)}<span><b lang="de">${esc(e.de)}</b><br>${esc(e.pl)}${e.ex?`<small lang="de">${bold(e)}${e.exPl?` · <span class="muted">${esc(e.exPl)}</span>`:''}</small>`:''}${e.std?`<small class="muted">neutralnie: ${esc(e.std)}</small>`:''}</span></div><button class="mini star ${S.custom.some(c=>c.de===e.de)?'on':''}" data-rg="${esc(e.id)}" title="Do moich słówek" aria-label="Do moich słówek: ${esc(e.de)}">★</button></li>`;
    const draw=q=>{ const out=$('#out');
      if(!q&&!cat){ out.innerHTML=`<div class="list" id="cats">${kat.map((c,i)=>`<a class="tile" data-c="${i}" href="#/regio/${t}/k${i}"><div><h3>${esc(c)}</h3><p>${ileCzego(ofTag(t).filter(e=>e.cat===c).length,['wyrażenie','wyrażenia','wyrażeń'])}</p></div></a>`).join('')}</div>`; return; }
      out.innerHTML='<ul class="words"></ul>'; wPorcjach($('ul',out),ofTag(t).filter(e=>q?fold(e.de+' '+e.pl+' '+e.std).includes(q):e.cat===cat),wiersz,'<li>Nic nie pasuje.</li>');
    };
    $('#out').onclick=e=>{ const b=e.target.closest('[data-rg]'); if(!b) return; const x=ALL.find(z=>z.id===b.dataset.rg); addCustom(x.de,x.pl,x.ex); b.classList.add('on'); toast('W Twoich słówkach: '+x.de); };
    $('#q').oninput=e=>draw(fold(e.target.value.trim())); draw('');
  }

  /* ---------- zadania: z jednego wyrażenia i zdania wychodzi kilka różnych ćwiczeń ---------- */
  const KINDS={
    mean:['Znaczenie','co to znaczy (niemiecki → polski)'],
    rev:['Odwrotnie','jak to powiedzieć po niemiecku'],
    gap:['Luka w zdaniu','uzupełnij brakujące słowo'],
    szyk:['Szyk zdania','układanie z klocków albo tłumaczenie'],
    std:['Neutralnie','jak to samo brzmi standardowo'],
    art:['Rodzajnik','der, die czy das'],
    inf:['Bezokolicznik','od jakiego czasownika ta forma'],
    listen:['Słuchanie','posłuchaj zdania i wybierz znaczenie']
  };
  const can={
    mean:e=>true, rev:e=>true,
    gap:e=>e.ex&&e.tgt&&e.ex.includes(e.tgt),
    szyk:e=>e.ex&&tokens(e.ex).length>=3&&e.exPl,
    std:e=>!!e.std,
    art:e=>/^(der|die|das) \S/i.test(e.de),
    inf:e=>e.ex&&e.tgt&&/^[A-Za-zäöüÄÖÜß]+$/.test(e.de)&&/(en|ern|eln)$/i.test(e.de)&&!/\s/.test(e.tgt)&&e.tgt.toLowerCase()!==e.de.toLowerCase(),
    listen:e=>e.ex&&e.exPl&&!dialect(e)
  };
  const plain=de=>de.replace(/^(der|die|das)\s+/i,'');
  // wybór albo wpisanie; w trybie „Trudniej” tam, gdzie wpisywanie ma sens, jest pole tekstowe
  const ask=(box,html,opts,right,end,info,o={})=>{
    if(o.typed&&S.hard){ typed(box,html,o.models||[right],end,info,o.pl); dsw(box,()=>ask(box,html,opts,right,end,info,o)); return; }
    const h=S.hard,c=S.full; S.hard=S.full=false; choice(box,html,opts,right,end,info,o.pl); S.hard=h; S.full=c;
    if(o.typed) dsw(box,()=>ask(box,html,opts,right,end,info,o));
  };
  const others=(e,field,pool,n=3)=>{
    const val=x=>field==='tgt'?x.tgt:x[field]; let c=pool.filter(x=>x.id!==e.id&&val(x)&&val(x).toLowerCase()!==val(e).toLowerCase());
    c=[...new Map(shuffle(c).map(x=>[val(x).toLowerCase(),x])).values()];
    return c.slice(0,n).map(val);
  };
  const info=e=>()=>e.ex?`<p class="model" lang="de">${bold(e)}</p>${e.exPl?`<p class="muted">${esc(e.exPl)}</p>`:''}${e.std?`<p class="muted">neutralnie: ${esc(e.std)}</p>`:''}`:(e.std?`<p class="muted">neutralnie: ${esc(e.std)}</p>`:'');
  const RENDER={
    mean:(box,e,end,pool)=>ask(box,`<p class="prompt" lang="de">${esc(e.de)} <em class="tag">(${TAGS[e.t].tag})</em></p>${e.ex?`<p class="muted" lang="de">${bold(e)}</p>`:''}`,[e.pl,...others(e,'pl',pool)],e.pl,end,info(e)),
    rev:(box,e,end,pool)=>ask(box,`<p class="prompt">${esc(e.pl)}</p><p class="muted">Jak to powiedzieć w wersji ${TAGS[e.t].name}?</p>`,[e.de,...others(e,'de',pool)],e.de,end,info(e),{typed:true,models:[e.de,plain(e.de)]}),
    gap:(box,e,end,pool)=>{ const i=e.ex.indexOf(e.tgt), s=esc(e.ex.slice(0,i))+'<span class="gap">_____</span>'+esc(e.ex.slice(i+e.tgt.length));
      ask(box,`<p class="prompt" lang="de">${s}</p><p class="muted">${esc(e.exPl||e.pl)}</p>`,[e.tgt,...others(e,'tgt',pool)],e.tgt,end,info(e),{typed:true,pl:e.exPl}); },
    std:(box,e,end,pool)=>ask(box,`<p class="prompt" lang="de">${esc(e.de)} <em class="tag">(${TAGS[e.t].tag})</em></p><p class="muted">${esc(e.pl)}<br>Jak to brzmi neutralnie, w Hochdeutsch?</p>`,[e.std,...others(e,'std',pool)],e.std,end,info(e),{typed:true,models:[e.std,plain(e.std)]}),
    art:(box,e,end)=>{ const m=e.de.match(/^(der|die|das)\s+(.+)$/i); ask(box,`<p class="prompt" lang="de">___ ${esc(m[2])}</p><p class="muted">${esc(e.pl)} <em class="tag">(${TAGS[e.t].tag})</em></p>`,['der','die','das'],m[1].toLowerCase(),end,info(e),{typed:true}); },
    inf:(box,e,end,pool)=>{ const s=bold(e); ask(box,`<p class="prompt" lang="de">${s}</p><p class="muted">Od jakiego czasownika jest ta forma? (${esc(e.pl)})</p>`,[e.de,...others(e,'de',pool.filter(x=>can.inf(x)))],e.de,end,info(e),{typed:true}); },
    listen:(box,e,end,pool)=>{ ask(box,`<p class="muted">Posłuchaj i wybierz, co to znaczy:</p><p class="prompt">${say(e.ex)}</p>`,[e.exPl,...others(e,'exPl',pool.filter(x=>x.exPl))],e.exPl,end,()=>`<p class="model" lang="de">${bold(e)}</p>`); setTimeout(()=>speak(e.ex),150); },
    szyk:(box,e,end)=>{
      const redo=()=>RENDER.szyk(box,e,end);
      if(S.hard){ typed(box,`<p class="prompt">${esc(e.exPl)}</p><p class="muted">Przetłumacz na niemiecki (${TAGS[e.t].name}).</p>`,[e.ex],end,info(e)); dsw(box,redo); return; }
      let bank=shuffle(tokens(e.ex).map((t,i)=>({t,i}))), line=[];
      const draw=()=>{
        box.innerHTML=`<p class="prompt">${esc(e.exPl)}</p><div class="chips line">${line.map((x,k)=>`<button data-l="${k}">${esc(x.t)}</button>`).join('')}</div><div class="chips">${bank.map((x,k)=>`<button data-b="${k}">${esc(x.t)}</button>`).join('')}</div>`;
        $$('[data-b]',box).forEach(b=>b.onclick=()=>{ line.push(...bank.splice(+b.dataset.b,1));
          if(!bank.length){ draw(); $$('button',box).forEach(z=>z.disabled=true); end(same(line.map(x=>x.t).join(' '),e.ex),info(e)()); } else draw(); });
        $$('[data-l]',box).forEach(b=>b.onclick=()=>{ bank.push(...line.splice(+b.dataset.l,1)); draw(); });
        dsw(box,redo);
      };
      draw(); }
  };
  // jak często wyrażenie wraca: najpierw nowe i te, z którymi były błędy
  const weight=e=>{ const r=rg()[e.id]; return r?1+Math.max(0,r.n-r.ok)*3+(r.n<3?1:0):4; };
  const draw1=(pool,used)=>{ const c=pool.filter(e=>!used.has(e.id)), arr=c.length?c:pool; let tot=arr.reduce((a,e)=>a+weight(e),0), r=Math.random()*tot; for(const e of arr){ r-=weight(e); if(r<=0) return e; } return arr[0]; };
  function makeTasks(t,cat,kind,n){
    const pool=ofTag(t).filter(e=>!cat||e.cat===cat), big=ofTag(t), used=new Set(), out=[];
    const kinds=kind==='mix'?Object.keys(KINDS).filter(k=>k!=='listen'||wolno('sluch')):[kind];
    for(let i=0;i<n*3&&out.length<n;i++){
      const e=draw1(pool.filter(x=>kinds.some(k=>can[k](x))),used); if(!e) break;
      const ok=kinds.filter(k=>can[k](e)); const last=out.length?out[out.length-1].kind:'';
      const k=shuffle(ok.filter(z=>z!==last)).concat(ok)[0]; used.add(e.id); out.push({e,kind:k,pool:pool.length>=8?pool:big});
    }
    return out;
  }
  function practice(t){
    const x=TAGS[t]||{name:'Wszystko razem',tag:'S/A/CH'}; let cat='', kind='mix';
    view.innerHTML=head(`Ćwiczenia: ${x.name}`,'Jedno wyrażenie, różne zadania.',t==='all'?'regio':'regio/'+t)+
      `<div class="card"><h2>Rodzaj zadań</h2><div class="seg" id="kinds"><button data-k="mix" class="on">mieszane</button>${Object.entries(KINDS).map(([k,[n]])=>`<button data-k="${k}">${n}</button>`).join('')}</div>
       <p class="muted" id="kd">Wszystkie rodzaje po kolei.</p>
       <h2>Grupa</h2><select id="cat" aria-label="Grupa"><option value="">wszystkie grupy</option>${cats(t).map(c=>`<option>${esc(c)}</option>`).join('')}</select>
       <div class="row"><button class="btn primary" id="go">Start (12 zadań)</button></div>
       <p class="note">Przełącznik Prościej / Trudniej w zadaniu zmienia wybór na wpisywanie, a układanie z klocków na tłumaczenie.</p></div>`;
    $$('#kinds [data-k]').forEach(b=>b.onclick=()=>{ kind=b.dataset.k; $$('#kinds [data-k]').forEach(z=>z.classList.toggle('on',z===b)); $('#kd').textContent=kind==='mix'?'Wszystkie rodzaje po kolei.':KINDS[kind][1]; });
    $('#cat').onchange=e=>{ cat=e.target.value; };
    $('#go').onclick=()=>{ const items=makeTasks(t,cat,kind,12);
      if(!items.length) return toast('Dla tego wyboru nie ma zadań. Zmień rodzaj albo grupę.');
      quizRun({title:`${x.name}: zadania`,back:'regio/'+t+'/cwicz',items,render:(box,task,end)=>
        RENDER[task.kind](box,task.e,(ok,inf)=>{ rec(task.e.id,!!ok); end(ok,inf); },task.pool)}); };
  }

  ROUTES.regio=(t,mode)=>{ if(!t) return hub(); if(mode==='cwicz') return practice(t); return list(t,/^k\d+$/.test(mode||'')?+mode.slice(1):undefined); };
  ROUTES.slang=()=>{ location.replace('#/regio/s'); };
  ROUTES.swiss=()=>{ location.replace('#/regio/ch'); };
})();
