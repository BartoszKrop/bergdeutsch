'use strict';
/* @@RAZEM-SLUCH: ta sama słuchanka z radia we dwoje: każdy słucha i odpowiada u siebie, po oddaniu widać oba komplety odpowiedzi i można ocenić cudze.
   To zwykły pokój „zestaw” z jednym zadaniem {k:'sluch',x:audycja}; ekrany zadania i porównania woła js/razem-zestaw.js */
RAZEM.SLUCH=(()=>{
  const R=RAZEM, TYT='Słuchanka: ', jest=x=>String(x?.tytul||'').startsWith(TYT);
  const tresc=x=>({t:x.t,x,spr:RADIO.pytania(x.k),pol:`Odpowiedz na pytania do audycji „${x.t}” (Deutschlandfunk).`,mat:x.o?'Opis audycji: '+x.o:'',wzor:x.o||''});
  /* pokój z audycji otwartej w radiu; zaczęte odpowiedzi idą razem z nią jako szkic */
  async function zaloz(x,odp,b){
    if(!CHMURA.kod) return go('razem');
    const a={t:x.t.slice(0,160),src:x.src,o:(x.o||'').slice(0,2000),k:x.k,d:x.d,min:x.min,id:String(x.id).slice(-80)};
    const id=await R.nowy('zestaw',{tytul:TYT+a.t.slice(0,80),u:{lv:S.mode==='sgh'?'lic':'og',k:['sluch']},z:[{k:'sluch',x:a}]},b); if(!id) return;
    if(odp.some(Boolean)) try{ localStorage.setItem(`bergdeutsch.szkic.${R.ja}.${id}.0`,JSON.stringify(odp)); }catch(e){}
    R.wejdzDo(id);
  }
  /* pokoje ze słuchankami na liście audycji: zaproszenia i te, w których coś jeszcze czeka */
  async function lista(el){
    if(!CHMURA.kod||!el) return; let l=[]; try{ l=(await R.lista()).filter(jest); }catch(e){ return; }
    if(!el.isConnected||!l.length) return;
    el.innerHTML=`<h2 class="sec">Z kimś</h2><div class="list">${l.slice(0,3).map(R.wiersz).join('')}</div><h2 class="sec">Audycje</h2>`;
  }
  const pyt=(q,i)=>`<p class="spyt" lang="de">${i+1}. ${esc(q)}</p>`;
  function robie({t,wroc,inni,szkic,zapisz,postep,oddaj}){
    view.innerHTML=head(esc(t.t),esc([t.x.d,t.x.min].filter(Boolean).join(' · ')),wroc)+RADIO.gracz(t.x)+inni+
      `<form class="card" id="sodp"><h2>Pytania</h2>${t.spr.map((q,i)=>`<label>${pyt(q,i)}<textarea lang="de" rows="3" data-q="${i}">${esc(szkic?.[i]||'')}</textarea></label>`).join('')}<button class="btn primary wide">Oddaję</button><p class="muted center">Po oddaniu nie da się już poprawić.</p></form>`+R.pasekSieci;
    RADIO.podepnij(); const l=()=>$$('#sodp [data-q]').map(x=>x.value.trim());
    $('#sodp').oninput=()=>{ zapisz(l()); postep((l().join(' ').match(/\S+/g)||[]).length); };
    $('#sodp').onsubmit=e=>{ e.preventDefault(); const q=l().map(x=>x.slice(0,1500)); if(!q.some(Boolean)) return toast('Najpierw coś napisz.');
      if(q.some(x=>!x)&&!confirm(`Pytania bez odpowiedzi: ${q.filter(x=>!x).length}. Oddać mimo to?`)) return;
      RADIO.odsluchane(t.x); oddaj({t:t.spr.map((p,i)=>`${i+1}. ${p}\n${q[i]||'–'}`).join('\n\n'),q}); };
  }
  /* karta z odpowiedziami jednej osoby; cudzą się ocenia (data-c), przy swojej widać ocenę */
  function karta({id,g,moje,odp,t,moja,oceny}){
    const pole=(i)=>moje?oceny.map(([n,u])=>`<p class="${u.c.includes(i)?'ok':'zle'}">${u.c.includes(i)?'✓ zgadza się':'✗ do poprawy'}${oceny.length>1?' ('+esc(n)+')':''}</p>`).join('')
      :`<label class="check"><input type="checkbox" data-id="${esc(id)}" data-c="${i}" ${moja?.c.includes(i)?'checked':''}><span>Zgadza się</span></label>`;
    return `<section class="card rsluch"><h2>${moje?'Twoje odpowiedzi':esc(g.n)}</h2>${t.spr.map((q,i)=>`<div>${pyt(q,i)}<p lang="de">${odp[i]?(moje?esc(odp[i]):tap(odp[i])):'<span class="muted">bez odpowiedzi</span>'}</p>${pole(i)}</div>`).join('')}${
      moje?oceny.filter(([,u])=>u.u).map(([n,u])=>`<div class="ruwaga"><p>${esc(n)}: ${esc(u.u)}</p></div>`).join('')+(oceny.length?'':'<p class="muted">Czeka na sprawdzenie przez drugą osobę.</p>')
      :`<label>Uwaga: co dobre, co poprawić<textarea rows="3" data-u="${esc(id)}">${esc(moja?.u||'')}</textarea></label><button class="btn ${moja?'':'primary'} wide" data-ocen="${esc(id)}">${moja?'Zapisz zmiany':'Wyślij ocenę'}</button>`}</section>`;
  }
  /* przerysowanie ekranu nie przerywa słuchania */
  function zDzwiekiem(rysuj){ const a=$('#ra'), gra=a&&!a.paused, op=$('#opis')&&!$('#opis').hidden; rysuj(); const n=$('#ra'); if(a&&n&&a!==n){ n.replaceWith(a); if(gra) a.play().catch(()=>{}); } RADIO.podepnij(); if(op) $('#opb')?.click(); }
  return {jest,tresc,zaloz,lista,robie,karta,zDzwiekiem};
})();
