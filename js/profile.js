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
/* @@ADMIN: tylko admin (profil „Bartek”) zeruje profile; umowa między znajomymi, nie zabezpieczenie. Usunąć profilu z apki nie może nikt: baza na to nie pozwala (docs/supabase.sql), zostaje panel Supabase */
const isAdmin=()=>/^bartek$/i.test((ME?.name||'').trim());
const pinHash=s=>{ let h=2166136261; for(const c of 'bd:'+s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return (h>>>0).toString(36); };
const saveProfiles=()=>localStorage.setItem('bergdeutsch.profiles',JSON.stringify(PROFILES));
function loginAs(id){ sessionStorage.setItem('bergdeutsch.user',id); try{ localStorage.setItem(LAST_KEY,id); }catch(e){} location.hash='#/start'; location.reload(); }
function logout(){ sessionStorage.removeItem('bergdeutsch.user'); try{ localStorage.removeItem(LAST_KEY); }catch(e){} location.hash='#/start'; location.reload(); }

/* @@WELCOME: ekran powitalny (góry u góry, treść na białej karcie); używa go też wybór trybu w js/nav.js */
const GORY=`<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <circle class="slonce" cx="266" cy="104" r="20"/>
  <path class="g1" d="M0 214l42-34 34 22 62-62 38 32 30-20 46 40 42-30 40 28 56-36v146H0z"/>
  <path class="g2" d="M0 262l54-46 26 16 92-118 40 46 20-14 62 70 30-22 66 58v48H0z"/>
  <path class="snieg" d="M172 114l42 48-11 5-10 14-13-16-13 12-6-11-17 11z"/>
  <path class="krzyz" d="M172 115V99M167 104h10"/>
  <path class="g3" d="M0 300v-24l48-20 70 18 74-26 82 30 58-20 58 18v24z"/>
  <path class="szlak" d="M60 300c18-22 60-18 70-38s-14-30 6-52 26-24 34-84"/></svg>`;
const hej=(tytul,opis,tresc,tag='div')=>`<${tag} class="hej"><div class="hej-gora">${GORY}<div class="hej-logo"><strong>Bergdeutsch</strong><span>Niemiecki na co dzień i na egzamin</span></div></div><div class="hej-dol"><h1>${tytul}</h1>${opis?`<p class="muted">${opis}</p>`:''}${tresc}</div></${tag}>`;

function showLogin(){
  const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  [...document.body.children].forEach(el=>el.inert=true);
  const box=document.createElement('div'); box.id='login'; document.body.append(box);
  const form=()=>{
    const dawne=!PROFILES.length&&localStorage.getItem(LEGACY_KEY);
    box.innerHTML=hej(PROFILES.length||CHMURA.znane.length?'Nowy profil':'Jak masz na imię?',[dawne?'Dotychczasowe postępy z tej przeglądarki przejdą na ten profil.':'',CHMURA.kod||CHMURA.auto?'Profile są wspólne dla osób korzystających z tej strony.':''].filter(Boolean).join(' '),`
      <input name="n" placeholder="Imię" aria-label="Imię" maxlength="24" required autocomplete="off">
      <button type="button" class="hej-link" id="zpin">Dodaj PIN</button><input name="p" type="password" inputmode="numeric" placeholder="PIN" aria-label="PIN" maxlength="12" autocomplete="new-password" hidden>
      <p class="note" id="err" role="status" hidden></p><button class="btn primary wide">Zaczynam</button>${PROFILES.length||CHMURA.znane.length?'<button type="button" class="hej-link srodek" id="back">Wróć</button>':CHMURA.kod||CHMURA.auto?'':'<button type="button" class="hej-link srodek" id="kod">Mam wspólny kod</button>'}`,'form');
    box.querySelector('#zpin').onclick=e=>{ e.target.remove(); const p=box.querySelector('[name=p]'); p.hidden=false; p.focus(); };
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
    box.innerHTML=hej('Wspólny kod','Wpisuje się go raz na urządzeniu. Potem widać tu wszystkie profile.',`<input name="k" placeholder="Kod" aria-label="Kod" required autocomplete="off" autocapitalize="off">
      <p class="note" id="err" role="status" hidden></p><button class="btn primary wide">Połącz</button><button type="button" class="hej-link srodek" id="back">Wróć</button>`,'form');
    const f=box.querySelector('form'); box.querySelector('#back').onclick=pokaz;
    f.onsubmit=async e=>{ e.preventDefault(); const b=f.querySelector('.primary'), err=box.querySelector('#err'); b.disabled=true;
      try{ await CHMURA.dolacz(f.k.value); pokaz(); }catch(x){ err.hidden=false; err.textContent=CHMURA.tekst(x); b.disabled=false; } };
  };
  const list=()=>{
    const obce=CHMURA.kod?CHMURA.znane.filter(c=>!PROFILES.some(p=>p.id===c.id)):[], wszyscy=[...PROFILES,...obce];
    box.innerHTML=hej('Kto się uczy?','',`<div class="osoby">${wszyscy.map(p=>`<button data-u="${h(p.id)}"><i aria-hidden="true">${h([...p.name][0].toUpperCase())}</i><span>${h(p.name)}</span>${p.pin?'<svg viewBox="0 0 24 24" role="img" aria-label="z PIN-em"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3"/></svg>':''}</button>`).join('')}<button id="add"><i class="plus" aria-hidden="true">+</i><span>Nowy profil</span></button></div><div id="pinbox"></div><p class="note" id="err" role="status" hidden></p>${CHMURA.kod||CHMURA.auto?'':'<button type="button" class="hej-link srodek" id="kod">Mam wspólny kod</button>'}`);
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
      pb.insertAdjacentHTML('beforeend','<button type="button" class="hej-link srodek" id="forgot">Nie pamiętam PIN-u</button>');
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
  else if(CHMURA.auto) CHMURA.polaczAuto().then(odswiez,()=>{});
}
if(!ME) document.addEventListener('DOMContentLoaded',showLogin);
