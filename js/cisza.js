'use strict';
/* @@CISZA: wyłącznik zadań ze słuchu i z mówieniem. Na stałe w Ustawieniach (S.sluch, S.mowa), do końca dnia z menu „…” zadania (S.ciszaDo = {sluch:data, mowa:data}).
   wolno('sluch') pytają: plan treningu (js/sesja.js), test dnia, Regio, czytanie fiszek i zdań na głos (samo()). Wejść w takie zadanie ręcznie można zawsze. */
const CISZA={
  trasy:{dyktando:'sluch',rozumienie:'sluch',sluchanie:'sluch',radio:'sluch',liczby:'sluch',wymowa:'mowa',mowienie:'mowa'},
  nazwa:{sluch:'słuchać',mowa:'mówić'},
  dzis:k=>S.ciszaDo?.[k]===today(),
  rodzaj:trasa=>CISZA.trasy[String(trasa).split('/')[0]],
};
const wolno=k=>!k||!S.cicho&&S[k]!==false&&!CISZA.dzis(k); /* S.cicho: „Bez dźwięku” z „Jak się uczyć” */
/* czytanie, o które nikt nie prosił (po odpowiedzi, na nowej karcie); przycisk głośnika działa zawsze */
const samo=(...a)=>{ if(wolno('sluch')) speak(...a); };
(()=>{
  function wylacz(k){
    S.ciszaDo={...(S.ciszaDo||{}),[k]:today()}; save(); stopSpeak(); toast(k==='sluch'?'Bez zadań ze słuchu do końca dnia':'Bez zadań z mówieniem do końca dnia');
    if(SES&&CISZA.rodzaj(SES.steps[SES.i][0])===k){ SES.steps=SES.steps.filter((s,i)=>i<=SES.i||CISZA.rodzaj(s[0])!==k); (SES.pom||=[]).push(SES.i); sessionNext(); }
    else { if(SES){ SES.steps=SES.steps.filter((s,i)=>i<=SES.i||CISZA.rodzaj(s[0])!==k); keepSession(); } go(SES?SES.steps[SES.i][0]:'mow'); }
  }
  /* przycisk w menu „…” zadania; gdy ekran nie ma menu ani treningu, nie ma czego pomijać */
  function przycisk(){
    const k=CISZA.rodzaj(location.hash.slice(2)); if(!k||$('#cisza')||CISZA.dzis(k)) return;
    const ex=$('#view .ph.exh .exrow'); if(ex&&!$('.exmenu',ex)) ex.insertAdjacentHTML('beforeend',exMenu(''));
    const m=$('.exmenu>div',ex||view)||$('#sbar .menu-more>div'); if(!m) return;
    m.insertAdjacentHTML('beforeend',`<button class="mini" id="cisza">Teraz nie mogę ${CISZA.nazwa[k]}</button>`); $('#cisza').onclick=()=>wylacz(k);
  }
  on('routed',przycisk); new MutationObserver(przycisk).observe(view,{childList:true});
  on('render:settings',()=>{
    const p=(k,n)=>`<label class="switch"><input type="checkbox" id="${k}ok" ${S[k]!==false?'checked':''}> <span>${n}${CISZA.dzis(k)?` <small class="muted" id="${k}dzis">wyłączone do końca dnia</small>`:''}</span></label>`;
    $('#auto').closest('label').insertAdjacentHTML('afterend',`<div id="ciszau">${p('sluch','Zadania ze słuchu')}${p('mowa','Zadania z mówieniem')}${CISZA.dzis('sluch')||CISZA.dzis('mowa')?'<button class="btn" id="ciszakon">Włącz znowu już teraz</button>':''}</div>`);
    ['sluch','mowa'].forEach(k=>$(`#${k}ok`).onchange=e=>{ S[k]=e.target.checked; save(); });
    const b=$('#ciszakon'); if(b) b.onclick=()=>{ S.ciszaDo={}; save(); ['sluch','mowa'].forEach(k=>$(`#${k}dzis`)?.remove()); b.remove(); toast('Włączone'); };
  });
})();
