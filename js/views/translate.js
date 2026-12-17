'use strict';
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
