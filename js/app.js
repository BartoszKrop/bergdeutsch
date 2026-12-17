'use strict';
const view = $('#view');
const NAV = [['start','Start','M3 11l9-8 9 8v10h-6v-6H9v6H3z'],['slowka','Słówka','M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm2 5h10M7 12h10M7 16h6'],
 ['tlumacz','Tłumaczenia','M3 5h10M8 3v2M11 5c-1 5-4 8-8 10M5 9c1 3 4 5 7 6M13 21l4-10 4 10M14.5 18h5'],['cwicz','Ćwiczenia','M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10'],
 ['dialogi','Dialogi','M4 4h16v12H9l-5 4z'],['gramatyka','Gramatyka','M4 5c3-2 6-1 8 1 2-2 5-3 8-1v14c-3-2-6-1-8 1-2-2-5-3-8-1zM12 6v14'],
 ['slang','Slang','M13 2L4 14h7l-1 8 9-12h-7z'],['swiss','Schwiizerdütsch','M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
 ['plan','Plan i cele','M5 21V4h11l-1.5 4L16 12H5'],['wiecej','Ustawienia','M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2']];
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
$('#nav').innerHTML = NAV.map(([id,n,d])=>`<a href="#/${id}" data-id="${id}">${icon(d)}<span>${n}</span></a>`).join('');

window.updateChrome = () => {
  const n=S.days[today()]||0;
  $('#streak').textContent=streak(); $('#todayN').textContent=n+'/'+S.goal;
  $('#goalbar').style.width=Math.min(100,n/S.goal*100)+'%';
};
const head=(t,sub,back)=>`<header class="ph">${back?`<a class="back" href="#/${back}">← wróć</a>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
const say=(t,label='Posłuchaj')=>`<button class="icon" data-say="${esc(t)}" aria-label="${label}" title="${label}">${icon('M4 9h4l5-4v14l-5-4H4zM16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12')}</button>`;
const tile=(href,t,d,extra='')=>`<a class="card tile" href="${href}"><h3>${t}</h3><p>${d}</p>${extra}</a>`;

/* ================= START ================= */
const PHASES=[['2026-12-04','2026-12-21','Reaktywacja'],['2026-12-22','2027-01-18','Słownictwo i mówienie'],['2027-01-19','2027-02-01','Finalizacja']];
const vStart=()=>{
  emit('before:start');
  const left=Math.ceil((new Date(2027,1,1)-new Date().setHours(0,0,0,0))/DAY);
  const t=today(), ph=PHASES.find(p=>t>=p[0]&&t<=p[1]);
  const due=dueWords().length, gaps=S.custom.length;
  const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return [d,S.days[today(d)]||0];});
  view.innerHTML=`
  <section class="hero">
    <svg class="peaks" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120L90 50l50 35 90-75 80 70 50-30 90 60 70-45 80 55z"/><path class="snow" d="M230 10l28 25-14-5-10 9-12-10-16 7z"/></svg>
    <div><small>${ph?'Faza: '+ph[2]:'Erasmus w Liechtensteinie'}</small>
    <h1>${left>0?`Jeszcze <b>${left}</b> dni`:'Viel Spaß in Liechtenstein!'}</h1>
    <p>${left>0?`do 1 lutego. Hoi, ${esc(ME?.name||'')}!`:'Czas używać.'}</p></div>
  </section>
  <section class="card">
    <h2>Dzisiejsza sesja</h2>
    <ol class="session">
      <li><a href="#/fiszki/due"><b>Powtórki</b><span>${due?due+' słówek czeka':'nic zaległego'}</span></a></li>
      <li><a href="#/fiszki/new"><b>10 nowych słówek</b><span>${newWords().length} jeszcze nieznanych</span></a></li>
      <li><a href="#/tlumacz/mix"><b>8 zdań do przetłumaczenia</b><span>mieszanka, najpierw to, co szło źle</span></a></li>
      <li><a href="#/cwicz/szyk"><b>Szyk zdania</b><span>czasownik na właściwe miejsce</span></a></li>
      <li><a href="#/dialogi/${DLG[new Date().getDate()%DLG.length].id}"><b>Dialog dnia</b><span>${DLG[new Date().getDate()%DLG.length].title}</span></a></li>
    </ol>
  </section>
  <section class="stats">
    <div class="card"><b>${streak()}</b><span>dni z rzędu</span></div>
    <div class="card"><b>${Object.keys(S.srs).length}</b><span>słówek w obiegu</span></div>
    <div class="card"><b>${known()}</b><span>utrwalonych (7+ dni)</span></div>
    <a class="card" href="#/slowka/my"><b>${gaps}</b><span>moich słówek</span></a>
  </section>
  <section class="card"><h2>Ostatnie 14 dni</h2><div class="bars">${days.map(([d,n])=>`<div title="${today(d)}: ${n}"><i style="height:${Math.min(100,n/S.goal*100)}%" class="${S.met[today(d)]?'full':''}"></i><span>${d.getDate()}</span></div>`).join('')}</div></section>
  ${storageOk?'':'<p class="note">Przeglądarka nie pozwala zapisać postępów.</p>'}`;
  emit('render:start');
};

