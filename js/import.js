'use strict';
/* Import własnych materiałów (np. od Gemini): dialogi, pytania small talk, teksty do słuchania.
   Dane zostają na tym urządzeniu (w profilu). Formaty opisane w docs/gem-bergdeutsch.md. */
(()=>{
  const sep=/\s*[|\t;]\s*/;
  const blocks=t=>String(t||'').replace(/\r/g,'').split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length);
  const uid=s=>'u'+vhash(s);
  function parseDialogs(t){
    return blocks(t).map(b=>{ let title='Własny dialog', where='Własne'; if(b[0].startsWith('#')){ const h=b.shift().replace(/^#\s*/,'').split('|'); title=h[0].trim()||title; where=(h[1]||where).trim(); }
      const lines=b.map(l=>{ const [who,de,pl]=l.split(sep); return who&&de?{who:who.trim(),de:de.trim(),pl:(pl||'').trim()}:null; }).filter(Boolean);
      return lines.length>=2?{id:uid(title+lines[0].de),title,where,lines}:null; }).filter(Boolean); }
  function parseQuestions(t){ return String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{ const [de,pl]=l.split(sep); return de?{de:de.trim(),pl:(pl||'').trim()}:null; }).filter(Boolean); }
  function parseListening(t){
    return blocks(t).map(b=>{ let title='Własny tekst'; if(b[0].startsWith('#')) title=b.shift().replace(/^#\s*/,'').trim()||title;
      const qs=[], text=[]; b.forEach(l=>{ const m=/^(?:Frage|Pytanie)\s*:\s*(.+?)\s*\|\s*(?:Antwort|Odpowiedź)\s*:\s*(.+)$/i.exec(l); if(m) qs.push([m[1],m[2]]); else text.push(l); });
      return text.length&&qs.length?{id:'u:'+vhash(title+text[0]),title,text:text.join(' '),qs,own:true}:null; }).filter(Boolean); }
  /* wczytanie zapisanych materiałów do globalnych list, żeby widziały je istniejące widoki */
  const loc=k=>Array.isArray(S[k])?S[k]:[];
  const idOf=x=>x.id||x.de;
  const arr=k=>{ const l=loc(k), have=new Set(l.map(idOf)); return [...l,...sharedArr(k).filter(x=>!have.has(idOf(x)))]; };
  function load(){
    arr('dialogs').forEach(d=>{ if(!DLG.some(x=>x.id===d.id)) DLG.push({...d,text:''}); });
    arr('listenOwn').forEach(x=>{ if(!EXAM.listening.some(l=>l.id===x.id)) EXAM.listening.push(x); });
  }
  window.allQuestions=()=>[...lines(QUESTIONS),...arr('questions').map(q=>[q.de,q.pl])];
  load(); onShared(()=>{ load(); });
  const KINDS=[
    {k:'dialogs',name:'Dialogi',parse:parseDialogs,key:d=>d.id,
     hint:'Najpierw linia z tytułem (zaczyna się od #, opcjonalnie „| miejsce”), potem kwestie „Mówiący|niemiecki|polski”, dialogi oddziel pustą linią.',
     ph:'# Pierwszy dzień w akademiku | Akademik\nLena|Hoi! Du musst der neue Mitbewohner sein, oder?|Cześć! Ty pewnie jesteś nowym współlokatorem?\nDu|Genau, ich bin Bartosz.|Dokładnie, jestem Bartosz.',
     where:'Mów → Dialogi, rozumienie dialogu, ćwiczenia z kwestiami z dialogów'},
    {k:'questions',name:'Pytania small talk',parse:parseQuestions,key:q=>q.de,
     hint:'Jedna linia na pytanie: niemieckie;polskie.',ph:'Woher kommst du eigentlich?;Skąd właściwie jesteś?',where:'Mów → Pytania (odpowiadanie na pytania lokalnych)'},
    {k:'listenOwn',name:'Teksty do słuchania',parse:parseListening,key:x=>x.id,
     hint:'Tytuł z #, tekst w jednym akapicie, potem pytania „Frage: … | Antwort: …”. Teksty oddziel pustą linią.',
     ph:'# Neue Seilbahn in Malbun\nDie Gemeinde hat eine neue Seilbahn eröffnet. Sie fährt schneller als die alte.\nFrage: Was ist neu? | Antwort: Die Seilbahn.',where:'tryb SGH, zakładka Słuchanie (czyta głos przeglądarki)'},
  ];
  function page(){
    view.innerHTML=head('Import materiałów','Wklej to, co przygotował Gemini. Zostaje na tym urządzeniu.','wiecej')+
      `<section class="card"><h2>Słówka i zdania</h2><p class="muted">Słówka: Moje słówka → „Wklej listę”. Zdania i luki z opcjami: <a href="#/gramatyka/cwicz">Gramatyka → Ćwicz</a> → „Baza zdań”.</p></section>`+
      KINDS.map(K=>`<section class="card" data-k="${K.k}"><h2>${K.name} <small class="muted">(własnych: ${arr(K.k).length})</small></h2><p class="muted">${K.hint}</p>
        <textarea rows="5" lang="de" aria-label="${K.name}" placeholder="${esc(K.ph)}"></textarea>
        <div class="row"><button class="btn primary" data-add>Dodaj</button>${arr(K.k).length?'<button class="btn" data-clear>Usuń z tego urządzenia</button>':''}</div>
        <p class="muted">Gdzie się pojawi: ${K.where}.</p></section>`).join('');
    KINDS.forEach(K=>{ const box=$(`[data-k="${K.k}"]`);
      $('[data-add]',box).onclick=()=>{ const items=K.parse($('textarea',box).value); if(!items.length) return toast('Nie rozpoznałem formatu. Sprawdź opis wyżej.');
        const have=new Set(arr(K.k).map(K.key)); const fresh=items.filter(x=>!have.has(K.key(x))); S[K.k]=[...loc(K.k),...fresh]; save(); load(); syncPush&&syncPush(); toast('Dodano: '+fresh.length+(fresh.length<items.length?' (reszta już była)':'')); page(); };
      const c=$('[data-clear]',box); if(c) c.onclick=()=>{ if(!confirm('Usunąć wszystkie własne: '+K.name.toLowerCase()+'?')) return;
        if(K.k==='dialogs'){ const ids=new Set(arr('dialogs').map(d=>d.id)); for(let i=DLG.length-1;i>=0;i--) if(ids.has(DLG[i].id)) DLG.splice(i,1); }
        if(K.k==='listenOwn'){ for(let i=EXAM.listening.length-1;i>=0;i--) if(EXAM.listening[i].own) EXAM.listening.splice(i,1); }
        S[K.k]=[]; save(); page(); }; });
    const st=document.createElement('p'); st.className='muted center'; st.innerHTML=hasToken()?'Synchronizacja z repozytorium: włączona. <button class="btn" id="snow">Synchronizuj teraz</button>':'Synchronizacja z repozytorium: wyłączona (token w Ustawieniach).'; view.append(st); const sn=$('#snow'); if(sn) sn.onclick=()=>syncNow();
  }
  ROUTES.import=page;
  on('render:settings',()=>{ $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend','<section class="card"><h2>Import materiałów</h2><p class="muted">Dialogi, pytania i teksty do słuchania od Gemini.</p><a class="btn" href="#/import">Otwórz import</a></section>'); });
})();
