'use strict';
/* podstawa: $, esc, haki on/emit, treść, stan S, migracje, stosy, powtórki SRS, seria */
/* ---------- pomocnicze ---------- */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const today = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const lines = t => t.trim().split('\n').map(l=>l.split('|'));

/* ---------- haki: pliki dopinają się do zdarzeń zamiast podmieniać funkcje ---------- */
const HOOKS={};
function on(event,f){ (HOOKS[event] ||= []).push(f); }
function emit(event,...args){ (HOOKS[event]||[]).forEach(f=>f(...args)); }

/* ---------- treść ---------- */
const WORDS = [], BY_ID = {};
/* @@WSPOLNE-KARTY: to samo słówko w drugiej talii ma to samo id, więc jeden postęp; ALIAS = dawne id → wspólne.
   Wyjątek: słowa o innym znaczeniu w drugiej talii. */
const ALIAS = {}, OSOBNE = new Set(['kurzfristig','die Abgabe','aufsteigen','belegen','aufnehmen']), PIERWSZE = {};
VOCAB.forEach(deck => lines(deck.text).forEach(([de,pl,ex,expl]) => {
  const [head,plural] = de.split('~');
  const w = {id:deck.id+':'+head, deck:deck.id, de:head, plural:plural||'', pl, ex:ex||'', expl:expl||''};
  const p=OSOBNE.has(head)?null:PIERWSZE[head]; if(p){ ALIAS[w.id]=p.id; w.id=p.id; } else PIERWSZE[head]=w;
  WORDS.push(w); BY_ID[w.id] ||= w;
}));
const SENT = [];
SENTENCES.forEach(g => lines(g.text).forEach(([pl,de,hint]) =>
  SENT.push({id:'s:'+pl, set:g.id, level:g.level, pl, de:de.split('##'), hint:hint||''})));
const DLG = DIALOGS.map(d => ({...d, lines:lines(d.text).map(([who,de,pl])=>({who,de,pl}))}));
const SLANGS = lines(SLANG).map(([de,pl,ex,tag])=>({de,pl,ex,tag}));

/* ---------- zapis postępów ---------- */
const KEY=PKEY||'bergdeutsch.guest';
const DEFAULT = {srs:{}, custom:[], folders:[], days:{}, goal:30, rate:0.9, theme:'light', checks:{}, gaps:[], mistakes:[]};
// @@STATE: S = stan profilu (srs, days, goal, mode...), save() zapisuje do localStorage
let S;
try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY)||'{}')); }
catch(e) { S = structuredClone(DEFAULT); }
let storageOk = true;
/* @@ZAPIS: zapisane = to, co ta karta ostatnio widziała w pamięci; gdy w międzyczasie zapisała inna karta, oba stany są łączone jak przy chmurze */
let zapisane = null; try{ zapisane=localStorage.getItem(KEY); }catch(e){}
function zapisz(){ const t=JSON.stringify(S); localStorage.setItem(KEY,t); zapisane=t; }
function save(){ if(!PKEY) return;
  try{ const teraz=localStorage.getItem(KEY); if(teraz&&zapisane&&teraz!==zapisane) podmien(CHMURA.polacz(JSON.parse(zapisane),JSON.parse(JSON.stringify(S)),JSON.parse(teraz))); }catch(e){}
  try{ zapisz(); storageOk=true; }catch(e){ storageOk=false; }
  if(window.pasekPamieci) pasekPamieci(); emit('save'); }
/* stan S na nowy, w miejscu: te same obiekty własnych słówek */
function podmien(m){
  const stare=new Map((S.custom||[]).map(w=>[w.id,w]));
  m={...m,custom:(m.custom||[]).map(w=>{ const o=stare.get(w.id); if(!o) return w; Object.keys(o).forEach(k=>delete o[k]); return Object.assign(o,w); })};
  Object.keys(S).forEach(k=>{ if(!(k in m)) delete S[k]; });
  Object.assign(S,m);
  const teraz=new Set(S.custom.map(w=>w.id));
  stare.forEach((w,id)=>{ if(!teraz.has(id)) delete BY_ID[id]; });
  S.custom.forEach(w=>{ if(!stare.has(w.id)) indexWord(w); BY_ID[w.id]=w; });
}

