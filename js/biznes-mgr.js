'use strict';
/* powtórka do magisterki, wczytane teksty, moje nagrania */
(()=>{
const {E,M,LT_KEY,imported,B,words,mark,grid,speakAll,fromImport,gapText}=BIZ;
/* ---------- powtórka do magisterki ---------- */
function mgrWords(){
  view.innerHTML=head('Słówka do magisterki','Te same fiszki i powtórki co w reszcie aplikacji.','biznes/mgr')+
    grid(VOCAB.filter(d=>d.id.startsWith('mgr-')).map(d=>tile('#/slowka/'+d.id,esc(d.name.replace('Mgr: ','')),deckWords(d.id).length+' słówek')).join(''));
}
/* słówka z tematów ustnych: ta sama lista, co w kartach tematów, w jednym miejscu */
function topicWords(lv,id){
  const b=`biznes/${lv}`;
  view.innerHTML=head('Słówka z tematów','Wszystkie słówka z tematów ustnych. Stuknij głośnik, żeby usłyszeć.',S.mode==='sgh'?'sghstart':b)+
    '<input id="q" class="search" placeholder="Szukaj…" aria-label="Szukaj słówka">'+
    E.topics.filter(t=>t.words&&t.words.length).map(t=>`<section class="card tw" data-t="${esc(fold(t.title+' '+t.words.map(w=>w.join(' ')).join(' ')))}"><h2>${esc(t.title)}</h2>
      <ul class="words">${t.words.map(([de,pl])=>`<li><div><b lang="de">${esc(de)}</b><small>${esc(pl)}</small></div><button class="icon say" data-s="${esc(de.replace(/^(der|die|das) /,''))}" aria-label="Posłuchaj">${icon('M5 9v6h4l5 4V5L9 9zM17 8a5 5 0 010 8')}</button></li>`).join('')}</ul></section>`).join('');
  $$('.say').forEach(x=>x.onclick=()=>speakAll(x.dataset.s));
  $('#q').oninput=e=>{ const q=fold(e.target.value); $$('.tw').forEach(c=>c.hidden=!!q&&!c.dataset.t.includes(q)); };
}
function mgrSentences(){
  const items=shuffle(M.sentences).slice(0,10);
  quizRun({title:'Zdania z lukami',back:'biznes/mgr',items,render:(box,s,end)=>{
    typed(box,`<p class="prompt">${esc(s.a)}<span class="gap">_____</span>${esc(s.b)}</p><p class="muted">${esc(s.pl)}</p>`,s.ok,end,null,s.pl);
  }});
}
function mgrVerbs(){
  view.innerHTML=head('Czasowniki','Rozwiń, żeby zobaczyć odmianę.','biznes/mgr')+
    '<input id="q" class="search" placeholder="Szukaj czasownika…" aria-label="Szukaj czasownika"><div id="vl">'+
    Object.entries(M.verbs).map(([v,x])=>`<details class="card" data-v="${esc(fold(v))}"><summary><b>${esc(v)}</b> <span class="muted">${esc(x.case)}</span></summary>
      <table><thead><tr><th>Präsens</th><th>Präteritum</th></tr></thead><tbody>${x.praesens.map((p,i)=>`<tr><td>${esc(p)}</td><td>${esc(x.praeteritum[i])}</td></tr>`).join('')}</tbody></table><p>Perfekt: <b>${esc(x.perfekt)}</b></p></details>`).join('')+'</div>';
  $('#q').oninput=e=>{ const q=fold(e.target.value); $$('[data-v]').forEach(d=>d.hidden=!d.dataset.v.includes(q)); };
}
function mgrTables(){
  view.innerHTML=head('Tabele','Gramatyka w pigułce.','biznes/mgr')+Object.values(M.tables).map(t=>`<details class="card"><summary><b>${esc(t.title)}</b></summary>${t.intro?`<p>${esc(t.intro)}</p>`:''}
    ${t.tables.map(x=>`<h2>${esc(x.name)}</h2>${x.note?`<p class="muted">${esc(x.note)}</p>`:''}<div style="overflow-x:auto"><table><thead><tr>${x.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${x.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')}</details>`).join('');
}
const validText=t=>t&&typeof t.title==='string'&&Array.isArray(t.segments)&&t.segments.every(s=>typeof s.t==='string'||(Array.isArray(s.g)&&s.g.every(x=>typeof x==='string')));
function readTexts(src){
  const m=src.match(/window\.LUECKENTEXTE\s*=\s*(\[[\s\S]*?\]);/);
  const data=JSON.parse(m?m[1]:src);
  if(!Array.isArray(data)||!data.length||!data.every(validText)) throw new Error('format');
  return data;
}
function mgrTexts(id){
  const all=imported(), i=id===undefined?-1:+id;
  if(all[i]){
    view.innerHTML=head(esc(all[i].title),'Dotknij słowa, żeby wpisać je w zaznaczoną lukę.','biznes/mgr/teksty')+'<div class="card" id="gbox"></div><div id="res"></div>';
    return gapText($('#gbox'),fromImport(all[i]),(n,m)=>{ mark('i:'+i,n,m); $('#res').innerHTML=`<p class="note">Wynik: ${n} z ${m}.</p>`; });
  }
  view.innerHTML=head('Teksty z pliku','Teksty z gazet nie trafiają do aplikacji, bo jej kod jest publiczny. Wczytaj swój plik powtórki (HTML), a zostaną tylko na tym urządzeniu.','biznes/mgr')+
    `<label class="btn primary wide">Wybierz plik<input type="file" id="file" accept=".html,.json,text/html,application/json" hidden></label>`+
    grid(all.map((t,k)=>tile('#/biznes/mgr/teksty/'+k,esc(t.title),'')).join(''));
  $('#file').onchange=e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(src=>{
    const data=readTexts(src); localStorage.setItem(LT_KEY,JSON.stringify(data)); toast('Wczytano teksty: '+data.length); mgrTexts();
  }).catch(()=>toast('Nie znalazłem tekstów z lukami w tym pliku.')); };
}

/* ---------- moje nagrania: pliki mp3 zostają tylko na tym urządzeniu (IndexedDB), bo repozytorium jest publiczne ---------- */
const idb=()=>new Promise((ok,no)=>{ const r=indexedDB.open('bergdeutsch-audio',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('rec',{keyPath:'id',autoIncrement:true}); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
const idbDo=(mode,f)=>idb().then(db=>new Promise((ok,no)=>{ const t=db.transaction('rec',mode), q=f(t.objectStore('rec')); t.oncomplete=()=>ok(q&&q.result); t.onerror=()=>no(t.error); }));
const dzien=d=>d.split('-').reverse().join('.');
const presetFor=name=>(E.recQs.find(p=>p.match.test(name))||E.recQs[E.recQs.length-1]).id;
async function recView(lv,id){
  const b=`biznes/${lv}`;
  let all; try{ all=await idbDo('readonly',s=>s.getAll()); }catch(e){ view.innerHTML=head('Nagrania z egzaminów','',b)+'<p class="note">Ta przeglądarka nie pozwala zapisać plików na urządzeniu.</p>'; return; }
  const bi=E.recFiles.find(f=>f.id===id), x=bi?{id:bi.id,name:bi.title,preset:bi.preset,src:bi.src,qs:bi.qs,zr:bi.zr||'Nadane '+dzien(bi.data)+'. '+E.recSource,builtin:true}:all.find(r=>r.id===+id);
  if(!x){
    view.innerHTML=head('Nagrania z egzaminów','Nazwy jak w plikach od lektorki. Możesz dodać własne mp3, zostaną tylko na tym urządzeniu.',b)+
      `<label class="btn primary wide">Dodaj nagrania<input type="file" id="file" accept="audio/*,.mp3" multiple hidden></label>`+
      grid(E.recFiles.map(f=>tile(`#/${b}/nagr/${f.id}`,esc(f.title),'<em class="tag real">Z materiałów</em> '+esc(f.opis+' · nadane '+dzien(f.data)))).join('')+all.map(r=>tile(`#/${b}/nagr/${r.id}`,esc(r.name.replace(/\.[^.]+$/,'')),esc(E.recQs.find(p=>p.id===r.preset).title))).join(''))+
      `<p class="muted">Większość nagrań z egzaminów nadano w styczniu i lutym, pozostałe w marcu, kwietniu i październiku.</p>`+
      '<p class="muted">'+esc(E.recSource)+'</p>';
    $('#file').onchange=async e=>{ for(const f of e.target.files) await idbDo('readwrite',s=>s.add({name:f.name,blob:f,preset:presetFor(f.name)}));
      toast('Dodano: '+e.target.files.length); recView(lv); };
    return;
  }
  const p=x.qs?{qs:x.qs}:E.recQs.find(q=>q.id===x.preset), url=x.builtin?x.src:URL.createObjectURL(x.blob), key='r:'+x.id;
  view.innerHTML=head(esc(x.name.replace(/\.[^.]+$/,'')),'Na egzaminie słuchasz dwa razy i odpowiadasz pełnymi zdaniami.',b+'/nagr')+
    `<div class="card"><audio controls src="${url}" id="rec"></audio><div class="row"><button class="btn" id="cof">10 s wstecz</button><button class="btn" id="wol" aria-pressed="false">Wolniej</button></div>
      ${x.builtin?`<p class="muted">${esc(x.zr)}</p>`:''}<label class="muted" ${x.builtin?'hidden':''}>Pytania: <select id="preset">${E.recQs.map(q=>`<option value="${q.id}" ${q.id===x.preset?'selected':''}>${esc(q.title)}</option>`).join('')}</select></label></div>`+
    p.qs.map(([q,a],i)=>`<div class="card qacard"><p><b>${i+1}. ${esc(q)}</b></p><div class="qaw"><textarea lang="de" rows="5" data-q="${i}" aria-label="Odpowiedź ${i+1}">${esc(B().d[key+':'+i]||'')}</textarea>
      ${a?`<div class="model" data-a hidden><small class="muted">Jak bym odpowiedział:</small><p>${esc(a)}</p></div>`:''}</div>${a?`<label class="check" data-a hidden><input type="checkbox" data-c><span>Moja odpowiedź ma to samo</span></label>`:''}</div>`).join('')+
    (p.qs.some(q=>q[1])?'<button class="btn primary" id="show">Pokaż wzorcowe odpowiedzi (jak bym odpowiedział)</button>'
      :'<p class="muted">Dla tego nagrania nie mam wzoru. Po odsłuchaniu porównaj odpowiedzi ze swoimi notatkami albo wklej je do sprawdzenia.</p>')+
    `<div class="row"><button class="btn" id="send">Skopiuj odpowiedzi do sprawdzenia</button>${x.builtin?'':'<button class="btn" id="del">Usuń nagranie</button>'}</div>`;
  const au=$('#rec'); $('#cof').onclick=()=>au.currentTime=Math.max(0,au.currentTime-10);
  $('#wol').onclick=e=>{ const w=au.playbackRate===1; au.playbackRate=au.defaultPlaybackRate=w?.8:1; e.target.textContent=w?'Normalne tempo':'Wolniej'; e.target.setAttribute('aria-pressed',w); };
  $$('[data-q]').forEach(t=>t.oninput=()=>{ B().d[key+':'+t.dataset.q]=t.value; save(); });
  $('#preset').onchange=async e=>{ x.preset=e.target.value; await idbDo('readwrite',s=>s.put(x)); recView(lv,id); };
  const sh=$('#show'); if(sh) sh.onclick=()=>{ $$('[data-a]').forEach(e=>e.hidden=false); sh.hidden=true; };
  $('#send').onclick=()=>copy('Sprawdź moje odpowiedzi do słuchania z egzaminu SGH. Popraw błędy i oceń.\n\n'+p.qs.map(([q],i)=>`${i+1}. ${q}\n${$$('[data-q]')[i].value}`).join('\n\n'));
  const dl=$('#del'); if(dl) dl.onclick=async()=>{ if(!confirm('Usunąć to nagranie z urządzenia?')) return; await idbDo('readwrite',s=>s.delete(x.id)); location.hash='#/'+b+'/nagr'; };
}

Object.assign(window.BIZ ||= {},{mgrWords,topicWords,mgrSentences,mgrVerbs,mgrTables,mgrTexts,recView});
})();
