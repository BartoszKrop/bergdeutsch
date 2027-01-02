'use strict';
/* @@PACZKA: słownik w apce (data/slownik/*, budowa: tools/slownik/build.py, projekt: docs/SLOWNIK.md). Sam silnik, bez sieci i bez ekranu:
   PACZKA.wczytaj({hasla,pl,formy,formyPl}); PACZKA.talie([{de,pl,plural}]) dokłada słówka z apki, które mają pierwszeństwo.
   PACZKA.szukaj('zamek') → wyniki od najlepszego: {de:'das Schloss', title, art, plural, pos, zn:[{pl:[],syn:[]}], pl:'zamek, pałac', opis, jak, typ, lang}
     typ: haslo | forma | zlozenie | literowka | talia;  lang: w jakim języku wpisano;  jak: z czego (forma, para aspektowa, poprawka);  pewne: false = tylko domysł.
   PACZKA.podpowiedz('zam') → to samo dla niedokończonego słowa (wpis = pełne polskie słowo).
   PACZKA_GOTOWA() na końcu pliku pobiera dane i zwraca true albo false. Testy jakości: tests/slownik/ (node tests/slownik/test.js). */
const PACZKA=(()=>{
  const ART={m:'der',f:'die',n:'das',p:'die'}, low=s=>s.toLowerCase();
  const bezUml=s=>!/[äöüß]/i.test(s)?low(s):low(s).replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss');
  const PLZ={ą:'a',ć:'c',ę:'e',ł:'l',ń:'n',ó:'o',ś:'s',ź:'z',ż:'z'}, bezOg=s=>!/[ąćęłńóśźż]/i.test(s)?low(s):low(s).replace(/[ąćęłńóśźż]/g,c=>PLZ[c]);
  const PRZEDR=/^(ab|an|auf|aus|bei|ein|fest|her|hin|los|mit|nach|vor|weg|weiter|zu|zurück|zusammen|um|durch|über|unter|statt|teil|fern|frei|hoch|kennen|raus|rein|runter|rauf|vorbei)$/;
  let H=null, DE=new Map(), FOLD=new Map(), PL=new Map(), PLFOLD=new Map(), FPLFOLD=new Map(), FORMY=new Map(), FORMYPL=new Map(), POSORT=[], PLSORT=[], TDE=new Map(), TPL=new Map(), WDE=new Map(), WPL=new Map();
  const dodaj=(m,k,v)=>{ const a=m.get(k); if(a) a.push(v); else m.set(k,[v]); };
  function* linie(t){ for(let i=0,n=0;i<t.length;){ let k=t.indexOf('\n',i); if(k<0) k=t.length; if(k>i) yield t.slice(i,k); i=k+1; } }
  /* wczytywanie idzie krokami (yield co KROK wierszy): wczytaj() robi wszystko naraz (testy), wczytajPorcjami() oddaje sterowanie co kilka milisekund.
     Najpierw to, bez czego nie ma odpowiedzi; reszta (literówki, podpowiedzi) powstaje potem w tle albo od razu, gdy ktoś jej potrzebuje: dokoncz(). */
  const KROK=150; let leniwe=null, HF=[], HM, HL, PF=[], PP=[], PM, PLL;
  function* podstawa({hasla,pl,formy,formyPl}){
    const h_=[], de=new Map(), p_=new Map(), f_=new Map(), fp=new Map(); let n=0;
    for(const l of linie(hasla)){ const [w,pos,g,mn,f,zn]=l.split('|'), goly=w.replace(/^sich /,''), h={w,goly,pos,g,mn:mn==='='?w:mn,f:+f/10,zn}; h_.push(h); dodaj(de,low(goly),h); if(++n%KROK===0) yield; }
    for(const l of linie(pl)){ const [p,f,z,d]=l.split('|'), x={p,f:+f/10,z,de:d}, k=low(p), y=p_.get(k); if(!y) p_.set(k,x); else if(y.p!==k&&p===k){ x.wl=y; p_.set(k,x); } else if(y.p===k&&p!==k) y.wl??=x; else if(y.f<x.f) p_.set(k,x); if(++n%KROK===0) yield; }
    for(const [t,m] of [[formy,f_],[formyPl,fp]]) for(const l of linie(t)){ const i=l.indexOf('|'); m.set(l.slice(0,i),l.slice(i+1)); if(++n%KROK===0) yield; }
    H=h_; DE=de; PL=p_; FORMY=f_; FORMYPL=fp; leniwe=reszta(pl);
  }
  /* litery słowa jako bity: słowa różniące się o n liter mają najwyżej n obcych bitów w każdą stronę */
  const bity=s=>{ let m=0; for(let i=0;i<s.length;i++){ const c=s.charCodeAt(i)-97; m|=1<<(c>=0&&c<26?c:26+(s.charCodeAt(i)%5)); } return m; };
  const ile=m=>{ m-=m>>>1&0x55555555; m=(m&0x33333333)+(m>>>2&0x33333333); return ((m+(m>>>4)&0xf0f0f0f)*0x1010101)>>>24; };
  /* sortowanie w grupach po dwóch pierwszych literach, żeby żaden krok nie był długi */
  function* posortuj(a){ const g=new Map(); let n=0; for(const x of a){ const k=x[0].slice(0,2), l=g.get(k); if(l) l.push(x); else g.set(k,[x]); if(++n%2000===0) yield; }
    const o=[]; for(const k of [...g.keys()].sort()){ const l=g.get(k).sort((a,b)=>a[0]<b[0]?-1:1); for(const x of l) o.push(x); yield; } return o; }
  function* reszta(pl){
    const fold=new Map(), plf=new Map(), hf=[], pf=[], pp=[], ps=[], pls=[]; let n=0;
    for(const h of H){ const k=bezUml(h.goly), l=low(h.goly); if(k!==l||/ss/.test(k)) dodaj(fold,k,h); if(h.f>=2) hf.push([k,h]); ps.push([l,h]); if(++n%KROK===0) yield; }
    for(const l of linie(pl)){ const p=l.slice(0,l.indexOf('|')), b=bezOg(p); if(b!==low(p)){ const [,f,z,de]=l.split('|'); dodaj(plf,b,{p,f:+f/10,z,de}); } if(++n%KROK===0) yield; }
    for(const x of PL.values()){ if(x.f>=2.5){ pp.push(x); pf.push(bezOg(x.p)); } pls.push([bezOg(x.p),x]); if(++n%KROK===0) yield; }
    /* formy bez ogonków: ksiazke → książkę */
    const ff=new Map(); for(const k of FORMYPL.keys()){ const b=bezOg(k); if(b!==k&&!FORMYPL.has(b)&&!PL.has(b)&&!ff.has(b)) ff.set(b,k); if(++n%KROK===0) yield; }
    const hm=new Int32Array(hf.length), hl=new Uint8Array(hf.length), pm=new Int32Array(pf.length), pll=new Uint8Array(pf.length);
    for(let i=0;i<hf.length;i++){ hm[i]=bity(hf[i][0]); hl[i]=Math.min(255,hf[i][0].length); if(i%2000===0) yield; } for(let i=0;i<pf.length;i++){ pm[i]=bity(pf[i]); pll[i]=Math.min(255,pf[i].length); if(i%2000===0) yield; }
    const a=yield* posortuj(ps), b=yield* posortuj(pls);
    FOLD=fold; PLFOLD=plf; FPLFOLD=ff; HF=hf; HM=hm; HL=hl; PF=pf; PP=pp; PM=pm; PLL=pll; POSORT=a; PLSORT=b;
  }
  const doKonca=g=>{ while(!g.next().done); };
  const dokoncz=()=>{ if(leniwe){ const g=leniwe; leniwe=null; doKonca(g); } };
  const wczytaj=d=>doKonca(podstawa(d));
  /* oddaje sterowanie co ok. 5 ms, żeby ekran nadążał za palcem */
  const oddech=()=>new Promise(ok=>{ const c=new MessageChannel(); c.port1.onmessage=()=>{ c.port1.close(); ok(); }; c.port2.postMessage(0); });
  async function porcjami(g,wazny=()=>true){ for(let t=performance.now();wazny();){ if(g.next().done) return; if(performance.now()-t>5){ await oddech(); t=performance.now(); } } }
  const wczytajPorcjami=d=>porcjami(podstawa(d));
  const wczytajReszte=async()=>{ const g=leniwe; if(!g) return; await porcjami(g,()=>leniwe===g); if(leniwe===g) leniwe=null; };
  /* słówka z talii apki: sprawdzone ręcznie, więc wygrywają */
  function* krokiTalii(ws){ TDE=new Map(); TPL=new Map(); let n=0; for(const w of ws){ if(++n%KROK===0) yield; if(!w.de||!w.pl) continue; const m=/^(der|die|das) (.+)$/.exec(w.de), goly=(m?m[2]:w.de).replace(/^sich /,'');
      const x={de:w.de,goly,art:m?m[1]:'',mn:w.plural||'',pl:w.pl}; if(!TDE.has(low(goly))) TDE.set(low(goly),x); const zaw=/\(/.test(w.pl)?new Set((w.pl.match(/[^,;/(]+(?=\s*\()/g)||[]).map(p=>low(p).trim())):null; /* „rak (na but)”: znaczenie zawężone, nie wygrywa z rakiem */
      znacz(w.pl).forEach(p=>dodaj(TPL,p,zaw?.has(p)?{...x,zaw:1}:x)); } }
  /* wspólne uzupełnienia (js/wspolne.js): [{k,src,w:{de,pl,plural,pos,syn,ex}}]. Tylko gdy słowa nie ma w taliach ani w paczce; ręczne poprawia znaczenie tego samego hasła. */
  function wspolne(l){ WDE=new Map(); WPL=new Map(); for(const {src,w} of l){ const m=/^(der|die|das) (.+)$/i.exec(w.de), goly=(m?m[2]:w.de).replace(/^sich /,''), pl=znacz(w.pl), x={goly,art:m?low(m[1]):'',src,pl,
      r:{de:w.de,title:goly,art:m?low(m[1]):'',plural:w.plural,pos:w.pos,zn:[{pl,syn:w.syn}],pl:w.pl,ex:w.ex,opis:'',jak:'',typ:'haslo',lang:'de',f:2.5,pewne:true,talia:false,wsp:true}};
      dodaj(WDE,low(goly),x); pl.forEach(p=>dodaj(WPL,p,x)); } }
  /* czy hasło jest w taliach albo w paczce */
  const zna=de=>{ const k=low(de).replace(/^(der|die|das|sich) /,''); return TDE.has(k)||DE.has(k); };
  const talie=ws=>doKonca(krokiTalii(ws)), taliePorcjami=ws=>porcjami(krokiTalii(ws));
  const znacz=pl=>low(pl).replace(/\([^)]*\)/g,'').split(/[,;/]/).map(x=>x.trim()).filter(Boolean);
  const znaczenia=h=>h.zn.split(';').map(z=>{ const [a,b]=z.split('='); return {pl:a.split(','),syn:b?b.split(','):[]}; });
  /* do pokazania i zapisania: pierwsze słowo z każdego znaczenia, najwyżej trzy; przy jednym znaczeniu dwa słowa */
  function krotko(zn){ const o=[]; const daj=x=>{ if(x&&!o.includes(x)&&o.length<3) o.push(x); }; if(zn.length===1) zn[0].pl.slice(0,2).forEach(daj); else { zn.slice(0,3).forEach(z=>daj(z.pl[0])); if(o.length<2) zn.slice(0,2).forEach(z=>daj(z.pl[1])); } return o.join(', '); }
  function wynik(h,d={}){ const zn=znaczenia(h), t=TDE.get(low(h.goly)), art=h.pos==='n'?ART[h.g]||'':''; const zTalii=t&&(!!t.art===(h.pos==='n')), popr=!zTalii&&(WDE.get(low(h.goly))||[]).find(x=>x.src==='reczne'&&!!x.art===(h.pos==='n'));
    if(popr) zn.unshift(popr.r.zn[0]);
    return {de:zTalii?t.de:(art?art+' ':'')+h.w,title:h.goly,art,plural:h.g==='p'?'':zTalii&&t.mn||h.mn,pos:h.pos,zn,pl:zTalii?t.pl:popr?popr.r.pl:krotko(zn),opis:'',jak:'',typ:'haslo',lang:'de',f:h.f,pewne:true,talia:!!zTalii,...d}; }
  const zTali=(t,d={})=>({de:t.de,title:t.goly,art:t.art,plural:t.mn,pos:t.art?'n':/en$|ln$|rn$/.test(t.goly)?'v':'o',zn:[{pl:znacz(t.pl),syn:[]}],pl:t.pl,opis:'',jak:'',typ:'talia',lang:'de',f:4,pewne:true,talia:true,...d});
  const klucz=x=>low(x.de);
  /* bez powtórek; dawna pisownia bez rodzaju (Schloß) odpada, gdy na liście jest dzisiejsza (das Schloss) */
  const bez=(l,n=8)=>{ const o=[], s=new Set(), dzis=new Set(l.filter(x=>x.art).map(x=>low(x.title))); for(const x of l){ const k=klucz(x); if(s.has(k)||(x.pos==='n'&&!x.art&&/ß/.test(x.title)&&dzis.has(low(x.title).replace(/ß/g,'ss')))) continue; s.add(k); o.push(x); } return o.slice(0,n); };

  /* ---------- niemieckie wejście ---------- */
  const KONC=/(sten|ste|stes|ster|stem|eren|eres|erer|erem|ere|en|er|es|em|e|st|er)$/;
  function przymiotnik(w){ const o=[], m=/^(.{3,}(?:er|el|en))(?:e[nrsm]?)$/.exec(w); if(m) for(const h of DE.get(m[1])||[]) if(h.pos==='a') o.push(h); /* leckeren → lecker */ let r=w; for(let i=0;i<2;i++){ const n=r.replace(KONC,''); if(n===r||n.length<3) break; r=n; for(const k of [r,r+'e',r.replace(/([^aeiouäöü])([lr])$/,'$1e$2'),bezUml(r)]) for(const h of DE.get(k)||[]) if(h.pos!=='n'&&h.pos!=='v'&&!o.includes(h)) o.push(h); } return o; }
  function niemieckie(q){
    const m=/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)\s+(.+)$/i.exec(q), sich=/^sich\s+(.+)$/i.exec(q), w=(m?m[2]:sich?sich[1]:q).trim(), k=low(w), duze=/^[A-ZÄÖÜ]/.test(w)||!!m, out=[];
    const has=DE.get(k)||[], form=(FORMY.get(k)||'').split(',').filter(Boolean).flatMap(x=>(DE.get(low(x))||[]).filter(h=>h.goly===x)), pr=has.length?[]:przymiotnik(k);
    /* „schönen”, „süßen”: częsty przymiotnik wygrywa z rzadkim czasownikiem, przy podobnej częstości zostaje na drugim miejscu */
    if(has.length&&!duze&&!sich&&k.endsWith('en')&&has.every(h=>h.pos==='v')) for(const h of DE.get(k.slice(0,-2))||[]) if(h.pos==='a'){ const v=Math.max(...has.map(x=>x.f)); out.push([wynik(h,{typ:'forma',jak:w}),v+(h.f-v>=.5?8:4)]); }
    has.forEach(h=>out.push([wynik(h),h.f+4+(h.goly===w?1:0)+(duze===(h.pos==='n')?2.5:0)]));
    form.forEach(h=>out.push([wynik(h,{typ:'forma',jak:w}),h.f+2+(duze===(h.pos==='n')?2:0)]));
    pr.forEach(h=>out.push([wynik(h,{typ:'forma',jak:w}),h.f+1.5+(duze?0:1)]));
    const t=TDE.get(k); if(t&&!has.some(h=>!!t.art===(h.pos==='n'))) out.push([zTali(t),9]);
    if(!has.length&&!t) for(const x of WDE.get(k)||[]) out.push([{...x.r},6]);
    if(!out.length){ const s=k.split(' '); if(s.length===2&&PRZEDR.test(s[1])){ const b=(FORMY.get(s[0])||s[0]+(s[0].endsWith('e')?'n':'en')).split(','); for(const x of b){ const v=(DE.get(s[1]+low(x))||[])[0]; if(v) out.push([wynik(v,{typ:'forma',jak:w}),5]); else { const tt=TDE.get(s[1]+low(x)); if(tt) out.push([zTali(tt,{typ:'forma',jak:w}),5]); } } } }
    /* przy podanym rodzajniku liczą się tylko rzeczowniki, jeśli jakiś pasuje */
    const rz=m?out.filter(([x])=>x.art):[]; return (rz.length?rz:out).sort((a,b)=>b[1]-a[1]).map(([x,s])=>({...x,p:s}));
  }
  /* złożenie: rodzajnik i liczba mnoga ostatniego członu, znaczenie jako domysł z obu części */
  function zlozenie(q){ const w=q.replace(/^(der|die|das)\s+/i,''), k=low(w); if(!/^[a-zäöüß-]{6,}$/.test(k)) return [];
    const rz=x=>(DE.get(x)||[]).find(h=>h.pos==='n'&&h.g)||(FORMY.get(x)||'').split(',').map(y=>(DE.get(low(y))||[]).find(h=>h.pos==='n'&&h.g&&h.goly===y)).find(Boolean);
    let best=null; for(let i=3;i<=k.length-3;i++){ const b=k.slice(i), a=k.slice(0,i); if(b.length<3) break; const hb=rz(b); if(!hb||hb.f<2.5) continue;
      const ha=[a,a.replace(/(es|en|s|n|e|-)$/,''),a+'e',a+'en'].map(x=>(DE.get(x)||[])[0]).find(h=>h&&h.goly.length>2&&h.f>=2); if(!ha) continue; const s=Math.min(ha.f,hb.f)+hb.goly.length*.15; if(!best||s>best.s) best={ha,hb,a,b,s}; }
    if(!best) return []; if(best.s<3.2||/^[a-z]/.test(w)&&k.length<9) return []; const {ha,hb,a}=best, cap=s=>s[0].toUpperCase()+s.slice(1), lp=low(hb.goly)===best.b, t=cap(a+low(hb.goly)), za=znaczenia(ha)[0].pl[0], zb=znaczenia(hb)[0].pl[0];
    return [{de:ART[hb.g]+' '+t,title:t,art:ART[hb.g],plural:hb.mn&&hb.g!=='p'?cap(a+low(hb.mn)):'',pos:'n',zn:[],pl:'',opis:`${ha.goly} (${za}) + ${hb.goly} (${zb})`,jak:lp?'':w,typ:'zlozenie',lang:'de',f:1,pewne:false,talia:false,p:3}]; }

  /* ---------- polskie wejście ---------- */
  const odpowiedniki=x=>x.de.split(';').map(d=>{ const [w,opis='']=d.split('~'), g=w.replace(/^sich /,''); return [(DE.get(low(g))||[]).find(h=>h.goly===g),opis]; }).filter(([h])=>h);
  /* „nadzieja” i „Nadzieja” (imię), „brzeg” i „Brzeg” (miasto): najpierw słowo pospolite; nazwa własna, gdy po niemiecku jest
     wyraźnie częstsza (Ren), przy wielkiej literze wystarczy podobna częstość (Katar), albo gdy to mieszkanka (Polka, Amerykanka) */
  function kolejnosc(x,duza){ const a=odpowiedniki(x); if(!x.wl) return a; const b=odpowiedniki(x.wl); if(!a.length||!b.length) return [...a,...b]; const [p]=a[0], [n]=b[0];
    return n.f-p.f>=(duza?-.3:1)&&(duza||n.g||n.f>=4.5)||/innen$/.test(n.mn)&&!/innen$/.test(p.mn)?[...b,...a]:[...a,...b]; }
  function polskie(q){
    const k=low(q).trim(), sie=/ się$/.test(k), out=[]; let x=PL.get(k), jak='';
    if(!x&&FORMYPL.has(k)){ x=PL.get(FORMYPL.get(k)); jak=FORMYPL.get(k); }
    if(!x&&!TPL.has(k)&&sie){ const b=k.replace(/ się$/,''); x=PL.get(b)||PL.get(FORMYPL.get(b)); if(x) jak=x.p; }
    if(!x&&!sie&&!TPL.has(k)&&PL.has(k+' się')){ x=PL.get(k+' się'); jak=x.p; }
    (TPL.get(k)||TPL.get(jak)||[]).forEach((t,i)=>{ if(t.zaw&&x&&x.de.split(/[;~]/).includes(t.goly)) return; const h=(DE.get(low(t.goly))||[]).find(h=>!!t.art===(h.pos==='n')); out.push([h?wynik(h,{lang:'pl',de:t.de,pl:t.pl,talia:true}):zTali(t,{lang:'pl'}),t.zaw&&x?8:9-i*.1+(h?h.f*.3:0)]); });
    if(x) kolejnosc(x,/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(q)).forEach(([h,opis],i)=>out.push([wynik(h,{lang:'pl',opis,jak:jak||x.z}),8.8-i*.6]));
    for(const y of WPL.get(k)||[]) if(!zna(y.goly)) out.push([{...y.r,lang:'pl'},4]);
    return out.sort((a,b)=>b[1]-a[1]).map(([y,s])=>({...y,p:s,plf:x?x.f:4}));
  }
  /* ---------- literówki: brak umlautu lub ogonka, potem jedna–dwie litery ---------- */
  function odl(a,b,max){ if(Math.abs(a.length-b.length)>max) return 9; let p2=null, p1=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){ const c=[i]; let mn=i; for(let j=1;j<=b.length;j++){ let v=Math.min(p1[j]+1,c[j-1]+1,p1[j-1]+(a[i-1]===b[j-1]?0:1)); if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,p2[j-2]+1); c[j]=v; if(v<mn) mn=v; } if(mn>max) return 9; p2=p1; p1=c; } return p1[b.length]; }
  function literowki(q,polski){
    const w=q.replace(/^(der|die|das|sich)\s+/i,''), out=[]; if(w.length<4||/\s/.test(w.replace(/ się$/,''))) return [];
    const max=w.length<5?1:2, kd=bezUml(w), kp=bezOg(w);
    dokoncz();
    const blisko=(m,l,mm,ll,n)=>{ const d=l-ll; return d<=n&&d>=-n&&ile(m&~mm)<=n&&ile(mm&~m)<=n; };
    if(!polski){ const m=bity(kd), l=kd.length, z=/^[A-ZÄÖÜ]/.test(w); for(let i=0;i<HF.length;i++){ if(!blisko(m,l,HM[i],HL[i],max)) continue; const [f,h]=HF[i], d=odl(kd,f,max); if(d<=max) out.push([()=>wynik(h,{typ:'literowka',jak:w,pewne:false}),h.f-d*3+(f[0]===kd[0]?1.5:0)+(z===(h.pos==='n')?1:0)]); } }
    { const m=bity(kp), l=kp.length; for(let i=0;i<PF.length;i++){ if(!blisko(m,l,PM[i],PLL[i],1)) continue; const f=PF[i], d=odl(kp,f,1); if(d<=1){ const x=PP[i]; out.push([()=>{ const y=polskie(x.p)[0]; return y&&{...y,typ:'literowka',jak:x.p,pewne:false}; },x.f-d*3+(polski?2:0)-1+(f[0]===kp[0]?1.5:0)]); } } }
    out.sort((a,b)=>b[1]-a[1]); const o=[]; for(const [f,s] of out){ const y=f(); if(y) o.push({...y,p:s}); if(o.length===5) break; } return o;
  }
  /* formy('gehen') → funkcja: czy słowo z tekstu (ging, gegangen) należy do tego hasła; rozstrzyga najlepszy odczyt, więc „schönen” to schön, nie schönen */
  function formy(goly,rzecz){ const k=low(goly), t=TDE.get(k), mn=low(t&&t.mn||(DE.get(k)||[]).find(h=>!!rzecz===(h.pos==='n'))?.mn||''), r0=low(rdzen3(k));
    return s=>{ const x=low(s); if(rzecz&&!/^[A-ZÄÖÜ]/.test(s)) return false; if(x===k||rzecz&&x===mn) return true;
      const f=FORMY.get(x); if(f?!f.split(',').includes(goly):!x.startsWith(r0)&&bezUml(x).slice(0,3)!==bezUml(r0)) return false; if(!f&&rzecz) return false;
      const b=niemieckie(rzecz?s:x)[0]; return !!b&&low(b.title)===k&&(b.pos==='n')===!!rzecz; }; }
  const rdzen3=s=>s.slice(0,3);
  /* rodzaje rzeczownika w tej właśnie formie (m, f, n, p = mnoga); null = to forma odmieniona, której nie umiemy ocenić */
  function rzecz(t){ const k=low(t), s=new Set();
    for(const h of DE.get(k)||[]) if(h.pos==='n'&&h.goly===t){ if(h.g) s.add(h.g); if(h.mn===t) s.add('p'); }
    for(const x of (FORMY.get(k)||'').split(',').filter(x=>x&&x!==t)) for(const h of DE.get(low(x))||[]) if(h.pos==='n'&&h.goly===x){ if(h.mn===t||h.mn+'n'===t){ s.add('p'); if(h.g==='m'&&(t===x+'n'||t===x+'en')) s.add('m'); /* dem Kunden */ } else if(!s.size) return null; }
    return [...s]; }
  /* czy to (odmieniony) przymiotnik */
  const przym=t=>{ const k=low(t); return [k,k.replace(/(en|em|er|es|e)$/,'')].some((x,i)=>(!i||x!==k)&&(DE.get(x)||[]).some(h=>h.pos==='a')); };
  const OGON=/[ąćęłńóśźż]/i;
  /* @@BEZ-OGONKOW: „naprawde” to to samo co „naprawdę”, „ksiazke” to „książkę”; pewne trafienie, nie literówka */
  function bezOgonkow(q){ if(OGON.test(q)) return []; const k=low(q), l=PLFOLD.get(k)||[], f=l.length?null:FPLFOLD.get(k);
    return (f?[{p:f}]:l).flatMap(x=>polskie(x.p).slice(0,4).map((y,i)=>({...y,typ:'haslo',jak:f?y.jak:x.p,p:(x.f??3)-i*.5}))).sort((a,b)=>b.p-a.p); }
  function szukaj(q,tylkoPewne){
    q=String(q||'').trim().slice(0,80).replace(/[.,!?;:]+$/,'').replace(/\s+/g,' '); if(q.length<2) return [];
    /* bez paczki odpowiadają tylko wspólne uzupełnienia, resztę sprawdza sieć */
    if(!H) return [...(WDE.get(low(q).replace(/^(der|die|das|sich) /,''))||[]).map(x=>({...x.r})),...(WPL.get(low(q))||[]).map(x=>({...x.r,lang:'pl'}))];
    const ogon=OGON.test(q), nd=ogon?[]:niemieckie(q), pl=polskie(q);
    /* szwajcarskie „ss”: Strasse to Straße, nie odmieniony Strass */
    if(nd.length&&nd[0].typ==='forma'&&/ss/.test(q)){ dokoncz(); const k=low(q).replace(/^(der|die|das|sich) /,''), h=(FOLD.get(bezUml(k))||[]).filter(h=>low(h.goly).replace(/ß/g,'ss')===k&&h.f>nd[0].f+1).sort((a,b)=>b.f-a.f)[0]; if(h) nd.unshift(wynik(h)); }
    if(nd.length||pl.length){
      /* rzadkie trafienie bywa literówką częstego słowa (interesant, a miało być interessant): bliskie częste słowo dokładamy na drugie miejsce */
      const blisko=x=>!tylkoPewne&&x[0].f<3&&(x[0].plf??0)<3.2?literowki(q,ogon).filter(y=>y.f>=3.8&&y.p>3).slice(0,2):[];
      if(!nd.length) return bez([pl[0],...blisko(pl),...pl.slice(1),...bezOgonkow(q)]); if(!pl.length) return bez([nd[0],...blisko(nd),...nd.slice(1),...bezOgonkow(q)]);
      /* to samo słowo w obu językach (los, most, stok): duża litera, rodzajnik i częstość decydują, drugie zostaje na liście */
      const imie=nd[0].pos==='n'&&!nd[0].art&&!nd[0].plural; /* „udo” to nie Udo */
      const de1=/^[A-ZÄÖÜ]/.test(q)||!imie&&(/^(der|die|das|sich) /i.test(q)||nd[0].typ!=='forma'&&nd[0].f+(nd[0].pos==='n'?-.7:.7)>=pl[0].plf); /* rzeczownik małą literą rzadziej jest niemiecki (most) */
      return bez([...(de1?[...nd.slice(0,3),...pl]:[...pl.slice(0,3),...nd]),...bezOgonkow(q)]);
    }
    if(tylkoPewne){ const [x]=bezOgonkow(q); return x&&!FOLD.has(bezUml(q))?bezOgonkow(q):[]; }
    dokoncz();
    const k=q.replace(/^(der|die|das|sich)\s+/i,''), um=ogon?[]:(FOLD.get(bezUml(k))||[]).map(h=>[wynik(h,{typ:'literowka',jak:k}),h.f+(/^[A-ZÄÖÜ]/.test(k)===(h.pos==='n')?1:0)]), og=bezOgonkow(k).map(x=>[x,x.p]);
    if(um.length||og.length) return bez([...um,...og].sort((a,b)=>b[1]-a[1]).map(([x,s])=>({...x,p:s})));
    const z=ogon?[]:zlozenie(q), l=literowki(q,ogon), blisko=l.filter(x=>odl(bezUml(k),bezUml(x.lang==='pl'?x.jak:x.title),1)<=1);
    return bez([...blisko,...z,...l]);
  }
  /* ---------- w trakcie pisania: najczęstsze słowa zaczynające się tak samo ---------- */
  function zakres(t,p){ let a=0,b=t.length; while(a<b){ const m=(a+b)>>1; if(t[m][0]<p) a=m+1; else b=m; } const o=[]; while(a<t.length&&t[a][0].startsWith(p)&&o.length<1500) o.push(t[a++][1]); return o; }
  function podpowiedz(q,n=6){
    q=String(q||'').trimStart(); const k=low(q).replace(/^(der|die|das|sich)\s+/,''); if(!H||k.trim().length<2) return [];
    dokoncz(); const pelne=szukaj(q,true).slice(0,3), duze=/^[A-ZÄÖÜ]/.test(q);
    const de=OGON.test(q)?[]:zakres(POSORT,k).map(h=>[()=>wynik(h),h.f+(TDE.has(low(h.goly))?1.2:0)+(duze&&h.pos==='n'?1.5:0)]);
    /* po polsku bez różnicy między ogonkami; wpisane ogonki i całe słowo tylko podnoszą wynik; zwrot („zamiast tego”) stoi za pojedynczymi słowami */
    const kb=bezOg(k).trimEnd(), og=OGON.test(q), pl=duze&&de.length?[]:zakres(PLSORT,kb).map(x=>[()=>{ const y=polskie(x.p)[0]; return y&&{...y,wpis:x.p}; },x.f+(TPL.has(low(x.p))?1.2:0)+(og&&low(x.p).startsWith(k)?2:0)+(bezOg(x.p)===kb?2.5:0)-(x.p.includes(' ')&&!kb.includes(' ')?1.5:0)]);
    /* pierwsze polskie słowo z kilkoma znaczeniami (zamek) pokazuje do trzech odpowiedników, reszta po jednym */
    if(pl.length&&!pelne.length){ const x=pl.reduce((a,b)=>b[1]>a[1]?b:a), z=x[0](), l=z?bez(polskie(z.wpis),3):[]; if(new Set(l.map(y=>y.opis).filter(Boolean)).size>1) pl.push(...l.slice(1).map((y,i)=>[()=>({...y,wpis:z.wpis}),x[1]-.01*(i+1)])); }
    if(k.length>2) WDE.forEach(l=>l.forEach(x=>{ if(zna(x.goly)) return; if(low(x.goly).startsWith(k)) de.push([()=>({...x.r}),3]); else { const p=x.pl.find(p=>p.startsWith(k)); if(p) pl.push([()=>({...x.r,lang:'pl',wpis:p}),3]); } }));
    const reszta=[...de,...pl].sort((a,b)=>b[1]-a[1]).slice(0,n*2).map(([f])=>f()).filter(Boolean);
    return bez([...pelne,...reszta],n);
  }
  return {wczytaj,wczytajPorcjami,wczytajReszte,taliePorcjami,oddech,porcjami,rzecz,przym,get pelna(){ return !!H&&!leniwe; },talie,wspolne,zna,formy,szukaj,podpowiedz,krotko,get gotowa(){ return !!H; }};
})();
/* @@PACZKA-SIEC: pobranie danych. Jedna wspólna obietnica; po błędzie następne wywołanie próbuje znowu.
   PACZKA_PELNA(): jest też to, czego trzeba do literówek i podpowiedzi. PACZKA_CZEKAJ() jak PACZKA_GOTOWA, ale najwyżej 4 s od początku pobierania: wolna sieć nie może zatrzymać dodawania.
   Po przebudowie paczki podbij WERSJA_PACZKI (pamięć plików: sw.js, slownik-bergdeutsch). */
