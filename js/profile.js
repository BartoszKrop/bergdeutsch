'use strict';
/* Profile na tym urządzeniu. To rozdzielenie postępów, nie zabezpieczenie:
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
      <p class="note" id="err" hidden></p><button class="btn primary">Załóż i wejdź</button> ${PROFILES.length?'<button type="button" class="btn" id="back">Wróć</button>':''}</form>`;
    const f=box.querySelector('form');
    f.onsubmit=e=>{ e.preventDefault(); const n=f.n.value.trim(); if(!n) return;
      const err=box.querySelector('#err');
      if(PROFILES.some(p=>p.name.toLowerCase()===n.toLowerCase())){ err.hidden=false; err.textContent='Taki profil już jest.'; return; }
      const id='u'+Date.now().toString(36);
      const key=PROFILES.some(p=>p.key===LEGACY_KEY)?'bergdeutsch.'+id:LEGACY_KEY;
      // po usunięciu pierwszego profilu nowy zaczyna od zera
      if(key===LEGACY_KEY&&PROFILES.length) localStorage.removeItem(LEGACY_KEY);
      PROFILES.push({id,name:n,key,pin:f.p.value?pinHash(f.p.value):''});
      try{ saveProfiles(); loginAs(id); }catch(x){ err.hidden=false; err.textContent='Przeglądarka nie pozwala zapisać profilu (tryb prywatny?).'; }
    };
  };
  const list=()=>{
    box.innerHTML=`<div class="card"><h1>Kto się uczy?</h1>${PROFILES.map(p=>`<button class="btn wide" data-u="${p.id}">${h(p.name)}${p.pin?' ':''}</button>`).join('')}<div id="pinbox"></div><button class="btn wide" id="add">+ Nowy profil</button></div>`;
    box.querySelector('#add').onclick=form;
    box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{
      const p=PROFILES.find(x=>x.id===b.dataset.u); if(!p.pin) return loginAs(p.id);
      const pb=box.querySelector('#pinbox');
      pb.innerHTML=`<form><input type="password" inputmode="numeric" placeholder="PIN dla: ${h(p.name)}" autocomplete="current-password"><button class="btn primary wide">Wejdź</button></form>`;
      const i=pb.querySelector('input'); i.focus();
      pb.insertAdjacentHTML('beforeend','<button type="button" class="mini" id="forgot">Nie pamiętam PIN-u</button>');
      pb.querySelector('#forgot').onclick=()=>{ if(!confirm('Usunąć PIN profilu „'+p.name+'”? Postępy zostają.')) return; p.pin=''; saveProfiles(); loginAs(p.id); };
      pb.querySelector('form').onsubmit=e=>{ e.preventDefault(); if(pinHash(i.value)===p.pin) loginAs(p.id); else { i.value=''; i.placeholder='Zły PIN, spróbuj jeszcze raz'; } };
    });
  };
  PROFILES.length?list():form();
}
if(!ME) document.addEventListener('DOMContentLoaded',showLogin);
