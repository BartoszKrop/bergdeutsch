'use strict';
const view = $('#view');
const NAV = [['start','Start','M3 11l9-8 9 8v10h-6v-6H9v6H3z'],['slowka','Słówka','M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm2 5h10M7 12h10M7 16h6'],
 ['tlumacz','Tłumaczenia','M3 5h10M8 3v2M11 5c-1 5-4 8-8 10M5 9c1 3 4 5 7 6M13 21l4-10 4 10M14.5 18h5'],['cwicz','Ćwiczenia','M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10'],
 ['dialogi','Dialogi','M4 4h16v12H9l-5 4z'],['gramatyka','Gramatyka','M4 5c3-2 6-1 8 1 2-2 5-3 8-1v14c-3-2-6-1-8 1-2-2-5-3-8-1zM12 6v14'],
 ['slang','Slang','M13 2L4 14h7l-1 8 9-12h-7z'],['swiss','Schwiizerdütsch','M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
 ['plan','Plan i cele','M5 21V4h11l-1.5 4L16 12H5'],['wiecej','Ustawienia','M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2']];
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
$('#nav').innerHTML = NAV.map(([id,n,d])=>`<a href="#/${id}" data-id="${id}">${icon(d)}<span>${n}</span></a>`).join('');

window.updateChrome = () => {
  const n=S.days[today()]||0;
  $('#streak').textContent=streak(); $('#todayN').textContent=n+'/'+S.goal;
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
