'use strict';
/* Dotknięcie niemieckiego słowa w tekście: raz = znaczenie, dwa razy (albo przytrzymanie na telefonie) = dodanie do nowych słówek
   i znaczenie. Znaczenie z tłumacza trzeba najpierw zatwierdzić w polu. Działa na słowach z klasą .w
   oraz w każdym elemencie z lang="de" (przykłady w gramatyce, zdania, dialogi). */
(()=>{
  let last={f:'',t:0}, lp=0, timer=null, kotwica=null;
  addEventListener('pointerdown',e=>{ if(!e.target.closest('#pop')) kotwica=e.target.closest('.w')?.getBoundingClientRect()||{left:e.clientX,right:e.clientX,top:e.clientY-12,bottom:e.clientY+12,width:0}; },true);
  /* dymek stoi nad słowem, a gdy brak miejsca pod nim */
  const ustaw=p=>{ const r=kotwica; if(!r) return; const w=p.offsetWidth, nad=r.top>p.offsetHeight+80||r.top>innerHeight/2;
    p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'; p.style.top=nad?'auto':r.bottom+8+'px'; p.style.bottom=nad?innerHeight-r.top+8+'px':'auto'; };
  const wordAt=(x,y)=>{
    const pos=document.caretPositionFromPoint?document.caretPositionFromPoint(x,y):null;
    let node,off; if(pos){ node=pos.offsetNode; off=pos.offset; } else if(document.caretRangeFromPoint){ const r=document.caretRangeFromPoint(x,y); if(!r) return null; node=r.startContainer; off=r.startOffset; } else return null;
    if(!node||node.nodeType!==3) return null;
    const box=node.parentElement.closest('[lang=de]'); if(!box||box.closest('button,a,label,input,textarea,select,[data-say],#pop,#tr,#trchip,h1,h2,h3')) return null;
    const w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT); let base=0, n; while((n=w.nextNode())){ if(n===node) break; base+=n.data.length; }
    const txt=box.textContent, i=base+off, L='A-Za-zÄÖÜäöüß'; let a=i, b=i;
    while(a>0&&new RegExp('['+L+'-]').test(txt[a-1])) a--; while(b<txt.length&&new RegExp('['+L+'-]').test(txt[b])) b++;
    const form=txt.slice(a,b).replace(/^-+|-+$/g,''); if(form.length<2) return null;
    const s=Math.max(txt.lastIndexOf('. ',a),txt.lastIndexOf('? ',a),txt.lastIndexOf('! ',a))+1, e=txt.slice(b).search(/[.!?](\s|$)/);
    return {form,sentence:txt.slice(s,e<0?txt.length:b+e+1).trim().slice(0,200)};
  };
  /* @@SYNONIMY-OKNO: podobne słowa w oknie znaczenia: ze słownika dla tego znaczenia, potem słówka z apki o tym samym pierwszym znaczeniu.
     Dotknięcie otwiera synonim w tym samym oknie, więc można go też dodać. */
  function podobne(de,pl){
    const g=low(goly(de)).replace(/^sich /,''), rzecz=/^[A-ZÄÖÜ]/.test(goly(de)), art=(/^(der|die|das) /i.exec(de)||[])[1], zn=PACZKA.szukaj(goly(de)).find(x=>low(x.title)===g&&(!art||!x.art||x.art===low(art)))?.zn||[];
    const wl=S.custom.find(w=>low(w.de)===low(de)), p1=znaczenia(pl)[0], o=[...synDla(zn,pl),...(zn.length===1?zn[0].syn:[]),...(wl?.syn||[]),
      ...(p1?allWords().filter(w=>w.de&&/^[A-ZÄÖÜ]/.test(goly(w.de))===rzecz&&znaczenia(w.pl)[0]===p1&&goly(w.de).replace(/^sich /,'').split(' ').length<2).map(w=>w.de):[])];
    const by=new Map(); o.forEach(x=>{ const k=low(goly(x)).replace(/^sich /,''); if(k!==g&&!by.has(k)) by.set(k,x); }); return [...by.values()].slice(0,5);
  }
  function pokazSyn(de,pl){
    const rys=()=>{ const el=$('#psyn'); if(!el||el.dataset.de!==de) return; const l=pl?podobne(de,pl):[]; el.hidden=!l.length;
      el.innerHTML='<small class="muted">Podobne:</small> '+l.map(x=>`<button type="button" class="mini" lang="de" data-syn="${esc(x)}"><span class="${gender(x)}">${esc(x)}</span></button>`).join(' ');
      $$('[data-syn]',el).forEach(b=>b.onclick=e=>{ e.stopPropagation(); open(b.dataset.syn.replace(/^(der|die|das|sich) /,''),'',false); }); };
    const el=$('#psyn'); if(!el) return; el.dataset.de=de; el.hidden=true; if(PACZKA.pelna) rys(); else PACZKA_PELNA().then(rys).catch(()=>{});
  }
  let nr=0;
  async function open(form,sentence,add){
    const moje=++nr;
    const hit=lookup(form), mini=(typeof MINI!=='undefined')&&MINI[form.toLowerCase()];
    const p=$('#pop'); p.hidden=false;
    let base=hit?hit.de:form, dnote='';
    p.className='dymek';
    p.innerHTML=`<div class="dgl"><div class="dsl"><h3>${esc(form)}</h3><p id="pm" class="muted">Tłumaczę…</p></div>${say(form)}<button type="button" class="dgw" id="padd" aria-label="Dodaj do nowych słówek" title="Dodaj do nowych słówek">★</button><button class="x" aria-label="Zamknij">×</button></div><p id="pn"></p>
      <button type="button" class="linklike" id="pwiecej">więcej</button><div class="dwiecej"><p id="psyn" hidden></p>
      <p><a class="btn" target="_blank" rel="noopener" href="https://de.pons.com/%C3%BCbersetzung/deutsch-polnisch/${encodeURIComponent(form)}">PONS</a></p>
      <p class="muted"><small>Dotknięcie pokazuje znaczenie. Dwa razy albo przytrzymanie od razu dodaje słowo.</small></p></div>`;
    $('#pwiecej',p).onclick=e=>{ p.classList.add('wiecej'); e.target.hidden=true; ustaw(p); };
    requestAnimationFrame(()=>ustaw(p));
    $('.x',p).onclick=()=>p.hidden=true;
    let pl=hit?hit.pl:(mini||''), src=hit?'ze słownika':'';
    const shown=()=>{ $('#pm').classList.remove('muted'); $('#pm').innerHTML=pl?`<b class="${gender(base)}">${esc(base)}</b> — ${esc(pl)} <small class="muted">· ${esc(src)}${esc(dnote)}</small>`:'<span class="muted">Brak tłumaczenia (sprawdź internet).</span>'; pokazSyn(base,pl); ustaw(p); if(pewne&&!nieznane&&!add) zerknieto(base,pl,sentence,mn); };
    let mn=hit?.plural||'', pewne=!!hit, nieznane=false;
    /* słowa nie ma w słowniku: przed dodaniem można wpisać własne tłumaczenie */
    /* @@SLOWO-MASZYNA: znaczenie z tłumacza (albo jego brak) nie zapisuje się samo: pole z podpowiedzią i „Zapisz” */
    const maszyna=()=>!pl||src==='tłumaczenie maszynowe';
    const ask=()=>{ $('#pn').innerHTML=`<form class="dedit" id="pform"><input name="pl" aria-label="tłumaczenie po polsku" placeholder="tłumaczenie po polsku"><div class="row"><button class="btn primary">Zapisz</button></div></form>`;
      $('#padd').hidden=true; const f=$('#pform'); f.pl.value=pl; f.pl.focus(); f.onsubmit=e=>{ e.preventDefault(); const v=f.pl.value.trim(); if(!v){ f.pl.focus(); return; } const byla=maszyna()&&v===pl; pewne=!byla; src=byla?'zatwierdzone':'Twoje tłumaczenie'; pl=v; nieznane=false; $('#padd').hidden=false; shown(); doAdd(); }; };
    const doAdd=()=>{ if(nieznane||maszyna()) return ask(); const r=quickAdd(base,pl,sentence,mn,pewne,src==='Twoje tłumaczenie'?'reczne':src==='słownik'?'wikislownik':src==='zatwierdzone'?'maszyna':''); $('#pn').innerHTML=r.dup?'Już jest w Twoich słówkach.':r.known?'Dodane do Twoich słówek.':'Dodane do Twoich słówek.'; toast(r.dup?'Już masz to słówko':'Dodane'); };
    $('#padd').onclick=doAdd;
    if(pl) shown();
    /* słowa spoza apki i trafienia „po końcówce” sprawdza słownik: forma podstawowa, rodzajnik, znaczenie */
    const dokl=hit&&[low(goly(hit.de)),low(hit.plural)].includes(low(form));
    if(!dokl){ const r=await slowo(form); if(moje!==nr||p.hidden||!$('#pm')) return;
      if(r.state==='ok'&&(!hit||low(r.title)!==low(goly(hit.de)))){ base=r.de; mn=r.plural; pl=r.pl; pewne=!r.u; src=pl?'słownik':''; if(low(r.title)!==low(form)) dnote=', forma podstawowa'; if(!pl){ const m=await wordMeaning(r.title); pl=m.pl; src=m.src; } }
      else if(!hit){ const m=await wordMeaning(form); pl=m.pl; src=m.src; nieznane=r.state==='none'&&src!=='z Twoich słówek'; if(r.state==='none') dnote=' · nie ma takiego słowa w słowniku'+(r.suggest.length?' (może: '+r.suggest.map(x=>x.de).join(', ')+')':''); }
      if(moje!==nr) return; if(!p.hidden&&$('#pm')) shown(); }
    if(add) doAdd();
  }
  /* podmiana okna po dotknięciu słowa z plan.js: jedno dotknięcie = znaczenie, drugie w ciągu 0,4 s = dodanie */
  /* liczy się chwila dotknięcia (e.timeStamp) i licznik kliknięć przeglądarki (e.detail), nie chwila obsługi: zajęty telefon nie rozdziela dwóch szybkich dotknięć */
  const tapWord=(form,sentence,e)=>{ if(performance.now()-lp<900) return; const now=e?.timeStamp??performance.now(), twice=last.f===form.toLowerCase()&&(now-last.t<400||e?.detail===2); last={f:form.toLowerCase(),t:now}; open(form,sentence,twice); };
  /* zamknięcie: dotknięcie obok (nie w tekst, z którego słowo pochodzi) i Esc */
  document.addEventListener('pointerdown',e=>{ const p=$('#pop'); if(!p.hidden&&!e.target.closest('#pop,.w,[lang=de]')) p.hidden=true; },true);
  document.addEventListener('keydown',e=>{ const p=$('#pop'); if(e.key==='Escape'&&!p.hidden){ e.preventDefault(); e.stopImmediatePropagation(); p.hidden=true; } },true);
  window.popup=(el,e)=>tapWord(el.dataset.w,el.closest('p,small,li')?.textContent.trim().slice(0,200)||'',e);
  document.addEventListener('click',e=>{ if(e.target.closest('.w,button,a,label,input,textarea,select,[data-say],#pop,#tr,#trchip')) return; if(getSelection()&&String(getSelection()).trim()) return;
    const h=wordAt(e.clientX,e.clientY); if(h) tapWord(h.form,h.sentence,e); });
  /* przytrzymanie (telefon): dodaje od razu */
  document.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'||e.button) return; clearTimeout(timer);
    const el=e.target.closest('.w'); const h=el?{form:el.dataset.w,sentence:el.closest('p,small,li')?.textContent.trim().slice(0,200)||''}:wordAt(e.clientX,e.clientY);
    if(!h||e.target.closest('button,a,label,input,textarea,select,#pop')) return;
    timer=setTimeout(()=>{ lp=performance.now(); open(h.form,h.sentence,true); },550); });
  ['pointerup','pointercancel','pointermove','scroll'].forEach(t=>document.addEventListener(t,()=>clearTimeout(timer),{passive:true}));
  document.addEventListener('contextmenu',e=>{ if(e.target.closest('.w,[lang=de]')&&e.pointerType==='touch') e.preventDefault(); });
})();
