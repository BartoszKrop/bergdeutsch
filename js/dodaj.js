'use strict';
/* Szybkie dodawanie słówek (#/dodaj). Wpisujesz w dowolnej formie i Enter; słownik (js/slownik.js) sprowadza do formy podstawowej,
   dopisuje rodzajnik, liczbę mnogą i znaczenie. Nieznane słowo nie trafia do słówek, tylko pokazuje podpowiedzi;
   „Dodaj mimo to” pyta o tłumaczenie.
   Pola słówka: u:1 = tłumaczenie maszynowe, do sprawdzenia; n:1 = dodane bez internetu, sprawdzi się później. */
(()=>{
  const cache={}, info=new Map(); let queue=[], busy=false, brak=[], ile=30, edyt='';
  const bezArt=s=>low(goly(s)), wlasne=t=>S.custom.find(w=>/^(der|die|das) /i.test(t)?low(w.de)===low(t):goly(w.de)===t);
  const wApce=t=>WORDS.find(w=>w.pl&&low(w.de)===low(t))||WORDS.find(w=>w.pl&&goly(w.de)===goly(t));
  const own=t=>(wApce(t)||S.custom.find(w=>w.pl&&!w.u&&bezArt(w.de)===bezArt(t)))?.pl||'';
  /* tłumacz maszynowy: najpierw dopasowanie, w którym całe źródło zgadza się co do litery (inaczej „schonen” to „Skania”) */
  async function remote(t){
    if(cache[t]) return cache[t];
    const r=await fetch('https://api.mymemory.translated.net/get?langpair=de|pl&q='+encodeURIComponent(t)), j=await r.json();
    const male=/^[a-zäöüß]/.test(t), m=(j.matches||[]).filter(x=>String(x.segment||'').trim()===t&&x.translation&&(!male||!/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(x.translation.trim()))).sort((a,b)=>(+b.quality||0)-(+a.quality||0))[0];
    const out=String(m?m.translation:j.responseData?.translatedText||'').trim();
    if(!out||/MYMEMORY WARNING|QUERY LENGTH/i.test(out)||low(out)===low(t)||(!m&&male&&/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(out)&&j.matches?.length)) throw 0;
    return cache[t]=out;
  }
  const fit=(de,pl)=>/^[A-ZÄÖÜ]/.test(goly(de))&&!/^(der|die|das) /.test(de)?pl:pl.charAt(0).toLowerCase()+pl.slice(1);
  function wstaw(de,pl='',ex=''){ if(S.gone) delete S.gone[low(de)]; addCustom(de,pl,ex); return S.custom.find(w=>low(w.de)===low(de)); }
  /* słowo z talii apki: nie tworzymy drugiego, tylko trafia do „Moich” */
  function zTalii(k){ const w=S.custom.find(x=>low(x.de)===low(k.de))||(wstaw(k.de,k.pl,(k.ex||'').replace(/[\[\]]/g,''))); if(w&&k.plural) w.plural=k.plural; save(); return w; }
  /* wynik słownika → zapis; zwraca słówko */
  async function zapisz(w,r,wpisane){
    if(r.state==='zwrot'||r.state==='offline'||r.state==='none'){
      let pl=w.pl||own(w.de), src=''; if(!pl) try{ pl=fit(w.de,await remote(w.de)); src='tłumaczenie maszynowe'; w.u=1; }catch(e){ if(r.state!=='none') src=navigator.onLine===false||r.state==='offline'?'sprawdzę, gdy będzie internet':'brak tłumaczenia, dopisz własne'; }
      w.pl=pl||''; if(r.state==='offline'){ w.n=1; } else delete w.n; info.set(w.id,{note:src}); save(); return w;
    }
    const k=wApce(r.de); if(k&&low(k.de)===low(r.de)){ const byl=S.custom.find(x=>x!==w&&low(x.de)===low(k.de)); removeCustom(w,false); const n=zTalii(k); info.set(n.id,{note:byl?'już było':'jest w taliach apki, dodane do Twoich',alts:r.alts}); return n; }
    const mial=S.custom.some(x=>x!==w&&low(x.de)===low(r.de));
    const n=low(r.de)===low(w.de)&&w.de===r.de?w:renameCustom(w,r.de); if(mial){ info.set(n.id,{note:'już było',alts:r.alts}); return n; }
    if(r.plural) n.plural=r.plural; delete n.n;
    let note=r.note||''; if(!n.pl){ if(r.pl){ n.pl=r.pl; delete n.u; } else { try{ n.pl=fit(n.de,await remote(r.title)); note+=(note?', ':'')+'tłumaczenie maszynowe'; }catch(e){ note+=(note?', ':'')+'brak tłumaczenia, dopisz własne'; } n.u=1; } }
    if(r.alt?.length) note+=(note?', ':'')+'możliwe też: '+r.alt.join(', ');
    const zm=bezArt(wpisane)!==bezArt(n.de); info.set(n.id,{note:(zm?`z „${wpisane}”`+(note?': ':''):'')+note,alts:r.alts}); indexWord(n); save(); return n;
  }
  function pump(){
    if(busy) return; const job=queue.shift(); if(!job) return; busy=true;
    (async()=>{ try{
      const {w,de,sila}=job; if(S.custom.includes(w)){
        const f=job.f||w.f; let n=w;
        const r=await slowo(de); if(r.state!=='offline'&&job.stare){ w.s=1; if(r.state==='ok'&&r.pl&&w.u) w.pl=''; }
        if(r.state==='none'&&!sila&&!w.pl){ removeCustom(w,false); brak.unshift({de,sug:r.suggest}); }
        /* z listy z tłumaczeniami bierzemy tylko rodzajnik, forma zostaje jak w zestawie */
        else if(job.para){ if(r.state==='ok'&&r.art&&low(r.title)===bezArt(de)&&!/^(der|die|das) /i.test(de)) n=renameCustom(w,r.de); delete w.n; }
        else n=await zapisz(w,r,de);
        if(f&&n&&S.custom.includes(n)&&folderName(f)&&n.f!==f){ n.f=f; save(); }
      } }catch(e){ console.warn(e); }
      busy=false; draw(); if(queue.length) setTimeout(pump,150); else window.syncPush&&syncPush(); })();
  }
  function enqueue(de,pl='',sila=false){
    de=de.trim().replace(/\s+/g,' '); pl=pl.trim(); if(!de) return false;
    const f=folder();
    const jest=wlasne(de); if(jest){ if(pl) jest.pl=pl; if(f) jest.f=f; info.set(jest.id,{note:f?'już było, teraz w folderze '+folderName(f):'już było'}); naGore(jest); save(); draw(); return true; }
    const w=wstaw(de,pl); if(!w) return false; if(f){ w.f=f; save(); } if(!pl) info.set(w.id,{note:'sprawdzam…',czeka:true});
    if(!pl||(!/\s/.test(de)&&/^[A-ZÄÖÜ]/.test(de))) { queue.push({de,w,sila,f,para:!!pl}); pump(); } return true;
  }
  const naGore=w=>{ S.custom=[...S.custom.filter(x=>x!==w),w]; };
  const folder=()=>folderName(S.folder)?S.folder:'';
  /* ---------- lista: wszystkie własne słówka (albo z wybranego folderu), najnowsze u góry ---------- */
  const wiersz=w=>{ const i=info.get(w.id)||{}, id=esc(w.id);
    if(edyt===w.id) return `<li class="dw"><form class="dedit" data-id="${id}"><input name="de" lang="de" value="${esc(w.de)}" aria-label="po niemiecku" autocapitalize="off"><input name="pl" value="${esc(w.pl)}" aria-label="po polsku">${S.folders.length?`<select name="fold" aria-label="folder"><option value="">bez folderu</option>${S.folders.map(f=>`<option value="${f.id}" ${w.f===f.id?'selected':''}>${esc(f.n)}</option>`).join('')}</select>`:''}<div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-anuluj>Anuluj</button></div></form></li>`;
    return `<li class="dw"><button class="dtxt" data-edytuj="${id}" aria-label="Popraw: ${esc(w.de)}"><b lang="de" class="${gender(w.de)}">${esc(w.de)}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<span>${w.pl?esc(w.pl):i.czeka?'…':'bez tłumaczenia'}</span>${i.note||w.u?`<small>${esc(i.note||'tłumaczenie maszynowe')}</small>`:''}</button><button class="dx" data-usun="${id}" aria-label="Usuń ${esc(w.de)}">×</button>
      ${i.alts?.length?`<div class="dalt"><small>Chodziło o inne?</small>${i.alts.map((a,k)=>`<button class="mini" data-alt="${k}" data-id="${id}"><b>${esc(a.de)}</b>${a.pl?' '+esc(a.pl):''}</button>`).join('')}</div>`:''}</li>`; };
  function draw(){
    const b=$('#dbrak'), ul=$('#dlist'); if(!ul) return;
    /* @@DODAJ-NIEZNANE: karta słowa spoza słownika; po „Dodaj mimo to” wpisuje się tłumaczenie. Przerysowanie tylko gdy karty się zmienią, żeby nie gubić kursora. */
    const karty=brak.map((x,i)=>`<section class="card dnie"><p><b lang="de">${esc(x.de)}</b>: nie ma takiego słowa w słowniku.${x.sug.length&&!x.open?' Chodziło o:':''}</p>${x.open
      ?`<form class="dedit dnowe" data-i="${i}"><input name="de" lang="de" aria-label="po niemiecku, z rodzajnikiem" placeholder="po niemiecku, z der / die / das" autocapitalize="off" autocorrect="off" spellcheck="false"><input name="pl" aria-label="tłumaczenie po polsku" placeholder="tłumaczenie po polsku"><div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-pomin="${i}">Anuluj</button></div></form>`
      :`${x.sug.length?`<div class="opts">${x.sug.map((s,k)=>`<button class="btn" data-fix="${esc(goly(s.de))}" data-i="${i}"><b class="${gender(s.de)}">${esc(s.de)}</b>${s.pl?`<small>${esc(s.pl)}</small>`:''}</button>`).join('')}</div>`:''}<div class="row"><button class="mini" data-mimo="${i}">Dodaj mimo to</button><button class="mini" data-pomin="${i}">Pomiń</button></div>`}</section>`).join('');
    if(b._karty!==karty){ b._karty=karty; b.innerHTML=karty; $$('.dnowe',b).forEach(f=>{ const x=brak[+f.dataset.i]; f.de.value=x.nde??x.de; f.pl.value=x.pl||''; }); }
    const f=folder(), m=(f?deckWords('f:'+f):S.custom.filter(w=>w.deck==='my'&&inPile(w))).slice().reverse();
    $('#dfold').innerHTML=[['','Wszystkie'],...S.folders.map(x=>[x.id,x.n])].map(([id,n])=>`<button type="button" class="mini ${id===f?'on':''}" data-f="${id}" aria-pressed="${id===f}">${esc(n)}</button>`).join('')+'<button type="button" class="mini" data-nowy>+ Folder</button>';
    $('#dnazwa').textContent=f?'Folder '+folderName(f):'Twoje słówka';
    $('#dgdzie').innerHTML=f?`Nowe słówka trafią do tego folderu. <a href="#/slowka/f:${f}">Fiszki i ćwiczenia z folderu</a>`:'Dotknij słówka, żeby je poprawić. Krzyżyk usuwa.';
    ul.innerHTML=m.slice(0,ile).map(wiersz).join('')||`<li class="muted">${f?'Ten folder jest jeszcze pusty.':'Tu pojawią się Twoje słówka.'}</li>`;
    $('#dile').textContent=m.length; const wi=$('#dwiecej'); wi.hidden=m.length<=ile;
  }
  const poId=id=>S.custom.find(w=>w.id===id);
  const SEPS={tab:/\t/,semi:/\s*;\s*/,eq:/\s*=\s*/,dash:/\s+[–-]\s+/};
  function page(){
    edyt=''; ile=30;
    view.innerHTML=head('Dodaj słówka','Wpisz w dowolnej formie i Enter. Resztę zrobi słownik.'+(S.mode==='sgh'?' Trafi do słówek biznesowych.':''),'slowka')+
      `<div class="foldery" id="dfold" role="group" aria-label="Folder"></div><form class="dform" id="dform" autocomplete="off"><input id="dde" lang="de" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="np. Hunde, schönen, ging" aria-label="Słówko po niemiecku"><button class="btn primary">Dodaj</button></form>
      <div id="dbrak"></div><h2 class="deckh"><span id="dnazwa">Twoje słówka</span> <small class="muted" id="dile"></small></h2><p class="muted dpod" id="dgdzie"></p>
      <ul class="words" id="dlist"></ul><button class="btn wide" id="dwiecej" hidden>Pokaż więcej</button>
      <details class="card"><summary>Wklej cały zestaw (np. z Quizleta)</summary><p class="muted">Jedna para w linii. Wybierz, czym jest rozdzielona i która strona jest niemiecka.</p>
        <div class="row"><label>Separator<select id="dsep"><option value="tab">tabulator (Quizlet, Excel)</option><option value="semi">średnik ;</option><option value="eq">znak =</option><option value="dash">myślnik -</option></select></label>
        <label>Kolejność<select id="dord"><option value="de">niemiecki → polski</option><option value="pl">polski → niemiecki</option></select></label></div>
        <textarea id="dbulk" rows="6" placeholder="jedna para w linii"></textarea><button class="btn primary" id="dgo" type="button">Dodaj zestaw</button></details>`;
    const inp=$('#dde'); inp.focus();
    $('#dform').onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v) return; enqueue(v); inp.value=''; inp.focus(); draw(); };
    $('#dgo').onclick=()=>{ const sep=SEPS[$('#dsep').value], pl1=$('#dord').value==='pl'; let n=0,t=0;
      $('#dbulk').value.split('\n').forEach(l=>{ if(!l.trim()) return; t++; const [a,b]=l.split(sep).map(x=>(x||'').trim()); const de=pl1?b:a, pl=pl1?a:b; if(de&&enqueue(de,pl||'')) n++; });
      $('#dbulk').value=''; toast(n?`Dodano ${n} z ${t}`:'Nie rozpoznałem separatora'); draw(); if(!queue.length) window.syncPush&&syncPush(); };
    $('#dwiecej').onclick=()=>{ ile+=50; draw(); };
    $('#dfold').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const id='nowy' in b.dataset?newFolder():b.dataset.f; if(id===null) return; S.folder=id; save(); ile=30; draw(); inp.focus(); };
    const pole=(x,n)=>{ const f=$$('.dnowe',$('#dbrak')).find(f=>brak[+f.dataset.i]===x); return f?.[n]; };
    $('#dbrak').onclick=e=>{ const b=e.target.closest('button'); if(!b||b.type==='submit'&&b.form) return; const i=+(b.dataset.i??b.dataset.mimo??b.dataset.pomin), x=brak[i]; if(!x) return;
      if('mimo' in b.dataset){ x.open=true; draw(); pole(x,'pl')?.focus();
        /* podpowiedź z tłumacza, tylko gdy pole nadal puste */
        remote(x.de).then(t=>{ x.mt=fit(x.de,t); const p=pole(x,'pl'); if(p&&!p.value) p.value=x.pl=x.mt; }).catch(()=>{}); return; }
      brak.splice(i,1); if(b.dataset.fix) enqueue(b.dataset.fix); draw(); };
    $('#dbrak').oninput=e=>{ const f=e.target.form, x=f&&brak[+f.dataset.i]; if(x){ x.nde=f.de.value; x.pl=f.pl.value; } };
    $('#dbrak').onsubmit=e=>{ e.preventDefault(); const f=e.target, x=brak[+f.dataset.i]; if(!x) return; const de=f.de.value.trim().replace(/\s+/g,' ')||x.de, pl=f.pl.value.trim();
      if(!pl){ f.pl.focus(); toast('Wpisz tłumaczenie'); return; }
      const w=wlasne(de)||wstaw(de,pl); if(!w) return; w.pl=pl; w.s=1; delete w.n; if(pl===x.mt) w.u=1; else delete w.u;
      if(folder()) w.f=folder(); info.set(w.id,{note:w.u?'tłumaczenie maszynowe':''}); naGore(w); save(); brak.splice(+f.dataset.i,1); draw(); window.syncPush&&syncPush(); $('#dde').focus(); };
    $('#dlist').onclick=async e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
      if(d.usun){ const w=poId(d.usun); if(w) usunSlowko(w,()=>{ draw(); window.syncPush&&syncPush(); }); }
      else if(d.edytuj){ edyt=d.edytuj; draw(); $('.dedit [name=pl]')?.focus(); }
      else if('anuluj' in d){ edyt=''; draw(); }
      else if(d.alt){ const w=poId(d.id), a=info.get(d.id)?.alts[+d.alt]; if(!w||!a) return; info.delete(w.id); const n=renameCustom(w,a.de); n.pl=a.pl||''; n.plural=a.plural||''; delete n.u; if(!n.pl) try{ n.pl=fit(n.de,await remote(goly(a.de))); n.u=1; }catch(x){} save(); draw(); window.syncPush&&syncPush(); } };
    $('#dlist').onsubmit=e=>{ e.preventDefault(); const f=e.target, w=poId(f.dataset.id), de=f.de.value.trim(), pl=f.pl.value.trim(); edyt=''; if(w&&(de||pl)){ info.delete(w.id); const n=de&&de!==w.de?renameCustom(w,de):w; n.pl=pl; delete n.u; delete n.n; if(f.fold){ if(f.fold.value) n.f=f.fold.value; else delete n.f; } save(); } draw(); window.syncPush&&syncPush(); };
    /* słówka dodane bez internetu */
    S.custom.filter(w=>w.n&&!queue.some(q=>q.w===w)).forEach(w=>{ info.set(w.id,{note:'sprawdzam…',czeka:true}); queue.push({de:w.de,w,sila:true}); });
    /* starsze wpisy z tłumaczeniem maszynowym albo rzeczowniki bez rodzajnika: jedno ponowne sprawdzenie (s:1) */
    S.custom.filter(w=>w.deck==='my'&&!w.s&&!w.n&&(w.u||/^[A-ZÄÖÜ][a-zäöüß]+$/.test(w.de))&&!queue.some(q=>q.w===w)).slice(-30).forEach(w=>queue.push({de:w.de,w,sila:true,stare:true})); pump();
    draw();
  }
  /* dotknięcie słowa w tekście (js/slowo.js) */
  window.wordMeaning=async form=>{ const t=own(form); if(t) return {pl:t,src:'z Twoich słówek'}; try{ return {pl:fit(form,await remote(form)),src:'tłumaczenie maszynowe'}; }catch(e){ return {pl:'',src:''}; } };
  window.quickAdd=(de,pl,ex='',plural='',pewne=false)=>{ const had=S.custom.find(w=>low(w.de)===low(de)); if(had) return {w:had,dup:true}; const k=wApce(de);
    if(k){ const w=zTalii(k); if(ex&&!w.ex){ w.ex=ex; save(); } return {w,dup:false,known:true}; }
    const w=wstaw(de,pl||'',ex); if(w){ if(plural) w.plural=plural; if(!pewne) w.u=1; save(); } window.syncPush&&syncPush(); return {w,dup:false}; };
  ROUTES.dodaj=page;
})();
