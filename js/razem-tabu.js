'use strict';
/* @@RAZEM-TABU: tabu online: jedna osoba opisuje słowo po niemiecku (apka nie przepuści zakazanych), reszta zgaduje, pisząc.
   Punkt dostaje opisujący i ten, kto pierwszy zgadł. Tury po 90 s, każdy opisuje dwa razy. */
(()=>{
const R=RAZEM, TURA=90000, PRZERWA=8000, KART=12;
R.nowaNaZywo('tabu','Tabu','Opisujesz po niemiecku, reszta zgaduje. Możecie grać z dowolnego miejsca.',()=>({k:shuffle(lines(TABU)).slice(0,96).map(([w,no])=>[w,no])}));
const goly=x=>fold(String(x||'').trim()).replace(/^(der|die|das|ein|eine) /,'');
const trafil=(w,g)=>goly(g)===goly(w);
/* zakazane słowo liczy się także z inną końcówką i w złożeniu */
const zakazane=(karta,tekst)=>{ const t=fold(tekst); return [karta[0],...karta[1].split(',')].find(x=>{ const g=goly(x); return g&&t.includes(g.length>4?g.slice(0,-1):g); }); };
const zgad=(P,sklad,n)=>sklad.flatMap(id=>(P.gracze[id]?.['g'+n]||[]).map(([c,tekst,ts])=>({id,c,tekst,ts}))).sort((a,b)=>a.ts-b.ts);
/* tura n: która karta teraz i kto co zgadł */
function tura(P,sklad,n){
  const kto=sklad[n%sklad.length], o=P.gracze[kto]?.['o'+n]||[], g=zgad(P,sklad,n), k=P.dane.k, traf=[];
  let c=0;
  for(;c<KART;c++){ const slowo=k[(n*KART+c)%k.length][0], t=g.find(x=>x.c===c&&x.id!==kto&&trafil(slowo,x.tekst));
    if(t) traf.push([c,t.id]); else if(!o.some(x=>x[0]===c&&x[1]===null)) break; }
  return {kto,o,g,c,traf,karta:k[(n*KART+c)%k.length]};
}
function punkty(P,sklad,ile){ const p=Object.fromEntries(sklad.map(id=>[id,0])); let razem=0; for(let n=0;n<ile;n++){ const t=tura(P,sklad,n); t.traf.forEach(([,id])=>{ p[id]++; p[t.kto]++; razem++; }); } return {p,razem}; }
R.turaTabu=tura;
R.EKRAN.tabu=()=>{
  const id=R.P.id; let tyka=false, klucz='';
  const tabela=p=>`<table class="board">${R.sklad().map(g=>`<tr class="${g===R.ja?'on':''}"><td>${R.imie(g)}</td><td>${p[g]}</td></tr>`).join('')}</table>`;
  const tyk=()=>{
    if(!R.tu(id)) return; const P=R.P, sklad=R.sklad(), t=R.czas(), tur=sklad.length*2, n=Math.floor(t/(TURA+PRZERWA)), w=t-n*(TURA+PRZERWA);
    if(t<0){ if(klucz!=='od'){ klucz='od'; view.innerHTML=head('Tabu','','razem')+'<p class="rodl" id="rodl" role="status"></p>'; } $('#rodl').textContent=Math.ceil(-t/1000); return later(tyk,200); }
    if(n>=tur||n===tur-1&&w>=TURA){
      const {p,razem}=punkty(P,sklad,tur); view.innerHTML=head('Koniec gry',`Razem odgadnięte: ${razem}`,'razem')+`<div class="card">${tabela(p)}</div><a class="btn primary wide" href="#/razem/nowy/tabu">Nowa gra</a>`;
      if(sklad.includes(R.ja)&&!R.moj().koniec) R.stan({pkt:p[R.ja],koniec:1}); tyka=false; return; }
    const s=tura(P,sklad,n), ja=s.kto===R.ja;
    if(w>=TURA){ const k='p'+n; if(klucz!==k){ klucz=k; view.innerHTML=head('Tabu',`Koniec tury ${n+1} z ${tur}`,'razem')+`<div class="card center"><p>Ostatnie słowo: <b lang="de">${esc(s.karta[0])}</b></p>${tabela(punkty(P,sklad,n+1).p)}<p class="muted">Teraz opisuje: ${R.imie(sklad[(n+1)%sklad.length])}</p></div>`; } return later(tyk,300); }
    const k='g'+n+'.'+s.c;
    if(k!==klucz){
      klucz=k; const ost=s.traf.at(-1);
      view.innerHTML=head('Tabu',`Tura ${n+1} z ${tur}: opisuje ${R.imie(s.kto)}`,'razem')+`<div class="bar timer"><i id="tl"></i></div>`+
        (ost&&ost[0]===s.c-1?`<p class="note" role="status">${R.imie(ost[1])}: ${esc(P.dane.k[(n*KART+ost[0])%P.dane.k.length][0])}, dobrze.</p>`:'')+
        (s.c>=KART?'<div class="card center"><p>Karty z tej tury się skończyły.</p></div>':
        `<div class="card">${ja?`<p class="prompt ${gender(s.karta[0])}" lang="de">${esc(s.karta[0])}</p><p class="muted center">Nie wolno: <span lang="de">${s.karta[1].split(',').map(esc).join(', ')}</span></p>`:''}<ul class="rlog" id="rlog" aria-live="polite"></ul>
        <form class="row kodf" id="tf"><input name="t" maxlength="120" autocomplete="off" lang="de" placeholder="${ja?'Opisz po niemiecku':'Twoja odpowiedź'}" aria-label="${ja?'Opis':'Odpowiedź'}"><button class="btn primary">Wyślij</button></form>${ja?'<button class="btn wide" id="tskip">Pomiń słowo</button>':''}</div>`)+R.pasekSieci;
      const f=$('#tf'); if(f){ f.t.focus(); f.onsubmit=e=>{ e.preventDefault(); const tekst=f.t.value.trim(); if(!tekst) return;
          if(ja){ const z=zakazane(s.karta,tekst); if(z) return toast(`Nie wolno: ${z}`); R.stan({['o'+n]:[...(R.moj()['o'+n]||[]),[s.c,tekst]]}); }
          else R.stan({['g'+n]:[...(R.moj()['g'+n]||[]),[s.c,tekst,Math.round(R.czas())]]});
          f.t.value=''; emit('answer',true); }; }
      const sk=$('#tskip'); if(sk) sk.onclick=()=>R.stan({['o'+n]:[...(R.moj()['o'+n]||[]),[s.c,null]]});
    }
    const log=$('#rlog'); if(log){ const html=s.o.filter(x=>x[0]===s.c&&x[1]).map(x=>`<li class="opis" lang="de">${esc(x[1])}</li>`).join('')+s.g.filter(x=>x.c===s.c&&x.id!==s.kto).map(x=>`<li>${R.imie(x.id)}: <span lang="de">${esc(x.tekst)}</span></li>`).join(''); if(log.dataset.h!==html){ log.dataset.h=html; log.innerHTML=html; } }
    const b=$('#tl'); if(b) b.style.width=Math.max(0,(TURA-w)/TURA*100)+'%';
    later(tyk,200);
  };
  const rys=()=>{ if(!R.P.start) return R.poczekalnia('Jedna osoba opisuje słowo po niemiecku, reszta zgaduje, pisząc. Punkt dla opisującego i dla tego, kto zgadł.',rys); if(!tyka){ tyka=true; klucz=''; tyk(); } };
  rys(); return rys;
};
})();
