'use strict';
/* @@CLOUD: profile i postępy wspólne dla urządzeń (Supabase, schemat w docs/supabase.sql).
   Apka działa jak dotąd z localStorage; chmura tylko łączy stany. Adres i klucz „publishable” są jawne z założenia,
   wejście pilnuje wspólny kod wpisywany raz na urządzeniu. Bez kodu nic nie jest wysyłane. */
const CHMURA=(()=>{
  const URL_='https://njlchhakwujlnazihoxh.supabase.co', KLUCZ='sb_publishable_hpgqwudCuHB-EBddtS453g_2zuFAJIP';
  const MK='bergdeutsch.chmura', BK=id=>'bergdeutsch.baza.'+id;
  /* ustawienia zależne od urządzenia: zostają na nim */
  const LOKALNE=['voice','theme','textSize','mode','folder','lastBackup','reminded','tour'];
  const CO=60e3; /* w trakcie nauki wysyłka najwyżej raz na minutę, poza tym przy wyjściu z apki */
  const RAW=PKEY?localStorage.getItem(PKEY):null; /* stan sprzed porządków przy starcie (zamrożenia, spadek rankingu) */
  let M=readJSON(MK,{}), stan='', wisi=null, trwa=null, timer=null, ruszone=false;
  M.rev ||= {};
  const zapiszM=()=>localStorage.setItem(MK,JSON.stringify(M));
  /* @@AUTO-KOD: na razie (garstka znajomych) kto wejdzie na stronę apki, łączy się tym kodem sam; '' wyłącza.
     Tylko na opublikowanej stronie (testy i podgląd lokalny nie dotykają bazy). „Odłącz” zapamiętuje M.off. */
  const AUTO=location.hostname.endsWith('.github.io')?'123':(window.AUTO_KOD||'');
  const auto=()=>!!AUTO&&!M.kod&&!M.off;
  const link=/^#kod=(.+)$/.exec(location.hash); let kodZLinku='';
  if(link){ try{ kodZLinku=decodeURIComponent(link[1]); }catch(e){} history.replaceState(null,'','#/start'); }
  addEventListener('pointerdown',()=>ruszone=true,true); addEventListener('keydown',()=>ruszone=true,true);

  /* ---------- połączenie ---------- */
  const TXT={kod:'Kod nie pasuje.',baza:'Baza nie jest jeszcze przygotowana.',siec:'Brak internetu.',spi:'Baza nie odpowiada. Po dłuższej przerwie trzeba ją wznowić w panelu Supabase.',stara:'Odśwież apkę: na innym urządzeniu jest nowsza wersja.',zmiana:'Ta osoba właśnie się uczyła. Spróbuj jeszcze raz.',miejsce:'Brak miejsca w pamięci przeglądarki.'};
  const blad=k=>Object.assign(new Error(k),{k});
  async function rpc(f,args,kod=M.kod){
    let r;
    try{ r=await fetch(`${URL_}/rest/v1/rpc/bergdeutsch_${f}`,{method:'POST',headers:{apikey:KLUCZ,'Content-Type':'application/json'},body:JSON.stringify({kod,...args}),signal:AbortSignal.timeout?.(20000)}); }
    catch(e){ throw blad(navigator.onLine===false?'siec':'spi'); }
    const t=await r.text(); let j=null; try{ j=t?JSON.parse(t):null; }catch(e){}
    if(r.ok) return j;
    throw blad(j?.message==='zly_kod'?'kod':r.status===404?'baza':'spi');
  }

  /* ---------- łączenie dwóch stanów: b = ostatni wspólny, l = tutaj, r = z chmury ---------- */
  const ob=x=>x&&typeof x==='object'&&!Array.isArray(x);
  function eq(a,b){
    if(a===b) return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)) return false;
    if(Array.isArray(a)) return a.length===b.length&&a.every((x,i)=>eq(x,b[i]));
    return [...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>eq(a[k],b[k]));
  }
  const klucz=x=>ob(x)?String(x.id??x.de??JSON.stringify(x)):JSON.stringify(x);
  const DATA=/^\d{4}-\d\d-\d\d$/;
  function scal(b,l,r,sc=[]){
    if(eq(l,r)||eq(r,b)) return l;
    if(eq(l,b)) return r;
    if(l===undefined) return r; if(r===undefined) return l; /* skreślone z jednej strony, zmienione z drugiej: zostaje */
    const [g]=sc, brak=b===undefined;
    if(g==='srs'&&sc.length===2) return (l.t||0)===(r.t||0)?((l.reps||0)>=(r.reps||0)?l:r):(l.t||0)>(r.t||0)?l:r;
    if((g==='tests'||g==='rec'||g==='pron')&&sc.length===2) return brak?r:l;
    if(ob(l)&&ob(r)){
      const o={}; new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{ const v=scal(ob(b)?b[k]:undefined,l[k],r[k],[...sc,k]); if(v!==undefined) o[k]=v; });
      return o;
    }
    if(Array.isArray(l)&&Array.isArray(r)){
      const mapa=a=>new Map((Array.isArray(a)?a:[]).map(x=>[klucz(x),x])), B=mapa(b), L=mapa(l), R=mapa(r), out=[];
      new Set([...L.keys(),...R.keys()]).forEach(k=>{ const v=scal(B.get(k),L.get(k),R.get(k),[...sc,'[]']); if(v!==undefined) out.push(v); });
      return out;
    }
    if(typeof l==='number'&&typeof r==='number'&&(sc.length>1||g==='xp')){
      if(brak||l>1e9||r>1e9) return Math.max(l,r);
      return l>=b&&r>=b?l+r-b:l; /* liczniki: suma przyrostów z obu urządzeń */
    }
    if(typeof l==='string'&&DATA.test(l)&&DATA.test(r)) return l>r?l:r;
    if(l===true||r===true) return sc.length>1?true:brak?r:l;
    return brak?r:l;
  }
  function polacz(b,l,r){
    const m=scal(b||{},l,r)||{};
    /* ranking po tej stronie, gdzie był ostatni test dnia */
    if(!eq(l.rating,r.rating)&&!eq(l.rating,b?.rating)&&!eq(r.rating,b?.rating)){
      const ost=s=>Object.keys(s.tests||{}).sort().at(-1)||''; m.rating=ost(l)===ost(r)?Math.max(l.rating||0,r.rating||0):(ost(l)>ost(r)?l:r).rating;
    }
    /* dzień zrobiony na jednym urządzeniu nie jest zamrożony, choć drugie o nim nie wiedziało */
    Object.keys(m.frozen||{}).forEach(d=>{ if([l,r].some(s=>s.met?.[d]&&!s.frozen?.[d])) delete m.frozen[d]; });
    return m;
  }

  /* ---------- synchronizacja jednego profilu ---------- */
  const bez=s=>{ const o=JSON.parse(JSON.stringify(s||{})); LOKALNE.forEach(k=>delete o[k]); return o; };
  const lokal=p=>readJSON(p.key,{});
  function wspolny(id,rev,dane){
    localStorage.removeItem(BK(id)); M.rev[id]=rev; zapiszM();
    try{ localStorage.setItem(BK(id),JSON.stringify(dane)); }catch(e){}
  }
  function zapiszLokal(p,m){
    const o=lokal(p), n={...m}; LOKALNE.forEach(k=>{ if(o[k]!==undefined) n[k]=o[k]; });
    try{ localStorage.setItem(p.key,JSON.stringify(n)); }catch(e){ throw blad('miejsce'); }
  }
  function wstaw(m){ /* w trakcie używania apki: podmiana w miejscu, te same obiekty słówek */
    const stare=new Map(S.custom.map(w=>[w.id,w]));
    m={...m,custom:(m.custom||[]).map(w=>{ const o=stare.get(w.id); if(!o) return w; Object.keys(o).forEach(k=>delete o[k]); return Object.assign(o,w); })};
    Object.keys(S).forEach(k=>{ if(!(k in m)&&!LOKALNE.includes(k)) delete S[k]; });
    Object.assign(S,m);
    const teraz=new Set(S.custom.map(w=>w.id));
    stare.forEach((w,id)=>{ if(!teraz.has(id)) delete BY_ID[id]; });
    S.custom.forEach(w=>{ if(!stare.has(w.id)) indexWord(w); BY_ID[w.id]=w; });
    try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){ throw blad('miejsce'); }
    if(/^(#\/start)?$/.test(location.hash)) route(); else updateChrome();
  }
  async function jeden(p,start){
    for(let i=0;i<4;i++){
      const znana=M.rev[p.id]||0, [row]=await rpc('wczytaj',{profil:p.id,znana})||[];
      if(!row&&znana){ p.lokalny=true; saveProfiles(); delete M.rev[p.id]; zapiszM(); localStorage.removeItem(BK(p.id)); return; }
      const zywy=p===ME&&(!start||ruszone);
      if(row?.data){
        const r=row.data; if((r.v||0)>SAVE_V) throw blad('stara'); if((r.v||0)<SAVE_V&&r.srs) migrate(r);
        const baza=wisi&&wisi.id===p.id&&wisi.rev===row.rev&&eq(wisi.dane,r)?r:readJSON(BK(p.id),null);
        const tu=zywy?S:p===ME&&start?JSON.parse(RAW||'{}'):lokal(p); if((tu.v||0)<SAVE_V&&tu.srs) migrate(tu);
        const l=bez(tu), m=polacz(baza,l,bez(r));
        if(!eq(m,l)){
          if(zywy) wstaw(m); else zapiszLokal(p,m);
          wspolny(p.id,row.rev,bez(r));
          if(p===ME&&!zywy){ location.reload(); return new Promise(()=>{}); }
        } else wspolny(p.id,row.rev,bez(r));
      }
      const dane=bez(p===ME?S:lokal(p));
      if(row&&eq(dane,readJSON(BK(p.id),null))) return;
      const od=row?row.rev:0; wisi={id:p.id,rev:od+1,dane};
      const rev=await rpc('zapisz',{profil:p.id,nazwa:p.name,pin_:p.pin||'',dane,znana:od});
      wisi=null;
      if(rev){ wspolny(p.id,rev,dane); return; }
    }
  }
  const opis=()=>!M.kod?'':ME?.lokalny?'Ten profil usunięto z chmury. Na tym urządzeniu został.':stan||'Łączę…';
  const maluj=()=>{ const el=document.getElementById('chstan'); if(el) el.textContent=opis(); };
  function sync(start){
    if(!M.kod||!ME||ME.lokalny) return Promise.resolve(false);
    if(trwa) return trwa;
    clearTimeout(timer); timer=null;
    return trwa=jeden(ME,start).then(()=>{ stan='Zapisane '+new Date().toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}); return !ME.lokalny; },
      e=>{ stan=TXT[e.k]||'Nie udało się zapisać.'; if(!e.k) console.warn(e); return false; }).finally(()=>{ trwa=null; maluj(); });
  }
  const poZapisie=()=>{ if(M.kod&&ME&&!timer) timer=setTimeout(()=>{ timer=null; sync(); },CO); };

  /* ---------- profile ---------- */
  async function lista(){
    const l=await rpc('lista',{})||[]; M.lista=l; zapiszM();
    l.forEach(c=>{ const p=PROFILES.find(p=>p.id===c.id); if(p){ p.name=c.name; p.pin=c.pin; } }); saveProfiles();
    return l;
  }
  /* pierwsze połączenie urządzenia: profile o tym samym imieniu łączą się w jeden, reszta trafia do chmury */
  async function dolacz(kod){
    kod=kod.trim(); await rpc('lista',{},kod); M.kod=kod; delete M.off; const l=await lista();
    for(const p of PROFILES){
      if(l.some(c=>c.id===p.id)) continue;
      const c=l.find(c=>c.name.toLowerCase()===p.name.toLowerCase()&&!PROFILES.some(x=>x.id===c.id));
      if(c&&confirm(`Profil „${c.name}” jest już w chmurze. Czy to ta sama osoba? Postępy z obu urządzeń się połączą.`)){
        if(p===ME){ sessionStorage.setItem('bergdeutsch.user',c.id); localStorage.setItem(LAST_KEY,c.id); }
        p.id=c.id; p.pin=c.pin; saveProfiles();
      }
    }
    for(const p of PROFILES) if(p!==ME&&!p.lokalny) await jeden(p);
    await lista();
  }
  /* wejście w profil znany tylko z chmury: najpierw pobranie, potem logowanie */
  async function wejdz(c){
    const [row]=await rpc('wczytaj',{profil:c.id,znana:0})||[]; if(!row) throw blad('baza');
    if((row.data?.v||0)>SAVE_V) throw blad('stara');
    const p={id:c.id,name:c.name,key:'bergdeutsch.'+c.id,pin:c.pin};
    zapiszLokal(p,row.data); wspolny(p.id,row.rev,bez(row.data)); PROFILES.push(p); saveProfiles();
  }
  const pin=p=>M.kod&&!p.lokalny?rpc('pin',{profil:p.id,pin_:p.pin||''}).catch(()=>{}):Promise.resolve();
  const usun=async p=>{ if(M.kod&&M.rev[p.id]&&!p.lokalny) await rpc('usun',{profil:p.id}); delete M.rev[p.id]; zapiszM(); localStorage.removeItem(BK(p.id)); };
  /* admin (@@ADMIN): cudzy profil w chmurze; zwraca dotychczasowe dane, żeby najpierw zapisać kopię */
  const daneObcego=async id=>(await rpc('wczytaj',{profil:id,znana:0})||[])[0];
  const usunObcy=async id=>{ await rpc('usun',{profil:id}); await lista(); };
  async function wyzerujObcy(c,rev){
    const ok=await rpc('zapisz',{profil:c.id,nazwa:c.name,pin_:c.pin||'',dane:bez(migrate(structuredClone(DEFAULT))),znana:rev});
    if(!ok) throw blad('zmiana'); await lista();
  }
  const odlacz=()=>{ PROFILES.forEach(p=>localStorage.removeItem(BK(p.id))); M={rev:{},off:1}; zapiszM(); };
  const tekst=e=>TXT[e?.k]||'Nie udało się. Spróbuj jeszcze raz.';

  /* słówka innych profili (bez tych z PIN-em), do nauki w osobnych taliach; kopia zostaje na urządzeniu */
  let pobrane=0;
  async function pobierzCudze(){
    if(!M.kod||!ME||Date.now()-pobrane<5*CO) return false; pobrane=Date.now();
    const out=[];
    for(const c of await lista()){ if(c.id===ME.id||c.pin) continue; const [row]=await rpc('wczytaj',{profil:c.id,znana:0})||[]; if(row?.data) out.push({id:c.id,name:c.name,words:wlasneSlowka(row.data)}); }
    const nowe=JSON.stringify(out); if(nowe===localStorage.getItem(CUDZE_KEY)) return false;
    localStorage.setItem(CUDZE_KEY,nowe); return true;
  }

  /* ---------- karta w Ustawieniach i start ---------- */
  function karta(){
    $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend',`<section class="card" id="chmura"><h2>Kilka urządzeń</h2>${M.kod?
      `<p class="muted" id="chstan" role="status">${esc(opis())}</p><div class="row"><button class="btn primary" id="chnow">${ME?.lokalny?'Wyślij do chmury':'Synchronizuj teraz'}</button><button class="btn" id="chlink">Skopiuj link na inne urządzenie</button><button class="btn" id="choff">Odłącz to urządzenie</button></div>`:
      `<p class="muted">Po wpisaniu wspólnego kodu ten sam profil działa na telefonie i komputerze.</p><form><label>Kod<input id="chkod" autocomplete="off" autocapitalize="off" required></label><button class="btn primary">Połącz</button></form><p class="note" id="cherr" role="status" hidden></p>`}</section>`);
    const f=$('#chmura form');
    if(f) f.onsubmit=async e=>{ e.preventDefault(); const b=$('button',f), er=$('#cherr'); b.disabled=true;
      try{ await dolacz($('#chkod').value); location.reload(); }catch(x){ er.hidden=false; er.textContent=tekst(x); b.disabled=false; } };
    if(!M.kod) return;
    $('#chnow').onclick=async()=>{ const byl=ME.lokalny; delete ME.lokalny; saveProfiles(); $('#chstan').textContent='Łączę…'; await sync(); if(byl) route(); };
    $('#chlink').onclick=async()=>{ const u=location.href.split('#')[0]+'#kod='+encodeURIComponent(M.kod); try{ await navigator.clipboard.writeText(u); toast('Link skopiowany. Zawiera kod.'); }catch(e){ prompt('Link z kodem:',u); } };
    $('#choff').onclick=()=>{ if(confirm('Odłączyć to urządzenie? Postępy zostają tutaj i w chmurze, ale przestaną się łączyć.')){ odlacz(); route(); } };
  }
  async function start(){
    on('render:settings',karta); on('save',poZapisie);
    if(!ME) return; /* bez profilu łączy się ekran logowania (js/profile.js) */
    if(auto()&&!kodZLinku) await dolacz(AUTO).catch(()=>{});
    if(kodZLinku&&kodZLinku!==M.kod){ const k=kodZLinku; kodZLinku=''; try{ await dolacz(k); location.reload(); }catch(e){ toast(tekst(e)); } return; }
    document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'||timer) sync(); });
    addEventListener('online',()=>sync());
    if(await sync(true)) lista().catch(()=>{});
  }
  return {start,sync,slownik:(f,a)=>rpc('slownik_'+f,a),pobierzCudze,get auto(){ return auto(); },polaczAuto:()=>dolacz(AUTO),lista,dolacz,wejdz,pin,usun,daneObcego,usunObcy,wyzerujObcy,polacz,tekst,get kod(){ return M.kod; },get znane(){ return M.lista||[]; },wezKod(){ const k=kodZLinku; kodZLinku=''; return k; }};
})();