const WERSJA_PACZKI='20270101a';
const PACZKA_PLIKI=['hasla','pl','formy','formy-pl'].map(n=>`data/slownik/${n}.txt?w=${WERSJA_PACZKI}`);
let PACZKA_GOTOWA, PACZKA_CZEKAJ, PACZKA_PELNA;
(()=>{
  let trwa=null, od=0;
  const pobierz=u=>fetch(u,{signal:AbortSignal.timeout?.(90000)}).then(r=>{ if(!r.ok) throw new Error('paczka '+r.status); return r.arrayBuffer(); })
    /* kawałkami: całe 1,6 MB naraz to na telefonie zauważalne zacięcie */
    .then(async b=>{ const d=new TextDecoder(), K=2e5; let s=''; for(let i=0;i<b.byteLength;i+=K){ s+=d.decode(new Uint8Array(b,i,Math.min(K,b.byteLength-i)),{stream:true}); await PACZKA.oddech(); } return s+d.decode(); });
  PACZKA_GOTOWA=()=>{
    if(PACZKA.gotowa) return Promise.resolve(true); if(trwa) return trwa; od=Date.now();
    return trwa=Promise.all(PACZKA_PLIKI.map(pobierz)).then(async([hasla,pl,formy,formyPl])=>{ await PACZKA.taliePorcjami(WORDS); await PACZKA.wczytajPorcjami({hasla,pl,formy,formyPl}); PACZKA_PELNA(); return true; }).catch(()=>false).finally(()=>{ trwa=null; });
  };
  /* literówki, podpowiedzi i spis zdań: w tle, zaraz po podstawie */
  let pelna=null; PACZKA_PELNA=()=>pelna||=PACZKA_GOTOWA().then(async ok=>{ if(ok){ await PACZKA.wczytajReszte(); await PACZKA.porcjami(zdanieDo.buduj()); } else pelna=null; return ok; });
  PACZKA_CZEKAJ=()=>{ const p=PACZKA_GOTOWA(); return PACZKA.gotowa?p:Promise.race([p,new Promise(ok=>setTimeout(()=>ok(false),Math.max(0,od+4000-Date.now())))]); };
  /* 8 s po starcie same pliki do pamięci przeglądarki, bez czytania; nie przy oszczędzaniu danych */
  if(typeof document!=='undefined') setTimeout(()=>{ if(PACZKA.gotowa||trwa||navigator.connection?.saveData||!navigator.serviceWorker?.controller) return;
    (window.requestIdleCallback||(f=>f()))(async()=>{ try{ const c=await caches.open('slownik-bergdeutsch'); for(const u of PACZKA_PLIKI) if(!await c.match(u)) await (await fetch(u)).arrayBuffer(); }catch(e){} }); },8000);
})();
