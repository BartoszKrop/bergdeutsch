'use strict';
/* @@FORMA-PYTANIA: w jakiej formie fiszki pytają o słówko (wybór, fiszka, luka, pisanie, całe zdanie) zależy od tego, co już się udało (pole f karty).
   Każda dobra odpowiedź bez podpowiedzi przenosi o jedną formę wyżej, błąd o jedną niżej. Same funkcje bez rysowania; ekrany są w js/views/fiszki.js. */
const FORMY=['wybor','luka','fiszka','pisanie']; /* 0–3 od najłatwiejszej: rozpoznanie, wpisanie z pomocą zdania, przypomnienie bez pomocy, napisanie bez pomocy; 4 = na zmianę całe zdanie i pisanie */
/* karty sprzed pola f: poziom z paska, minus świeże błędy */
const poziomFormy=c=>{ if(!c) return 0; if(typeof c.f==='number') return c.f; if(!c.reps&&!c.ivl) return 0; const p=typeof c.p==='number'&&c.pi===c.ivl?c.p:pasekZ(c); return Math.max(0,(p<10?0:p<22?1:p<34?2:p<80?3:4)-(c.z||0)); };
/* luka: dokładnie jeden fragment [..] w przykładzie, tłumaczenie i coś poza samą luką */
function lukaZ(w){
  const cz=String(w.ex||'').split(/\[([^\]]+)\]/); if(cz.length!==3||!w.expl) return null;
  const [przed,odp,po]=cz; return /[A-Za-zÄÖÜäöüß]/.test(przed+po)?{przed,odp,po}:null;
}
function zdanieDoTlum(w){
  const l=lukaZ(w); if(!l) return null;
  const de=l.przed+l.odp+l.po, n=tokens(de).length;
  return n>=3&&n<=9?{pl:w.expl,de,slowo:l.odp}:null;
}
/* 4 odpowiedzi z dobrą: błędne najpierw z tej samej talii i części mowy, potem z tej samej części mowy, potem dowolne */
function opcjeWyboru(w,naNiem){
  const pole=naNiem?'de':'pl', lo=s=>String(s).trim().toLowerCase(), z=new Set(znaczenia(w.pl)), p=posOf(w.de);
  const inne=allWords().filter(x=>x.de&&x.pl&&inPile(x)&&lo(x.de)!==lo(w.de)&&lo(x.pl)!==lo(w.pl)&&!znaczenia(x.pl).some(m=>z.has(m)));
  const grupy=[[],[],[]]; inne.forEach(x=>grupy[posOf(x.de)!==p?2:x.deck===w.deck?0:1].push(x));
  const opcje=[w[pole]], byly=new Set([lo(w[pole])]);
  for(const g of grupy) for(const x of shuffle(g)){
    if(opcje.length===4) return shuffle(opcje);
    if(!byly.has(lo(x[pole]))){ byly.add(lo(x[pole])); opcje.push(x[pole]); }
  }
  return opcje.length===4?shuffle(opcje):null;
}
/* formy wybrane w „Jak się uczyć” (S.formy); dawne „same fiszki” (S.bezPisania) to wszystkie wyłączone */
const FORMY_DO_WYBORU=['wybor','luka','pisanie','zdanie'];
const formyWlaczone=()=>S.formy||Object.fromEntries(FORMY_DO_WYBORU.map(k=>[k,!S.bezPisania]));
/* ten sam stan karty daje zawsze tę samą formę; wyłączona forma to zwykła fiszka */
function formaPytania(w){
  const c=S.srs[w.id], poziom=poziomFormy(c), tak=formyWlaczone();
  if(poziom>3&&tak.zdanie&&c.reps%2===0&&zdanieDoTlum(w)) return 'zdanie';
  const f=FORMY[Math.min(3,poziom)];
  if(f!=='fiszka'&&!tak[f]) return 'fiszka';
  if(f==='luka'&&!lukaZ(w)) return 'fiszka';
  if(f==='wybor'&&!opcjeWyboru(w,true)) return 'fiszka';
  return f;
}

/* @@PODPOWIEDZ: najpierw pierwsza litera, potem zdanie z luką. Rodzajnik i „sich” się pomija: „d” przy der Schnee nic nie mówi */
const pierwszaLitera=de=>(String(de).replace(/^(der|die|das|sich) /,'').match(/[A-Za-zÄÖÜäöüß]/)||[''])[0];
/* kolejne podpowiedzi (HTML) dla formy; pusta lista = nie ma czego podpowiedzieć */
function podpowiedzi(w,forma,naNiem=true){
  const l=lukaZ(w), zdanie=l?`<span lang="de">${esc(l.przed)}<span class="gap">_____</span>${esc(l.po)}</span>`:'';
  if(!naNiem) return w.ex?[`<span lang="de">${esc(w.ex.replace(/[\[\]]/g,''))}</span>`]:[]; /* pytanie o polskie znaczenie: pomaga przykład po niemiecku */
  const lit=pierwszaLitera(forma==='luka'?l.odp:w.de), a=lit?`Zaczyna się na <span class="lit" lang="de">${esc(lit)}</span>`:'';
  return (forma==='luka'?[a]:[a,zdanie]).filter(Boolean);
}
/* polskie słowo pasuje też do innego słówka z nauki na inną literę: bez litery nie wiadomo, o które chodzi, więc widać ją od razu i bez utraty punktów */
function dwuznaczne(w){
  const z=new Set(znaczenia(w.pl)), lit=pierwszaLitera(w.de).toLowerCase();
  return !!lit&&allWords().some(x=>x.de&&x.id!==w.id&&inPile(x)&&norm(x.de)!==norm(w.de)&&pierwszaLitera(x.de).toLowerCase()!==lit&&znaczenia(x.pl).some(m=>z.has(m)));
}
