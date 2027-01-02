'use strict';
/* ================= WSPÓLNY STANDARD ĆWICZEŃ ================= */

/* ---------- ocena wpisanej odpowiedzi: true / 'almost' / false ---------- */
const plain=s=>tokens(s).join(' ').toLowerCase();
const spelled=s=>plain(s).replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue');
const bare_=s=>bezUml(plain(s));
/* pary, w których sam umlaut zmienia znaczenie: to błąd, nie literówka */
const UMLAUT_PARY=new Set('konnte konntest konnten konntet wurde wurdest wurden wurdet hatte hattest hatten hattet mochte mochtest mochten mochtet musste musstest mussten musstet durfte durftest durften durftet war warst waren wart ware warest schon'.split(' '));
const innyUmlaut=(a,b)=>{ const x=plain(a).split(' '), y=plain(b).split(' '); return x.length===y.length&&x.some((w,i)=>norm(w)!==norm(y[i])&&bezUml(w)===bezUml(y[i])&&UMLAUT_PARY.has(bezUml(w))); };
/* literówka nie obejmuje rodzajników, zaimków ani końcówek: tam jedna litera to błąd gramatyczny */
const GRAMMAR_WORDS=new Set('der die das den dem des ein eine einen einem einer eines kein keine keinen mein meine meinen dein deine sein seine ich du er sie es wir ihr mir dir mich dich ihm ihn uns euch bin bist ist sind seid war hat habe hast haben'.split(' '));
function oneEdit(a,b){
  if(Math.abs(a.length-b.length)>1) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++;
  const swap=a.length===b.length && a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2);
  return swap || a.slice(i+1)===b.slice(i+1) || a.slice(i)===b.slice(i+1) || a.slice(i+1)===b.slice(i);
}
function typo(a,b){
  const x=a.split(' '), y=b.split(' ');
  if(x.length!==y.length) return false;
  const off=x.map((w,i)=>i).filter(i=>x[i]!==y[i]);
  if(off.length!==1) return false;
  const u=x[off[0]], m=y[off[0]];
  if(m.length<5 || GRAMMAR_WORDS.has(m) || GRAMMAR_WORDS.has(u)) return false;
  return oneEdit(u,m) && u.slice(-2)===m.slice(-2);
}
// @@JUDGE: ocena odpowiedzi (true / almost / false)
function judge(val, models){
  if(models.some(m=>spelled(val)===spelled(m))) return true;
  if(models.some(m=>!innyUmlaut(val,m) && (bare_(val)===bare_(m) || typo(bare_(val),bare_(m))))) return 'almost';
  return false;
}

/* całe zdanie: gdy jedyny błąd to umlaut, zaliczone na żółto, także gdy zmienia znaczenie (wusste/wüsste); w pojedynczym słówku i luce zostaje błędem */
const judgeZdanie=(val,models)=>judge(val,models)||(models.some(m=>bare_(val)===bare_(m))||drobny(val,models)?'almost':false);
/* @@DROBNY: jedyny błąd to rodzajnik zrośnięty z przyimkiem dodany albo zgubiony (im Polen / in Polen): zaliczone, ale słabiej */
const ZROSTY=new Set('in|im an|am zu|zum zu|zur bei|beim von|vom'.split(' ').flatMap(p=>[p,p.split('|').reverse().join('|')]));
const drobny=(val,models)=>models.some(m=>{ const a=tokens(val).map(norm), b=tokens(m).map(norm); if(a.length!==b.length||a.length<3) return false;
  const r=a.map((_,i)=>i).filter(i=>a[i]!==b[i]); return r.length===1&&ZROSTY.has(a[r[0]]+'|'+b[r[0]]); });

/* @@SZYKI: inna poprawna kolejność prostego zdania oznajmującego z zaimkiem jako podmiotem:
   „Heute Abend koche ich für dich.” = „Ich koche heute Abend für dich.” = „Ich koche für dich heute Abend.”
   Zdania z przecinkiem, spójnikiem, pytania i rozkazy zostają bez zmian. */
