'use strict';
/* kolejność nowych słówek i Trening dnia (sesja) */
/* ====== kolejność nowych słówek: najpierw najbardziej przydatne ====== */
const PRIORITY=['my','biz-tematy','biz-firma','biz-rynek','biz-marketing','biz-finanse','biz-koniunktura','biz-handel','biz-praca','biz-polityka','start','zwroty','rede','fehler','alltag','essen','verkehr','verben','pytania','liczby','ski','berge'];
function newQueue(n){
  const rank=w=>{const i=PRIORITY.indexOf(w.deck); return i<0?99:i;};
  let pool=newWords().filter(w=>w.de&&w.pl);
  if(S.focus&&pool.some(w=>w.deck===S.focus)) pool=pool.filter(w=>w.deck===S.focus||w.deck==='my');
  // przeplatamy talie, żeby nie uczyć się 20 słów z jednej kategorii naraz
  const by={}; pool.sort((a,b)=>rank(a)-rank(b)).forEach(w=>(by[w.deck]??=[]).push(w));
  /* własne słówka mają pierwszeństwo: do 7 z 10 nowych, reszta z talii */
  const out=(by.my||[]).splice(0,Math.ceil(n*.7)), groups=Object.values(by);
  for(let i=0; out.length<n && groups.some(g=>g[i]); i++) for(const g of groups.slice(0,8)) if(g[i]&&out.length<n) out.push(g[i]);
  return out;
}

// @@SESSION: Trening dnia: planSteps, startSession, sessionBar (wróć / pomiń / zakończ)
/* ====== prowadzona sesja ====== */
const SES_KEY='bergdeutsch.ses';
function planSteps(mins){
  const d=DLG[new Date().getDate()%DLG.length].id, typy=['szyk','rodzaj','luki','trenn',...(wolno('sluch')?['sluch','liczby']:[])], ex=typy[new Date().getDay()%typy.length];
  const steps=[];
  if(dueWords().length) steps.push(['fiszki/due','Powtórki']);
  if(S.noweDzien!==today()) steps.push(['fiszki/new','Nowe słówka']); /* zrobione z kafelka albo wieczorem */
  if(mins>=15) steps.push(['tlumacz/mix','Tłumaczenia']);
  steps.push([ex==='liczby'?'liczby':ex==='sluch'?'dyktando':'cwicz/'+ex,'Ćwiczenie']);
  if(mins>=20) steps.push(['dialogi/'+d,'Dialog']);
  if(mins>=40) steps.push(['sym','Symulacja rozmowy'],...(wolno('mowa')?[['mowienie','Mówienie']]:[]));
  return steps;
}
/* trening przeżywa odświeżenie i zamknięcie apki przez telefon (localStorage, tylko dziś i tylko ta osoba).
   k = odpowiedzi w bieżącym etapie, nowe = przerobione w nim słówka, fin = etap skończony, pom = numery pominiętych */
