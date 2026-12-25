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

// @@FEEDBACK-PANEL: panelFb() = panel Dobrze / Nie tym razem; opcja into:"#sel" wstawia go do karty zamiast na dół
/* ---------- panel po odpowiedzi: zawsze w tym samym miejscu ---------- */
const VERDICTS={true:['ok','✓ Dobrze'], almost:['almost','≈ Prawie, zaliczone'], false:['bad','✗ Nie tym razem']};
function panelFb({state, html='', buttons, onNext, into}){
  $('#fb')?.remove();
  const [cls,title]=VERDICTS[state]||['info',''], host=into&&$(into);
  if(host) host.innerHTML='';   /* into: wynik zastępuje pole wpisywania w tej samej karcie */
  $$('#view .exact').forEach(x=>x.remove());
  (host||view).insertAdjacentHTML('beforeend',`<div id="fb" class="fb fb-${cls}${host?' fb-inline':''}">${title?`<p class="verdict">${title}</p>`:''}<div class="fb-body">${html}</div><div class="fb-row">${buttons||'<button class="btn primary" id="next">Dalej</button>'}</div></div>`);
  const n=$('#next'); if(n){ n.onclick=onNext; n.focus({preventScroll:true}); }
  document.activeElement?.blur?.(); n?.focus({preventScroll:true});
  $('#fb').scrollIntoView({block:'nearest'});
  return $('#fb');
}

/* ---------- wzorzec po błędzie: najpierw czysty model z głośnikiem, pod nim mniejszą czcionką odpowiedź ---------- */
const modelHTML=(r,val,m)=>(r.far?`<p class="model">Poprawnie: ${tap(m)} ${say(m)}</p>`:`<p class="model">${r.good} ${say(m)}</p>${r.notes?`<p class="why">${r.notes}</p>`:''}`)+
  `<p class="you"><small>Twoja odpowiedź</small>${val.trim()?r.you:'—'}</p>`;

/* ---------- pasek postępu ---------- */
const progress=(i,n)=>`<div class="progress" role="progressbar" aria-valuenow="${i}" aria-valuemax="${n}"><i style="width:${n?i/n*100:0}%"></i></div>`;

// @@EX-HEADER: exHead() = jeden wiersz w ćwiczeniach z serią: wróć, pasek postępu, „3 z 10”, menu „…” (do niego trafia też trening)
const exMenu=body=>`<details class="menu-more exmenu"><summary class="mini" aria-label="Więcej opcji">…</summary><div>${body}</div></details>`;
const exHead=(title,back,i,n,menu='')=>`<header class="ph exh"><h1 class="sr">${title}</h1><div class="exrow"><a class="back" href="#/${back}">← wróć</a>${progress(i,n)}<span class="cnt">${i+1} z ${n}</span>${menu?exMenu(menu):''}</div></header>`;

/* ---------- reakcja od dotknięcia, klawiatura nadal działa ---------- */
function press(el, f){
  el.onpointerdown=e=>{ if(e.button) return; f(el); };
  el.onclick=e=>{ if(e.detail===0) f(el); };
}

/* ---------- pasek z umlautami nad klawiaturą, dla wszystkich pól po niemiecku ---------- */
(()=>{
  const bar=document.createElement('div'); bar.id='umlbar'; bar.hidden=true;
  bar.innerHTML=['ä','ö','ü','ß','Ä','Ö','Ü'].map(c=>`<button type="button" tabindex="-1">${c}</button>`).join('');
  document.body.append(bar);
  let field=null;
  const pisze=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
  /* bez aktywnego pola klawiatura już się chowa: od razu 0, żeby przyciski na dole nie zjeżdżały za nią */
  const place=()=>{ const v=window.visualViewport, kb=(v&&pisze()?Math.max(0,innerHeight-v.height-v.offsetTop):0)+'px'; 
    /* „Dodaj” jest zakładką: dopóki klawiatura się nie wysunie, dolny pasek zostaje, a umlauty stoją nad nim */
    const pasek=/^#\/dodaj/.test(location.hash)&&parseFloat(kb)<80; document.body.classList.toggle('znav',pasek&&!!field); bar.style.bottom=pasek?$('#nav').offsetHeight+'px':kb; document.documentElement.style.setProperty('--kb',kb); };
  const chowaj=()=>{ bar.hidden=true; document.body.classList.remove('typing','znav'); field=null; pilnuj.disconnect(); place(); };
  /* zablokowane po „Sprawdź” albo usunięte pole nie zawsze wysyła focusout, więc pilnujemy go osobno */
  const pilnuj=new MutationObserver(()=>{ if(field&&(field.disabled||!field.isConnected)) chowaj(); });
  document.addEventListener('focusin',e=>{ const t=e.target;
    if(t.matches('input[lang=de],textarea[lang=de]')){ field=t; bar.hidden=!!window.KLAW?.wlasna; document.body.classList.add('typing'); place();
      pilnuj.disconnect(); pilnuj.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']}); } });
  /* dolny pasek nie może wskoczyć pod palec w trakcie kliknięcia (przycisk przy krawędzi traciłby klik): chowamy dopiero po puszczeniu */
  let wcisk=false; document.addEventListener('pointerdown',()=>wcisk=true,true); ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>wcisk=false,true));
  document.addEventListener('focusout',e=>{ if(e.target!==field) return; if(!wcisk) return chowaj();
    const stare=field, po=()=>setTimeout(()=>{ if(field===stare&&document.activeElement!==stare) chowaj(); },60);
    ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,po,{once:true})); });
  bar.addEventListener('pointerdown',e=>{ e.preventDefault(); const b=e.target.closest('button'); if(!b||!field) return;
    field.setRangeText(b.textContent,field.selectionStart,field.selectionEnd,'end'); field.dispatchEvent(new Event('input',{bubbles:true})); });
  /* @@POLE-I-PRZYCISKI: przyciski pod polem stoją w miejscu (css @@CSS-POLE), a dotknięcie ich nie chowa klawiatury przed kliknięciem.
     iPhone zdejmuje fokus między dotknięciem a kliknięciem: układ się przesuwał i pierwsze dotknięcie przepadało. */
  document.addEventListener('mousedown',e=>{ if(field&&e.target.closest('.exact button, .fb-row button')) e.preventDefault(); });
  /* klawiatura właśnie się wysunęła i zasłania główny przycisk: raz podjeżdżamy, potem nic się już nie rusza */
  let bylaKl=false; window.visualViewport?.addEventListener('resize',()=>{ const v=window.visualViewport, jest=pisze()&&innerHeight-v.height>120; if(jest&&!bylaKl) setTimeout(()=>{
    const b=field&&innerWidth<960&&$('#view .ph.exh')&&$('#view .exact .primary'); if(!b) return; const d=b.getBoundingClientRect().bottom-(v.offsetTop+v.height-(bar.hidden?0:bar.offsetHeight)-8); if(d>0) scrollBy(0,d); },80); bylaKl=jest; });
  window.visualViewport?.addEventListener('resize',place); window.visualViewport?.addEventListener('scroll',place);
  on('route',chowaj);
})();
