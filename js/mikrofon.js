'use strict';
/* @@MIKROFON: rozpoznawanie mowy (listen) i nagrywanie (@@NAGRYWANIE) dla całej apki.
   Przed słuchaniem apka milknie, żeby nie rozpoznawać samej siebie; przycisk drugi raz albo „Gotowe” = koniec; wyjście z ekranu wyłącza mikrofon. */
const MIK=(()=>{
  let teraz=null, gasnie=null; /* gasnie: poprzednie słuchanie jeszcze się zamyka; nowe musi na nie poczekać, inaczej telefon je odrzuca */
  const BLEDY={'not-allowed':'Brak zgody na mikrofon. Włącz ją w ustawieniach przeglądarki dla tej strony.',
    'service-not-allowed':'Telefon nie pozwala rozpoznawać mowy. Na iPhonie włącz Dyktowanie: Ustawienia, Ogólne, Klawiatura.',
    network:'Rozpoznawanie mowy potrzebuje internetu.','no-speech':'Nic nie usłyszałem. Spróbuj jeszcze raz.',
    'audio-capture':'Nie widzę mikrofonu albo używa go inna aplikacja.','language-not-supported':'Ta przeglądarka nie rozpoznaje niemieckiego.'};
  function zgas(r){ let po=false, p=null; p=new Promise(ok=>{ const k=()=>{ po=true; if(gasnie===p) gasnie=null; ok(); };
      r.onresult=r.onerror=()=>{}; r.onend=k; setTimeout(k,700); try{ r.abort(); }catch(e){ k(); } }); if(!po) gasnie=p; }
  const stop=()=>{ if(!teraz) return; const t=teraz; t.koniec(); zgas(t.r); };
  /* @@SLUCHANIE: Ty zaczynasz i Ty kończysz. Telefon sam przerywa rozpoznawanie przy każdej pauzie, więc apka włącza je od razu na nowo i skleja tekst.
     Koniec: „Gotowe” w pasku na dole, drugie dotknięcie przycisku, CISZA_MIK bez słowa, wyjście z ekranu albo pelne(tekst) = powiedziane już całe zdanie.
     Zwykle cb dostaje na końcu cały tekst; dlugo: cb dla każdego kawałka od razu. btn:null = słuchanie w tle, bez paska. */
  const CISZA_MIK=30000;
  const pasekMik=t=>{ let p=$('#mikpas'); if(!p){ p=document.createElement('div'); p.id='mikpas'; p.setAttribute('role','status'); p.innerHTML='<p lang="de"></p><button type="button" class="btn">■ Gotowe</button>'; document.body.append(p); p.querySelector('button').onclick=skoncz; }
    const x=p.querySelector('p'); x.textContent=t||'Słucham… Możesz robić przerwy.'; x.classList.toggle('muted',!t); x.scrollTop=x.scrollHeight; };
  /* koniec na życzenie: ostatnie słowa jeszcze dochodzą, potem tekst idzie do pola */
  function skoncz(){ const t=teraz; if(!t||t.zatrzymany) return; t.zatrzymany=true; const b=$('#mikpas button'); if(b) b.disabled=true;
    if(!t.biegnie) return t.oddajWszystko(); try{ t.r.stop(); }catch(e){} setTimeout(()=>{ if(teraz===t){ t.oddajWszystko(); zgas(t.r); } },1500); }
  function listen(cb,{btn=window.event?.target?.closest?.('button'),dlugo=false,pelne}={}){
    if(teraz){ if(teraz.btn===btn) return skoncz(); stop(); }
    if(!SR) return toast('Ta przeglądarka nie rozpoznaje mowy.');
    if(nag) porzuc(); stopSpeak();
    const r=new SR(), napis=btn?.innerHTML, ikona=!!btn?.matches('.mikon,.wmik'), ja={r,btn}; let zebrane=[], biezace='', szkic='', oddane=0, blad='', zegar=0, ostatnio=Date.now(), start=0, puste=0;
    const tekst=()=>[...zebrane,biezace].join(' ').replace(/\s+/g,' ').trim(), zyje=()=>!btn||btn.isConnected;
    ja.koniec=()=>{ if(teraz===ja) teraz=null; clearInterval(zegar); $('#mikpas')?.remove(); if(btn){ btn.innerHTML=napis; btn.classList.remove('slucham'); btn.removeAttribute('aria-pressed'); } };
    const kawalek=t=>{ t=t.trim(); if(!t||teraz!==ja||!zyje()) return; oddane++; szkic=''; cb(t); };
    ja.oddajWszystko=()=>{ if(teraz!==ja) return; if(dlugo){ if(szkic) kawalek(szkic); } const t=dlugo?'':tekst(), nic=dlugo?!oddane:!t; ja.koniec();
      if(t&&zyje()) cb(t); if(nic&&blad!=='aborted'&&zyje()&&!(ja.zatrzymany&&(!blad||blad==='no-speech'))) toast(BLEDY[blad]||(blad?'Mikrofon nie zadziałał. Spróbuj jeszcze raz.':BLEDY['no-speech'])); };
    r.lang='de-DE'; r.interimResults=true; r.maxAlternatives=1; r.continuous=!/Android/.test(navigator.userAgent); /* na Androidzie tryb ciągły powtarza wyniki */
    r.onresult=e=>{ if(teraz!==ja) return; ostatnio=Date.now(); puste=0; const l=[...e.results];
      if(dlugo){ szkic=''; for(let i=e.resultIndex||0;i<l.length;i++) l[i].isFinal?kawalek(l[i][0].transcript):szkic+=l[i][0].transcript; if(btn) pasekMik(szkic); return; }
      biezace=l.map(x=>x[0].transcript.trim()).join(' '); if(btn) pasekMik(tekst());
      if(pelne?.(tekst())){ ja.oddajWszystko(); zgas(r); } };
    r.onerror=e=>{ blad=e.error||'inny'; };
    /* koniec bez „Gotowe” to tylko pauza: słuchamy dalej. Safari kończy czasem bez wyniku końcowego, liczy się ostatni usłyszany tekst */
    r.onend=()=>{ if(teraz!==ja) return; ja.biegnie=false; if(szkic) kawalek(szkic); if(biezace){ zebrane.push(biezace); biezace=''; }
      if(blad==='aborted'&&!ja.znow){ ja.znow=1; blad=''; }
      puste=Date.now()-start<400?puste+1:0; if(puste>3&&!blad) blad='inny';
      if(ja.zatrzymany||blad&&blad!=='no-speech'||!zyje()) return ja.oddajWszystko();
      blad=''; setTimeout(rusz,150); };
    teraz=ja; if(btn){ if(!ikona) btn.textContent='■ Słucham…'; btn.classList.add('slucham'); btn.setAttribute('aria-pressed','true'); if(/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')) document.activeElement.blur(); pasekMik(''); }
    /* długa cisza albo zmieniony ekran: mikrofon nie zostaje włączony */
    zegar=setInterval(()=>{ if(teraz!==ja) return clearInterval(zegar); if(!zyje()) return stop(); if(btn&&Date.now()-ostatnio>CISZA_MIK){ if(!oddane&&!tekst()){ toast(BLEDY['no-speech']); stop(); } else skoncz(); } },500);
    const rusz=()=>{ if(teraz!==ja||ja.biegnie||ja.zatrzymany) return; try{ start=Date.now(); r.start(); ja.biegnie=true; }catch(e){ if(!ja.znowu){ ja.znowu=1; setTimeout(rusz,300); return; } if(!tekst()&&!oddane) blad='inny'; ja.oddajWszystko(); } };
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
  return {listen,stop,skoncz,nagraj,zakoncz,porzuc,audio,blad,get nagrywa(){ return !!nag; },get slucha(){ return !!teraz; }};
})();
const listen=MIK.listen;