/* ---------- migracje zapisu: każda zmiana struktury S idzie tędy ---------- */
const SAVE_V=12;
function migrate(S){
  if((S.v||0)<1){
    /* seria liczy tylko dni, w których zrobiony był cel dzienny (S.met) */
    S.met ||= {};
    for(const [d,n] of Object.entries(S.days)) if(n>=S.goal) S.met[d]=1;
    S.freeze ??= 1; S.frozen ||= {}; S.xpd ||= {}; S.st ||= {}; S.stars ||= {}; S.sound ??= false;
    S.xp ??= Object.values(S.days).reduce((a,b)=>a+b,0);
    S.rating ??= 800; S.hist ||= {}; S.tests ||= {}; S.decayed ||= today();
  }
  S.sesLen ??= 20;
  if((S.v||0)<3) S.biz ??= {d:{},ok:{},intro:{}};
  if((S.v||0)<4) S.story ??= {done:{},tone:{},notes:[]};
  if((S.v||0)<5){ S.pron ??= {}; S.voice ??= ''; S.autoRate ??= true; }
  if((S.v||0)<6 && S.theme==='auto') S.theme='light';
  if((S.v||0)<7) S.mode ??= '';   // '' = jeszcze nie wybrano, 'ogolny' albo 'sgh'
  /* wcześniej każdy profil miał odliczanie do Liechtensteinu; zostaje tam, gdzie już było, nowe profile zaczynają bez */
  if((S.v||0)<8&&S.v) S.trip ??= {n:'do Liechtensteinu',m:'w Liechtensteinie',f:'2026-12-04',d:'2027-02-01',e:'2027-06-30'};
  if((S.v||0)<9) zabierzWspolne(S);
  if((S.v||0)<10){ S.sluch ??= true; S.mowa ??= true; przeniesPowtorzone(S); }
  if((S.v||0)<11) przeniesAlias(S);
  if((S.v||0)<12) zerujBiznes(S);
  S.folders ||= [];
  S.v=SAVE_V;
  return S;
}
/* v12: część biznesowa od zera (powtórki, zadania, zestaw, słówka dodane tylko w tym trybie). Słówka wspólne (w talii codziennej i biznesowej albo b:2) zostają z postępem.
   Usunięte rzeczy leżą w S.przedResetem, żeby dało się je odzyskać. */
function zerujBiznes(S){
  const talie=new Set(VOCAB.filter(d=>d.grupa==='sgh').map(d=>d.id)), moje=(S.custom||[]).filter(w=>w.b===1&&!w.x);
  const wspolne=new Set(WORDS.filter(w=>!talie.has(w.deck)).map(w=>w.id));
  const ids=new Set([...WORDS.filter(w=>talie.has(w.deck)).map(w=>w.id),...moje.map(w=>w.id),...['srs','stars','artq'].flatMap(k=>Object.keys(S[k]||{})).filter(id=>talie.has(id.split(':')[0]))].filter(id=>!wspolne.has(id))), srs={};
  ids.forEach(id=>{ if(S.srs?.[id]) srs[id]=S.srs[id]; ['srs','stars','artq','wz'].forEach(k=>{ if(S[k]) delete S[k][id]; }); });
  const b=S.biz||{}, cos=moje.length||Object.keys(srs).length||S.zestaw||['d','ok','intro','bag'].some(k=>Object.keys(b[k]||{}).length);
  if(cos) S.przedResetem={slowka:moje,srs,biz:b,zestaw:S.zestaw||null};
  if(S.custom) S.custom=S.custom.filter(w=>w.b!==1||w.x);
  S.biz={d:{},ok:{},intro:{}}; delete S.zestaw; delete S.pile;
}
/* v9: słówka, które apka sama dopisała z dawnej wspólnej bazy, wracają do talii (razem z postępem). „Moje” to tylko własne. */
function zabierzWspolne(S){
  const dawne=new Set((window.DAWNE_WSPOLNE||[]).map(x=>x.toLowerCase()));
  const goleDe=x=>x.toLowerCase().replace(' (ch)','').replace('sich erkunden','sich erkundigen');
  const talie=new Map(WORDS.map(w=>[w.de.toLowerCase(),w.id]));
  S.custom=(S.custom||[]).filter(w=>{
    const id=w.deck==='my'&&!w.b&&!w.u&&!w.f&&dawne.has(String(w.de).toLowerCase())&&talie.get(goleDe(w.de)); if(!id) return true;
    ['srs','stars','artq'].forEach(k=>{ if(S[k]?.[w.id]!==undefined){ S[k][id]??=S[k][w.id]; delete S[k][w.id]; } });
    return false;
  });
}
/* v10: słówka, które były w dwóch taliach naraz, zostały w pierwszej; postęp przechodzi na nią (z dwóch kart wygrywa lepiej utrwalona) */
const POWTORZONE={'czat:sich melden':'start','czat:die Sprachnachricht':'media','czat:Bescheid geben':'kolok','czat:sich verspäten':'dzien','biz-tematy:der Wettbewerb':'mgr-rz','biz-tematy:die Zielgruppe':'mgr-rz'};
function przeniesPowtorzone(S){
  for(const [stare,talia] of Object.entries(POWTORZONE)){ const nowe=talia+stare.slice(stare.indexOf(':'));
    const a=S.srs?.[stare], b=S.srs?.[nowe]; if(a){ if(!b||(a.ivl||0)>(b.ivl||0)) S.srs[nowe]=a; delete S.srs[stare]; }
    ['stars','artq'].forEach(k=>{ if(S[k]?.[stare]!==undefined){ S[k][nowe]??=S[k][stare]; delete S[k][stare]; } }); }
}
/* v11: postęp z drugiej talii przechodzi na wspólną kartę (wygrywa lepiej utrwalona) */
function przeniesAlias(S){
  for(const [stare,nowe] of Object.entries(ALIAS)){
    const a=S.srs?.[stare], b=S.srs?.[nowe]; if(a){ if(!b||(a.ivl||0)>(b.ivl||0)) S.srs[nowe]=a; delete S.srs[stare]; }
    ['stars','artq'].forEach(k=>{ if(S[k]?.[stare]!==undefined){ S[k][nowe]??=S[k][stare]; delete S[k][stare]; } }); }
}
/* to samo słówko z dwóch talii liczy się na liście raz */
const raz = l => { const s=new Set(); return l.filter(w=>!s.has(w.id)&&s.add(w.id)); };
migrate(S); save();
S.custom.forEach(w=>BY_ID[w.id]=w);
const allWords = () => WORDS.concat(S.custom);
/* @@PILES: dwa osobne stosy słówek: codzienne ('og') i biznesowe ('biz'), każdy tylko w swoim trybie.
   Biznesowe: talie z grupy „sgh” i własne słówka dodane w trybie Biznesowym (pole b). */
