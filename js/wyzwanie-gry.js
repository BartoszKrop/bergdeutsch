'use strict';
/* @@PROBY: gry na gotowej liście zadań (sprawdzanie folderu i wyzwania, js/sprawdz.js i js/wyzwanie.js). Ta sama lista = te same zadania dla każdego.
   graj(dane,{back,koniec}) : dane = {w: 'czas'|'test'|'pisz'|'pary'|'gram', nazwa, i: [zadania]}; koniec dostaje {pkt, z, ms, odp:'1011…'}.
   ms to tylko czas na odpowiedzi, bez przerw na pokazanie poprawnej. */
const PROBY=(()=>{
  const TRYBY={czas:'Przetrwanie',test:'Test',pisz:'Pisanie',pary:'Pary',gram:'Gramatyka'};
  /* limit w przetrwaniu maleje z każdą dobrą odpowiedzią; rodzajniki są szybsze niż tłumaczenia */
  const limit=(q,ok)=>q.o.length===3?Math.max(1500,5000-ok*120):Math.max(3000,8000-ok*200);
  const czas=ms=>ms<60000?Math.round(ms/1000)+' s':Math.floor(ms/60000)+' min '+Math.round(ms%60000/1000)+' s';
  const tytul=d=>`${TRYBY[d.w]}: ${d.nazwa}`;
  /* ile było do zdobycia: w parach liczą się pary, w przetrwaniu nie ma górnej granicy */
  const maks=d=>d.w==='pary'?d.i.reduce((n,q)=>n+q.p.length,0):d.i.length;
  const opisWyniku=(d,r)=>d.w==='czas'?`${ileCzego(r.pkt,['dobra odpowiedź','dobre odpowiedzi','dobrych odpowiedzi'])}`:`${r.pkt} z ${r.z??maks(d)} · ${czas(r.ms)}`;
  function graj(d,{back,koniec}){
    stopGames(); keys(null);
    const q=d.i, odp=[]; let i=0, pkt=0, ms=0, zycia=3;
    const dalej=()=>{ i++; i<q.length&&zycia>0?pokaz():meta(); };
    const meta=()=>{ keys(null); koniec({pkt,z:d.w==='czas'?odp.length:maks(d),ms:Math.round(ms),odp:odp.join('')}); };
    const zalicz=(ok,x)=>{ odp.push(ok?1:0); track(1); emit('answer',ok); if(x.id&&BY_ID[x.id]) punkt(x.id,ok); };
    const glowa=()=>exHead(tytul(d),back,i,q.length);
    function pokaz(){
      keys(null); const x=q[i];
      if(d.w==='gram') return gram(x);
      if(d.w==='pary') return pary(x);
      if(x.r) return pisz(x);
      wybor(x);
    }
    function wybor(x){
      const prze=d.w==='czas', lim=prze?limit(x,pkt):0, t0=performance.now(); let byl=false;
      view.innerHTML=(prze?head(tytul(d),'',back)+'<div class="bar timer"><i id="tl"></i></div>':glowa())+
        `<div class="card center" id="box">${prze?`<p class="muted" id="stan">${pkt} · życia: ${zycia}</p>`:''}<p class="prompt" ${x.de?'lang="de"':''}>${esc(x.h)}</p>${x.s?`<p class="muted">${esc(x.s)}</p>`:''}<div class="${x.o.length===3?'trio':'opts'}">${x.o.map((o,k)=>`<button class="btn" data-k="${k}">${esc(o)}</button>`).join('')}</div></div>`;
      let tik=null;
      const daj=k=>{ if(byl||!$('#box [data-k]')) return; byl=true; keys(null); clearInterval(tik); const ok=k===x.a; ms+=performance.now()-t0;
        $$('#box [data-k]').forEach(b=>{ b.disabled=true; if(+b.dataset.k===x.a) b.classList.add('right'); else if(+b.dataset.k===k) b.classList.add('wrong'); });
        if(ok) pkt++; else if(prze) zycia--; zalicz(ok,x); later(dalej,ok?350:1400); };
      $$('#box [data-k]').forEach(b=>b.onclick=()=>daj(+b.dataset.k));
      keys(e=>{ const k=+e.key-1; if(k>=0&&k<x.o.length) daj(k); });
      if(prze) tik=every(()=>{ const zost=lim-(performance.now()-t0), bar=$('#tl'); if(!bar) return; bar.style.width=Math.max(0,zost/lim*100)+'%'; if(zost<=0) daj(-1); },50);
    }
    function pisz(x){
      const t0=performance.now();
      view.innerHTML=glowa()+`<div class="card center" id="box"><p class="muted">Napisz po niemiecku</p><p class="prompt">${esc(x.h)}</p><form><input id="pin" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" aria-label="Po niemiecku"><div class="row exact"><button class="btn primary">Sprawdź</button></div></form></div>`;
      $('#pin').focus();
      $('#box form').onsubmit=e=>{ e.preventDefault(); const p=$('#pin'); if(p.disabled) return; p.disabled=true; $('#box form button').disabled=true; ms+=performance.now()-t0;
        const ok=x.r.some(r=>same(p.value,r)); if(ok) pkt++; zalicz(ok,x);
        panelFb({state:ok,html:ok?'':`Poprawnie: <b lang="de">${esc(x.r[0])}</b>`,onNext:dalej}); };
    }
    function pary(x){
      const t0=performance.now();
      view.innerHTML=glowa()+'<div class="card" id="box"></div>';
      RAZEM.TYPY.pa(x,$('#box'),(ok,kara)=>{ ms+=performance.now()-t0; const n=Math.max(0,x.p.length-kara/2); pkt+=n; odp.push(kara?0:1); track(x.p.length); emit('answer',!kara); later(dalej,500); });
    }
    function gram(z){
      const t0=performance.now(); let byl=false;
      view.innerHTML=glowa()+'<div class="card slide" id="box"></div>';
      window.chapterDrill.TYPES[z.t].q($('#box'),z.x,(state,info='')=>{ if(byl) return; byl=true; ms+=performance.now()-t0; const ok=!!state; if(ok) pkt++; odp.push(ok?1:0); track(1); emit('answer',ok);
        panelFb({state,html:info,onNext:dalej}); });
    }
    pokaz();
  }
  /* zadanie jako para do listy „do powtórki” */
  function para(d,i){
    const q=d.i[i];
    if(d.w==='pary') return {de:q.p.map(p=>p[0]).join(' · '),pl:q.p.map(p=>p[1]).join(' · ')};
    if(d.w==='gram') return q.x.de?{de:q.x.de.replace(/\*\*/g,''),pl:q.x.pl}:{de:q.x.res[0],pl:q.x.task+': '+q.x.src};
    return {de:q.w[0],pl:q.w[1]};
  }
  return {graj,tytul,opisWyniku,czas,para,TRYBY};
})();
