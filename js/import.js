'use strict';
/* Import własnych materiałów (np. od Gemini): dialogi, pytania small talk, teksty do słuchania.
   Dane zostają na tym urządzeniu (w profilu). Formaty opisane w docs/gem-bergdeutsch.md. */
(()=>{
  const sep=/\s*[|\t;]\s*/;
  const blocks=t=>String(t||'').replace(/\r/g,'').split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length);
  const uid=s=>'u'+vhash(s);
  /* Parsery odporne na wklejenie z Worda: brak pustych linii między blokami, tytuł bez „#”, zbłąkane znaczniki tabel. */
  const fields=l=>l.split(sep).map(x=>x.trim());
  const junk=l=>/^[|\-\s:]+$/.test(l)||/^\|?\s*-{3,}/.test(l);
  function parseDialogs(t){
    const out=[]; let cur=null;
    const flush=()=>{ if(cur&&cur.lines.length>=2) out.push({id:uid(cur.title+cur.lines[0].de),title:cur.title,where:cur.where,lines:cur.lines}); cur=null; };
    String(t||'').replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(l=>l&&!junk(l)).forEach(l=>{
      const hash=l.startsWith('#'), f=fields(l.replace(/^#\s*/,''));
      if(hash||f.length<=2){ flush(); cur={title:f[0]||'Własny dialog',where:f[1]||'Własne',lines:[]}; return; }
      if(f.length>=3&&f[0]&&f[1]){ if(!cur) cur={title:'Własny dialog',where:'Własne',lines:[]}; cur.lines.push({who:f[0],de:f[1],pl:f[2]||''}); }
    }); flush(); return out; }
  function parseQuestions(t){ return String(t||'').split('\n').map(l=>l.trim()).filter(l=>l&&!junk(l)).map(l=>{ const [de,pl]=fields(l); return de?{de,pl:pl||''}:null; }).filter(Boolean); }
  function parseListening(t){
    const out=[]; let cur=null, afterQ=false;
    const flush=()=>{ if(cur&&cur.text.length&&cur.qs.length) out.push({id:'u:'+vhash(cur.title+cur.text[0]),title:cur.title,text:cur.text.join(' '),qs:cur.qs,own:true,...(S.mode==='sgh'?{b:1}:{})}); cur=null; afterQ=false; };
    String(t||'').replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(Boolean).forEach(l=>{
      const q=/^(?:Frage|Pytanie)\s*:\s*(.+?)\s*\|\s*(?:Antwort|Odpowiedź)\s*:\s*(.+)$/i.exec(l);
      if(q){ if(cur){ cur.qs.push([q[1],q[2]]); afterQ=true; } return; }
      if(l.startsWith('#')||!cur||afterQ){ flush(); cur={title:l.replace(/^#\s*/,'').trim()||'Własny tekst',text:[],qs:[]}; if(!l.startsWith('#')) return; return; }
      cur.text.push(l); });
    flush(); return out; }
  /* wczytanie zapisanych materiałów do globalnych list, żeby widziały je istniejące widoki */
  const loc=k=>Array.isArray(S[k])?S[k]:[];
  const idOf=x=>x.id||x.de;
  const arr=k=>{ const l=loc(k), have=new Set(l.map(idOf)); return [...l,...sharedArr(k).filter(x=>!have.has(idOf(x)))]; };
  function load(){
    arr('dialogs').forEach(d=>{ if(!DLG.some(x=>x.id===d.id)) DLG.push({...d,text:''}); });
    arr('listenOwn').forEach(x=>{ if(!EXAM.listening.some(l=>l.id===x.id)) EXAM.listening.push(x.b?x:{...x,og:1}); });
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
    {k:'listenOwn',name:'Teksty do czytania i słuchania',parse:parseListening,key:x=>x.id,
     hint:'Tytuł z #, tekst w jednym akapicie, potem pytania „Frage: … | Antwort: …”. Teksty oddziel pustą linią.',
     ph:'# Neue Seilbahn in Malbun\nDie Gemeinde hat eine neue Seilbahn eröffnet. Sie fährt schneller als die alte.\nFrage: Was ist neu? | Antwort: Die Seilbahn.',get where(){ return S.mode==='sgh'?'tryb Biznesowy → Słuchanie i Tekst prasowy':'Ucz się → Artykuły (w trybie Biznesowym trafią do części biznesowej)'; }},
  ];
  /* Plik .docx z Gemini: czyta ZIP w przeglądarce (bez bibliotek), wyciąga tekst z tabulatorami i rozdziela sekcje po nagłówkach „N. Nazwa (kod)”. */
  async function docxText(file){
    const b=new Uint8Array(await file.arrayBuffer()), dv=new DataView(b.buffer);
    let e=b.length-22; while(e>=0&&dv.getUint32(e,true)!==0x06054b50) e--; if(e<0) throw new Error('zip');
    let p=dv.getUint32(e+16,true); const n=dv.getUint16(e+10,true);
    for(let i=0;i<n;i++){ const m=dv.getUint16(p+10,true), cs=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), off=dv.getUint32(p+42,true);
      const name=new TextDecoder().decode(b.subarray(p+46,p+46+nl)); p+=46+nl+xl+cl;
      if(name!=='word/document.xml') continue;
      const start=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true), raw=b.subarray(start,start+cs);
      const data=m===0?raw:new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      const xml=new TextDecoder().decode(data);
      return (xml.match(/<w:p[ >][\s\S]*?<\/w:p>/g)||[]).map(pp=>pp.replace(/<w:tab\/>/g,'\t').replace(/<w:br[^>]*\/>/g,'\n').replace(/<w:t[^>]*>([^<]*)<\/w:t>|<[^>]+>/g,(a,t)=>t==null?(a==='\t'||a==='\n'?a:''):t)).join('\n')
        .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&'); }
    throw new Error('brak document.xml'); }
  function sections(txt){ const out={}; let cur=null;
    txt.replace(/\r/g,'').split('\n').forEach(l=>{ const h=/^\s*\d+\.\s.*\((zdania|luki|slowka|dialogi|pytania|sluchanie)\)\s*$/.exec(l); if(h){ cur=h[1]; out[cur]=[]; } else if(cur) out[cur].push(l); });
    Object.keys(out).forEach(k=>out[k]=out[k].join('\n')); return out; }
  function applyDoc(sec){
    const rep=[]; const fmt=(n,t)=>n+' nowych'+(t>n?', '+(t-n)+(n===0&&t>1?' – wszystkie już były w apce (duplikaty)':' już było (duplikaty)'):'');
    const add=(k,items,key)=>{ const have=new Set(arr(k).map(key)); const fresh=items.filter(x=>!have.has(key(x))); S[k]=[...loc(k),...fresh]; return fresh.length; };
    const bank=[...(sec.zdania||'').split('\n'),...(sec.luki||'').split('\n')].map(l=>l.trim()).filter(l=>l&&!junk(l)).map(l=>{ const [de,pl]=l.split(/\s*[;\t]\s*/); return de&&{de:de.trim(),pl:(pl||'').trim()}; }).filter(Boolean);
    if(bank.length) rep.push('zdania i luki: znalazłem '+bank.length+', '+fmt(add('bank',bank,x=>x.de),bank.length));
    if(sec.slowka){ let n=0,t=0; sec.slowka.split('\n').forEach(l=>{ if(!l.trim()||junk(l)) return; t++; const [a,b,c]=l.split(/\s*[=;|\t]\s*|\s+[–-]\s+/); if(a&&a.trim()&&addCustom(a,b,c||'')) n++; }); rep.push('słówka: znalazłem '+t+', '+fmt(n,t)); }
    KINDS.forEach(K=>{ const code={dialogs:'dialogi',questions:'pytania',listenOwn:'sluchanie'}[K.k]; if(!sec[code]) return; const it=K.parse(sec[code]); if(it.length) rep.push(K.name.toLowerCase()+': znalazłem '+it.length+', '+fmt(add(K.k,it,K.key),it.length)); });
    save(); load(); syncPush&&syncPush(); return rep; }
  function page(){
    view.innerHTML=head('Import materiałów','Wklej to, co przygotował Gemini.','wiecej')+
      `<section class="card"><h2>Plik z Gemini (.docx)</h2><p class="muted">Wybierz cały plik. Apka sama rozdzieli zdania, luki, słówka, dialogi, pytania i teksty do słuchania. Powtórki (identyczne zdania) są pomijane.</p><p id="cnt"><strong>Już zaimportowano:</strong> zdania i luki ${arr('bank').length} · słówka ${loc('custom').length} · dialogi ${arr('dialogs').length} · pytania ${arr('questions').length} · teksty do słuchania ${arr('listenOwn').length}</p><label class="btn wide">Wybierz plik<input type="file" id="docf" accept=".docx" aria-label="Plik docx" hidden></label><p class="muted" id="docr"></p></section>`+
      KINDS.map(K=>`<section class="card" data-k="${K.k}"><h2>${K.name} <small class="muted">(własnych: ${arr(K.k).length})</small></h2><p class="muted">${K.hint}</p>
        <textarea rows="5" lang="de" aria-label="${K.name}" placeholder="${esc(K.ph)}"></textarea>
        <div class="row"><button class="btn primary" data-add>Dodaj</button>${arr(K.k).length?'<button class="btn" data-clear>Usuń z tego urządzenia</button>':''}</div>
        <p class="muted">Gdzie się pojawi: ${K.where}.</p></section>`).join('');
    $('#docf').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; const r=$('#docr'); r.textContent='Czytam…';
      try{ const sec=sections(await docxText(f)); if(!Object.keys(sec).length){ r.textContent='Nie znalazłem nagłówków sekcji (np. „1. Zdania (zdania)”).'; return; }
        const rep=applyDoc(sec); toast('Wczytano plik'); page(); $('#docr').textContent='Wczytano: '+(rep.join('; ')||'nic nowego')+'.'; }
      catch(x){ r.textContent='Nie udało się odczytać pliku .docx.'; } };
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
