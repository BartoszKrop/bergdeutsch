'use strict';
/* @@KOPIA-TEKST: przeniesienie postępów tekstem (gzip + base64) i miejsce w pamięci przeglądarki; karta kopii w Ustawieniach.
   W tekście jest tylko stan profilu bez ustawień urządzenia: kod chmury, tokeny, e-mail i PIN leżą w innych kluczach i nie wychodzą.
   Wklejony tekst jest cudzy: sprawdzany kształt, rozmiar po rozpakowaniu ograniczony. */
(()=>{
const LIMIT=3e7, MIEJSCE=5e6, PROG=.8; /* przeglądarki dają na adres ok. 5 mln znaków */
const b64=u=>{ let s=''; for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(s); };
async function przez(u,strumien){ const r=new Blob([u]).stream().pipeThrough(strumien).getReader(), cz=[]; let n=0;
  for(;;){ const {done,value}=await r.read(); if(done) break; if((n+=value.length)>LIMIT) throw new Error('za duze'); cz.push(value); }
  return new Uint8Array(await new Blob(cz).arrayBuffer()); }
/* BD1 = ściśnięte, BD0 = zwykłe (starsze telefony) */
async function spakuj(){
  const o=JSON.parse(JSON.stringify(S)); CHMURA.LOKALNE.forEach(k=>delete o[k]); const u=new TextEncoder().encode(JSON.stringify(o));
  return window.CompressionStream?'BD1.'+b64(await przez(u,new CompressionStream('gzip'))):'BD0.'+b64(u);
}
const ob=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
/* komunikatory potrafią łamać długi tekst, więc białe znaki nie przeszkadzają */
async function rozpakuj(t){
  const m=/BD([01])\.([A-Za-z0-9+/]+={0,2})/.exec(String(t).replace(/\s+/g,'')); if(!m) throw new Error('zly');
  let u=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)); if(m[1]==='1') u=await przez(u,new DecompressionStream('gzip'));
  const d=JSON.parse(new TextDecoder().decode(u));
  if(!ob(d)||!ob(d.srs)||!Array.isArray(d.custom)||!d.custom.every(w=>ob(w)&&typeof w.id==='string'&&typeof w.de==='string')) throw new Error('zly');
  if((d.v||0)>SAVE_V) throw new Error('nowsza');
  return d;
}
const ile=d=>`${ileCzego(d.custom.length,['własne słówko','własne słówka','własnych słówek'])}, w powtórkach ${Object.keys(d.srs||{}).length}`;

function kopiuj(){
  const a=arkusz('Kopiuj postępy','<p class="muted" role="status">Pakuję…</p>');
  spakuj().then(t=>{ const el=$('.arkt',a.el);
    el.innerHTML=`<p>Skopiuj ten tekst, wyślij go sobie i na drugim urządzeniu wybierz Ustawienia → Wklej postępy.</p><textarea class="ktekst" rows="4" readonly aria-label="Postępy jako tekst"></textarea><button type="button" class="btn primary wide">Kopiuj</button><p class="muted">${ile(S)}. Długość: ${t.length} znaków.</p>`;
    const pole=$('textarea',el); pole.value=t;
    /* kopiowanie prosto z dotknięcia: po pakowaniu iPhone już by nie pozwolił */
    $('.btn',el).onclick=()=>(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Skopiowane.'),()=>{ pole.select(); toast('Zaznaczone: skopiuj ręcznie.'); });
  },()=>{ $('.arkt',a.el).textContent='Nie udało się spakować. Użyj „Pobierz kopię”.'; });
}
function wklej(){
  const a=arkusz('Wklej postępy','<form><p>Wklej tekst z „Kopiuj postępy” z drugiego urządzenia. Nic się nie zmieni bez Twojego potwierdzenia.</p><textarea class="ktekst" name="t" rows="4" aria-label="Wklejony tekst" autocapitalize="off" spellcheck="false"></textarea><button class="btn primary wide">Sprawdź</button></form>'), el=$('.arkt',a.el);
  $('form',el).onsubmit=async e=>{ e.preventDefault(); let d;
    try{ d=await rozpakuj(e.target.t.value); }
    catch(x){ return toast(x.message==='nowsza'?'Kopia jest z nowszej wersji apki. Odśwież apkę.':'To nie jest cały tekst z „Kopiuj postępy”.'); }
    if(!el.isConnected) return;
    el.innerHTML=`<table class="board kile"><tr><td>W tekście</td><td>${ile(d)}</td></tr><tr><td>Tutaj teraz</td><td>${ile(S)}</td></tr></table><p>Postępy na tym urządzeniu zostaną zastąpione tymi z tekstu${CHMURA.kod?', także w chmurze':''}.</p><button type="button" class="btn primary wide" id="kzastap">Zastąp moje postępy</button><button type="button" class="btn wide" id="knie">Anuluj</button>`;
    $('#knie',el).onclick=()=>a.zamknij();
    $('#kzastap',el).onclick=()=>{ const n={...d}; CHMURA.LOKALNE.forEach(k=>{ if(S[k]!==undefined) n[k]=S[k]; else delete n[k]; });
      try{ localStorage.setItem(KEY,JSON.stringify(n)); }catch(x){ return toast('Brak miejsca w pamięci przeglądarki.'); }
      location.reload(); };
  };
}

/* @@MIEJSCE: wszystkie klucze pod tym adresem dzielą jeden limit, także innych stron z tej samej domeny */
function zajete(){ let n=0; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); n+=k.length+(localStorage.getItem(k)||'').length; } }catch(e){} return n/MIEJSCE; }
const procent=u=>Math.round(u*100)+'%', mb=u=>u*MIEJSCE<1e5?'mniej niż 0,1':(u*MIEJSCE/1e6).toFixed(1).replace('.',',').replace(',0','');

on('render:settings',()=>{
  const s=$('#imp')?.closest('section'); if(!s) return; const u=zajete();
  s.insertAdjacentHTML('beforeend',`<h3 class="kh">Na drugie urządzenie bez pliku</h3><div class="row"><button type="button" class="btn" id="ktekst">Kopiuj postępy</button><button type="button" class="btn" id="kwklej">Wklej postępy</button></div>
    <p class="muted" id="miejsce">Zajęte miejsce w przeglądarce: ${mb(u)} MB z ok. ${mb(1)} MB (${procent(u)}).</p>${u>=PROG?'<p class="note" id="malo" role="status">Kończy się miejsce. Pobierz kopię i usuń niepotrzebne słówka.</p>':''}`);
  $('#ktekst').onclick=kopiuj; $('#kwklej').onclick=wklej;
});
/* raz po otwarciu apki, zanim zapis zacznie się nie udawać */
let ostrzezone=false;
on('routed',()=>{ if(ostrzezone||!ME) return; ostrzezone=true; const u=zajete(); if(u>=PROG) setTimeout(()=>toast(`Kończy się miejsce w przeglądarce (${procent(u)}). Zajrzyj do Ustawień.`),600); });
})();
