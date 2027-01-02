'use strict';
/* @@UDOSTEPNIJ: fiszki linkiem. Cały zestaw siedzi w adresie (#/fiszki-od/…), więc działa bez konta i bez bazy.
   Odbiorca widzi listę i dodaje ją do swojego folderu; nowszy link z tym samym folderem dokłada tylko nowe słówka.
   Treść linku jest cudza: długości przycięte, wszystko przez esc(). */
(()=>{
const MAX=300, LIMIT=200000, TRASA='#/fiszki-od/';
const b64=u=>{ let s=''; for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
const zB64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function przez(u,strumien){ const r=new Blob([u]).stream().pipeThrough(strumien).getReader(), cz=[]; let n=0;
  for(;;){ const {done,value}=await r.read(); if(done) break; if((n+=value.length)>LIMIT) throw new Error('za duze'); cz.push(value); }
  return new Uint8Array(await new Blob(cz).arrayBuffer()); }
/* z = ściśnięte (nowsze telefony), j = zwykłe */
async function spakuj(o){ const u=new TextEncoder().encode(JSON.stringify(o));
  return window.CompressionStream?'z'+b64(await przez(u,new CompressionStream('deflate-raw'))):'j'+b64(u); }
async function rozpakuj(s){ let u=zB64(s.slice(1)); if(s[0]==='z') u=await przez(u,new DecompressionStream('deflate-raw')); else if(s[0]!=='j') throw new Error('zly');
  const o=JSON.parse(new TextDecoder().decode(u)), t=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
  const w=(Array.isArray(o.w)?o.w:[]).slice(0,MAX).filter(Array.isArray).map(([de,pl,plural,ex,b])=>({de:t(de,80),pl:t(pl,120),plural:t(plural,80),ex:t(ex,200),b:b===1||b===2?b:0})).filter(x=>x.de&&x.pl);
  if(!w.length) throw new Error('pusto');
  return {n:t(o.n,30)||'Fiszki od znajomego',od:t(o.od,24),w}; }

window.udostepnijFiszki=async(nazwa,slowka)=>{
  const w=slowka.filter(x=>x.de&&x.pl).slice(0,MAX).map(x=>[x.de,x.pl,x.plural||'',(x.ex||'').replace(/[\[\]]/g,''),x.b||(isBiz(x)?1:0)]);
  if(!w.length) return toast('Nie ma tu pełnych słówek do wysłania.');
  const url=location.href.split('#')[0]+TRASA+await spakuj({n:nazwa,od:String(ME?.name||'').slice(0,24),w});
  const a=arkusz('Udostępnij fiszki',`<p>${esc(nazwa)}: ${ileCzego(w.length,['słówko','słówka','słówek'])}${slowka.length>MAX?`, tylko pierwsze ${MAX}`:''}. Kto otworzy link, zobaczy listę i może ją dodać do siebie.</p><button type="button" class="btn primary wide" id="uwyslij">Wyślij link</button><button type="button" class="btn wide" id="ukopiuj">Kopiuj link</button>`);
  const kopiuj=()=>(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>toast('Link skopiowany.'),()=>prompt('Skopiuj:',url));
  $('#ukopiuj',a.el).onclick=kopiuj;
  $('#uwyslij',a.el).onclick=async()=>{ try{ if(!navigator.share) return kopiuj(); await navigator.share({title:'Fiszki: '+nazwa,url}); }catch(e){ if(e.name!=='AbortError') kopiuj(); } };
};
/* na iPhonie link otwiera się w Safari, nie w apce z ekranu głównego: tu można go po prostu wkleić */
window.wklejLinkFiszek=()=>{
  const a=arkusz('Fiszki z linku','<form><p>Wklej link, który ktoś Ci wysłał.</p><textarea name="l" rows="3" aria-label="Link" autocapitalize="off" spellcheck="false"></textarea><button class="btn primary wide">Pokaż fiszki</button></form>');
  $('form',a.el).onsubmit=e=>{ e.preventDefault(); if(/quizlet\.com/i.test(e.target.l.value)) return quizletPomoc(); const m=e.target.l.value.match(/#\/fiszki-od\/([A-Za-z0-9_-]+)/); if(!m) return toast('To nie jest link do fiszek.'); a.zamknij(true); go('fiszki-od/'+m[1]); };
};

/* dodaje do folderu o tej nazwie; słówek, które już są, nie zmienia */
function dodaj(z){
  let f=S.folders.find(x=>x.n.toLowerCase()===z.n.toLowerCase());
  if(!f){ f={id:'f'+Date.now().toString(36),n:z.n,k:(S.folders.length+1)%FOLDER_KOL}; S.folders.push(f); }
  let nowe=0;
  z.w.forEach(x=>{ const jest=mam(x.de);
    if(jest){ if(!jest.f) jest.f=f.id; return; }
    if(!addCustom(x.de,x.pl,x.ex)) return;
    const w=mam(x.de); w.f=f.id; if(x.plural) w.plural=x.plural; if(x.b) w.b=x.b; else delete w.b; nowe++; });
  save(); window.syncPush&&syncPush(); return {f:f.id,nowe};
}
const mam=de=>S.custom.find(w=>w.de&&w.de.toLowerCase()===de.toLowerCase());

ROUTES['fiszki-od']=async dane=>{
  const tu=()=>location.hash===TRASA+dane;
  view.innerHTML=head('Fiszki od znajomego','','slowka')+'<p class="muted center">Otwieram…</p>';
  let z; try{ z=await rozpakuj(dane||''); }catch(e){ if(tu()) view.innerHTML=head('Nie da się otworzyć','Link jest niepełny albo uszkodzony. Poproś o niego jeszcze raz.','slowka'); return; }
  if(!tu()) return;
  const nowe=z.w.filter(x=>!mam(x.de)).length, biz=z.w.every(x=>x.b===1);
  view.innerHTML=head(esc(z.n),`${z.od?'Od: '+esc(z.od)+'. ':''}${ileCzego(z.w.length,['słówko','słówka','słówek'])}${nowe<z.w.length?`, nowych dla Ciebie: ${nowe}`:''}.`,'slowka')+
    `${biz?'<p class="muted">To słówka biznesowe: znajdziesz je w trybie Business.</p>':''}<button class="btn primary wide" id="udodaj">Dodaj do moich fiszek</button><ul class="words">${z.w.map(x=>`<li><div><span><b class="${gender(x.de)}" lang="de">${esc(x.de)}</b><br>${esc(x.pl)}</span></div></li>`).join('')}</ul>`;
  $('#udodaj').onclick=e=>{ const r=dodaj(z); toast(r.nowe?'Dodane: '+ileCzego(r.nowe,['słówko','słówka','słówek']):'Wszystkie te słówka już masz.');
    if(deckWords('f:'+r.f).length) go('slowka/f:'+r.f); else { e.target.disabled=true; e.target.textContent='Dodane'; } };
};
})();
