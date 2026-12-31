'use strict';
/* @@ROZMOWA: rozmowa z rozwidleniami (#/rozmowa/id, treść data/rozmowy.js): odpowiedź zmienia dalszy ciąg i zakończenie. Błędną odpowiedź tylko wyjaśnia i można wybrać inną.
   S.rozm[id] = znalezione zakończenia. */
(()=>{
  const ile=r=>Object.keys(r.k).length, mam=r=>(S.rozm?.[r.id]||[]).filter(k=>r.k[k]);
  const stan=r=>`zakończenia: ${mam(r).length} z ${ile(r)}`;
  function rozmowa(id){
    const r=ROZMOWY.find(x=>x.id===id), wroc='sytuacje/'+(r?.syt||''); if(!r) return go('sytuacje');
    let bledy=0, tu='a';
    view.innerHTML=head(esc(r.title),esc(r.cel),wroc)+'<div class="chat" id="czat"></div><div class="card" id="odp"></div>';
    const czat=$('#czat'), box=$('#odp');
    const dymek=(de,ja)=>{ const m=document.createElement('div'); m.className='msg'+(ja?' me':''); m.innerHTML=`<p>${tap(de)}</p>${ja?'':say(de)}`; czat.append(m);
      RUCH.graj(m,[{opacity:0,transform:`translate(${ja?14:-14}px,6px) scale(.96)`},{opacity:1,transform:'none'}],240); };
    const doDolu=()=>box.scrollIntoView({block:'end',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    function pokaz(k){
      if(!box.isConnected) return; tu=k; if(r.k[k]) return koniec(k);
      const [de,o]=r.w[k]; dymek(de); samo(de);
      box.innerHTML=`<p class="muted">Co odpowiesz?</p><div class="opts">${shuffle(o.map((_,i)=>i)).map(i=>`<button type="button" class="btn" lang="de" data-i="${i}">${esc(o[i][0])}</button>`).join('')}</div><p class="note" id="rwyj" role="status" hidden></p>`;
      $$('[data-i]',box).forEach(b=>b.onclick=()=>{ const [t,dalej,czemu]=o[+b.dataset.i];
        if(!dalej){ bledy++; b.disabled=true; b.classList.add('wrong'); const w=$('#rwyj'); w.hidden=false; w.textContent=czemu; return doDolu(); }
        stopSpeak(); dymek(t,true); box.innerHTML='<p class="muted pisze" aria-label="Rozmówca odpowiada"><i></i><i></i><i></i></p>'; doDolu(); setTimeout(()=>{ if(tu===k) pokaz(dalej); },650); });
      doDolu();
    }
    function koniec(k){
      const [t,de,co]=r.k[k], nowe=!mam(r).includes(k); dymek(de); samo(de);
      if(nowe){ (S.rozm||={})[id]=[...mam(r),k]; save(); } track(5);
      box.innerHTML=`<h2>${esc(t)}</h2><p>${esc(co)}</p><p class="muted">${bledy?'Pomyłki po drodze: '+bledy+'. ':'Bez pomyłek. '}${nowe?'Nowe zakończenie. ':''}Masz ${mam(r).length} z ${ile(r)}.</p><button type="button" class="btn primary wide" id="rjesz">${mam(r).length<ile(r)?'Spróbuj inaczej':'Jeszcze raz'}</button><a class="btn wide" href="#/${wroc}">Koniec</a>`;
      $('#rjesz').onclick=()=>rozmowa(id); doDolu();
    }
    pokaz('a');
  }
  ROUTES.rozmowa=rozmowa;
  window.ROZMOWA={dla:s=>ROZMOWY.filter(r=>r.syt===s.id),stan,mam,ile};
})();
