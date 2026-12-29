'use strict';
/* @@JAK-SIE-UCZYC: jeden arkusz z opcjami nauki słówek; otwiera się z fiszki, ze Słówek i z Ustawień */
const ZESTAWY_FORM={pelna:['Pełna nauka',FORMY_DO_WYBORU],bezpisania:['Bez pisania',['wybor']],fiszki:['Same fiszki',[]]};
const zestawForm=()=>{ const t=formyWlaczone(); return Object.keys(ZESTAWY_FORM).find(z=>FORMY_DO_WYBORU.every(k=>t[k]===ZESTAWY_FORM[z][1].includes(k))); };
/* S.bezPisania zostaje jako „wszystkie wyłączone”: czytają je dawne zapisy i starsze wersje apki */
function ustawFormy(t){ S.formy=t; S.bezPisania=FORMY_DO_WYBORU.every(k=>!t[k]); }
/* po(): wywołane po zamknięciu, tylko gdy coś się zmieniło */
function jakSieUczyc(po){
  const stan=()=>JSON.stringify([S.formy,S.bezPisania,S.rev,S.mix,S.readCards,S.czytajDe,S.cicho,S.bezPiatek,S.poRundzie,S.newN]), przed=stan();
  /* trzy rodzaje kontrolek i nic poza tym: pole do zaznaczenia (kilka naraz), pasek (jedno z kilku), przełącznik (tak albo nie) */
  const pasek=(opcje,jest,co,nazwa)=>`<div class="jak-seg" role="group" aria-label="${nazwa}">${opcje.map(([v,n])=>`<button type="button" ${co?`data-co="${co}" data-v`:'data-z'}="${v}" aria-pressed="${String(v)===String(jest)}">${n}</button>`).join('')}</div>`;
  const wiersz=(nazwa,co,opcje,jest)=>`<div class="jak-w"><span>${nazwa}</span>${pasek(opcje,jest,co,nazwa)}</div>`;
  const pole=(k,nazwa,on)=>`<label class="jak-p"><input type="checkbox" id="f-${k}" ${on?'checked':''}><span>${nazwa}</span></label>`;
  const prze=(id,nazwa,on)=>`<label class="switch jak-w"><input type="checkbox" id="${id}" ${on?'checked':''}><span>${nazwa}</span></label>`;
  const tresc=()=>{ const t=formyWlaczone(); return `
    ${pasek(Object.entries(ZESTAWY_FORM).map(([k,[n]])=>[k,n]),zestawForm()||'','','Gotowe zestawy')}
    <h3>Oprócz fiszek pytaj też tak</h3>
    <div class="jak-pola">${pole('wybor','Wybór z czterech',t.wybor)}${pole('luka','Luka w zdaniu',t.luka)}${pole('pisanie','Pisanie słówka',t.pisanie)}${pole('zdanie','Całe zdanie',t.zdanie)}</div>
    <h3>Przebieg</h3>
    ${wiersz('Pytanie','kier',[['pl','Polski'],['de','Niemiecki'],['mix','Na zmianę']],S.mix?'mix':(S.rev??true)?'pl':'de')}
    ${wiersz('Po rundzie','runda',[['pytaj','Zapytaj'],['od','Powtórz'],['dalej','Dalej']],S.poRundzie||'pytaj')}
    ${wiersz('Nowych naraz','ile',[5,10,15,20].map(n=>[n,n]),S.newN||10)}
    ${prze('jpiatki','Najpierw pokaż 5 nowych',!S.bezPiatek)}
    <h3>Dźwięk</h3>
    ${prze('jcicho','Bez dźwięku i mówienia',S.cicho)}
    ${S.cicho?'':wiersz('Czytaj','glos',[['all','Wszystko'],['de','Niemiecki'],['nic','Nic']],!(S.readCards??true)?'nic':S.czytajDe?'de':'all')}`; };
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