const BIZ_DECKS=new Set(VOCAB.filter(d=>d.grupa==='sgh').map(d=>d.id));
const isBiz = w => BIZ_DECKS.has(w.deck)||!!w.b;
const pile = () => S.mode==='sgh'?'biz':'og'; /* bez mieszania: o stosie decyduje tylko tryb */
const inPile = (w,p=pile()) => w.b===2||isBiz(w)===(p==='biz'); /* b:2 = słówko dodane w obu trybach */
const DECKS = () => [{id:'my',name:'Moje słówka',icon:''}, ...S.folders.map(f=>({id:'f:'+f.id,name:f.n,icon:''})), ...cudze().map(c=>({id:'p:'+c.id,name:'Słówka: '+c.name,icon:''})), ...(S.custom.some(w=>w.deck==='story')?[{id:'story',name:'Historia',icon:''}]:[]), ...VOCAB];
/* słówko z talii, które użytkownik ma też u siebie: w „Moich” i w nowych liczy się tylko jego kopia */
const maKopie = w => w.deck!=='my'&&S.custom.some(c=>c.deck==='my'&&c.de.toLowerCase()===w.de.toLowerCase());
const deckWords = id => id.startsWith('f:') ? S.custom.filter(w=>w.f===id.slice(2)&&inPile(w)) : id.startsWith('p:') ? cudzeSlowka(id.slice(2)).filter(w=>inPile(w)) : id==='all' ? raz(allWords().filter(w=>inPile(w))) : id==='hard' ? raz(allWords().filter(w=>inPile(w)&&S.srs[w.id]?.lapses>0)) : id==='my' ? raz(allWords().filter(w=>inPile(w)&&(w.deck==='my'||w.starred&&!maKopie(w)))) : allWords().filter(w=>w.deck===id);

/* to samo słówko po drugiej stronie (np. dodane samemu w Biznesowym, a w talii codziennej): wie się je w obu */
const blizniaki=w=>{ if(!w?.de||OSOBNE.has(w.de)) return []; const de=w.de.toLowerCase();
  return allWords().filter(x=>x.id!==w.id&&x.de.toLowerCase()===de&&(x.deck==='my'||w.deck==='my')&&isBiz(x)!==isBiz(w)); };

