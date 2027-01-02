'use strict';
/* ================= PRODUKCJA: etapy słówek, powtórki zdań, odmiana, przypadki ================= */

/* ---------- karty słówek i zdań mają wspólny zapis S.srs; zdania mają id 's:…' ---------- */
const wordCards=()=>Object.entries(S.srs).filter(([id])=>!id.startsWith('s:'));
const activeWords=()=>wordCards().filter(([,c])=>c.stage===1 && c.ivl>=7).length;
/* po 3 udanych rozpoznaniach słówko przechodzi do wpisywania */
on('rated',(id,g)=>{
  const c=S.srs[id]; if(!c || id.startsWith('s:')) return;
  c.t=Date.now();
  if(g>1){ c.ok=(c.ok||0)+1; if(c.ok>=3) c.stage=1; }
  save();
});

/* ---------- wpisane słówko: rzeczownik wymaga rodzajnika ---------- */
function judgeWord(val,w){
  const variants=[w.de, w.de.replace(/^sich /,'')];
  const r=judge(val,variants);
  const m=w.de.match(/^(der|die|das) (.+)$/);
  if(r===true || !m) return {state:r, article:false};
  const noun=val.trim().replace(/^(der|die|das)\s+/i,'');
  if(judge(noun,[m[2]])) return {state:'almost', article:true};
  return {state:r, article:false};
}

/* @@SYNONIMY: inne słówko o tym samym polskim znaczeniu. Nie jest błędem: żółty panel (stan 'syn'), pasek stoi, słówko wraca jutro (jutro() w js/pasek.js). */
const znaczenia=pl=>String(pl||'').toLowerCase().replace(/\([^)]*\)/g,'').split(/[,;\/]/).map(x=>x.trim()).filter(x=>x.length>1);
function synonim(val,w){
  if(!val.trim()) return null; const z=new Set(znaczenia(w.pl));
  /* także grupa z ręcznie sprawdzonej listy (data/synonimy.js) */
  const grupa=(window.SYNONIMY||'').split('\n').map(l=>l.split(';')).find(g=>g.includes(w.de))||[];
  const zeSlownika=[...(w.syn||[]),...grupa].find(x=>norm(x)!==norm(w.de.replace(/^(der|die|das|sich) /,''))&&judge(val.trim().replace(/^(der|die|das)\s+/i,''),[x])); if(zeSlownika) return {de:zeSlownika};
  return allWords().find(x=>x.de&&norm(x.de)!==norm(w.de)&&znaczenia(x.pl).some(p=>z.has(p))&&judgeWord(val,x).state)||synZPaczki(val,w,z);
}
/* słowa spoza talii (jetzt): słownik w apce, jeśli jest już wczytany (ekrany z polem wczytują go same) */
function synZPaczki(val,w,z){
  if(!PACZKA.gotowa) return null; const g=x=>String(x).trim().replace(/^(der|die|das|sich)\s+/i,'').toLowerCase(), v=g(val), cel=g(w.de), art=/^(der|die|das)\s/i.test(val.trim());
  if(v===cel) return null; const hasla=(q,t)=>PACZKA.szukaj(q,true).filter(h=>h.lang==='de'&&h.pewne&&g(h.title)===t), syn=h=>h.zn.flatMap(m=>m.syn).map(g);
  const jego=hasla(w.de,cel).flatMap(syn);
  const h=hasla(val.trim(),v).find(h=>(!art||h.de.toLowerCase()===val.trim().toLowerCase())&&(h.zn.some(m=>m.pl.some(p=>z.has(p.toLowerCase())))||syn(h).includes(cel)||jego.includes(v)));
  return h?{de:h.de,pl:h.zn.flatMap(m=>m.pl).join(', ')}:null;
}
const synonimHTML=(x,w)=>{ const z=new Set(znaczenia(w.pl)), p=znaczenia(x.pl).find(m=>z.has(m));
  return `<p class="note"><span lang="de">${esc(x.de)}</span> ${p?`też znaczy „${esc(p)}”`:'znaczy prawie to samo'}, ale tu chodziło o <span lang="de">${esc(w.de)}</span>. Bez kary, wróci jutro.</p>`; };

/* ---------- zdania z przykładów do słówek, które już przerabiasz ---------- */
const exampleSentences=()=>allWords().filter(w=>inPile(w) && S.srs[w.id] && w.ex && w.expl)
  .map(w=>({id:'s:'+w.expl, set:'ex', level:1, pl:w.expl, de:[w.ex.replace(/[\[\]]/g,'')], hint:w.de}));
