'use strict';
/* @@PUSH: powiadomienie o serii przy zamkniętej apce (N4), domyślnie wyłączone. Apka zapisuje adres telefonu w bazie (bergdeutsch_push_zapisz, docs/supabase-v2.sql),
   harmonogram budzi funkcję supabase/functions/bergdeutsch-push, a sw.js pokazuje powiadomienie. Przychodzi tylko, gdy jest seria, a celu na dziś jeszcze nie ma.
   bergdeutsch.push = {profil, podpis, t} na urządzeniu; godzina to S.remind, strefa z telefonu. */
const PUSH=(()=>{
  const KL='bergdeutsch.push', TYDZIEN=7*864e5; let st=readJSON(KL,{})||{}, klucz='', brak='', zajete=false;
  const zapisz=()=>{ try{ localStorage.setItem(KL,JSON.stringify(st)); }catch(e){} };
  const wlaczone=()=>!!ME&&st.profil===ME.id;
  const umie=()=>'PushManager' in window&&'Notification' in window&&'serviceWorker' in navigator;
  const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  const blad=(k,m)=>Object.assign(new Error(k),{k,m});
  async function funkcja(opt){
    let r; try{ r=await fetch(CHMURA.adres+'/functions/v1/bergdeutsch-push',{signal:AbortSignal.timeout?.(20000),...opt,headers:{apikey:CHMURA.jawny,...(opt?.body?{'Content-Type':'application/json'}:{})}}); }catch(e){ throw blad('siec','Serwer powiadomień nie odpowiada. Spróbuj później.'); }
    if(r.status===404) throw blad('baza','Jeszcze niedostępne: czeka na wdrożenie na serwerze.');
    if(r.status===429) throw blad('czesto','Próbę można wysłać raz na minutę.');
    if(!r.ok) throw blad('serwer','Serwer powiadomień nie odpowiada. Spróbuj później.');
    return r.json();
  }
  async function sprawdz(){ if(klucz) return; try{ klucz=(await funkcja()).klucz||''; brak=''; }catch(e){ brak=e.m; } }
  const bajty=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const strefa=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Warsaw';
  async function subskrypcja(){
    const reg=await navigator.serviceWorker.getRegistration(); if(!reg?.pushManager) throw blad('sw','Zamknij apkę, otwórz ją jeszcze raz i spróbuj ponownie.');
    const k=bajty(klucz); let s=await reg.pushManager.getSubscription();
    const jej=s?.options?.applicationServerKey; if(jej&&String(new Uint8Array(jej))!==String(k)){ await s.unsubscribe(); s=null; }
    return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
  }
  async function wyslij(){
    const s=(await subskrypcja()).toJSON(), podpis=[s.endpoint,remindAt(),strefa()].join('|');
    if(wlaczone()&&podpis===st.podpis&&Date.now()-st.t<TYDZIEN) return;
    await CHMURA.slownik('push_zapisz',{profil:ME.id,sub:{endpoint:s.endpoint,keys:s.keys},godzina:remindAt(),strefa:strefa()});
    st={profil:ME.id,endpoint:s.endpoint,podpis,t:Date.now()}; zapisz();
  }
  async function wlacz(){
    /* pytanie o zgodę musi być pierwsze: iPhone pokazuje je tylko w odpowiedzi na dotknięcie */
    if(await Notification.requestPermission()!=='granted') throw blad('zgoda','Powiadomienia są zablokowane. Włącz je dla Bergdeutsch w ustawieniach telefonu.');
    await sprawdz(); if(!klucz) throw blad('baza',brak); await CHMURA.sync(); await wyslij();
  }
  async function wylacz(){
    const e=st.endpoint; st={}; zapisz();
    /* najpierw baza, potem przeglądarka: po każdej z tych rzeczy nic już nie przyjdzie */
    await Promise.allSettled([e&&CHMURA.kod?CHMURA.slownik('push_usun',{endpoint:e}):null,umie()?navigator.serviceWorker.getRegistration().then(r=>r?.pushManager?.getSubscription()).then(s=>s?.unsubscribe()):null]);
  }
  /* przy starcie i po zmianie godziny: nowy adres, inna godzina albo strefa trafiają do bazy */
  async function odswiez(){ if(zajete||!wlaczone()||!CHMURA.kod||!umie()||Notification.permission!=='granted') return; zajete=true;
    try{ await sprawdz(); if(klucz) await wyslij(); }catch(e){ if(!e.k) console.warn(e); } zajete=false; }
  const powod=()=>!CHMURA.kod?'Najpierw połącz to urządzenie z chmurą (Profil i kopia).':!umie()?(ios()?'Na iPhonie działa tylko w apce otwartej z ekranu początkowego.':'Ta przeglądarka nie obsługuje powiadomień przy zamkniętej apce.'):Notification.permission==='denied'?'Powiadomienia są zablokowane. Włącz je dla Bergdeutsch w ustawieniach telefonu.':brak;
  function rysuj(box){
    if(!box?.isConnected) return; const jest=wlaczone(), p=powod();
    box.innerHTML=`<label class="switch"><input type="checkbox" id="pushon" ${jest?'checked':''} ${!jest&&p?'disabled':''}> <span>Powiadomienie o serii</span></label>
      <p class="muted" id="pushstan" role="status">${esc(p||'Przychodzi też przy zamkniętej apce, tylko gdy masz serię, a celu na dziś jeszcze nie ma.')}</p>${jest&&!p?'<button type="button" class="btn" id="pushproba">Wyślij próbne</button>':''}`;
    $('#pushon',box).onchange=async e=>{ const on=e.target.checked; e.target.disabled=true; let m='';
      try{ if(on) await wlacz(); else await wylacz(); }catch(x){ m=x.m||(x.k==='baza'?'Jeszcze niedostępne: czeka na wdrożenie na serwerze.':x.k?CHMURA.tekst(x):'Nie udało się włączyć powiadomień.'); if(!x.k) console.warn(x); }
      rysuj(box); paintSettings(); if(m&&$('#pushstan',box)) $('#pushstan',box).textContent=m; };
    const b=$('#pushproba',box); if(b) b.onclick=async()=>{ b.disabled=true; try{ await funkcja({method:'POST',body:JSON.stringify({akcja:'proba',endpoint:st.endpoint})}); toast('Wysłane. Powinno przyjść za chwilę.'); }catch(e){ toast(e.m||'Nie udało się wysłać.'); } b.disabled=false; };
  }
  on('render:settings',()=>{ const box=$('#pushbox'); rysuj(box); if(CHMURA.kod&&umie()&&!klucz) sprawdz().then(()=>rysuj(box)); });
  on('odlacz',()=>{ if(st.endpoint) wylacz(); });
  let raz=false; on('chmura',()=>{ if(!raz){ raz=true; odswiez(); } });
  return {get wlaczone(){ return wlaczone(); },odswiez};
})();
