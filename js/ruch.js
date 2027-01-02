'use strict';
/* @@RUCH: animacje przez Web Animations, bez wpływu na logikę: ekran jest gotowy od razu, animacja tylko go pokazuje.
   Przy systemowym ograniczeniu ruchu wszystko jest wyłączone. Style stałych elementów: @@CSS-RUCH w css/7-gramatyka-listy.css */
const RUCH=(()=>{
  const cicho=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate;
  const E='cubic-bezier(.2,.8,.2,1)', graj=(el,k,ms,o={})=>el&&!cicho()?el.animate(k,{duration:ms,easing:E,...o}):null;
  /* kopia elementu leżąca w tym samym miejscu; znika sama po animacji */
  function kopia(el){ if(!el||cicho()) return null; const r=el.getBoundingClientRect(), c=el.cloneNode(true);
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id')); c.setAttribute('aria-hidden','true'); c.classList.remove('slide'); c.classList.add('kopia');
    Object.assign(c.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'}); return c; }
  const odejdz=(c,k,ms)=>{ if(!c) return; $$('body>.kopia').forEach(x=>x.remove()); document.body.append(c); c.animate(k,{duration:ms,easing:'ease-in',fill:'forwards'}); setTimeout(()=>c.remove(),ms); };
  /* odwrócenie fiszki: stary bok do połowy obrotu, potem nowy */
  function odwroc(stary){ const n=$('#flash'); if(!stary||!n) return; const P='perspective(1100px) ';
    odejdz(stary,[{transform:P+'rotateY(0)'},{transform:P+'rotateY(90deg)'}],120);
    graj(n,[{transform:P+'rotateY(-90deg)',opacity:1},{transform:P+'rotateY(0)',opacity:1}],120,{delay:120,fill:'backwards',easing:'ease-out'}); }
  /* ocena: karta odlatuje w stronę oceny, następna wyłania się spod niej */
  function rzuc(stary,prawo,dx=0){ if(!stary) return; const z=prawo?1:-1; stary.style.boxShadow=`inset 0 0 0 100vmax ${prawo?'rgba(20,128,74,.2)':'rgba(192,43,60,.2)'}`;
    odejdz(stary,[{transform:`translateX(${dx}px) rotate(${dx/30}deg)`,opacity:1},{transform:`translateX(${z*(innerWidth*.6+240)}px) rotate(${z*16}deg)`,opacity:.5}],260);
    graj($('#flash'),[{transform:'scale(.94)',opacity:.4},{transform:'none',opacity:1}],260); }
  /* przejście między ekranami: w głąb z prawej, z powrotem z lewej, zakładki z dołu; zadania tylko przez przenikanie (mają przyciski fixed) */
  let bylo=null; const glebia=(n,a)=>$(`#nav a.tab[data-id="${CSS.escape(n)}"]`)?0:1+a.length;
  on('routed',(n='start',a=[])=>{ n=n||'start'; const g=glebia(n,a), p=bylo; bylo={n,g,k:n+'/'+a.join('/')}; if(!p||p.k===bylo.k) return;
    /* przyklejony tytuł: animacja całego #view chowała go na chwilę pod górnym paskiem (albo zrzucała niżej),
       więc przenika sama treść pod nagłówkiem */
    const h=$('#view>.ph:not(.exh)>.back');
    if(h&&getComputedStyle(h).position==='fixed') return void [...view.children].filter(c=>!c.matches('.ph')).forEach(c=>graj(c,[{opacity:0},{opacity:1}],180));
    if($('#view .ph.exh, #zbar')) return void graj(view,[{opacity:0},{opacity:1}],180);
    const x=g>p.g?18:g<p.g?-18:0; graj(view,[{opacity:0,transform:x?`translateX(${x}px)`:'translateY(8px)'},{opacity:1,transform:'none'}],240); });
  return {kopia,odwroc,rzuc,graj};
})();
