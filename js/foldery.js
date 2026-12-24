'use strict';
/* @@FOLDERS: foldery fiszek (S.folders = [{id,n}], słówko ma w.f) i słówka innych profili.
   Cudze słówka to osobne talie „p:profil”, tylko do nauki: nie trafiają do S.custom, więc nie mieszają się z własnymi ani z powtórkami. */
const folderName=id=>S.folders.find(f=>f.id===id)?.n;
/* nowy folder: pole w miejscu, pod elementem host; po(id) po zatwierdzeniu (ta sama nazwa = ten sam folder) */
function nowyFolder(host,po){
  const byl=host.nextElementSibling; if(byl?.classList.contains('nowyf')){ byl.remove(); return; }
  host.insertAdjacentHTML('afterend','<form class="nowyf"><input name="n" maxlength="30" autocomplete="off" placeholder="nazwa folderu, np. HP" aria-label="Nazwa folderu"><button class="btn primary">Dodaj</button><button type="button" class="btn">Anuluj</button></form>');
  const f=host.nextElementSibling; f.n.focus(); f.querySelector('[type=button]').onclick=()=>f.remove();
  f.onsubmit=e=>{ e.preventDefault(); const n=f.n.value.trim(); if(!n) return f.n.focus();
    let x=S.folders.find(x=>x.n.toLowerCase()===n.toLowerCase()); if(!x){ x={id:'f'+Date.now().toString(36),n}; S.folders.push(x); save(); } f.remove(); po(x.id); };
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
