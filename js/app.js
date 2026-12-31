'use strict';
/* nagłówek head(), tile(), lead(), klawisze, ekran ukończenia */
const view = $('#view');
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

/* @@KOLKO: dzisiejszy cel jako kółko wokół inicjału; dotknięcie pokazuje szczegóły (js/nav.js) */
on('track',(n,just)=>{ if(!just) return; const t=$('#avatar'); t.classList.remove('goalflash'); void t.offsetWidth; t.classList.add('goalflash'); });
window.updateChrome=()=>{ const a=$('#avatar'), n=S.days[today()]||0; if(!a) return; const p=Math.min(100,n/S.goal*100);
  a.style.setProperty('--p',p+'%'); a.classList.toggle('pelne',p>=100);
  a.setAttribute('aria-label',`Profil: ${ME?.name||''}`+(freeMode()?'':`. Dziś ${n} z ${S.goal}, seria ${streak()}`)); };
/* na telefonie w nagłówku mieści się jedna linia: dłuższy opis (np. zasady gry) stoi pod nim, @@CSS-NAGLOWEK */
const dlugi=t=>String(t||'').replace(/<[^>]*>/g,'').length>50;
const head=(t,sub,back)=>`<header class="ph${dlugi(sub)?' phk':''}">${back?`<a class="back" href="#/${back}">← wróć</a>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</header>${dlugi(sub)?`<p class="phd">${sub}</p>`:''}`;
const say=(t,label='Posłuchaj')=>`<button class="icon" data-say="${esc(t)}" aria-label="${label}" title="${label}">${icon('M4 9h4l5-4v14l-5-4H4zM16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12')}</button>`;
// @@LEVELS: trzy poziomy wyglądu (docs/WYGLAD.md): lead() = karta główna, tile() = wiersz listy .list, kafelki .menu rysuje js/nav.js
const tile=(href,t,d,extra='')=>`<a class="tile" href="${href}">${tileIcon(href)}<div><h3>${t}</h3>${d?`<p>${d}</p>`:''}${extra}</div></a>`;
/* nagłówek zwijanej grupy na liście: ikona, nazwa i podpis jak w tile() */
const grupa=(ikona,n,opis)=>`<summary class="gtile"><span class="ti">${svgIc(ikona)}</span><div><h3>${n}</h3><p>${opis}</p></div></summary>`;
/* 1 dialog, 2 dialogi, 5 dialogów */
const ileCzego=(n,[a,b,c])=>n+' '+(n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c);
const lead=(href,t,d,btn)=>`<section class="card lead"><h2>${t}</h2>${d?`<p>${d}</p>`:''}<a class="btn primary wide" href="${href}">${btn}</a></section>`;

/* ================= WSPÓLNE ================= */
function copy(text){ navigator.clipboard?.writeText(text).then(()=>toast('Skopiowane. Wklej do czatu z Claude.'),()=>prompt('Skopiuj:',text)); }

// @@DONE: done() = ekran ukończenia. Bez opts to zwykły komunikat; opts={missed:[{de,pl}], retry} pokazuje, co poszło źle, z głośnikiem i „powtórz te”
function done(title,msg,back,opts){
  if(!opts){
    view.innerHTML=head(title,'')+`<div class="card center"><p>${msg}</p><div class="row center"><a class="btn primary" href="#/start">Na start</a><a class="btn" href="#/${back}">Więcej</a></div></div>`;
    return emit('done',title,msg,back,false);
  }
  const missed=(opts.missed||[]).filter((x,i,a)=>a.findIndex(y=>y.de===x.de)===i);
  view.innerHTML=finish(title,`<p>${msg}</p>`,`<div class="row center"><a class="btn primary" href="#/start">Na start</a><a class="btn" href="#/${back}">Więcej</a></div>`)+missedList(missed,opts.retry);
  if(missed.length&&opts.retry) $('#retry').onclick=()=>{ window.scrollTo(0,0); opts.retry(); };
  emit('done',title,msg,back,true);
  if(missed.length) emit('missed',missed);
}
/* na ekranie końca kropka dochodzi szlakiem do swojego miejsca (szlak = utrwalone słówka) */
const dojscie=()=>requestAnimationFrame(()=>{ const t=$('.fin .hills .tu'), w=$('.fin .hills .walked'); if(!t||!w||!window.RUCH&&typeof RUCH==='undefined') return;
  const p=w.getAttribute('points').trim().split(' ').map(x=>x.split(',').map(Number)), [a,b]=p.at(-1); if(p.length<2) return; const ms=Math.min(1600,500+p.length*30);
  RUCH.graj(t,p.map(([x,y])=>({transform:`translate(${x-a}px,${y-b}px)`})),ms,{delay:250,fill:'backwards',easing:'ease-in-out'});
  const d=w.getTotalLength(); RUCH.graj(w,[{strokeDasharray:d+' '+d,strokeDashoffset:d},{strokeDasharray:d+' '+d,strokeDashoffset:0}],ms,{delay:250,fill:'backwards',easing:'ease-in-out'}); });
const finish=(title,body,row)=>(dojscie(),`<header class="ph"></header><section class="card today fin">${S.mode==='sgh'?'':`<div class="hero">${scene()}</div>`}<div class="arkusz"><h1>${title}</h1>${body}${row}</div></section>`);
/* pełna pamięć przeglądarki: pasek na każdym ekranie, dopóki zapis się nie uda */
function pasekPamieci(){
  let p=$('#pamiec'); if(storageOk) return void p?.remove(); if(p) return;
  document.body.insertAdjacentHTML('beforeend','<div id="pamiec" role="alert"><span>Postępy się nie zapisują: brak miejsca w przeglądarce.</span><button type="button" class="btn">Pobierz kopię</button></div>');
  $('#pamiec button').onclick=()=>downloadBackup();
}
const missedList=(list,retry)=>list.length?`<section class="card missed"><h2>Do poprawy: ${list.length}</h2><ul class="words">${list.map(x=>`<li><div>${x.mute?'':say(x.de)}<span><b class="${gender(x.de)}">${esc(x.de)}</b>${x.pl?`<br>${esc(x.pl)}`:''}</span></div></li>`).join('')}</ul>${retry?`<button class="btn wide" id="retry">Powtórz te ${list.length===1?'jedno':list.length}</button>`:''}</section>`:'';
/* co pokazać na liście błędów: z danych pytania, a gdy się nie da, to pytanie i dobra odpowiedź z ekranu (bez głośnika) */
function missOf(x,box){
  if(box?._miss) return box._miss;
  if(x?.w?.de) x=x.w;
  if(x&&!Array.isArray(x)&&x.pl){ const de=Array.isArray(x.de)?x.de[0]:x.de||x.inf; if(de) return {de,pl:x.pl}; }
  const q=$('.prompt',box)?.textContent.trim()||'', a=$('.btn.right',box)?.textContent||$('#fb .fb-body b')?.textContent||'';
  return a?{de:a.trim(),pl:q,mute:true}:null;
}
// @@KEYS-HANDLER: keys(fn) = skróty klawiszowe widoku (spacja, 1/2, Enter)
let keyH=null; function keys(h){ keyH=h; }
document.addEventListener('keydown',e=>{ if(keyH && !/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)) keyH(e); });
/* cyfry 1–9 wybierają odpowiedź w zadaniach z wyborem (na komputerze numer widać na przycisku) */
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!/^[1-9]$/.test(e.key)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const b=$$('#view .opts .btn')[e.key-1]; if(b&&!b.disabled){ e.preventDefault(); b.click(); }
});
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
