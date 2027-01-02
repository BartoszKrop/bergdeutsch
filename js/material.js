'use strict';
/* @@MATERIAL: z czego są słówka w grach: folder fiszek albo kategoria (talia), jeden wybór dla wszystkich gier (S.graMat), też online.
   Kafel na ekranie startowym gry otwiera arkusz z listą; gra podaje, ilu słówek potrzebuje, i bez nich nie rusza. */
const MAT=(()=>{
  const RZ=/^(der|die|das) /, WSZ='all', DOMYSLNE={min:6};
  const jest=k=>k===WSZ||DECKS().some(d=>d.id===k);
  const id=()=>S.graMat&&jest(S.graMat)?S.graMat:WSZ;
  const nazwa=(k=id())=>k===WSZ?'Wszystkie słówka':DECKS().find(d=>d.id===k)?.name||'Słówka';
  const slowa=(k=id())=>raz(k===WSZ?allWords().filter(w=>inPile(w)&&!w.u&&!NIE_SAME.has(w.deck)):deckWords(k)).filter(w=>w.de&&w.pl);
  /* bez powtórzeń po obu stronach: dwa takie same tłumaczenia psują pary i odpowiedzi do wyboru */
  const rozne=l=>{ const de=new Set(), pl=new Set(); return l.filter(w=>{ const a=w.de.toLowerCase(), b=w.pl.toLowerCase(); return !de.has(a)&&!pl.has(b)&&de.add(a)&&pl.add(b); }); };
  /* wym = {min, rzecz: same rzeczowniki, filtr: dodatkowy warunek, max: najdłuższe słówko} */
  const pula=(wym=DOMYSLNE,k=id())=>rozne(slowa(k).filter(w=>w.de.length<(wym.max||24)&&w.pl.length<(wym.max||28)&&(!wym.rzecz||RZ.test(w.de))&&(!wym.filtr||wym.filtr(w))));
  const ile=(n,wym)=>ileCzego(n,wym.rzecz?['rzeczownik','rzeczowniki','rzeczowników']:['słówko','słówka','słówek']);
  const ikona=k=>svgIc(k===WSZ?'cards':/^[fp]:/.test(k)?'folder':iconKey('#/slowka/'+k));
  const kafel=()=>'<h2 class="gh">Słówka</h2><button type="button" class="gk" id="mat" aria-haspopup="dialog"></button>';
  /* po wstawieniu kafla na ekran; start = przycisk, który przy za małej liczbie słówek jest wyłączony, po = po zmianie wyboru */
  function podepnij(wym=DOMYSLNE,start,po){
    const b=$('#mat'), rys=()=>{ const n=pula(wym).length, malo=n<wym.min;
      b.innerHTML=`<span class="gki">${ikona(id())}</span><span class="gkt"><b>${esc(nazwa())}</b><small class="${malo?'bad':''}">${ile(n,wym)}${malo?`, potrzeba co najmniej ${wym.min}`:''}</small></span><span class="gkz">Zmień</span>`;
      if(start) start.disabled=malo; };
    b.onclick=()=>wybierz(wym,()=>{ rys(); po?.(); }); rys();
  }
  /* @@MATERIAL-ARKUSZ */
  function wybierz(wym,po){
    const teraz=id(), moje=[[WSZ,'Wszystkie słówka'],['my','Moje słówka'],...S.folders.map(f=>['f:'+f.id,f.n])], all=DECKS(), inne=all.filter(d=>/^p:/.test(d.id)).map(d=>[d.id,d.name]);
    const grupy=DECK_GROUPS.map(([g,n])=>[g==='sgh'?'Biznesowe':n,all.filter(d=>d.id!=='my'&&!/^[fp]:/.test(d.id)&&(d.grupa||'')===g).map(d=>[d.id,d.name])]).filter(([,l])=>l.length);
    if(S.mode==='sgh') grupy.sort(([a],[b])=>(b==='Biznesowe')-(a==='Biznesowe'));
    const k=([k,n])=>{ const x=pula(wym,k).length, malo=x<wym.min; return `<button type="button" class="gk maly${k===teraz?' on':''}" data-mat="${esc(k)}" aria-pressed="${k===teraz}" ${malo?'disabled':''}><span class="gkt"><b>${esc(n)}</b><small>${malo&&x?'za mało: ':''}${malo&&!x?(wym.rzecz?'bez rzeczowników':'pusto'):ile(x,wym)}</small></span></button>`; };
    const siatka=l=>`<div class="gkk">${l.map(k).join('')}</div>`;
    const a=arkusz('Słówka do gry',`<input type="search" placeholder="Szukaj folderu albo kategorii" aria-label="Szukaj folderu albo kategorii"><div class="matl"><section>${siatka(moje)}</section>${grupy.map(([n,l])=>`<details ${l.some(([k])=>k===teraz)?'open':''}><summary>${esc(n)} <small>${l.length}</small></summary>${siatka(l)}</details>`).join('')}${inne.length?`<details ${inne.some(([k])=>k===teraz)?'open':''}><summary>Słówka innych <small>${inne.length}</small></summary>${siatka(inne)}</details>`:''}<p class="muted" hidden>Nic nie pasuje.</p></div>`,{cls:'material'});
    const q=$('input',a.el), cz=$$('details',a.el), byly=cz.map(d=>d.open);
    q.oninput=()=>{ const f=fold(q.value.trim()); let sa=0;
      $$('[data-mat]',a.el).forEach(b=>{ b.hidden=!!f&&!fold($('b',b).textContent).includes(f); if(!b.hidden) sa++; });
      cz.forEach((d,i)=>{ const x=$$('[data-mat]',d).some(b=>!b.hidden); d.hidden=!x; d.open=f?x:byly[i]; }); $('.matl>p',a.el).hidden=!!sa; };
    $('.matl',a.el).onclick=e=>{ const b=e.target.closest('[data-mat]'); if(!b||b.disabled) return; S.graMat=b.dataset.mat; save(); a.zamknij(); po(); };
    $('.gk.on',a.el)?.scrollIntoView({block:'nearest'});
  }
  return {id,nazwa,slowa,pula,kafel,podepnij,wybierz};
})();
/* @@EKRAN-GRY: wspólny ekran startowy gry: słówka, gracze albo rekord, Start na całą szerokość.
   graj(gracze) dostaje imiona; mat = wymagania materiału (bez niego gra nie korzysta ze słówek), gracze = {min,max,kto}, rekord = tekst */
