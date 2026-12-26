'use strict';
/* dodatki z przeglądu, część 4: nowe słowa z wklejonego tekstu i ostatnio sprawdzane (ekran Dodaj) */
(()=>{
/* @@SPRAWDZANE: słowa dotknięte w tekstach i niedodane; znikają po tygodniu */
const TYDZIEN=7*864e5, mam=de=>S.custom.some(w=>low(w.de)===low(de));
const swieze=()=>(S.zerkniete||[]).filter(x=>Date.now()-x.t<TYDZIEN&&!mam(x.de));
window.zerknieto=(de,pl,ex,mn)=>{ if(!de||!pl||mam(de)) return; S.zerkniete=[{de,pl,ex,mn,t:Date.now()},...swieze().filter(x=>low(x.de)!==low(de))].slice(0,12); save(); };
/* @@Z-TEKSTU: nieznane rzeczowniki, czasowniki i przymiotniki z wklejonego tekstu, razem ze zdaniem */
async function nowe(tekst){
  if(!await PACZKA_PELNA()) return null;
  const out=new Map();
  for(const z of tekst.match(/[^.!?\n]+[.!?]*/g)||[]){
    for(const f of z.match(/[A-Za-zÄÖÜäöüß-]{3,}/g)||[]){
      const x=PACZKA.szukaj(f).find(x=>x.lang==='de'&&x.pewne&&x.typ!=='literowka');
      if(!x||!x.pl||low(x.pl)===low(goly(x.de))||['haben','sein','werden'].includes(x.de)||!['n','v','a'].includes(x.pos)||out.has(low(x.de))||mam(x.de)) continue;
      if(x.pos==='n'&&!/^[A-ZÄÖÜ]/.test(f)) continue;
      if(WORDS.some(w=>low(w.de)===low(x.de)&&S.srs[w.id])) continue;
      out.set(low(x.de),{de:x.de,pl:x.pl,mn:x.plural||'',ex:z.trim().slice(0,200)});
    }
  }
  return [...out.values()].slice(0,40);
}
const dodaj=x=>{ const r=window.quickAdd(x.de,x.pl,x.ex,x.mn,true); if(r?.w&&!r.dup&&x.ex){ r.w.ex=x.ex; save(); } };
const opis=x=>`<b lang="de" class="${gender(x.de)}">${esc(x.de)}</b> ${esc(x.pl)}`;
function sprawdzane(){
  const b=$('#zerk'); if(!b) return; const l=swieze();
  b.hidden=!l.length;
  b.innerHTML=`<h2 class="deckh">Ostatnio sprawdzane</h2><div class="zerk">${l.map((x,i)=>`<button type="button" class="mini" data-zerk="${i}">+ ${opis(x)}</button>`).join('')}</div>`;
  $$('[data-zerk]',b).forEach(k=>k.onclick=()=>{ dodaj(l[+k.dataset.zerk]); window.syncPush&&syncPush(); toast('Dodane'); const y=scrollY; route(); scrollTo(0,y); });
}
on('routed',name=>{
  if(name!=='dodaj'||!$('#dlist')) return;
  $('#dform').insertAdjacentHTML('afterend',`<section id="zerk" hidden></section>
    <details class="card" id="ztekstu"><summary>Wklej dowolny tekst</summary><p class="muted">Wiadomość albo akapit po niemiecku. Wypiszę słowa, których nie masz.</p>
    <textarea id="ztxt" rows="5" lang="de" aria-label="Tekst po niemiecku" placeholder="tekst po niemiecku"></textarea><button type="button" class="btn" id="zszukaj">Znajdź nowe słowa</button><div id="zwynik" aria-live="polite"></div></details>`);
  sprawdzane();
  $('#zszukaj').onclick=async()=>{
    const t=$('#ztxt').value.trim(), w=$('#zwynik'); if(!t) return $('#ztxt').focus();
    w.innerHTML='<p class="muted">Szukam…</p>'; const l=await nowe(t); if(!w.isConnected) return;
    if(!l||!l.length){ w.innerHTML=`<p class="muted">${l?'Nie widzę nowych słów.':'Słownik się nie wczytał. Spróbuj za chwilę.'}</p>`; return; }
    w.innerHTML=`<ul class="words">${l.map((x,i)=>`<li><label class="zw"><input type="checkbox" data-zt="${i}" checked><span>${opis(x)}</span></label></li>`).join('')}</ul><button type="button" class="btn primary wide" id="zdodaj">Dodaj zaznaczone</button>`;
    $('#zdodaj').onclick=()=>{ const wyb=$$('[data-zt]',w).filter(c=>c.checked).map(c=>l[+c.dataset.zt]); if(!wyb.length) return toast('Zaznacz słowa'); wyb.forEach(dodaj); window.syncPush&&syncPush(); toast('Dodane: '+wyb.length); route(); };
  };
});
})();
