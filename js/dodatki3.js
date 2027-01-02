'use strict';
/* dodatki z przeglądu, część 3: lista słówek w talii */
/* @@LISTA: talia: zasłonięta kolumna, gęste wiersze (reszta po dotknięciu) i grupy od najsłabszych */
const stan=w=>{ const c=S.srs[w.id]; return !c?3:c.lapses>0&&c.ivl<7?0:c.ivl<7?1:2; };
const GRUPY_STANU=['Uciekają','W nauce','Utrwalone','Nowe'];
let zaslon='';
function ulozListe(){
  const ul=$('#talia'); if(!ul) return; ul.classList.add('gesta');
  const id=id_=>BY_ID[id_], li=[...ul.querySelectorAll(':scope>li:not(.poz)')];
  const slowo_=l=>{ const x=l.querySelector('[data-edit],[data-star]'); return x&&id(x.dataset.edit||x.dataset.star); };
  if(S.slabeNajpierw){ for(let b;(b=view.querySelector('.wiecej'));) b.click(); li.length=0; li.push(...ul.querySelectorAll(':scope>li:not(.poz)')); $$(':scope>li.poz',ul).forEach(x=>x.remove()); const g=[[],[],[],[]]; li.forEach(l=>{ const w=slowo_(l); g[w?stan(w):3].push(l); });
    g.forEach((l,k)=>{ if(!l.length) return; ul.insertAdjacentHTML('beforeend',`<li class="poz"><h2>${GRUPY_STANU[k]} (${l.length})</h2></li>`); l.forEach(x=>ul.append(x)); }); }
  const znacz=()=>$$(':scope>li:not(.poz)',ul).forEach(l=>{ const w=slowo_(l); if(w) l.dataset.zn=stan(w); });
  znacz(); new MutationObserver(znacz).observe(ul,{childList:true});
}
on('routed',(name,a=[])=>{
  if(name!=='slowka'||!a[0]||a[0]==='tematy') return; const ul=$('#talia'); if(!ul||!ul.querySelector('b')) return;
  const bar=()=>`<div class="lbar"><div class="seg" role="group" aria-label="Zasłoń">${[['','Wszystko'],['pl','Zasłoń PL'],['de','Zasłoń DE']].map(([v,n])=>`<button type="button" data-zas="${v}" class="${zaslon===v?'on':''}" aria-pressed="${zaslon===v}">${n}</button>`).join('')}</div><button type="button" class="mini" id="slabe" aria-pressed="${!!S.slabeNajpierw}" aria-label="Od najsłabszych" title="Od najsłabszych">${svgIc('swapv')}Najsłabsze</button></div>`;
  ul.insertAdjacentHTML('beforebegin',bar()); ul.dataset.zas=zaslon;
  $$('[data-zas]').forEach(b=>b.onclick=()=>{ zaslon=b.dataset.zas; ul.dataset.zas=zaslon; $$('.odk',ul).forEach(x=>x.classList.remove('odk')); $$('[data-zas]').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); });
  $('#slabe').onclick=()=>{ S.slabeNajpierw=!S.slabeNajpierw; save(); const y=scrollY; route(); scrollTo(0,y); };
  ul.addEventListener('click',e=>{ const l=e.target.closest('li:not(.poz,.edyt)'); if(!l||e.target.closest('button,input,label,.w')) return; if(ul.dataset.zas&&!l.classList.contains('odk')) l.classList.add('odk'); else l.classList.toggle('otw'); });
  ulozListe();
});