const sentencePool=()=>{ const seen=new Set(); return [...SENT,...exampleSentences()].filter(s=>!seen.has(s.id) && seen.add(s.id)); };
const dueSentences=()=>sentencePool().filter(s=>S.srs[s.id] && S.srs[s.id].due<=Date.now()).sort((a,b)=>S.srs[a.id].due-S.srs[b.id].due);
/* @@WLASNE-W-ZADANIACH: własne słówko ze zdaniem ma się też pojawić w zadaniu, nie tylko na fiszce. S.wz[id] = ile razy dobrze w zadaniu;
   dopóki poniżej WZ_CEL, ma pierwszeństwo w mieszance tłumaczeń, lukach i końcówkach. Najpierw te, które były na fiszce, najnowsze przodem. */
const WZ_CEL=2;
const doZadan=w=>w.deck==='my'&&!!w.de&&!!w.pl&&!!w.ex&&!!S.srs[w.id]&&(S.wz?.[w.id]||0)<WZ_CEL;
const zZadania=w=>{ if(doZadan(w)){ (S.wz ||= {})[w.id]=(S.wz[w.id]||0)+1; save(); } };
const mojeZnak=w=>w.deck==='my'?'<p class="mojz">Z Twoich słówek</p>':'';
const wlasneZdania=()=>S.custom.filter(w=>inPile(w)&&doZadan(w)&&w.expl).reverse().sort((a,b)=>(S.wz?.[a.id]||0)-(S.wz?.[b.id]||0))
  .map(w=>({id:'s:'+w.expl,set:'ex',level:1,pl:w.expl,de:[w.ex.replace(/[\[\]]/g,'')],hint:w.de,moje:true}));
on('rated',(id,g)=>{ if(g>0&&id.startsWith('s:')){ const w=S.custom.find(w=>w.expl&&'s:'+w.expl===id); if(w) zZadania(w); } });
/* mieszanka: do 2 zdań z własnych słówek, zaległe powtórki, potem potknięcia, potem nowe (w tym przykłady ze słówek) */
function mixQueue(n=8){
  const due=dueSentences().slice(0,5), used=new Set(due.map(s=>s.id));
  const fresh=shuffle(sentencePool().filter(s=>!used.has(s.id)));
  const bad=fresh.filter(s=>S.mistakes.includes(s.id)).slice(0,3);
  const unseen=fresh.filter(s=>!S.srs[s.id] && !bad.includes(s));
  /* przykład ze słówka dobrze znanego wpada rzadziej */
  const slowkoZ=s=>BY_ID[INDEX[fold(s.hint.replace(/^(der|die|das|sich) /,''))]?.id]||{};
  const ex=wazone(unseen.filter(s=>s.set==='ex'),s=>szansa(slowkoZ(s))).slice(0,2), own=unseen.filter(s=>s.set!=='ex');
  /* własne nie wracają tego samego dnia: po ocenie mają termin powtórki */
  const moje=wlasneZdania().filter(s=>!S.srs[s.id]||S.srs[s.id].due<=Date.now()).slice(0,2);
  return [...moje,...due,...bad,...ex,...own,...fresh].filter((s,i,a)=>a.findIndex(x=>x.id===s.id)===i).slice(0,n);
}

/* ---------- odmiana czasowników ---------- */
const VERB_LIST=lines(VERBS_FULL).map(([inf,pl,ich,du,er,perf])=>({inf,pl,ich,du,er,perf}));
function perfectFor(v,person){
  const [aux,...p]=v.perf.split(' ');
  const forms=aux==='ist'?{ich:'bin',du:'bist',er:'ist'}:{ich:'habe',du:'hast',er:'hat'};
  return forms[person]+' '+p.join(' ');
}

/* ---------- przypadki po przyimkach ---------- */
const PREPS=[['mit','dat'],['bei','dat'],['von','dat'],['aus','dat'],['für','akk'],['ohne','akk'],['durch','akk'],['gegen','akk']];
const CASE_ART={dat:{der:'dem',die:'der',das:'dem'},akk:{der:'den',die:'die',das:'das'}};
/* tylko rzeczowniki, które się nie odmieniają inaczej niż przez rodzajnik */
function caseNouns(){
  return allWords().filter(w=>{ if(!inPile(w)) return false; const m=w.de.match(/^(der|die|das) (\S+)$/); if(!m||!w.plural) return false;
    const [,art,n]=m; if(art==='die' && w.plural===n && !/(er|el|en)$/.test(n)) return false;
    return !(art==='der' && (/e$/.test(n) || /en$/.test(w.plural) && !w.plural.startsWith(n+'n'))); });
}