function ekranGry({tytul,opis,back='gry',mat,gracze,rekord,graj}){
  const max=gracze?.max||0, min=gracze?.min||0, kto=gracze?.kto||['Gracze','Gracz','Dodaj gracza'];
  let l=gracze?names().slice(0,max):[]; while(l.length<min) l.push('');
  view.innerHTML=head(tytul,opis,back)+`<form class="gstart" id="pl">${mat?MAT.kafel():''}${gracze?`<h2 class="gh">${kto[0]}</h2><div class="gkk" id="grl"></div>`:''}${rekord===undefined?'':`<h2 class="gh">Rekord</h2><div class="gk"><span class="gki">${svgIc('trophy')}</span><span class="gkt"><b>${rekord}</b></span></div>`}<button class="btn primary wide" id="go">Start</button></form>`;
  if(mat) MAT.podepnij(mat,$('#go'));
  const czytaj=()=>$$('#grl input').map(i=>i.value.trim().slice(0,16));
  const rys=()=>{ $('#grl').innerHTML=l.map((n,i)=>`<div class="gk gr"><input name="p" value="${esc(n)}" maxlength="16" autocomplete="off" enterkeyhint="done" placeholder="${kto[1]} ${i+1}" aria-label="${kto[1]} ${i+1}">${l.length>min?`<button type="button" data-usun="${i}" aria-label="Usuń: ${esc(n||kto[1]+' '+(i+1))}">×</button>`:''}</div>`).join('')+(l.length<max?`<button type="button" class="gk nowy" id="grn">+ ${kto[2]}</button>`:'');
    $$('[data-usun]').forEach(b=>b.onclick=()=>{ l=czytaj(); l.splice(+b.dataset.usun,1); rys(); });
    const n=$('#grn'); if(n) n.onclick=()=>{ l=[...czytaj(),'']; rys(); $$('#grl input').at(-1).focus(); }; };
  if(gracze) rys();
  $('#pl').onsubmit=e=>{ e.preventDefault(); if($('#go').disabled) return; if(!gracze) return graj(); const p=czytaj().map((n,i)=>n||kto[1]+' '+(i+1)); S.players=p; save(); graj(p); };
}
