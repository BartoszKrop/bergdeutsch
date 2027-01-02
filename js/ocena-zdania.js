'use strict';
/* @@OCENA-ZDANIA: „Zbuduj zdanie” sprawdza miejsce czasownika, jego formę przy zaimku, rodzajniki i końcówki przymiotników.
   bledyZdania(tekst, dodatkoweBezokoliczniki) → [komunikaty po polsku]. Zgłasza tylko to, co pewne: gdy reguła może się mylić, milczy,
   dlatego pusta lista znaczy „wygląda dobrze”, nie „poprawne”. Zasady: docs/MECHANIZMY.md. */
const bledyZdania=(()=>{
  const SLOWA=/[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*-?/g, /* „Gewinn- und …” zostaje z kreską i nie jest oceniane */ low=s=>s.toLowerCase();
  const OSOBY=/^(ich|du|er|wir)$/, SPOJ=/^(weil|dass|obwohl|ob|wenn|falls|bevor|nachdem|damit|sobald|solange)$/;
  const CZASY=/^(Tag\w*|Woche|Wochen\w*|Monat\w*|Jahr\w*|Abend\w*|Morgen|Mittag|Nacht|Nachmittag|Vormittag|Stunde\w*|Minute\w*|Mal|Sommer|Winter|Herbst|Frühling|Zeit|\w+tag|Mittwoch|Sonnabend)$/;
  const PRZYSL=/^(nicht|heute|jetzt|oft|gut|spät|echt|fast|erst|selbst|sonst|meist|gestern|morgen|sofort|direkt|total|ganz|recht|leicht|fest|weit|alt|kalt|bitte|gerne?|immer|wieder|sehr|auch|leider|dort|bald)$/;
  /* rzeczowniki z dwoma rodzajami albo niepewne w słowniku: nie oceniamy */
  const DWA=/^(See|Teil|Band|Leiter|Steuer|Kiefer|Gehalt|Verdienst|Tor|Moment|Bank|Erbe|Messer|Kunde|Flur|Junge|Heide|Hut|Schild|Tau|Mast|Meter|Liter|Virus|Blog|Laptop|Keks|Joghurt|Cola|Email|E-Mail|Mail|App|Gummi|Bonbon|Radio|Butter|Deutsch|Paar|Mädchen|Art|SMS)$/;
  const DAT=/^(mit|bei|von|aus|nach|zu|seit)$/, AKK=/^(für|ohne|gegen|durch)$/, OBA=/^(in|an|auf|über|unter|vor|hinter|neben|zwischen)$/;
  const DET={m:'der den dem des',f:'die der',n:'das dem des',p:'die der den'};
  const KONC={m:['','en','em','es'],f:['e','er'],n:['','em','es'],p:['e','er','en']};
  const DIES={m:['er','en','em','es'],f:['e','er'],n:['es','em'],p:['e','er','en']};
  const PRZYP={dat:{m:['dem','em'],f:['der','er'],n:['dem','em'],p:['den','en']},
    akk:{m:['den','en'],f:['die','e'],n:['das',''],p:['die','e']},
    oba:{m:['den','dem','en','em'],f:['die','der','e','er'],n:['das','dem','','em'],p:['die','den','e','en']}};
  /* dieser i jeder mają w bierniku i celowniku inne końcówki niż ein */
  const PRZYP_J={dat:{m:['em'],f:['er'],n:['em'],p:['en']},akk:{m:['en'],f:['e'],n:['es'],p:['e']},oba:{m:['en','em'],f:['e','er'],n:['es','em'],p:['e','en']}};
  /* określnik → {rdzen, konc} */
  function okr(t){ const x=low(t); let m;
    if(/^(der|die|das|den|dem|des)$/.test(x)) return {typ:'d',x};
    if((m=/^(ein|kein|mein|dein|unser)(|e|en|em|er|es)$/.exec(x))) return {typ:'e',x,r:m[1],k:m[2]};
    if((m=/^(dies|jed)(e|en|em|er|es)$/.exec(x))) return {typ:'j',x,r:m[1],k:m[2]};
    return null; }
  /* rodzaje, jakie może mieć rzeczownik w tej formie (p = liczba mnoga); null = nie wiemy */
  let tal=null;
  function talie(){ if(tal) return tal; tal=new Map(); const add=(k,g)=>{ const s=tal.get(k)||new Set(); s.add(g); tal.set(k,s); };
    for(const w of WORDS){ const m=/^(der|die|das) ([A-ZÄÖÜ][\wäöüß-]*)$/.exec(w.de||''); if(!m) continue; const g={der:'m',die:'f',das:'n'}[m[1]]; add(m[2],g); if(w.plural) add(w.plural.replace(/^die /,''),'p'); }
    return tal; }
  function rodzaje(n){
    if(DWA.test(n)) return null; const a=talie().get(n), b=PACZKA.gotowa?PACZKA.rzecz(n):undefined;
    if(b===null) return null; const s=new Set([...(a||[]),...(b||[])]);
    if(/ss/.test(n)&&PACZKA.gotowa) for(const g of PACZKA.rzecz(n.replace(/ss/g,'ß'))||[]) s.add(g); /* szwajcarskie „Strasse” */
    if(!s.size) return null; if(/en$/.test(n)&&s.has('f')) s.add('p'); /* Öffnungszeiten, Kosten */
    if(/(er|el|en|chen|lein)$/.test(n)&&(s.has('m')||s.has('n'))) s.add('p'); return s; }
  const pasuje=(d,g)=>d.typ==='d'?DET[g].split(' ').includes(d.x):d.typ==='e'?!(g==='p'&&d.r==='ein')&&KONC[g].includes(d.k):DIES[g].includes(d.k);
  const wPrzypadku=(d,g,p)=>(d.typ==='j'?PRZYP_J:PRZYP)[p][g].includes(d.typ==='d'?d.x:d.k);
  const NAZ={m:'der (rodzaj męski)',f:'die (rodzaj żeński)',n:'das (rodzaj nijaki)',p:'liczba mnoga'};

  function czasowniki(dodatkowe){ const f=new Map(), inf=new Set(dodatkowe), add=(k,o)=>{ if(!k||/\s/.test(k)) return; const s=f.get(k)||new Set(); s.add(o); f.set(k,s); };
    for(const v of VERB_LIST){ const t=x=>String(x).split(' ')[0]; add(t(v.ich),'ich'); add(t(v.du),'du'); add(t(v.er),'er');
      if(v.inf==='sein') add('sind','wir'); else if(!/\s/.test(v.ich)) add(v.inf,'wir'); inf.add(v.inf); }
    [['möchte','ich'],['möchtest','du'],['möchte','er'],['möchten','wir'],['bin','ich'],['bist','du'],['ist','er'],['sind','wir']].forEach(([k,o])=>add(k,o));
    return {f,inf}; }

  function rodzajniki(w,pierwsza,forma,out){
    for(let i=0;i<w.length-1;i++){ const d=okr(w[i]); if(!d) continue;
      let j=i+1, adj=''; if(/^[a-zäöüß]/.test(w[j])&&w[j+1]&&PACZKA.gotowa&&PACZKA.przym(w[j])&&!PRZYSL.test(w[j])){ adj=w[j]; j++; }
      const n=w[j]; if(!n||!/^[A-ZÄÖÜ]/.test(n)||/^[A-ZÄÖÜ]/.test(w[j+1]||'')) continue;
      const g=rodzaje(n); if(!g||PACZKA.gotowa&&PACZKA.przym(n)) continue;
      /* po przecinku „der, die, das” bywa zaimkiem względnym: „die Frau, die Wasser trinkt” */
      if(d.typ==='d'&&i===0&&!pierwsza) continue;
      if(/^(des|eines|keines|meines|deines|unseres)$/.test(d.x)&&/s$/.test(n)) continue; /* dopełniacz: des Tickets */
      const przed=i?low(w[i-1]):'', reszta=w.slice(j+1).map(low);
      let p=DAT.test(przed)?'dat':AKK.test(przed)?'akk':OBA.test(przed)?'oba':'';
      if(p&&(CZASY.test(n)||przed==='seit'&&i===1||przed==='zu'&&low(w[i-2]||'')==='und'||przed==='aus'&&w.slice(0,i-1).some(x=>/^von$/i.test(x))||/^(ohne|um)$/.test(przed)&&reszta.includes('zu'))) p='';
      /* „ein” bywa końcówką czasownika rozdzielnego („Ich lade am Freitag … ein”) */
      if(d.x==='ein'&&!p&&(CZASY.test(n)||g.size===1&&g.has('p'))) continue;
      /* „das” bez przyimka bywa samodzielnym zaimkiem („Ist das Liebe?”), więc tylko w jasnych układach */
      if(d.x==='das'&&!p&&![...g].some(x=>x==='n')){
        const pocz=i===0&&forma.f.has(low(w[j+1]||'')), dop=i===2&&OSOBY.test(low(w[0]))&&/^(kauf|nehm|nimm|such|trink|ess|isst|les|lies)/.test(low(w[1]))&&!CZASY.test(n);
        if(!pocz&&!dop) continue; }
      const dobre=[...g].filter(x=>pasuje(d,x)&&(!p||wPrzypadku(d,x,p)));
      if(!dobre.length){ const tylko=[...g].map(x=>NAZ[x]).join(' albo ');
        out.push(p&&[...g].some(x=>pasuje(d,x))?`„${przed} ${w[i]} ${n}”: po „${przed}” potrzebny ${p==='dat'?'celownik (Dativ)':p==='akk'?'biernik (Akkusativ)':'biernik albo celownik'}.`:`„${w[i]} ${n}”: zły rodzajnik lub końcówka, ${n} to ${tylko}.`); continue; }
      if(!adj) continue;
      const k=(/(en|em|er|es|e)$/.exec(adj)||[])[1]; if(!k) continue;
      let ok=null;
      if(d.typ==='d') ok=/^(den|dem|des)$/.test(d.x)?['en']:['e','en'];
      else if(d.typ==='e'){ if(/^(en|em|es|er)$/.test(d.k)) ok=['en']; else if(d.k==='e') ok=dobre.includes('p')?['e','en']:['e']; else ok=dobre.flatMap(x=>x==='m'?['er']:x==='n'?['es']:[]); }
      if(ok&&ok.length&&!ok.includes(k)) out.push(`„${w[i]} ${adj} ${n}”: zła końcówka przymiotnika (tu -${[...new Set(ok)].join(' albo -')}).`);
    }
  }

  function szyk(w,pierwsza,forma,out,zalezna){
    const l=w.map(low), os=(i,o)=>forma.f.get(l[i])?.has(o), fin=i=>forma.f.has(l[i])&&/^[a-zäöüß]/.test(i?w[i]:l[i]);
    const czasPodobne=i=>forma.f.has(l[i])||forma.inf.has(l[i])||/^[a-zäöüß]+(en|t|st|te|et)$/.test(w[i])&&!PRZYSL.test(w[i]);
    /* forma czasownika przy zaimku */
    const zla=(z,v)=>out.push(`„${w[z]} ${w[v]}”: ta forma czasownika nie pasuje do „${l[z]}”.`);
    for(let i=0;i<w.length;i++){ if(!OSOBY.test(l[i])||/^(und|oder|noch|sowie|als|wie)$/.test(l[i-1]||'')||/^(und|oder)$/.test(l[i+1]||'')) continue; const o=l[i];
      if(i===0&&w.length>1&&fin(1)&&!os(1,o)&&!(zalezna&&o==='er'&&os(1,'ich'))) zla(0,1);   /* „er sagt, er habe…” */
      else if(o!=='er'&&(i===1||i===2&&!SPOJ.test(l[0])&&!OSOBY.test(l[0]))&&fin(i-1)&&!os(i-1,o)) zla(i,i-1); }
    /* zdanie podrzędne: czasownik na końcu */
    const ost=w.length-1;
    if(SPOJ.test(l[0])&&w.length>3){ let v=0, o='';
      if(/^(ich|du|er|wir|es|man)$/.test(l[1])){ v=2; o=/^(es|man)$/.test(l[1])?'er':l[1]; }
      else if(okr(w[1])&&/^[A-ZÄÖÜ]/.test(w[2]||'')){ v=3; o='er|wir'; }
      /* bez przecinka dalej może już iść zdanie główne („weil er kommt freue ich mich”): wtedy nie oceniamy */
      if(v&&v<ost&&o.split('|').some(x=>os(v,x))&&!czasPodobne(ost)&&!l.slice(v+1).some((x,i)=>forma.f.has(x)&&/^[a-zäöüß]/.test(w[v+1+i])||OSOBY.test(x)&&!/^(als|wie)$/.test(l[v+i]))) out.push(`Po „${l[0]}” czasownik idzie na koniec: „${w[v]}” przenieś za „${w[ost]}”.`);
      return; }
    /* okolicznik na początku, potem od razu czasownik */
    const przod=/^(heute|morgen|gestern|jetzt|dann|danach|deshalb|leider|manchmal)$/.test(l[0])?1:l[0]==='am'&&/^(wochenende|abend|morgen|\S+tag|mittwoch)$/.test(l[1]||'')?2:0;
    if(przod&&OSOBY.test(l[przod]||'')&&w[przod+1]&&os(przod+1,l[przod])) out.push(`Czasownik ma być drugi: „${w.slice(0,przod).join(' ')} ${w[przod+1]} ${l[przod]}…”.`);
    /* „Ich jeden Tag Kaffee trinke” */
    if(pierwsza&&OSOBY.test(l[0])&&w.length>3&&(okr(w[1])||/^[A-ZÄÖÜ]/.test(w[1])||/^(jeden|jede|heute|morgen|gern|gerne)$/.test(l[1]))&&os(ost,l[0])&&!l.slice(1,ost).some((x,k)=>forma.f.has(w[k+1])||/^(und|oder|der|die|das|den)$/.test(x)&&!/^[A-ZÄÖÜ]/.test(w[k+2]||'')))
      out.push(`Czasownik ma być drugi: „${w[0]} ${w[ost]} …”.`);
    /* czasownik modalny: bezokolicznik na końcu */
    if(l.slice(0,3).some(x=>/^(kann|kannst|können|muss|musst|müssen|will|willst|wollen|darf|darfst|dürfen|soll|sollst|sollen|möchte|möchtest|möchten)$/.test(x))){
      const m=l.findIndex(x=>/^(kann|kannst|können|muss|musst|müssen|will|willst|wollen|darf|darfst|dürfen|soll|sollst|sollen|möchte|möchtest|möchten)$/.test(x));
      const k=l.findIndex((x,i)=>i>m&&forma.inf.has(w[i])&&w[i]!=='sein');
      const po=k>0&&k<ost?w.slice(k+1):[];
      if(po.length&&(po.length===1&&/^[A-ZÄÖÜ]/.test(po[0])||po.length>1&&okr(po[0])&&/^[A-ZÄÖÜ]/.test(po.at(-1)))&&!CZASY.test(po.at(-1))) out.push(`Przy „${l[m]}” bezokolicznik idzie na koniec: „… ${po.join(' ')} ${w[k]}”.`);
    }
  }
  /* brak przecinka przed „weil” nie może ukryć błędu; „damit” w środku to zwykle zaimek, więc nie dzieli */
  const dziel=c=>c.reduce((o,x)=>{ if(SPOJ.test(low(x))&&low(x)!=='damit'&&o.at(-1).length) o.push([]); o.at(-1).push(x); return o; },[[]]);
  return (tekst,dodatkowe=[])=>{
    const forma=czasowniki(dodatkowe), out=[];
    String(tekst).split(/[.!?;]+/).forEach(zd=>{ const zalezna=/\b(sag|mein|erklär|behaupt|bericht)(t|te|en|ten)\b/i.test(zd); zd.split(/[,:–—()„“"]+/).map(c=>c.match(SLOWA)||[]).flatMap(dziel).filter(c=>c.length).forEach((w,k)=>{
      rodzajniki(w,k===0,forma,out); szyk(w,k===0,forma,out,zalezna); }); });
    return [...new Set(out)];
  };
})();
