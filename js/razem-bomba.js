'use strict';
/* @@RAZEM-BOMBA: wspólna poczekalnia gier na żywo i bomba online: traf rodzajnik, zanim wybuchnie; bomba idzie na kolejny telefon.
   Przebieg każdy telefon liczy sam z czasów odpowiedzi (zegar bazy), więc nic nie trzeba prowadzić po stronie serwera. */
(()=>{
const R=RAZEM, BUM=5000, ART=['der','die','das'];
/* @@RAZEM-SKLAD: kto gra, ustala się przy starcie (spóźnieni tylko patrzą) */
R.sklad=()=>Object.entries(R.P.gracze).sort(([a],[b])=>a<b?-1:1).map(([,g])=>g.sklad).find(Boolean)||[];
R.imie=id=>id===R.ja?'Ty':esc(R.P.gracze[id]?.n||'?');
R.czas=()=>R.P.start?R.teraz()-Date.parse(R.P.start):-Infinity;
R.tu=id=>R.P?.id===id&&location.hash.startsWith('#/razem/'+id);
R.poczekalnia=(opis,rys,sklad=l=>l)=>{
  const P=R.P, sam=!R.inni().length;
  view.innerHTML=head(esc(P.dane.tytul),opis,'razem')+R.zapros()+`<section class="card"><h2>W pokoju</h2><ul class="rosoby">${R.gracze().map(([id,g])=>`<li>${esc(g.n)}${id===R.ja?' (Ty)':''}</li>`).join('')}</ul></section>
    <button class="btn primary wide" id="rstart" ${sam?'disabled':''}>${sam?'Czekamy na drugą osobę':'Start'}</button>${P.autor===R.ja?'<button class="btn wide" id="rusun">Usuń pokój</button>':''}`+R.pasekSieci;
  $('#rstart').onclick=async e=>{ e.target.disabled=true; try{ await R.stan({sklad:sklad(R.gracze().map(([id])=>id))}); R.przyjmij(await R.rpc('pokoj_start',{pokoj:P.id})); rys(); }catch(x){ toast(CHMURA.tekst(x)); e.target.disabled=false; } };
  const u=$('#rusun'); if(u) u.onclick=async()=>{ try{ await R.rpc('pokoj_usun',{pokoj:P.id,profil:R.ja}); go('razem'); }catch(x){ toast(CHMURA.tekst(x)); } };
};
/* ekran zakładania gry na żywo: słówka (gdy gra ich używa: mat) i przycisk */
R.nowaNaZywo=(typ,tytul,opis,dane,mat)=>{ R.EKRAN['nowy-'+typ]=()=>{ view.innerHTML=head(tytul,opis,'razem')+`<div class="gstart">${mat?MAT.kafel():''}<button class="btn primary wide" id="rnowy">Załóż pokój</button></div>`;
  if(mat) MAT.podepnij(mat,$('#rnowy'));
  $('#rnowy').onclick=async e=>{ const id=await R.nowy(typ,{tytul,...dane()},e.target); if(id) R.wejdzDo(id); }; }; };

const RZ={min:6,max:30,rzecz:1};
R.nowaNaZywo('bomba','Bomba','2–8 osób, każda na swoim telefonie.',()=>({
  s:shuffle(MAT.pula(RZ)).slice(0,90).map(w=>[w.de,w.pl]),
  l:Array.from({length:20},()=>15000+Math.floor(Math.random()*20000))}),RZ);

/* stan gry w chwili t (ms od startu): kto trzyma bombę, ile żyć, które słowo */
function przebieg(P,sklad,t){
  const zycia=sklad.map(()=>2), ev=sklad.flatMap(id=>(P.gracze[id]?.b||[]).map(e=>[e[0],id,e[1],e[2]])).sort((a,b)=>a[0]-b[0]);
  const dalej=k=>{ for(let i=1;i<=sklad.length;i++){ const n=(k+i)%sklad.length; if(zycia[n]>0) return n; } return k; };
  let kto=0, q=0, od=0;
  for(let r=0;;r++){
    const bum=od+P.dane.l[r%P.dane.l.length];
    for(const [ts,id,ok,nr] of ev) if(ts>=od&&ts<bum&&id===sklad[kto]&&nr===q){ q++; if(ok) kto=dalej(kto); }
    if(t<bum) return {faza:'gra',r,kto,q,zycia};
    const ofiara=kto; zycia[kto]--;
    if(zycia.filter(z=>z>0).length<2) return {faza:'koniec',r,ofiara,zycia,bum};
    od=bum+BUM; if(!zycia[kto]) kto=dalej(kto);
    if(t<od) return {faza:'bum',r,ofiara,zycia,kto,od};
  }
}
R.przebiegBomby=przebieg;
R.EKRAN.bomba=()=>{
  const id=R.P.id; let tyka=false, klucz='', blok=0;
  const tabela=z=>`<table class="board">${R.sklad().map((g,k)=>`<tr class="${g===R.ja?'on':''}"><td>${R.imie(g)}</td><td>${z[k]>0?'życia: '+z[k]:'odpada'}</td></tr>`).join('')}</table>`;
  const tyk=()=>{
    if(!R.tu(id)) return; const P=R.P, sklad=R.sklad(), t=R.czas(), ja=sklad.indexOf(R.ja);
    if(t<0){ if(klucz!=='od'){ klucz='od'; view.innerHTML=head('Bomba','','razem')+'<p class="rodl" id="rodl" role="status"></p>'; } $('#rodl').textContent=Math.ceil(-t/1000); return later(tyk,200); }
    const s=przebieg(P,sklad,t), czekam=s.faza==='gra'&&s.kto===ja&&Date.now()<blok;
    const k=s.faza+s.r+'.'+(s.q??'')+'.'+(s.kto??'')+(czekam?'b':'');
    if(k!==klucz){
      klucz=k;
      if(s.faza==='gra'){
        const [de,pl]=P.dane.s[s.q%P.dane.s.length];
        if(czekam){ /* po błędzie zostaje ekran z poprawną odpowiedzią */ }
        else if(s.kto===ja){
          navigator.vibrate?.(80);
          view.innerHTML=head('Bomba','','razem')+`<div class="card center bomb" id="box"><p class="rating">Masz bombę</p><p class="prompt" lang="de">___ ${esc(de.slice(4))}</p><p class="muted">${esc(pl)}</p><div class="trio">${ART.map(a=>`<button class="btn" data-a="${a}">${a}</button>`).join('')}</div></div>`+tabela(s.zycia)+R.pasekSieci;
          $$('[data-a]').forEach(b=>b.onclick=()=>{ const art=de.slice(0,3), ok=b.dataset.a===art;
            $$('[data-a]').forEach(x=>{ x.disabled=true; if(x.dataset.a===art) x.classList.add('right'); }); if(!ok){ b.classList.add('wrong'); blok=Date.now()+1500; }
            emit('answer',ok); track(1); R.stan({b:[...(R.moj().b||[]),[Math.round(R.czas()),ok?1:0,s.q]]}); });
        }else view.innerHTML=head('Bomba','','razem')+`<div class="card center"><p class="muted">Bombę ma</p><p class="rating">${R.imie(sklad[s.kto])}</p>${ja<0||!s.zycia[ja]?'<p class="muted">Tym razem patrzysz.</p>':''}</div>`+tabela(s.zycia)+R.pasekSieci;
      }else if(s.faza==='bum'){
        if(s.ofiara===ja) navigator.vibrate?.(400);
        view.innerHTML=head('Bomba','','razem')+`<div class="card center boom" role="status"><p class="rating">Bum.</p><p>${s.ofiara===ja?'Tracisz życie.':R.imie(sklad[s.ofiara])+' traci życie.'}</p>${tabela(s.zycia)}</div>`;
      }else{
        const w=sklad[s.zycia.findIndex(z=>z>0)];
        view.innerHTML=head(w===R.ja?'Wygrywasz':'Wygrywa '+R.imie(w),'','razem')+`<div class="card center">${tabela(s.zycia)}</div><a class="btn primary wide" href="#/razem/nowy/bomba">Nowa gra</a>`;
      }
    }
    /* wynik zapisujemy chwilę po ostatnim wybuchu, kiedy dotarły już wszystkie odpowiedzi */
    if(s.faza==='koniec'){ if(t<s.bum+3000) return later(tyk,500); if(ja>=0&&!R.moj().koniec) R.stan({pkt:Math.max(0,s.zycia[ja]),koniec:1}); tyka=false; return; }
    later(tyk,200);
  };
  const rys=()=>{ if(!R.P.start) return R.poczekalnia('Traf rodzajnik, a bomba leci dalej. Kto ją trzyma przy wybuchu, traci życie. Macie po dwa.',rys); if(!tyka){ tyka=true; klucz=''; tyk(); } };
  rys(); return rys;
};
})();
