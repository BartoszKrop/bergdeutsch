'use strict';
const view = $('#view');
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

function countTo(el,to,fmt){
  const from=+el.dataset.v||0; el.dataset.v=to; cancelAnimationFrame(el.raf);
  if(from===to || Math.abs(to-from)>200 || matchMedia('(prefers-reduced-motion: reduce)').matches){ el.textContent=fmt(to); return; }
  const t0=performance.now(), step=t=>{ const p=Math.min(1,(t-t0)/300); el.textContent=fmt(Math.round(from+(to-from)*p)); if(p<1) el.raf=requestAnimationFrame(step); };
  el.raf=requestAnimationFrame(step);
}
on('track',(n,just)=>{ if(!just) return; const t=$('#goaltrack'); t.classList.remove('goalflash'); void t.offsetWidth; t.classList.add('goalflash'); });
window.updateChrome = () => {
  const n=S.days[today()]||0;
  $('#streak').textContent=streak(); countTo($('#todayN'),n,v=>v+'/'+S.goal);
  $('#goalbar').style.width=Math.min(100,n/S.goal*100)+'%';
};
const head=(t,sub,back)=>`<header class="ph">${back?`<a class="back" href="#/${back}">← wróć</a>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
const say=(t,label='Posłuchaj')=>`<button class="icon" data-say="${esc(t)}" aria-label="${label}" title="${label}">${icon('M4 9h4l5-4v14l-5-4H4zM16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12')}</button>`;
// @@LEVELS: trzy poziomy wyglądu (docs/WYGLAD.md): lead() = karta główna, tile() = wiersz listy .list, kafelki .menu rysuje js/nav.js
const tile=(href,t,d,extra='')=>`<a class="tile" href="${href}">${tileIcon(href)}<div><h3>${t}</h3>${d?`<p>${d}</p>`:''}${extra}</div></a>`;
const lead=(href,t,d,btn)=>`<section class="card lead"><h2>${t}</h2>${d?`<p>${d}</p>`:''}<a class="btn primary wide" href="${href}">${btn}</a></section>`;

/* ================= WSPÓLNE ================= */
function copy(text){ navigator.clipboard?.writeText(text).then(()=>toast('Skopiowane. Wklej do czatu z Claude.'),()=>prompt('Skopiuj:',text)); }

function done(title,msg,back){
  view.innerHTML=head(title,'')+`<div class="card center"><p>${msg}</p><div class="row center"><a class="btn primary" href="#/start">Na start</a><a class="btn" href="#/${back}">Więcej</a></div></div>`;
  emit('done',title,msg,back);
}
// @@KEYS-HANDLER: keys(fn) = skróty klawiszowe widoku (spacja, 1/2, Enter)
let keyH=null; function keys(h){ keyH=h; }
document.addEventListener('keydown',e=>{ if(keyH && !/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)) keyH(e); });
// @@KEYS-ARROWS: ↑↓ wybór odpowiedzi, → zatwierdź / dalej (działa globalnie)
/* strzałki w zadaniach z wyborem: ↑↓ zaznaczają odpowiedź, → zatwierdza ją; po dobrej odpowiedzi → idzie dalej */
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!/^Arrow(Up|Down|Right)$/.test(e.key)) return;
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable) return;
  const opts=$$('#view .opts button:not(:disabled), #view #cwo button:not(:disabled)');
  if(opts.length){
    let k=opts.findIndex(b=>b.classList.contains('sel'));
    if(e.key==='ArrowRight'){ if(k<0) return; e.preventDefault(); opts[k].click(); return; }
    e.preventDefault(); opts.forEach(b=>b.classList.remove('sel'));
    k = k<0 ? (e.key==='ArrowDown'?0:opts.length-1) : (k+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;
    opts[k].classList.add('sel'); opts[k].scrollIntoView({block:'nearest'}); return;
  }
  if(e.key!=='ArrowRight') return;
  const fb=$('#fb'); if(!fb) return;
  const next=$('#next',fb) || (/fb-(ok|almost)/.test(fb.className) ? $('.btn.primary',fb) : null);
  if(next){ e.preventDefault(); next.click(); }
});
