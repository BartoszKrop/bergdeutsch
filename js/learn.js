'use strict';
/* ================= PRODUKCJA: etapy słówek, powtórki zdań, odmiana, przypadki ================= */

/* ---------- karty słówek i zdań mają wspólny zapis S.srs; zdania mają id 's:…' ---------- */
const wordCards=()=>Object.entries(S.srs).filter(([id])=>!id.startsWith('s:'));
const activeWords=()=>wordCards().filter(([,c])=>c.stage===1 && c.ivl>=7).length;
/* po 3 udanych rozpoznaniach słówko przechodzi do wpisywania */
on('rated',(id,g)=>{
  const c=S.srs[id]; if(!c || id.startsWith('s:')) return;
  c.t=Date.now();
  if(g>0){ c.ok=(c.ok||0)+1; if(c.ok>=3) c.stage=1; }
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

/* @@SYNONIMY: inne słówko o tym samym polskim znaczeniu. Nie jest błędem: prosimy o to właściwe i pytamy jeszcze raz. */
const znaczenia=pl=>String(pl||'').toLowerCase().replace(/\([^)]*\)/g,'').split(/[,;\/]/).map(x=>x.trim()).filter(x=>x.length>1);
function synonim(val,w){
  if(!val.trim()) return null; const z=new Set(znaczenia(w.pl));
  const zeSlownika=(w.syn||[]).find(x=>norm(x)!==norm(w.de.replace(/^(der|die|das|sich) /,''))&&judge(val.trim().replace(/^(der|die|das)\s+/i,''),[x])); if(zeSlownika) return {de:zeSlownika};
  return allWords().find(x=>x.de&&norm(x.de)!==norm(w.de)&&znaczenia(x.pl).some(p=>z.has(p))&&judgeWord(val,x).state)||null;
}
const synonimHTML=(x,w)=>{ const g=w.de.replace(/^(der|die|das|sich) /,''); return `<b lang="de">${esc(x.de)}</b> też pasuje. Tu chodzi o inne słowo: zaczyna się na „${esc(g[0])}”, liter: ${g.length}.`; };

/* ---------- zdania z przykładów do słówek, które już przerabiasz ---------- */
const exampleSentences=()=>allWords().filter(w=>inPile(w) && S.srs[w.id] && w.ex && w.expl)
  .map(w=>({id:'s:'+w.expl, set:'ex', level:1, pl:w.expl, de:[w.ex.replace(/[\[\]]/g,'')], hint:w.de}));
const sentencePool=()=>{ const seen=new Set(); return [...SENT,...exampleSentences()].filter(s=>!seen.has(s.id) && seen.add(s.id)); };
const dueSentences=()=>sentencePool().filter(s=>S.srs[s.id] && S.srs[s.id].due<=Date.now()).sort((a,b)=>S.srs[a.id].due-S.srs[b.id].due);
/* mieszanka: zaległe powtórki, potem potknięcia, potem nowe (w tym przykłady ze słówek) */
function mixQueue(n=8){
  const due=dueSentences().slice(0,5), used=new Set(due.map(s=>s.id));
  const fresh=shuffle(sentencePool().filter(s=>!used.has(s.id)));
  const bad=fresh.filter(s=>S.mistakes.includes(s.id)).slice(0,3);
  const unseen=fresh.filter(s=>!S.srs[s.id] && !bad.includes(s));
  const ex=unseen.filter(s=>s.set==='ex').slice(0,2), own=unseen.filter(s=>s.set!=='ex');
  return [...due,...bad,...ex,...own,...fresh].filter((s,i,a)=>a.findIndex(x=>x.id===s.id)===i).slice(0,n);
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
  return allWords().filter(w=>{ const m=w.de.match(/^(der|die|das) (\S+)$/); if(!m||!w.plural) return false;
    const [,art,n]=m; if(art==='die' && w.plural===n && !/(er|el|en)$/.test(n)) return false;
    return !(art==='der' && (/e$/.test(n) || /en$/.test(w.plural) && !w.plural.startsWith(n+'n'))); });
}