/* ================= SŁÓWKA ================= */
const wordRow=w=>`<li><div>${say(w.de||w.pl)}<span><b class="${gender(w.de)}">${esc(w.de||'(uzupełnij)')}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<br>${esc(w.pl||'(brak tłumaczenia)')}${w.ex?`<small>${tap(w.ex.replace(/[\[\]]/g,''))}</small>`:''}</span></div>
 ${w.deck==='my'?`<span class="acts"><button class="mini" data-edit="${esc(w.id)}">edytuj</button><button class="mini" data-del="${esc(w.id)}">usuń</button></span>`:`<button class="mini star ${w.starred||S.custom.some(c=>c.de===w.de)?'on':''}" data-star="${esc(w.id)}" title="Dodaj do moich">★</button>`}</li>`;
const gender=de=>/^der /.test(de)?'g-m':/^die /.test(de)?'g-f':/^das /.test(de)?'g-n':'';
const vSlowka=(id)=>{
  if(id) return vDeck(id);
  view.innerHTML=head('Słówka','Fiszki z powtórkami rozłożonymi w czasie. Kolor rzeczownika to rodzaj: <span class="g-m">der</span>, <span class="g-f">die</span>, <span class="g-n">das</span>.')+
  `<div class="row"><a class="btn primary" href="#/fiszki/due">Powtórki (${dueWords().length})</a><a class="btn" href="#/fiszki/new">Nowe słówka</a></div>
  <input id="q" class="search" placeholder="Szukaj po polsku lub niemiecku…" aria-label="Szukaj"><ul class="words" id="found"></ul>
  <div class="grid">${DECKS().map(d=>{const ws=deckWords(d.id), k=ws.filter(w=>S.srs[w.id]?.ivl>=7).length;
    return tile('#/slowka/'+d.id, d.name, ws.length+' słówek', `<div class="bar"><i style="width:${ws.length?k/ws.length*100:0}%"></i></div>`);}).join('')}</div>`;
  $('#q').oninput=e=>{const q=fold(e.target.value.trim());
    $('#found').innerHTML= q.length<2?'':allWords().filter(w=>fold(w.de+' '+w.pl).includes(q)).slice(0,30).map(wordRow).join('')||'<li>Nic nie ma. Dodaj w „Moje słówka”.</li>';};
};
const vDeck=id=>{
  const d=DECKS().find(x=>x.id===id); if(!d) return go('slowka');
  const ws=deckWords(id);
  view.innerHTML=head(d.name, ws.length+' słówek','slowka')+
  `<div class="row"><a class="btn primary" href="#/fiszki/${id}">Fiszki</a><a class="btn" href="#/cwicz/luki/${id}">Luki w zdaniach</a><a class="btn" href="#/cwicz/pary/${id}">Pary</a><a class="btn" href="#/cwicz/pisz/${id}">Pisanie</a></div>`+
  (id==='my'?`<form class="card" id="add"><h2>Dodaj słówko</h2><div class="row"><input name="de" placeholder="po niemiecku (np. der Föhn)"><input name="pl" placeholder="po polsku"></div><input name="ex" placeholder="zdanie z tym słowem (opcjonalnie)"><button class="btn primary">Dodaj</button>
   <details><summary>Wklej całą listę</summary><textarea id="bulk" rows="5" placeholder="jedna para w linii: niemiecki = polski"></textarea><button type="button" class="btn" id="bulkGo">Dodaj listę</button></details></form>
   ${S.custom.some(w=>!w.de||!w.pl)?'<button class="btn" id="ask">Skopiuj niepełne słówka, żeby Claude je uzupełnił</button>':''}`:'')+
  `<ul class="words">${ws.map(wordRow).join('')||'<li>Pusto. Kliknij dowolne niemieckie słowo w apce, żeby je tu dodać.</li>'}</ul>`;
  const f=$('#add'); if(f){ f.onsubmit=e=>{e.preventDefault(); if(addCustom(f.de.value,f.pl.value,f.ex.value)){toast('Dodane');vDeck(id);}};
    $('#bulkGo').onclick=()=>{let n=0;$('#bulk').value.split('\n').forEach(l=>{const [a,b]=l.split(/\s*[=;\t]\s*|\s+[–-]\s+/); if(a&&a.trim()&&addCustom(a,b)) n++;}); toast('Dodano: '+n); vDeck(id);};
    const a=$('#ask'); if(a) a.onclick=()=>copy('Uzupełnij te słówka (rodzajnik, tłumaczenie, przykład). Odpowiedz liniami "niemiecki = polski":\n'+S.custom.filter(w=>!w.de||!w.pl).map(w=>(w.de||'?')+' = '+(w.pl||'?')).join('\n'));
  }
};
function copy(text){ navigator.clipboard?.writeText(text).then(()=>toast('Skopiowane. Wklej do czatu z Claude.'),()=>prompt('Skopiuj:',text)); }

