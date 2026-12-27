'use strict';
/* @@RAZEM-KTO: tryb „kto pierwszy”: to samo pytanie u wszystkich naraz, punkt dostaje najszybsza dobra odpowiedź.
   Nikt nie prowadzi gry: każdy telefon liczy przebieg z czasów odpowiedzi (zegar bazy), więc wszyscy dochodzą do tego samego. */
(()=>{
const R=RAZEM, PRZERWA=2000;
/* przebieg: które pytanie trwa, kto wziął poprzednie; t = ms od startu */
function przebieg(P,t){
  const q=P.dane.p, g=Object.entries(P.gracze).filter(([,x])=>x.n), w=[]; let s=0;
  for(let i=0;i<q.length;i++){
    const lim=q[i].lim||R.LIMIT, odp=g.map(([id,x])=>[id,x.kto?.[i]]).filter(([,o])=>o&&o[1]>=s&&o[1]<s+lim);
    const traf=odp.filter(([,o])=>o[0]===q[i].a).sort((a,b)=>a[1][1]-b[1][1]||(a[0]<b[0]?-1:1))[0];
    const kon=traf?traf[1][1]:odp.length===g.length?Math.max(...odp.map(([,o])=>o[1])):s+lim;
    if(t<kon) return {i,s,w};
    w.push(traf?.[0]||null); s=kon+PRZERWA;
  }
  return {i:q.length,s,w};
}
R.przebieg=przebieg;
R.kto=koniec=>{
  let pokazane='';
  const tyk=()=>{
    const P=R.P; if(!P||!location.hash.startsWith('#/razem/'+P.id)) return;
    const t=R.teraz()-Date.parse(P.start), st=przebieg(P,t), q=P.dane.p[st.i], pkt=id=>st.w.filter(x=>x===id).length*10;
    Object.entries(P.gracze).forEach(([id,g])=>{ g.pkt=pkt(id); g.odp=st.w.map((x,i)=>g.kto?.[i]||[-1]); });
    if(!q){ R.stan({odp:R.moj().odp,pkt:pkt(R.ja),koniec:1}); return koniec(); }
    const przed=t<st.s, klucz=przed?'p'+st.i:'q'+st.i;
    if(klucz!==pokazane){ pokazane=klucz;
      if(przed){ const kto=st.w[st.i-1], poprz=P.dane.p[st.i-1];
        if(!poprz){ view.innerHTML=head(esc(P.dane.tytul),'','razem')+R.pasek()+`<p class="rodl" id="rodl" role="status"></p>`; }
        else view.innerHTML=head(esc(P.dane.tytul),'','razem')+R.pasek()+`<section class="card center" role="status"><p class="prompt">${kto===R.ja?'Twój punkt':kto?esc(P.gracze[kto].n)+' był szybszy':'Nikt'}</p><p class="muted">Poprawnie: ${esc(poprz.o[poprz.a])}</p></section>`; }
      else {
        view.innerHTML=head(esc(P.dane.tytul),`Pytanie ${st.i+1} z ${P.dane.p.length}`,'razem')+R.pasek()+`<div class="card slide" id="box"><div class="rczas"><i style="animation-duration:${q.lim||R.LIMIT}ms;animation-delay:-${Math.max(0,t-st.s)}ms"></i></div>${R.mc(q)}</div>`+R.pasekSieci;
        if(q.say){ speak(q.say); $('#rsay').onclick=()=>speak(q.say); }
        const zablokuj=k=>{ $$('#box [data-k]').forEach(b=>{ b.disabled=true; if(+b.dataset.k===k) b.classList.add(k===q.a?'right':'wrong'); }); };
        const daj=k=>{ const m=R.moj(); if(m.kto?.[st.i]) return; zablokuj(k); emit('answer',k===q.a); track(1); R.stan({kto:{...m.kto,[st.i]:[k,Math.round(R.teraz()-Date.parse(P.start))]}}); };
        $$('#box [data-k]').forEach(b=>b.onclick=()=>daj(+b.dataset.k));
        keys(e=>{ const k=+e.key-1; if(k>=0&&k<q.o.length) daj(k); });
        if(R.moj().kto?.[st.i]) zablokuj(R.moj().kto[st.i][0]); }
    }
    const o=$('#rodl'); if(o) o.textContent=Math.max(1,Math.ceil((st.s-t)/1000));
    const gr=$('#rgr'); if(gr) gr.outerHTML=R.pasek();
    later(tyk,200);
  };
  tyk();
};
})();
