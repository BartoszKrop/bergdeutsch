'use strict';
/* @@MIKROFON: rozpoznawanie mowy (listen) i nagrywanie (NAGRAJ) dla całej apki.
   Przed słuchaniem apka milknie, żeby nie rozpoznawać samej siebie; przycisk drugi raz = stop; wyjście z ekranu wyłącza mikrofon. */
const MIK=(()=>{
  let teraz=null;
  const BLEDY={'not-allowed':'Brak zgody na mikrofon. Włącz ją w ustawieniach przeglądarki dla tej strony.',
    'service-not-allowed':'Telefon nie pozwala rozpoznawać mowy. Na iPhonie włącz Dyktowanie: Ustawienia, Ogólne, Klawiatura.',
    network:'Rozpoznawanie mowy potrzebuje internetu.','no-speech':'Nic nie usłyszałem. Spróbuj jeszcze raz.',
    'audio-capture':'Nie widzę mikrofonu albo używa go inna aplikacja.','language-not-supported':'Ta przeglądarka nie rozpoznaje niemieckiego.'};
  const stop=()=>{ if(!teraz) return; const t=teraz; t.koniec(); try{ t.r.abort(); }catch(e){} };
  /* dlugo: dyktowanie wielu zdań (cb dla każdego), inaczej jedna wypowiedź; btn pokazuje, że mikrofon działa */
  function listen(cb,{btn=window.event?.target?.closest?.('button'),dlugo=false}={}){
    if(teraz){ const ten=teraz.btn===btn; if(ten){ teraz.zatrzymany=true; try{ teraz.r.stop(); }catch(e){ stop(); } return; } stop(); }
    if(!SR) return toast('Ta przeglądarka nie rozpoznaje mowy.');
    stopSpeak();
    const r=new SR(), napis=btn?.innerHTML, ikona=btn?.classList.contains('mikon'), ja={r,btn}; let szkic='', oddane=0, blad='', czas=0;
    ja.koniec=()=>{ if(teraz===ja) teraz=null; clearTimeout(czas); if(btn){ btn.innerHTML=napis; btn.classList.remove('slucham'); btn.removeAttribute('aria-pressed'); } };
    const oddaj=t=>{ t=t.trim(); if(!t||teraz!==ja||(btn&&!btn.isConnected)) return; oddane++; szkic=''; cb(t); };
    r.lang='de-DE'; r.interimResults=true; r.maxAlternatives=1; r.continuous=dlugo&&!/Android/.test(navigator.userAgent); /* na Androidzie tryb ciągły powtarza wyniki */
    r.onresult=e=>{ if(!dlugo&&oddane) return; szkic='';
      for(let i=e.resultIndex||0;i<e.results.length;i++){ const x=e.results[i]; if(x.isFinal){ oddaj(x[0].transcript); if(!dlugo){ try{ r.stop(); }catch(z){} return; } } else szkic+=x[0].transcript; } };
    r.onerror=e=>{ blad=e.error||'inny'; };
    /* Safari kończy czasem bez wyniku końcowego: wtedy liczy się ostatni usłyszany tekst */
    r.onend=()=>{ if(teraz!==ja) return; if(szkic) oddaj(szkic); const nic=!oddane; ja.koniec();
      if(nic&&blad!=='aborted'&&(!btn||btn.isConnected)&&!(ja.zatrzymany&&!blad)) toast(BLEDY[blad]||(blad?'Mikrofon nie zadziałał. Spróbuj jeszcze raz.':BLEDY['no-speech'])); };
    teraz=ja; if(btn){ if(!ikona) btn.textContent='■ Słucham…'; btn.classList.add('slucham'); btn.setAttribute('aria-pressed','true'); }
    /* przeglądarka, która nigdy nie odpowie, nie może zostawić przycisku w stanie „Słucham” */
    if(!dlugo) czas=setTimeout(()=>{ if(teraz!==ja) return; try{ r.stop(); }catch(e){} setTimeout(()=>{ if(teraz===ja){ r.onend(); try{ r.abort(); }catch(e){} } },1500); },15000);
    try{ r.start(); }catch(e){ ja.koniec(); toast('Mikrofon nie zadziałał. Spróbuj jeszcze raz.'); }
  }
  /* strumień z mikrofonu; blad() mówi zwykłym językiem, co jest nie tak */
  async function strumien(obok){ if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder) throw Object.assign(new Error(),{name:'NotSupportedError'}); if(!obok){ stop(); stopSpeak(); } return navigator.mediaDevices.getUserMedia({audio:true}); }
  const blad=e=>({NotAllowedError:BLEDY['not-allowed'],SecurityError:BLEDY['not-allowed'],NotFoundError:BLEDY['audio-capture'],NotReadableError:BLEDY['audio-capture'],NotSupportedError:'Ta przeglądarka nie umie nagrywać.'})[e?.name]||'Mikrofon nie zadziałał. Spróbuj jeszcze raz.';
  on('route',stop); document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
  return {listen,stop,strumien,blad,get slucha(){ return !!teraz; }};
})();
const listen=MIK.listen;
