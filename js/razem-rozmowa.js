'use strict';
/* @@RAZEM-ROZMOWA: rozmowa na dwa telefony: dwie osoby mówią na głos po niemiecku, każda widzi inną kartę i dowiaduje się reszty od drugiej.
   Apka niczego nie nagrywa ani nie słucha: liczą się zaznaczone odpowiedzi. W bazie to pokój typu „tabu” z dane.roz (bez zmian w bazie); sceny: js/razem-rozmowa-sceny.js. */
(()=>{
const R=RAZEM, SC=ROZMOWA_SCENY, TYT='Rozmowa: ';
R.rozmowa=x=>String(x?.tytul||'').startsWith(TYT);
const zaloz=async(k,zam,b)=>{ const id=await R.nowy('tabu',{tytul:TYT+SC[k][0].toLowerCase(),roz:k,zam,s:SC[k][3]()},b); return id; };
R.EKRAN['nowy-rozmowa']=()=>{
  view.innerHTML=head('Rozmowa na głos','Dwa telefony, rozmawiacie po niemiecku obok siebie albo przez telefon. Każde z was wie coś innego. Apka niczego nie nagrywa.','razem')+
    `<div class="list">${Object.entries(SC).map(([k,[n,o,ik]])=>`<button type="button" class="tile" data-sc="${k}">${tileIcon('#/slowka/'+ik)}<div><h3>${n}</h3><p>${o}</p></div></button>`).join('')}</div><p class="muted">Godziny i ceny są wymyślone i za każdym razem inne.</p>`;
  $$('[data-sc]').forEach(b=>b.onclick=async()=>{ const id=await zaloz(b.dataset.sc,0,b); if(id) R.wejdzDo(id); });
};
/* zakładający ma rolę „zam”, druga osoba tę drugą */
const rola=(P,id)=>id===P.autor?P.dane.zam:1-P.dane.zam;
const odp=g=>g?.r||[], trafione=(P,id)=>P.dane.s.r[rola(P,id)].p.filter((q,i)=>odp(P.gracze[id])[i]===q.a).length;
const karta=r=>`<table class="rkarta" lang="de">${r.k.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td class="${b==='frei'?'wolne':''}">${esc(b)}</td></tr>`).join('')}</table>`;
R.EKRAN.rozmowa=()=>{
  let widok='';
  const rys=()=>{
    const P=R.P; if(!P) return;
    if(!P.start){ widok=''; return R.poczekalnia('Rozmowa na głos, po niemiecku. Nie pokazujcie sobie ekranów.',rys,l=>[P.autor,l.find(x=>x!==P.autor)]); }
    const sklad=R.sklad(), ja=sklad.includes(R.ja), koniec=sklad.length&&sklad.every(id=>P.gracze[id]?.koniec);
    if(koniec){ if(widok!=='wynik'){ widok='wynik'; wynik(P,sklad); } else rewanz(); return; }
    if(!ja){ if(widok!=='patrz'){ widok='patrz'; view.innerHTML=head(esc(P.dane.tytul),'','razem')+`<section class="card center"><p>Rozmawiają: ${sklad.map(R.imie).join(' i ')}. Wynik pojawi się tutaj.</p></section>`+R.pasekSieci; } return; }
    if(widok!=='gra'){ widok='gra'; gra(P); } stan(sklad);
  };
  /* co robi druga osoba: bez rysowania ekranu od nowa, żeby nie skakał w trakcie rozmowy */
  function stan(sklad){
    const P=R.P, m=R.moj(), n=P.dane.s.r[rola(P,R.ja)].p.length, ile=odp(m).filter(x=>x!=null).length, kto=sklad.find(x=>x!==R.ja), d=P.gracze[kto], dn=P.dane.s.r[rola(P,kto)].p.length, el=$('#rst'), b=$('#rgot'); if(!el) return;
    const t=d?.koniec?`${R.imie(kto)}: gotowe.`:`${R.imie(kto)}: ${odp(d).filter(x=>x!=null).length} z ${dn}.`; el.innerHTML=m.koniec?`${t} Odpowiadaj dalej na pytania, wynik będzie, gdy oboje skończycie.`:t;
    b.hidden=!!m.koniec; b.disabled=ile<n; b.textContent=ile<n?`Zaznaczone ${ile} z ${n}`:'Gotowe';
    $$('#view .rpyt button').forEach(x=>{ const on=odp(m)[+x.dataset.q]===+x.dataset.o; x.classList.toggle('sel',on); x.setAttribute('aria-pressed',on); x.disabled=!!m.koniec; });
  }
  function gra(P){
    const r=P.dane.s.r[rola(P,R.ja)];
    view.innerHTML=head(esc(r.kto),esc(r.cel),'razem')+`<section class="card"><h2>Widzisz tylko Ty</h2>${karta(r)}</section>
      <section class="card"><h2>Dowiedz się od drugiej osoby</h2>${r.p.map((q,i)=>`<fieldset class="rpyt"><legend>${esc(q.q)}</legend><div class="gkk">${q.o.map((o,k)=>`<button type="button" class="btn" data-q="${i}" data-o="${k}">${esc(o)}</button>`).join('')}</div></fieldset>`).join('')}</section>
      <details class="card"><summary>Przydatne zwroty</summary><ul class="words">${r.z.map(([de,pl])=>`<li><div>${say(de)}<span><b lang="de">${esc(de)}</b><br>${esc(pl)}</span></div></li>`).join('')}</ul></details>
      <p class="muted center" id="rst" role="status"></p><button class="btn primary wide" id="rgot" disabled></button>`+R.pasekSieci;
    $$('#view .rpyt button').forEach(b=>b.onclick=()=>{ const l=r.p.map((_,i)=>odp(R.moj())[i]??null); l[+b.dataset.q]=+b.dataset.o; R.stan({r:l}); stan(R.sklad()); });
    $('#rgot').onclick=()=>{ const pkt=trafione(P=R.P,R.ja); emit('answer',pkt===r.p.length); track(r.p.length); R.stan({pkt,koniec:1}); rys(); if(widok==='gra') scrollTo(0,0); };
  }
  function wynik(P,sklad){
    const ile=sklad.reduce((s,id)=>s+trafione(P,id),0), z=sklad.reduce((s,id)=>s+P.dane.s.r[rola(P,id)].p.length,0);
    view.innerHTML=head(ile===z?'Dogadaliście się':'Koniec rozmowy',`Razem dobrze: ${ile} z ${z}.`,'razem')+
      [R.ja,...sklad.filter(x=>x!==R.ja)].filter(x=>sklad.includes(x)).map(id=>{ const r=P.dane.s.r[rola(P,id)], o=odp(P.gracze[id]);
        return `<h2 class="sec">${R.imie(id)}: ${esc(r.kto)}</h2><ul class="rpor">${r.p.map((q,i)=>`<li><p class="muted">${esc(q.q)}</p><p><span class="${o[i]===q.a?'ok':'zle'}">${o[i]===q.a?'✓':'✗'}</span> <b>${esc(q.o[q.a])}</b>${o[i]===q.a?'':` <span class="muted">zaznaczone: ${esc(q.o[o[i]]??'nic')}</span>`}</p></li>`).join('')}</ul>`; }).join('')+
      `<details class="card"><summary>Obie karty</summary>${P.dane.s.r.map(r=>`<h2>${esc(r.kto)}</h2>${karta(r)}`).join('')}</details><button class="btn primary wide" id="rrew"></button><a class="btn wide" href="#/razem/nowy/rozmowa">Inna scena</a>`+R.pasekSieci;
    scrollTo(0,0); rewanz();
    $('#rrew').onclick=async e=>{ const n=nowy(); if(n) return R.wejdzDo(n); const id=await zaloz(P.dane.roz,sklad.includes(R.ja)?1-rola(P,R.ja):0,e.target); if(id){ await R.stan({rewanz:id}); R.wejdzDo(id); } };
  }
  const nowy=()=>Object.values(R.P.gracze).map(g=>g.rewanz).find(x=>/^[A-Z]{4}$/.test(x||''));
  const rewanz=()=>{ const b=$('#rrew'); if(b) b.textContent=nowy()?'Dołącz do następnej rozmowy':'Jeszcze raz, zamiana ról'; };
  rys(); return rys;
};
})();
