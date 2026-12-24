'use strict';
/* @@WSPOLNE: wspólne uzupełnienia słownika (Supabase, tabele bergdeutsch_hasla i bergdeutsch_braki, docs/supabase.sql).
   Są tu tylko słowa spoza paczki data/slownik. Apka pobiera różnicę raz na 6 godzin i przy wejściu na #/dodaj, kopia zostaje na urządzeniu i trafia do PACZKA.wspolne.
   dodaj(w,src): słówko zapisane przez użytkownika; brak(q): czego nie znaleziono. Obie kolejki idą w tle, bez kodu i bez internetu nic się nie dzieje.
   Z profilu z PIN-em nic nie wychodzi. Własne zdania użytkownika zostają u niego. */
const WSPOLNE=(()=>{
  const KL='bergdeutsch.wspolne', KK=KL+'.kolejka', H6=6*36e5;
  try{ localStorage.removeItem('bergdeutsch.slownik'); }catch(e){} /* dawna pamięć zapytań */
  const ob=x=>x&&typeof x==='object'&&!Array.isArray(x), tekst=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
  const zapisz=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
  const SRC=['maszyna','wikislownik','reczne'];
  /* dane z sieci i z pamięci urządzenia mogą być uszkodzone: przechodzą tylko wpisy o znanym kształcie */
  const dobry=(k,x)=>tekst(k,80)&&ob(x)&&SRC.includes(x.src)&&ob(x.w)&&tekst(x.w.de,80)&&tekst(x.w.pl,120);
  const czysty=({de,pl,plural,pos,syn,ex})=>({de:de.trim(),pl:pl.trim(),plural:tekst(plural,80)?plural:'',pos:/^[nvo]$/.test(pos)?pos:posOf(de),syn:Array.isArray(syn)?syn.filter(s=>tekst(s,40)).slice(0,5):[],ex:tekst(ex,200)?ex:''});
  let st=readJSON(KL,{}); if(!ob(st)) st={}; const m={}; if(ob(st.m)) Object.entries(st.m).forEach(([k,x])=>{ if(dobry(k,x)) m[k]={src:x.src,w:czysty(x.w)}; });
  let od=tekst(st.od,60)?st.od:null, t=+st.t||0, kol=readJSON(KK,[]); kol=Array.isArray(kol)?kol.filter(x=>dobry(x?.k,x)).slice(-500):[];
  let trwa=null, stop=false, tw=null, braki=new Set(), byly=new Set(), tb=null, ostB=0;
  const mozna=()=>!stop&&!!CHMURA.kod&&navigator.onLine!==false;
  const blad=e=>{ if(e?.k==='baza') stop=true; };
  const doPaczki=()=>PACZKA.wspolne(Object.entries(m).map(([k,x])=>({k,...x})));
  function pobierz(teraz){
    wyslij(); if(trwa||!mozna()||Date.now()-t<(teraz?6e4:H6)) return trwa||Promise.resolve();
    return trwa=(async()=>{ let zmiana=false; for(let i=0;i<5;i++){
        const l=await CHMURA.slownik('hasla_od',{od}); if(!Array.isArray(l)) break;
        l.forEach(x=>{ if(tekst(x?.updated_at,60)) od=x.updated_at; if(dobry(x?.k,x)){ m[x.k]={src:x.src,w:czysty(x.w)}; zmiana=true; } }); if(l.length<5000) break; }
      t=Date.now(); zapisz(KL,{od,t,m}); if(zmiana) doPaczki(); })().catch(blad).finally(()=>{ trwa=null; });
  }
  /* w paczce albo w taliach już jest: nie ma czego uzupełniać */
  const znane=de=>PACZKA.zna(de);
  function dodaj(w,src){
    if(ME?.pin||!SRC.includes(src)||!w?.de||!w.pl||w.de.length>60||w.pl.length>60) return;
    const k=low(goly(w.de)); if(k.length<2) return; const x={k,src,w:czysty({...w,pos:posOf(w.de),ex:src==='wikislownik'?String(w.ex||'').replace(/[\[\]]/g,''):''})};
    kol=[...kol.filter(y=>y.k!==k),x].slice(-500); zapisz(KK,kol); clearTimeout(tw); tw=setTimeout(wyslij,1200);
  }
  let wys=false;
  async function wyslij(){
    if(wys||!kol.length||!mozna()||!PACZKA.gotowa) return; wys=true;
    try{ kol=kol.filter(x=>!znane(x.w.de)); while(kol.length){ const cz=kol.slice(0,100); await CHMURA.slownik('hasla_dodaj',{wpisy:cz}); kol=kol.filter(x=>!cz.includes(x)); zapisz(KK,kol); } }catch(e){ blad(e); }
    zapisz(KK,kol); wys=false;
  }
  /* najwyżej raz na minutę */
  function brak(q){
    q=low(q).replace(/\s+/g,' '); if(ME?.pin||q.length<2||q.length>60||byly.has(q)) return; byly.add(q); braki.add(q);
    tb??=setTimeout(wyslijBraki,Math.max(2000,ostB+6e4-Date.now()));
  }
  function wyslijBraki(){ tb=null; if(!braki.size||!mozna()) return; const l=[...braki].slice(0,50); ostB=Date.now(); CHMURA.slownik('braki_dodaj',{slowa:l}).then(()=>{ l.forEach(x=>braki.delete(x)); },blad).finally(()=>{ if(braki.size&&!stop) tb??=setTimeout(wyslijBraki,6e4); }); }
  addEventListener('online',()=>{ wyslij(); if(braki.size) tb??=setTimeout(wyslijBraki,Math.max(2000,ostB+6e4-Date.now())); });
  doPaczki(); setTimeout(()=>pobierz(),5000);
  return {pobierz,dodaj,brak,wyslij};
})();
