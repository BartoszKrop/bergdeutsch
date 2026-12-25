'use strict';
/* @@FOLDERS: foldery fiszek (S.folders = [{id,n,k}], k = kolor, słówko ma w.f) i słówka innych profili.
   Cudze słówka to osobne talie „p:profil”, tylko do nauki: nie trafiają do S.custom, więc nie mieszają się z własnymi ani z powtórkami. */
const folderName=id=>S.folders.find(f=>f.id===id)?.n;
/* kolor teczki: wybrany (f.k) albo po kolei */
const FOLDER_KOL=4, folderKol=id=>{ const i=S.folders.findIndex(f=>f.id===id); return i<0?0:S.folders[i].k??(i+1)%FOLDER_KOL; };
/* @@NOWY-FOLDER: arkusz z podglądem teczki, nazwą i kolorem; po(id) po zatwierdzeniu (ta sama nazwa = ten sam folder) */
function nowyFolder(po,stary){
  let k=stary?folderKol(stary.id):(S.folders.length+1)%FOLDER_KOL;
  const a=arkusz(stary?'Zmień folder':'Nowy folder',`<form class="nowyf"><div class="teczka t${k}"><b>${esc(stary?.n||'Nazwa folderu')}</b><span>${ileCzego(stary?deckWords('f:'+stary.id).length:0,['słówko','słówka','słówek'])}</span></div><input name="n" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="np. Praca, Harry Potter" aria-label="Nazwa folderu">
    <div class="kolory" role="group" aria-label="Kolor">${['niebieski','morski','pomarańczowy','oliwkowy'].map((n,i)=>`<button type="button" class="t${i}" data-kol="${i}" aria-label="${n}" aria-pressed="${i===k}"></button>`).join('')}</div><button class="btn primary wide">${stary?'Zapisz':'Utwórz folder'}</button></form>`), f=$('form',a.el), t=$('.teczka',f);
  f.n.value=stary?.n||''; f.n.focus(); f.n.oninput=()=>{ $('b',t).textContent=f.n.value.trim()||'Nazwa folderu'; };
  $$('[data-kol]',f).forEach(b=>b.onclick=()=>{ k=+b.dataset.kol; t.className='teczka t'+k; $$('[data-kol]',f).forEach(x=>x.setAttribute('aria-pressed',x===b)); });
  f.onsubmit=e=>{ e.preventDefault(); const n=f.n.value.trim(); if(!n) return f.n.focus();
    let x=S.folders.find(x=>x.n.toLowerCase()===n.toLowerCase()); if(stary){ if(x&&x!==stary) return toast('Taki folder już jest'); Object.assign(x=stary,{n,k}); save(); } else if(!x){ x={id:'f'+Date.now().toString(36),n,k}; S.folders.push(x); save(); } a.zamknij(); po(x.id); };
}
/* @@Z-MOICH: do folderu ze słówek, które już są: zaznaczasz na liście; słówko jest w jednym folderze, więc z innego się przenosi */
function zMoich(id,po){
  const l=S.custom.filter(w=>w.deck==='my'&&w.de&&w.pl&&w.f!==id).reverse().sort((a,b)=>!!folderName(a.f)-!!folderName(b.f)), wyb=new Set();
  const a=arkusz('Do folderu '+folderName(id),`${l.length>8?'<input type="search" placeholder="Szukaj w moich słówkach" aria-label="Szukaj w moich słówkach">':''}<ul class="zm"></ul><button type="button" class="btn primary wide" disabled></button>`,{cls:'zmoich'}), ul=$('.zm',a.el), q=$('input[type=search]',a.el), ok=$('.btn.primary',a.el);
  const ile=()=>{ ok.disabled=!wyb.size; ok.textContent=wyb.size?'Dodaj '+ileCzego(wyb.size,['słówko','słówka','słówek']):'Zaznacz słówka'; };
  const rysuj=()=>{ const f=fold(q?.value.trim()||''); ul.innerHTML=l.filter(w=>fold(w.de+' '+w.pl).includes(f)).map(w=>`<li><label class="zw"><input type="checkbox" data-z="${esc(w.id)}" ${wyb.has(w)?'checked':''}><span><b class="${gender(w.de)}" lang="de">${esc(w.de)}</b> ${esc(w.pl)}${folderName(w.f)?`<br><small>teraz w: ${esc(folderName(w.f))}</small>`:''}</span></label></li>`).join('')||`<li class="muted">${l.length?'Nic nie pasuje.':'Nie masz innych słówek. Dodasz je przez „+”.'}</li>`; };
  if(q) q.oninput=rysuj; rysuj(); ile();
  ul.onchange=e=>{ const w=l.find(w=>w.id===e.target.dataset.z); if(!w) return; e.target.checked?wyb.add(w):wyb.delete(w); ile(); };
  ok.onclick=()=>{ wyb.forEach(w=>{ w.f=id; }); save(); a.zamknij(); toast('Dodane do folderu: '+wyb.size); po(); window.syncPush&&syncPush(); };
}
function removeFolder(id){ S.folders=S.folders.filter(f=>f.id!==id); S.custom.forEach(w=>{ if(w.f===id) delete w.f; }); if(S.folder===id) S.folder=''; save(); }

const CUDZE_KEY='bergdeutsch.cudze';
const wlasneSlowka=s=>(s.custom||[]).filter(w=>w.deck==='my'&&w.de&&w.pl&&!w.x).map(w=>({de:w.de,pl:w.pl,ex:w.ex||'',plural:w.plural||''}));
/* profile z tego urządzenia i z chmury (kopia z js/chmura.js); profil z PIN-em nie pokazuje słówek */
function cudze(){
  const m=new Map(readJSON(CUDZE_KEY,[]).map(c=>[c.id,c]));
  PROFILES.forEach(p=>{ if(p!==ME) m.set(p.id,{id:p.id,name:p.name,words:p.pin?[]:wlasneSlowka(readJSON(p.key,{}))}); });
  if(ME) m.delete(ME.id);
  return [...m.values()].filter(c=>c.words.length);
}
function cudzeSlowka(pid){
  return (cudze().find(c=>c.id===pid)?.words||[]).map(w=>{ const x={...w,id:'p:'+pid+':'+w.de,deck:'p:'+pid,expl:''}; BY_ID[x.id]=x; return x; });
}