/* ---------- powtórki: terminy liczy model pamięci (js/pamiec.js) ---------- */
const DAY=864e5;
/* g: 0 nie wiem, 1 trudne (wiem, ale wróci szybciej), 2 wiem; forma pytania mówi, ile ta odpowiedź znaczy, pomoc = z podpowiedzią */
function rate(id, g, quiet, {forma='fiszka',pomoc=false}={}){
  const c = S.srs[id] || nowaKarta(), poziom=poziomFormy(c), {dni,r}=zapamietajOdp(c,g,g?WAGA_FORMY[forma]*(pomoc?WAGA_POMOCY:1):1);
  if(g===0){ c.f=Math.max(0,poziom-1); c.z=(c.z||0)+1; c.ivl=0; c.lapses++; c.due=Date.now()+6e5; }
  else{
    c.f=g===2&&!pomoc?Math.min(4,poziom+1):poziom; /* następna, trudniejsza forma dopiero po odpowiedzi bez podpowiedzi */
    c.ivl=odstepZ(c.s); c.z=0; c.due=termin(c.ivl);
  }
  c.si=c.ivl; dopiszHistorie(c,forma,pomoc,g,dni);
  if(dni&&!id.startsWith('s:')){ const x=(S.pam||={})[today()]||={n:0,o:0,r:0}; x.n++; if(g&&!pomoc) x.o++; x.r+=Math.round(r*100); }
  c.reps++; zapiszKarte(id,c); if(quiet) save(); else track(1);
  emit('rated',id,g);
}
const dueWords = (p=pile()) => raz(allWords().filter(w=>inPile(w,p) && S.srs[w.id] && S.srs[w.id].due<=Date.now()));
/* porcja powtórek (S.dueN: 10, 20, 40, 0 = wszystko): najpierw zaległe względem swojego odstępu i z krótkim paskiem; stare pomyłki ważą mało, żeby nie wracały w kółko */
const dueSize = () => S.dueN===0 ? Infinity : S.dueN||20;
const duePortion = () => { const weight=w=>{ const c=S.srs[w.id]; return Math.min(3,(Date.now()-c.due)/DAY/Math.max(1,c.ivl))+(100-pasekZ(c))/25+(c.z||0)+Math.min(2,c.lapses||0)*.5; };
  return dueWords().filter(w=>w.de&&w.pl).sort((a,b)=>weight(b)-weight(a)).slice(0,dueSize()); };
/* „20 z 174”: ile teraz z ilu zaległych; bez „z”, gdy porcja to wszystko */
const porcja = (n=dueWords().length) => Math.min(n,dueSize())+(n>dueSize()?' z '+n:'');
/* 300 słówek rdzeniowych: codzienne talie, idą jako pierwsze w nowych */
['start','alltag','verben','zeit','rede','adj','essen','verkehr','dzien','zwroty','liczby','lokal'].flatMap(d=>WORDS.filter(w=>w.deck===d)).slice(0,300).forEach(w=>w.core=true);
/* spójniki i regułki gramatyczne to nie słownictwo biznesowe: same nie wchodzą do nowych, są tylko w swojej talii */
const NIE_SAME=new Set(['mgr-la','mgr-gr']);
const newWords = (deck='all') => deckWords(deck).filter(w=>!S.srs[w.id]&&!(deck==='all'&&(maKopie(w)||NIE_SAME.has(w.deck)))).sort((a,b)=>!!b.core-!!a.core);
const known = () => Object.entries(S.srs).filter(([id,c])=>!id.startsWith('s:') && c.ivl>=7).length;
function markGoal(){ const d=today(); if((S.days[d]||0)<S.goal || S.met[d]) return false; S.met[d]=1; return true; }
/* @@FREE-MODE: w trybie Biznesowym ćwiczy się swobodnie: nic nie liczy się do celu, serii, punktów ani rankingu */
const freeMode=()=>S.mode==='sgh';
function track(n){ if(freeMode()) return save(); const d=today(); S.days[d]=(S.days[d]||0)+n; const just=markGoal(); save();
  if(just) toast('Cel dzienny zrobiony. Seria: '+streak()); emit('track',n,just); if(window.updateChrome) updateChrome(); }
function streak(){
  let n=0; const d=new Date(); if(!S.met[today(d)]) d.setDate(d.getDate()-1);
  while(S.met[today(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}

function bestStreak(){
  let best=0, run=0, prev=null;
  for(const k of Object.keys(S.met).sort()){ const t=Date.parse(k); run = prev!==null && t-prev===DAY ? run+1 : 1; prev=t; best=Math.max(best,run); }
  return best;
}
