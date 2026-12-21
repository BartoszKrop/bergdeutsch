'use strict';
/* Tłumacz na zaznaczenie: zaznacz słowo lub zdanie w tekście → „Tłumacz”. Najpierw własne słówka apki (offline),
   potem darmowe API MyMemory (de→pl). Wynik można dodać do „Moich słówek”. */
(()=>{
  const cache={};
  let chip=null, panel=null, sel='', ctx='';
  const ok=n=>n&&!n.closest?.('input,textarea,#tr,#trchip,nav,#top,.row button,.btn')&&n.closest?.('#view');
  function own(t){ const f=fold(t); const w=(typeof allWords==='function'?allWords():[]).find(w=>fold(w.de.replace(/^(der|die|das) /i,''))===f||fold(w.de)===f);
    return w&&w.pl?w.pl:''; }
  async function remote(t){
    if(cache[t]) return cache[t];
    const r=await fetch('https://api.mymemory.translated.net/get?langpair=de|pl&q='+encodeURIComponent(t));
    const j=await r.json(); const out=(j.responseData&&j.responseData.translatedText||'').trim();
    if(!out||/MYMEMORY WARNING|QUERY LENGTH/i.test(out)) throw 0;
    return cache[t]=out;
  }
  function hide(){ chip?.remove(); chip=null; }
  function closePanel(){ panel?.remove(); panel=null; }
  function sentence(range){ const el=range.commonAncestorContainer; const box=(el.nodeType===3?el.parentElement:el).closest('p,li,.ex,.prompt,.card,div'); const txt=(box?box.textContent:'').replace(/\s+/g,' ');
    const i=txt.indexOf(sel); if(i<0) return ''; const a=Math.max(txt.lastIndexOf('. ',i)+2,txt.lastIndexOf('? ',i)+2,txt.lastIndexOf('! ',i)+2,0);
    const m=txt.slice(i).search(/[.!?](\s|$)/); const b=m<0?txt.length:i+m+1; return txt.slice(a,b).trim().slice(0,200); }
  async function show(){
    hide(); closePanel(); const t=sel;
    panel=document.createElement('div'); panel.id='tr'; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','Tłumaczenie');
    panel.innerHTML=`<button class="x" aria-label="Zamknij">×</button><p class="de"></p><p class="pl muted">Tłumaczę…</p><div class="row"><button class="btn" id="trsay">▶ Posłuchaj</button><button class="btn primary" id="tradd" hidden>Dodaj do słówek</button></div>`;
    $('.de',panel).textContent=t; document.body.appendChild(panel);
    $('.x',panel).onclick=closePanel; $('#trsay',panel).onclick=()=>speak(t);
    let tr=own(t), src=tr?'z Twoich słówek':'';
    try{ if(!tr){ tr=await remote(t); src='tłumaczenie maszynowe'; } }catch(e){ tr=''; }
    if(!panel||$('.de',panel).textContent!==t) return;
    const p=$('.pl',panel);
    if(!tr){ p.textContent='Brak tłumaczenia (sprawdź internet).'; return; }
    p.classList.remove('muted'); p.innerHTML=''; const b=document.createElement('b'); b.textContent=tr; p.appendChild(b);
    const s=document.createElement('small'); s.className='muted'; s.textContent=' · '+src; p.appendChild(s);
    let word=t;
    if(!/\s/.test(t) && typeof dictCheck==='function'){ const d=await dictCheck(t); if(!panel||$('.de',panel).textContent!==t) return;
      if(d.state==='ok'){ word=d.art?d.art+' '+d.title:d.title; $('.de',panel).textContent=word; s.textContent+=d.art?' · rodzajnik ze słownika':''; }
      else if(d.state==='none') s.textContent+=' · nie znalazłem takiego słowa w słowniku'+(d.suggest?' (czy chodziło o: '+d.suggest+'?)':''); }
    if(t.split(/\s+/).length<=4){ const add=$('#tradd',panel); add.hidden=false; add.onclick=()=>{ addCustom(word,tr,ctx); toast('Dodano do Moich słówek'); add.disabled=true; }; }
  }
  document.addEventListener('selectionchange',()=>{
    clearTimeout(document._trt); document._trt=setTimeout(()=>{
      const s=getSelection(); const t=s&&String(s).trim();
      if(!t||t.length>200||!s.rangeCount||!ok(s.anchorNode&&(s.anchorNode.nodeType===3?s.anchorNode.parentElement:s.anchorNode))){ hide(); return; }
      sel=t.replace(/\s+/g,' '); ctx=sentence(s.getRangeAt(0));
      const r=s.getRangeAt(0).getBoundingClientRect(); hide();
      chip=document.createElement('button'); chip.id='trchip'; chip.className='btn primary'; chip.textContent='Tłumacz';
      chip.style.top=Math.max(8,r.top-48)+'px'; chip.style.left=Math.min(innerWidth-110,Math.max(8,r.left))+'px';
      chip.onmousedown=e=>e.preventDefault(); chip.onclick=show; document.body.appendChild(chip);
    },250); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ hide(); closePanel(); } });
  window.addEventListener('hashchange',()=>{ hide(); closePanel(); });
})();
