'use strict';
/* porównanie odpowiedzi (diff), klikalne słowa, lookup, addCustom, toast */

/* ---------- porównywanie odpowiedzi ---------- */
const fold = s => s.toLowerCase().replace(/ä|ae/g,'a').replace(/ö|oe/g,'o').replace(/ü|ue/g,'u').replace(/ß/g,'ss').replace(/[ąćęłńóśźż]/g,c=>'acelnoszz'['ąćęłńóśźż'.indexOf(c)]); /* do szukania: bez umlautów i bez polskich ogonków */
const apo = s => String(s).replace(/[’‘ʼ´`]/g,"'"); /* iPhone wstawia zakrzywiony apostrof */
const tokens = s => apo(s).replace(/\([^)]*\)/g,' ').replace(/[.,!?;:„“"…()\[\]–—-]/g,' ').split(/\s+/).filter(Boolean);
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
  const usedA=Array(n).fill(false), type=Array(m).fill('miss'), was=[], gdzie=[]; let i=0,j=0;
  while(i<n&&j<m){
    if(norm(a[i])===norm(b[j])){ usedA[i]=true; type[j]=''; gdzie[j]=i; i++; j++; }
    else if(L[i+1][j]>=L[i][j+1]) i++; else j++;
  }
  const free=(f)=>a.findIndex((w,k)=>!usedA[k]&&f(w));
  const match=(t,f)=>b.forEach((w,j)=>{ if(type[j]!=='miss') return; const k=free(u=>f(u,w)); if(k>=0){ usedA[k]=true; type[j]=t; was[j]=a[k]; gdzie[j]=k; } });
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
  /* słowo ze złą formą może też stać w złym miejscu (als er wusste zamiast als wüsste er) */
  const przestawione=j=>(type[j]==='uml'||type[j]==='fix')&&b.some((_,x)=>type[x]===''&&(x<j)!==(gdzie[x]<gdzie[j]));
  const list=(t,f)=>b.map((w,j)=>type[j]===t||t==='ord'&&przestawione(j)?f(w,j):null).filter(Boolean).join(', ');
  const notes=far?'':[['miss','Brakuje',w=>esc(w)],['fix','Zła końcówka',(w,j)=>`${esc(w)} (masz: ${esc(was[j])})`],['uml','Umlaut',(w,j)=>`${esc(w)} (masz: ${esc(was[j])})`],['ord','Zły szyk',w=>esc(w)]]
    .map(([t,name,f])=>{ const l=list(t,f); return l&&`${name}: ${l}`; }).filter(Boolean).join('<br>');
  /* jedno zdanie: to, co było źle, na oczach przechodzi w dobre */
  const uzyte=new Set(was.filter(Boolean)); let n2=0;
  const morf=far?'':String(model).split(/(\([^)]*\)|[^\s.,!?;:„“"…()\[\]–—-]+)/).map((part,x)=>{
    if(!(x%2)||part[0]==='(') return esc(part);
    const t=type[n2], u=was[n2]; n2++;
    return !t?esc(part):t==='miss'||t==='ord'?`<span class="morf ${t}"><b>${esc(part)}</b></span>`:`<span class="morf"><s>${esc(u)}</s> <b>${esc(part)}</b></span>`;
  }).join('');
  return {you, good, morf, notes, far, score: m? L[0][0]/Math.max(m,n) : 0};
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
  S.custom.push(w); BY_ID[w.id]=w; indexWord(w);
  const t=blizniaki(w).find(x=>S.srs[x.id]); if(t) S.srs[w.id]={...S.srs[t.id]};
  save(); return true;
}

function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove('on'),2600);
}