/* ---------- fiszki ---------- */
const vFiszki=(src='due')=>{
  let q = src==='due' ? shuffle(dueWords()) : src==='new' ? newQueue(S.newN||10)
        : shuffle(deckWords(src)).sort((a,b)=>(S.srs[a.id]?.due||0)-(S.srs[b.id]?.due||0)).slice(0,20);
  q=q.filter(w=>w.de&&w.pl);
  let i=0, shown=false, rev=S.rev??true, total=q.length;
  const draw=()=>{
    if(i>=q.length) return done('Sesja skończona',`${total} słówek przerobionych.`,'slowka');
    const w=q[i]; const front= rev?w.pl:w.de, back=rev?w.de:w.pl;
    view.innerHTML=head('Fiszki',`${i+1} z ${q.length}`,'slowka')+`
    <label class="switch"><input type="checkbox" id="rev" ${rev?'checked':''}> pytaj po polsku (trudniej)</label>
    <div class="flash ${shown?'open':''}" id="flash" tabindex="0">
      <div class="front ${!rev?gender(w.de):''}">${esc(front)}</div>
      ${shown?`<hr><div class="back-side ${rev?gender(w.de):''}">${esc(back)} ${say(w.de)}</div>${w.plural?`<em>liczba mnoga: ${esc(w.plural)}</em>`:''}
        ${w.ex?`<p class="exq">${tap(w.ex.replace(/[\[\]]/g,''))} ${say(w.ex)}</p><p class="muted">${esc(w.expl)}</p>`:''}`:'<p class="muted">stuknij, żeby odwrócić (spacja)</p>'}
    </div>
    ${shown?`<div class="grades"><button class="btn g0" data-g="0">✗ Nie wiem<small>1</small></button><button class="btn g2" data-g="2">✓ Wiem<small>2</small></button></div>`:''}`;
    $('#rev').onchange=e=>{rev=S.rev=e.target.checked;save();shown=false;draw();};
    $('#flash').onclick=e=>{ if(!e.target.closest('button,.w') && !shown){shown=true;draw();} };
    $$('[data-g]').forEach(b=>b.onclick=()=>grade(+b.dataset.g));
  };
  const grade=g=>{ emit('answer',g>0); rate(q[i].id,g); if(g===0 && q.length<total*2) q.push(q[i]); i++; shown=false; draw(); };
  keys(e=>{ if((e.key===' '||e.key==='Enter')&&!shown){e.preventDefault();shown=true;draw();} else if(shown&&(e.key==='1'||e.key==='2')) grade(e.key==='1'?0:2); });
  draw();
};
function done(title,msg,back){
  view.innerHTML=head(title,'')+`<div class="card center"><p>${msg}</p><div class="row center"><a class="btn primary" href="#/start">Na start</a><a class="btn" href="#/${back}">Więcej</a></div></div>`;
  emit('done',title,msg,back);
}
let keyH=null; function keys(h){ keyH=h; }
document.addEventListener('keydown',e=>{ if(keyH && !/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)) keyH(e); });

