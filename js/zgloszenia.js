'use strict';
/* Zgłaszanie błędów w słówkach i panel admina (prymitywny, ale działa):
   - przycisk ⚑ przy słówku → zgłoszenie {de, pl, fix, note, by} trafia do S.reports i (przez synchronizację) do data/shared/materialy.json;
   - admin (profil „Bartek”) widzi je w Ustawienia → Zgłoszenia i może zaakceptować albo odrzucić;
   - słówka dodane szybko (flaga u:1) czekają tam na zatwierdzenie; zatwierdzone przestają być „do weryfikacji” u wszystkich. */
(()=>{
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
  /* kolejka: jedna rzecz na ekranie, dwa duże przyciski (jak „Wiem / Nie wiem” w fiszkach), przesunięcie palcem też działa */
  function page(){
    if(!isAdmin()){ view.innerHTML=head('Zgłoszenia','Ta strona jest tylko dla admina (profil „Bartek”).','wiecej'); return; }
    const q=[...all().filter(r=>r.st==='open').map(r=>({t:'r',r})),...pendingWords().map(w=>({t:'w',w}))], it=q[0];
    if(!it){ view.innerHTML=head('Zgłoszenia','Nic nie czeka na decyzję.','wiecej')+'<p class="note">Wszystko zatwierdzone.</p>'; return; }
    const body=it.t==='r'
      ?`<p class="muted">Zgłoszony błąd w słówku</p><h2 lang="de">${esc(it.r.de)} = ${esc(it.r.pl||'(brak)')}</h2><p>${it.r.fixDe||it.r.fixPl?`Propozycja: <b lang="de">${esc(it.r.fixDe||it.r.de)}</b> = ${esc(it.r.fixPl||it.r.pl)}`:esc(it.r.note)}</p><p class="muted"><small>${esc(it.r.by)} · ${esc(it.r.d)}</small></p>`
      :`<p class="muted">Nowe słówko do zatwierdzenia</p><h2 lang="de">${esc(it.w.de)}</h2><p>${esc(it.w.pl||'(brak tłumaczenia)')}</p>`;
    view.innerHTML=head('Zatwierdzanie',`Zostało: ${q.length}`,'wiecej')+`<div class="card" id="rv" style="touch-action:pan-y">${body}</div>
      <div class="grades"><button class="btn g0" id="rno">✗ Odrzuć<small>przesuń w lewo</small></button><button class="btn g2" id="rok">✓ Zatwierdź<small>przesuń w prawo</small></button></div>`;
    const yes=()=>it.t==='r'?decide(it.r.id,'accepted'):word(it.w.de,true), no=()=>it.t==='r'?decide(it.r.id,'rejected'):word(it.w.de,false);
    $('#rok').onclick=yes; $('#rno').onclick=no;
    let x0=null; const rv=$('#rv'); rv.ontouchstart=e=>{ x0=e.touches[0].clientX; }; rv.ontouchend=e=>{ if(x0===null) return; const dx=e.changedTouches[0].clientX-x0; x0=null; if(dx>90) yes(); else if(dx<-90) no(); };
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
  /* profile innych osób: zerowanie i usuwanie na ich prośbę; najpierw pobiera się kopia */
  on('render:settings',()=>{ if(!isAdmin()||!CHMURA.kod) return;
    $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend','<section class="card" id="osobyadm"><h2>Profile innych (admin)</h2><p class="muted">Przed zmianą pobiera się kopia postępów.</p><div></div></section>');
    const box=$('#osobyadm>div'), inni=()=>CHMURA.znane.filter(c=>c.id!==ME.id);
    const rys=()=>{ box.innerHTML=inni().map(c=>`<div class="errlog"><b>${esc(c.name)}</b><div class="row"><button class="btn" data-zeruj="${esc(c.id)}">Wyzeruj</button><button class="btn" data-skasuj="${esc(c.id)}">Usuń</button></div></div>`).join('')||'<p class="muted">Nie ma innych profili.</p>'; };
    rys(); CHMURA.lista().then(rys,()=>{});
    box.onclick=async e=>{ const b=e.target.closest('button'); if(!b) return; const zer='zeruj' in b.dataset, c=inni().find(x=>x.id===(b.dataset.zeruj||b.dataset.skasuj)); if(!c) return;
      if(!confirm((zer?'Wyzerować postępy i własne słówka profilu „':'Usunąć z chmury profil „')+c.name+'”?')) return;
      b.disabled=true;
      try{ const d=await CHMURA.daneObcego(c.id); if(!d) throw 0;
        const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(d.data)],{type:'application/json'})); a.download='bergdeutsch-'+c.name+'-'+today()+'.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
        if(zer) await CHMURA.wyzerujObcy(c,d.rev); else await CHMURA.usunObcy(c.id);
        toast(zer?'Wyzerowane':'Usunięte'); rys(); }
      catch(x){ toast(CHMURA.tekst(x)); b.disabled=false; } }; });
})();
