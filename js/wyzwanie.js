'use strict';
/* @@WYZWANIE: „Rzuć wyzwanie” po grze albo ćwiczeniu. Znajomy dostaje te same zadania, robi je, kiedy chce, i porównujecie wyniki.
   To zwykły pokój „pojedynek” z dane.wyz = {w,nazwa,i} (gry: js/wyzwanie-gry.js), więc baza nie wymaga zmian.
   Wynik gracza: {pkt, z, ms, odp, koniec, proby}. Wygrywa więcej dobrych, przy remisie krótszy czas. */
const WYZWANIE=(()=>{
  const R=RAZEM, MAKS=29000; /* baza przyjmuje zadania do 30 000 znaków */
  function dane(d){
    let i=d.i; while(i.length>1&&JSON.stringify(i).length>MAKS-200) i=i.slice(0,Math.floor(i.length*.9));
    const wyz={...d,i}; return {tytul:`Wyzwanie: ${wyz.nazwa.slice(0,50)}, ${PROBY.TRYBY[wyz.w].toLowerCase()}`,wyz};
  }
  /* najpierw wybór osoby: wyzwanie widzi u siebie tylko ona (dane.wyz.dla), nie wszyscy */
  async function rzuc(d,wynik,b){
    if(!CHMURA.kod) return toast('Najpierw połącz to urządzenie: Ustawienia → Kilka urządzeń.');
    b.disabled=true; let osoby;
    try{ osoby=(await CHMURA.lista()).filter(c=>c.id!==R.ja); }catch(e){ toast(CHMURA.tekst(e)); b.disabled=false; return; }
    b.disabled=false;
    if(!osoby.length) return toast('Nie ma jeszcze nikogo, komu można rzucić wyzwanie. Druga osoba musi mieć profil w apce.');
    const a=arkusz('Komu rzucasz wyzwanie?',`<div class="list wosoby">${osoby.map((c,i)=>`<button type="button" class="tile" data-komu="${i}"><span class="wav" aria-hidden="true">${esc(c.name.slice(0,1).toUpperCase())}</span><b>${esc(c.name)}</b></button>`).join('')}</div>`);
    $$('[data-komu]',a.el).forEach(x=>x.onclick=()=>{ const c=osoby[+x.dataset.komu]; a.zamknij(); wyslij({...d,dla:c.id,dlaN:c.name.slice(0,24)},wynik,b); });
  }
  async function wyslij(d,wynik,b){
    const id=await R.nowy('pojedynek',dane(d),b); if(!id) return;
    try{ await R.rpc('pokoj_stan',{pokoj:id,profil:R.ja,nazwa:String(ME?.name||'?').slice(0,24),stan:{...wynik,koniec:1,proby:1}}); }
    catch(e){ toast(CHMURA.tekst(e)); if(b) b.disabled=false; return; }
    R.wejdzDo(id);
  }
  /* przycisk na ekranie wyniku; daj() zwraca [zadania, mój wynik] dopiero po kliknięciu */
  function przycisk(gdzie,daj){
    if(!gdzie||!ME) return;
    gdzie.insertAdjacentHTML('beforeend','<button type="button" class="btn wide" data-wyzwij>Rzuć wyzwanie</button>');
    const b=gdzie.lastElementChild; b.onclick=()=>{ const [d,w]=daj(); rzuc(d,w,b); };
  }
  const lepszy=(a,b)=>(b.pkt||0)-(a.pkt||0)||(a.ms||0)-(b.ms||0);
  function ekran(){
    let gra=false;
    const rys=()=>{
      const P=R.P; if(!P||gra) return;
      const d=P.dane.wyz, ja=R.moj(), autor=P.gracze[P.autor]||{};
      if(!ja.koniec) return zaproszenie(P,d,ja,autor);
      wyniki(P,d,ja);
    };
    function start(d,zapisz){
      gra=true;
      const ja=R.moj(); if(zapisz) R.stan({proby:(ja.proby||0)+1});
      PROBY.graj(d,{back:'razem',koniec:w=>{ gra=false; if(zapisz){ R.stan({...w,koniec:1}); return rys(); }
        view.innerHTML=head('Ćwiczenie',PROBY.opisWyniku(d,w),'razem')+'<button type="button" class="btn primary wide" id="wroc">Wróć do porównania</button>'; $('#wroc').onclick=rys; }});
    }
    function zaproszenie(P,d,ja,autor){
      const moje=P.autor===R.ja;
      view.innerHTML=head(esc(P.dane.tytul),'','razem')+`<section class="card center"><p>${moje?'Twoje wyzwanie'+(d.dlaN?' dla: '+esc(d.dlaN):'')+'.':`${esc(autor.n||'Ktoś')} rzuca ${d.dla&&d.dla!==R.ja?'wyzwanie':'Ci wyzwanie'}. Te same zadania, kiedy masz chwilę.`}</p>${autor.koniec&&!moje?`<p class="muted">Do pobicia</p><p class="rating">${autor.pkt}</p><p class="muted">${esc(PROBY.opisWyniku(d,autor))}</p>`:''}<button class="btn primary wide" id="wstart">${ja.proby?'Próbuję jeszcze raz':'Podejmuję wyzwanie'}</button></section>`+R.pasekSieci;
      $('#wstart').onclick=()=>start(d,true);
    }
    function wyniki(P,d,ja){
      const l=R.gracze().filter(([,g])=>g.koniec).sort((a,b)=>lepszy(a[1],b[1])), sam=!R.inni().some(([,g])=>g.koniec);
      const remis=l.length>1&&!lepszy(l[0][1],l[1][1]);
      /* co komu nie wyszło: porównanie zadanie po zadaniu (oboje muszą je mieć za sobą) */
      const inni=l.filter(([id])=>id!==R.ja).map(([,g])=>g), wsp=[...d.i.keys()].filter(i=>(ja.odp||'')[i]!==undefined);
      const ucze=wsp.filter(i=>ja.odp[i]==='0'&&inni.some(g=>g.odp?.[i]==='1')), lepiej=wsp.filter(i=>ja.odp[i]==='1'&&inni.some(g=>g.odp?.[i]==='0'));
      const zle=wsp.filter(i=>ja.odp[i]==='0'), razem=zle.filter(i=>!ucze.includes(i));
      const cz=(t,x)=>x.length?`<h2 class="sec">${t}</h2><ul class="words">${x.map(i=>{ const p=PROBY.para(d,i); return `<li><div><span><b class="${gender(p.de)}" lang="de">${esc(p.de)}</b><br>${esc(p.pl||'')}</span></div></li>`; }).join('')}</ul>`:'';
      view.innerHTML=head(sam?'Wyzwanie gotowe':remis?'Remis':l[0][0]===R.ja?'Wygrywasz':`Wygrywa ${esc(l[0][1].n)}`,esc(PROBY.tytul(d)),'razem')+
        `<section class="card"><table class="board">${l.map(([id,g])=>`<tr class="${id===R.ja?'on':''}"><td>${esc(id===R.ja?'Ty':g.n)}<br><small class="muted">${esc(PROBY.opisWyniku(d,g))}${g.proby>1?` · ${g.proby}. podejście`:''}</small></td><td>${g.pkt||0}</td></tr>`).join('')}</table></section>`+
        (P.autor===R.ja||sam?R.zapros():'')+
        cz('Tu ktoś był lepszy',ucze)+cz('Tu Ty byłeś lepszy',lepiej)+cz(inni.length?'Do powtórki':'Twoje pomyłki',razem)+
        `<button type="button" class="btn wide" id="wjeszcze">Przećwicz jeszcze raz (bez zapisu)</button>${P.autor===R.ja?'<button type="button" class="btn wide" id="rusun">Usuń wyzwanie</button>':''}`+R.pasekSieci;
      $('#wjeszcze').onclick=()=>start(d,false);
      const u=$('#rusun'); if(u) u.onclick=async()=>{ if(!confirm('Usunąć to wyzwanie?')) return; try{ await R.rpc('pokoj_usun',{pokoj:P.id,profil:R.ja}); go('razem'); }catch(e){ toast(CHMURA.tekst(e)); } };
    }
    rys(); return rys;
  }
  const pojedynek=R.EKRAN.pojedynek;
  R.EKRAN.pojedynek=(...a)=>R.P?.dane.wyz?ekran():pojedynek(...a);
  return {rzuc,przycisk,dane};
})();