const CZAS_RX=/^(heute|morgen|gestern|übermorgen|vorgestern|jetzt|später|bald|nachher|am (\S+tag|abend|morgen|nachmittag|vormittag|wochenende)|um (eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\d+)( Uhr)?|jeden (tag|morgen|abend|\S+tag)|(nächste|letzte)[ns]? (woche|monat|jahr|\S+tag|sommer|winter))( (früh|morgen|vormittag|mittag|nachmittag|abend|nacht))?$/i;
const MIEJSCE_RX=/^(in (Polen|Deutschland|Österreich|Liechtenstein|Vaduz|Warschau|der Schweiz|der Stadt|der Uni|der Bibliothek)|zu Hause|am Bahnhof|an der Uni|im (Büro|Zentrum))$/i;
const CZAS2_RX=/^(manchmal|leider|danach|dann|am Mittwoch|nach der (Arbeit|Uni|Vorlesung)|nach dem (Essen|Kurs|Unterricht)|(um|gegen) halb (eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)|gegen (eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)( Uhr)?)$/i;
const OKOL=x=>CZAS_RX.test(x)||CZAS2_RX.test(x)||MIEJSCE_RX.test(x);
/* czy ten fragment wolno przestawić: nie po słowie, z którym tworzy całość („nicht heute”), miejsce nie po rzeczowniku (to jego określenie),
   a „um acht” przed rzeczownikiem to nie godzina */
const doPrzestawienia=(R,k,n)=>{ const x=R.slice(k,k+n).join(' '), przed=R[k-1]||'';
  return !/^(auf|für|bis|seit|ab|von|als|nicht|erst|nur|auch|noch|schon|sehr|so|ganz|wie|gar)$/.test(przed)&&!(MIEJSCE_RX.test(x)&&/^[A-ZÄÖÜ]/.test(przed))&&!(/^(um|gegen) /i.test(x)&&/^[A-ZÄÖÜ]/.test(R[k+n]||''))&&OKOL(x); };
function szyki(m){
  const t=m.trim(); if(/[,;:?!–]/.test(t)||/ (und|oder|aber|denn|sondern) /i.test(t)) return [];
  const w=t.replace(/\.$/,'').split(/\s+/), kon=/\.$/.test(t)?'.':''; if(w.length<4||w.length>13) return [];
  /* „das” jest tu zaimkiem tylko przed takim słowem, przy którym nie może być rodzajnikiem */
  const P=/^(ich|du|er|es|wir|ihr|man)$/i, zaim=(x,k)=>P.test(x)||/^das$/i.test(x)&&/^(ein|anders|so|nicht|schon|auch|ganz|aus)$/.test(w[k+1]||''), i=P.test(w[0])?0:w.findIndex((x,k)=>(k>=2||k===0)&&zaim(x,k)); if(i<0||i>4) return [];
  let S=w[i].toLowerCase(), V=i?w[i-1]:w[1], F=i?w.slice(0,i-1):[], R=w.slice(i?i+1:2); if(!/^[a-zäöüß]+$/.test(V)) return [];
  if(/^(wer|was|wann|wo|wie|warum|wohin|woher|welche[rsnm]?)$/i.test(F[0]||'')) return [];
  if(!F.length) for(let n=Math.min(3,R.length);n&&!F.length;n--) for(let k=0;k+n<=R.length;k++) if(doPrzestawienia(R,k,n)){ F=R.splice(k,n); break; }
  if(!F.length||!R.length||R.some((x,k)=>[1,2,3].some(n=>OKOL(R.slice(k,k+n).join(' '))))) return []; /* dwa określenia czasu: nie zgadujemy */
  const czas=OKOL(F.join(' ')), rzecz=F.length===1&&!czas&&nounClass(F[0]), f=[rzecz?F[0]:F[0][0].toLowerCase()+F[0].slice(1),...F.slice(1)];
  let z=0; while(/^(mich|dich|sich|mir|dir|ihm|ihn|ihnen|uns|euch|es|[Ss]ie)$/.test(R[z]||'')) z++;
  const D=x=>x[0].toUpperCase()+x.slice(1), o=[[S,V,...R.slice(0,z),...f,...R.slice(z)]];
  if(czas){ o.push([...f,V,S,...R]); if(/^(für|mit|bei)$/.test(R[z]||'')&&!/(en|t|ab|an|auf|aus|ein|mit|vor|zu|zurück|weg|los)$/.test(R.at(-1))) o.push([S,V,...R,...f]); }
  return [...new Set(o.map(x=>D(x.join(' '))+kon))].filter(x=>x!==t);
}
/* @@KLOCKI-LITERY: klocek otwierający zdanie nie zdradza się wielką literą. Małą dostaje tylko słowo, które w zdaniach apki
   bywa pisane małą w środku (rzeczowniki i imiona tak nie występują) */
