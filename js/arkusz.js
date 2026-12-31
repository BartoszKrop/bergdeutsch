'use strict';
/* @@ARKUSZ: arkusz wysuwany od dołu (na komputerze okienko na środku) nad bieżącym ekranem, bez zmiany adresu.
   arkusz(tytuł, html, {po, link}) → {el, zamknij}; po(trasa) po zamknięciu (trasa = zamknęła go zmiana ekranu), link = html obok tytułu. Zamyka go tło, ×, Esc, gest „wstecz” i zmiana ekranu. */
let ARKUSZ=null;
function arkusz(tytul,html,{po,link='',cls=''}={}){
  ARKUSZ?.zamknij();
  const skad=document.activeElement, el=document.createElement('div'); el.id='ark'; el.className=cls;
  el.innerHTML=`<div class="arkb" role="dialog" aria-modal="true" aria-label="${esc(tytul)}"><header><h2>${esc(tytul)}</h2>${link}<button type="button" class="arkx" aria-label="Zamknij">${icon('M6 6l12 12M18 6L6 18')}</button></header><div class="arkt">${html}</div></div>`;
  let cw=null, jest=true;
  const zamknij=trasa=>{ if(!jest) return; jest=false; ARKUSZ=null; cw?.destroy(); zjedz(el,trasa===true); document.documentElement.classList.remove('zarkuszem'); if(skad?.isConnected) skad.focus?.({preventScroll:true}); po?.(trasa===true); };
  try{ if(window.CloseWatcher){ cw=new CloseWatcher(); cw.onclose=()=>zamknij(); } }catch(e){ cw=null; }
  /* skróty ćwiczenia pod spodem nie reagują na pisanie w arkuszu; Tab zostaje w środku */
  el.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Escape'&&!e.defaultPrevented){ e.preventDefault(); return zamknij(); }
    if(e.key!=='Tab') return; const f=$$('button,a[href],input,select',el).filter(x=>!x.disabled&&x.offsetParent), a=f[0], z=f.at(-1);
    if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } });
  el.onclick=e=>{ if(e.target===el||e.target.closest('.arkx')) zamknij(); };
  /* dotknięcie nagłówka nie zabiera fokusu polu: klawiatura by się schowała i arkusz uciekł spod palca */
  $('header',el).onpointerdown=$('header',el).onmousedown=e=>e.preventDefault();
  document.body.append(el); document.documentElement.classList.add('zarkuszem'); przeciagnij(el,zamknij); $('.arkx',el).focus({preventScroll:true});
  return ARKUSZ={el,zamknij,hash:location.hash};
}
/* @@ARKUSZ-PRZECIAGNIJ: arkusz stojący na dole można zsunąć palcem za nagłówek; puszczony po 90 px albo szybkim ruchem się zamyka, inaczej wraca */
function przeciagnij(el,zamknij){
  const b=$('.arkb',el), h=$('header',el); if(innerWidth>=960||$('.dform,.nowyf,.zm',el)) return; /* te stoją u góry, jak w css */
  el.classList.add('doldol'); let y0=null, dy=0, t0=0;
  h.addEventListener('pointerdown',e=>{ if(e.button||e.target.closest('button,a')) return; y0=e.clientY; dy=0; t0=e.timeStamp; try{ h.setPointerCapture(e.pointerId); }catch(x){} b.style.transition='none'; });
  h.addEventListener('pointermove',e=>{ if(y0===null) return; dy=Math.max(0,e.clientY-y0); b.style.transform=`translateY(${dy}px)`; });
  const pusc=e=>{ if(y0===null) return; y0=null;
    if(e.type==='pointerup'&&(dy>90||dy>30&&dy/(e.timeStamp-t0)>.6)) return zamknij();
    b.style.transition='transform .18s cubic-bezier(.2,.8,.2,1)'; b.style.transform=''; };
  h.addEventListener('pointerup',pusc); h.addEventListener('pointercancel',pusc);
}
/* zamknięty arkusz zsuwa się w dół (180 ms) i dopiero znika; po zmianie ekranu i przy ograniczonym ruchu od razu */
function zjedz(el,odRazu){
  const b=$('.arkb',el); if(odRazu||!b.animate||matchMedia('(prefers-reduced-motion:reduce)').matches) return el.remove();
  el.removeAttribute('id'); el.classList.add('ark-zamyka'); el.inert=true;
  b.animate([{transform:b.style.transform||'none'},{transform:'translateY(100%)'}],{duration:180,easing:'ease-in',fill:'forwards'}); el.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});
  setTimeout(()=>el.remove(),180);
}
/* @@MENU-ARKUSZ: menu „…” w ćwiczeniach otwiera arkusz; przełączniki przenoszą się do niego razem z obsługą i wracają po zamknięciu */
document.addEventListener('click',e=>{ const s=e.target.closest?.('details.exmenu>summary'); if(!s) return; e.preventDefault();
  const d=s.parentElement, tresc=d.querySelector(':scope>div'); if(!tresc) return;
  const tu=document.createElement('div'), a=arkusz('Opcje','',{cls:'opcje',po:()=>{ if(d.isConnected) tresc.append(...tu.childNodes); }}), t=$('.arkt',a.el); tu.append(...tresc.childNodes); t.append(tu);
  t.addEventListener('change',()=>{ if(!d.isConnected) a.zamknij(); });
  t.addEventListener('click',x=>{ if(x.target.closest('button,a')) setTimeout(a.zamknij,0); }); });
/* odświeżenie tego samego ekranu w tle nie zamyka arkusza */
on('route',()=>{ if(ARKUSZ&&ARKUSZ.hash!==location.hash) ARKUSZ.zamknij(true); });
