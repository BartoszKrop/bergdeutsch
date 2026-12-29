'use strict';
/* start trybu SGH, trzy części egzaminu, Artykuły, trasy */
(()=>{
const {E,M,dla,words,list,POOL,mixKinds,pull,drawOne,grid,speakAll,hub,level,gapsView,listenView,summaryView,lettersView,introView,topicsView,pressView,translView,mockView,mgrWords,topicWords,mgrSentences,mgrVerbs,mgrTables,mgrTexts,recView}=BIZ;
let viaMix=false;
/* ---------- tryb SGH: start i trzy części egzaminu ---------- */
const sum=a=>a.reduce((n,[,p])=>n+p,0);
const sghLv=()=>E.formats[S.sghLv]?S.sghLv:'lic';
const ptile=(href,t,d)=>`<a class="tile ptile" href="${href}">${tileIcon(href)}<div><h3>${t}</h3><p>${d}</p></div></a>`;
/* nauka słówek biznesowych na wierzchu: jeden przycisk, ta sama kolejka i pasek co w codziennym (js/views/fiszki.js @@NAUKA) */
const naukaHTML=()=>{ const d=Math.min(15,dueSize(),dueWords().length), n=Math.min(naukaNowe(d),newWords().length);
  return d+n?`<section class="nauka"><a class="btn primary wide" href="#/fiszki/nauka">Ucz się słówek</a><p class="muted center">${[d?ileCzego(d,['powtórka','powtórki','powtórek']):'',n?ileCzego(n,['nowe słówko','nowe słówka','nowych słówek']):''].filter(Boolean).join(' i ')}</p></section>`:''; };
function sghHome(){
  const lv=sghLv(), f=E.formats[lv], b=`biznes/${lv}`;
  const table=(t,rows)=>`<h2>${t}</h2><table><tbody>${rows.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p} pkt</td></tr>`).join('')}</tbody></table>`;
  const parts=[['ustna','Część ustna',lv==='lic'?'Autoprezentacja · tekst prasowy · temat':'Autoprezentacja · pytanie problemowe · tłumaczenie'],
    ['pisemna','Część pisemna','Luki · streszczenie · pismo'],
    ['slucha','Słuchanie','Nagranie i pytania, nagrania z egzaminów']];
  /* sam tytuł i spis: bez planu, celu i serii */
  view.innerHTML=`<header class="ph"><h1>${esc(f.name)}</h1><p>Niemiecki biznesowy, egzamin SGH</p></header>
    ${naukaHTML()}
    <h2 class="sec">Egzamin</h2><div class="list">${parts.map(([r,t,d])=>ptile('#/'+r,t,esc(d))).join('')}${tile('#/razem/egzamin','Egzamin testowy','Wylosuj i rozwiąż, sam albo z kimś')}</div>
    <h2 class="sec">Materiał</h2>`+
    grid(tile('#/slowka','Słówka biznesowe','Fiszki i powtórki')+tile(`#/${b}/slownik`,'Słówka z tematów','Lista z kart tematów ustnych')+tile('#/gramatyka','Gramatyka','Zasady i zadania do każdego działu')+(lv==='mgr'?
      tile(`#/${b}/slowka`,'Słówka magisterskie','Fiszki z przykładami')+tile(`#/${b}/zdania`,'Zdania z lukami',M.sentences.length+' zdań')+
      tile(`#/${b}/czasowniki`,'Czasowniki','Odmiana i rekcja')+tile(`#/${b}/tabele`,'Tabele','Gramatyka w pigułce')+
      tile(`#/${b}/teksty`,'Teksty z pliku','Wczytaj własne teksty z lukami'):''))+
    `<button type="button" class="mini" id="zestaw">Losuj zestaw egzaminacyjny</button><div id="zlos">${zestawHTML(lv)}</div>`+
    `<details class="card"><summary>Jak wygląda egzamin</summary><p>${esc(f.note)}</p>${table('Pisemny',f.written)}${table('Ustny',f.oral)}<p class="muted">Według <a href="${E.source}" target="_blank" rel="noopener">zasad SGH na 2025/26</a>. Przed egzaminem sprawdź aktualne.</p></details><button class="btn wide" id="modeback">Wróć do niemieckiego codziennego</button>`;
}
/* @@ZESTAW-EGZAMINU: luki, pismo i temat ustny wylosowane razem */
const zestawHTML=lv=>S.zestaw?.lv===lv?`<h2 class="sec">Twój zestaw</h2><div class="list">${S.zestaw.r.map((h,i)=>tile('#/'+h,['Luki w tekście','Pismo','Temat ustny'][i],'wylosowane')).join('')}</div>`:'';
document.addEventListener('click',e=>{ if(!e.target.closest?.('#zestaw')) return; const lv=sghLv(); S.zestaw={lv,r:['luki','pisma','tematy'].map(k=>drawOne(lv,k))}; save(); $('#zlos').innerHTML=zestawHTML(lv); });
/* kategoria otwiera listę przykładów; losowanie jest przyciskiem na tej liście, nigdy od razu po wejściu */
function sghCzesci(){
  const lv=sghLv(), b=`biznes/${lv}`, r=(k,t,d)=>[`${b}/${k}`,t,d];
  return {
    ustna:['Część ustna','Wybierz rodzaj, potem konkretny przykład.',
      [[`${b}/auto`,'Autoprezentacja','Ułóż swoją i przećwicz'],...(lv==='lic'?[r('prasa','Tekst prasowy','Przeczytaj, zrelacjonuj i omów')]:[]),r('tematy',lv==='lic'?'Temat z programu':'Pytanie problemowe',E.topics.length+' tematów gospodarczych'),...(lv==='mgr'?[r('tlum','Tłumaczenie','Z polskiego na niemiecki')]:[])]],
    pisemna:['Część pisemna','Wybierz rodzaj, potem konkretny przykład.',
      [r('luki','Luki w tekście','10 luk, 15 słów do wyboru'),r('stresz','Streszczenie','Polski artykuł, niemiecki tekst'),r('pisma','Pisma',lv==='lic'?'Anfrage, Angebot i Mängelrüge':'Anfrage, Angebot, Mängelrüge, Lieferverzug i inne'),[`${b}/proba`,'Próbny egzamin','Całość na czas, jeśli masz ochotę']]],
    slucha:['Słuchanie','Wybierz rodzaj, potem konkretny przykład.',
      [r('sluch','Zadania ze słuchania','Nagranie i pytania'),[`${b}/nagr`,'Nagrania z egzaminów',E.recFiles.length+' nagrań z pytaniami i Twoje własne mp3'],['radio','Trening słuchanki','Potencjalne słuchanki z radia Deutschlandfunk, skąd są też nagrania z egzaminów'],
        ...(RADIO.okres().trwa?[['radio/egzamin','★ Potencjalne egzaminy','Audycje z okresu '+RADIO.okres().nazwa]]:[])]]
  };
}
const czescLista=T=>`<div class="list">${T[2].map(([h,t,d])=>ptile('#/'+h,t,d)).join('')}</div>`;
function sghPart(kind){ const T=sghCzesci()[kind]; view.innerHTML=head(T[0],T[1],'egzamin')+czescLista(T); }
/* @@EGZAMIN: zakładka z wszystkimi zadaniami egzaminu, w trzech częściach */
function sghEgzamin(){ view.innerHTML=head('Egzamin',esc(E.formats[sghLv()].name)+': wybierz zadanie.')+Object.values(sghCzesci()).map(T=>`<h2 class="sec">${T[0]}</h2>`+czescLista(T)).join(''); }
/* @@ARTICLES: Artykuły w części ogólnej: czytanie z dotykaniem słów, słuchanie, pytania z odpowiedziami */
const ART_GRUPY=[['Góry i pogoda',/berg|ski|wander|wetter|winter|alp|hütte|seilbahn|gór/i],['W drodze',/bus|bahn|zug|züge|zugs|park|rad|brücke|straße|\bE-Bike|elektrobus/i],['Miasto i ludzie',/./]];
const ART_IK={'Góry i pogoda':'mount','W drodze':'bus','Miasto i ludzie':'people'};
const grupaArt=x=>ART_GRUPY.find(([,rx])=>rx.test(x.title))[0], artyk=()=>[...dla('og','press'),...dla('og','listening')], otwarteArt=new Set();
function artykul(id){
  const x=artyk().find(l=>l.id===id); if(!x) return location.replace('#/artykuly');
  const n=artyk().filter(a=>a.id!==x.id), nast=n.find(a=>!S.art?.[a.id]&&grupaArt(a)===grupaArt(x))||n.find(a=>!S.art?.[a.id])||n[0];
  view.innerHTML=head(esc(x.title),'Dotknij słowa, żeby zobaczyć znaczenie.','artykuly')+
    `<p class="muted artn">Każde słowo możesz dotknąć.</p>
    <article class="artt" id="tekst" lang="de">${(x.text.match(/[^.!?]+[.!?]+["“”]?\s*/g)||[x.text]).reduce((a,z,i)=>{ if(i%3===0) a.push([]); a[a.length-1].push(z); return a; },[]).map(p=>`<p>${p.map(z=>`<span class="zd">${tap(z.trim())}</span>`).join(' ')}</p>`).join('')}</article>`+
    (x.qs?`<h2>Pytania</h2>${x.qs.map(([q,a],i)=>`<details class="card"><summary lang="de"><b>${i+1}. ${esc(q)}</b></summary><p class="model">${tap(a)} ${say(a)}</p></details>`).join('')}<p class="muted">Najpierw odpowiedz na głos, potem dotknij pytania.</p>`:'')+
    (x.ask?`<h2>Do rozmowy</h2><ul class="words">${x.ask.map(q=>`<li><div>${say(q)}<span>${tap(q)}</span></div></li>`).join('')}</ul>`:'')+
    `<button class="btn primary wide" id="gotowe">${S.art?.[x.id]?'Następny artykuł':'Przeczytane, następny'}</button>`+
    `<div class="artr artplayer"><button class="btn primary" id="play" aria-label="Posłuchaj">▶ Posłuchaj</button><button class="btn" id="slow" aria-pressed="false">Wolniej</button><button class="btn" id="stop" aria-label="Stop">■</button><button class="btn" id="schowaj" aria-pressed="false">Schowaj tekst</button></div>`;
  /* czytanie zdanie po zdaniu: bieżące zdanie jest zaznaczone */
  let wolno_=false, nr=0;
  const zdania=x.text.match(/[^.!?]+[.!?]+["“”]?\s*/g)||[x.text];
  const zaznacz=i=>{ $$('#tekst .zd').forEach((z,k)=>z.classList.toggle('czyta',k===i)); };
  const czytaj=od=>{ stopSpeak(); const my=SPK.tok; const go_=i=>{ if(SPK.tok!==my||!$('#tekst')) return; if(i>=zdania.length){ nr=0; return zaznacz(-1); } nr=i; zaznacz(i); say1(zdania[i].trim(),wolno_,()=>setTimeout(()=>go_(i+1),250)); }; go_(od); };
  $('#play').onclick=()=>czytaj(0); $('#slow').onclick=e=>{ wolno_=!wolno_; e.currentTarget.setAttribute('aria-pressed',wolno_); e.currentTarget.classList.toggle('sel',wolno_); if($('#tekst .czyta')) czytaj(nr); }; $('#stop').onclick=()=>{ stopSpeak(); zaznacz(-1); };
  $('#schowaj').onclick=e=>{ const h=$('#tekst').hidden=!$('#tekst').hidden; e.target.textContent=h?'Pokaż tekst':'Schowaj tekst'; e.target.setAttribute('aria-pressed',h); };
  $('#gotowe').onclick=()=>{ stopSpeak(); if(!S.art?.[x.id]){ (S.art ||= {})[x.id]=1; save(); track(5); } go('artykuly/czytaj/'+nast.id); };
}
function artykuly(){
  const a=artyk(), nowe=a.filter(x=>!S.art?.[x.id]), dz=(nowe.length?nowe:a)[new Date().getDate()%(nowe.length||a.length)], t=x=>tile('#/artykuly/czytaj/'+x.id,esc(x.title),(S.art?.[x.id]?'przeczytane · ':'')+(x.qs?'pytania: '+x.qs.length:'do rozmowy'));
  const zad=[['luki','gaps','Uzupełnij luki'],['stresz','summaries','Streść po niemiecku'],['tlum','translations','Przetłumacz na niemiecki']].flatMap(([k,e,n])=>dla('og',e).map(x=>tile(`#/artykuly/${k}/${x.id}`,esc(x.title),n)));
  view.innerHTML=head('Artykuły','Krótkie teksty do czytania i słuchania.','ucz')+lead('#/artykuly/czytaj/'+dz.id,'Artykuł na dziś',esc(dz.title),'Czytaj')+
    ART_GRUPY.map(([n])=>[n,a.filter(x=>grupaArt(x)===n)]).filter(([,l])=>l.length).map(([n,l])=>`<details class="card dgr" data-g="${n}" ${otwarteArt.has(n)?'open':''}>${grupa(ART_IK[n],n,ileCzego(l.length,['tekst','teksty','tekstów'])+(p=>p?` · przeczytane: ${p}`:'')(l.filter(x=>S.art?.[x.id]).length))}<div class="list">${l.map(t).join('')}</div></details>`).join('')+
    (zad.length?`<h2 class="menuh">Zadania z tekstem</h2>${grid(zad.join(''))}`:'');
  $$('.dgr').forEach(x=>x.ontoggle=()=>x.open?otwarteArt.add(x.dataset.g):otwarteArt.delete(x.dataset.g));
}
ROUTES.artykuly=(k,id)=>k==='czytaj'?artykul(id):{luki:gapsView,stresz:summaryView,tlum:translView}[k]&&id?({luki:gapsView,stresz:summaryView,tlum:translView}[k])('og',id):artykuly();
ROUTES.sghstart=sghHome; ROUTES.egzamin=()=>S.mode==='sgh'?sghEgzamin():location.replace('#/biznes'); ROUTES.ustna=()=>sghPart('ustna'); ROUTES.pisemna=()=>sghPart('pisemna'); ROUTES.slucha=()=>sghPart('slucha');
/* „wróć” z podstrony egzaminu prowadzi do właściwej części, nie do starego spisu */
const PART_OF={auto:'ustna',prasa:'ustna',tematy:'ustna',tlum:'ustna',sluch:'slucha',nagr:'slucha',slownik:'sghstart',slowka:'sghstart',zdania:'sghstart',czasowniki:'sghstart',tabele:'sghstart',teksty:'sghstart'};
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a.back');
  if(!a||S.mode!=='sgh'||!/^#\/biznes\/(lic|mgr)$/.test(a.getAttribute('href'))) return;
  e.preventDefault(); location.hash='#/'+(PART_OF[location.hash.split('/')[3]]||'pisemna'); },true);

const PAGES={slownik:topicWords,nagr:recView,luki:gapsView,sluch:listenView,stresz:summaryView,pisma:lettersView,auto:introView,tematy:topicsView,prasa:pressView,tlum:translView,proba:mockView,
  slowka:mgrWords,zdania:mgrSentences,czasowniki:mgrVerbs,tabele:mgrTables,teksty:(lv,id)=>mgrTexts(id)};
ROUTES.biznes=(lv,page,...rest)=>{
  if(S.mode==='sgh' && (!E.formats[lv]||!(PAGES[page]||page==='losuj'))){ if(E.formats[lv]) S.sghLv=lv; return location.replace('#/sghstart'); }
  if(!E.formats[lv]) return hub();
  if(page==='losuj'){ viaMix=true; const ks=mixKinds(lv); return location.replace('#/'+drawOne(lv,pull(lv+'mix',ks))); }
  if(!PAGES[page]) return level(lv);
  if(rest[0]==='losuj'&&POOL[page]) return location.replace('#/'+drawOne(lv,page));
  const mix=viaMix; viaMix=false;
  const after=()=>{ if(!POOL[page]||location.hash.split('/')[3]!==page) return;
    if(rest[0]) view.insertAdjacentHTML('beforeend',`<div class="row nextrow"><a class="btn" id="nextrand" href="#/biznes/${lv}/${mix?'losuj':page+'/losuj'}">Następny losowy</a><a class="btn" href="#/biznes/${lv}/${page}">Wszystkie</a></div>`);
    else view.querySelector('.ph').insertAdjacentHTML('afterend',`<a class="btn primary wide" href="#/biznes/${lv}/${page}/losuj">Losowy przykład</a>`); };
  Promise.resolve(PAGES[page](lv,...rest)).then(after);
};
})();
