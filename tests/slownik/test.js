/* Jakość słownika: node tests/slownik/test.js [stroj|kontrola] [-v] [--plik=swieze]. Zlicza trafność pierwszej podpowiedzi i pierwszej trójki. */
const fs=require('fs'), vm=require('vm'), path=require('path'), R=path.resolve(__dirname,'../..'), czytaj=f=>fs.readFileSync(path.join(R,f),'utf8');
const c={console}; c.window=c; vm.createContext(c);
const pliki=[...czytaj('index.html').matchAll(/src="(data\/[^"?]+\.js)/g)].map(m=>m[1]).sort((a,b)=>(b==='data/vocab1.js')-(a==='data/vocab1.js')); /* wszystkie dane jak w apce: część talii powstaje z innych plików */
vm.runInContext(pliki.map(czytaj).join('\n;')+'\n;'+czytaj('js/paczka.js')+'\n;globalThis.P=PACZKA;globalThis.V=VOCAB;',c);
const D='data/slownik/', t0=performance.now();
c.P.wczytaj({hasla:czytaj(D+'hasla.txt'),pl:czytaj(D+'pl.txt'),formy:czytaj(D+'formy.txt'),formyPl:czytaj(D+'formy-pl.txt')}); const t1=performance.now();
if(!process.argv.includes('--bez-talii')) c.P.talie(c.V.flatMap(d=>d.text.trim().split('\n').map(l=>l.split('|')).map(([a,pl])=>({de:a.split('~')[0],plural:a.split('~')[1]||'',pl}))));
const low=s=>s.toLowerCase(), nr=/stroj|kontrola/.exec(process.argv.slice(2).join(' '))?.[0]; let dz='', i=0; const w={}, zle=[]; let ms=0, n=0, a1=0, a3=0, polskie=0, polskieOk=0;
for(const l of czytaj('tests/slownik/'+(/--plik=(\w+)/.exec(process.argv.join(' '))?.[1]||'przypadki')+'.txt').split('\n')){ if(l.startsWith('##')){ dz=l.slice(3); continue; } if(!l||l[0]==='#') continue; i++;
  if(nr&&(nr==='kontrola')!==(i%2===0)) continue;
  const [q,de,pl]=l.split('|'), ma=de.split('/').map(low), s=performance.now(), r=c.P.szukaj(q); ms+=performance.now()-s; n++;
  const ok1=!!r[0]&&ma.includes(low(r[0].de)), ok3=r.slice(0,3).some(x=>ma.includes(low(x.de))); w[dz]??=[0,0,0]; w[dz][0]++; if(ok1){ w[dz][1]++; a1++; } if(ok3){ w[dz][2]++; a3++; }
  const traf=r.find(x=>ma.includes(low(x.de))); let okp=true; if(pl&&traf){ polskie++; okp=pl.split('/').some(p=>low(traf.pl).includes(p)); if(okp) polskieOk++; }
  if(!ok1||!okp) zle.push(`${dz} | ${q} → ${r.slice(0,4).map(x=>x.de+' ('+(x.pl||x.opis)+')').join('; ')||'nic'}   [ma być ${de}${pl?' = '+pl:''}]`); }
for(const [k,[a,b,d]] of Object.entries(w)) console.log(k.padEnd(20),`pierwsza ${b}/${a}`.padEnd(18),`trójka ${d}/${a}`);
console.log(`RAZEM ${nr||'wszystko'}: pierwsza ${a1}/${n} (${Math.round(100*a1/n)}%), trójka ${a3}/${n} (${Math.round(100*a3/n)}%), polskie znaczenie ${polskieOk}/${polskie}; wczytanie ${Math.round(t1-t0)} ms, szukanie śr. ${(ms/n).toFixed(1)} ms`);
if(process.argv.includes('-v')) console.log(zle.join('\n'));
const prog=+(/--prog=(\d+)/.exec(process.argv.join(' '))||[])[1]; if(prog&&(100*a1/n<prog)) process.exit(1);
