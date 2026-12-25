'use strict';
/* @@DICT: rozpoznawanie słów. Najpierw paczka w apce (js/paczka.js, bez sieci), dopiero gdy nie zna słowa: Wikisłowniki (API z CORS):
   de.wiktionary.org: czy słowo istnieje, forma podstawowa, rodzajnik, liczba mnoga; pl.wiktionary.org: polskie znaczenia.
   slowo('schönen') → {state:'ok', de:'schön', title, art, plural, pl, src, note, u, alts:[{de,pl,opis}]}
                    | {state:'none', suggest:[{de,pl}], zloz} | {state:'zwrot'} (kilka słów, nic nie zmieniamy) | {state:'offline'}
     zloz = domysł złożenia {de,plural,opis}; z paczki są jeszcze zn (znaczenia z synonimami) i syn (tylko do znaczeń z pl).
   Kolejność w Wikisłowniku: hasło → forma odmieniona (przez „Grundformverweis”) → zgadywana odmiana → złożenie (rodzajnik ostatniego członu) → literówki. */
const low=s=>String(s||'').trim().toLowerCase();          /* porównanie słów z zachowaniem umlautów: schon ≠ schön */
const goly=s=>String(s||'').trim().replace(/^(der|die|das)\s+/i,'');
(()=>{
  const ART={m:'der',f:'die',n:'das'}, FORMY=/^(Deklinierte Form|Konjugierte Form|Partizip II?|Komparativ|Superlativ|Erweiterter Infinitiv)$/;
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1), dol=s=>s.charAt(0).toLowerCase()+s.slice(1);
  const CZAS=new Set('lieben leeren kühlen süßen stillen reifen lauten gleichen heilen trüben faulen wachen lichten dichten spitzen schlichten runden weiten lahmen freien grünen kranken engen'.split(' '));
  const cache=new Map(), strony=new Map(), polskie=new Map();
  async function get(host,q){
    const c=new AbortController(), t=setTimeout(()=>c.abort(),8000);
    try{ const r=await fetch(`https://${host}.wiktionary.org/w/api.php?format=json&formatversion=2&origin=*&${q}`,{signal:c.signal}); if(!r.ok) throw 0; return await r.json(); } finally{ clearTimeout(t); }
  }
  const tresc=p=>p.revisions?.[0]?.slots?.main?.content||'';
  const czysc=s=>s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g,'').replace(/\{\{[^{}]*\}\}/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]?/g,'$1').replace(/'{2,}/g,'').replace(/\s+/g,' ').replace(/\s+([,;)])/g,'$1').trim();
  /* hasło → [{pos, g:['m'], baza, formy:Set, plural, tylkoMn, waga, pl}] (tylko część niemiecka) */
  function czytaj(txt){
    const de=txt.split(/^(?=== [^=])/m).find(x=>/^== .*\{\{Sprache\|Deutsch\}\}/.test(x)); if(!de) return [];
    return de.split(/^(?==== \{\{Wortart)/m).slice(1).flatMap(b=>{
      const h=b.slice(0,b.indexOf('\n')<0?b.length:b.indexOf('\n')), poss=[...h.matchAll(/\{\{Wortart\|([^|}]+)\|Deutsch\}\}/g)].map(m=>m[1]); if(!poss.length) return [];
      const pole=n=>(new RegExp('^\\|\\s*'+n+'(?: 1)?\\s*=\\s*(.+?)\\s*$','m').exec(b)||[])[1]||'', ok=x=>/^[—–-]?$/.test(x)?'':x;
      const baza=((/\{\{Grundformverweis[^|}]*\|([^}]+)\}\}/.exec(b)||[])[1]||'').split('|').find(x=>x&&!x.includes('='))||(/des (?:Verbs|Adjektivs|Substantivs) '''\[\[([^\]|#]+)/.exec(b)||[])[1]||'';
      const formy=new Set([...b.matchAll(/^\|\s*(?:Nominativ|Genitiv|Dativ|Akkusativ|Präsens|Präteritum|Partizip|Konjunktiv|Imperativ|Positiv|Komparativ|Superlativ)[^=\n]*=\s*(.+?)\s*$/gm)].map(m=>low(m[1])));
      /* pierwsze znaczenie: synonimy (potem wyrazy pokrewne znaczeniem) i krótkie zdanie bez przypisu, czyli niecytowane z książki */
      const dzial=n=>((new RegExp('\\{\\{'+n+'\\}\\}\\n([\\s\\S]*?)(?=\\n\\n|\\n\\{\\{|\\n=|$)').exec(b)||[])[1]||'').split('\n').filter(l=>/^:+\[1[\],–-]/.test(l));
      const syn=[...new Set([...dzial('Synonyme'),...dzial('Sinnverwandte Wörter')].flatMap(l=>[...l.matchAll(/\[\[(?:[^\]|#]*\|)?([^\]|#]+)\]\]/g)].map(m=>m[1].trim())))].filter(x=>/^[A-Za-zÄÖÜäöüß -]{2,30}$/.test(x)).slice(0,5);
      const ex=dzial('Beispiele').filter(l=>!/<ref|„|\[(?!1\]|\[)/.test(l.replace(/^:+\[1\]/,''))).map(l=>czysc(l.replace(/^:+\[[^\]]*\]\s*/,''))).find(t=>{ const n=t.split(' ').length; return n>=3&&n<=14&&/[.!?]$/.test(t); })||'';
      const g=[...new Set([...h.matchAll(/\{\{([mfn])\}\}/g)].map(x=>x[1]))], gt=(/^\|\s*Genus(?: 1)?\s*=\s*([mfn0])/m.exec(b)||[])[1];
      const pl=[]; for(const m of b.matchAll(/^\*+\s*\{\{pl\}\}:\s*(.+)$/gm)){ const a=[...m[1].matchAll(/\{\{Ü\|pl\|([^}]*)\}\}( się)?/g)].map(x=>(x[1].split('|').filter(Boolean).pop()||'')+(x[2]||'')).filter(Boolean); if(a.length) pl.push(a); }
      return [{pos:poss.find(p=>!FORMY.test(p))||poss[0], forma:poss.every(p=>FORMY.test(p)), g:g.length?g:gt&&gt!=='0'?[gt]:[], baza:baza.trim(), formy, syn, ex, plural:ok(pole('Nominativ Plural')), jakPrzym:/adjektivische Deklination/.test(h), tylkoMn:gt==='0'||/\{\{Pl\.?\}\}/.test(h)||(!g.length&&!ok(pole('Nominativ Singular'))&&!!ok(pole('Nominativ Plural'))),
        waga:(b.match(/\{\{Üt?\|/g)||[]).length, pl:[...new Set([...(pl[0]||[]).slice(0,2),...(pl[1]||[]).slice(0,1)])].slice(0,3).join(', ')}];
    });
  }
  async function hasla(tytuly){
    const brak=[...new Set(tytuly)].filter(t=>t&&!strony.has(t));
    if(brak.length){
      const j=await get('de','action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles='+encodeURIComponent(brak.slice(0,20).join('|')));
      const r=Object.fromEntries([...(j.query?.normalized||[]),...(j.query?.redirects||[])].map(x=>[x.from,x.to])), po={};
      (j.query?.pages||[]).forEach(p=>po[p.title]=p.missing?[]:czytaj(tresc(p)));
      brak.slice(0,20).forEach(t=>{ const cel=r[r[t]]||r[t]||t; strony.set(t,(po[cel]||[]).map(e=>({...e,tytul:cel}))); });
    }
    return tytuly.map(t=>strony.get(t)||[]);
  }
  /* samo sprawdzenie, które tytuły istnieją (bez pobierania treści) */
  async function istnieja(tytuly){
    const t=[...new Set(tytuly)].slice(0,50); if(!t.length) return new Set();
    const j=await get('de','action=query&titles='+encodeURIComponent(t.join('|'))); return new Set((j.query?.pages||[]).filter(p=>!p.missing).map(p=>p.title));
  }
  /* polskie znaczenia z pl.wiktionary, najpierw te dla właściwej części mowy */
  const POLPOS={Substantiv:/rzeczownik/,Verb:/czasownik/,Adjektiv:/przymiotnik/,Adverb:/przysłów/};
  async function poPolsku(tytul,pos){
    const k=tytul+'|'+(pos||''); if(polskie.has(k)) return polskie.get(k);
    let out='';
    try{ const j=await get('pl','action=query&prop=revisions&rvprop=content&rvslots=main&titles='+encodeURIComponent(tytul)), txt=tresc((j.query?.pages||[])[0]||{});
      const de=txt.split(/^(?=== [^=])/m).find(x=>/^== .*\{\{język niemiecki\}\}/.test(x))||'', zn=(/\{\{znaczenia\}\}([\s\S]*?)(?=\{\{(?:odmiana|przykłady)\}\})/.exec(de)||[])[1]||'';
      let cz=''; const l=[]; zn.split('\n').forEach(w=>{ if(/^''/.test(w)) cz=w; else if(/^:\s*\(\d/.test(w)&&!/forma/.test(cz)){ const t=czysc(w.replace(/^:\s*\([^)]*\)\s*/,'')).replace(/\((się)\)/g,'').replace(/\s+,/g,','); if(t&&t.length<90) l.push([cz,t]); } });
      const rx=POLPOS[pos], moje=rx?l.filter(([c])=>rx.test(c)):l, a=(moje.length?moje:l).map(x=>x[1]);
      if(a.length){ const s=a[0].split(/[,;]\s*/).filter(Boolean).slice(0,3); if(s.length<2&&a[1]) s.push(a[1].split(/[,;]\s*/)[0]); out=[...new Set(s.map(x=>x.trim()))].join(', '); }
    }catch(e){}
    if(out) polskie.set(k,out); return out;
  }
  /* odległość liter (Damerau-Levenshtein); a/ä, o/ö, u/ü, ss/ß to pół błędu */
  function odl(a,b){
    a=low(a).replace(/ß/g,'ss'); b=low(b).replace(/ß/g,'ss'); const um={ä:'a',ö:'o',ü:'u'}, r=c=>um[c]||c, d=[...Array(a.length+1)].map((_,i)=>[i]); for(let j=1;j<=b.length;j++) d[0][j]=j;
    for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++){ const x=a[i-1], y=b[j-1];
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(x===y?0:r(x)===r(y)?.5:1)); if(i>1&&j>1&&x===b[j-2]&&a[i-2]===y) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1); }
    return d[a.length][b.length];
  }
  const rzecz=e=>/^Substantiv/.test(e.pos)||e.tylkoMn, artOf=e=>e.tylkoMn?'die':ART[e.g[0]]||'';
  const nazwa=e=>e.jakPrzym&&/^(m|n)$/.test(e.g[0])?e.tytul.replace(/e[rs]$/,'e'):e.tytul;
  const pelne=e=>rzecz(e)&&artOf(e)?artOf(e)+' '+nazwa(e):e.tytul;
  const OPIS={Verb:'czasownik',Adjektiv:'przymiotnik',Adverb:'przysłówek',Substantiv:'rzeczownik'};
  async function wynik(e,note='',alts=[]){
    let pl=await poPolsku(e.tytul,e.pos), src='słownik'; if(!pl) pl=e.pl; if(!pl) src='';
    return {state:'ok',de:pelne(e),title:rzecz(e)?nazwa(e):e.tytul,art:rzecz(e)?artOf(e):'',alt:e.tylkoMn?[]:e.g.slice(1).map(x=>ART[x]),pos:e.pos,plural:rzecz(e)&&!e.tylkoMn&&e.plural!==e.tytul?e.plural:'',pl,src,note,u:!pl,alts,syn:e.syn||[],ex:e.ex||''};
  }
  /* możliwe formy podstawowe, gdy odmienionej formy nie ma w słowniku */
  const beUml=s=>s.replace(/äu/g,'au').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u');
  function rdzenie(w){
    const out=new Set(), add=x=>{ if(x.length>2) out.add(x); };
    ['innen','nen','en','er','es','em','e','n','s','ern','sten','ste','ere','eren','erer'].forEach(k=>{ if(w.endsWith(k)){ const r=w.slice(0,-k.length); add(r); add(beUml(r)); if(k==='innen') add(r+'in'); if(k==='en') add(r+'um'); } });
    ['test','tet','ten','te','st','t','e','en'].forEach(k=>{ if(w.endsWith(k)){ const r=w.slice(0,-k.length); add(r+'en'); add(r+'n'); } });
    const p=/^(.*?)ge(.+?)(t|en)$/.exec(w); if(p){ add(p[1]+p[2]+'en'); add(p[1]+p[2]+'n'); }
    out.delete(w); return [...out];
  }
  const pasuje=(e,w)=>{ const f=low(w); if(e.formy.has(f)) return true;
    if(e.pos==='Adjektiv'){ const st=[low(e.tytul),...e.formy].map(x=>x.replace(/^am /,'').replace(/en$/,'')); return st.some(s=>s.length>2&&new RegExp('^'+s.replace(/e([lr])$/,'e?$1')+'(e|en|er|es|em)?$').test(f)); }
    if(e.pos==='Verb'){ const s=low(e.tytul).replace(/e?n$/,''); return [...e.formy].some(x=>x.length>2&&new RegExp('^'+x+'(e|st|t|en|n|est|et)?$').test(f))||new RegExp('^'+s+'(e|st|t|en|n|est|et|te|test|ten|tet)?$').test(f); }
    return false; };
  async function rozpoznaj(raw){
    let w=raw.trim().replace(/[.,!?;:]+$/,'').replace(/\s+/g,' ');
    const am=/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)\s+(\S+)$/i.exec(w), sich=/^sich\s+(\S+)$/i.exec(w);
    if(am) w=am[2]; else if(sich) w=sich[1]; else if(/\s/.test(w)) return {state:'zwrot'};
    if(!/^[A-Za-zÄÖÜäöüß-]{2,}$/.test(w)) return {state:'zwrot'};
    const duze=/^[A-ZÄÖÜ]/.test(w)||!!am, C=cap(w), D=dol(w), kol=duze?[C,D]:[D,C], wpis=am&&/^(der|die|das)$/i.test(am[1])?am[1].toLowerCase():'';
    const gotowe=async(e,note,alts)=>{ const r=await wynik(e,note,alts); if(sich&&e.pos==='Verb'){ r.de='sich '+e.tytul; }
      if(wpis&&r.art&&r.art!==wpis&&low(e.tytul)===low(w)&&!r.alt.includes(wpis)) r.note='poprawiony rodzajnik'; else if(wpis&&r.alt?.includes(wpis)){ r.de=wpis+' '+e.tytul; r.alt=[r.art,...r.alt.filter(x=>x!==wpis)]; r.art=wpis; } return r; };
    /* 1. hasło albo forma odmieniona */
    const wszystko=(await hasla(kol)).flat(), hasl=wszystko.filter(e=>!e.forma&&!/^(Abkürzung|Nachname|Vorname|Toponym|Eigenname|Wortverbindung)$/.test(e.pos)), form=wszystko.filter(e=>e.forma&&e.baza&&!e.baza.includes(' '));
    const bazy=form.length?(await hasla([...new Set(form.map(e=>e.baza))])).flat().filter(e=>!e.forma):[];
    const odm=e=>rzecz(e)?'z liczby mnogiej lub odmiany':'forma podstawowa';
    const najw=a=>[...a].sort((x,y)=>(kol.indexOf(x.tytul)-kol.indexOf(y.tytul))||y.waga-x.waga);
    let glowne=najw(duze?[...hasl.filter(e=>rzecz(e)&&artOf(e)),...hasl.filter(e=>!(rzecz(e)&&artOf(e)))]:hasl)[0];
    if(duze){ const n=hasl.find(e=>e.tytul===C&&rzecz(e)&&artOf(e)); if(n) glowne=n; }
    const bz=[...bazy].sort((x,y)=>(y.pos==='Adjektiv')-(x.pos==='Adjektiv')||y.waga-x.waga).filter(e=>!am||rzecz(e)||!bazy.some(rzecz)), b0=bz.find(e=>duze===rzecz(e))||bz[0];
    /* „schönen”: rzadki czasownik czy odmieniony przymiotnik? Przymiotnik, chyba że czasownik jest częsty (CZAS); drugie słowo i tak jest pod ręką */
    const wolBaze=b0&&(!glowne||(glowne.tytul!==kol[0]&&!duze&&form.some(f=>f.tytul===kol[0]))||(glowne.pos==='Verb'&&b0.pos==='Adjektiv'&&!CZAS.has(low(glowne.tytul))));
    const wybr=wolBaze?b0:glowne;
    if(wybr){
      const inne=[]; [glowne,b0,...hasl,...bz].forEach(e=>{ if(e&&pelne(e)!==pelne(wybr)&&!inne.some(x=>pelne(x)===pelne(e))) inne.push(e); });
      const alts=await Promise.all(inne.slice(0,3).map(async e=>({de:pelne(e),plural:rzecz(e)&&!e.tylkoMn?e.plural:'',pl:await poPolsku(e.tytul,e.pos)||e.pl,opis:OPIS[e.pos]||''})));
      return gotowe(wybr,wolBaze?odm(wybr):'',alts);
    }
    /* 2. odmiana, której nie ma jako osobnego hasła */
    const rd=rdzenie(low(w)), jest=await istnieja(rd.flatMap(r=>duze?[cap(r),r]:[r,cap(r)])), kand=(await hasla([...jest].slice(0,20))).flat().filter(e=>!e.forma&&pasuje(e,w)).sort((x,y)=>(duze?rzecz(y)-rzecz(x):0)||y.waga-x.waga);
    if(kand[0]) return gotowe(kand[0],odm(kand[0]),[]);
    /* literówki: własne słówka, wyszukiwarka z tolerancją błędów, brakujące umlauty */
    const max=w.length<5?1:2, znane=new Map(); const dodaj=(de,pl='')=>{ const g=goly(de).replace(/^sich /,''); if(/\s/.test(g)) return; const o=odl(g,w); if(o<=max&&low(g)!==low(w)&&(!znane.has(low(g))||pl)) znane.set(low(g),{de,pl,o,g}); };
    allWords().forEach(x=>x.de&&!x.u&&dodaj(x.de,x.pl));
    const f=await Promise.allSettled([get('de','action=opensearch&profile=fuzzy&limit=10&search='+encodeURIComponent(w)),istnieja([...new Set([C,D].flatMap(x=>[...x].flatMap((c,i)=>({a:['ä'],o:['ö'],u:['ü'],A:['Ä'],O:['Ö'],U:['Ü']}[c]||[]).map(y=>x.slice(0,i)+y+x.slice(i+1))).concat(x.includes('ss')?[x.replace('ss','ß')]:[],/ae|oe|ue/.test(x)?[x.replace(/ae/g,'ä').replace(/oe/g,'ö').replace(/ue/g,'ü')]:[])))])]);
    const tyt=[...(f[0].value?.[1]||[]),...(f[1].value||[])].filter(t=>!/\s/.test(t)&&odl(t,w)<=max&&!znane.has(low(t))).sort((a,b)=>odl(a,w)-odl(b,w)).slice(0,6);
    for(const e of (await hasla(tyt)).flat()){ const x=e.forma?(await hasla([e.baza]))[0].find(y=>!y.forma):e; if(x&&odl(e.tytul,w)<=max) znane.set(low(e.forma?e.tytul:x.tytul),{de:pelne(x),pl:'',o:odl(e.tytul,w)+(duze===rzecz(x)?0:.3),g:x.tytul,pos:x.pos,dpl:x.pl}); }
    const sug=[...znane.values()].sort((a,b)=>a.o-b.o).filter((x,i,a)=>a.findIndex(y=>low(y.de)===low(x.de))===i);
    /* 3. złożenie: Skitourenausrüstung → die Ausrüstung; pierwszy człon też musi być słowem */
    if((duze||w.length>9)&&w.length>7&&!(sug[0]&&sug[0].o<=1)){
      const l=low(w), kon=[]; for(let i=3;i<=l.length-4;i++) kon.push(i);
      const ok=await istnieja(kon.map(i=>cap(l.slice(i))));
      for(const i of kon.filter(i=>ok.has(cap(l.slice(i)))).slice(0,4)){
        const pocz=l.slice(0,i), czl=[pocz,pocz.replace(/(es|en|s|n|e)$/,''),pocz+'en',pocz+'e'].filter(x=>x.length>2);
        if(!(await istnieja(czl.flatMap(x=>[cap(x),x]))).size) continue;
        let e=(await hasla([cap(l.slice(i))]))[0].find(x=>rzecz(x)||x.forma), note=''; if(!e) continue;
        if(e.forma){ e=(await hasla([e.baza]))[0].find(x=>rzecz(x)); note=', z liczby mnogiej'; } if(!e||!artOf(e)) continue;
        const t=cap(pocz+low(e.tytul));
        return {state:'ok',de:artOf(e)+' '+t,title:t,art:artOf(e),alt:[],pos:'Substantiv',plural:e.plural?cap(pocz+low(e.plural)):'',pl:'',src:'',note:`rodzajnik jak „${pelne(e)}”${note}`,u:true,alts:sug.slice(0,2).map(x=>({de:x.de,pl:x.pl,opis:''}))};
      }
    }
    const s=await Promise.all(sug.slice(0,3).map(async x=>({de:x.de,pl:x.pl||await poPolsku(x.g,x.pos)||x.dpl||''})));
    return {state:'none',suggest:s};
  }
  /* ---------- paczka: wynik PACZKA.szukaj → kształt słówka ---------- */
  const znacz=pl=>String(pl||'').toLowerCase().replace(/\([^)]*\)/g,'').split(/[,;/]/).map(x=>x.trim()).filter(Boolean);
  /* synonimy tylko z tych znaczeń, które są w polskim tłumaczeniu */
  const synDla=(zn,pl)=>{ const ma=new Set(znacz(pl)); return [...new Set((zn||[]).filter(z=>z.pl.some(p=>ma.has(low(p)))).flatMap(z=>z.syn))].slice(0,5); };
  /* polskie słowo, od którego ktoś zaczął, ma być w tłumaczeniu, choć hasło prowadzi z innym znaczeniem */
  const plDla=(x,q)=>{ const l=low(x.jak||x.wpis||q); return x.lang!=='pl'||x.talia||!l||znacz(x.pl).includes(l)?x.pl:[l,...x.pl.split(', ')].slice(0,3).join(', '); };
  function zPaczki(x,q=''){
    const am=/^(der|die|das)\s/i.exec(q), sich=/^sich\s/i.test(q)&&x.lang==='de'&&x.pos==='v'&&!/^sich /.test(x.de), pl=plDla(x,q);
    const note=am&&x.art&&x.typ!=='forma'&&low(am[1])!==x.art?'poprawiony rodzajnik':x.typ==='forma'?(x.pos==='n'?'z liczby mnogiej lub odmiany':'forma podstawowa'):'';
    return {state:'ok',de:sich?'sich '+x.title:x.de,title:x.title,art:x.art,alt:[],plural:x.plural,pl,src:'słownik',note,opis:x.opis,syn:synDla(x.zn,pl),zn:x.zn,ex:x.ex||'',lang:x.lang,pewne:x.pewne,typ:x.typ,talia:x.talia,wsp:x.wsp,jak:x.jak,wpis:x.wpis||''};
  }
  /* wszystkie wyniki paczki po kolei; bez paczki (jeszcze się pobiera, brak sieci) pusta lista */
  async function szukajP(q){ if(await PACZKA_CZEKAJ()&&!PACZKA.pelna&&!((PACZKA.szukaj(q,true)[0]?.f??0)>=3)) await PACZKA_PELNA(); return PACZKA.szukaj(q).map(x=>zPaczki(x,q)); }
  const doPokazania=x=>({...x,opis:x.opis||''});
  async function slowo(raw){
    const k=String(raw).trim(), l=await szukajP(k), i=l.findIndex(x=>x.lang==='de'&&x.pewne&&x.typ!=='literowka');
    if(i>=0) return {...l[i],alts:l.filter((x,j)=>j!==i&&x.pewne).slice(0,3).map(doPokazania)};
    if(cache.has(k)) return cache.get(k);
    const dom=l.filter(x=>x.typ==='literowka'), z=l.find(x=>x.typ==='zlozenie'), zloz=z&&{de:z.de,plural:z.plural,opis:z.opis};
    let r, siec=true; try{ const p=rozpoznaj(k); p.catch(()=>{}); r=await (l.length?Promise.race([p,new Promise((ok,zle)=>setTimeout(zle,4000))]):p); }catch(e){ siec=false; r=l.length?{state:'none',suggest:[],siec:false}:{state:'offline'}; }
    if(r.state==='none'){ const o=[]; [...dom,...r.suggest].forEach(x=>{ if(!/-$/.test(x.de)&&!o.some(y=>low(y.de)===low(x.de))) o.push(x); }); r={...r,suggest:o.slice(0,4),zloz}; }
    else if(r.state==='ok'&&r.u&&zloz) r={...r,opis:zloz.opis};
    if(siec&&r.state!=='offline') cache.set(k,r); return r;
  }
  /* zgodność z resztą apki (tłumacz na zaznaczenie) */
  async function dictCheck(word){ const r=await slowo(word); return r.state==='ok'?r:r.state==='none'?{state:'none',suggest:r.suggest[0]?goly(r.suggest[0].de):''}:{state:'offline'}; }

  /* zmiana pisowni własnego słówka; scala z istniejącym o tej samej pisowni */
  function renameCustom(w,de){
    const dup=S.custom.find(x=>x!==w&&low(x.de)===low(de));
    if(BY_ID[w.id]===w) delete BY_ID[w.id];
    if(dup){ S.custom=S.custom.filter(x=>x!==w); if(!dup.pl&&w.pl) dup.pl=w.pl; if(w.f) dup.f??=w.f; save(); return dup; }
    const id='my:'+de; if(S.srs[w.id]&&id!==w.id){ S.srs[id]??=S.srs[w.id]; delete S.srs[w.id]; } if(S.wz?.[w.id]&&id!==w.id){ S.wz[id]=S.wz[w.id]; delete S.wz[w.id]; }
    w.de=de; w.id=id; BY_ID[w.id]=w; indexWord(w); save(); return w;
  }
  /* S.gone: usunięte słówka, żeby wspólna baza nie dokładała ich z powrotem */
  function removeCustom(w,slad=true){ if(BY_ID[w.id]===w) delete BY_ID[w.id]; S.custom=S.custom.filter(x=>x!==w); const c=S.srs[w.id]; delete S.srs[w.id]; if(S.wz) delete S.wz[w.id]; if(slad&&w.de) (S.gone ||= {})[low(w.de)]=1; save(); return c; }
  const zGwiazdka=de=>de?WORDS.filter(w=>w.starred&&low(w.de)===low(de)):[];
  /* usunięcie jednym dotknięciem, z „Cofnij” przez kilka sekund */
  function usunSlowka(ws,po=()=>{}){
    /* gwiazdka przy tym samym słowie w talii gaśnie razem z nim, inaczej zostałoby w „Moich” */
    const zgas=ws.flatMap(w=>zGwiazdka(w.de)).map(w=>[w,S.stars[w.id]]); zgas.forEach(([w])=>{ w.starred=false; delete S.stars[w.id]; });
    const karty=ws.filter(w=>S.custom.includes(w)).map(w=>[w,removeCustom(w)]); save(); po();
    snack(ws.length===1?'Usunięte: '+(ws[0].de||ws[0].pl):'Usunięte słówka: '+ws.length,'Cofnij',()=>{ karty.forEach(([w,c])=>{ if(S.custom.some(x=>x.id===w.id)) return; S.custom.push(w); BY_ID[w.id]=w; if(c) S.srs[w.id]=c; if(S.gone) delete S.gone[low(w.de)]; }); zgas.forEach(([w,s])=>{ w.starred=true; if(s) S.stars[w.id]=s; }); save(); po(); });
  }
  const usunSlowko=(w,po)=>usunSlowka([w],po);
  /* @@GWIAZDKA: gwiazdka przy słówku (talie, slang, dialekty): pierwsze dotknięcie dodaje do „Moich”, drugie usuwa (z „Cofnij”). Postęp z talii zostaje. */
  const wMoich=de=>S.custom.some(w=>low(w.de)===low(de))||zGwiazdka(de).length>0;
  function gwiazdkaSlowa({de,pl,ex=''},b){
    const rys=()=>{ const on=wMoich(de); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); b.title=on?'Usuń z moich':'Dodaj do moich'; };
    if(wMoich(de)){ const w=S.custom.filter(w=>low(w.de)===low(de)); usunSlowka(w.length?w:[{de,pl}],rys); }
    else { $('#snack')?.remove(); if(S.gone) delete S.gone[low(de)]; addCustom(de,pl,ex.replace(/[\[\]]/g,'')); toast('W Twoich słówkach'); rys(); }
    window.syncPush&&syncPush();
  }
  on('route',()=>$('#snack')?.remove());
  let st=null;
  function snack(txt,btn,f){ $('#snack')?.remove(); clearTimeout(st); document.body.insertAdjacentHTML('beforeend',`<div id="snack" role="status"><span>${esc(txt)}</span><button>${esc(btn)}</button></div>`);
    $('#snack button').onclick=()=>{ $('#snack').remove(); f(); }; st=setTimeout(()=>$('#snack')?.remove(),7000); }
  /* @@PO-POLSKU: polskie słowo → niemieckie odpowiedniki. Najpierw paczka z taliami apki (bez internetu), przy pustym wyniku pl.wiktionary (sekcja „tłumaczenia”).
     Zwraca {siec, lista:[{de,pl,opis}]}; opis = skrót znaczenia, gdy słowo ma ich kilka (zamek: budynek / mechanizm). */
  const RODZ={m:'der ',ż:'die ',n:'das ',lm:'die '};
  function lokalnie(raw){ const f=low(raw), o=[]; allWords().forEach(w=>{ if(!w.de||!w.pl||w.u||o.some(x=>low(x.de)===low(w.de))) return;
    if(w.pl.toLowerCase().replace(/\([^)]*\)/g,'').split(/[,;\/]/).some(x=>x.trim()===f)) o.push({de:w.de,pl:w.pl,opis:''}); }); return o; }
  function niemieckie(txt,sie){
    const pl=txt.split(/^(?=== [^=])/m).find(x=>/^== .*\{\{język polski\}\}/.test(x)); if(!pl) return [];
    const zn={}; ((/\{\{znaczenia\}\}([\s\S]*?)\{\{odmiana/.exec(pl)||[])[1]||'').split('\n').forEach(l=>{ const m=/^:\s*\((\d+\.\d+)\)\s*(.*)$/.exec(l); if(m) zn[m[1]]=czysc(m[2]).replace(/^[;,.\s]+|[;,.\s]+$/g,''); });
    const wiersz=(/^\* niemiecki:\s*(.+)$/m.exec(pl)||[])[1]||'', out=[];
    wiersz.split(/;\s*(?=\()/).forEach(cz=>{ const nr=(/^\((\d+\.\d+)/.exec(cz)||[])[1]||'';
      for(const m of cz.matchAll(/((?:\[\[[^\]]+\]\]\s*)+)((?:\s*\/?\s*\{\{(?:m|ż|n|lm)\}\})?)/g)){
        const de=m[1].replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/\s+/g,' ').trim(), g=(/\{\{(m|ż|n|lm)\}\}/.exec(m[2])||[])[1];
        if(!de||(sie===true&&!/^sich /.test(de)&&/sich /.test(wiersz))) continue; const pelne=/^[A-ZÄÖÜ]/.test(de)&&g?RODZ[g]+de:de;
        const jest=out.find(x=>low(x.de)===low(pelne)); if(!jest) out.push({de:pelne,pl:'',opis:zn[nr]||'',nr}); }
    });
    if(new Set(out.map(x=>x.nr)).size<2) out.forEach(x=>x.opis='');
    return out.slice(0,6).map(x=>({de:x.de,pl:'',opis:x.opis.length>60?x.opis.slice(0,57).trim()+'…':x.opis}));
  }
  async function zPolskiego(raw){
    const t=raw.trim().replace(/\s+/g,' ').replace(/[.!?]+$/,''), k=low(t), zP=(await szukajP(t)).filter(x=>x.lang==='pl'&&x.pewne); if(zP.length) return {siec:true,lista:zP.slice(0,6)};
    const moje=lokalnie(k); let siec=true, zdalne=[];
    try{ const tytuly=[k], byly=new Set(), sie=/ się$/.test(k);
      while(tytuly.length&&byly.size<4&&!zdalne.length){ const q=tytuly.shift(); if(byly.has(q)) continue; byly.add(q);
        const j=await get('pl','action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles='+encodeURIComponent(q)), txt=tresc((j.query?.pages||[])[0]||{});
        zdalne=niemieckie(txt,sie);
        /* przekierowania słownika: „umawiać się” → umawiać, „odebrać” → odbierać */
        const dalej=(/#PATRZ\s*\[\[([^\]|]+)/.exec(txt)||/\{\{zobtłum(?: aspekt)?\|([^}|]+)/.exec(txt)||[])[1]; if(dalej) tytuly.push(dalej); else if(sie) tytuly.push(k.replace(/ się$/,'')); }
    }catch(e){ siec=false; }
    return {siec,lista:[...moje,...zdalne.filter(x=>!moje.some(m=>low(m.de)===low(x.de)))].slice(0,6)};
  }
  /* zdania z Wikisłownika dla słów, których zdania nie ma w apce: [tytuły] → Map tytuł → zdanie */
  async function zdaniaWiki(t){ const o=new Map(); t=t.slice(0,20); try{ (await hasla(t)).forEach((l,i)=>{ const e=l.find(e=>!e.forma&&e.ex); if(e) o.set(t[i],e.ex); }); }catch(e){} return o; }
  Object.assign(window,{zdaniaWiki,slowo,zPolskiego,szukajP,zPaczki,synDla,poPolskuLokalnie:lokalnie,dictCheck,poPolsku,odlLiter:odl,renameCustom,removeCustom,usunSlowko,usunSlowka,snack,wMoich,gwiazdkaSlowa});
})();
