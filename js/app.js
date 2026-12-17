'use strict';
const view = $('#view');
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

function countTo(el,to,fmt){
  const from=+el.dataset.v||0; el.dataset.v=to; cancelAnimationFrame(el.raf);
  if(from===to || Math.abs(to-from)>200 || matchMedia('(prefers-reduced-motion: reduce)').matches){ el.textContent=fmt(to); return; }
  const t0=performance.now(), step=t=>{ const p=Math.min(1,(t-t0)/300); el.textContent=fmt(Math.round(from+(to-from)*p)); if(p<1) el.raf=requestAnimationFrame(step); };
  el.raf=requestAnimationFrame(step);
}
on('track',(n,just)=>{ if(!just) return; const t=$('#goaltrack'); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); });
window.updateChrome = () => {
  const n=S.days[today()]||0;
  $('#streak').textContent=streak(); countTo($('#todayN'),n,v=>v+'/'+S.goal);
  $('#goalbar').style.width=Math.min(100,n/S.goal*100)+'%';
};
const head=(t,sub,back)=>`<header class="ph">${back?`<a class="back" href="#/${back}">← wróć</a>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
const say=(t,label='Posłuchaj')=>`<button class="icon" data-say="${esc(t)}" aria-label="${label}" title="${label}">${icon('M4 9h4l5-4v14l-5-4H4zM16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12')}</button>`;
const tile=(href,t,d,extra='')=>`<a class="card tile" href="${href}"><h3>${t}</h3><p>${d}</p>${extra}</a>`;

/* ================= WSPÓLNE ================= */
function copy(text){ navigator.clipboard?.writeText(text).then(()=>toast('Skopiowane. Wklej do czatu z Claude.'),()=>prompt('Skopiuj:',text)); }

function done(title,msg,back){
  view.innerHTML=head(title,'')+`<div class="card center"><p>${msg}</p><div class="row center"><a class="btn primary" href="#/start">Na start</a><a class="btn" href="#/${back}">Więcej</a></div></div>`;
  emit('done',title,msg,back);
}
let keyH=null; function keys(h){ keyH=h; }
document.addEventListener('keydown',e=>{ if(keyH && !/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)) keyH(e); });
