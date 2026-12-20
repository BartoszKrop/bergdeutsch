'use strict';
/* Zgłaszanie błędów w słówkach i panel admina (prymitywny, ale działa):
   - przycisk ⚑ przy słówku → zgłoszenie {de, pl, fix, note, by} trafia do S.reports i (przez synchronizację) do data/shared/materialy.json;
   - admin (profil „Bartek”) widzi je w Ustawienia → Zgłoszenia i może zaakceptować albo odrzucić;
   - słówka dodane szybko (flaga u:1) czekają tam na zatwierdzenie; zatwierdzone przestają być „do weryfikacji” u wszystkich. */
(()=>{
  const isAdmin=()=>/^bartek$/i.test((ME&&ME.name||'').trim());
  const rep=()=>S.reports||(S.reports=[]);
  const byId=id=>BY_ID[id]||S.custom.find(w=>w.id===id);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-rep]'); if(!b) return; e.preventDefault();
    const w=byId(b.dataset.rep); if(!w) return;
    const fix=prompt(`Zgłoszenie błędu w słówku:\n${w.de} = ${w.pl||'(brak)'}\n\nWpisz poprawną wersję (np. „das Velo = rower”) albo opisz, co jest nie tak:`);
    if(fix===null||!fix.trim()) return;
    const m=/^(.+?)\s*[=;\t]\s*(.+)$/.exec(fix.trim());
    rep().push({id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),de:w.de,pl:w.pl||'',fixDe:m?m[1].trim():'',fixPl:m?m[2].trim():'',note:m?'':fix.trim(),by:ME?ME.name:'?',d:today(),st:'open'});
    save(); window.syncPush&&syncPush(); toast('Zgłoszone. Dziękuję!');
  });
  const all=()=>{ const m=new Map(); [...sharedArr('reports'),...rep()].forEach(r=>{ const o=m.get(r.id); if(!o||(o.st==='open'&&r.st!=='open')) m.set(r.id,r); }); return [...m.values()]; };
  const pendingWords=()=>{ const m=new Map(); [...sharedArr('words'),...S.custom.filter(w=>w.deck==='my')].forEach(w=>{ if(w.u&&!w.x&&!m.has(fold(w.de))) m.set(fold(w.de),w); }); return [...m.values()]; };
  function page(){
    if(!isAdmin()){ view.innerHTML=head('Zgłoszenia','Ta strona jest tylko dla admina (profil „Bartek”).','wiecej'); return; }
    const rs=all().filter(r=>r.st==='open'), pw=pendingWords();
    view.innerHTML=head('Zgłoszenia i słówka do weryfikacji',`Otwarte zgłoszenia: ${rs.length}, słówka do zatwierdzenia: ${pw.length}.`,'wiecej')+
      `<section class="card"><h2>Zgłoszone błędy</h2><ul class="words">${rs.map(r=>`<li><div><span><b lang="de">${esc(r.de)}</b> = ${esc(r.pl||'(brak)')}<br>${r.fixDe||r.fixPl?`poprawka: <b>${esc(r.fixDe||r.de)}</b> = ${esc(r.fixPl||r.pl)}`:esc(r.note)}<small class="muted">${esc(r.by)} · ${esc(r.d)}</small></span></div>
        <span class="acts"><button class="mini" data-ok="${esc(r.id)}">akceptuj</button><button class="mini" data-no="${esc(r.id)}">odrzuć</button></span></li>`).join('')||'<li class="muted">Brak otwartych zgłoszeń.</li>'}</ul></section>
      <section class="card"><h2>Dodane szybko, do zatwierdzenia</h2><ul class="words">${pw.map(w=>`<li><div><span><b lang="de">${esc(w.de)}</b> = ${esc(w.pl||'(brak)')}</span></div>
        <span class="acts"><button class="mini" data-wok="${esc(w.de)}">zatwierdź</button><button class="mini" data-wno="${esc(w.de)}">odrzuć</button></span></li>`).join('')||'<li class="muted">Nic nie czeka.</li>'}</ul></section>`;
    $$('[data-ok]').forEach(b=>b.onclick=()=>decide(b.dataset.ok,'accepted'));
    $$('[data-no]').forEach(b=>b.onclick=()=>decide(b.dataset.no,'rejected'));
    $$('[data-wok]').forEach(b=>b.onclick=()=>word(b.dataset.wok,true));
    $$('[data-wno]').forEach(b=>b.onclick=()=>word(b.dataset.wno,false));
  }
  /* decyzja o zgłoszeniu; przy akceptacji poprawka od razu trafia do słówka własnego (wbudowane słówka poprawiam w plikach z danymi) */
  function decide(id,st){
    const r=all().find(x=>x.id===id); if(!r) return;
    const mine=rep().find(x=>x.id===id)||(rep().push({...r}),rep().at(-1)); mine.st=st;
    if(st==='accepted'&&(r.fixDe||r.fixPl)){ const w=S.custom.find(x=>fold(x.de)===fold(r.de)); if(w){ if(r.fixPl) w.pl=r.fixPl; if(r.fixDe){ w.de=r.fixDe; w.id='my:'+r.fixDe; BY_ID[w.id]=w; } delete w.u; } }
    save(); window.syncPush&&syncPush(); toast(st==='accepted'?'Zaakceptowane':'Odrzucone'); page();
  }
  function word(de,ok){
    let w=S.custom.find(x=>fold(x.de)===fold(de));
    if(!w){ addCustom(de,(sharedArr('words').find(x=>fold(x.de)===fold(de))||{}).pl||''); w=S.custom.find(x=>fold(x.de)===fold(de)); }
    if(!w) return; delete w.u; if(!ok) w.x=1; save(); window.syncPush&&syncPush(); toast(ok?'Zatwierdzone':'Odrzucone'); page();
  }
  ROUTES.zgloszenia=page;
  on('render:settings',()=>{ if(!isAdmin()) return; const n=all().filter(r=>r.st==='open').length+pendingWords().length;
    $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend',`<section class="card"><h2>Zgłoszenia (admin)</h2><p class="muted">Błędy w słówkach i słówka dodane szybko. Do sprawdzenia: ${n}.</p><a class="btn" href="#/zgloszenia">Otwórz</a></section>`); });
})();
