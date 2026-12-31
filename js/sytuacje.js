'use strict';
/* @@SYTUACJE: Dialogi, Symulacje, Rozmówki, „Przed rozmową” i ściąga w jednym miejscu, ułożone według sytuacji (#/sytuacje, #/sytuacje/zakupy).
   Treść zostaje w swoich plikach (DLG, SIMS, PHRASES, BEFORE, SHEET, randka), tu jest tylko przydział. Nowa symulacja lub temat zwrotów: dopisz tutaj,
   dialog trafia sam przez grupaDlg() (js/more.js). Stare adresy list przenoszą na nowe, pojedyncze dialogi i symulacje mają te same adresy co dawniej. */
(()=>{
  const SYT=[
    {id:'ratunek',n:'Gdy nie rozumiesz',ik:'ask',zw:['Ratunek w rozmowie'],sciaga:true},
    {id:'mieszkanie',n:'Mieszkanie',ik:'key',dlg:'Mieszkanie',zw:['Pierwszy dzień'],przed:['hauswart'],sym:['wg2','nachbar']},
    {id:'zakupy',n:'Zakupy i jedzenie',ik:'bag',dlg:'Zakupy i jedzenie',zw:['Sklep i knajpa'],sym:['coop']},
    {id:'droga',n:'W drodze',ik:'bus',dlg:'W drodze',zw:['W drodze','W Liechtensteinie'],sym:['bus2','zug2']},
    {id:'gory',n:'Góry i sport',ik:'mount',dlg:'Góry i sport',zw:['Stok i szlak'],przed:['berg'],sym:['verleih','piste2']},
    {id:'zdrowie',n:'Zdrowie i nagły wypadek',ik:'health',dlg:'Zdrowie',zw:['Nagły wypadek'],przed:['arzt'],sym:['arzt2']},
    {id:'urzedy',n:'Urzędy i usługi',ik:'bank',dlg:'Urzędy i usługi',przed:['urzad','bank'],sym:['gemeinde']},
    {id:'znajomi',n:'Uczelnia i znajomi',ik:'cap',dlg:'Uczelnia i znajomi',przed:['uni'],sym:['dozent','bar']},
    {id:'randka',n:'Randka',ik:'heart',dlg:'Randka',randka:true,sym:['date2']},
    {id:'inne',n:'Inne',ik:'chat',dlg:'Inne'}];
  /* zwroty: [podtytuł, [[de, pl]]]; to samo zdanie z dwóch źródeł pokazuje się raz */
  function zwroty(s){
    const byly=new Set(), raz=l=>l.filter(([de])=>!byly.has(norm(de))&&byly.add(norm(de)));
    return [...(s.zw||[]).map(n=>[s.zw.length>1?n:'',lines(PHRASES.find(p=>p[0]===n)[1])]),...(s.sciaga?[['',lines(SHEET)]]:[]),
      ...(s.przed||[]).map(k=>[BEFORE[k][0],lines(BEFORE[k][1])]),...(s.randka?window.RANDKA_GRUPY||[]:[])].map(([n,l])=>[n,raz(l)]).filter(([,l])=>l.length);
  }
  const dialogi=s=>s.dlg?DLG.filter(d=>grupaDlg(d)===s.dlg):[], symul=s=>(s.sym||[]).map(id=>SIMS.find(x=>x.id===id)).filter(Boolean);
  const ileZw=s=>zwroty(s).reduce((n,[,l])=>n+l.length,0), pelne=()=>SYT.filter(s=>ileZw(s)||dialogi(s).length||symul(s).length);
  const wiersz=([de,pl])=>`<li><div>${say(de)}<span><b>${tap(de)}</b><br>${esc(pl)}</span></div><button class="mini" data-big="${esc(de)}" data-pl="${esc(pl)}">pokaż</button></li>`;
  const kafel=(href,ik,t,d,extra='')=>`<a class="tile" href="${href}"><span class="ti">${svgIc(ik)}</span><div><h3>${esc(t)}</h3><p>${d}</p>${extra}</div></a>`;
  const kDlg=d=>tile('#/dialogi/'+d.id,esc(d.title),`${esc(d.where.replace(/, randka$/,''))} · ${d.lines.length} kwestii`);
  function lista(){
    const dzis=DLG[new Date().getDate()%DLG.length];
    view.innerHTML=head('Sytuacje','Zwroty, dialogi i ćwiczenia na każdą okazję.')+`<input class="search" id="q" type="search" placeholder="Szukaj zwrotu lub dialogu…" aria-label="Szukaj zwrotu lub dialogu"><div id="syt"></div>`;
    const rysuj=()=>{ const q=fold($('#q').value.trim());
      if(q.length<2){ $('#syt').innerHTML=`<div class="list">${pelne().map(s=>kafel('#/sytuacje/'+s.id,s.ik,s.n,[[ileZw(s),['zwrot','zwroty','zwrotów']],[dialogi(s).length,['dialog','dialogi','dialogów']],[symul(s).length+ROZMOWA.dla(s).length,['ćwiczenie','ćwiczenia','ćwiczeń']]].filter(([n])=>n).map(([n,f])=>ileCzego(n,f)).join(' · '))).join('')}</div>`+
        `<h2 class="sec">Dialog na dziś</h2><div class="list">${kDlg(dzis)}</div>`; return; }
      const zw=[], byly=new Set(); pelne().forEach(s=>zwroty(s).forEach(([,l])=>l.forEach(z=>{ if(fold(z[0]+' '+z[1]).includes(q)&&!byly.has(z[0])){ byly.add(z[0]); zw.push(z); } })));
      const d=DLG.filter(x=>fold(x.title+' '+x.where).includes(q));
      $('#syt').innerHTML=(d.length?`<div class="list">${d.map(kDlg).join('')}</div>`:'')+(zw.length?`<ul class="words">${zw.slice(0,40).map(wiersz).join('')}</ul>`:'')||'<p class="muted">Nic nie znalazłem.</p>'; bindBig(); };
    $('#q').oninput=rysuj; rysuj();
  }
  function jedna(s){
    const zw=zwroty(s), n=ileZw(s), d=dialogi(s), sy=symul(s), START=5; let zostalo=START;
    const skrot=zw.map(([t,l])=>{ const x=l.slice(0,zostalo); zostalo-=x.length; return [t,x]; }).filter(([,l])=>l.length);
    const blok=g=>g.map(([t,l])=>`${t?`<h3 class="syth">${esc(t)}</h3>`:''}<ul class="words">${l.map(wiersz).join('')}</ul>`).join('');
    view.innerHTML=head(esc(s.n),s.id==='ratunek'||s.id==='zdrowie'?'Alarmowe: 112, pogotowie 144.':'','sytuacje')+
      (n?`<h2 class="sec pierw">Zwroty</h2><p class="muted">„Pokaż” wyświetla zdanie dużymi literami, żeby dać telefon rozmówcy.</p><div id="zw">${blok(skrot)}</div>${n>START?`<button class="btn wide" id="zwall">Pokaż wszystkie (${n})</button>`:''}`:'')+
      (d.length?`<h2 class="sec">Dialogi</h2><div class="list">${d.map(kDlg).join('')}</div>`:'')+
      (ROZMOWA.dla(s).length?`<h2 class="sec">Twoje odpowiedzi zmieniają rozmowę</h2><div class="list">${ROZMOWA.dla(s).map(x=>tile('#/rozmowa/'+x.id,esc(x.title),ROZMOWA.stan(x))).join('')}</div>`:'')+(sy.length||s.randka?`<h2 class="sec">Co odpowiesz?</h2><div class="list">${sy.map(x=>tile('#/sym/'+x.id,esc(x.title),ileCzego(x.turns.length,['wymiana','wymiany','wymian']),S.checks['sim:'+x.id]?'<span class="badge">✓ bezbłędnie</span>':'')).join('')}${s.randka?kafel('#/randka/odpowiedzi','heart','Odpowiedzi na randce','osiem pytań na raz'):''}</div>`:'');
    bindBig(); if($('#zwall')) $('#zwall').onclick=e=>{ e.target.remove(); $('#zw').innerHTML=blok(zw); bindBig(); };
  }
  const poId=id=>SYT.find(s=>s.id===id);
  ROUTES.sytuacje=id=>poId(id)?jedna(poId(id)):lista();
  window.SYTUACJE={lista:SYT,zwroty,dialogi,symul,
    dlaDialogu:d=>'sytuacje/'+(SYT.find(s=>s.dlg===grupaDlg(d))||SYT.at(-1)).id, dlaSymulacji:id=>'sytuacje/'+(SYT.find(s=>s.sym?.includes(id))?.id||'')};
  /* stare listy */
  const dlg=ROUTES.dialogi, sym=ROUTES.sym, na=ROUTES.namiejscu, przenies=id=>location.replace('#/sytuacje'+(id?'/'+id:''));
  ROUTES.dialogi=id=>DLG.some(d=>d.id===id)?dlg(id):przenies();
  ROUTES.sym=id=>SES&&!id||SIMS.some(s=>s.id===id)?sym(id):przenies();
  ROUTES.rozmowki=()=>przenies();
  ROUTES.randka=(f=>a=>a==='odpowiedzi'?f(a):przenies('randka'))(ROUTES.randka);
  ROUTES.namiejscu=(t,k)=>t==='sciaga'?przenies('ratunek'):t==='przed'?przenies(SYT.find(s=>s.przed?.includes(k))?.id):na(t,k);
})();
