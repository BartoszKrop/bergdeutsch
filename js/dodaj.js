'use strict';
/* Szybkie dodawanie słówek (#/dodaj). Wpisujesz w dowolnej formie, po polsku albo niemiecku, i Enter.
   Kolejność: paczka w apce (od razu), Wikisłownik, na końcu podpowiedź tłumacza. Zapisuje się samo tylko to, co jest w słowniku;
   literówka, złożenie, zwrot i tłumaczenie maszynowe czekają na karcie na zatwierdzenie (@@KARTY).
   Pole przyjmuje też pary i listy (@@PARA).
   Pola słówka: u:1 = tłumaczenie maszynowe, zatwierdzone bez zmian; n:1 = dodane bez internetu, sprawdzi się później. */
(()=>{
  const info=new Map(); let queue=[], biezacy=null, busy=false, brak=[], ile=30, edyt='';
  const bezArt=s=>low(goly(s)), wlasne=t=>S.custom.find(w=>/^(der|die|das) /i.test(t)?low(w.de)===low(t):goly(w.de)===t);
  const wApce=t=>WORDS.find(w=>w.pl&&low(w.de)===low(t))||WORDS.find(w=>w.pl&&goly(w.de)===goly(t));
  const own=t=>(wApce(t)||S.custom.find(w=>w.pl&&!w.u&&bezArt(w.de)===bezArt(t)))?.pl||'';
  /* tłumacz maszynowy: najpierw dopasowanie, w którym całe źródło zgadza się co do litery (inaczej „schonen” to „Skania”) */
  /* @@LIMIT-TLUMACZA: MyMemory ma dzienny limit znaków na adres IP (większy po podaniu e-maila). Pytamy go tylko o to, czego nie ma w słownikach,
     a po wyczerpaniu dopiero jutro. Wynik to zawsze podpowiedź w polu, nic nie zapisuje się samo. */
  const LK='bergdeutsch.limit', limit=()=>localStorage.getItem(LK)===today(), byloMT=new Map();
  async function remote(t,para='de|pl'){
    const kl=para+':'+t; if(byloMT.has(kl)) return byloMT.get(kl); if(limit()) throw 'limit';
    const mail=localStorage.getItem('bergdeutsch.mail');
    const r=await fetch('https://api.mymemory.translated.net/get?langpair='+para+(mail?'&de='+encodeURIComponent(mail):'')+'&q='+encodeURIComponent(t),{signal:AbortSignal.timeout?.(6000)}), j=await r.json();
    if(/ALL AVAILABLE FREE TRANSLATIONS/i.test(j.responseData?.translatedText||'')){ localStorage.setItem(LK,today()); throw 'limit'; }
    const male=para==='de|pl'&&/^[a-zäöüß]/.test(t), m=(j.matches||[]).filter(x=>String(x.segment||'').trim()===t&&x.translation&&(!male||!/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(x.translation.trim()))).sort((a,b)=>(+b.quality||0)-(+a.quality||0))[0];
    const out=String(m?m.translation:j.responseData?.translatedText||'').trim();
    if(!out||/MYMEMORY WARNING|QUERY LENGTH/i.test(out)||low(out)===low(t)||(!m&&male&&/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(out)&&j.matches?.length)) throw 0;
    byloMT.set(kl,out); return out;
  }
  const podpowiedzMT=async t=>{ try{ return {mt:fit(t,await remote(t))}; }catch(e){ return {mt:'',limit:e==='limit'}; } };
  const fit=(de,pl)=>/^[A-ZÄÖÜ]/.test(goly(de))&&!/^(der|die|das) /.test(de)?pl:pl.charAt(0).toLowerCase()+pl.slice(1);
  function wstaw(de,pl='',ex=''){ if(S.gone) delete S.gone[low(de)]; addCustom(de,pl,ex); return S.custom.find(w=>low(w.de)===low(de)); }
  /* słowo z talii apki: nie tworzymy drugiego, tylko trafia do „Moich” */
  function zTalii(k){ const w=S.custom.find(x=>low(x.de)===low(k.de))||(wstaw(k.de,k.pl,(k.ex||'').replace(/[\[\]]/g,''))); if(w){ if(k.plural) w.plural=k.plural; if(k.ex&&w.ex.replace(/[\[\]]/g,'')===k.ex.replace(/[\[\]]/g,'')) w.ex=k.ex; w.expl||=k.expl; } save(); return w; }
  const zLuka=(ex,de)=>{ const g=goly(de).replace(/^sich /,''), k=ex.toLowerCase().indexOf(g.toLowerCase()); return k<0?ex:ex.slice(0,k)+'['+ex.slice(k,k+g.length)+']'+ex.slice(k+g.length); };
  const dopisz=(n,r)=>{ if(r.syn?.length) n.syn=r.syn.filter(x=>typeof x==='string').slice(0,5); if(!n.ex&&typeof r.ex==='string'&&r.ex) n.ex=zLuka(r.ex,n.de); };
  /* zdanie: najpierw z apki, z polskim tłumaczeniem (js/zdania.js), potem w tle z Wikisłownika; własnego nie ruszamy */
  const zApki=w=>{ if(w.ex||!w.de) return false; const z=zdanieDo(w.de,w.pl); if(z){ w.ex=z.ex; w.expl=z.expl; } return !!z; };
  let bezZdania=[], tz=null;
  const zSieci=w=>{ if(w.ex||/\s/.test(goly(w.de).replace(/^sich /,''))) return; bezZdania.push(w.id); clearTimeout(tz); tz=setTimeout(async()=>{ const l=bezZdania.splice(0,20).map(poId).filter(w=>w&&!w.ex), t=w=>goly(w.de).replace(/^sich /,''); if(!l.length||navigator.onLine===false) return;
    const m=await zdaniaWiki(l.map(t)); let n=0; l.forEach(w=>{ const ex=m.get(t(w)); if(ex&&!w.ex&&poId(w.id)===w){ w.ex=zLuka(ex,w.de); n++; } }); if(n) save(); if(bezZdania.length) zSieci({id:bezZdania.pop(),de:'x'}); },1500); };
  /* wynik słownika (kształt ze slowo() i szukajP()) → słówko użytkownika; alts = inne możliwości pod słówkiem */
  function dodajWynik(x,{wpisane='',f='',alts=x.alts||[]}={}){
    const inne=alts.filter(a=>a?.de&&low(a.de)!==low(x.de)).slice(0,3), jest=S.custom.find(w=>low(w.de)===low(x.de));
    if(jest){ if(f) jest.f=f; if(!jest.pl&&x.pl) jest.pl=x.pl; info.set(jest.id,{note:f?'już było, teraz w folderze '+folderName(f):'już było',alts:inne,byl:true}); naGore(jest); save(); return jest; }
    const k=wApce(x.de), talia=k&&low(k.de)===low(x.de), w=talia?zTalii(k):wstaw(x.de,x.pl); if(!w) return null;
    if(!talia&&x.plural) w.plural=x.plural; zApki(w); dopisz(w,talia?{syn:synDla(x.zn,w.pl)}:x); if(x.src==='słownik') zSieci(w); w.s=1; w.z=1; if(f) w.f=f;
    const z=wpisane&&low(goly(wpisane))!==low(goly(w.de)).replace(/^sich /,'')&&low(wpisane)!==low(w.de)&&!low(w.pl).split(/[,;/]/).some(p=>p.trim()===low(wpisane))?`z „${wpisane}”`:'';
    info.set(w.id,{note:[z,x.note==='poprawiony rodzajnik'||/^możliwe/.test(x.note||'')?x.note:''].filter(Boolean).join(', '),alts:inne,zn:x.zn}); indexWord(w); naGore(w); save(); return w;
  }
  /* karta wyboru tylko wtedy, gdy polskie słowo ma opisane różne znaczenia i różne odpowiedniki (zamek) */
  const kilka=l=>{ const p=l.filter(x=>x.lang==='pl').filter((x,i,a)=>!i||(x.f||0)>(a[0].f||0)-1.3); /* rzadkie odpowiedniki (nadzieja: Hoffnungsträger) nie pytają, są pod „Chodziło o inne?” */ return new Set(p.map(x=>x.opis).filter(Boolean)).size>1&&new Set(p.map(x=>low(x.de))).size>1; };
  function naPotem(de,f){ const w=wstaw(de); if(w){ w.n=1; if(f) w.f=f; info.set(w.id,{note:'sprawdzę, gdy będzie internet'}); save(); } }
  async function nowe({de,f,zpl}){
    if(zpl){ const r=await slowo(de), ok=r.state==='ok'&&low(r.title)===bezArt(de).replace(/^sich /,''); const w=dodajWynik({...(ok?r:{}),de:ok?r.de:de,pl:zpl},{wpisane:zpl,f,alts:[]}); if(w&&ok) WSPOLNE.dodaj(w,'wikislownik'); return; }
    const l=await szukajP(de), x=l[0];
    if(x?.pewne){ if(x.lang==='pl'&&kilka(l)) brak.unshift({de,co:'wybor',pol:l.filter(y=>y.lang==='pl'),f}); else dodajWynik(x,{wpisane:de,f,alts:l.slice(1).filter(y=>y.pewne)}); return; }
    if(PL_ZNAKI.test(de)) return polskie(de,f,l);
    const r=await slowo(de);
    if(r.state==='offline') return naPotem(de,f);
    if(r.state==='ok'){ const pl=r.pl||own(r.de); if(pl){ const w=dodajWynik({...r,pl,note:r.alt?.length?'możliwe też: '+r.alt.join(', '):r.note},{wpisane:de,f}); if(w&&r.pl) WSPOLNE.dodaj(w,'wikislownik'); return; }
      WSPOLNE.brak(de); brak.unshift({de,co:'znacz',open:true,nde:r.de,opis:r.opis||'',plural:r.plural,ex:r.ex,syn:r.syn,sug:[],f,...await podpowiedzMT(r.title)}); return; }
    const tez=await zPolskiego(de); if(tez.lista.length){ brak.unshift({de,co:'wybor',pol:tez.lista,f}); return; }
    WSPOLNE.brak(de);
    if(r.state==='zwrot') brak.unshift({de,co:'zwrot',open:true,nde:de,sug:[],f,...await podpowiedzMT(de)});
    else if(r.zloz) brak.unshift({de,co:'znacz',open:true,nde:r.zloz.de,opis:r.zloz.opis,plural:r.zloz.plural,sug:r.suggest,f,...await podpowiedzMT(goly(r.zloz.de))});
    else brak.unshift({de,sug:r.suggest,siec:r.siec,f});
  }
  /* polskie słowo spoza paczki: jeden odpowiednik z Wikisłownika wchodzi od razu, przy kilku wybiera się na karcie; bez trafienia zostaje pole z podpowiedzią tłumacza */
  async function polskie(pl,f,l=[]){
    const {lista,siec}=await zPolskiego(pl);
    if(lista.length===1){ zListy(lista[0],pl,f); return; }
    if(lista.length){ brak.unshift({de:pl,co:'wybor',pol:lista,f}); return; }
    WSPOLNE.brak(pl);
    if(l.length){ brak.unshift({de:pl,co:'literowka',polski:true,sug:l.slice(0,4),f}); return; }
    let mt='', lim=false; try{ mt=await remote(pl,'pl|de'); if(!/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(pl)&&!/^(der|die|das) /i.test(mt)){ const r=await slowo(mt); mt=r.state==='ok'?r.de:mt; } }catch(e){ lim=e==='limit'; }
    brak.unshift({de:pl,co:'polski',sug:[],open:true,nde:mt,pl,mde:mt,siec,limit:lim,f});
  }
  /* wybór z listy: z paczki i talii od razu, z Wikisłownika najpierw rodzajnik i liczba mnoga */
  function zListy(o,wpisane,f){ if(o.title||wApce(o.de)||wlasne(o.de)) dodajWynik({...o,pl:o.pl||wpisane},{wpisane,f,alts:[]}); else { queue.push({nowe:true,de:o.de,zpl:o.pl||wpisane,f}); pump(); } }
  /* słówka już zapisane: dodane bez internetu (n), dawne tłumaczenia maszynowe (u), rzeczowniki bez rodzajnika. Podpowiedź tłumacza czeka pod słówkiem. */
  async function popraw({w}){
    const l=await szukajP(w.de), r=await slowo(w.de);
    if(r.state==='offline'){ info.set(w.id,{note:w.n?'sprawdzę, gdy będzie internet':''}); return; }
    w.s=1; const bylo=w.de;
    if(r.state!=='ok'&&!w.pl){ const x=l[0]?.pewne&&l[0].lang==='pl'?l[0]:(await zPolskiego(w.de)).lista[0]; if(x){ removeCustom(w,false); zListy(x,bylo,w.f); return; } }
    let n=w; if(r.state==='ok'){ if(w.u&&r.pl){ w.pl=''; delete w.u; } if(r.de!==w.de) n=renameCustom(w,r.de); if(r.plural) n.plural=r.plural; if(!n.pl) n.pl=r.pl||own(r.de); zApki(n); dopisz(n,{...r,syn:r.zn?synDla(r.zn,n.pl):r.syn}); }
    delete n.n; const i={note:n.de!==bylo?`z „${bylo}”`:'',alts:r.alts}; if(!n.pl){ const m=await podpowiedzMT(goly(n.de)); i.mt=m.mt; if(m.limit){ n.n=1; i.note='dzienny limit tłumacza, spróbuję jutro'; } else if(!m.mt) i.note='brak tłumaczenia, dopisz własne'; }
    info.set(n.id,i); indexWord(n); save();
  }
  /* z listy z tłumaczeniami bierzemy tylko rodzajnik i liczbę mnogą, forma zostaje jak w zestawie */
  async function para1({w,de}){ const r=await slowo(de); if(r.state==='ok'&&r.art&&low(r.title)===bezArt(de)){ const n=/^(der|die|das) /i.test(de)?w:renameCustom(w,r.de); if(r.plural&&low(n.de)===low(r.de)) n.plural||=r.plural; info.delete(n.id); save(); w=n; } if(zApki(w)) save(); WSPOLNE.dodaj(w,'reczne'); }
  function pump(){
    if(busy) return; const job=queue.shift(); if(!job) return; busy=true; biezacy=job;
    (async()=>{ try{ if(job.nowe) await nowe(job); else if(S.custom.includes(job.w)) await (job.para?para1:popraw)(job); }catch(e){ console.warn(e); }
      busy=false; biezacy=null; draw(); if(queue.length) setTimeout(pump,PACZKA.gotowa?0:150); else window.syncPush&&syncPush(); })();
  }
  /* zamknięcie apki w trakcie szukania nie może zgubić słowa */
  addEventListener('pagehide',()=>[...queue,biezacy].forEach(j=>{ if(j?.nowe){ const w=wstaw(j.de,j.zpl||''); if(w){ if(!w.pl) w.n=1; if(j.f) w.f=j.f; save(); } } }));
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
    let n=0; l.forEach((x,i)=>{ const p=pary[i]; if(p?enqueue(p[odPl?1:0],p[odPl?0:1]):wpisz(x)) n++; }); return [n,l.length];
  }
  function enqueue(de,pl=''){
    de=de.trim().replace(/\s+/g,' '); pl=pl.trim(); if(!de) return false;
    const f=folder(), jest=wlasne(de); if(jest){ if(pl) jest.pl=pl; if(f) jest.f=f; info.set(jest.id,{note:f?'już było, teraz w folderze '+folderName(f):'już było'}); naGore(jest); save(); draw(); return true; }
    if(!pl){ queue.push({nowe:true,de,f}); pump(); return true; }
    const w=wstaw(de,pl); if(!w) return false; w.s=1; if(f) w.f=f; save(); if(!/\s/.test(goly(de))){ queue.push({de,w,para:true}); pump(); } return true;
  }
  /* arkusz szybkiego dodawania pokazuje tylko to, co weszło, odkąd jest otwarty */
  let przed=null; const tkniete=new Set();
  const naGore=w=>{ tkniete.add(w.id); S.custom=[...S.custom.filter(x=>x!==w),w]; };
  /* „+” dodaje ogólnie; folder wybiera się na #/dodaj albo potem w folderze (zMoich w js/foldery.js) */
  const folder=()=>!przed&&folderName(S.folder)?S.folder:'';
  /* ---------- lista: wszystkie własne słówka (albo z wybranego folderu), najnowsze u góry ---------- */
  /* znaczenia ze słownika do wyboru w edycji: dotknięcie ustawia polskie słowo i synonimy tego znaczenia */
  const znacz=w=>{ const t=low(goly(w.de)).replace(/^sich /,''), m=/^(der|die|das) /i.exec(w.de), o=[]; (PACZKA.szukaj(goly(w.de)).find(x=>low(x.title)===t&&(!m||x.art===low(m[1])))?.zn||[]).forEach(z=>{ const pl=z.pl.slice(0,3).join(', '); if(!o.some(x=>x.pl===pl)) o.push({pl,syn:z.syn}); }); return o.slice(0,6); };
  const znaczHTML=w=>{ const z=znacz(w); return z.length>1?`<div class="znacz" role="group" aria-label="Znaczenia">${z.map((x,k)=>`<button type="button" class="mini ${x.pl===w.pl?'on':''}" data-zn="${k}">${esc(x.pl)}</button>`).join('')}</div>`:''; };
  /* @@EDYCJA: jedna edycja słówka w miejscu, tu i na listach „Moje” (js/moje.js) */
  const edycjaHTML=w=>{ const id=esc(w.id); return `<form class="dedit" data-id="${id}"><input name="de" lang="de" value="${esc(w.de)}" aria-label="po niemiecku" autocapitalize="off"><input name="pl" value="${esc(w.pl)}" aria-label="po polsku">${znaczHTML(w)}<input name="ex" lang="de" value="${esc((w.ex||'').replace(/[\[\]]/g,''))}" aria-label="zdanie z tym słowem" placeholder="zdanie z tym słowem (opcjonalnie)">${S.folders.length?`<select name="fold" aria-label="folder"><option value="">bez folderu</option>${S.folders.map(f=>`<option value="${f.id}" ${w.f===f.id?'selected':''}>${esc(f.n)}</option>`).join('')}</select>`:''}<div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-anuluj>Anuluj</button></div></form>`; };
  /* zapis formularza edycji; zwraca słówko (po zmianie pisowni może to być inny obiekt) */
  function zapiszEdycje(f){
    const w=poId(f.dataset.id), de=f.de.value.trim(), pl=f.pl.value.trim(); if(!w||!(de||pl)) return w; const bylo=w.pl; info.delete(w.id);
    const zn=znacz(w), n=de&&de!==w.de?renameCustom(w,de):w, wyb=f._znacz; n.pl=pl;
    if(pl!==bylo){ const syn=wyb&&wyb.pl===pl?wyb.syn:zn.length?synDla(zn.map(z=>({...z,pl:z.pl.split(', ')})),pl):n.syn; if(syn?.length) n.syn=syn; else delete n.syn; }
    delete n.u; delete n.n; const ex=f.ex.value.trim(); if(ex!==(n.ex||'').replace(/[\[\]]/g,'')) n.expl=''; n.ex=zLuka(ex,n.de); indexWord(n);
    if(f.fold){ if(f.fold.value) n.f=f.fold.value; else delete n.f; } save(); if(pl&&pl!==bylo) WSPOLNE.dodaj(n,'reczne'); return n;
  }
  document.addEventListener('click',e=>{ const b=e.target.closest?.('.dedit [data-zn]'); if(!b) return; const w=poId(b.form.dataset.id), z=w&&znacz(w)[+b.dataset.zn]; if(!z) return;
    b.form.pl.value=z.pl; b.form._znacz=z; $$('[data-zn]',b.form).forEach(x=>x.classList.toggle('on',x===b)); });
  window.EDYCJA={html:edycjaHTML,zapisz:zapiszEdycje};
  const wiersz=w=>{ const i=info.get(w.id)||{}, id=esc(w.id);
    if(edyt===w.id) return `<li class="dw">${edycjaHTML(w)}</li>`;
    return `<li class="dw"><button class="dtxt" data-edytuj="${id}" aria-label="Popraw: ${esc(w.de)}"><b lang="de" class="${gender(w.de)}">${esc(w.de)}</b>${w.plural?` <em>mn. ${esc(w.plural)}</em>`:''}<span>${w.pl?esc(w.pl):'bez tłumaczenia'}</span>${w.syn?.length?`<small lang="de">podobne: ${esc(w.syn.slice(0,3).join(', '))}</small>`:''}${i.note||w.u?`<small>${esc(i.note||'tłumaczenie maszynowe')}</small>`:''}</button><button class="dx" data-usun="${id}" aria-label="Usuń ${esc(w.de)}">×</button>
      ${i.mt&&!w.pl?`<div class="dalt"><small>Podpowiedź tłumacza:</small><button class="mini" data-mt="${id}">${esc(i.mt)}</button></div>`:''}${i.alts?.length?`<div class="dalt"><small>Chodziło o inne?</small>${i.alts.map((a,k)=>`<button class="mini" data-alt="${k}" data-id="${id}"><b lang="de" class="${gender(a.de)}">${esc(a.de)}</b>${a.pl?' '+esc(a.pl):''}</button>`).join('')}</div>`:''}</li>`; };
  function draw(){
    const b=$('#dbrak'), ul=$('#dlist'); if(!ul) return;
    /* @@KARTY (dawniej @@DODAJ-NIEZNANE): to, czego apka nie jest pewna. co: wybor (polskie słowo z kilkoma znaczeniami), literowka, polski (brak odpowiednika),
       znacz (słowo lub złożenie bez polskiego znaczenia), zwrot; bez co: nieznane słowo. Przerysowanie tylko gdy karty się zmienią, żeby nie gubić kursora. */
    const TL='to podpowiedź tłumacza. Sprawdź i zapisz.', LIM='dzienny limit tłumacza jest wyczerpany. ';
    const opis=x=>x.co==='wybor'?`<b>${esc(x.de)}</b> po niemiecku. Dotknij, żeby dodać:`
      :x.co==='polski'?`<b>${esc(x.de)}</b>: ${x.mde?'nie ma w słowniku, '+TL:x.siec===false?'brak połączenia ze słownikiem. Wpisz niemieckie słowo albo spróbuj później.':(x.limit?LIM:'nie znam odpowiednika. ')+'Wpisz niemieckie słowo.'}`
      :x.co==='znacz'?`<b lang="de" class="${gender(x.nde0)}">${esc(x.nde0)}</b>${x.plural?` <small>mn. ${esc(x.plural)}</small>`:''}${x.opis?`<br>${esc(x.opis)}`:''}<br>${x.mt?'Polskie znaczenie '+TL:(x.limit?'Dzienny limit tłumacza jest wyczerpany. ':'')+'Dopisz polskie znaczenie.'}`
      :x.co==='zwrot'?`<b lang="de">${esc(x.de)}</b>: ${x.mt?'nie ma w słowniku, '+TL:(x.limit?LIM:'nie ma w słowniku. ')+'Wpisz tłumaczenie.'}`
      :`<b ${x.polski?'':'lang="de"'}>${esc(x.de)}</b>: ${x.siec===false?'nie znam tego słowa, a słownik w internecie nie odpowiada.':'nie ma takiego słowa w słowniku.'}${x.sug.length&&!x.open?' Chodziło o:':''}`;
    const karty=brak.map((x,i)=>{ x.nde0??=x.nde||''; const sug=x.sug?.length&&(!x.open||x.co==='znacz')?`<div class="opts">${x.sug.map((s,k)=>`<button class="btn" data-fix="${esc(goly(s.de))}" data-k="${k}" data-i="${i}"><b lang="de" class="${gender(s.de)}">${esc(s.de)}</b>${s.pl?`<small>${esc(s.pl)}</small>`:''}</button>`).join('')}</div>`:'';
      return `<section class="card dnie${x.co?' dpol':''}"><p>${opis(x)}</p>${x.pol
      ?`<div class="opts">${x.pol.map((s,k)=>`<button class="btn" data-pol="${k}" data-i="${i}"><b lang="de" class="${gender(s.de)}">${esc(s.de)}</b>${s.opis||s.pl?`<small>${esc(s.opis||s.pl)}</small>`:''}</button>`).join('')}</div><div class="row"><button class="mini" data-pomin="${i}">${x.wziete?'Gotowe':'Pomiń'}</button></div>`:x.open
      ?`<form class="dedit dnowe" data-i="${i}"><input name="de" lang="de" aria-label="po niemiecku, z rodzajnikiem" placeholder="po niemiecku, z der / die / das" autocapitalize="off" autocorrect="off" spellcheck="false"><input name="pl" aria-label="tłumaczenie po polsku" placeholder="tłumaczenie po polsku"><div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-pomin="${i}">Anuluj</button></div></form>${sug?`<p class="muted">Chodziło o inne słowo?</p>${sug}`:''}`
      :`${sug}<div class="row"><button class="mini" data-mimo="${i}">Dodaj mimo to</button>${x.siec===false?`<button class="mini" data-potem="${i}">Sprawdź później</button>`:''}<button class="mini" data-pomin="${i}">Pomiń</button></div>`}</section>`; }).join('');
    if(b._karty!==karty){ b._karty=karty; b.innerHTML=karty; $$('.dnowe',b).forEach(f=>{ const x=brak[+f.dataset.i]; f.de.value=x.nde??x.de; f.pl.value=x.pl??x.mt??''; }); }
    const f=folder(), m=(f?deckWords('f:'+f):S.custom.filter(w=>w.deck==='my'&&inPile(w))).filter(w=>!przed||!przed.has(w.id)||tkniete.has(w.id)).reverse();
    if(!przed){ $('#dfold').innerHTML=[['','Wszystkie'],...S.folders.map(x=>[x.id,x.n])].map(([id,n])=>`<button type="button" class="mini ${id===f?'on':''}" data-f="${id}" aria-pressed="${id===f}">${id?`<i class="kropka t${folderKol(id)}"></i>`:''}${esc(n)}</button>`).join('')+'<button type="button" class="mini nowy" data-nowy>+ Nowy folder</button>';
    $('#dnazwa').textContent=f?'Folder '+folderName(f):'Twoje słówka';
    $('#dgdzie').innerHTML=f?`Nowe słówka trafią do tego folderu. <a href="#/slowka/f:${f}">Fiszki i ćwiczenia z folderu</a>`:m.length?'Dotknij słówka, żeby je poprawić. <a href="#/fiszki/my">Ćwicz swoje słówka</a>':''; }
    ul.innerHTML=[...queue,...(biezacy?[biezacy]:[])].filter(q=>q.nowe).slice(0,5).map(q=>`<li class="dw"><span class="dtxt"><b>${esc(q.zpl||q.de)}</b><span>szukam…</span></span></li>`).join('')+m.slice(0,ile).map(wiersz).join('')||`<li class="muted">${f?'Ten folder jest jeszcze pusty.':przed?'Po polsku albo po niemiecku. Zamkniesz i jesteś tam, gdzie byłeś.':'Tu pojawią się Twoje słówka.'}</li>`;
    if(przed) return; $('#dile').textContent=m.length; const wi=$('#dwiecej'); wi.hidden=m.length<=ile;
  }
  /* @@PODPOWIEDZI: lista pod polem w trakcie pisania. Dotknięcie dodaje i zostawia kursor w polu (klawiatura się nie chowa);
     na komputerze strzałki i Enter. Bez zaznaczenia Enter działa jak zwykłe „Dodaj”. */
  function podpowiedzi(inp,dodane){
    const ul=$('#dpod'), wArk=!!ul.closest('#ark'); let lista=[], ktory=-1, t=null;
    const skad=x=>{ const s=x.opis||(x.typ==='forma'&&x.jak?'forma: '+x.jak:x.lang==='pl'&&x.jak&&!low(x.pl).includes(low(x.jak))?'jak: '+x.jak:''); return s.length>70?s.slice(0,67).trim()+'…':s; };
    const mam=x=>S.custom.some(w=>low(w.de)===low(x.de));
    const zaznacz=k=>{ ktory=k; $$('li',ul).forEach((l,i)=>l.setAttribute('aria-selected',i===k)); if(k<0) inp.removeAttribute('aria-activedescendant'); else { inp.setAttribute('aria-activedescendant','dp'+k); ul.children[k]?.scrollIntoView({block:'nearest'}); } };
    const zamknij=()=>{ clearTimeout(t); lista=[]; zaznacz(-1); ul.hidden=true; ul._h=''; inp.setAttribute('aria-expanded','false'); };
    function pokaz(){
      const v=inp.value; if(!inp.isConnected) return;
      const w=v.trim().length<2||para(v)||/[,\n]/.test(v)?[]:PACZKA.podpowiedz(v); if(!w.length) return zamknij();
      lista=w.map(x=>zPaczki(x,x.wpis||v.trim()));
      const h=lista.map((x,i)=>`<li id="dp${i}" role="option" aria-selected="false" data-k="${i}"><span><b lang="de" class="${gender(x.de)}">${esc(x.de)}</b> ${esc(x.pl)}${x.plural?`<small>liczba mnoga: ${esc(x.plural)}</small>`:''}${skad(x)?`<small>${esc(skad(x))}</small>`:''}</span>${mam(x)?'<em>masz</em>':`<em class="dplus" aria-hidden="true">${svgIc('plus')}</em>`}</li>`).join('');
      if(ul._h!==h){ ul._h=h; ul.innerHTML=h; ul.scrollTop=0; } zaznacz(-1); const byl=ul.hidden; ul.hidden=false; inp.setAttribute('aria-expanded','true'); if(byl) miejsce(); else wysokosc();
    }
    /* lista ma się zmieścić nad klawiaturą i paskiem z umlautami: gdy brakuje miejsca, pole podjeżdża pod górny pasek */
    const dol=()=>{ const b=$('#umlbar'), kb=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))||0; return innerHeight-kb-(b&&!b.hidden?b.offsetHeight+(innerWidth>=960?28:0):0)-8; };
    const wysokosc=()=>{ if(wArk) return; ul.style.maxHeight=Math.max(104,dol()-ul.getBoundingClientRect().top)+'px'; };
    function miejsce(){ if(wArk) return; ul.style.maxHeight=''; if(ul.getBoundingClientRect().bottom>dol()&&innerWidth<960){ $('#dluz').style.height='60vh'; const g=$('#top'); scrollBy(0,inp.getBoundingClientRect().top-(g&&getComputedStyle(g).display!=='none'?g.getBoundingClientRect().bottom:0)-10); } wysokosc(); }
    const wez=k=>{ const x=lista[k]; if(!x) return; const v=inp.value.trim(); inp.value=''; zamknij(); dodajWynik(x,{wpisane:x.typ==='forma'?v:'',f:folder(),alts:[]}); inp.focus({preventScroll:true}); dodane(); };
    inp.oninput=()=>{ clearTimeout(t); t=setTimeout(()=>PACZKA.pelna?pokaz():PACZKA_PELNA().then(ok=>ok&&pokaz()),40); };
    inp.onkeydown=e=>{ if(ul.hidden||e.isComposing) return; if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const n=lista.length, d=e.key==='ArrowDown'?1:-1; zaznacz(ktory<0?(d>0?0:n-1):(ktory+d+n)%n); } else if(e.key==='Enter'&&ktory>=0){ e.preventDefault(); wez(ktory); } else if(e.key==='Escape'){ e.preventDefault(); zamknij(); } };
    /* lista zostaje po schowaniu klawiatury; znika po dodaniu, wyczyszczeniu pola, Esc albo dotknięciu czegoś innego na stronie */
    inp.onfocus=()=>{ if(inp.value.trim()&&ul.hidden) inp.oninput(); };
    const obok=e=>{ if(!inp.isConnected) return document.removeEventListener('click',obok); if(!wArk&&!e.target.closest('#dform,#umlbar')) zamknij(); }; document.addEventListener('click',obok);
    ul.onpointerdown=ul.onmousedown=e=>e.preventDefault();
    ul.onclick=e=>{ const l=e.target.closest('li'); if(l) wez(+l.dataset.k); };
    return zamknij;
  }
  const poId=id=>S.custom.find(w=>w.id===id);
  const formularz=()=>`<form class="dform" id="dform" autocomplete="off"><input id="dde" lang="de" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="dpod" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="np. Hund, pies" aria-label="Słówko po niemiecku lub po polsku">${SR&&wolno('mowa')?'<button type="button" class="btn mikon" id="dmic" aria-label="Powiedz słówko po niemiecku"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>':''}<button class="btn primary">Dodaj</button><ul id="dpod" role="listbox" aria-label="Podpowiedzi" hidden></ul></form>`;
  function page(start=''){
    edyt=''; ile=30; przed=null;
    view.innerHTML=head('Dodaj słówka',S.mode==='sgh'?'W dowolnej formie. Trafi do biznesowych.':'Po niemiecku albo po polsku, w dowolnej formie.',S.mode==='sgh'?'sghstart':'start')+
      `<div class="foldery" id="dfold" role="group" aria-label="Folder"></div>${formularz()}
      <div id="dbrak"></div><h2 class="deckh"><span id="dnazwa">Twoje słówka</span> <small class="muted" id="dile"></small></h2><p class="muted dpod" id="dgdzie"></p>
      <ul class="words" id="dlist"></ul><button class="btn wide" id="dwiecej" hidden>Pokaż więcej</button>
      <details class="card"><summary>Wklej cały zestaw (np. z Quizleta)</summary><p class="muted">Jedna para albo jedno słówko w linii. Rozdzielenie (tabulator, średnik, = lub myślnik) i języki apka rozpozna sama.</p>
        <label>Która strona jest niemiecka<select id="dord"><option value="">rozpoznaj sam</option><option value="de">pierwsza</option><option value="pl">druga</option></select></label>
        <textarea id="dbulk" rows="6" placeholder="jedna para w linii"></textarea><button class="btn primary" id="dgo" type="button">Dodaj zestaw</button></details><div id="dluz"></div>`;
    zepnij(start);
  }
  /* @@SZYBKO: „+” nad bieżącym ekranem (js/arkusz.js); ten sam formularz i te same karty co na #/dodaj */
  function szybko(){
    edyt=''; ile=30; przed=new Set(S.custom.map(w=>w.id)); tkniete.clear();
    const a=arkusz('Dodaj słówko',`${formularz()}<div class="arkl"><div id="dbrak"></div><ul class="words" id="dlist"></ul></div>`,
      {cls:'szybko',link:'<a class="mini" href="#/dodaj">Wszystkie</a>',po:trasa=>{ const n=tkniete.size||S.custom.some(w=>!przed?.has(w.id)); przed=null; if(n&&!trasa&&/^#\/slowka/.test(location.hash)&&!$('#zbar')){ const y=scrollY; route(); scrollTo(0,y); } }});
    zepnij(''); return a;
  }
  document.addEventListener('click',e=>{ const l=e.target.closest?.('#nav a[data-id=dodaj]'); if(!l||e.ctrlKey||e.metaKey||e.shiftKey||/^#\/dodaj/.test(location.hash)) return; e.preventDefault(); szybko(); });
  function zepnij(start){
    PACZKA_PELNA().then(ok=>{ WSPOLNE.pobierz(true);
      /* starsze słówka bez zdania: jedno szukanie w treści apki (z:1) */
      if(ok){ const l=S.custom.filter(w=>w.de&&!w.ex&&!w.z); if(l.length){ l.forEach(w=>{ zApki(w); w.z=1; }); save(); } } }); const inp=$('#dde'); inp.focus();
    const zamknij=podpowiedzi(inp,()=>{ draw(); window.syncPush&&syncPush(); }); $('#dform .btn.primary').onpointerdown=e=>e.preventDefault();
    /* powiedziane słówko trafia do pola z podpowiedziami; dodaje je dopiero dotknięcie */
    const mik=$('#dmic'); if(mik) mik.onclick=()=>listen(t=>{ inp.value=t.replace(/[.!?]+$/,''); inp.oninput(); inp.focus({preventScroll:true}); });
    if(start){ inp.value=start; inp.oninput(); }
    /* wklejone kilka linii w zwykłe pole: od razu cały zestaw */
    inp.onpaste=e=>{ const t=e.clipboardData?.getData('text')||''; if(!/\n/.test(t.trim())) return; e.preventDefault(); const [n,z]=zestaw(t); toast(`Dodano ${n} z ${z}`); draw(); };
    $('#dform').onsubmit=e=>{ e.preventDefault(); const v=inp.value.trim(); if(!v) return; zamknij(); wpisz(v); inp.value=''; inp.focus({preventScroll:true}); draw(); };
    if(!przed) $('#dgo').onclick=()=>{ const [n,t]=zestaw($('#dbulk').value,$('#dord').value); if(!t) return toast('Najpierw wklej zestaw');
      $('#dbulk').value=''; toast(`Dodano ${n} z ${t}`); draw(); if(!queue.length) window.syncPush&&syncPush(); };
    if(!przed) $('#dwiecej').onclick=()=>{ ile+=50; draw(); };
    if(!przed) $('#dfold').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if('nowy' in b.dataset) return nowyFolder(id=>{ S.folder=id; save(); ile=30; draw(); inp.focus(); }); if(!('f' in b.dataset)) return; S.folder=b.dataset.f; save(); ile=30; draw(); inp.focus(); };
    const pole=(x,n)=>{ const f=$$('.dnowe',$('#dbrak')).find(f=>brak[+f.dataset.i]===x); return f?.[n]; };
    $('#dbrak').onclick=e=>{ const b=e.target.closest('button'); if(!b||b.type==='submit'&&b.form) return; const i=+(b.dataset.i??b.dataset.mimo??b.dataset.potem??b.dataset.pomin), x=brak[i]; if(!x) return;
      if('mimo' in b.dataset){ x.open=true; if(x.polski){ x.nde=''; x.pl=x.de; } draw(); pole(x,x.polski?'de':'pl')?.focus();
        /* podpowiedź z tłumacza, tylko gdy pole nadal puste */
        if(!x.polski) podpowiedzMT(x.de).then(m=>{ x.mt=m.mt; const p=pole(x,'pl'); if(p&&!p.value) p.value=x.pl=m.mt; }); return; }
      if('pol' in b.dataset){ const [o]=x.pol.splice(+b.dataset.pol,1); x.wziete=true; const f=x.f; if(!x.pol.length) brak.splice(i,1); zListy(o,x.de,f); draw(); return; }
      brak.splice(i,1); if('potem' in b.dataset) naPotem(x.de,x.f); if(b.dataset.fix){ const s=x.sug[+b.dataset.k]; if(s?.title) dodajWynik({...s,note:''},{f:x.f,alts:[]}); else if(s) enqueue(s.de); window.syncPush&&syncPush(); } draw(); };
    $('#dbrak').oninput=e=>{ const f=e.target.form, x=f&&brak[+f.dataset.i]; if(x){ x.nde=f.de.value; x.pl=f.pl.value; } };
    $('#dbrak').onsubmit=e=>{ e.preventDefault(); const f=e.target, x=brak[+f.dataset.i]; if(!x) return; const de=f.de.value.trim().replace(/\s+/g,' ')||(x.co==='polski'||x.polski?'':x.de), pl=f.pl.value.trim();
      if(!de){ f.de.focus(); toast('Wpisz słowo po niemiecku'); return; }
      if(!pl){ f.pl.focus(); toast('Wpisz tłumaczenie'); return; }
      const w=wlasne(de)||wstaw(de,pl); if(!w) return; w.pl=pl; w.s=1; delete w.n; if(x.mt&&pl===x.mt||x.mde&&de===x.mde) w.u=1; else delete w.u; zApki(w); if(low(de)===low(x.nde0)){ if(x.plural) w.plural=x.plural; dopisz(w,x); } WSPOLNE.dodaj(w,w.u?'maszyna':'reczne');
      if(x.f||folder()) w.f=x.f||folder(); info.set(w.id,{note:w.u?'tłumaczenie maszynowe':''}); naGore(w); save(); brak.splice(+f.dataset.i,1); draw(); window.syncPush&&syncPush(); $('#dde').focus(); };
    $('#dlist').onclick=async e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
      if(d.usun){ const w=poId(d.usun); if(w) usunSlowko(w,()=>{ draw(); window.syncPush&&syncPush(); }); }
      else if(d.edytuj){ edyt=d.edytuj; draw(); $('.dedit [name=pl]')?.focus(); }
      else if('anuluj' in d){ edyt=''; draw(); }
      else if(d.mt){ const w=poId(d.mt), t=info.get(d.mt)?.mt; if(!w||!t) return; w.pl=t; w.u=1; delete w.n; info.delete(w.id); indexWord(w); save(); WSPOLNE.dodaj(w,'maszyna'); draw(); window.syncPush&&syncPush(); }
      /* inna możliwość zastępuje słówko, które właśnie weszło; słówko, które było wcześniej, zostaje */
      else if(d.alt){ const w=poId(d.id), i=info.get(d.id), a=i?.alts[+d.alt]; if(!w||!a) return; const f=w.f, reszta=i.alts.filter(x=>x!==a), bylo={de:w.de,title:goly(w.de),pl:w.pl,plural:w.plural,syn:w.syn,ex:'',zn:i.zn};
        if(!i.byl){ info.delete(w.id); removeCustom(w,false); reszta.unshift(bylo); } const r=a.title?a:await slowo(a.de); dodajWynik({...(r.state==='ok'?r:{}),...a,pl:a.pl||r.pl||'',note:''},{f,alts:reszta}); draw(); window.syncPush&&syncPush(); } };
    $('#dlist').onsubmit=e=>{ e.preventDefault(); edyt=''; zapiszEdycje(e.target); draw(); window.syncPush&&syncPush(); };
    /* słówka dodane bez internetu */
    S.custom.filter(w=>w.n&&!queue.some(q=>q.w===w)&&biezacy?.w!==w).forEach(w=>{ info.set(w.id,{note:'sprawdzam…'}); queue.push({w}); });
    /* starsze wpisy z tłumaczeniem maszynowym albo rzeczowniki bez rodzajnika: jedno ponowne sprawdzenie (s:1) */
    S.custom.filter(w=>w.deck==='my'&&!w.s&&!w.n&&(w.u||/^[A-ZÄÖÜ][a-zäöüß]+$/.test(w.de))&&!queue.some(q=>q.w===w)).slice(-30).forEach(w=>queue.push({w})); pump();
    draw();
  }
  /* dotknięcie słowa w tekście (js/slowo.js) */
  window.wordMeaning=async form=>{ const t=own(form); if(t) return {pl:t,src:'z Twoich słówek'}; const x=(await szukajP(form)).find(x=>x.lang==='de'&&x.pewne&&x.typ!=='literowka'&&x.pl); if(x) return {pl:x.pl,src:'słownik'}; try{ return {pl:fit(form,await remote(form)),src:'tłumaczenie maszynowe'}; }catch(e){ return {pl:'',src:''}; } };
  window.quickAdd=(de,pl,ex='',plural='',pewne=false,skad='')=>{ const had=S.custom.find(w=>low(w.de)===low(de)); if(had) return {w:had,dup:true}; const k=wApce(de);
    if(k){ const w=zTalii(k); if(ex&&!w.ex){ w.ex=ex; save(); } return {w,dup:false,known:true}; }
    const w=wstaw(de,pl||'',ex); if(w){ if(plural) w.plural=plural; if(!pewne) w.u=1; else { const zn=znacz(w); if(zn.length) dopisz(w,{syn:synDla(zn.map(z=>({...z,pl:z.pl.split(', ')})),w.pl)}); } zApki(w); save(); if(skad&&(pewne||skad==='maszyna')) WSPOLNE.dodaj({...w,ex:''},skad); } window.syncPush&&syncPush(); return {w,dup:false}; };
  /* e-mail tylko w tej przeglądarce: nie trafia do profilu, chmury ani repozytorium */
  on('render:settings',()=>{ $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend',`<section class="card"><h2>Tłumacz</h2><p class="muted">Tłumacz maszynowy ma dzienny limit. Z e-mailem jest większy. Adres zostaje na tym urządzeniu i idzie tylko do serwisu MyMemory.</p><label>E-mail (opcjonalnie)<input type="email" id="tmail" autocomplete="email" value="${esc(localStorage.getItem('bergdeutsch.mail')||'')}"></label>${limit()?'<p class="muted">Dzisiejszy limit jest wyczerpany.</p>':''}</section>
    <section class="card"><h2>Słownik</h2><p class="muted">Słownik w apce powstał z FreeDict, german-nouns i OpenThesaurus. <a href="data/slownik/LICENCJA.md" target="_blank" rel="noopener">Źródła i licencja</a></p></section>`);
    const m=$('#tmail'); if(m) m.onchange=()=>{ const v=m.value.trim(); if(v&&!m.checkValidity()) return toast('Sprawdź adres'); if(v) localStorage.setItem('bergdeutsch.mail',v); else localStorage.removeItem('bergdeutsch.mail'); localStorage.removeItem(LK); toast('Zapisane'); }; });
  window.tlumMasz=remote; window.paraSlow=para;
  ROUTES.dodaj=page;
})();
