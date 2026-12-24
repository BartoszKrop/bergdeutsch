'use strict';
/* Szybkie dodawanie słówek (#/dodaj). Wpisujesz w dowolnej formie i Enter; słownik (js/slownik.js) sprowadza do formy podstawowej,
   dopisuje rodzajnik, liczbę mnogą i znaczenie. Nieznane słowo nie trafia do słówek, tylko pokazuje podpowiedzi;
   „Dodaj mimo to” pyta o tłumaczenie.
   Pole przyjmuje też polski (@@PO-POLSKU w js/slownik.js), pary i listy (@@PARA).
   Pola słówka: u:1 = tłumaczenie maszynowe, do sprawdzenia; n:1 = dodane bez internetu, sprawdzi się później. */
(()=>{
  const info=new Map(); let queue=[], biezacy=null, busy=false, brak=[], ile=30, edyt='';
  const bezArt=s=>low(goly(s)), wlasne=t=>S.custom.find(w=>/^(der|die|das) /i.test(t)?low(w.de)===low(t):goly(w.de)===t);
  const wApce=t=>WORDS.find(w=>w.pl&&low(w.de)===low(t))||WORDS.find(w=>w.pl&&goly(w.de)===goly(t));
  const own=t=>(wApce(t)||S.custom.find(w=>w.pl&&!w.u&&bezArt(w.de)===bezArt(t)))?.pl||'';
  /* tłumacz maszynowy: najpierw dopasowanie, w którym całe źródło zgadza się co do litery (inaczej „schonen” to „Skania”) */
  /* @@LIMIT-TLUMACZA: MyMemory ma dzienny limit znaków na adres IP (większy po podaniu e-maila), dlatego:
     najpierw słówka apki i Wiktionary (bez limitu), wynik trafia do wspólnego słownika (js/baza.js), a po wyczerpaniu nie pytamy do jutra. */
  const RECZNE=new Set(); /* tłumaczenia wpisane ręcznie przez kogoś z apki: nie są maszynowe */
  const zrodlo=(w,t)=>{ if(RECZNE.has(t)){ delete w.u; return 'ze wspólnego słownika'; } w.u=1; return 'tłumaczenie maszynowe'; };
  /* ręczne tłumaczenie idzie do wspólnego słownika; słówka z profilu z PIN-em zostają prywatne */
  const podziel=w=>{ if(!ME?.pin&&w.de&&w.pl&&!w.u&&w.de.length<60&&w.pl.length<80) BAZA.put('r:'+bezArt(w.de),{pl:w.pl}); };
  const LK='bergdeutsch.limit', limit=()=>localStorage.getItem(LK)===today();
  async function remote(t,para='de|pl'){
    if(para==='de|pl'){ const r=await BAZA.get('r:'+bezArt(t)); if(typeof r?.pl==='string'&&r.pl){ RECZNE.add(t); return r.pl; } }
    const kl='mt:'+para+':'+t, z=await BAZA.get(kl); if(typeof z?.t==='string'&&z.t) return z.t; if(limit()) throw 'limit';
    const mail=localStorage.getItem('bergdeutsch.mail');
    const r=await fetch('https://api.mymemory.translated.net/get?langpair='+para+(mail?'&de='+encodeURIComponent(mail):'')+'&q='+encodeURIComponent(t)), j=await r.json();
    if(/ALL AVAILABLE FREE TRANSLATIONS/i.test(j.responseData?.translatedText||'')){ localStorage.setItem(LK,today()); throw 'limit'; }
    const male=para==='de|pl'&&/^[a-zäöüß]/.test(t), m=(j.matches||[]).filter(x=>String(x.segment||'').trim()===t&&x.translation&&(!male||!/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(x.translation.trim()))).sort((a,b)=>(+b.quality||0)-(+a.quality||0))[0];
    const out=String(m?m.translation:j.responseData?.translatedText||'').trim();
    if(!out||/MYMEMORY WARNING|QUERY LENGTH/i.test(out)||low(out)===low(t)||(!m&&male&&/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(out)&&j.matches?.length)) throw 0;
    return BAZA.put(kl,{t:out}).t;
  }
  const fit=(de,pl)=>/^[A-ZÄÖÜ]/.test(goly(de))&&!/^(der|die|das) /.test(de)?pl:pl.charAt(0).toLowerCase()+pl.slice(1);
  function wstaw(de,pl='',ex=''){ if(S.gone) delete S.gone[low(de)]; addCustom(de,pl,ex); return S.custom.find(w=>low(w.de)===low(de)); }
  /* słowo z talii apki: nie tworzymy drugiego, tylko trafia do „Moich” */
  function zTalii(k){ const w=S.custom.find(x=>low(x.de)===low(k.de))||(wstaw(k.de,k.pl,(k.ex||'').replace(/[\[\]]/g,''))); if(w){ if(k.plural) w.plural=k.plural; w.expl||=k.expl; } save(); return w; }
  /* synonimy i zdanie ze słownika; własne zdanie zostaje */
  const zLuka=(ex,de)=>{ const g=goly(de), k=ex.toLowerCase().indexOf(g.toLowerCase()); return k<0?ex:ex.slice(0,k)+'['+ex.slice(k,k+g.length)+']'+ex.slice(k+g.length); };
  const dopisz=(n,r)=>{ if(r.syn?.length) n.syn=r.syn.filter(x=>typeof x==='string').slice(0,5); if(!n.ex&&typeof r.ex==='string'&&r.ex) n.ex=zLuka(r.ex,n.de); };
  /* wynik słownika → zapis; zwraca słówko */
  async function zapisz(w,r,wpisane){
    if(r.state==='zwrot'||r.state==='offline'||r.state==='none'){
      let pl=w.pl||own(w.de), src=''; if(!pl) try{ pl=fit(w.de,await remote(w.de)); src=zrodlo(w,w.de); }catch(e){ if(e==='limit') w.n=1; if(r.state!=='none') src=e==='limit'?'dzienny limit tłumacza, spróbuję jutro':navigator.onLine===false||r.state==='offline'?'sprawdzę, gdy będzie internet':'brak tłumaczenia, dopisz własne'; }
      w.pl=pl||''; if(r.state==='offline'){ w.n=1; } else if(!limit()||w.pl) delete w.n; info.set(w.id,{note:src}); save(); return w;
    }
    const k=wApce(r.de); if(k&&low(k.de)===low(r.de)){ const byl=S.custom.find(x=>x!==w&&low(x.de)===low(k.de)); removeCustom(w,false); const n=zTalii(k); info.set(n.id,{note:byl?'już było':'jest w taliach apki, dodane do Twoich',alts:r.alts}); return n; }
    const mial=S.custom.some(x=>x!==w&&low(x.de)===low(r.de));
    const n=low(r.de)===low(w.de)&&w.de===r.de?w:renameCustom(w,r.de); if(mial){ info.set(n.id,{note:'już było',alts:r.alts}); return n; }
    if(r.plural) n.plural=r.plural; dopisz(n,r); delete n.n;
    let note=r.note||''; if(!n.pl){ if(r.pl){ n.pl=r.pl; delete n.u; } else { try{ n.pl=fit(n.de,await remote(r.title)); note+=(note?', ':'')+zrodlo(n,r.title); }catch(e){ n.u=1; if(e==='limit') n.n=1; note+=(note?', ':'')+(e==='limit'?'dzienny limit tłumacza, spróbuję jutro':'brak tłumaczenia, dopisz własne'); } } }
    if(r.alt?.length) note+=(note?', ':'')+'możliwe też: '+r.alt.join(', ');
    const zm=bezArt(wpisane)!==bezArt(n.de); info.set(n.id,{note:(zm?`z „${wpisane}”`+(note?': ':''):'')+note,alts:r.alts}); indexWord(n); save(); return n;
  }
  function pump(){
    if(busy) return; const job=queue.shift(); if(!job) return; busy=true; biezacy=job;
    (async()=>{ try{
      const {w,de,sila}=job; if(job.polski) await polskie(de,job.f);
      else if(S.custom.includes(w)){
        const f=job.f||w.f; let n=w;
        const r=await slowo(de); if(r.state!=='offline'&&job.stare){ w.s=1; if(r.state==='ok'&&r.pl&&w.u) w.pl=''; }
        const tez=!w.pl&&!sila&&(r.state==='none'||r.state==='zwrot')?await zPolskiego(de):null;
        if(tez?.lista.length){ removeCustom(w,false); brak.unshift({de,pol:tez.lista,f}); }
        else if(r.state==='none'&&!sila&&!w.pl){ removeCustom(w,false); brak.unshift({de,sug:r.suggest}); }
        /* z listy z tłumaczeniami bierzemy tylko rodzajnik, forma zostaje jak w zestawie */
        else if(job.para){ if(r.state==='ok'&&r.art&&low(r.title)===bezArt(de)&&!/^(der|die|das) /i.test(de)) n=renameCustom(w,r.de); delete w.n; }
        else n=await zapisz(w,r,de);
        if(f&&n&&S.custom.includes(n)&&folderName(f)&&n.f!==f){ n.f=f; save(); }
      } }catch(e){ console.warn(e); }
      busy=false; biezacy=null; draw(); if(queue.length) setTimeout(pump,150); else window.syncPush&&syncPush(); })();
  }
  /* polskie słowo: jeden odpowiednik wchodzi od razu, przy kilku wybiera się na karcie; bez trafienia zostaje pole z podpowiedzią tłumacza */
  async function polskie(pl,f){
    const {lista,siec}=await zPolskiego(pl);
    if(lista.length===1){ poPolsku_(lista[0],pl,f); return; }
    if(lista.length){ brak.unshift({de:pl,pol:lista,f}); return; }
    let mt=''; try{ mt=await remote(pl,'pl|de'); if(!/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(pl)&&!/^(der|die|das) /i.test(mt)){ const r=await slowo(mt); mt=r.state==='ok'?r.de:mt; } }catch(e){}
    brak.unshift({de:pl,sug:[],open:true,nde:mt,pl,pusty:true,mde:mt,siec});
  }
  function poPolsku_(o,pl,f){
    const jest=S.custom.find(w=>low(w.de)===low(o.de)); if(jest){ info.set(jest.id,{note:'już było'}); if(f) jest.f=f; naGore(jest); save(); return; }
    const k=wApce(o.de); if(k&&low(k.de)===low(o.de)){ const n=zTalii(k); if(f) n.f=f; info.set(n.id,{note:`z „${pl}”`}); naGore(n); save(); return; }
    const w=wstaw(o.de,o.pl||pl); if(!w) return; if(f) w.f=f; save(); info.set(w.id,{note:'sprawdzam…',czeka:true}); queue.push({de:o.de,w,sila:true,f,zpl:pl}); }
  /* @@PARA: „abholen = odbierać”, „pies - der Hund”, tabulator, średnik; strony rozpoznaje sam */
  const PL_ZNAKI=/[ąćęłńóśźż]/i, DE_ZNAKI=/[äöüß]|^(der|die|das|sich) /i, ROZDZ=/\t|\s*[=;|]\s*|\s+[–—-]\s+/;
  const stronaPl=(a,b)=>(PL_ZNAKI.test(a)?1:0)+(DE_ZNAKI.test(b)?1:0)-(PL_ZNAKI.test(b)?1:0)-(DE_ZNAKI.test(a)?1:0);
  function para(l){ const m=ROZDZ.exec(l); if(!m||!m.index) return null; const a=l.slice(0,m.index).trim(), b=l.slice(m.index+m[0].length).split(/\t|\s*[=;|]\s*/)[0].trim(); return a&&b?[a,b]:null; }
  /* jedno pole przyjmuje wszystko: słowo niemieckie lub polskie, parę, kilka słów po przecinku */
  function wpisz(t){
    const p=para(t); if(p) return stronaPl(p[0],p[1])>0?enqueue(p[1],p[0]):enqueue(p[0],p[1]);
    const cz=t.split(/\s*,\s*/).filter(Boolean); if(cz.length>1&&cz.every(x=>/^((der|die|das|sich) )?\S+$/i.test(x))) return cz.map(x=>enqueue(x)).some(Boolean);
    return enqueue(t);
  }
  /* cały zestaw: kierunek ustala większość linii, nie każda osobno */
  function zestaw(txt,kier=''){
    const l=txt.split('\n').map(x=>x.trim()).filter(Boolean), pary=l.map(para), glos=pary.reduce((s,p)=>s+(p?stronaPl(p[0],p[1]):0),0), odPl=kier?kier==='pl':glos>0;
    /* wszystkie słowa zestawu jednym pytaniem do wspólnego słownika, potem kolejka bierze je z kopii */
    if(l.length>3) BAZA.naraz(l.map((x,i)=>pary[i]?pary[i][odPl?1:0]:x).slice(0,200).map(x=>(PL_ZNAKI.test(x)?'pl:'+low(x):'de:'+x)));
    let n=0; l.forEach((x,i)=>{ const p=pary[i]; if(p?enqueue(p[odPl?1:0],p[odPl?0:1]):wpisz(x)) n++; }); return [n,l.length];
  }
  function enqueue(de,pl='',sila=false){
    de=de.trim().replace(/\s+/g,' '); pl=pl.trim(); if(!de) return false;
    if(!pl&&PL_ZNAKI.test(de)){ queue.push({polski:true,de,f:folder()}); pump(); return true; }
    const f=folder();
    const jest=wlasne(de); if(jest){ if(pl) jest.pl=pl; if(f) jest.f=f; info.set(jest.id,{note:f?'już było, teraz w folderze '+folderName(f):'już było'}); naGore(jest); save(); draw(); return true; }
    const w=wstaw(de,pl); if(!w) return false; if(f){ w.f=f; save(); } if(!pl) info.set(w.id,{note:'sprawdzam…',czeka:true});
    if(!pl||(!/\s/.test(de)&&/^[A-ZÄÖÜ]/.test(de))) { queue.push({de,w,sila,f,para:!!pl}); pump(); } return true;
  }
  const naGore=w=>{ S.custom=[...S.custom.filter(x=>x!==w),w]; };
  const folder=()=>folderName(S.folder)?S.folder:'';
  /* ---------- lista: wszystkie własne słówka (albo z wybranego folderu), najnowsze u góry ---------- */
  const wiersz=w=>{ const i=info.get(w.id)||{}, id=esc(w.id);
    if(edyt===w.id) return `<li class="dw"><form class="dedit" data-id="${id}"><input name="de" lang="de" value="${esc(w.de)}" aria-label="po niemiecku" autocapitalize="off"><input name="pl" value="${esc(w.pl)}" aria-label="po polsku"><input name="ex" lang="de" value="${esc((w.ex||'').replace(/[\[\]]/g,''))}" aria-label="zdanie z tym słowem" placeholder="zdanie z tym słowem (opcjonalnie)">${S.folders.length?`<select name="fold" aria-label="folder"><option value="">bez folderu</option>${S.folders.map(f=>`<option value="${f.id}" ${w.f===f.id?'selected':''}>${esc(f.n)}</option>`).join('')}</select>`:''}<div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-anuluj>Anuluj</button></div></form></li>`;
    return `<li class="dw"><button class="dtxt" data-edytuj="${id}" aria-label="Popraw: ${esc(w.de)}"><b lang="de" class="${gender(w.de)}">${esc(w.de)}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<span>${w.pl?esc(w.pl):i.czeka?'…':'bez tłumaczenia'}</span>${w.syn?.length?`<small lang="de">podobne: ${esc(w.syn.slice(0,3).join(', '))}</small>`:''}${i.note||w.u?`<small>${esc(i.note||'tłumaczenie maszynowe')}</small>`:''}</button><button class="dx" data-usun="${id}" aria-label="Usuń ${esc(w.de)}">×</button>
      ${i.alts?.length?`<div class="dalt"><small>Chodziło o inne?</small>${i.alts.map((a,k)=>`<button class="mini" data-alt="${k}" data-id="${id}"><b>${esc(a.de)}</b>${a.pl?' '+esc(a.pl):''}</button>`).join('')}</div>`:''}</li>`; };
  function draw(){
    const b=$('#dbrak'), ul=$('#dlist'); if(!ul) return;
    /* @@DODAJ-NIEZNANE: karta słowa spoza słownika; po „Dodaj mimo to” wpisuje się tłumaczenie. Przerysowanie tylko gdy karty się zmienią, żeby nie gubić kursora. */
    const karty=brak.map((x,i)=>`<section class="card dnie${x.pol||x.pusty?' dpol':''}"><p>${x.pol?`<b>${esc(x.de)}</b> po niemiecku. Dotknij, żeby dodać:`:x.pusty?`<b>${esc(x.de)}</b>: ${x.mde?'nie ma w słowniku, to podpowiedź tłumacza. Sprawdź i zapisz.':x.siec===false?'brak połączenia ze słownikiem. Wpisz niemieckie słowo albo spróbuj później.':'nie znam odpowiednika. Wpisz niemieckie słowo.'}`:`<b lang="de">${esc(x.de)}</b>: nie ma takiego słowa w słowniku.${x.sug.length&&!x.open?' Chodziło o:':''}`}</p>${x.pol
      ?`<div class="opts">${x.pol.map((s,k)=>`<button class="btn" data-pol="${k}" data-i="${i}"><b lang="de" class="${gender(s.de)}">${esc(s.de)}</b>${s.opis||s.pl?`<small>${esc(s.opis||s.pl)}</small>`:''}</button>`).join('')}</div><div class="row"><button class="mini" data-pomin="${i}">${x.wziete?'Gotowe':'Pomiń'}</button></div>`:x.open
      ?`<form class="dedit dnowe" data-i="${i}"><input name="de" lang="de" aria-label="po niemiecku, z rodzajnikiem" placeholder="po niemiecku, z der / die / das" autocapitalize="off" autocorrect="off" spellcheck="false"><input name="pl" aria-label="tłumaczenie po polsku" placeholder="tłumaczenie po polsku"><div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-pomin="${i}">Anuluj</button></div></form>`
      :`${x.sug.length?`<div class="opts">${x.sug.map((s,k)=>`<button class="btn" data-fix="${esc(goly(s.de))}" data-i="${i}"><b class="${gender(s.de)}">${esc(s.de)}</b>${s.pl?`<small>${esc(s.pl)}</small>`:''}</button>`).join('')}</div>`:''}<div class="row"><button class="mini" data-mimo="${i}">Dodaj mimo to</button><button class="mini" data-pomin="${i}">Pomiń</button></div>`}</section>`).join('');
    if(b._karty!==karty){ b._karty=karty; b.innerHTML=karty; $$('.dnowe',b).forEach(f=>{ const x=brak[+f.dataset.i]; f.de.value=x.nde??x.de; f.pl.value=x.pl||''; }); }
    const f=folder(), m=(f?deckWords('f:'+f):S.custom.filter(w=>w.deck==='my'&&inPile(w))).slice().reverse();
    $('#dfold').innerHTML=[['','Wszystkie'],...S.folders.map(x=>[x.id,x.n])].map(([id,n])=>`<button type="button" class="mini ${id===f?'on':''}" data-f="${id}" aria-pressed="${id===f}">${esc(n)}</button>`).join('')+'<button type="button" class="mini" data-nowy>+ Folder</button>';
    $('#dnazwa').textContent=f?'Folder '+folderName(f):'Twoje słówka';
    $('#dgdzie').innerHTML=f?`Nowe słówka trafią do tego folderu. <a href="#/slowka/f:${f}">Fiszki i ćwiczenia z folderu</a>`:m.length?'Dotknij słówka, żeby je poprawić. <a href="#/fiszki/my">Ćwicz swoje słówka</a>':'';
    ul.innerHTML=[...queue,...(biezacy?[biezacy]:[])].filter(q=>q.polski).map(q=>`<li class="dw"><span class="dtxt"><b>${esc(q.de)}</b><span>szukam po niemiecku…</span></span></li>`).join('')+m.slice(0,ile).map(wiersz).join('')||`<li class="muted">${f?'Ten folder jest jeszcze pusty.':'Tu pojawią się Twoje słówka.'}</li>`;
    $('#dile').textContent=m.length; const wi=$('#dwiecej'); wi.hidden=m.length<=ile;
  }
  const poId=id=>S.custom.find(w=>w.id===id);
  function page(start=''){
    edyt=''; ile=30;
    view.innerHTML=head('Dodaj słówka','Po niemiecku albo po polsku, w dowolnej formie.'+(S.mode==='sgh'?' Trafi do słówek biznesowych.':''),'slowka')+
      `<div class="foldery" id="dfold" role="group" aria-label="Folder"></div><form class="dform" id="dform" autocomplete="off"><input id="dde" lang="de" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="np. Hunde albo pies" aria-label="Słówko po niemiecku lub po polsku"><button class="btn primary">Dodaj</button></form>
      <div id="dbrak"></div><h2 class="deckh"><span id="dnazwa">Twoje słówka</span> <small class="muted" id="dile"></small></h2><p class="muted dpod" id="dgdzie"></p>
      <ul class="words" id="dlist"></ul><button class="btn wide" id="dwiecej" hidden>Pokaż więcej</button>
      <details class="card"><summary>Wklej cały zestaw (np. z Quizleta)</summary><p class="muted">Jedna para albo jedno słówko w linii. Rozdzielenie (tabulator, średnik, = lub myślnik) i języki apka rozpozna sama.</p>
        <label>Która strona jest niemiecka<select id="dord"><option value="">rozpoznaj sam</option><option value="de">pierwsza</option><option value="pl">druga</option></select></label>
        <textarea id="dbulk" rows="6" placeholder="jedna para w linii"></textarea><button class="btn primary" id="dgo" type="button">Dodaj zestaw</button></details>`;
    const inp=$('#dde'); inp.focus();
    if(start) inp.value=start;
    /* wklejone kilka linii w zwykłe pole: od razu cały zestaw */
    inp.onpaste=e=>{ const t=e.clipboardData?.getData('text')||''; if(!/\n/.test(t.trim())) return; e.preventDefault(); const [n,z]=zestaw(t); toast(`Dodano ${n} z ${z}`); draw(); };
    $('#dform').onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v) return; wpisz(v); inp.value=''; inp.focus(); draw(); };
    $('#dgo').onclick=()=>{ const [n,t]=zestaw($('#dbulk').value,$('#dord').value); if(!t) return toast('Najpierw wklej zestaw');
      $('#dbulk').value=''; toast(`Dodano ${n} z ${t}`); draw(); if(!queue.length) window.syncPush&&syncPush(); };
    $('#dwiecej').onclick=()=>{ ile+=50; draw(); };
    $('#dfold').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const id='nowy' in b.dataset?newFolder():b.dataset.f; if(id===null) return; S.folder=id; save(); ile=30; draw(); inp.focus(); };
    const pole=(x,n)=>{ const f=$$('.dnowe',$('#dbrak')).find(f=>brak[+f.dataset.i]===x); return f?.[n]; };
    $('#dbrak').onclick=e=>{ const b=e.target.closest('button'); if(!b||b.type==='submit'&&b.form) return; const i=+(b.dataset.i??b.dataset.mimo??b.dataset.pomin), x=brak[i]; if(!x) return;
      if('mimo' in b.dataset){ x.open=true; draw(); pole(x,'pl')?.focus();
        /* podpowiedź z tłumacza, tylko gdy pole nadal puste */
        remote(x.de).then(t=>{ x.mt=fit(x.de,t); const p=pole(x,'pl'); if(p&&!p.value) p.value=x.pl=x.mt; }).catch(()=>{}); return; }
      if('pol' in b.dataset){ const [o]=x.pol.splice(+b.dataset.pol,1); x.wziete=true; const f=x.f; if(!x.pol.length) brak.splice(i,1); poPolsku_(o,x.de,f); draw(); pump(); return; }
      brak.splice(i,1); if(b.dataset.fix) enqueue(b.dataset.fix); draw(); };
    $('#dbrak').oninput=e=>{ const f=e.target.form, x=f&&brak[+f.dataset.i]; if(x){ x.nde=f.de.value; x.pl=f.pl.value; } };
    $('#dbrak').onsubmit=e=>{ e.preventDefault(); const f=e.target, x=brak[+f.dataset.i]; if(!x) return; const de=f.de.value.trim().replace(/\s+/g,' ')||(x.pusty?'':x.de), pl=f.pl.value.trim();
      if(!de){ f.de.focus(); toast('Wpisz słowo po niemiecku'); return; }
      if(!pl){ f.pl.focus(); toast('Wpisz tłumaczenie'); return; }
      const w=wlasne(de)||wstaw(de,pl); if(!w) return; w.pl=pl; w.s=1; delete w.n; if(pl===x.mt||(x.mde&&de===x.mde)) w.u=1; else { delete w.u; podziel(w); }
      if(folder()) w.f=folder(); info.set(w.id,{note:w.u?'tłumaczenie maszynowe':''}); naGore(w); save(); brak.splice(+f.dataset.i,1); draw(); window.syncPush&&syncPush(); $('#dde').focus(); };
    $('#dlist').onclick=async e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
      if(d.usun){ const w=poId(d.usun); if(w) usunSlowko(w,()=>{ draw(); window.syncPush&&syncPush(); }); }
      else if(d.edytuj){ edyt=d.edytuj; draw(); $('.dedit [name=pl]')?.focus(); }
      else if('anuluj' in d){ edyt=''; draw(); }
      else if(d.alt){ const w=poId(d.id), a=info.get(d.id)?.alts[+d.alt]; if(!w||!a) return; info.delete(w.id); const n=renameCustom(w,a.de); n.pl=a.pl||''; n.plural=a.plural||''; delete n.u; if(!n.pl) try{ n.pl=fit(n.de,await remote(goly(a.de))); n.u=1; }catch(x){} save(); draw(); window.syncPush&&syncPush(); } };
    $('#dlist').onsubmit=e=>{ e.preventDefault(); const f=e.target, w=poId(f.dataset.id), de=f.de.value.trim(), pl=f.pl.value.trim(); edyt=''; const bylo=w?.pl; if(w&&(de||pl)){ info.delete(w.id); const n=de&&de!==w.de?renameCustom(w,de):w; n.pl=pl; delete n.u; delete n.n; n.ex=zLuka(f.ex.value.trim(),n.de); indexWord(n); if(pl&&pl!==bylo) podziel(n); if(f.fold){ if(f.fold.value) n.f=f.fold.value; else delete n.f; } save(); } draw(); window.syncPush&&syncPush(); };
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
  /* e-mail tylko w tej przeglądarce: nie trafia do profilu, chmury ani repozytorium */
  on('render:settings',()=>{ $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend',`<section class="card"><h2>Tłumacz</h2><p class="muted">Tłumacz maszynowy ma dzienny limit. Z e-mailem jest większy. Adres zostaje na tym urządzeniu i idzie tylko do serwisu MyMemory.</p><label>E-mail (opcjonalnie)<input type="email" id="tmail" autocomplete="email" value="${esc(localStorage.getItem('bergdeutsch.mail')||'')}"></label>${limit()?'<p class="muted">Dzisiejszy limit jest wyczerpany.</p>':''}</section>`);
    const m=$('#tmail'); if(m) m.onchange=()=>{ const v=m.value.trim(); if(v&&!m.checkValidity()) return toast('Sprawdź adres'); if(v) localStorage.setItem('bergdeutsch.mail',v); else localStorage.removeItem('bergdeutsch.mail'); localStorage.removeItem(LK); toast('Zapisane'); }; });
  window.tlumMasz=remote; window.paraSlow=para;
  ROUTES.dodaj=page;
})();
