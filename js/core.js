'use strict';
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
VOCAB.forEach(deck => lines(deck.text).forEach(([de,pl,ex,expl]) => {
  const [head,plural] = de.split('~');
  const w = {id:deck.id+':'+head, deck:deck.id, de:head, plural:plural||'', pl, ex:ex||'', expl:expl||''};
  WORDS.push(w); BY_ID[w.id]=w;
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
function save(){ if(!PKEY) return; try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){ storageOk=false; } emit('save'); }

/* ---------- migracje zapisu: każda zmiana struktury S idzie tędy ---------- */
const SAVE_V=10;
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
  S.folders ||= [];
  S.v=SAVE_V;
  return S;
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
migrate(S); save();
S.custom.forEach(w=>BY_ID[w.id]=w);
const allWords = () => WORDS.concat(S.custom);
/* @@PILES: dwa osobne stosy słówek: codzienne ('og') i biznesowe ('biz'). Każdy tryb pamięta, z czego korzysta ('all' = razem).
   Biznesowe: talie z grupy „sgh” i własne słówka dodane w trybie Biznesowym (pole b). */
const BIZ_DECKS=new Set(VOCAB.filter(d=>d.grupa==='sgh').map(d=>d.id));
const isBiz = w => BIZ_DECKS.has(w.deck)||!!w.b;
const PILES={og:'Codzienne',biz:'Biznesowe',all:'Razem'};
const pile = () => (S.pile||{})[S.mode==='sgh'?'sgh':'ogolny'] || (S.mode==='sgh'?'biz':'og');
const inPile = (w,p=pile()) => p==='all'||w.b===2||isBiz(w)===(p==='biz'); /* b:2 = słówko dodane w obu trybach */
const setPile = p => { (S.pile ||= {})[S.mode==='sgh'?'sgh':'ogolny']=p; save(); };
const pileSeg = () => `<div class="seg pile" role="group" aria-label="Które słówka">${Object.entries(PILES).map(([k,n])=>`<button data-pile="${k}" class="${pile()===k?'on':''}" aria-pressed="${pile()===k}">${n}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-pile]'); if(b){ setPile(b.dataset.pile); route(); } });
const DECKS = () => [{id:'my',name:'Moje słówka',icon:''}, ...S.folders.map(f=>({id:'f:'+f.id,name:f.n,icon:''})), ...cudze().map(c=>({id:'p:'+c.id,name:'Słówka: '+c.name,icon:''})), ...(S.custom.some(w=>w.deck==='story')?[{id:'story',name:'Historia',icon:''}]:[]), ...VOCAB];
/* słówko z talii, które użytkownik ma też u siebie: w „Moich” i w nowych liczy się tylko jego kopia */
const maKopie = w => w.deck!=='my'&&S.custom.some(c=>c.deck==='my'&&c.de.toLowerCase()===w.de.toLowerCase());
const deckWords = id => id.startsWith('f:') ? S.custom.filter(w=>w.f===id.slice(2)) : id.startsWith('p:') ? cudzeSlowka(id.slice(2)) : id==='all' ? allWords().filter(w=>inPile(w)) : id==='hard' ? allWords().filter(w=>inPile(w)&&S.srs[w.id]?.lapses>0) : id==='my' ? allWords().filter(w=>inPile(w)&&(w.deck==='my'||w.starred&&!maKopie(w))) : allWords().filter(w=>w.deck===id);

/* ---------- powtórki (uproszczone SM-2) ---------- */
const DAY=864e5;
function rate(id, g, quiet){ // 0 nie wiem, 1 trudne (wiem, ale wróci szybciej), 2 wiem
  const c = S.srs[id] || {ivl:0, ease:2.4, reps:0, lapses:0};
  if(g===0){ c.ivl=0; c.lapses++; c.ease=Math.max(1.4,c.ease-0.2); c.due=Date.now()+6e5; }
  else{
    if(g===1) c.ease=Math.max(1.4,c.ease-.1);
    c.ivl=c.ivl<1?1:g===1?c.ivl*1.2:c.ivl<3?3:c.ivl*c.ease;
    c.ivl=Math.min(120,c.ivl); c.due=new Date().setHours(3,0,0,0)+Math.round(c.ivl)*DAY;
  }
  c.reps++; S.srs[id]=c; if(quiet) save(); else track(1);
  emit('rated',id,g);
}
const dueWords = (p=pile()) => allWords().filter(w=>inPile(w,p) && S.srs[w.id] && S.srs[w.id].due<=Date.now());
/* porcja powtórek (S.dueN: 10, 20, 40, 0 = wszystko): najpierw najbardziej zaległe i najczęściej mylone (pomyłka waży jak 3 dni zaległości) */
const dueSize = () => S.dueN===0 ? Infinity : S.dueN||20;
const duePortion = () => { const weight=w=>(Date.now()-S.srs[w.id].due)/864e5+3*(S.srs[w.id].lapses||0);
  return dueWords().filter(w=>w.de&&w.pl).sort((a,b)=>weight(b)-weight(a)).slice(0,dueSize()); };
/* „20 z 174”: ile teraz z ilu zaległych; bez „z”, gdy porcja to wszystko */
const porcja = (n=dueWords().length) => Math.min(n,dueSize())+(n>dueSize()?' z '+n:'');
/* 300 słówek rdzeniowych: codzienne talie, idą jako pierwsze w nowych */
['start','alltag','verben','zeit','rede','adj','essen','verkehr','dzien','zwroty','liczby','lokal'].flatMap(d=>WORDS.filter(w=>w.deck===d)).slice(0,300).forEach(w=>w.core=true);
const newWords = (deck='all') => deckWords(deck).filter(w=>!S.srs[w.id]&&!(deck==='all'&&maKopie(w))).sort((a,b)=>!!b.core-!!a.core);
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

// @@SPEECH: say1/speak/tts; nagrania audio/v tylko dla zdań, słówka czyta głos przeglądarki (isWord)
/* ---------- mowa ---------- */
let voices=[];
if('speechSynthesis' in window){ const lv=()=>voices=speechSynthesis.getVoices(); lv(); speechSynthesis.onvoiceschanged=lv; }
const germanVoice=()=>voices.find(v=>v.name===S.voice) || voices.find(v=>/de[-_]DE/.test(v.lang)&&/Google|Natural|Anna|Petra/.test(v.name)) || voices.find(v=>/^de/.test(v.lang));
const polskiGlos=()=>{ const p=voices.filter(v=>/^pl/i.test(v.lang)); return p.find(v=>/Google|Natural|Zosia|Ewa|Krzysztof|enhanced|premium/i.test(v.name))||p[0]; };
let braklPl=false;
/* Nagrania neuronowe (audio/v/<hash>.mp3, spis w data/voices.js); bez nagrania czyta głos przeglądarki. */
const vhash=t=>{ let x=0x811c9dc5; for(let i=0;i<t.length;i++){ x^=t.charCodeAt(i); x=Math.imul(x,0x01000193)>>>0; } return x.toString(16); };
const vnorm=t=>String(t).replace(/[\[\]]/g,'').replace(/\s+/g,' ').trim();
let SPK={tok:0,audio:null};
function stopSpeak(){ SPK.tok++; if(SPK.audio){ SPK.audio.pause(); SPK.audio=null; } if('speechSynthesis' in window){ if(speechSynthesis.speaking||speechSynthesis.pending) SPK.ciach=Date.now(); speechSynthesis.cancel(); } }
/* pojedyncze słówko (do 2 wyrazów, bez znaku końca zdania) czyta zawsze głos przeglądarki, nagrania są tylko dla zdań */
const isWord=t=>t.split(' ').length<=2&&!/[.!?]/.test(t);
/* czyta jedno zdanie; onend wywoła się po zakończeniu (także przy błędzie) */
function say1(text, slow, onend, lang){
  if(typeof MIK!=='undefined') MIK.stop(); /* mikrofon nie ma słyszeć apki */
  const my=SPK.tok, t=vnorm(text), end=()=>{ if(SPK.tok===my&&onend) onend(); };
  if(!lang||lang==='de-DE'){
    if(typeof VOICE_HASH!=='undefined' && !isWord(t) && VOICE_HASH.has(vhash(t))){
      const a=new Audio('audio/v/'+vhash(t)+'.mp3'); SPK.audio=a;
      a.playbackRate=slow?0.75:Math.min(1,S.rate+0.1); a.onended=end;
      a.onerror=()=>{ if(SPK.tok===my) tts(t,slow,end,lang); };
      a.play().catch(()=>{ if(SPK.tok===my) tts(t,slow,end,lang); }); return;
    }
  }
  tts(t,slow,end,lang);
}
function tts(t,slow,end,lang){
  if(!('speechSynthesis' in window)){ toast('Ta przeglądarka nie czyta na głos.'); return end&&end(); }
  const u=new SpeechSynthesisUtterance(t); u.lang=lang||'de-DE'; u.rate=lang&&lang!=='de-DE'?1:(slow?0.65:S.rate);
  const v=(!lang||lang==='de-DE')&&germanVoice()||lang==='pl-PL'&&polskiGlos(); if(v) u.voice=v;
  if(lang==='pl-PL'&&!v&&voices.length&&!braklPl){ braklPl=true; toast('Brak polskiego głosu. Dodasz go w ustawieniach mowy telefonu.'); }
  u.onend=end; u.onerror=end;
  /* zaraz po cancel() przeglądarka gubi nowe zdanie, więc wtedy czeka chwilę */
  const my=SPK.tok, mow=()=>{ if(SPK.tok===my) speechSynthesis.speak(u); }; const cz=80-(Date.now()-(SPK.ciach||0)); cz>0?setTimeout(mow,cz):mow();
}
function speak(text, slow){ stopSpeak(); say1(text,slow); }
/* kolejka zdań; lines to teksty albo {de, who} */
function speakSeq(lines_, slow, done){ stopSpeak(); const my=SPK.tok;
  const go=i=>{ if(SPK.tok!==my) return; if(i>=lines_.length) return done&&done(); const l=lines_[i]; say1(typeof l==='string'?l:l.de, slow, ()=>setTimeout(()=>go(i+1),250)); };
  go(0); }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

/* ---------- porównywanie odpowiedzi ---------- */
const fold = s => s.toLowerCase().replace(/ä|ae/g,'a').replace(/ö|oe/g,'o').replace(/ü|ue/g,'u').replace(/ß/g,'ss').replace(/[ąćęłńóśźż]/g,c=>'acelnoszz'['ąćęłńóśźż'.indexOf(c)]); /* do szukania: bez umlautów i bez polskich ogonków */
const tokens = s => s.replace(/\([^)]*\)/g,' ').replace(/[.,!?;:„“"…()\[\]–—-]/g,' ').split(/\s+/).filter(Boolean);
/* do oceny: ae = ä, ss = ß, ale brak umlautu i brak końcówki to różnica (fold jest tylko do szukania: zlewa „neue” z „neu”) */
const norm = s => s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const bezUml = s => s.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss');
const same = (a,b) => norm(tokens(a).join(' '))===norm(tokens(b).join(' '));
// @@POS: gruba część mowy hasła (n rzeczownik, v czasownik, o reszta); fałszywe odpowiedzi mają być z tego samego rodzaju
const posOf=de=>{ const t=String(de).replace(/[\[\]]/g,'').trim(), f=t.replace(/^sich /,'').split(/[ \/]/)[0];
  if(/^(der|die|das) /.test(t)) return 'n';
  if(/^sich /.test(t)||/^[a-zäöüß]+(en|ln|rn)$/.test(f)) return 'v';
  return /^[A-ZÄÖÜ]/.test(t)?'n':'o'; };
/* lista kandydatów: najpierw ta sama część mowy co słówko w (kolejność w obrębie grup bez zmian) */
const preferPos=(w,a)=>{ const p=posOf(w.de); return [...a.filter(x=>posOf(x.de)===p),...a.filter(x=>posOf(x.de)!==p)]; };
// @@DIFF: porównanie odpowiedzi z wzorcem (tokens, fold, diff, closest)
/* błędy we wzorcu: miss = brak słowa, ord = słowo jest, ale w złym miejscu, fix = zła końcówka (zaznaczona sama końcówka).
   far = różnic ponad połowę: wtedy niczego nie zaznaczamy */
const ARTICLE=/^(der|die|das|den|dem|des)$/, ENDING=/^(|e|en|er|es|em|n|s|r|m|t|st|te|ten|et)$/;
const stemLen=(a,b)=>{ let p=0; while(p<a.length&&p<b.length&&a[p]===b[p]) p++; return p; };
function otherEnding(u,w){
  const x=u.toLowerCase(), y=w.toLowerCase(), p=stemLen(x,y);
  if(ARTICLE.test(x)&&ARTICLE.test(y)) return true;
  return p>=3 && ENDING.test(x.slice(p)) && ENDING.test(y.slice(p));
}
function diff(user, model){
  const a=tokens(user), b=tokens(model), n=a.length, m=b.length;
  const L=Array.from({length:n+1},()=>Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--)
    L[i][j]= norm(a[i])===norm(b[j]) ? L[i+1][j+1]+1 : Math.max(L[i+1][j],L[i][j+1]);
  const usedA=Array(n).fill(false), type=Array(m).fill('miss'), was=[]; let i=0,j=0;
  while(i<n&&j<m){
    if(norm(a[i])===norm(b[j])){ usedA[i]=true; type[j]=''; i++; j++; }
    else if(L[i+1][j]>=L[i][j+1]) i++; else j++;
  }
  const free=(f)=>a.findIndex((w,k)=>!usedA[k]&&f(w));
  const match=(t,f)=>b.forEach((w,j)=>{ if(type[j]!=='miss') return; const k=free(u=>f(u,w)); if(k>=0){ usedA[k]=true; type[j]=t; was[j]=a[k]; } });
  match('ord',(u,w)=>norm(u)===norm(w));
  match('uml',(u,w)=>bezUml(u)===bezUml(w));
  match('fix',otherEnding);
  const diffs=type.filter(Boolean).length, far=diffs>m/2;
  const wrongA=a.map((w,k)=>!usedA[k]||b.some((x,j)=>(type[j]==='fix'||type[j]==='uml')&&was[j]===w));
  const you=a.map((w,k)=>!far&&wrongA[k]?`<span class="bad">${esc(w)}</span>`:esc(w)).join(' ');
  /* wzorzec z zachowaną interpunkcją */
  let k=0;
  const good=String(model).split(/(\([^)]*\)|[^\s.,!?;:„“"…()\[\]–—-]+)/).map((part,x)=>{
    if(!(x%2)||part[0]==='(') return esc(part);
    const t=far?'':type[k], u=was[k]; k++;
    if(!t) return esc(part);
    if(t==='fix'){ const p=ARTICLE.test(part.toLowerCase())?1:stemLen(u.toLowerCase(),part.toLowerCase()); if(p<part.length) return esc(part.slice(0,p))+`<span class="fix">${esc(part.slice(p))}</span>`; return `<span class="fix">${esc(part)}</span>`; }
    if(t==='uml') return `<span class="fix">${esc(part)}</span>`;
    return `<span class="${t}">${esc(part)}</span>`;
  }).join('');
  const list=(t,f)=>b.map((w,j)=>type[j]===t?f(w,j):null).filter(Boolean).join(', ');
  const notes=far?'':[['miss','Brakuje',w=>esc(w)],['fix','Zła końcówka',(w,j)=>`${esc(w)} (masz: ${esc(was[j])})`],['uml','Umlaut',(w,j)=>`${esc(w)} (masz: ${esc(was[j])})`],['ord','Zły szyk',w=>esc(w)]]
    .map(([t,name,f])=>{ const l=list(t,f); return l&&`${name}: ${l}`; }).filter(Boolean).join('<br>');
  return {you, good, notes, far, score: m? L[0][0]/Math.max(m,n) : 0};
}
const closest = (user, models) => models.map(m=>({m,...diff(user,m)})).sort((x,y)=>y.score-x.score)[0];

/* ---------- klikalne słowa i podręczny słownik ---------- */
const MINI = Object.fromEntries(`ich=ja|du=ty|er=on|sie=ona, oni|es=ono, to|wir=my|ihr=wy|mich=mnie|dich=ciebie|mir=mi|dir=ci|uns=nam, nas|euch=wam, was|und=i|oder=lub|aber=ale|denn=bo; (partykuła)|weil=ponieważ|dass=że|wenn=jeśli, gdy|ob=czy|obwohl=chociaż|nicht=nie|kein=żaden|auch=też|noch=jeszcze|schon=już|nur=tylko|sehr=bardzo|zu=do; zbyt|in=w|im=w|an=przy, na|am=przy, na|auf=na|mit=z|ohne=bez|für=dla, na|von=od, z|vom=od, z|bei=u, przy|beim=przy, podczas|nach=po; do|aus=z|über=nad, o|unter=pod|vor=przed|um=o (godzinie); wokół|zum=do|zur=do|der=(rodzajnik męski)|die=(rodzajnik żeński / mn.)|das=(rodzajnik nijaki); to|ein=jeden (rodzajnik)|eine=jedna (rodzajnik)|einen=(biernik męski)|bin=jestem|bist=jesteś|ist=jest|sind=są, jesteśmy|seid=jesteście|war=byłem, był|habe=mam|hast=masz|hat=ma|haben=mieć|sein=być; jego|kann=mogę|kannst=możesz|muss=muszę|musst=musisz|will=chcę|willst=chcesz|soll=mam (powinienem)|möchte=chciałbym|würde=(tryb przypuszczający)|hätte=miałbym|wäre=byłbym|könnte=mógłbym|wie=jak|was=co|wo=gdzie|wann=kiedy|wer=kto|warum=dlaczego|heute=dziś|morgen=jutro; rano|gestern=wczoraj|hier=tutaj|da=tam, tu; bo|dort=tam|jetzt=teraz|gleich=zaraz|immer=zawsze|nie=nigdy|oft=często|bitte=proszę|danke=dziękuję|ja=tak; przecież|nein=nie|gut=dobry, dobrze|neu=nowy|alt=stary|viel=dużo|wenig=mało|mehr=więcej|alles=wszystko|etwas=coś, trochę|nichts=nic|jemand=ktoś|gehen=iść|gehe=idę|kommen=przychodzić|komme=przychodzę|machen=robić|mache=robię|sagen=mówić|sehen=widzieć|fahren=jechać|fahre=jadę|essen=jeść|trinken=pić|schlafen=spać|brauchen=potrzebować|brauche=potrzebuję|geben=dawać|gibt=daje; es gibt = jest|finden=znajdować|wissen=wiedzieć|weiß=wiem|klar=jasne|los=dalej, w drogę|gern=chętnie|dann=wtedy, potem|so=tak|mal=(łagodzi prośbę)|doch=przecież, jednak|bis=do|seit=od`.split('|').map(x=>x.split('=')));
COMMON.split('|').forEach(x=>{const [k,v]=x.split('='); MINI[k] ??= v;});
const INDEX = {};
const DOKL={}; /* jak INDEX, ale z umlautami */
function indexWord(w){
  const add=f=>{ if(f){ INDEX[fold(f)] ??= w; DOKL[f.toLowerCase()] ??= w; } };
  const bare=w.de.replace(/^(der|die|das|sich) /,'');
  add(bare); add(w.plural);
  [...w.ex.matchAll(/\[([^\]]+)\]/g)].forEach(m=>{ if(!m[1].includes(' ') && !MINI[m[1].toLowerCase()]) add(m[1]); });
}
allWords().forEach(indexWord);
const tap = text => esc(text).replace(/[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*/g, w=>`<span class="w" data-w="${w}">${w}</span>`)
  .replace(/&<span class="w" data-w="(\w+)">\w+<\/span>;/g,'&$1;');
/* najpierw zgodność z umlautami (schönen → schön), dopiero potem bez nich (Häuser → Haus) */
function lookup(form){
  const rdz=f=>[f, f.replace(/(en|em|er|es|e|n|st|t|s)$/,''), f+'n', f+'en', f.replace(/(st|t|e)$/,'en')];
  for(const s of rdz(form.toLowerCase())) if(s.length>2 && DOKL[s]) return DOKL[s];
  for(const s of rdz(fold(form))) if(s.length>2 && INDEX[s]){ const w=INDEX[s], um=/[äöüß]/i.test(form);
    /* słowo z umlautem pasuje bez niego tylko jako odmiana rzeczownika (Umlaut w liczbie mnogiej), nie schönen → schon */
    if(!um||/^(der|die|das) /.test(w.de)) return w; }
  return null;
}
function addCustom(de, pl, ex=''){
  de=de.trim(); pl=(pl||'').trim(); if(!de && !pl) return false;
  /* porównanie z umlautami: schon i schön to różne słowa */
  const lo=s=>s.trim().toLowerCase(), znane=WORDS.find(w=>lo(w.de)===lo(de));
  if(de && znane){
    znane.starred=true;
  }
  const exists=S.custom.find(w=>lo(w.de||w.pl)===lo(de||pl));
  if(exists){ if(pl) exists.pl=pl; if(S.mode==='sgh'&&!exists.b) exists.b=2; else if(S.mode!=='sgh'&&exists.b===1) exists.b=2; save(); return true; }
  let e=ex.replace(/[\[\]]/g,'');
  /* luka w zdaniu: samo słowo, bez der/die/das i sich (w zdaniu stoi np. „einen alten Zauberstab”) */
  const rdz=de.replace(/^(der|die|das|sich) /i,''), i=e.toLowerCase().indexOf(rdz.toLowerCase());
  if(rdz && i>=0) e=e.slice(0,i)+'['+e.slice(i,i+rdz.length)+']'+e.slice(i+rdz.length);
  const w={id:'my:'+de, deck:'my', de, pl, ex:e, expl:'', plural:''};
  if(S.mode==='sgh') w.b=1;
  S.custom.push(w); BY_ID[w.id]=w; indexWord(w); save(); return true;
}

function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove('on'),2600);
}
