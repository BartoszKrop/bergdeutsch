'use strict';
/* Profile na tym urządzeniu (wspólne dla kilku urządzeń: js/chmura.js). To rozdzielenie postępów, nie zabezpieczenie:
   strona jest statyczna, więc dane siedzą w przeglądarce. */
const LEGACY_KEY='bergdeutsch.v1';
const readJSON=(k,d)=>{ try{ return JSON.parse(localStorage.getItem(k))??d; }catch(e){ return d; } };
let PROFILES=readJSON('bergdeutsch.profiles',[]);
/* kto się uczy: zapamiętany na urządzeniu (localStorage), więc po zamknięciu apki nie trzeba się znów wybierać.
   Zmiana osoby: Ustawienia → Wyloguj. */
const LAST_KEY='bergdeutsch.last';
let currentId=null; try{ currentId=sessionStorage.getItem('bergdeutsch.user')||localStorage.getItem(LAST_KEY); }catch(e){}
const ME=PROFILES.find(p=>p.id===currentId)||null;
const PKEY=ME?ME.key:null;
const pinHash=s=>{ let h=2166136261; for(const c of 'bd:'+s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return (h>>>0).toString(36); };
const saveProfiles=()=>localStorage.setItem('bergdeutsch.profiles',JSON.stringify(PROFILES));
function loginAs(id){ sessionStorage.setItem('bergdeutsch.user',id); try{ localStorage.setItem(LAST_KEY,id); }catch(e){} location.hash='#/start'; location.reload(); }
function logout(){ sessionStorage.removeItem('bergdeutsch.user'); try{ localStorage.removeItem(LAST_KEY); }catch(e){} location.hash='#/start'; location.reload(); }

function showLogin(){
  const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  [...document.body.children].forEach(el=>el.inert=true);
  const box=document.createElement('div'); box.id='login'; document.body.append(box);
  const form=()=>{
    box.innerHTML=`<form class="card"><h1>Bergdeutsch</h1><p class="muted">${PROFILES.length?'Nowy profil':'Załóż pierwszy profil. Dotychczasowe postępy z tej przeglądarki przejdą na niego.'}</p>
      <input name="n" placeholder="Imię" maxlength="24" required autocomplete="off"><input name="p" type="password" inputmode="numeric" placeholder="PIN (opcjonalnie)" maxlength="12" autocomplete="new-password">
      <p class="note" id="err" hidden></p><button class="btn primary">Załóż i wejdź</button> ${PROFILES.length?'<button type="button" class="btn" id="back">Wróć</button>':CHMURA.kod?'':'<button type="button" class="mini" id="kod">Mam profil na innym urządzeniu</button>'}</form>`;
    const f=box.querySelector('form');
    const wr=box.querySelector('#back'), kb=box.querySelector('#kod'); if(wr) wr.onclick=()=>pokaz(); if(kb) kb.onclick=()=>kodForm();
    f.onsubmit=e=>{ e.preventDefault(); const n=f.n.value.trim(); if(!n) return;
      const err=box.querySelector('#err');
      if([...PROFILES,...CHMURA.znane].some(p=>p.name.toLowerCase()===n.toLowerCase())){ err.hidden=false; err.textContent='Taki profil już jest.'; return; }
      const id='u'+Date.now().toString(36);
      const key=PROFILES.some(p=>p.key===LEGACY_KEY)?'bergdeutsch.'+id:LEGACY_KEY;
      // po usunięciu pierwszego profilu nowy zaczyna od zera
      if(key===LEGACY_KEY&&PROFILES.length) localStorage.removeItem(LEGACY_KEY);
      PROFILES.push({id,name:n,key,pin:f.p.value?pinHash(f.p.value):''});
      try{ saveProfiles(); loginAs(id); }catch(x){ err.hidden=false; err.textContent='Przeglądarka nie pozwala zapisać profilu (tryb prywatny?).'; }
    };
  };
  /* wspólny kod: profile z chmury (js/chmura.js) */
  const kodForm=()=>{
    box.innerHTML=`<form class="card"><h1>Profil z innego urządzenia</h1><p class="muted">Wpisz wspólny kod. Potrzebny tylko raz.</p><input name="k" placeholder="Kod" required autocomplete="off" autocapitalize="off">
      <p class="note" id="err" role="status" hidden></p><button class="btn primary">Połącz</button> <button type="button" class="btn" id="back">Wróć</button></form>`;
    const f=box.querySelector('form'); box.querySelector('#back').onclick=pokaz;
    f.onsubmit=async e=>{ e.preventDefault(); const b=f.querySelector('.primary'), err=box.querySelector('#err'); b.disabled=true;
      try{ await CHMURA.dolacz(f.k.value); pokaz(); }catch(x){ err.hidden=false; err.textContent=CHMURA.tekst(x); b.disabled=false; } };
  };
  const list=()=>{
    const obce=CHMURA.kod?CHMURA.znane.filter(c=>!PROFILES.some(p=>p.id===c.id)):[], wszyscy=[...PROFILES,...obce];
    box.innerHTML=`<div class="card"><h1>Kto się uczy?</h1>${wszyscy.map(p=>`<button class="btn wide" data-u="${h(p.id)}">${h(p.name)}</button>`).join('')}<div id="pinbox"></div><p class="note" id="err" role="status" hidden></p><button class="btn wide" id="add">+ Nowy profil</button>${CHMURA.kod?'':'<button type="button" class="mini" id="kod">Mam profil na innym urządzeniu</button>'}</div>`;
    box.querySelector('#add').onclick=form;
    const k=box.querySelector('#kod'); if(k) k.onclick=kodForm;
    const wejdz=async p=>{
      if(PROFILES.includes(p)) return loginAs(p.id);
      const err=box.querySelector('#err'); err.hidden=false; err.textContent='Pobieram postępy…';
      try{ await CHMURA.wejdz(p); loginAs(p.id); }catch(x){ err.textContent=CHMURA.tekst(x); }
    };
    box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{
      const p=wszyscy.find(x=>x.id===b.dataset.u); if(!p.pin) return wejdz(p);
      const pb=box.querySelector('#pinbox');
      pb.innerHTML=`<form><input type="password" inputmode="numeric" placeholder="PIN dla: ${h(p.name)}" autocomplete="current-password"><button class="btn primary wide">Wejdź</button></form>`;
      const i=pb.querySelector('input'); i.focus();
      pb.insertAdjacentHTML('beforeend','<button type="button" class="mini" id="forgot">Nie pamiętam PIN-u</button>');
      pb.querySelector('#forgot').onclick=async()=>{ if(!confirm('Usunąć PIN profilu „'+p.name+'”? Postępy zostają.')) return; p.pin=''; saveProfiles(); await CHMURA.pin(p); wejdz(p); };
      pb.querySelector('form').onsubmit=e=>{ e.preventDefault(); if(pinHash(i.value)===p.pin) wejdz(p); else { i.value=''; i.placeholder='Zły PIN, spróbuj jeszcze raz'; } };
    });
  };
  const pokaz=()=>PROFILES.length||CHMURA.kod&&CHMURA.znane.length?list():form();
  pokaz();
  /* świeża lista z chmury, o ile nikt nie zaczął jeszcze wpisywać PIN-u ani imienia */
  const odswiez=()=>{ if(!box.querySelector('input')||box.querySelector('[name=n]')?.value==='') pokaz(); };
  const zLinku=CHMURA.wezKod();
  if(zLinku&&zLinku!==CHMURA.kod) CHMURA.dolacz(zLinku).then(pokaz,e=>{ const x=box.querySelector('#err'); if(x){ x.hidden=false; x.textContent=CHMURA.tekst(e); } });
  else if(CHMURA.kod) CHMURA.lista().then(odswiez,()=>{});
}
if(!ME) document.addEventListener('DOMContentLoaded',showLogin);
