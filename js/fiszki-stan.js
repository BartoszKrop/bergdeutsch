'use strict';
/* przerwane fiszki wracają w tym samym miejscu */
// @@FISZKI-STAN: runda w localStorage: tylko dziś, ta osoba, ten tryb i to samo źródło (powtórki, nowe, temat)
const FISZKI_KEY='bergdeutsch.fiszki';
const fiszkiKlucz=src=>[ME?.id,S.mode,src,src==='due'?S.dueN:src==='new'?[S.newN,S.focus]:''].join('|');
function fiszkiPrzerwane(){ try{ const x=JSON.parse(localStorage.getItem(FISZKI_KEY)); return x?.day===today()?x.runy||{}:{}; }catch(e){ return {}; } }
/* stan=null usuwa zapis (runda skończona albo jeszcze nic nie zrobione) */
function fiszkiZapisz(src,stan){
  const runy=fiszkiPrzerwane(), k=fiszkiKlucz(src), id=l=>l.map(w=>w.id);
  if(stan) runy[k]={...stan,t:Date.now(),q:id(stan.q),reszta:id(stan.reszta),zle:id(stan.zle),missed:id(stan.missed),drugie:id(stan.drugie)};
  else delete runy[k];
  try{ localStorage.setItem(FISZKI_KEY,JSON.stringify({day:today(),runy})); }catch(e){}
}
function fiszkiWczytaj(src){
  const x=fiszkiPrzerwane()[fiszkiKlucz(src)]; if(!x) return null;
  const slowa=new Map([...allWords(),...(src.includes(':')?deckWords(src):[])].map(w=>[w.id,w]));
  /* słówka ocenione od tamtej pory gdzie indziej (inny temat, gra, drugie urządzenie) już nie czekają */
  const czeka=id=>slowa.has(id)&&!(S.srs[id]?.t>x.t), lista=l=>l.map(i=>slowa.get(i)).filter(Boolean);
  const q=lista(x.q.filter((id,k)=>k<x.i?slowa.has(id):czeka(id))), reszta=lista(x.reszta.filter(czeka));
  const ubylo=x.q.length-q.length+x.reszta.length-reszta.length;
  const stan={...x,q,reszta,zle:lista(x.zle),missed:lista(x.missed),drugie:lista(x.drugie),i:Math.min(x.i,q.length),total:x.total-ubylo,ileWRundzie:x.ileWRundzie-(x.q.length-q.length)};
  return stan.i<q.length||reszta.length||stan.zle.length||stan.drugie.length?stan:null;
}
