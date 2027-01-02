'use strict';
/* @@RAZEM-POJEDYNEK: pojedynek na słówka online: wybór zbioru, poczekalnia, pytania z limitem czasu, wynik i nauka od siebie nawzajem.
   Pytania układa zakładający i wszyscy dostają te same; każdy odpowiada u siebie, punkty rywala widać na żywo. */
(()=>{
const R=RAZEM, LIMIT=12000;
/* @@RAZEM-ZBIORY: tylko codzienne, tylko biznesowe, wspólne (w obu) albo własne słówka zakładającego */
const zbiory={
  og:['Codzienne',()=>zApki('og')], biz:['Biznesowe',()=>zApki('biz')],
  ws:['Wspólne',()=>{ const og=new Set(WORDS.filter(w=>!isBiz(w)).map(w=>w.id)); return [...WORDS.filter(w=>isBiz(w)&&og.has(w.id)),...S.custom.filter(w=>w.b===2)]; }],
  moje:['Moje',()=>S.custom.filter(w=>w.deck==='my'&&!w.u)]};
/* „t:<talia>” = folder albo talia zakładającego (js/sprawdz.js i lista folderów niżej) */
const zbior=k=>k.startsWith('t:')?[DECKS().find(d=>d.id===k.slice(2))?.name||'Folder',()=>deckWords(k.slice(2))]:zbiory[k];
const zApki=p=>allWords().filter(w=>inPile(w,p)&&!w.u&&!NIE_SAME.has(w.deck));
const dobre=k=>{ const de=new Set(); return zbior(k)[1]().filter(w=>w.de&&w.pl&&w.de.length<34&&w.pl.length<44&&w.deck!=='mgr-gr'&&!de.has(w.de.toLowerCase())&&de.add(w.de.toLowerCase())); };
const rodzaj=w=>/^(der|die|das) /.test(w.de)?'n':/en$/.test(w.de)?'v':'x';
function pytania(k,n,kier){
  const pula=dobre(k), zapas=pula.length<40?[...pula,...dobre(k==='biz'?'biz':'og')]:pula, znane=wazone(pula.filter(w=>S.srs[w.id])), nowe=shuffle(pula.filter(w=>!S.srs[w.id]));
  /* połowa z tego, co zakładający już ćwiczył, żeby gra była też powtórką */
  const ws=shuffle([...znane.slice(0,Math.ceil(n/2)),...nowe,...znane.slice(Math.ceil(n/2))].slice(0,n));
  return ws.map((w,i)=>{ const naDe=kier==='de'||kier==='mix'&&i%2===1, z=new Set(znaczenia(w.pl)), pole=naDe?'de':'pl', o=[w];
    for(const x of [...shuffle(zapas.filter(x=>rodzaj(x)===rodzaj(w))),...shuffle(zapas)]){ if(o.length>3) break; if(o.some(y=>y.de===x.de||y.pl===x.pl)||znaczenia(x.pl).some(p=>z.has(p))) continue; o.push(x); }
    const op=shuffle(o); return {id:w.id,de:w.de,pl:w.pl,k:naDe?1:0,o:op.map(x=>x[pole]),a:op.indexOf(w)}; });
}
const uklad=u=>{ const g=R.RODZAJE?.[u.g], d=g?{tytul:g.tytul,u,p:g.pytania()}:{tytul:`Pojedynek: ${(u.z.startsWith('t:')?zbior(u.z)[0]:zbior(u.z)[0].toLowerCase())}`,u,p:pytania(u.z,u.n,u.k)}; return u.t?{...d,tytul:d.tytul+', kto pierwszy',tryb:'kto'}:d; };
const limit=q=>q.lim||LIMIT;
R.EKRAN['nowy-pojedynek']=()=>{
  const u={z:S.mode==='sgh'?'biz':'og',n:10,k:'mix',t:0,...(S.razemU||{})}; if(S.razemU?.m!==S.mode) u.z=S.mode==='sgh'?'biz':'og'; if(!(u.z.startsWith('t:')?S.folders.some(f=>'t:f:'+f.id===u.z):zbiory[u.z])) u.z='og';
  const seg=(pole,l)=>`<div class="seg" data-p="${pole}">${l.map(([v,t])=>`<button type="button" data-v="${v}" class="${String(u[pole])===String(v)?'on':''}" aria-pressed="${String(u[pole])===String(v)}">${t}</button>`).join('')}</div>`;
  const rys=()=>{ const ile=dobre(u.z).length;
    view.innerHTML=head('Nowy pojedynek','','razem')+`<section class="card"><h2>Słówka</h2>${seg('z',Object.entries(zbiory).map(([k,x])=>[k,x[0]]))}${S.folders.length?`<p class="muted">Albo z folderu</p>${seg('z',S.folders.map(f=>['t:f:'+f.id,esc(f.n)]))}`:''}<p class="muted">${ile<8?'Za mało słówek na grę: potrzeba co najmniej 8.':ileCzego(ile,['słówko','słówka','słówek'])+(u.z==='ws'?', które są w obu trybach':u.z==='moje'?', które masz dodane; druga osoba pozna je w grze':'')}</p>
      <h2>Pytań</h2>${seg('n',[[10,'10'],[15,'15'],[20,'20']])}<h2>Kierunek</h2>${seg('k',[['mix','Mieszany'],['pl','Na polski'],['de','Na niemiecki']])}<h2>Tryb</h2>${seg('t',TRYBY)}</section><button class="btn primary wide" id="rnowy" ${ile<8?'disabled':''}>Załóż pokój</button>`;
    $$('.seg [data-v]').forEach(b=>b.onclick=()=>{ const p=b.parentNode.dataset.p; u[p]=p==='n'||p==='t'?+b.dataset.v:b.dataset.v; rys(); });
    $('#rnowy').onclick=async e=>{ S.razemU={...u,m:S.mode}; save(); const id=await R.nowy('pojedynek',uklad({z:u.z,n:u.n,k:u.k,t:u.t}),e.target); if(id) R.wejdzDo(id); }; };
  rys(); };

const TRYBY=[[0,'Każdy swoim tempem'],[1,'Kto pierwszy']];
const odp=g=>g.odp||[], dobra=(q,o)=>!!o&&o[0]===(q.t?1:q.a);
/* gry z wyborem odpowiedzi i bez: treść pytania (mc) */
const mc=q=>`<p class="prompt" ${q.k?'':'lang="de"'}>${esc(q.h??(q.k?q.pl:q.de))}</p>${q.s?`<p class="muted center">${esc(q.s)}</p>`:''}${q.say?'<button class="btn say" id="rsay">▶ Jeszcze raz</button>':''}<div class="opts">${q.o.map((o,k)=>`<button class="btn" data-k="${k}" ${q.k?'lang="de"':''}>${esc(o)}</button>`).join('')}</div>`;
/* pasek graczy: punkty i ile pytań za sobą */
const pasek=()=>`<div class="rgracze" id="rgr">${R.gracze().map(([id,g])=>`<div class="${id===R.ja?'ja':''}"><span>${esc(id===R.ja?'Ty':g.n)}</span><b>${g.pkt||0}</b><i style="--p:${odp(g).length/R.P.dane.p.length*100}%"></i></div>`).join('')}</div>`;
R.EKRAN.pojedynek=()=>{
  let gra=false;
  const rys=()=>{
    const P=R.P, m=R.moj(); if(!P) return;
    if(gra){ const g=$('#rgr'); if(g) g.outerHTML=pasek(); return; }
    if(m.koniec) return wynik();
    if(P.start&&P.dane.tryb==='kto'){ gra=true; return R.kto(()=>{ gra=false; rys(); }); }
    const zost=P.start?Date.parse(P.start)-R.teraz():0;
    if(P.start&&zost>-1500){ gra=true; return odliczaj(zost); }
    if(P.start) return pozniej();
    poczekalnia(); };
  function poczekalnia(){
    const P=R.P, sam=!R.inni().length, moja=P.autor===R.ja;
    view.innerHTML=head(esc(P.dane.tytul),P.dane.tryb==='kto'?`${P.dane.p.length} pytań. Punkt dostaje ten, kto pierwszy trafi. Błąd blokuje do następnego.`:`${P.dane.p.length} pytań, ${limit(P.dane.p[0])/1000} s na każde. Im szybciej, tym więcej punktów.`,'razem')+R.zapros()+
      `<section class="card"><h2>W pokoju</h2><ul class="rosoby">${R.gracze().map(([id,g])=>`<li>${esc(g.n)}${id===R.ja?' (Ty)':''}</li>`).join('')}</ul></section>
      <button class="btn primary wide" id="rstart">${sam?(P.dane.tryb==='kto'?'Czekamy na drugą osobę':'Zagram teraz, reszta później'):'Start'}</button>${sam&&P.dane.tryb!=='kto'?'<p class="muted center">Druga osoba dostanie te same pytania, kiedy wejdzie.</p>':''}${moja?'<button class="btn wide" id="rusun">Usuń pokój</button>':''}`+R.pasekSieci;
    if(sam&&P.dane.tryb==='kto') $('#rstart').disabled=true;
    $('#rstart').onclick=async e=>{ e.target.disabled=true; try{ R.przyjmij(await R.rpc('pokoj_start',{pokoj:P.id})); rys(); }catch(x){ toast(CHMURA.tekst(x)); e.target.disabled=false; } };
    const u=$('#rusun'); if(u) u.onclick=async()=>{ try{ await R.rpc('pokoj_usun',{pokoj:P.id,profil:R.ja}); go('razem'); }catch(x){ toast(CHMURA.tekst(x)); } }; }
  function pozniej(){
    const n=odp(R.moj()).length, gr=R.inni().filter(([,g])=>odp(g).length);
    view.innerHTML=head(esc(R.P.dane.tytul),'','razem')+`<section class="card center"><p>${n?`Masz za sobą ${n} z ${R.P.dane.p.length}.`:gr.length?`${esc(gr.map(([,g])=>g.n).join(', '))}: już w grze. Czekają na Ciebie te same pytania.`:'Pytania czekają.'}</p><button class="btn primary wide" id="rgo">${n?'Gram dalej':'Zaczynam'}</button></section>`+R.pasekSieci;
    $('#rgo').onclick=()=>{ gra=true; odliczaj(n?0:3000); }; }
  function odliczaj(ms){
    const kon=performance.now()+ms; view.innerHTML=head(esc(R.P.dane.tytul),'','razem')+pasek()+'<p class="rodl" id="rodl" role="status"></p>';
    const t=()=>{ const el=$('#rodl'); if(!el) return; const s=Math.ceil((kon-performance.now())/1000); if(s<=0) return pytanie(); el.textContent=s; later(t,100); }; t(); }
  function pytanie(){
    const P=R.P, l=odp(R.moj()), i=l.length, q=P.dane.p[i];
    if(!q){ gra=false; R.stan({koniec:1}); return rys(); }
    view.innerHTML=`<header class="ph exh"><h1 class="sr">Pojedynek</h1><div class="exrow"><a class="back" href="#/razem">← wróć</a>${progress(i,P.dane.p.length)}<span class="cnt">${i+1} z ${P.dane.p.length}</span></div></header>`+pasek()+
      `<div class="card slide" id="box"><div class="rczas"><i style="animation-duration:${limit(q)}ms"></i></div><div id="rq">${q.t?'':mc(q)}</div></div>`+R.pasekSieci;
    const t0=performance.now(); let byl=false;
    const daj=(k,kara=0)=>{ if(byl||!$('#box')) return; byl=true; keys(null); const LIM=limit(q), ms=Math.min(LIM,Math.round(performance.now()-t0)), ok=k===(q.t?1:q.a);
      $('.rczas i').style.animationPlayState='paused'; $$('#box [data-k]').forEach(b=>{ b.disabled=true; if(+b.dataset.k===q.a) b.classList.add('right'); else if(+b.dataset.k===k) b.classList.add('wrong'); });
      emit('answer',ok); if(q.id) punkt(q.id,ok); track(1); if(q.t) $('#rq').classList.add('rkoniec');
      R.stan({odp:[...l,[k,ms]],pkt:(R.moj().pkt||0)+(ok?Math.max(5,10+Math.round(10*(1-ms/LIM))-kara):0),...(i+1===P.dane.p.length?{koniec:1}:{})}); const g=$('#rgr'); if(g) g.outerHTML=pasek();
      later(()=>{ if(i+1<P.dane.p.length) return pytanie(); gra=false; rys(); },ok?700:1600); };
    later(()=>daj(-1),limit(q));
    if(q.t) return R.TYPY[q.t](q,$('#rq'),(ok,kara)=>daj(ok?1:0,kara));
    if(q.say){ speak(q.say); $('#rsay').onclick=()=>speak(q.say); }
    $$('#box [data-k]').forEach(b=>b.onclick=()=>daj(+b.dataset.k));
    keys(e=>{ const k=+e.key-1; if(k>=0&&k<q.o.length) daj(k); }); }
  function wynik(){
    const P=R.P, q=P.dane.p, l=R.gracze().sort((a,b)=>(b[1].pkt||0)-(a[1].pkt||0)), czek=l.filter(([,g])=>!g.koniec), ja=R.moj(), in_=R.inni(), sam=!in_.length;
    const wie=(g,i)=>dobra(q[i],odp(g)[i]), nieJa=q.map((x,i)=>i).filter(i=>!wie(ja,i)), kon=in_.filter(([,g])=>g.koniec);
    const odKogo=i=>kon.filter(([,g])=>wie(g,i)).map(([,g])=>g.n), slowo=(i,d)=>`<li><div><span><b class="${gender(q[i].de)}" lang="de">${esc(q[i].de)}</b><br>${esc(q[i].pl)}${d?`<small>${d}</small>`:''}</span></div></li>`;
    const ucze=nieJa.filter(i=>odKogo(i).length), razem=nieJa.filter(i=>!odKogo(i).length), tlumacze=kon.length?q.map((x,i)=>i).filter(i=>wie(ja,i)&&kon.some(([,g])=>!wie(g,i))):[];
    const doDod=nieJa.filter(i=>q[i].id), cz=(t,li)=>li.length?`<h2 class="sec">${t}</h2><ul class="words">${li.join('')}</ul>`:'', rew=in_.concat([[R.ja,ja]]).map(([,g])=>g.rewanz).find(x=>/^[A-Z]{4}$/.test(x||''));
    view.innerHTML=head(sam?'Twój wynik':czek.length?'Czekamy na resztę':l.length>1&&(l[0][1].pkt||0)===(l[1][1].pkt||0)?'Remis':l[0][0]===R.ja?'Wygrywasz':`Wygrywa ${esc(l[0][1].n)}`,'','razem')+
      `<section class="card"><table class="board">${l.map(([id,g])=>`<tr class="${id===R.ja?'on':''}"><td>${esc(g.n)}<br><small class="muted">${g.koniec?`dobrze ${q.filter((x,i)=>wie(g,i)).length} z ${q.length}`:odp(g).length?`w grze: ${odp(g).length} z ${q.length}`:'jeszcze nie zaczyna'}</small></td><td>${g.pkt||0}</td></tr>`).join('')}</table></section>`+
      (sam?R.zapros():`<button class="btn primary wide" id="rrew">${rew?'Dołącz do rewanżu':'Rewanż'}</button>`)+
      (doDod.length?`<button class="btn wide" id="rpowt" ${ja.dod?'disabled':''}>${ja.dod?'Pomyłki są w powtórkach':`Dodaj ${ileCzego(doDod.length,['pomyłkę','pomyłki','pomyłek'])} do powtórek`}</button>`:'')+
      cz('Tego uczysz się od innych',ucze.map(i=>slowo(i,'umie: '+esc(odKogo(i).join(', ')))))+cz('To możesz wytłumaczyć',tlumacze.map(i=>slowo(i,'nie wie: '+esc(kon.filter(([,g])=>!wie(g,i)).map(([,g])=>g.n).join(', ')))))+
      cz(kon.length?'Do wspólnej powtórki':'Do powtórki',razem.map(i=>slowo(i)))+R.pasekSieci;
    const r=$('#rrew'); if(r) r.onclick=async()=>{ if(rew) return R.wejdzDo(rew); /* rewanż z cudzego folderu: nie mam tych słówek, więc te same pytania w nowej kolejności */
      const u=P.dane.u, obcy=u.z?.startsWith('t:')&&P.autor!==R.ja, id=await R.nowy('pojedynek',obcy?{...P.dane,p:shuffle(P.dane.p)}:uklad(u),r); if(id){ await R.stan({rewanz:id}); R.wejdzDo(id); } };
    const d=$('#rpowt'); if(d) d.onclick=()=>{ doDod.forEach(i=>doPowtorek(q[i])); save(); R.stan({dod:1}); d.disabled=true; d.textContent='Pomyłki są w powtórkach'; toast('Dodane do powtórek.'); }; }
  rys(); return rys; };
/* słówko z apki idzie prosto do powtórek, cudze własne najpierw do „Moich” */
function doPowtorek(q){ let w=BY_ID[q.id]; if(!w||w.de!==q.de||/^p:/.test(q.id)){ if(!addCustom(q.de,q.pl)) return; w=S.custom.find(x=>x.de.toLowerCase()===q.de.toLowerCase()); } if(w) rate(w.id,0,true); }
R.doPowtorek=doPowtorek; R.pytania=pytania; R.zbiory=zbiory; R.uklad=uklad; R.mc=mc; R.pasek=pasek; R.TRYBY=TRYBY; R.LIMIT=LIMIT;
})();
