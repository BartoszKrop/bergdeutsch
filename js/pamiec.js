'use strict';
/* @@PAMIEC: model pamięci FSRS-6 (wzory i parametry: open-spaced-repetition/py-fsrs, MIT). Nie wie nic o języku ani o ekranach.
   Karta w S.srs: s = trwałość (po tylu dniach szansa, że pamiętasz, spada do 90%), d = trudność 1–10, o = kiedy ostatnio było, si = odstęp, przy którym zapisano s
   (nie zgadza się: stary zapis albo inne urządzenie, wtedy s liczy się z odstępu), f = osiągnięta forma pytania (js/formy.js), h = historia odpowiedzi. */
const FSRS=[.212,1.2931,2.3065,8.2956,6.4133,.8334,3.0194,.001,1.8722,.1666,.796,1.4835,.0614,.2629,1.6483,.6014,1.8729,.5425,.0912,.0658,.1542];
const PAM=(()=>{
  const w=FSRS, DEC=-w[20], FAC=Math.pow(.9,1/DEC)-1, gr=(x,a,b)=>Math.max(a,Math.min(b,x)), S0=x=>Math.max(.001,x), d0=g=>w[4]-Math.exp(w[5]*(g-1))+1;
  const szansa=(dni,s)=>Math.pow(1+FAC*Math.max(0,dni)/s,DEC);          /* ile z 1 zostaje po tylu dniach */
  const dniDo=(s,cel)=>s/FAC*(Math.pow(cel,1/DEC)-1);                    /* po ilu dniach szansa spadnie do celu */
  /* oceny jak w FSRS: 1 nie wiem, 2 trudne, 3 dobrze, 4 łatwe */
  const start=g=>({s:S0(w[g-1]),d:gr(d0(g),1,10)});
  const trudnosc=(d,g)=>gr(w[7]*d0(4)+(1-w[7])*(d+(10-d)*-w[6]*(g-3)/9),1,10);
  function trwalosc(s,d,dni,g){
    if(dni<1){ let x=Math.exp(w[17]*(g-3+w[18]))*Math.pow(s,-w[19]); if(g>1) x=Math.max(1,x); return S0(s*x); }
    const r=szansa(dni,s);
    if(g===1) return S0(Math.min(w[11]*Math.pow(d,-w[12])*(Math.pow(s+1,w[13])-1)*Math.exp((1-r)*w[14]),s/Math.exp(w[17]*w[18])));
    return S0(s*(1+Math.exp(w[8])*(11-d)*Math.pow(s,-w[9])*(Math.exp((1-r)*w[10])-1)*(g===2?w[15]:1)*(g===4?w[16]:1)));
  }
  return {szansa,dniDo,start,trudnosc,trwalosc};
})();

/* cel: przy powtórce masz pamiętać 9 słówek na 10. Wyżej = dużo więcej powtórek, niżej = więcej uczenia się od nowa */
const CEL_PAMIECI=.9, MAX_ODSTEP=365;
/* numer dnia; dzień zaczyna się o 3:00, jak terminy powtórek */
const nrDnia=t=>{ const d=new Date(t-108e5); return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); };
/* pamięć karty; bez zapisu FSRS (stara karta, rozpoznanie, historia) bierze się z dawnego odstępu, paska i liczby błędów */
function pamiecZ(c){
  if(typeof c.s==='number'&&c.si===c.ivl) return {s:c.s,d:c.d,o:c.o};
  const p=typeof c.p==='number'&&c.pi===c.ivl?Math.pow(1.049,c.p):0;
  return {s:c.ivl<1?Math.max(.5,Math.min(3,p)):p||c.ivl, d:Math.min(9,4+(c.lapses||0)), o:c.ivl<1?c.t||Date.now():c.due-c.ivl*864e5};
}
/* szansa (0–1), że słówko jest w głowie w chwili t */
const pamietaZ=(c,t=Date.now())=>{ const m=pamiecZ(c); return PAM.szansa((t-m.o)/864e5,m.s); };

/* @@DOPASOWANIE: S.pam[dzień] = {n: powtórek po co najmniej dniu, o: dobrych bez podpowiedzi, r: ile % przewidywał model (suma)}.
   Gdy pamiętasz lepiej albo gorzej, niż model przewiduje, wszystkie odstępy wydłużają się albo skracają: przy małej liczbie odpowiedzi prawie wcale, po kilkuset wyraźnie. */
const PAM_DNI=90, PAM_WAGA=300;
function bilansPamieci(dni=PAM_DNI){
  const od=today(new Date(Date.now()-dni*864e5)), x={n:0,o:0,r:0};
  for(const [k,v] of Object.entries(S.pam||{})) if(k>=od) for(const p in x) x[p]+=v[p]||0;
  return x;
}
function mnoznik(){
  const {n,o,r}=bilansPamieci(); if(n<30) return 1;
  const wsp=x=>Math.pow(Math.max(.5,Math.min(.985,x)),-1/FSRS[20])-1; /* „czas” na krzywej zapominania */
  return Math.max(.5,Math.min(2,Math.pow(wsp(r/100/n)/wsp(o/n),n/(n+PAM_WAGA))));
}
const odstepZ=s=>Math.max(1,Math.min(MAX_ODSTEP,PAM.dniDo(s,CEL_PAMIECI)*mnoznik()));

/* odpowiedź na karcie: g 0 nie wiem, 1 trudne, 2 wiem. waga 0–1 = ile ta odpowiedź mówi o pamięci (wybór z czterech mniej niż pisanie z pamięci) */
function zapamietajOdp(c,g,waga){
  const teraz=Date.now(), ocena=g+1;
  if(!c.reps&&!c.ivl&&typeof c.s!=='number'){ const a=PAM.start(g===2?2:ocena), b=PAM.start(ocena); c.s=a.s+(b.s-a.s)*waga; c.d=a.d+(b.d-a.d)*waga; c.o=teraz; return {dni:0,r:1}; }
  const m=pamiecZ(c), dni=Math.max(0,nrDnia(teraz)-nrDnia(m.o)), n=PAM.trwalosc(m.s,m.d,dni,ocena);
  c.s=g?m.s+(n-m.s)*waga:m.s*Math.pow(n/m.s,waga); c.d=m.d+(PAM.trudnosc(m.d,ocena)-m.d)*waga;
  c.o=teraz; delete c.p; delete c.pi;
  return {dni,r:PAM.szansa(dni,m.s),o:m.o};
}
/* historia karty: litera formy (wielka = z podpowiedzią), ocena i dni od poprzedniego razu, np. „w20 l22 F29”. Z tego da się kiedyś policzyć własne parametry modelu. */
const HIST_ILE=24;
const dopiszHistorie=(c,forma,pomoc,g,dni)=>{ const l=forma[0]; c.h=[...(c.h?c.h.split(' '):[]),(pomoc?l.toUpperCase():l)+g+dni].slice(-HIST_ILE).join(' '); };