/* ================= TŁUMACZENIA ================= */
const vTlumacz=(set,dir)=>{
  if(!set){
    view.innerHTML=head('Tłumaczenia','Napisz po niemiecku. Brakuje Ci słowa? Wpisz je po polsku w nawiasie, np. „Ich gehe (gdzieś)”, a trafi do Twoich braków.')+
    `<div class="grid">${tile('#/tlumacz/mix','Mieszanka dnia','8 zdań, najpierw te, które szły słabo')}
    ${SENTENCES.map(g=>tile('#/tlumacz/'+g.id, g.name, `${SENT.filter(s=>s.set===g.id).length} zdań · poziom ${'▲'.repeat(g.level)}`)).join('')}
    ${tile('#/tlumacz/words','Z moich słówek','zdania zbudowane wokół Twoich braków')}
    ${tile('#/tlumacz/dlg/back','↩️ DE → PL','rozumienie: tłumacz na polski')}</div>`;
    return;
  }
  let q;
  if(set==='mix') q=shuffle(SENT).sort((a,b)=>rank(a)-rank(b)).slice(0,8);
  else if(set==='words') q=shuffle(allWords().filter(w=>w.de&&w.pl&&(w.deck==='my'||w.starred||S.srs[w.id]?.lapses))).slice(0,10)
      .map(w=>w.ex&&w.expl ? {id:'s:'+w.expl,pl:w.expl,de:[w.ex.replace(/[\[\]]/g,'')],hint:w.de}
        : {id:'f:'+w.id,pl:'Ułóż po niemiecku własne zdanie ze słowem: '+w.pl,de:[w.de],hint:w.ex?w.de+'. Przykład: '+w.ex.replace(/[\[\]]/g,''):w.de,free:true});
  else if(set==='dlg') q=shuffle(DLG.flatMap(d=>d.lines)).slice(0,10).map(l=>({id:'r:'+l.de,pl:l.de,de:[l.pl],hint:'',back:true}));
  else q=shuffle(SENT.filter(s=>s.set===set));
  if(!q.length) return done('Jeszcze nic tu nie ma','Oznacz słówka gwiazdką albo dodaj własne.','tlumacz');
  let i=0, pts=0;
  const draw=()=>{
    if(i>=q.length) return done('Gotowe',`Zaliczone: ${pts} z ${q.length}.`,'tlumacz');
    const s=q[i];
    view.innerHTML=head('Tłumaczenie',`${i+1} z ${q.length}`,'tlumacz')+`
    <div class="card"><p class="prompt">${s.back?tap(s.pl)+' '+say(s.pl):esc(s.pl)}</p>
    <textarea id="ans" rows="3" placeholder="${s.back?'Po polsku…':'Po niemiecku…'}" autocapitalize="sentences" spellcheck="false" lang="${s.back?'pl':'de'}"></textarea>
    ${s.back?'':umlauts()}
    <div class="row"><button class="btn primary" id="check">Sprawdź</button>${s.hint?'<button class="btn" id="hint">Podpowiedź</button>':''}${SR&&!s.back?'<button class="btn" id="mic">Powiedz</button>':''}</div>
    <div id="res"></div></div>`;
    const a=$('#ans'); a.focus(); bindUml(a);
    const h=$('#hint'); if(h) h.onclick=()=>{$('#res').innerHTML=`<p class="note">${esc(s.hint)}</p>`;};
    const m=$('#mic'); if(m) m.onclick=()=>listen(t=>a.value=t);
    a.onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#check').click();} };
    $('#check').onclick=()=>check(s,a.value);
  };
  const check=(s,val)=>{
    $('#check').disabled=true;
    const gaps=[...val.matchAll(/\(([^)]+)\)/g)].map(m=>m[1].trim());
    if(s.free) return checkFree(s,val);
    const best=closest(val,s.de), exact=!s.back && s.de.some(m=>same(val,m));
    const sugg=gaps.map(g=>({g, w:allWords().find(w=>fold(w.pl).split(/[^a-ząćęłńóśźż]+/).includes(fold(g)))}));
    sugg.forEach(x=>{ if(x.w) addCustom(x.w.de,x.w.pl,x.w.ex.replace(/[\[\]]/g,'')); else addCustom('',x.g); });
    $('#res').innerHTML=`
      ${s.back?`<p><small>Wzorzec</small><br>${esc(s.de[0])}</p>`:exact?'<p class="verdict ok">✓ Bezbłędnie</p>':`<p><small>Twoje</small><br>${best.you||'—'}</p><p><small>Wzorzec (kliknij słowo, żeby je zapisać)</small><br>${best.good}</p>`}
      ${s.back?'':`<p class="model">${tap(best.m)} ${say(best.m)}</p>`}
      ${s.de.length>1?`<details><summary>Inne poprawne wersje</summary>${s.de.filter(m=>m!==best.m).map(m=>`<p>${tap(m)}</p>`).join('')}</details>`:''}
      ${s.hint?`<p class="note">${esc(s.hint)}</p>`:''}
      ${sugg.length?`<p class="note">Zapisane braki: ${sugg.map(x=>esc(x.g)+(x.w?' → '+esc(x.w.de):' (do uzupełnienia)')).join('; ')}</p>`:''}
      <div class="row">${exact?'<button class="btn primary" data-ok="1">Dalej</button>':'<button class="btn" data-ok="0">Muszę powtórzyć</button><button class="btn primary" data-ok="1">Miałem dobrze</button><button class="btn" id="askAI">Zapytaj Claude’a</button>'}</div>`;
    $$('[data-ok]').forEach(b=>b.onclick=()=>{ const ok=+b.dataset.ok; pts+=ok; emit('answer',!!ok); gev('tr');
      S.mistakes=S.mistakes.filter(x=>x!==s.id); if(!ok&&!s.back){S.log=[...(S.log||[]),{pl:s.pl,de:best.m,you:val}].slice(-60);} if(!ok){S.mistakes.push(s.id); q.length<20&&q.push(s);} track(1); i++; draw(); });
    const ai=$('#askAI'); if(ai) ai.onclick=()=>copy(`Sprawdź moje tłumaczenie i wytłumacz błędy (bez pogrubień).\nZdanie: ${s.pl}\nMoja wersja: ${val}\nWzorzec: ${best.m}`);
    $('[data-ok="1"]').focus();
  };
  const checkFree=(s,val)=>{
    const used=fold(val).includes(fold(s.de[0].replace(/^(der|die|das|sich) /,'')));
    $('#res').innerHTML=`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p><p class="note">${used?'Słowo użyte. Resztę zdania oceń sam albo poproś Claude’a.':'Nie widzę tego słowa w Twoim zdaniu (może jest odmienione).'}</p>
      <div class="row"><button class="btn" data-ok="0">Muszę powtórzyć</button><button class="btn primary" data-ok="1">Umiem</button><button class="btn" id="askAI">Zapytaj Claude’a</button></div>`;
    $$('[data-ok]').forEach(b=>b.onclick=()=>{ pts+=+b.dataset.ok; emit('answer',!!+b.dataset.ok); gev('tr'); track(1); i++; draw(); });
    $('#askAI').onclick=()=>copy(`Sprawdź moje zdanie po niemiecku ze słowem "${s.de[0]}" i wytłumacz błędy (bez pogrubień).\nMoje zdanie: ${val}`);
  };
  draw();
};
const rank=s=>S.mistakes.includes(s.id)?0:1;
const umlauts=()=>`<div class="uml">${['ä','ö','ü','ß','Ä','Ö','Ü'].map(c=>`<button type="button">${c}</button>`).join('')}</div>`;
function bindUml(input){ $$('.uml button').forEach(b=>b.onclick=()=>{ input.setRangeText(b.textContent,input.selectionStart,input.selectionEnd,'end'); input.focus(); }); }
function listen(cb){
  const r=new SR(); r.lang='de-DE'; toast('Słucham…');
  r.onresult=e=>cb(e.results[0][0].transcript); r.onerror=()=>toast('Mikrofon nie zadziałał.');
  try{r.start();}catch(e){toast('Mikrofon nie zadziałał.');}
}
