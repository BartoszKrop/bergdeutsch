'use strict';
/* @@FORMA-PYTANIA: w jakiej formie fiszki pytają o słówko (wybór, fiszka, luka, pisanie, całe zdanie) zależy od paska 0–100 (js/pasek.js).
   Same funkcje bez rysowania; ekrany są w js/views/fiszki.js. */
const FORMY=['wybor','luka','fiszka','pisanie']; /* od najłatwiejszej: luka ma polskie podpowiedzi */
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
/* ten sam stan karty daje zawsze tę samą formę */
function formaPytania(w){
  const c=S.srs[w.id], p=pasekZ(c);
  const poziom=Math.max(0,(!c||p<10?0:p<25?1:p<65?2:3)-(c?.z||0));
  if(poziom===3&&p>=80&&!c.z&&c.reps%2===0&&zdanieDoTlum(w)) return 'zdanie';
  const f=FORMY[poziom];
  if(f==='luka'&&!lukaZ(w)) return 'fiszka';
  if(f==='wybor'&&!opcjeWyboru(w,true)) return 'fiszka';
  return f;
}
