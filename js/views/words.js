'use strict';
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
