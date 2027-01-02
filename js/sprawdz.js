'use strict';
/* @@SPRAWDZ: „Sprawdź w grze” przy folderze i talii (#/sprawdz/<talia>): przetrwanie, test, pisanie, pary, rodzajniki, pojedynek na żywo.
   Po grze można rzucić wyzwanie na te same zadania (js/wyzwanie.js). */
(()=>{
  const slowka=id=>{ const de=new Set(); return deckWords(id).filter(w=>w.de&&w.pl&&!de.has(w.de.toLowerCase())&&de.add(w.de.toLowerCase())); };
  const rzecz=ws=>ws.filter(w=>/^(der|die|das) /.test(w.de));
  const id_=w=>/^p:/.test(w.id)?{}:{id:w.id};
  /* pytanie z czterema odpowiedziami; fałszywe z tej samej talii, a jak jest za mała, to z reszty apki */
  function wybor(ws){
    const zapas=ws.length<4?[...ws,...shuffle(allWords().filter(w=>w.de&&w.pl&&w.pl.length<30)).slice(0,60)]:ws;
    return shuffle(ws).slice(0,100).map((w,i)=>{ const naDe=i%2===1, pole=naDe?'de':'pl', o=[w];
      for(const x of shuffle(zapas)){ if(o.length>3) break; if(!o.some(y=>y.de===x.de||y.pl===x.pl)) o.push(x); }
      const op=shuffle(o); return {...id_(w),w:[w.de,w.pl],...(naDe?{}:{de:1}),h:naDe?w.pl:w.de,o:op.map(x=>x[pole]),a:op.indexOf(w)}; });
  }
  const GRY={
    czas:{n:'Przetrwanie',o:'Trzy życia, czas na odpowiedź maleje',min:4,i:wybor,w:'czas'},
    test:{n:'Test',o:'Do 20 pytań z odpowiedziami do wyboru',min:4,i:ws=>wybor(ws).slice(0,20),w:'test'},
    pisz:{n:'Pisanie',o:'Do 15 słówek, piszesz po niemiecku',min:1,i:ws=>shuffle(ws).slice(0,15).map(w=>({...id_(w),w:[w.de,w.pl],h:w.pl,r:[w.de]})),w:'pisz'},
    pary:{n:'Pary',o:'Łączysz na czas, do 3 rund',min:4,i:ws=>{ const s=shuffle(ws.filter(w=>!ws.some(x=>x!==w&&x.pl===w.pl))).slice(0,18), out=[];
      for(let k=0;k<s.length;k+=6){ const p=s.slice(k,k+6).map(w=>[w.de,w.pl]); if(p.length>1) out.push({p,l:shuffle([...p.keys()]),r:shuffle([...p.keys()])}); } return out; },w:'pary'},
    rodzaj:{n:'Rodzajniki',o:'der, die czy das na czas, trzy życia',min:5,ile:ws=>rzecz(ws).length,i:ws=>shuffle(rzecz(ws)).slice(0,100).map(w=>({...id_(w),w:[w.de,w.pl],h:'___ '+w.de.slice(4),s:w.pl,o:['der','die','das'],a:['der','die','das'].indexOf(w.de.slice(0,3))})),w:'czas'}};
  const nazwa=id=>DECKS().find(x=>x.id===id)?.name||'Słówka';
  function lista(id){
    stopGames(); keys(null);
    const ws=slowka(id);
    view.innerHTML=head('Sprawdź w grze',`${esc(nazwa(id))} · ${ileCzego(ws.length,['słówko','słówka','słówek'])}. Po grze możesz rzucić komuś wyzwanie na te same zadania.`,'slowka/'+id)+
      `<div class="list">${Object.entries(GRY).map(([k,g])=>{ const n=g.ile?g.ile(ws):ws.length; return `<button type="button" class="tile" data-proba="${k}" ${n<g.min?'disabled':''}>${tileIcon('#/'+(k==='pary'?'pary1v1':k==='rodzaj'||k==='czas'?'przetrwanie':'pojedynek'))}<div><h3>${g.n}</h3><p>${n<g.min?`Potrzeba co najmniej ${g.min} ${g.ile?'rzeczowników':'słówek'}`:g.o}</p></div></button>`; }).join('')}
      <button type="button" class="tile" id="zywo" ${ws.length<8?'disabled':''}>${tileIcon('#/pojedynek')}<div><h3>Na żywo z kimś</h3><p>${ws.length<8?'Potrzeba co najmniej 8 słówek':'Pojedynek na te słówka, każdy na swoim telefonie'}</p></div></button></div>`;
    $$('#view [data-proba]').forEach(b=>b.onclick=()=>graj(id,b.dataset.proba));
    $('#zywo').onclick=async e=>{ if(!CHMURA.kod) return toast('Najpierw połącz to urządzenie: Ustawienia → Kilka urządzeń.'); const b=e.currentTarget, r=await RAZEM.nowy('pojedynek',RAZEM.uklad({z:'t:'+id,n:15,k:'mix',t:0}),b); if(r) RAZEM.wejdzDo(r); };
  }
  function graj(id,k){
    const g=GRY[k], d={w:g.w,nazwa:nazwa(id)+(k==='rodzaj'?', rodzajniki':''),i:g.i(slowka(id))};
    PROBY.graj(d,{back:'sprawdz/'+id,koniec:w=>{
      const zle=[...w.odp].map((x,i)=>x==='0'?PROBY.para(d,i):null).filter(Boolean);
      view.innerHTML=head(PROBY.tytul(d),'','sprawdz/'+id)+`<section class="card center"><p class="rating">${w.pkt}</p><p>${esc(PROBY.opisWyniku(d,w))}</p><div id="akcje"><button type="button" class="btn primary wide" id="again">Jeszcze raz</button></div></section>`+(d.w==='pary'?'':missedList(zle));
      WYZWANIE.przycisk($('#akcje'),()=>[d,w]); $('#again').onclick=()=>graj(id,k); }});
  }
  ROUTES.sprawdz=(...a)=>{ const id=a.filter(Boolean).join('/'); return DECKS().some(x=>x.id===id)?lista(id):go('slowka'); };
})();
