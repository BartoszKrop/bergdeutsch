'use strict';
/* @@MIKROFON: rozpoznawanie mowy (listen) i nagrywanie (@@NAGRYWANIE) dla całej apki.
   Przed słuchaniem apka milknie, żeby nie rozpoznawać samej siebie; przycisk drugi raz = stop; wyjście z ekranu wyłącza mikrofon. */
const MIK=(()=>{
  let teraz=null, gasnie=null; /* gasnie: poprzednie słuchanie jeszcze się zamyka; nowe musi na nie poczekać, inaczej telefon je odrzuca */
  const BLEDY={'not-allowed':'Brak zgody na mikrofon. Włącz ją w ustawieniach przeglądarki dla tej strony.',
    'service-not-allowed':'Telefon nie pozwala rozpoznawać mowy. Na iPhonie włącz Dyktowanie: Ustawienia, Ogólne, Klawiatura.',
    network:'Rozpoznawanie mowy potrzebuje internetu.','no-speech':'Nic nie usłyszałem. Spróbuj jeszcze raz.',
    'audio-capture':'Nie widzę mikrofonu albo używa go inna aplikacja.','language-not-supported':'Ta przeglądarka nie rozpoznaje niemieckiego.'};
  function zgas(r){ let po=false, p=null; p=new Promise(ok=>{ const k=()=>{ po=true; if(gasnie===p) gasnie=null; ok(); };
      r.onresult=r.onerror=()=>{}; r.onend=k; setTimeout(k,700); try{ r.abort(); }catch(e){ k(); } }); if(!po) gasnie=p; }
  const stop=()=>{ if(!teraz) return; const t=teraz; t.koniec(); zgas(t.r); };
  /* dlugo: dyktowanie wielu zdań (cb dla każdego), inaczej jedna wypowiedź; btn pokazuje, że mikrofon działa */
  function listen(cb,{btn=window.event?.target?.closest?.('button'),dlugo=false}={}){
    if(teraz){ const ten=teraz.btn===btn; if(ten){ const t=teraz; t.zatrzymany=true; try{ t.r.stop(); }catch(e){ stop(); } setTimeout(()=>{ if(teraz===t){ t.r.onend(); zgas(t.r); } },1500); return; } stop(); }
    if(!SR) return toast('Ta przeglądarka nie rozpoznaje mowy.');
    if(nag) porzuc(); stopSpeak();
    const r=new SR(), napis=btn?.innerHTML, ikona=btn?.classList.contains('mikon'), ja={r,btn}; let szkic='', oddane=0, blad='', czas=0;
    ja.koniec=()=>{ if(teraz===ja) teraz=null; clearTimeout(czas); if(btn){ btn.innerHTML=napis; btn.classList.remove('slucham'); btn.removeAttribute('aria-pressed'); } };
    const oddaj=t=>{ t=t.trim(); if(!t||teraz!==ja||(btn&&!btn.isConnected)) return; oddane++; szkic=''; cb(t); };
    r.lang='de-DE'; r.interimResults=true; r.maxAlternatives=1; r.continuous=dlugo&&!/Android/.test(navigator.userAgent); /* na Androidzie tryb ciągły powtarza wyniki */
    r.onresult=e=>{ if(!dlugo&&oddane) return; szkic='';
      for(let i=e.resultIndex||0;i<e.results.length;i++){ const x=e.results[i]; if(x.isFinal){ oddaj(x[0].transcript); if(!dlugo){ if(teraz===ja){ ja.koniec(); zgas(r); } return; } } else szkic+=x[0].transcript; } };
    r.onerror=e=>{ blad=e.error||'inny'; };
    /* Safari kończy czasem bez wyniku końcowego: wtedy liczy się ostatni usłyszany tekst */
    r.onend=()=>{ if(teraz!==ja) return; if(blad==='aborted'&&!oddane&&!szkic&&!ja.zatrzymany&&!ja.znow){ ja.znow=1; blad=''; setTimeout(rusz,300); return; } if(szkic) oddaj(szkic); const nic=!oddane; ja.koniec();
      if(nic&&blad!=='aborted'&&(!btn||btn.isConnected)&&!(ja.zatrzymany&&!blad)) toast(BLEDY[blad]||(blad?'Mikrofon nie zadziałał. Spróbuj jeszcze raz.':BLEDY['no-speech'])); };
    teraz=ja; if(btn){ if(!ikona) btn.textContent='■ Słucham…'; btn.classList.add('slucham'); btn.setAttribute('aria-pressed','true'); }
    /* przeglądarka, która nigdy nie odpowie, nie może zostawić przycisku w stanie „Słucham” */
    if(!dlugo) czas=setTimeout(()=>{ if(teraz!==ja) return; try{ r.stop(); }catch(e){} setTimeout(()=>{ if(teraz===ja){ r.onend(); zgas(r); } },1500); },15000);
    const rusz=()=>{ if(teraz!==ja) return; try{ r.start(); }catch(e){ if(!ja.znow){ ja.znow=1; setTimeout(rusz,300); return; } ja.koniec(); toast('Mikrofon nie zadziałał. Spróbuj jeszcze raz.'); } };
    gasnie?gasnie.then(rusz):rusz();
  }
  /* strumień z mikrofonu; blad() mówi zwykłym językiem, co jest nie tak */
  async function strumien(obok){ if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder) throw Object.assign(new Error(),{name:'NotSupportedError'}); if(!obok){ stop(); stopSpeak(); if(gasnie) await gasnie; }
    const daj=()=>navigator.mediaDevices.getUserMedia({audio:true});
    try{ return await daj(); }catch(e){ if(!['NotReadableError','AbortError'].includes(e?.name)) throw e; await new Promise(ok=>setTimeout(ok,400)); return daj(); } } /* mikrofon bywa zajęty jeszcze chwilę */
  /* @@NAGRYWANIE: jedno na całą apkę. nagraj(oddaj) zaczyna, zakoncz() oddaje nagranie, porzuc() (wyjście, następne zadanie) od razu
     wyłącza mikrofon i kasuje nagranie razem z odtwarzaczem. audio(blob) daje odtwarzacz, który porzuc() umie posprzątać.
     Zasada: głosu użytkownika nigdy nie zapisujemy (ani na urządzeniu, ani w chmurze). */
  let nag=null, proba=0, adresy=[];
  const zamknij=s=>s.getTracks().forEach(t=>t.stop());
  function porzuc(){ proba++; const n=nag; nag=null;
    if(n){ clearTimeout(n.t); n.r.ondataavailable=n.r.onstop=()=>{}; try{ if(n.r.state!=='inactive') n.r.stop(); }catch(e){} zamknij(n.s); }
    $$('audio[data-nag]').forEach(a=>{ a.pause(); a.removeAttribute('src'); a.load(); a.remove(); }); adresy.forEach(u=>URL.revokeObjectURL(u)); adresy=[]; }
  function zakoncz(){ const n=nag; if(!n||n.t) return; n.t=setTimeout(n.koniec,1500); try{ n.r.stop(); }catch(e){ n.koniec(); } }
  /* zwraca false, gdy w czasie pytania o zgodę ktoś wyszedł z ekranu */
  async function nagraj(oddaj,obok){ /* obok: nie przerywa rozpoznawania */
    porzuc(); const nr=proba, s=await strumien(obok), dane=[]; if(nr!==proba){ zamknij(s); return false; }
    try{ const r=new MediaRecorder(s), n={r,s,t:0,koniec:()=>{ if(nag!==n) return; nag=null; clearTimeout(n.t); zamknij(s); oddaj(new Blob(dane,{type:dane[0]?.type||r.mimeType||''})); }};
      r.ondataavailable=e=>{ if(e.data.size) dane.push(e.data); }; r.onstop=n.koniec; nag=n; r.start(); }
    catch(e){ nag=null; zamknij(s); throw e; }
    return true;
  }
  const audio=blob=>{ const u=URL.createObjectURL(blob); adresy.push(u); return `<audio controls playsinline data-nag src="${u}"></audio>`; };
  const blad=e=>({NotAllowedError:BLEDY['not-allowed'],SecurityError:BLEDY['not-allowed'],NotFoundError:BLEDY['audio-capture'],NotReadableError:BLEDY['audio-capture'],NotSupportedError:'Ta przeglądarka nie umie nagrywać.'})[e?.name]||'Mikrofon nie zadziałał. Spróbuj jeszcze raz.';
  on('route',()=>{ stop(); porzuc(); }); addEventListener('pagehide',porzuc); document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
  return {listen,stop,nagraj,zakoncz,porzuc,audio,blad,get nagrywa(){ return !!nag; },get slucha(){ return !!teraz; }};
})();
const listen=MIK.listen;
