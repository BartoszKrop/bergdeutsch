'use strict';
/* Tłumacz na zaznaczenie: zaznacz słowo lub zdanie w tekście → „Tłumacz”. W obie strony: niemieckie → polskie i polskie → niemieckie.
   Najpierw słówka i słownik apki (offline), potem darmowe API MyMemory. Wynik można dodać do „Moich słówek”. */
(()=>{
  const cache={};
  let chip=null, panel=null, sel='', ctx='', wNiem=false;
  const ok=n=>n&&!n.closest?.('input,textarea,#tr,#trchip,nav,#top,.row button,.btn')&&n.closest?.('#view');
  function own(t){ const f=fold(t); const w=(typeof allWords==='function'?allWords():[]).find(w=>fold(w.de.replace(/^(der|die|das) /i,''))===f||fold(w.de)===f);
    return w&&w.pl?w.pl:''; }
  async function remote(t){
    if(cache[t]) return cache[t];
    return cache[t]=await tlumMasz(t);
  }
  /* kierunek: polskie litery = polskie; poza niemieckim tekstem także słowo, które słownik zna tylko po polsku */
  const PL=/[ąćęłńóśźż]/i, obetnij=t=>t.replace(/^[\s„”"'(]+|[\s.,;:!?…„”"')]+$/g,'');
  async function kierunek(t){
    if(own(t)) return {pl:false};
    const hity=t.split(/\s+/).length<=3?await szukajP(t):[];
    /* niemiecki rzeczownik pisze się wielką literą: „dom” to nie „der Dom” */
    const jestDe=hity.some(x=>x.lang==='de'&&x.pewne&&x.typ!=='literowka'&&!(x.art&&/^[a-ząćęłńóśźż]/.test(t))), jestPl=hity.some(x=>x.lang==='pl'&&x.pewne)||poPolskuLokalnie(t).length>0;
    return {pl:PL.test(t)||(!wNiem&&!jestDe&&jestPl), tez:!wNiem&&jestDe&&jestPl};
  }
  async function naNiemiecki(t){
    const p=$('.pl',panel), slowa=t.split(/\s+/).length<=3, zyje=()=>panel&&$('.de',panel).textContent===t;
    $('.de',panel).lang='pl'; $('#trsay',panel).hidden=true;
    let lista=[]; try{ if(slowa) lista=(await zPolskiego(t)).lista.slice(0,3); }catch(e){}
    let mt=''; if(!lista.length) try{ mt=await tlumMasz(t,'pl|de'); }catch(e){}
    if(!zyje()) return;
    const de=lista.length?lista.map(x=>x.de):mt?[mt]:[];
    if(!de.length){ p.textContent='Brak tłumaczenia (sprawdź internet).'; return; }
    p.classList.remove('muted'); $('.trk',panel).textContent='Po niemiecku';
    p.innerHTML=de.map((x,i)=>{ const op=lista.length?lista[i].opis||'':'tłumaczenie maszynowe'; return `<span class="trw"><span class="trt"><b lang="de" class="${gender(x)}">${esc(x)}</b>${op?`<small>${esc(op)}</small>`:''}</span>${say(x)}${lista.length?`<button type="button" class="icon" data-tradd="${i}" aria-label="Dodaj do słówek: ${esc(x)}" title="Dodaj do słówek">${svgIc('plus')}</button>`:''}</span>`; }).join('');
    $$('[data-tradd]',p).forEach(b=>b.onclick=()=>{ const r=quickAdd(lista[+b.dataset.tradd].de,t.toLowerCase(),'','',true,''); toast(r.dup?'Już masz to słówko':'Dodane'); b.disabled=true; b.textContent='✓'; });
  }
  function hide(){ chip?.remove(); chip=null; }
  function closePanel(){ panel?.remove(); panel=null; }
  function sentence(range){ const el=range.commonAncestorContainer; const box=(el.nodeType===3?el.parentElement:el).closest('p,li,.ex,.prompt,.card,div'); const txt=(box?box.textContent:'').replace(/\s+/g,' ');
    const i=txt.indexOf(sel); if(i<0) return ''; const a=Math.max(txt.lastIndexOf('. ',i)+2,txt.lastIndexOf('? ',i)+2,txt.lastIndexOf('! ',i)+2,0);
    const m=txt.slice(i).search(/[.!?](\s|$)/); const b=m<0?txt.length:i+m+1; return txt.slice(a,b).trim().slice(0,200); }
  async function show(){
    hide(); closePanel(); const t=obetnij(sel)||sel;
    panel=document.createElement('div'); panel.id='tr'; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','Tłumaczenie');
    panel.innerHTML=`<button class="x" aria-label="Zamknij">×</button><small class="trk">Zaznaczone</small><p class="de"></p><p class="pl muted">Tłumaczę…</p><div class="row"><button class="btn" id="trsay">▶ Posłuchaj</button><button class="btn primary" id="tradd" hidden>Dodaj do słówek</button></div>`;
    $('.de',panel).textContent=t; document.body.appendChild(panel);
    $('.x',panel).onclick=closePanel; $('#trsay',panel).onclick=()=>speak(t);
    const k=await kierunek(t);
    if(!panel||$('.de',panel).textContent!==t) return;
    if(k.pl) return naNiemiecki(t);
    /* pojedyncze słowo: najpierw słownik, tłumacz tylko gdy go tam nie ma */
    let tr=own(t), src=tr?'z Twoich słówek':'', d=!tr&&!/\s/.test(t)?await dictCheck(t):null;
    try{ if(!tr&&d?.pl){ tr=d.pl; src='słownik'; } if(!tr){ tr=await remote(t); src='tłumaczenie maszynowe'; } }catch(e){ tr=''; }
    if(!panel||$('.de',panel).textContent!==t) return;
    const p=$('.pl',panel);
    if(!tr){ p.textContent='Brak tłumaczenia (sprawdź internet).'; return; }
    p.classList.remove('muted'); p.innerHTML=''; if(!/\s/.test(t)||t.split(/\s+/).length<=4) $('.trk',panel).textContent='Z niemieckiego na polski'; const b=document.createElement('b'); b.textContent=tr; p.appendChild(b);
    const s=document.createElement('small'); s.className='muted'; s.textContent=' · '+src; p.appendChild(s);
    let word=t;
    if(!/\s/.test(t) && typeof dictCheck==='function'){ d||=await dictCheck(t); if(!panel||$('.de',panel).textContent!==t) return;
      if(d.state==='ok'){ word=d.de; $('.de',panel).textContent=word; if(d.pl){ tr=d.pl; b.textContent=tr; s.textContent=' · słownik'; } }
      else if(d.state==='none') s.textContent+=' · nie znalazłem takiego słowa w słowniku'+(d.suggest?' (czy chodziło o: '+d.suggest+'?)':''); }
    if(k.tez){ const l=(await zPolskiego(t)).lista.slice(0,2); if(!panel||!p.isConnected) return;
      if(l.length) p.insertAdjacentHTML('beforeend',`<span class="trw muted">Jako polskie słowo: ${l.map(x=>`<b lang="de">${esc(x.de)}</b>`).join(', ')}</span>`); }
    if(t.split(/\s+/).length<=4){ const add=$('#tradd',panel); add.hidden=false; add.onclick=()=>{
        const zapisz=(pl,pewne,skad)=>{ const r=quickAdd(word,pl,ctx,'',pewne,skad); toast(r.dup?'Już masz to słówko':'Dodane'); add.disabled=true; };
        if(!s.textContent.includes('maszynowe')) return zapisz(tr,true,'');
        /* znaczenie z tłumacza zapisuje się dopiero po zatwierdzeniu */
        add.hidden=true; add.closest('.row').insertAdjacentHTML('beforebegin','<form class="dedit" id="trform"><input name="pl" aria-label="tłumaczenie po polsku"><div class="row"><button class="btn primary">Zapisz</button></div></form>');
        const f=$('#trform',panel); f.pl.value=tr; f.pl.focus(); f.onsubmit=e=>{ e.preventDefault(); const v=f.pl.value.trim(); if(!v) return f.pl.focus(); zapisz(v,v!==tr,v===tr?'maszyna':'reczne'); f.remove(); add.hidden=false; };
      }; }
  }
  document.addEventListener('selectionchange',()=>{
    clearTimeout(document._trt); document._trt=setTimeout(()=>{
      const s=getSelection(); const t=s&&String(s).trim();
      if(!t||t.length>200||!s.rangeCount||!ok(s.anchorNode&&(s.anchorNode.nodeType===3?s.anchorNode.parentElement:s.anchorNode))){ hide(); return; }
      sel=t.replace(/\s+/g,' '); wNiem=!!(s.anchorNode.nodeType===3?s.anchorNode.parentElement:s.anchorNode).closest('[lang=de]'); ctx=sentence(s.getRangeAt(0));
      const r=s.getRangeAt(0).getBoundingClientRect(); hide();
      chip=document.createElement('button'); chip.id='trchip'; chip.className='btn primary'; chip.textContent='Tłumacz';
      chip.style.top=Math.max(8,r.top-48)+'px'; chip.style.left=Math.min(innerWidth-110,Math.max(8,r.left))+'px';
      chip.onmousedown=e=>e.preventDefault(); chip.onclick=show; document.body.appendChild(chip);
    },250); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ hide(); closePanel(); } });
  window.addEventListener('hashchange',()=>{ hide(); closePanel(); });
})();
