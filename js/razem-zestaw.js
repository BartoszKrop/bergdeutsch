'use strict';
/* @@RAZEM-ZESTAW: wspólny zestaw zadań (egzamin SGH albo codzienny). Każdy robi te same zadania u siebie; cudzą odpowiedź widać dopiero po oddaniu
   swojej. Luki i zdania liczą się same, teksty ocenia druga osoba: lista kontrolna i uwaga. Szkice zostają w telefonie do oddania. */
(()=>{
const R=RAZEM, {E,dla,pull,parseGap,gapText,letters,drawLetters,SPR}=BIZ;
const RODZ={luki:['Luki w tekście','ok. 5 min','luki'],zdania:['Zdania do przetłumaczenia','5 zdań','tlum'],stresz:['Streszczenie','tekst po polsku, piszesz po niemiecku','stresz'],pisma:['Pismo','Anfrage, Angebot, Mängelrüge','pisma'],tematy:['Temat ustny','odpowiedź na pytanie','tematy'],tlum:['Tłumaczenie','z polskiego na niemiecki','tlum'],sluch:['Słuchanka','słuchacie i odpowiadacie','sluch']};
const POZ={lic:['Licencjat',['luki','stresz','pisma','tematy'],['luki','tematy']],mgr:['Magisterka',['luki','stresz','pisma','tematy','tlum'],['luki','tematy']],og:['Codzienny',['zdania','luki','stresz','tlum'],['zdania','luki']]};
const wspolne=l=>l.filter(x=>!x.own), ZR={luki:'gaps',stresz:'summaries',tlum:'translations'};
/* losowanie tą samą „torbą” co zwykłe zadania, więc zestawy się nie powtarzają; bez własnych tekstów z importu, bo druga osoba ich nie ma */
function zadanie(k,lv){
  const los=l=>pull('r'+lv+k,l.map(x=>x.id));
  if(k==='zdania') return {k,l:shuffle(SENT.filter(s=>s.de[0].split(' ').length>4&&s.de[0].length<80)).slice(0,5).map(s=>[s.pl,s.de.slice(0,4)])};
  if(k==='pisma'){ const id=los(drawLetters(lv)), l=letters(lv).find(x=>x.id===id); return {k,id,n:Math.floor(Math.random()*l.tasks.length)}; }
  if(k==='tematy'){ const id=los(E.topics); return {k,id,n:Math.floor(Math.random()*E.topics.find(t=>t.id===id).q.length)}; }
  return {k,id:los(wspolne(dla(lv,ZR[k])))};
}
/* treść zadania z danych apki: polecenie, materiał, wzór i lista kontrolna */
function tresc(z,lv){
  if(z.k==='zdania') return {t:'Zdania',l:z.l};
  if(z.k==='sluch') return R.SLUCH.tresc(z.x);
  if(z.k==='pisma'){ const l=letters(lv).find(x=>x.id===z.id); return l&&{t:l.title,pol:l.tasks[z.n],pom:[['Budowa pisma',`<ol>${l.structure.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`],['Zwroty',`<ul class="words">${l.phrases.filter(x=>x[1]).map(([de,pl])=>`<li><div><span><b lang="de">${esc(de)}</b><br>${esc(pl)}</span></div></li>`).join('')}</ul>`]],wzor:l.model,spr:SPR.pisma}; }
  if(z.k==='tematy'){ const t=E.topics.find(x=>x.id===z.id); return t&&{t:t.title,pol:t.q[z.n],de:1,pom:[['Słówka do tematu',`<ul class="words">${t.words.map(([de,pl])=>`<li><div><span><b lang="de">${esc(de)}</b><br>${esc(pl)}</span></div></li>`).join('')}</ul>`]],wzor:t.model,spr:SPR.tematy}; }
  const x=E[ZR[z.k]].find(x=>x.id===z.id); if(!x) return null;
  if(z.k==='luki') return {t:x.title,g:x};
  return z.k==='stresz'?{t:x.title,pol:'Streść ten tekst po niemiecku.',mat:x.pl,wzor:x.model,spr:x.points}:{t:x.title,pol:'Przetłumacz na niemiecki.',mat:x.pl,wzor:x.de,spr:SPR.tlum};
}
const uklad=u=>({tytul:(u.lv==='og'?'Zestaw: ':'Egzamin: ')+POZ[u.lv][0].toLowerCase(),u,z:u.k.map(k=>zadanie(k,u.lv))});
/* „Losuj egzamin”: luki, pismo i temat ustny na poziomie z ustawień, od razu do robienia samemu */
R.EKRAN.losuj=()=>R.sam(uklad({lv:S.sghLv==='mgr'?'mgr':'lic',k:['luki','pisma','tematy']}));
const sluch=()=>R.P?.dane.u.k[0]==='sluch', dom=()=>sluch()?'radio':S.mode==='sgh'?'razem/egzamin':'razem';
R.EKRAN['nowy-zestaw']=()=>{
  const u={lv:S.mode==='sgh'?(S.sghLv==='mgr'?'mgr':'lic'):'og'}; u.k=[...POZ[u.lv][2]];
  const rys=()=>{
    view.innerHTML=head(S.mode==='sgh'?'Nowy egzamin':'Nowy zestaw','',S.mode==='sgh'?'razem/egzamin':'razem')+`<section class="card rwyb"><h2>Poziom</h2><div class="seg">${Object.entries(POZ).filter(([k])=>S.mode!=='sgh'||k!=='og').map(([k,x])=>`<button type="button" data-lv="${k}" class="${u.lv===k?'on':''}" aria-pressed="${u.lv===k}">${x[0]}</button>`).join('')}</div>
      <h2>Zadania</h2>${POZ[u.lv][1].map(k=>`<label class="check"><input type="checkbox" data-k="${k}" ${u.k.includes(k)?'checked':''}><span>${RODZ[k][0]}<br><small class="muted">${k==='pisma'&&u.lv==='mgr'?'Anfrage, Angebot, Lieferverzug i inne':RODZ[k][1]}</small></span></label>`).join('')}</section>${S.mode==='sgh'?`<button class="btn primary wide" id="rsam" ${u.k.length?'':'disabled'}>Rozwiązuję sam</button>`:''}<button class="btn ${S.mode==='sgh'?'':'primary'} wide" id="rnowy" ${u.k.length?'':'disabled'}>${S.mode==='sgh'?'Rozwiązuję z kimś':'Losuj i załóż pokój'}</button>`;
    $$('[data-lv]').forEach(b=>b.onclick=()=>{ u.lv=b.dataset.lv; u.k=[...POZ[u.lv][2]]; rys(); });
    $$('[data-k]').forEach(c=>c.onchange=()=>{ u.k=POZ[u.lv][1].filter(k=>$(`[data-k=${k}]`).checked); $$('#rnowy,#rsam').forEach(b=>b.disabled=!u.k.length); });
    const rs=$('#rsam'); if(rs) rs.onclick=()=>R.sam(uklad({lv:u.lv,k:u.k}));
    $('#rnowy').onclick=async e=>{ if(!CHMURA.kod) return go('razem'); const id=await R.nowy('zestaw',uklad({lv:u.lv,k:u.k}),e.target); if(id) R.wejdzDo(id); }; };
  rys(); };

const zad=()=>R.P.dane.z, lv=()=>R.P.dane.u.lv, oddane=(g,i)=>g['z'+i], SK=i=>`bergdeutsch.szkic.${R.ja}.${R.P.id}.${i}`;
const wszystkie=g=>zad().every((z,i)=>oddane(g,i));
/* oceny tekstu osoby `kogo` wystawione przez innych: [imię, {c: spełnione, n: ile punktów, u: uwaga}] */
const oceny=(kogo,i)=>R.gracze().filter(([id,g])=>id!==kogo&&g[`u:${kogo}:${i}`]).map(([,g])=>[g.n,g[`u:${kogo}:${i}`]]);
/* wynik zadania 0–1; null = jeszcze nieocenione */
function ile(id,g,i){ const o=oddane(g,i); if(!o) return null; if(o.m) return o.p/o.m; const l=oceny(id,i).filter(([,u])=>u.n); return l.length?l.reduce((a,[,u])=>a+u.c.length/u.n,0)/l.length:g['s'+i]?g['s'+i].c.length/g['s'+i].n:null; } /* s0, s1…: własna ocena, liczy się, dopóki nie ma cudzej */
const proc=(id,g)=>{ const l=zad().map((z,i)=>ile(id,g,i)).filter(x=>x!==null); return l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*100):null; };
/* wynik na listę pokoi: „koniec”, gdy oddane są wszystkie zadania; procent dopisuje się po ocenach */
const podlicz=()=>{ const m=R.moj(), p=proc(R.ja,m), k=wszystkie(m)?1:0; if((m.pkt??null)!==p&&p!==null||(m.koniec||0)!==k) R.stan({pkt:p||0,koniec:k}); };
const slow=t=>(t.trim().match(/\S+/g)||[]).length;
R.EKRAN.zestaw=([nr])=>{
  const i=+nr, z=nr!==undefined&&zad()[i], t=z&&tresc(z,lv());
  if(!z) return spis(); if(!t){ view.innerHTML=head('Zadanie','','razem/'+R.P.id)+'<p class="note">Tego zadania nie ma w Twojej wersji apki. Zamknij ją i otwórz ponownie.</p>'; return null; }
  return oddane(R.moj(),i)?porownanie(i,z,t):robie(i,z,t); };

function spis(){
  const rys=()=>{ if(!R.P) return; podlicz(); const P=R.P, G=R.gracze(), solo=P.id===R.SOLO, sam=G.length<2, m=R.moj(), gotowi=(solo||!sam)&&G.every(([,g])=>wszystkie(g));
    const stanZ=(id,g,i)=>{ const o=oddane(g,i), x=ile(id,g,i); return o?x===null?'oddane':Math.round(x*100)+'%':g['p'+i]?`pisze, ${ileCzego(g['p'+i],['słowo','słowa','słów'])}`:'jeszcze nie'; };
    const doOceny=zad().flatMap((z,i)=>oddane(m,i)?R.inni().filter(([id,g])=>g['z'+i]?.t&&!m[`u:${id}:${i}`]).map(([,g])=>[i,g.n]):[]), pr=G.map(([id,g])=>[id,g,proc(id,g)]).sort((a,b)=>(b[2]??-1)-(a[2]??-1));
    const rew=G.map(([,g])=>g.rewanz).find(x=>/^[A-Z]{4}$/.test(x||''));
    view.innerHTML=head(esc(P.dane.tytul),sam&&!(solo&&gotowi)?'':gotowi?doOceny.length?'Wszystko oddane. Zostało sprawdzić się nawzajem.':'Wszystko oddane.':'Cudzą odpowiedź widać, gdy oddasz swoją.',dom())+(solo?'':sam?R.zapros():'')+
      (gotowi?`<section class="card"><table class="board">${pr.map(([id,g,p])=>`<tr class="${id===R.ja?'on':''}"><td>${esc(g.n)}</td><td>${p===null?solo?'oceń swoje teksty':'czeka na ocenę':p+'%'}</td></tr>`).join('')}</table></section>`:'')+
      (doOceny.length?`<a class="btn primary wide" href="#/razem/${P.id}/${doOceny[0][0]}">Sprawdź: ${esc(doOceny[0][1])}, ${RODZ[zad()[doOceny[0][0]].k][0].toLowerCase()}</a>`:'')+
      (sluch()&&!oddane(m,0)?`<a class="btn primary wide" href="#/razem/${P.id}/0">Słuchaj i odpowiadaj</a>`:'')+
      `<div class="list">${zad().map((z,i)=>{ const t=tresc(z,lv()); return `<a class="tile" href="#/razem/${P.id}/${i}">${tileIcon('#/x/'+RODZ[z.k][2])}<div><h3>${RODZ[z.k][0]}</h3><p>${esc(t?.t||'')}</p><p class="rstan">${G.map(([id,g])=>`<span class="${oddane(g,i)?'jest':''}">${esc(id===R.ja?'Ty':g.n)}: ${stanZ(id,g,i)}</span>`).join('')}</p></div></a>`; }).join('')}</div>`+
      (solo?'<section class="zkims"><button class="btn wide" id="rzkims">Rozwiąż z kimś</button><p class="muted center">Dostanie te same zadania. Twoje odpowiedzi zobaczy, gdy odda swoje.</p></section>':'')+(gotowi&&sluch()?'<a class="btn wide" href="#/radio">Następna słuchanka</a>':gotowi?`<button class="btn wide" id="rrew">${solo?'Następny egzamin':rew?'Dołącz do następnego zestawu':'Następny zestaw'}</button>`:'')+(sam&&!solo&&P.autor===R.ja&&!zad().some((z,i)=>oddane(m,i))?'<button class="btn wide" id="rusun">Usuń pokój</button>':'')+R.pasekSieci;
    const r=$('#rrew'); if(r) r.onclick=async()=>{ if(solo) return R.sam(uklad(P.dane.u)); if(rew) return R.wejdzDo(rew); const id=await R.nowy('zestaw',uklad(P.dane.u),r); if(id){ await R.stan({rewanz:id}); R.wejdzDo(id); } };
    const zk=$('#rzkims'); if(zk) zk.onclick=()=>R.zKims(zk);
    const u=$('#rusun'); if(u) u.onclick=async()=>{ try{ await R.rpc('pokoj_usun',{pokoj:P.id,profil:R.ja}); go(dom()); }catch(x){ toast(CHMURA.tekst(x)); } }; };
  rys(); return rys; }

/* ---------- moje zadanie ---------- */
function robie(i,z,t){
  const P=R.P, wroc='razem/'+P.id, oddaj=o=>{ try{ localStorage.removeItem(SK(i)); }catch(e){} R.stan({['z'+i]:o,['p'+i]:0}); podlicz(); track(o.m||5); route(); };
  const szkic=readJSON(SK(i),null), zapiszSz=v=>{ try{ localStorage.setItem(SK(i),JSON.stringify(v)); }catch(e){} };
  let cz=null; const postep=n=>{ clearTimeout(cz); cz=setTimeout(()=>{ if(R.P?.id===P.id&&!oddane(R.moj(),i)) R.stan({['p'+i]:n}); },3000); };
  const inni='<p class="muted" id="rinni"></p>', rysInni=()=>{ const el=$('#rinni'); if(el) el.textContent=R.inni().map(([,g])=>`${g.n}: ${oddane(g,i)?'oddane':g['p'+i]?'pisze, słów: '+g['p'+i]:'jeszcze nie'}`).join(' · '); };
  if(z.k==='sluch') R.SLUCH.robie({t,wroc,inni,szkic,zapisz:zapiszSz,postep,oddaj:o=>{ clearTimeout(cz); oddaj(o); }});
  else if(z.k==='luki'){
    view.innerHTML=head(esc(t.t),'Dotknij słowa, żeby wpisać je w zaznaczoną lukę.',wroc)+inni+'<div class="card" id="gbox"></div>'+R.pasekSieci;
    /* oddanie jest jedno: puste luki pytają o potwierdzenie */
    $('#gbox').addEventListener('click',e=>{ if(!e.target.closest('#chk')) return; const p=$$('#gbox .gapbtn').filter(b=>/^\d+$/.test(b.textContent)).length; if(p&&!confirm(`Puste luki: ${p}. Oddać mimo to?`)){ e.stopPropagation(); e.preventDefault(); } },true);
    gapText($('#gbox'),parseGap(t.g),(n,m,odp)=>{ clearTimeout(cz); oddaj({p:n,m,o:odp}); });
  } else if(z.k==='zdania'){
    view.innerHTML=head('Zdania','Przetłumacz na niemiecki.',wroc)+inni+`<form class="card" id="rzd">${t.l.map(([pl],k)=>`<label>${esc(pl)}<textarea lang="de" rows="2" data-z="${k}" autocapitalize="sentences" spellcheck="false">${esc(szkic?.[k]||'')}</textarea></label>`).join('')}<button class="btn primary wide">Oddaję</button></form>`+R.pasekSieci;
    const l=()=>$$('[data-z]').map(x=>x.value.trim());
    $('#rzd').oninput=()=>{ zapiszSz(l()); postep(slow(l().join(' '))); };
    $('#rzd').onsubmit=e=>{ e.preventDefault(); const v=l(); if(!v.some(Boolean)) return toast('Najpierw coś napisz.'); clearTimeout(cz); const o=v.map((x,k)=>[x,x?judge(x,zSzykiem(t.l[k][1]))?1:0:0]); oddaj({p:o.filter(x=>x[1]).length,m:o.length,o}); };
  } else {
    view.innerHTML=head(esc(t.t),'',wroc)+`<p class="note" ${t.de?'lang="de"':''}>${esc(t.pol)}</p>`+(t.mat?`<div class="card"><p style="white-space:pre-line">${esc(t.mat)}</p></div>`:'')+(t.pom||[]).map(([n,h])=>`<details class="card"><summary>${n}</summary>${h}</details>`).join('')+inni+
      `<textarea id="draft" lang="de" rows="10" aria-label="Twój tekst" placeholder="${z.k==='tematy'?'Powiedz to na głos, potem zapisz najważniejsze zdania':'Twój tekst po niemiecku'}">${esc(szkic||'')}</textarea><div class="row"><span class="muted" id="count"></span>${SR?'<button class="btn" id="mic">Podyktuj</button>':''}</div><button class="btn primary wide" id="roddaj">Oddaję</button>`+R.pasekSieci;
    const d=$('#draft'), upd=()=>$('#count').textContent='Słów: '+slow(d.value); upd();
    d.oninput=()=>{ zapiszSz(d.value); upd(); postep(slow(d.value)); };
    const m=$('#mic'); if(m) m.onclick=()=>listen(x=>{ d.value=(d.value?d.value+' ':'')+x; d.oninput(); },{dlugo:true});
    $('#roddaj').onclick=()=>{ if(slow(d.value)<5) return toast('Napisz chociaż jedno, dwa zdania.'); clearTimeout(cz); oddaj({t:d.value.trim().slice(0,9000)}); };
  }
  rysInni(); return rysInni; }

/* ---------- porównanie ---------- */
function porownanie(i,z,t){
  const P=R.P, wroc='razem/'+P.id; let brudne=false;
  const rys=()=>{
    if(!R.P) return; if(document.activeElement?.matches?.('#view textarea')){ brudne=true; return; } brudne=false; podlicz();
    const G=R.gracze(), maja=G.filter(([,g])=>oddane(g,i)), czek=G.filter(([,g])=>!oddane(g,i)), ty=id=>id===R.ja, otw=new Set($$('#view details[open]').map(x=>x.dataset.d));
    let h=head(esc(t.t),'',wroc)+(P.id===R.SOLO?'':G.length<2?'<p class="note">Oddane. Porównanie pojawi się, gdy ktoś dołączy do pokoju.</p>':czek.length?`<p class="note">Jeszcze nie oddane: ${esc(czek.map(([,g])=>g.n).join(', '))}.</p>`:'');
    if(z.k==='luki'||z.k==='zdania'){
      const luki=z.k==='luki'?parseGap(t.g).gaps:null, wiersze=luki?luki.map((g,k)=>['Luka '+(k+1),g[0]]):t.l.map(([pl,de])=>[pl,de[0]]);
      h+=`<section class="card"><table class="board">${maja.map(([id,g])=>`<tr class="${ty(id)?'on':''}"><td>${esc(g.n)}</td><td>${g['z'+i].p} z ${g['z'+i].m}</td></tr>`).join('')}</table></section><ol class="rpor">${wiersze.map(([n,w],k)=>{
        const o=maja.map(([id,g])=>[ty(id)?'Ty':g.n,...(g['z'+i].o?.[k]||['',0])]), rozne=new Set(o.map(x=>!!x[2])).size>1; return `<li class="${rozne?'rozne':''}"><p class="muted">${esc(n)}</p><p lang="de"><b>${esc(w)}</b> ${say(w)}</p>${o.map(([kto,v,ok])=>`<p class="${ok?'ok':'zle'}">${ok?'✓':'✗'} ${esc(kto)}${ok&&String(v)===w?'':': <span lang="de">'+esc(v||'puste')+'</span>'}</p>`).join('')}</li>`; }).join('')}</ol>${maja.length>1?'<p class="muted">Zaznaczone są te, które ktoś z Was ma dobrze, a ktoś źle. Wytłumaczcie je sobie.</p>':''}`;
      if(luki) h+=`<details class="card" data-d="tekst"><summary>Cały tekst</summary><p style="white-space:pre-line">${tap(t.g.text.replace(/\{([^}|]+)[^}]*\}/g,'$1'))}</p></details>`;
    } else {
      const karta=([id,g])=>{ const moje=ty(id), o=oceny(id,i), u=R.moj()[`u:${id}:${i}`];
        if(z.k==='sluch') return R.SLUCH.karta({id,g,moje,odp:g['z'+i].q||[],t,moja:u,oceny:o});
        return `<section class="card rtekst"><h2>${moje?'Twój tekst':esc(g.n)}</h2><p lang="de" style="white-space:pre-line">${moje?esc(g['z'+i].t):tap(g['z'+i].t)}</p>${moje?o.length?o.map(([n,x])=>`<div class="ruwaga"><p>${esc(n)}: ${x.c.length} z ${x.n}</p>${x.n>x.c.length?`<p class="muted">Brakuje: ${esc(t.spr.filter((s,k)=>!x.c.includes(k)).join('; '))}</p>`:''}${x.u?`<p>${esc(x.u)}</p>`:''}</div>`).join(''):G.length>1?'<p class="muted">Czeka na sprawdzenie przez drugą osobę.</p>':`<h3>Porównaj z przykładem i sprawdź się</h3>${t.spr.map((s,k)=>`<label class="check"><input type="checkbox" data-s="${k}" ${g['s'+i]?.c.includes(k)?'checked':''}><span>${esc(s)}</span></label>`).join('')}`
          :`<h3>Sprawdź, co tu jest</h3>${t.spr.map((s,k)=>`<label class="check"><input type="checkbox" data-id="${esc(id)}" data-c="${k}" ${u?.c.includes(k)?'checked':''}><span>${esc(s)}</span></label>`).join('')}<label>Uwaga: co dobre, co poprawić<textarea rows="3" data-u="${esc(id)}">${esc(u?.u||'')}</textarea></label><button class="btn ${u?'':'primary'} wide" data-ocen="${esc(id)}">${u?'Zapisz zmiany':'Wyślij ocenę'}</button>`}</section>`; };
      if(z.k==='sluch') h+=RADIO.gracz(t.x)+(maja.length>1?'<p class="muted">Nie zgadzacie się? Posłuchajcie tego miejsca jeszcze raz.</p>':'');
      h+=[...maja].sort(([a],[b])=>z.k==='sluch'?ty(a)-ty(b):0).map(karta).join('')+`<details class="card" data-d="wzor" ${t.wzor?'':'hidden'}><summary>${z.k==='sluch'?'Opis audycji po niemiecku':'Przykładowa odpowiedź'}</summary><p lang="de" style="white-space:pre-line">${esc(t.wzor)}</p></details><button class="btn wide" id="rkop">Skopiuj ${maja.length>1?'oba teksty':'tekst'} do sprawdzenia</button>`;
    }
    const y=scrollY, wstaw=()=>view.innerHTML=h+(i+1<zad().length&&!oddane(R.moj(),i+1)?`<a class="btn primary wide" href="#/${wroc}/${i+1}">Następne zadanie</a>`:`<a class="btn wide" href="#/${wroc}">${sluch()?'Wynik i zaproszenie':lv()==='og'?'Cały zestaw':'Cały egzamin'}</a>`)+R.pasekSieci; z.k==='sluch'?R.SLUCH.zDzwiekiem(wstaw):wstaw(); $$('#view details').forEach(d=>d.open=otw.has(d.dataset.d)); scrollTo(0,y);
    $$('[data-s]').forEach(c=>c.onchange=()=>{ R.stan({['s'+i]:{c:$$('[data-s]').filter(x=>x.checked).map(x=>+x.dataset.s),n:t.spr.length}}); podlicz(); });
    $$('[data-ocen]').forEach(b=>b.onclick=()=>{ const id=b.dataset.ocen, k='u:'+id+':'+i; const o={c:$$('[data-c]').filter(c=>c.dataset.id===id&&c.checked).map(c=>+c.dataset.c),n:t.spr.length,u:$$('[data-u]').find(x=>x.dataset.u===id).value.trim().slice(0,1500)};
      R.stan({[k]:o}); toast('Ocena wysłana.'); rys(); });
    /* niewysłana ocena nie znika przy odświeżeniu: zapamiętuje się od razu u siebie */
    $$('[data-u]').forEach(x=>x.onblur=()=>setTimeout(()=>{ if(brudne&&!x.value.trim()&&!$$('[data-c]').some(c=>c.checked)) rys(); },0));
    const k=$('#rkop'); if(k) k.onclick=()=>copy(`Sprawdź ${maja.length>1?'i porównaj teksty':'tekst'} po niemiecku. Popraw błędy, krótko je wyjaśnij${maja.length>1?', napisz, co kto zrobił lepiej i czego może się nauczyć od drugiej osoby':''}.\n\nZadanie: ${t.pol}${t.mat?'\n'+t.mat:''}\n\n`+maja.map(([,g])=>`${g.n}:\n${g['z'+i].t}`).join('\n\n')); };
  /* w trakcie oceniania cudzy zapis nie przerysowuje ekranu */
  const ocenia=()=>$$('[data-ocen]').some(b=>{ const id=b.dataset.ocen, u=R.moj()[`u:${id}:${i}`], c=$$('[data-c]').filter(c=>c.dataset.id===id&&c.checked).map(c=>+c.dataset.c), x=$$('[data-u]').find(x=>x.dataset.u===id).value.trim(); return JSON.stringify(c)!==JSON.stringify(u?.c||[])||x!==(u?.u||''); });
  rys(); return ()=>{ if(!ocenia()) rys(); }; }
R.zadanie=zadanie; R.tresc=tresc;
})();
