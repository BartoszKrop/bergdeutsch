'use strict';
/* @@ZDANIA: zdanie do własnego słówka z treści apki (przykłady talii, zdania, dialogi): ma polskie tłumaczenie, często też nagranie.
   zdanieDo('der Schlüssel','klucz') → {ex:'Ich habe meinen [Schlüssel] verloren.', expl:'Zgubiłem klucz.'} albo null. Forma w [ ] to luka w ćwiczeniach.
   Potrzebuje wczytanej paczki (formy słów: PACZKA.formy). */
const zdanieDo=(()=>{
  let zd=null, tok=null; /* zdania i spis: słowo → numery zdań; budowane porcjami po wczytaniu paczki (PACZKA_PELNA) albo przy pierwszym użyciu */
  const L='A-Za-zÄÖÜäöüß', SLOWO=new RegExp('['+L+']+(?:-['+L+']+)*','g'), slowa=t=>[...t.matchAll(SLOWO)];
  function* buduj(){
    if(zd) return; const zd_=[], tok_=new Map(), byly=new Set(); let ile=0;
    /* waga źródła: zdania do rozmów i dialogi przed przykładami talii, biznesowe na końcu */
    const add=(de,pl,waga=0)=>{ de=String(de||'').replace(/[\[\]]/g,'').trim(); if(!de||!pl||byly.has(de)||/[{}_]/.test(de)) return; byly.add(de); const n=zd_.push({de,pl,waga})-1; new Set(slowa(de).map(m=>m[0])).forEach(t=>{ const a=tok_.get(t); if(a) a.push(n); else tok_.set(t,[n]); }); };
    const biz=new Set(VOCAB.filter(d=>d.grupa==='sgh').map(d=>d.id));
    for(const x of SENT) add(x.de[0],x.pl,2); yield; for(const d of DLG){ d.lines.forEach(l=>add(l.de,l.pl,2)); yield; }
    for(const w of WORDS){ add(w.ex,w.expl,biz.has(w.deck)?-3:0); if(++ile%60===0) yield; }
    for(const g of [window.GRAMSENT,window.GRAMSENT2,window.GRAMSENT3,window.GRAMSENT4]){ for(const l of (g||'').split('\n')){ const [,de,pl]=l.split('|'); if(/\*\*/.test(de||'')) add(de.replace(/\*\*/g,''),pl,1); /* dział|niemiecki z **celem**|polski; wiersze bez celu to tabelki */ } yield; }
    if(!zd){ zd=zd_; tok=tok_; }
  }
  const rdzen=p=>p.length>5?p.slice(0,-2):p.length>3?p.slice(0,-1):p;
  const zdanie=(de,pl='')=>{
    if(!PACZKA.gotowa) return null; if(!zd) for(const x of buduj());
    const h=goly(de).replace(/^sich /,''), sich=/^sich /.test(de), rzecz=/^(der|die|das) /i.test(de), kand=new Map(); if(h.length<2) return null;
    if(/\s/.test(h)) zd.forEach((z,n)=>{ const i=z.de.toLowerCase().indexOf(h.toLowerCase()); if(i>=0&&!new RegExp('['+L+']').test((z.de[i-1]||' ')+(z.de[i+h.length]||' '))) kand.set(n,[i,h.length]); });
    else { const nalezy=PACZKA.formy(h,rzecz); tok.forEach((lista,t)=>{ if(!nalezy(t)) return; lista.forEach(n=>{ if(kand.has(n)) return; const s=slowa(zd[n].de), m=s.find((m,i)=>m[0]===t&&(rzecz||!/^[A-ZÄÖÜ]/.test(t)||/^[A-ZÄÖÜ]/.test(h)||i===0)); if(m) kand.set(n,[m.index,t.length]); }); }); }
    const znacz=String(pl).toLowerCase().replace(/\([^)]*\)/g,'').split(/[,;/ ]+/).filter(x=>x.length>2&&x!=='się').map(rdzen);
    let best=null; kand.forEach(([i,dl],n)=>{ const z=zd[n], ile=slowa(z.de).length, p=z.pl.toLowerCase();
      /* tylko krótkie zdania: długie na fiszce nikt nie czyta */
      if(ile<3||ile>11||z.de.length>70) return; const s=z.waga+(ile>=4&&ile<=12?4:0)-Math.abs(ile-7)*.15+(/^[„"]?[A-ZÄÖÜ].*[.!?]["“]?$/.test(z.de)?3:0)+(znacz.some(x=>p.includes(x))?5:0)+(sich&&/\b(sich|mich|dich|uns|euch)\b/.test(z.de)?1:0);
      if(!best||s>best.s) best={s,ex:z.de.slice(0,i)+'['+z.de.slice(i,i+dl)+']'+z.de.slice(i+dl),expl:z.pl}; });
    return best&&{ex:best.ex,expl:best.expl};
  };
  zdanie.buduj=buduj; return zdanie;
})();