let MALE=null;
function klocek(w){
  if(!MALE){ MALE=new Set(); [...SENT.flatMap(s=>s.de),...WORDS.map(x=>x.ex.replace(/[\[\]]/g,'')),...(typeof GRAMMAR_SENT==='undefined'?[]:GRAMMAR_SENT).flatMap(s=>s.de)].forEach(z=>tokens(z).slice(1).forEach(t=>{ if(t[0]===t[0].toLowerCase()) MALE.add(t); })); }
  const m=w.toLowerCase(); return MALE.has(m)&&!/^(Sie|Ihnen|Ihr\w*|Essen|Morgen)$/.test(w)?m:w;
}
const wielka=t=>t?t[0].toUpperCase()+t.slice(1):t;
const zSzykiem=l=>[...l,...l.flatMap(szyki)];

// @@FEEDBACK-PANEL: panelFb() = panel Dobrze / Nie tym razem; opcja into:"#sel" wstawia go do karty zamiast na dół
/* ---------- panel po odpowiedzi: zawsze w tym samym miejscu ---------- */
const VERDICTS={wyglada:['ok','✓ Wygląda dobrze'], drobny:['almost fb-drobny','≈ Drobny błąd: rodzajnik, zaliczone'], szyk:['bad fb-szyk','↔ Prawie: zły szyk'], true:['ok','✓ Dobrze'], almost:['almost','≈ Prawie, zaliczone'], syn:['almost','≈ Chodziło o inne słówko'], false:['bad','✗ Nie tym razem']};
function panelFb({state, html='', buttons, onNext, into}){
  $('#fb')?.remove();
  /* same dobre słowa w złej kolejności: nadal błąd, ale inny tytuł i kolor */
  const [cls,title]=VERDICTS[state===false&&html.includes('data-szyk')?'szyk':state==='almost'&&html.includes('data-drobny')?'drobny':state]||['info',''], host=into&&$(into);
  if(host) host.innerHTML='';   /* into: wynik zastępuje pole wpisywania w tej samej karcie */
  $$('#view .exact').forEach(x=>x.remove());
  (host||view).insertAdjacentHTML('beforeend',`<div id="fb" class="fb fb-${cls}${host?' fb-inline':''}">${title?`<p class="verdict">${title}</p>`:''}<div class="fb-body">${html}</div><div class="fb-row">${buttons||'<button class="btn primary" id="next">Dalej</button>'}</div></div>`);
  const n=$('#next'); if(n){ n.onclick=onNext; n.focus({preventScroll:true}); }
  document.activeElement?.blur?.(); n?.focus({preventScroll:true});
  $('#fb').scrollIntoView({block:'nearest'});
  return $('#fb');
}

/* ---------- wzorzec po błędzie: poprawne zdanie z zaznaczoną poprawką, pod nim odpowiedź z zaznaczonym błędem i rodzaj błędu. Każda rzecz raz, bez powtarzania ---------- */
const rodzajeBledow=notes=>notes.split('<br>').map(x=>x.split(':')[0].replace('Brakuje','brakuje słowa').toLowerCase()).join(', ');
/* te same słowa co we wzorcu, tylko inaczej ustawione */
const tylkoSzyk=(val,m)=>{ const a=tokens(val).map(norm), b=tokens(m).map(norm); return a.join(' ')!==b.join(' ') && a.sort().join(' ')===b.sort().join(' '); };
const modelHTML=(r,val,m)=>{ const szyk=tylkoSzyk(val,m), rodzaj=szyk?'zły szyk':!r.far&&r.notes?rodzajeBledow(r.notes):'';
  return (r.far?`<p class="model">Poprawnie: ${tap(m)} ${say(m)}</p>`:`<p class="model">${(r.morf||r.good).replace(/<s>.*?<\/s> /g,'')} ${say(m)}</p>`)+
  (val.trim()?`<p class="you"${szyk?' data-szyk':''}${drobny(val,[m])?' data-drobny':''}><small>Twoja odpowiedź${rodzaj?' · '+rodzaj:''}</small>${r.you}</p>`:''); };

