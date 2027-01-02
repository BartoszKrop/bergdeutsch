'use strict';
/* Pobieranie danych słownika z data/slownik/ (silnik jest w js/paczka.js). */
/* @@PACZKA-SIEC: pobranie danych. Jedna wspólna obietnica; po błędzie następne wywołanie próbuje znowu.
   PACZKA_PELNA(): jest też to, czego trzeba do literówek i podpowiedzi. PACZKA_CZEKAJ() jak PACZKA_GOTOWA, ale najwyżej 4 s od początku pobierania: wolna sieć nie może zatrzymać dodawania.
   Po przebudowie paczki podbij WERSJA_PACZKI (pamięć plików: sw.js, slownik-bergdeutsch). */
const WERSJA_PACZKI='20270101a';
const PACZKA_PLIKI=['hasla','pl','formy','formy-pl'].map(n=>`data/slownik/${n}.txt?w=${WERSJA_PACZKI}`);
let PACZKA_GOTOWA, PACZKA_CZEKAJ, PACZKA_PELNA;
(()=>{
  let trwa=null, od=0;
  const pobierz=u=>fetch(u,{signal:AbortSignal.timeout?.(90000)}).then(r=>{ if(!r.ok) throw new Error('paczka '+r.status); return r.arrayBuffer(); })
    /* kawałkami: całe 1,6 MB naraz to na telefonie zauważalne zacięcie */
    .then(async b=>{ const d=new TextDecoder(), K=2e5; let s=''; for(let i=0;i<b.byteLength;i+=K){ s+=d.decode(new Uint8Array(b,i,Math.min(K,b.byteLength-i)),{stream:true}); await PACZKA.oddech(); } return s+d.decode(); });
  PACZKA_GOTOWA=()=>{
    if(PACZKA.gotowa) return Promise.resolve(true); if(trwa) return trwa; od=Date.now();
    return trwa=Promise.all(PACZKA_PLIKI.map(pobierz)).then(async([hasla,pl,formy,formyPl])=>{ await PACZKA.taliePorcjami(WORDS); await PACZKA.wczytajPorcjami({hasla,pl,formy,formyPl}); PACZKA_PELNA(); return true; }).catch(()=>false).finally(()=>{ trwa=null; });
  };
  /* literówki, podpowiedzi i spis zdań: w tle, zaraz po podstawie */
  let pelna=null; PACZKA_PELNA=()=>pelna||=PACZKA_GOTOWA().then(async ok=>{ if(ok){ await PACZKA.wczytajReszte(); await PACZKA.porcjami(zdanieDo.buduj()); } else pelna=null; return ok; });
  PACZKA_CZEKAJ=()=>{ const p=PACZKA_GOTOWA(); return PACZKA.gotowa?p:Promise.race([p,new Promise(ok=>setTimeout(()=>ok(false),Math.max(0,od+4000-Date.now())))]); };
  /* 8 s po starcie same pliki do pamięci przeglądarki, bez czytania; nie przy oszczędzaniu danych */
  if(typeof document!=='undefined') setTimeout(()=>{ if(PACZKA.gotowa||trwa||navigator.connection?.saveData||!navigator.serviceWorker?.controller) return;
    (window.requestIdleCallback||(f=>f()))(async()=>{ try{ const c=await caches.open('slownik-bergdeutsch'); for(const u of PACZKA_PLIKI) if(!await c.match(u)) await (await fetch(u)).arrayBuffer(); }catch(e){} }); },8000);
})();
