'use strict';
/* @@WSPOLNY-SLOWNIK: wspólna baza wyników wyszukiwania (tabela bergdeutsch_slownik, docs/supabase.sql) z kopią na urządzeniu.
   Raz sprawdzone słowo nie pyta już Wiktionary ani tłumacza, u nikogo. Klucze:
   de:<jak wpisane> wynik slowo(); pl:<polskie> odpowiedniki; mt:<para>:<tekst> tłumacz maszynowy; r:<hasło> tłumaczenie wpisane ręcznie (ma pierwszeństwo).
   Trafiają tu same hasła, bez informacji, kto je dodał. Bez chmury i bez internetu działa sama kopia. */
const BAZA=(()=>{
  const KL='bergdeutsch.slownik', MAX=3000, mam=readJSON(KL,{});
  let pyt=new Map(), pt=null, wys={}, wt=null, brak=false;
  const zapisz=()=>{ const k=Object.keys(mam); if(k.length>MAX) k.slice(0,500).forEach(x=>delete mam[x]); try{ localStorage.setItem(KL,JSON.stringify(mam)); }catch(e){} };
  const mozna=()=>!brak&&!!CHMURA.kod&&navigator.onLine!==false;
  const dobry=k=>k.length>3&&k.length<=160;
  /* pytania z tej samej chwili idą razem; wolna baza nie blokuje, po 2,5 s szukamy dalej */
  function wyslijPytania(){ const p=pyt; pyt=new Map(); pt=null; const klucze=[...p.keys()];
    CHMURA.slownik('czytaj',{klucze}).then(l=>{ (l||[]).forEach(x=>{ if(x.w&&typeof x.w==='object') mam[x.k]=x.w; }); if(l?.length) zapisz(); },e=>{ if(e.k==='baza') brak=true; }).finally(()=>p.forEach((f,k)=>f.forEach(g=>g(mam[k]||null)))); }
  function get(k){
    if(!dobry(k)) return Promise.resolve(null); if(mam[k]) return Promise.resolve(mam[k]); if(!mozna()) return Promise.resolve(null);
    return Promise.race([new Promise(ok=>{ pyt.set(k,[...(pyt.get(k)||[]),ok]); if(pyt.size>=200){ clearTimeout(pt); wyslijPytania(); } else pt??=setTimeout(wyslijPytania,30); }),new Promise(ok=>setTimeout(()=>ok(null),2500))]);
  }
  function wyslij(){ wt=null; const w=wys; wys={}; if(mozna()&&Object.keys(w).length) CHMURA.slownik('dodaj',{wpisy:w}).catch(e=>{ if(e.k==='baza') brak=true; }); }
  function put(k,w){ if(!dobry(k)||!w) return w; mam[k]=w; zapisz(); wys[k]=w; wt??=setTimeout(wyslij,1200); return w; }
  addEventListener('pagehide',()=>{ if(wt){ clearTimeout(wt); wyslij(); } });
  /* przed dodaniem całego zestawu: wszystkie słowa jednym pytaniem */
  const naraz=k=>Promise.all(k.map(get));
  return {get,put,naraz};
})();