/* @@WIELKA-LITERA: zaliczamy, ale mówimy, które rzeczowniki napisano małą (Haus, nie haus) */
function maloLiterowe(val,models){
  const v=tokens(val);
  for(const m of [].concat(models)){ const t=tokens(m); if(t.length!==v.length||spelled(val)!==spelled(m)) continue;
    return t.filter((w,i)=>(i>0||t.length===1)&&/^[A-ZÄÖÜ]/.test(w)&&!/^(Sie|Ihnen|Ihr\w*)$/.test(w)&&v[i][0]===v[i][0].toLowerCase()); }
  return [];
}
const malaNota=(val,models)=>{ const l=maloLiterowe(val,models); return l.length?`<p class="note mala">Rzeczownik wielką literą: ${l.map(esc).join(', ')}</p>`:''; };

/* ---------- pasek postępu ---------- */
let pasek={w:0,n:0,i:0}; /* skąd pasek ma płynąć (nagłówek jest rysowany od nowa) */
const progress=(i,n)=>{ const w=n?i/n*100:0, od=pasek.n===n&&i>=pasek.i?pasek.w:w; pasek={w,n,i};
  return `<div class="progress" role="progressbar" aria-valuenow="${i}" aria-valuemax="${n}"><i style="width:${w}%;--od:${od}%"></i></div>`; };

// @@EX-HEADER: exHead() = jeden wiersz w ćwiczeniach z serią: wróć, pasek postępu, „3 z 10”, menu „…” (do niego trafia też trening)
const exMenu=body=>`<details class="menu-more exmenu"><summary class="mini" aria-label="Więcej opcji">…</summary><div>${body}</div></details>`;
const exHead=(title,back,i,n,menu='')=>`<header class="ph exh"><h1 class="sr">${title}</h1><div class="exrow"><a class="back" href="#/${back}">← wróć</a>${progress(i,n)}<span class="cnt">${i+1} z ${n}</span>${menu?exMenu(menu):''}</div></header>`;

/* ---------- reakcja od dotknięcia, klawiatura nadal działa ---------- */
function press(el, f){
  el.onpointerdown=e=>{ if(e.button) return; f(el); };
  el.onclick=e=>{ if(e.detail===0) f(el); };
}

/* @@PISANIE: gdy na ekranie jest pole do wpisania, a kursor z niego wypadł, pisanie i tak trafia do pola (Enter sprawdza),
   zamiast uruchamiać skróty albo zmieniać ekran */
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!(e.key.length===1||e.key==='Backspace'||e.key==='Enter')) return;
  const a=document.activeElement; if(a&&(a.matches('input:not([type=checkbox],[type=radio]),textarea,select')||a.isContentEditable)) return;
  if(a?.matches('button,a,summary')&&(e.key==='Enter'||e.key===' ')) return;
  const t=$$('#ti,#ni,#cwin,#zin,#tt,#dde,#ans,.card:not(details) textarea,.nowyf input',ARKUSZ?.el||view).find(x=>!x.disabled&&x.offsetParent); if(!t) return;
  e.stopImmediatePropagation(); t.focus({preventScroll:true}); if(t.setSelectionRange) t.setSelectionRange(t.value.length,t.value.length);
  if(e.key==='Enter'){ e.preventDefault(); t.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); }
},true);