let SES=null, wznow=0;
try{ const x=JSON.parse(localStorage.getItem(SES_KEY)); if(Array.isArray(x?.steps)&&x.steps[x.i]&&x&&x.who===ME?.id&&x.day===today()){ x.steps.forEach(s=>{ if(s[0]==='cwicz/sluch') s[0]='dyktando'; }); SES=x; wznow=x.k||0; } }catch(e){}
function keepSession(){ try{ SES?localStorage.setItem(SES_KEY,JSON.stringify(SES)):localStorage.removeItem(SES_KEY); }catch(e){} }
function startSession(mins){ SES={who:ME?.id,day:today(),steps:planSteps(mins),i:0,xp0:S.xp,miss:[],fewNew:dueWords().length>60}; wznow=0; keepSession(); go(SES.steps[0][0]); }
function resumeSession(){ if(SES.fin) return sessionNext(); wznow=SES.k||0; go(SES.steps[SES.i][0]); }
/* czy otwarty ekran to bieżący etap, a nie wycieczka w bok w trakcie treningu */
/* fiszki liczą się całym adresem: „nowe” z kafelka nie może zaliczyć etapu powtórek */
const wEtapie=()=>{ const seg=h=>{ const x=h.replace(/^#?\/?/,'').split('/'); return x[0]==='fiszki'?x.join('/'):x[0]; }; return !!SES&&seg(location.hash)===seg(SES.steps[SES.i][0]); };
/* ile odpowiedzi etapu już było przed odświeżeniem albo wyjściem; bierze się raz */
const odKtorego=ile=>{ const n=wEtapie()?wznow:0; wznow=0; return n>0&&n<ile?n:0; };
['answer','pomin'].forEach(z=>on(z,()=>{ if(wEtapie()&&!SES.fin){ SES.k=(SES.k||0)+1; keepSession(); } }));
on('rated',id=>{ if(wEtapie()&&!SES.fin){ SES.nowe=[...new Set([...(SES.nowe||[]),id])]; keepSession(); } });
/* dzisiejsze nowe są przerobione: etap „Nowe słówka”, który dopiero czeka, odpada z trwającego treningu */
function noweZrobione(){
  S.noweDzien=today(); save(); if(!SES) return;
  SES.steps=SES.steps.filter((s,i)=>i<=SES.i||s[0]!=='fiszki/new'); keepSession();
}
function endSession(){ SES=null; keepSession(); }
function sessionNext(){
  if(!SES) return go('start');
  SES.i++; SES.k=0; wznow=0; delete SES.nowe; delete SES.fin; keepSession();
  if(SES.i>=SES.steps.length){ const {xp0=S.xp,miss=[]}=SES; S.zdobyte=today(); save(); endSession(); $('#sbar')?.remove();
    view.innerHTML=finish('Trening zrobiony',`<p>Seria: ${ileCzego(streak(),['dzień','dni','dni'])}. Dziś: ${S.days[today()]||0} odpowiedzi.</p><p class="gain">+${S.xp-xp0} pkt</p>`,
      `<div class="row center"><a class="btn primary" href="#/start">Na start</a>${S.tests[today()]?'':'<a class="btn" href="#/test">Test dnia</a>'}</div>`)+missedList(miss.slice(0,12));
    window.scrollTo(0,0); return; }
  go(SES.steps[SES.i][0]);
}
on('missed',list=>{ if(SES){ SES.miss=[...(SES.miss||[]),...list].filter((x,i,a)=>a.findIndex(y=>y.de===x.de)===i); keepSession(); } });
on('done',()=>{
  if(!SES) return; const w=wEtapie(), r=$('#view .card .row'); if(w){ SES.fin=1; keepSession(); }
  if(r){ r.innerHTML=`<button class="btn primary" id="snext">${w?(SES.i+1<SES.steps.length?'Następny etap →':'Zakończ trening →'):'Wróć do treningu →'}</button>`; $('#snext').onclick=w?sessionNext:resumeSession; }
});
function sessionBar(){
  $('#sbar')?.remove(); $('#view .exstep')?.remove(); if(!SES || !$('#view .ph')) return;
  const away=!wEtapie();
  const ex=$('#view .ph.exh'), n=SES.steps.length;
  if(ex){ /* w ćwiczeniu z serią nie ma drugiego paska: trening siedzi w menu „…” nagłówka */
    if(!$('.exmenu',ex)) $('.exrow',ex).insertAdjacentHTML('beforeend',exMenu(''));
    $('.exmenu>div',ex).insertAdjacentHTML('afterbegin',`<div id="sbar" class="smenu"><small>Trening ${SES.i+1}/${n}: ${SES.steps[SES.i][1]}</small>${away?'<button class="mini" id="sback">wróć do etapu</button>':''}<button class="mini" id="sskip">pomiń etap</button><button class="mini" id="squit">zakończ trening</button></div>`);
  } else {
    /* jedna linia także przy 320 px: nazwa etapu, „pomiń”, reszta pod „…” */
  view.insertAdjacentHTML('afterbegin',`<div id="sbar" class="sbar"><span class="sname">${SES.i+1}/${SES.steps.length} ${SES.steps[SES.i][1]}</span><button class="mini" id="sskip">pomiń</button><details class="menu-more"><summary class="mini" aria-label="Więcej opcji treningu">…</summary><div>${away?'<button class="mini" id="sback">wróć do etapu</button>':''}<button class="mini" id="squit">zakończ trening</button></div></details></div>`);
  }
  if(away) $('#sback').onclick=resumeSession;
  $('#sskip').onclick=()=>{ if(!SES.fin) (SES.pom||=[]).push(SES.i); sessionNext(); }; $('#squit').onclick=()=>{ endSession(); $('#sbar').remove(); $('#view .exstep')?.remove();
    const m=$('#view .exmenu'); if(m&&!ARKUSZ&&!$('div',m).children.length) m.remove(); };
}
