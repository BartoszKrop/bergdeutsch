'use strict';
/* @@JAK-SIE-UCZYC: jeden arkusz z opcjami nauki słówek; otwiera się z fiszki, ze Słówek i z Ustawień */
const ZESTAWY_FORM={pelna:['Pełna nauka',FORMY_DO_WYBORU],bezpisania:['Bez pisania',['wybor']],fiszki:['Same fiszki',[]]};
const zestawForm=()=>{ const t=formyWlaczone(); return Object.keys(ZESTAWY_FORM).find(z=>FORMY_DO_WYBORU.every(k=>t[k]===ZESTAWY_FORM[z][1].includes(k))); };
/* S.bezPisania zostaje jako „wszystkie wyłączone”: czytają je dawne zapisy i starsze wersje apki */
function ustawFormy(t){ S.formy=t; S.bezPisania=FORMY_DO_WYBORU.every(k=>!t[k]); }
/* po(): wywołane po zamknięciu, tylko gdy coś się zmieniło */
function jakSieUczyc(po){
  const stan=()=>JSON.stringify([S.formy,S.bezPisania,S.rev,S.mix,S.readCards,S.czytajDe,S.cicho,S.bezPiatek,S.poRundzie,S.newN]), przed=stan();
  const wybor=(nazwa,co,opcje,jest)=>`<div class="jak-w" role="group" aria-label="${nazwa}"><h3>${nazwa}</h3><div class="jak-seg">${opcje.map(([v,n])=>`<button type="button" data-co="${co}" data-v="${v}" aria-pressed="${String(v)===String(jest)}">${n}</button>`).join('')}</div></div>`;
  const prze=(id,nazwa,opis,on)=>`<label class="switch"><input type="checkbox" id="${id}" ${on?'checked':''}> <span>${nazwa}${opis?`<small>${opis}</small>`:''}</span></label>`;
  const tresc=()=>{ const t=formyWlaczone(), z=zestawForm(); return `
    <div class="jak-seg jak-z" role="group" aria-label="Gotowe zestawy">${Object.entries(ZESTAWY_FORM).map(([k,[n]])=>`<button type="button" data-z="${k}" aria-pressed="${k===z}">${n}</button>`).join('')}</div>
    ${z?'':'<p class="muted">Własny zestaw.</p>'}
    ${prze('jcicho','Bez dźwięku','Nic nie czyta samo, bez zadań ze słuchu i mówienia.',S.cicho)}
    <h3>Formy pytań</h3>
    ${prze('f-wybor','Wybór z czterech','',t.wybor)}${prze('f-luka','Luka w zdaniu','',t.luka)}${prze('f-pisanie','Pisanie słówka','',t.pisanie)}${prze('f-zdanie','Całe zdanie','',t.zdanie)}
    <p class="muted">Zwykła fiszka jest zawsze.</p>
    ${wybor('Pytaj','kier',[['pl','Po polsku'],['de','Po niemiecku'],['mix','Na zmianę']],S.mix?'mix':(S.rev??true)?'pl':'de')}
    ${wybor('Czytaj na głos','glos',[['all','Wszystko'],['de','Niemiecki'],['nic','Nic']],!(S.readCards??true)?'nic':S.czytajDe?'de':'all')}
    ${wybor('Po rundzie','runda',[['pytaj','Zapytaj'],['od','Powtórz'],['dalej','Idź dalej']],S.poRundzie||'pytaj')}
    ${wybor('Nowe słówka naraz','ile',[5,10,15,20].map(n=>[n,n]),S.newN||10)}
    ${prze('jpiatki','Nowe najpierw pokaż po 5','',!S.bezPiatek)}`; };
  const a=arkusz('Jak się uczyć',tresc(),{cls:'jak',po:trasa=>{ if(!trasa&&stan()!==przed) po?.(); }}), t=$('.arkt',a.el);
  /* po zmianie arkusz rysuje się od nowa w tym samym miejscu, z fokusem na tym samym przycisku */
  const odnow=sel=>{ save(); const y=$('.arkb',a.el).scrollTop; t.innerHTML=tresc(); $('.arkb',a.el).scrollTop=y; $(sel,t)?.focus({preventScroll:true}); };
  const bezDzwieku=()=>{ if(!SES) return; SES.steps=SES.steps.filter((s,i)=>i<=SES.i||wolno(CISZA.rodzaj(s[0]))); keepSession(); };
  t.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const {z,co,v}=b.dataset;
    if(z){ ustawFormy(Object.fromEntries(FORMY_DO_WYBORU.map(k=>[k,ZESTAWY_FORM[z][1].includes(k)]))); return odnow(`[data-z="${z}"]`); }
    if(co==='kier'){ S.mix=v==='mix'; if(!S.mix) S.rev=v==='pl'; }
    if(co==='glos'){ S.readCards=v!=='nic'; S.czytajDe=v==='de'; if(!S.readCards) stopSpeak(); }
    if(co==='runda') S.poRundzie=v;
    if(co==='ile') S.newN=+v;
    odnow(`[data-co="${co}"][data-v="${v}"]`); };
  t.onchange=e=>{ const x=e.target;
    if(x.id==='jcicho'){ S.cicho=x.checked; if(S.cicho){ stopSpeak(); bezDzwieku(); } }
    else if(x.id==='jpiatki') S.bezPiatek=!x.checked;
    else if(x.id.startsWith('f-')) ustawFormy({...formyWlaczone(),[x.id.slice(2)]:x.checked});
    odnow('#'+x.id); };
}
on('render:settings',()=>{
  view.querySelector('.ph').insertAdjacentHTML('afterend','<section class="card"><button type="button" class="btn wide" id="jakset">Jak się uczyć słówek</button></section>');
  $('#jakset').onclick=()=>jakSieUczyc(()=>route());
});
