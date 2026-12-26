'use strict';
/* Dodawanie słówek, silnik: co zrobić z wpisanym słowem (kolejka, słownik, tłumacz, pary i listy, zapis edycji). Ekran i arkusz „+” są w js/dodaj.js.
   Kolejność: paczka w apce (od razu), Wikisłownik, na końcu podpowiedź tłumacza. Zapisuje się samo tylko to, co jest w słowniku;
   literówka, złożenie, zwrot i tłumaczenie maszynowe trafiają do brak, czyli na karty do zatwierdzenia (@@KARTY w js/dodaj.js).
   Pola słówka: u:1 = tłumaczenie maszynowe, zatwierdzone bez zmian; n:1 = dodane bez internetu, sprawdzi się później. */
(()=>{
  const info=new Map(), queue=[], brak=[], tkniete=new Set(); let busy=false;
  /* D: wspólne dla obu plików. biezacy = słówko, którego właśnie szuka; przed = co było, zanim otwarto arkusz „+” (null na #/dodaj); draw podaje js/dodaj.js */
  const D=window.DODAJ={biezacy:null,przed:null,draw(){}};
  const poId=id=>S.custom.find(w=>w.id===id);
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
    if(busy) return; const job=queue.shift(); if(!job) return; busy=true; D.biezacy=job;
    (async()=>{ try{ if(job.nowe) await nowe(job); else if(S.custom.includes(job.w)) await (job.para?para1:popraw)(job); }catch(e){ console.warn(e); }
      busy=false; D.biezacy=null; D.draw(); if(queue.length) setTimeout(pump,PACZKA.gotowa?0:150); else window.syncPush&&syncPush(); })();
  }
  /* zamknięcie apki w trakcie szukania nie może zgubić słowa */
  addEventListener('pagehide',()=>[...queue,D.biezacy].forEach(j=>{ if(j?.nowe){ const w=wstaw(j.de,j.zpl||''); if(w){ if(!w.pl) w.n=1; if(j.f) w.f=j.f; save(); } } }));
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
    const f=folder(), jest=wlasne(de); if(jest){ if(pl) jest.pl=pl; if(f) jest.f=f; info.set(jest.id,{note:f?'już było, teraz w folderze '+folderName(f):'już było'}); naGore(jest); save(); D.draw(); return true; }
    if(!pl){ queue.push({nowe:true,de,f}); pump(); return true; }
    const w=wstaw(de,pl); if(!w) return false; w.s=1; if(f) w.f=f; save(); if(!/\s/.test(goly(de))){ queue.push({de,w,para:true}); pump(); } return true;
  }
  /* arkusz szybkiego dodawania pokazuje tylko to, co weszło, odkąd jest otwarty */
  
  const naGore=w=>{ tkniete.add(w.id); S.custom=[...S.custom.filter(x=>x!==w),w]; };
  /* „+” dodaje ogólnie; folder wybiera się na #/dodaj albo potem w folderze (zMoich w js/foldery.js) */
  const folder=()=>!D.przed&&folderName(S.folder)?S.folder:'';
  /* ---------- lista: wszystkie własne słówka (albo z wybranego folderu), najnowsze u góry ---------- */
  /* znaczenia ze słownika do wyboru w edycji: dotknięcie ustawia polskie słowo i synonimy tego znaczenia */
  const znacz=w=>{ const t=low(goly(w.de)).replace(/^sich /,''), m=/^(der|die|das) /i.exec(w.de), o=[]; (PACZKA.szukaj(goly(w.de)).find(x=>low(x.title)===t&&(!m||x.art===low(m[1])))?.zn||[]).forEach(z=>{ const pl=z.pl.slice(0,3).join(', '); if(!o.some(x=>x.pl===pl)) o.push({pl,syn:z.syn}); }); return o.slice(0,6); };
  const znaczHTML=w=>{ const z=znacz(w); return z.length>1?`<div class="znacz" role="group" aria-label="Znaczenia">${z.map((x,k)=>`<button type="button" class="mini ${x.pl===w.pl?'on':''}" data-zn="${k}">${esc(x.pl)}</button>`).join('')}</div>`:''; };
  /* @@EDYCJA: jedna edycja słówka w miejscu, tu i na listach „Moje” (js/moje.js) */
  const edycjaHTML=w=>{ const id=esc(w.id); return `<form class="dedit" data-id="${id}"><input name="de" lang="de" value="${esc(w.de)}" aria-label="po niemiecku" autocapitalize="off"><input name="pl" value="${esc(w.pl)}" aria-label="po polsku">${znaczHTML(w)}<input name="ex" lang="de" value="${esc((w.ex||'').replace(/[\[\]]/g,''))}" aria-label="zdanie z tym słowem" placeholder="zdanie z tym słowem (opcjonalnie)">${S.folders.length?`<select name="fold" aria-label="folder"><option value="">bez folderu</option>${S.folders.map(f=>`<option value="${f.id}" ${w.f===f.id?'selected':''}>${esc(f.n)}</option>`).join('')}</select>`:''}<div class="row"><button class="btn primary">Zapisz</button><button type="button" class="btn" data-anuluj>Anuluj</button></div></form>`; };
  /* zapis formularza edycji; zwraca słówko (po zmianie pisowni może to być inny obiekt) */
  function zapiszEdycje(f){
    const w=poId(f.dataset.id), de=f.de.value.trim(), pl=f.pl.value.trim(); if(!w||!(de||pl)) return w; const bylo=w.pl, przed={de:w.de,pl:w.pl,ex:w.ex||'',expl:w.expl||'',f:w.f}; info.delete(w.id);
    const zn=znacz(w), n=de&&de!==w.de?renameCustom(w,de):w, wyb=f._znacz; n.pl=pl;
    if(pl!==bylo){ const syn=wyb&&wyb.pl===pl?wyb.syn:zn.length?synDla(zn.map(z=>({...z,pl:z.pl.split(', ')})),pl):n.syn; if(syn?.length) n.syn=syn; else delete n.syn; }
    delete n.u; delete n.n; const ex=f.ex.value.trim(); if(ex!==(n.ex||'').replace(/[\[\]]/g,'')) n.expl=''; n.ex=zLuka(ex,n.de); indexWord(n);
    if(f.fold){ if(f.fold.value) n.f=f.fold.value; else delete n.f; } save(); if(pl&&pl!==bylo) WSPOLNE.dodaj(n,'reczne');
    if(n.de!==przed.de||n.pl!==przed.pl||(n.ex||'')!==przed.ex||n.f!==przed.f) setTimeout(()=>snack('Zapisane','Cofnij',()=>{ const x=n.de!==przed.de?renameCustom(n,przed.de):n; x.pl=przed.pl; x.ex=przed.ex; x.expl=przed.expl; if(przed.f) x.f=przed.f; else delete x.f; indexWord(x); save(); if(location.hash.startsWith('#/dodaj')||ARKUSZ) D.draw?.(); else { const y=scrollY; route(); scrollTo(0,y); } window.syncPush&&syncPush(); }),0);
    return n;
  }
  document.addEventListener('click',e=>{ const b=e.target.closest?.('.dedit [data-zn]'); if(!b) return; const w=poId(b.form.dataset.id), z=w&&znacz(w)[+b.dataset.zn]; if(!z) return;
    b.form.pl.value=z.pl; b.form._znacz=z; $$('[data-zn]',b.form).forEach(x=>x.classList.toggle('on',x===b)); });
  /* zapis po wyjściu z pól; dotknięcie przycisku w formularzu nie jest wyjściem */
  document.addEventListener('mousedown',e=>{ if(e.target.closest?.('.dedit button')) e.preventDefault(); });
  document.addEventListener('focusout',e=>{ const f=e.target.closest?.('.dedit[data-id]'); if(!f) return;
    setTimeout(()=>{ if(f.isConnected&&!f.contains(document.activeElement)&&document.hasFocus()) f.requestSubmit(); },120); });
  window.EDYCJA={html:edycjaHTML,zapisz:zapiszEdycje};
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
  Object.assign(D,{info,queue,brak,tkniete,poId,wlasne,wstaw,zApki,dopisz,dodajWynik,naPotem,podpowiedzMT,zListy,pump,para,zestaw,wpisz,enqueue,naGore,folder,edycjaHTML,zapiszEdycje});
})();
