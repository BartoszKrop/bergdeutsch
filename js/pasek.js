'use strict';
/* @@PASEK-SLOWKA: jak dobrze znasz słówko, 0–100. Pasek to trwałość pamięci (s w js/pamiec.js) na skali logarytmicznej: 3 dni to 23, 10 dni 48, 30 dni 71, 120 dni 100.
   Od niego zależy, jak często słówko wpada do ćwiczeń. Terminy powtórek liczy model pamięci, nie pasek. */
/* waga odpowiedzi 0–1: ile mówi o pamięci. Wybór z kilku da się zgadnąć, luka ma zdanie do pomocy, reszta jest z głowy. PKT: ćwiczenia obok fiszek, WAGA_FORMY: fiszki */
const PKT={pisanie:1,luka:.8,zdanie:.3,wybor:.3,pary:.2}, WAGA_FORMY={wybor:.5,luka:.8,fiszka:1,pisanie:1,zdanie:1}, WAGA_POMOCY=.5, PASEK_B=1.049;
const naPasku=n=>Math.max(0,Math.min(100,n));
const pasekZ=c=>{ if(!c) return 0; const s=pamiecZ(c).s; return s<1?8:naPasku(Math.max(12,Math.log(s)/Math.log(PASEK_B))); };
const znaPkt=id=>Math.round(pasekZ(S.srs[id]));
const nowaKarta=()=>({ivl:0,ease:2.4,reps:0,lapses:0});
/* termin za tyle dni od chwili t, o 3:00; od 7 dni ±10%, żeby słówka z jednego dnia nie wracały wszystkie naraz */
const termin=(dni,t=Date.now())=>{ let n=Math.round(dni); if(n>=7) n=Math.round(n*(.9+Math.random()*.2)); return new Date(t).setHours(3,0,0,0)+n*DAY; };
const zapiszKarte=(id,c)=>{ S.srs[id]=c; blizniaki(BY_ID[id]).forEach(x=>S.srs[x.id]={...c}); };
/* ćwiczenie obok fiszek: rusza słówko, które już jest w nauce, w części równej wadze. Dobra odpowiedź może odsunąć powtórkę, błąd waży połowę i ściąga ją najpóźniej na jutro.
   Ćwiczenie w kółko jednego dnia prawie nic nie daje: model widzi, że od poprzedniego razu nie minął czas. */
function punkt(id,ok,waga=PKT.wybor){
  const c=S.srs[id]; if(!c) return; const bylo=pamiecZ(c).o;
  zapamietajOdp(c,ok?2:0,ok?waga:.5);
  if(ok){ c.o=bylo+(c.o-bylo)*waga; if(c.ivl>=1){ const dni=odstepZ(c.s), due=termin(dni,c.o); if(due>c.due){ c.due=due; c.ivl=dni; } } }
  else { c.z=(c.z||0)+1; c.due=Math.min(c.due,new Date().setHours(3,0,0,0)+DAY); }
  c.si=c.ivl; zapiszKarte(id,c); save();
}
/* @@ZNAM-JUZ: „Wiem” obok „Nie wiem”: pominięcie słówka, które jest oczywiste albo zbędne. Apka nie wierzy na słowo: wraca po ok. tygodniu do napisania
   i dopiero potem znika na dłużej. Kolejne pominięcie liczy się jak pół dobrej odpowiedzi. Bez celu dnia i punktów. */
function znamJuz(id){
  const c=S.srs[id]||nowaKarta(), m=c.reps||c.ivl?pamiecZ(c):{s:0}, latwe=PAM.start(4);
  if(m.s<latwe.s){ const byla=!!c.reps, dni=byla?Math.max(0,nrDnia(Date.now())-nrDnia(m.o)):0; c.s=latwe.s; c.d=byla?m.d:latwe.d; c.o=Date.now(); delete c.p; delete c.pi; dopiszHistorie(c,'nauka',false,3,dni); }
  else dopiszHistorie(c,'nauka',false,3,zapamietajOdp(c,2,.5).dni);
  c.z=0; c.f=Math.max(c.f??0,3); c.ivl=c.si=odstepZ(c.s); c.reps++; c.due=termin(c.ivl);
  zapiszKarte(id,c); save(); emit('rated',id,2);
}
/* synonim zamiast szukanego słówka: pasek bez zmian, powtórka jutro */
function jutro(id){
  const c=S.srs[id]||nowaKarta(); c.reps++; c.due=new Date().setHours(3,0,0,0)+DAY;
  zapiszKarte(id,c); save(); emit('rated',id,1);
}
/* całe zdanie dobrze: po trochu dla każdego słówka z nauki, które w nim było */
function punktyZdania(de){ const ids=new Set((String(de).match(/[A-Za-zÄÖÜäöüß]+/g)||[]).map(f=>lookup(f)?.id).filter(id=>id&&S.srs[id])); ids.forEach(id=>punkt(id,true,PKT.zdanie)); }
/* szansa, że słówko z nauki wpadnie do ćwiczenia: im pełniejszy pasek, tym rzadziej; dziś już było = cztery razy rzadziej */
const szansa=w=>{ const c=S.srs[w.id], p=pasekZ(c); return (p<25?1:p<40?.6:p<60?.3:p<80?.12:.05)*(c&&nrDnia(pamiecZ(c).o)===nrDnia(Date.now())?.25:1); };
/* losowa kolejność z wagami */
const wazone=(l,f=szansa)=>l.map(w=>[Math.pow(Math.random(),1/Math.max(.001,f(w))),w]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
/* n słówek do ćwiczenia: ile znanych, zależy od tego, ile z nich naprawdę wymaga powtórki; reszta nowe */
function dobierz(pula,n){
  const zn=pula.filter(w=>S.srs[w.id]), nowe=wazone(pula.filter(w=>!S.srs[w.id]),w=>w.deck==='my'||w.starred?6:w.core?2:1);
  const ile=Math.min(Math.round(n*.6),Math.floor(zn.reduce((s,w)=>s+szansa(w),0)/3+Math.random())), z=wazone(zn);
  return shuffle([...z.slice(0,ile),...nowe,...z.slice(ile)].slice(0,n));
}
/* pod słówkiem sam cienki pasek, bez liczby; dotknięcie pokazuje procent na 2 sekundy */
const pasekHTML=id=>{ const n=znaPkt(id); return `<button type="button" class="znasz" aria-label="${n?`Znasz w ${n}%`:'Nowe słówko'}"><i><b style="width:${n}%"></b></i><small aria-hidden="true">${n?n+'%':'nowe'}</small></button>`; };
document.addEventListener('click',e=>{ const z=e.target.closest?.('.znasz'); if(!z) return; clearTimeout(z._t); if(z.classList.toggle('widac')) z._t=setTimeout(()=>z.classList.remove('widac'),2000); });