/* ---------- @@UMLAUTY: dymek nad polem: po a, o, u, s proponuje ä, ö, ü, ß zamiast ostatniej litery ---------- */
(()=>{
  const bar=document.createElement('div'); bar.id='umlbar'; bar.hidden=true;
  document.body.append(bar);
  const ZAMIANY={a:'ä',o:'ö',u:'ü',s:'ß',A:'Ä',O:'Ö',U:'Ü',ss:'ß'};
  let field=null;
  const pisze=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
  /* bez aktywnego pola klawiatura już się chowa: od razu 0, żeby przyciski na dole nie zjeżdżały za nią */
  const place=()=>{ const v=window.visualViewport, kb=(v&&pisze()?Math.max(0,innerHeight-v.height-v.offsetTop):0)+'px'; 
    /* „Dodaj” jest zakładką: dopóki klawiatura się nie wysunie, dolny pasek zostaje, a umlauty stoją nad nim */
    const pasek=/^#\/dodaj/.test(location.hash)&&parseFloat(kb)<80; document.body.classList.toggle('znav',pasek&&!!field); if(!bar.hidden) dymek(); document.documentElement.style.setProperty('--kb',kb); };
  const koncowka=()=>{ if(!field) return ''; const v=field.value.slice(0,field.selectionStart??field.value.length); return (/(ss|[aouAOUs])$/.exec(v)||[''])[0]; };
  const dymek=()=>{ const k=koncowka(); bar.hidden=!k||!!window.KLAW?.wlasna||!field; if(bar.hidden) return;
    bar.innerHTML=`<button type="button" tabindex="-1">${ZAMIANY[k]}</button>`;
    const r=field.getBoundingClientRect(); bar.style.top=Math.max(4,r.top-bar.offsetHeight-4)+'px'; bar.style.left=Math.min(innerWidth-bar.offsetWidth-6,r.left+10)+'px'; };
  document.addEventListener('input',e=>{ if(e.target===field) dymek(); });
  document.addEventListener('selectionchange',()=>{ if(field&&document.activeElement===field) dymek(); });
  addEventListener('scroll',()=>{ if(!bar.hidden) dymek(); },{passive:true});
  const chowaj=()=>{ bar.hidden=true; document.body.classList.remove('typing','znav'); field=null; pilnuj.disconnect(); place(); };
  /* zablokowane po „Sprawdź” albo usunięte pole nie zawsze wysyła focusout, więc pilnujemy go osobno */
  const pilnuj=new MutationObserver(()=>{ if(field&&(field.disabled||!field.isConnected)) chowaj(); });
  document.addEventListener('focusin',e=>{ const t=e.target;
    if(t.matches('input[lang=de],textarea[lang=de]')){ field=t; document.body.classList.add('typing'); place(); dymek();
      pilnuj.disconnect(); pilnuj.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']}); } });
  /* dolny pasek nie może wskoczyć pod palec w trakcie kliknięcia (przycisk przy krawędzi traciłby klik): chowamy dopiero po puszczeniu */
  let wcisk=false; document.addEventListener('pointerdown',()=>wcisk=true,true); ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>wcisk=false,true));
  document.addEventListener('focusout',e=>{ if(e.target!==field) return; if(!wcisk) return chowaj();
    const stare=field, po=()=>setTimeout(()=>{ if(field===stare&&document.activeElement!==stare) chowaj(); },60);
    ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,po,{once:true})); });
  bar.addEventListener('pointerdown',e=>{ e.preventDefault(); const b=e.target.closest('button'), k=koncowka(); if(!b||!field||!k) return;
    const c=field.selectionStart; field.setRangeText(b.textContent,c-k.length,field.selectionEnd,'end'); field.dispatchEvent(new Event('input',{bubbles:true})); });
  /* @@POLE-I-PRZYCISKI: przyciski pod polem stoją w miejscu (css @@CSS-POLE), a dotknięcie ich nie chowa klawiatury przed kliknięciem.
     iPhone zdejmuje fokus między dotknięciem a kliknięciem: układ się przesuwał i pierwsze dotknięcie przepadało. */
  document.addEventListener('mousedown',e=>{ if(field&&e.target.closest('.exact button, .fb-row button, .wpolu button')) e.preventDefault(); });
  /* klawiatura właśnie się wysunęła i zasłania główny przycisk: raz podjeżdżamy, potem nic się już nie rusza */
  let bylaKl=false; window.visualViewport?.addEventListener('resize',()=>{ const v=window.visualViewport, jest=pisze()&&innerHeight-v.height>120; if(jest&&!bylaKl) setTimeout(()=>{
    doZadania(); },80); bylaKl=jest; });
  /* góra zadania tuż pod paskiem stanu, o ile pole zostaje nad klawiaturą: wtedy widać i zdanie, i to, co się pisze */
  const doZadania=()=>{ const v=window.visualViewport, karta=field?.closest('.card'), glowa=$('#view .ph.exh'); if(!karta||!glowa||innerWidth>=960) return;
    const gora=v.offsetTop+Math.max(0,parseFloat(getComputedStyle(glowa).paddingTop)-4), dol=v.offsetTop+v.height-8;
    const d=Math.max(field.getBoundingClientRect().bottom-dol, karta.getBoundingClientRect().top-gora); if(Math.abs(d)>1) scrollBy(0,d); };
  /* iPhone potrafi przewinąć jeszcze raz przy pierwszej literze */
  let pierwsza=null; document.addEventListener('input',e=>{ if(e.target===field&&pierwsza!==field&&window.visualViewport&&innerHeight-visualViewport.height>120){ pierwsza=field; setTimeout(doZadania,60); } });
  window.visualViewport?.addEventListener('resize',place); window.visualViewport?.addEventListener('scroll',place);
  on('route',chowaj);
})();
