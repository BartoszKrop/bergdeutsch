'use strict';
/* @@SKOJARZENIA: własne zdanie do słówka, które się myli (S.skoj[id]; '' = już proponowane albo usunięte).
   Po 3. pomyłce z rzędu apka raz proponuje je sama; w trybie wieczornym tylko jako przycisk pod odpowiedzią, żeby nic nie wyskakiwało. */
const skojHTML=id=>{ const t=S.skoj?.[id];
  if(t) return `<p class="skoj" data-sk="${esc(id)}">${esc(t)} <button type="button" class="linklike" data-skoj="${esc(id)}">popraw</button></p>`;
  return (S.srs[id]?.z||0)>=3?`<p class="skoj" data-sk="${esc(id)}"><button type="button" class="linklike" data-skoj="${esc(id)}">Dodaj skojarzenie</button></p>`:''; };
function edytujSkoj(id){
  const w=BY_ID[id]; if(!w) return;
  const a=arkusz('Skojarzenie',`<p><b class="${gender(w.de)}" lang="de">${esc(w.de)}</b> · ${esc(w.pl)}</p><form class="nowyf" id="skform"><input id="sktxt" maxlength="200" autocomplete="off" aria-label="Twoje skojarzenie" placeholder="Co pomoże Ci to zapamiętać?" value="${esc(S.skoj?.[id]||'')}"><button class="btn primary">Zapisz</button></form>`);
  $('#skform').onsubmit=e=>{ e.preventDefault(); (S.skoj||={})[id]=$('#sktxt').value.trim(); save(); a.zamknij(); $$('.skoj').filter(x=>x.dataset.sk===id).forEach(x=>x.outerHTML=skojHTML(id)); };
}
document.addEventListener('click',e=>{ const b=e.target.closest?.('[data-skoj]'); if(b){ e.stopPropagation(); edytujSkoj(b.dataset.skoj); } },true);
on('rated',(id,g)=>{
  if(g!==0||!BY_ID[id]||S.srs[id]?.z!==3||S.skoj?.[id]!==undefined||location.hash==='#/wieczor') return;
  (S.skoj||={})[id]=''; save(); setTimeout(()=>edytujSkoj(id),0);
});
