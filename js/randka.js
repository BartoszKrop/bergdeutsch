'use strict';
/* @@DATE: jeden z tematów Rozmówek: zwroty na kolejne etapy randki i ćwiczenie „Co odpowiesz?” (#/randka/odpowiedzi). Treść: data/randka.js */
(()=>{
  const ODP=lines(RANDKA_ODP).map(([de,pl,ok,z1,z2,why])=>({de,pl,ok,bad:[z1,z2],why}));
  const GR=RANDKA_ZWROTY.trim().split('=== ').filter(Boolean).map(g=>{ const [name,...r]=g.trim().split('\n'); return [name,r.map(l=>l.split('|'))]; });
  function quiz(){
    quizRun({title:'Co odpowiesz?',back:'rozmowki',items:shuffle(ODP).slice(0,8),miss:x=>({de:x.ok,pl:x.de}),render:(box,x,end)=>{
      box.innerHTML=`<p class="prompt">${esc(x.de)} ${say(x.de)}</p><p class="muted">${esc(x.pl)}</p><div class="opts odp">${shuffle([x.ok,...x.bad]).map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      $$('[data-o]',box).forEach(b=>b.onclick=()=>{ const ok=b.dataset.o===x.ok;
        $$('[data-o]',box).forEach(y=>{ y.disabled=true; if(y.dataset.o===x.ok) y.classList.add('right'); }); if(!ok) b.classList.add('wrong');
        end(ok,`<p>${esc(x.why)}</p>`); });
    }});
  }
  ROUTES.randka=a=>a==='odpowiedzi'?quiz():location.replace('#/rozmowki');
  /* zwroty randkowe są częścią Rozmówek (vPhrases w js/extra.js) */
  window.RANDKA_GRUPY=GR;
})();
