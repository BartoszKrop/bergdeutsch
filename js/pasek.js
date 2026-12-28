'use strict';
/* @@PASEK-SLOWKA: jak dobrze znasz słówko, 0–100 (pole p karty w S.srs). Od paska zależy odstęp powtórek i to, jak często słówko wpada do ćwiczeń.
   Zysk zależy od trudności zadania (PKT), strata jest procentowa i rośnie z każdym błędem z rzędu (c.z).
   c.pi = odstęp, przy którym zapisano p: gdy się nie zgadza (stary zapis, inne urządzenie, test na start), pasek liczy się z odstępu. */
const PKT={pisanie:20,fiszka:16,luka:8,trudne:6,zdanie:4,wybor:3,pary:2}, PKT_DZIEN=30, STRATA=.2, PASEK_B=1.049;
/* punkty w fiszkach według formy pytania (js/formy.js) */
const PKT_FORMY={wybor:10,fiszka:16,luka:12,pisanie:20,zdanie:24};
const naPasku=n=>Math.max(0,Math.min(100,n));
const pasekZ=c=>!c?0:typeof c.p==='number'&&c.pi===c.ivl?naPasku(c.p):c.ivl<1?8:naPasku(Math.max(12,Math.log(c.ivl)/Math.log(PASEK_B)));
const znaPkt=id=>Math.round(pasekZ(S.srs[id]));
/* dni do powtórki: 16 pkt to 2 dni, 48 to 10, 80 to 46, 100 to 120; pierwsza dobra odpowiedź po błędzie wraca szybciej */
const odstep=(p,poBledzie)=>Math.max(1,Math.min(120,Math.pow(PASEK_B,p)*(poBledzie?.35:1)));
/* jednego dnia najwyżej PKT_DZIEN punktów: wkuwanie w kółko nie udaje znajomości */
function dolicz(c,n){ const d=today(), byl=c.dd===d?c.dn||0:0, ile=Math.max(0,Math.min(n,PKT_DZIEN-byl)); c.p=naPasku(pasekZ(c)+ile); c.dd=d; c.dn=byl+ile; }
function odejmij(c,waga=1){ c.z=(c.z||0)+1; c.p=pasekZ(c)*(1-Math.min(.6,STRATA*c.z)*waga); if(c.dd!==today()){ c.dd=today(); c.dn=0; } }
/* ćwiczenie obok fiszek: rusza pasek słówka, które już jest w nauce; błąd waży połowę i ściąga powtórkę najpóźniej na jutro */
function punkt(id,ok,ile=PKT.wybor){
  const c=S.srs[id]; if(!c) return;
  if(ok) dolicz(c,ile); else { odejmij(c,.5); c.due=Math.min(c.due,new Date().setHours(3,0,0,0)+DAY); }
  c.pi=c.ivl; blizniaki(BY_ID[id]).forEach(x=>S.srs[x.id]={...c}); save();
}
/* „Wiem” obok „Nie wiem”: pominięcie słówka, które jest oczywiste albo zbędne. Pasek skacze do ZNAM, więc wraca po ok. półtora miesiąca,
   a przy kolejnym pominięciu jeszcze później. Nie liczy się do celu dnia ani punktów. */
const ZNAM=80;
function znamJuz(id){
  const c=S.srs[id]||{ivl:0,ease:2.4,reps:0,lapses:0,p:0,pi:0}, p=pasekZ(c);
  c.p=p<ZNAM?ZNAM:naPasku(p+10); c.z=0; c.ivl=c.pi=odstep(c.p); c.reps++; c.due=new Date().setHours(3,0,0,0)+Math.round(c.ivl*(.9+Math.random()*.2))*DAY;
  S.srs[id]=c; blizniaki(BY_ID[id]).forEach(x=>S.srs[x.id]={...c}); save(); emit('rated',id,2);
}
/* synonim zamiast szukanego słówka: pasek bez zmian, powtórka jutro */
function jutro(id){
  const c=S.srs[id]||{ivl:0,ease:2.4,reps:0,lapses:0,p:0,pi:0}; c.reps++; c.due=new Date().setHours(3,0,0,0)+DAY;
  S.srs[id]=c; blizniaki(BY_ID[id]).forEach(x=>S.srs[x.id]={...c}); save(); emit('rated',id,1);
}
/* całe zdanie dobrze: po trochu dla każdego słówka z nauki, które w nim było */
function punktyZdania(de){ const ids=new Set((String(de).match(/[A-Za-zÄÖÜäöüß]+/g)||[]).map(f=>lookup(f)?.id).filter(id=>id&&S.srs[id])); ids.forEach(id=>punkt(id,true,PKT.zdanie)); }
/* szansa, że słówko z nauki wpadnie do ćwiczenia: im pełniejszy pasek, tym rzadziej; dziś już było = cztery razy rzadziej */
const szansa=w=>{ const c=S.srs[w.id], p=pasekZ(c); return (p<25?1:p<40?.6:p<60?.3:p<80?.12:.05)*(c?.dd===today()?.25:1); };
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
