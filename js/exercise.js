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
/* postęp jako droga: szlak po grani, w trybie Biznesowym zwykły pasek */
const GRAN=[[0,72],[34,62],[76,67],[120,55],[166,60],[214,50],[262,56],[312,46],[352,50]];
function droga(i,n){
  if(S.mode==='sgh') return '';
  const p=n?i/n:0;
  const x0=GRAN[1][0], x1=GRAN[7][0], x=x0+(x1-x0)*p, k=GRAN.findIndex((q,j)=>j&&q[0]>=x), [a,b]=[GRAN[k-1],GRAN[k]], y=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]), L=q=>q.map(z=>z.join(' ')).join('L');
  return `<svg class="droga" viewBox="0 0 390 84" preserveAspectRatio="none" aria-hidden="true"><path class="g1" d="M0 44l60-28 44 18 66-32 52 28 58-24 50 22 60-20v76H0z"/><path class="g3" d="M${L(GRAN)}L390 40V84H0z"/><path class="todo" d="M${L([[x,y],...GRAN.slice(k,8)])}"/><path class="walked" d="M${L([GRAN[1],...GRAN.slice(2,k),[x,y]])}"/><path class="tu0" d="M${x} ${y}h.01"/><path class="tu" d="M${x} ${y}h.01"/><path class="flagp" d="M312 46V31"/><path class="flagf" d="M312 31l13 4-13 4z"/></svg>`;
}
const exHead=(title,back,i,n,menu='')=>`<header class="ph exh">${droga(i,n)}<h1 class="sr">${title}</h1><div class="exrow"><a class="back" href="#/${back}">← wróć</a>${progress(i,n)}<span class="cnt">${i+1} z ${n}</span>${menu?exMenu(menu):''}</div></header>`;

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
  const place=()=>{ const v=window.visualViewport, kb=(v?Math.max(0,innerHeight-v.height-v.offsetTop):0)+'px'; 
    /* „Dodaj” jest zakładką: dopóki klawiatura się nie wysunie, dolny pasek zostaje, a umlauty stoją nad nim */
    const pasek=/^#\/dodaj/.test(location.hash)&&parseFloat(kb)<80; document.body.classList.toggle('znav',pasek&&!!field); bar.style.bottom=pasek?$('#nav').offsetHeight+'px':kb; document.documentElement.style.setProperty('--kb',kb); };
  const chowaj=()=>{ bar.hidden=true; document.body.classList.remove('typing','znav'); field=null; pilnuj.disconnect(); };
  /* zablokowane po „Sprawdź” albo usunięte pole nie zawsze wysyła focusout, więc pilnujemy go osobno */
  const pilnuj=new MutationObserver(()=>{ if(field&&(field.disabled||!field.isConnected)) chowaj(); });
  document.addEventListener('focusin',e=>{ const t=e.target;
    if(t.matches('input[lang=de],textarea[lang=de]')){ field=t; bar.hidden=!!window.KLAW?.wlasna; document.body.classList.add('typing'); place();
      pilnuj.disconnect(); pilnuj.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']}); } });
  document.addEventListener('focusout',e=>{ if(e.target===field) chowaj(); });
  bar.addEventListener('pointerdown',e=>{ e.preventDefault(); const b=e.target.closest('button'); if(!b||!field) return;
    field.setRangeText(b.textContent,field.selectionStart,field.selectionEnd,'end'); field.dispatchEvent(new Event('input',{bubbles:true})); });
  window.visualViewport?.addEventListener('resize',place); window.visualViewport?.addEventListener('scroll',place);
  on('route',chowaj);
})();
