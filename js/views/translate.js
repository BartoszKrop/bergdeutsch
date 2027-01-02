'use strict';
/* ================= TŁUMACZENIA ================= */
// @@TRANSLATE-VIEW: ekran Tłumaczenia (Sprawdź, Podpowiedź, Odpowiedz, wynik w karcie #inp)
const vTlumacz=(set,dir)=>{
  if(!set){
    view.innerHTML=head('Tłumaczenia','Brakuje słowa? Wpisz je po polsku w nawiasie.')+
    `${lead('#/tlumacz/mix','Mieszanka dnia','8 zdań: powtórki, potknięcia i nowe','Zaczynamy')}<div class="list">
    ${tile('#/tlumacz/due','Powtórki zdań', dueSentences().length?dueSentences().length+' czeka':'nic zaległego')}
    ${SENTENCES.map(g=>tile('#/tlumacz/'+g.id, g.name, `${SENT.filter(s=>s.set===g.id).length} zdań · poziom ${g.level}`)).join('')}
    ${tile('#/tlumacz/words','Z moich słówek','zdania zbudowane wokół Twoich braków')}
    ${tile('#/tlumacz/dlg/back','Z niemieckiego na polski','sprawdź, ile rozumiesz')}</div>`;
    return;
  }
  /* @@SERIA: niedokończona seria czeka do końca dnia: po wyjściu i powrocie (także po odświeżeniu) to samo zdanie, ten sam wynik */
  const SK='bergdeutsch.seria.'+(ME?.id||''), stara=Array.isArray(set)?null:readJSON(SK,null), dalej=stara&&stara.set===set&&stara.mode===S.mode&&stara.day===today()&&stara.i>0&&stara.i<stara.q.length;
  const zapisz=()=>{ if(Array.isArray(set)) return; try{ i>0&&i<q.length?localStorage.setItem(SK,JSON.stringify({set,mode:S.mode,day:today(),q,i,pts,zle:missed.map(s=>q.indexOf(s))})):localStorage.removeItem(SK); }catch(e){} };
  let q;
  if(dalej) q=stara.q; else if(Array.isArray(set)) q=set; else if(set==='mix') q=mixQueue(8);
  else if(set==='due') q=dueSentences().slice(0,15);
  else if(set==='words') q=shuffle(allWords().filter(w=>inPile(w)&&w.de&&w.pl&&(w.deck==='my'||w.starred||S.srs[w.id]?.lapses))).slice(0,10)
      .map(w=>w.ex&&w.expl ? {id:'s:'+w.expl,pl:w.expl,de:[w.ex.replace(/[\[\]]/g,'')],hint:w.de}
        : {id:'f:'+w.id,pl:'Ułóż po niemiecku własne zdanie ze słowem: '+w.pl,de:[w.de],hint:w.ex?w.de+'. Przykład: '+w.ex.replace(/[\[\]]/g,''):w.de,free:true});
  else if(set==='dlg') q=shuffle(DLG.flatMap(d=>d.lines)).slice(0,10).map(l=>({id:'r:'+l.de,pl:l.de,de:[l.pl],hint:'',back:true}));
  else q=shuffle(SENT.filter(s=>s.set===set));
  if(!q.length) return done('Jeszcze nic tu nie ma','Oznacz słówka gwiazdką albo dodaj własne.','tlumacz');
  const od=Array.isArray(set)?0:odKtorego(q.length); if(!dalej) q=q.slice(od); let i=dalej?stara.i:0, pts=dalej?stara.pts:0;
  const missed=dalej?stara.zle.map(k=>q[k]).filter(Boolean):[]; /* zdania z błędem, każde raz; nie wracają w tej serii, na końcu można je powtórzyć albo pominąć */
  const draw=()=>{ zapisz();
    if(i>=q.length) return done('Gotowe',`Zaliczone: ${pts} z ${q.length}.`,'tlumacz',{missed:missed.map(s=>s.back?{de:s.pl,pl:s.de[0]}:{de:s.de[0],pl:s.pl}),retry:()=>vTlumacz([...missed])});
    const s=q[i]; let druga=false;
    if(!s.back&&!s.free) SYNZD.wczytaj();
    view.innerHTML=exHead('Tłumaczenie','tlumacz',i,q.length,(s.back||s.free?'':`<button type="button" class="mini" id="glosno">${S.glosno?'Wolę pisać':'Powiem na głos, bez pisania'}</button>`)+(i&&!Array.isArray(set)?odNowa:''))+`
    <div class="card slide"><p class="prompt">${s.back?tap(s.pl)+' '+say(s.pl):esc(s.pl)}</p>${s.moje?'<p class="mojz">Z Twoich słówek</p>':''}
    <div id="inp"><div class="odp"><textarea id="ans" rows="1" placeholder="${s.back?'Po polsku…':'Po niemiecku…'}" autocapitalize="sentences" spellcheck="false" lang="${s.back?'pl':'de'}"></textarea>
    <div class="wpolu">${SR&&!s.back?`<button type="button" class="wmik" id="mic" aria-label="Odpowiedz">${icon('M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3')}</button>`:''}<button type="button" class="wslij" id="check" aria-label="Sprawdź" title="Sprawdź">${icon('M12 19V5M6 11l6-6 6 6')}</button></div></div>
    <div id="res"></div><div class="dwa podpolem">${s.hint?'<button type="button" class="linklike niewiem" id="hint">Podpowiedź</button>':''}<button type="button" class="linklike niewiem" id="tnie">Nie wiem</button><button type="button" class="linklike niewiem" id="twiem">Wiem</button></div></div></div>`;
    const on_=$('#odnowa'); if(on_) on_.onclick=()=>{ try{ localStorage.removeItem(SK); }catch(e){} wznow=0; if(wEtapie()){ SES.k=0; keepSession(); } vTlumacz(set,dir); };
    /* „Wiem” pomija zdanie jako znane (js/pasek.js znamJuz), „Nie wiem” od razu pokazuje wzorzec */
    $('#twiem').onclick=()=>{ pts++; emit('pomin'); if(!s.back&&!s.free) znamJuz(s.id); S.mistakes=S.mistakes.filter(x=>x!==s.id); save(); i++; draw(); }; $('#tnie').onclick=()=>check(s,'',false);
    const a=$('#ans'); a.focus(); const rosnie=()=>{ a.style.height='auto'; a.style.height=a.scrollHeight+2+'px'; }; a.oninput=rosnie;
    const h=$('#hint'); if(h) h.onclick=()=>{ h.remove(); $('#res').innerHTML=`<p class="note">${esc(s.hint)}</p>`;};
    const m=$('#mic'); if(m) m.onclick=()=>listen(t=>{ a.value=t; rosnie(); },{pelne:t=>judge(t,zSzykiem(s.de))===true});
    a.onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#check').click();} };
    $('#check').onclick=()=>{
      if(!s.back&&!s.free&&!druga){ const mod=zSzykiem(s.de), syn=SYNZD.ocen(a.value,mod).val, b=closest(syn,mod), zle=(b.you.match(/class="bad"/g)||[]).length, brak=Math.max(0,tokens(b.m).length-tokens(syn).length);
        if(judgeZdanie(syn,mod)===false&&!b.far&&zle+brak>0&&!/\([^)]+\)/.test(a.value)){ druga=true; const n=zle+brak;
          $('#res').innerHTML=`<div class="note" id="szansa"><b>${n===1?'Jedno miejsce':n<5?n+' miejsca':n+' miejsc'} do poprawy.</b>${zle?`<p>${b.you}</p>`:''}${brak?`<p>Brakuje słów: ${brak}.</p>`:''}<p class="muted">Popraw i sprawdź jeszcze raz.</p></div>`; a.focus(); return; } }
      check(s,a.value,druga); };
    const g=$('#glosno'); if(g) g.onclick=()=>{ S.glosno=!S.glosno; save(); draw(); };
    if(S.glosno&&g){ $('#inp .odp').remove(); $('#inp').insertAdjacentHTML('afterbegin','<div class="row exact"><button class="btn primary" id="pokazw">Pokaż wzorzec</button></div>'); $('#hint')?.remove();
      $('#pokazw').onclick=()=>{ $('#view .dwa')?.remove(); panelFb({into:'#inp', state:null, html:`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p>`, buttons:'<button class="btn" data-ok="0">Muszę powtórzyć</button><button class="btn primary" data-ok="1">Umiałem</button>'});
        $$('[data-ok]').forEach(b=>b.onclick=()=>{ const ok=+b.dataset.ok; pts+=ok; if(!ok&&!missed.includes(s)) missed.push(s); emit('answer',!!ok); gev('tr'); rate(s.id,ok?2:0,true,{forma:'zdanie'}); track(1); i++; draw(); }); }; }
  };
  const check=(s,val,poprawione)=>{
    $('#check').disabled=true; $('#glosno')?.remove(); $('#view .dwa')?.remove();
    const gaps=[...val.matchAll(/\(([^)]+)\)/g)].map(m=>m[1].trim());
    if(s.free) return checkFree(s,val);
    const mod=s.back?s.de:zSzykiem(s.de), syn=s.back?{val,pary:[]}:SYNZD.ocen(val,mod), best=closest(syn.val,mod), grade=s.back?null:judgeZdanie(syn.val,mod), exact=grade===true;
    const sugg=gaps.map(g=>({g, w:allWords().find(w=>fold(w.pl).split(/[^a-ząćęłńóśźż]+/).includes(fold(g)))}));
    sugg.forEach(x=>{ if(x.w) addCustom(x.w.de,x.w.pl,x.w.ex.replace(/[\[\]]/g,'')); else addCustom('',x.g); });
    panelFb({into:'#inp', state: s.back?null:grade, html:`
      ${s.back?`<p><small>Twoje</small><br>${esc(val)}</p>`:''}${s.back||exact?'':modelHTML(best,syn.val,best.m)}
      ${SYNZD.nota(syn)}
      ${s.back||exact?`<p class="model">${s.back?'<small>Wzorzec</small><br>':''}${tap(best.m)} ${say(best.m)}</p>`:''}
      ${exact?malaNota(syn.val,mod):''}
      ${s.hint?`<p class="why">Wskazówka: ${esc(s.hint)}</p>`:''}
      ${s.de.length>1?`<details class="inne"><summary>Inne poprawne wersje</summary>${s.de.filter(m=>m!==best.m).map(m=>`<p>${tap(m)}</p>`).join('')}</details>`:''}
      ${sugg.length?`<p class="note">Zapisane braki: ${sugg.map(x=>esc(x.g)+(x.w?' → '+esc(x.w.de):' (do uzupełnienia)')).join('; ')}</p>`:''}`,
      buttons:grade?'<button class="btn primary" data-ok="1">Dalej</button>':grade===false
        /* po błędzie Enter ma zapisać błąd, inaczej fałszuje powtórki */
        ?'<button class="btn primary" data-ok="0">Muszę powtórzyć</button><button class="btn" data-ok="1">Miałem dobrze</button>'
        :'<button class="btn" data-ok="0">Muszę powtórzyć</button><button class="btn primary" data-ok="1">Miałem dobrze</button>'});
    $$('[data-ok]').forEach(b=>b.onclick=()=>{ const ok=+b.dataset.ok; pts+=ok; if(!ok&&!missed.includes(s)) missed.push(s); emit('answer',!!ok); gev('tr');
      if(!s.back){ rate(s.id,ok?poprawione||drobny(val,mod)?1:2:0,true,{forma:'zdanie'}); if(ok) punktyZdania(best.m); } S.mistakes=S.mistakes.filter(x=>x!==s.id); if(!ok&&!s.back){S.log=[...(S.log||[]),{pl:s.pl,de:best.m,you:val,d:today()}].slice(-60);} if(!ok) S.mistakes.push(s.id); track(1); i++; draw(); });
    $('#fb .btn.primary').focus();
  };
  const checkFree=(s,val)=>{
    const used=fold(val).includes(fold(s.de[0].replace(/^(der|die|das|sich) /,'')));
    panelFb({into:'#inp', state:null, html:`<p class="model">${tap(s.de[0])} ${say(s.de[0])}</p><p class="note">${used?'Słowo użyte. Resztę zdania oceń sam.':'Nie widzę tego słowa w Twoim zdaniu (może jest odmienione).'}</p>`,
      buttons:`<button class="btn ${used?'':'primary'}" data-ok="0">Muszę powtórzyć</button><button class="btn ${used?'primary':''}" data-ok="1">Umiem</button>`});
    $$('[data-ok]').forEach(b=>b.onclick=()=>{ pts+=+b.dataset.ok; if(!+b.dataset.ok&&!missed.includes(s)) missed.push(s); emit('answer',!!+b.dataset.ok); gev('tr'); track(1); i++; draw(); });
    $('#fb .btn.primary').focus();
  };
  draw();
};
