'use strict';
/* Kolory w gramatyce: wyrażenia „rodzajnik (+ przymiotnik) + rzeczownik” dostają kolor rodzaju rzeczownika
   (znanego ze słownika apki), a skróty Nom/Akk/Dat/Gen kolor tła przypadku. Dotyczy tylko zakładki Gramatyka. */
(()=>{
  let NOUN=null;
  /* rzeczowniki z przykładów, których nie ma w słowniku apki */
  const EXTRA={m:'Bus Bürgersteig Film Freund Herr Herrn Kunde Kunden Kaffee Lehrer Mai Mann Mannes Mensch Name Park Praktikant Student Tag Preisanstiegs Regens',
    f:'Entscheidung Frage Frau Karte Lage Million Oma Schule Schweiz Straßenbahn Tür Wand Ware Zeit',
    n:'Bier Billett Ende Handy Haus Jahr Natel Poulet Prüfungsamt Ticket Trottoir Velo Kindes Geschenks Wetters',
    p:'Bergen Büchern Films Frauen Kindern Leuten Tage'};
  const build=()=>{ NOUN={}; Object.entries(EXTRA).forEach(([k,v])=>v.split(' ').forEach(n=>NOUN[n]='g-'+k)); (typeof allWords==='function'?allWords():[]).forEach(w=>{
    const m=/^(der|die|das) (.+)$/.exec(w.de); if(!m) return; const g={der:'g-m',die:'g-f',das:'g-n'}[m[1]];
    NOUN[m[2]]=NOUN[m[2]]||g;
    (w.plural||'').split(/[,\/]/).map(x=>x.trim().replace(/^[-¨]+/,'')).forEach(p=>{ if(p&&/^[A-ZÄÖÜ]/.test(p)&&!NOUN[p]) NOUN[p]='g-p'; });
  }); };
  const ART='der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|unser|unsere|unseren|unserem|unserer|dieser|diese|dieses|diesen|diesem';
  /* rodzajnik także z wielkiej litery (początek zdania) */
  const ARTC=ART.split('|').map(w=>'['+w[0]+w[0].toUpperCase()+']'+w.slice(1)).join('|');
  const RX=new RegExp('\\b('+ARTC+')((?:\\s+[a-zäöüß]+(?:e|en|er|es|em)){0,2})\\s+([A-ZÄÖÜ][A-Za-zäöüßÄÖÜ-]+)','g');
  const CASE=/\b(Nom|Akk|Dat|Gen)(?:inativ|usativ|iv|itiv)?\b/g, CK={Nom:'c-nom',Akk:'c-akk',Dat:'c-dat',Gen:'c-gen'};
  /* rzeczownik spoza słownika: rodzaj z końcówki (-ung, -heit… = f; -ling, -er… = m; -chen, -lein, -ment = n) */
  const guess=n=>/(ung|heit|keit|schaft|tion|tät|ik|ur|ei|enz|anz|ie|in)$/.test(n)?'g-f':/(chen|lein|ment|um)$/.test(n)?'g-n':/(ling|ismus|ant|ist|or)$/.test(n)?'g-m':'';
  const HC=h=>{ const t=h.trim().toLowerCase(); return /^(maskulinum|m|der)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-m':/^(femininum|f|die)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-f':/^(neutrum|n|das)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-n':/^(plural|pl|mn)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-p':''; };
  const CC=h=>{ const t=h.trim(); return /^Nom(inativ)?$/.test(t)?'c-nom':/^Akk(usativ)?$/.test(t)?'c-akk':/^Dat(iv)?$/.test(t)?'c-dat':/^Gen(itiv)?$/.test(t)?'c-gen':''; };
  /* tabele bez własnych klas (np. Tabele w magisterce): kolumny rodzaju i etykiety przypadków po nagłówkach */
  function classTables(root){ root.querySelectorAll('table:not(.board)').forEach(tb=>{
    const rows=[...tb.rows]; if(rows.length<2) return; const head=[...rows[0].cells], cls=head.map(c=>HC(c.textContent));
    if(!cls.some(Boolean)||tb.querySelector('td[class*=g-]')) return; tb.classList.add('gt');
    head.forEach((c,i)=>{ if(cls[i]) c.classList.add(cls[i]); });
    rows.slice(1).forEach(r=>[...r.cells].forEach((c,i)=>{ if(i===0){ const k=CC(c.textContent); if(k) c.classList.add(k); } if(cls[i]&&c.tagName==='TD') c.classList.add(cls[i]); })); }); }
  const ARTX=new RegExp('\\b('+ART+')\\b','g');
  const span=(c,t)=>{ const e=document.createElement('span'); e.className=c+' pa'; e.textContent=t; return e; };
  /* rozbija „guten” na rdzeń (zwykły kolor) i końcówkę (kolor rodzaju) */
  const adj=(w,c,f)=>{ const m=/^(.*[a-zäöüß])(en|em|er|es|e)$/.exec(w); if(!m||m[1].length<2){ f.append(w); return; } f.append(m[1]); f.append(span(c,m[2])); };
  /* w tabelach kolor ma tylko to, co się zmienia: mein = zwykłe, końcówka -es = kolor rodzaju; der/die/das w całości (to jest końcówka) */
  const STEMS=['unser','euer','kein','mein','dein','sein','ihr','ein','dies'];
  const artSplit=w=>{ const l=w.toLowerCase(); if(/^(der|die|das|den|dem|des)$/.test(l)) return ['',w];
    for(const s of STEMS) if(l.startsWith(s)&&/^(e|en|em|er|es)?$/.test(l.slice(s.length))) return [w.slice(0,s.length),w.slice(s.length)];
    return ['',w]; };
  /* końcówka rzeczownika, którą warto zaznaczyć: -(e)s w Genitiv, -n w Dativ liczby mnogiej */
  const nounEnd=(w,row,plural)=>{ if(/^Gen/.test(row)&&!plural){ if(/es$/.test(w)&&w.length>4) return 2; if(/[^s]s$/.test(w)) return 1; }
    if(/^Dat/.test(row)&&plural&&/n$/.test(w)&&w.length>4) return 1; return 0; };
  function paint(root){
    if(!NOUN) build();
    classTables(root);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.toc,a,b[class^=g-],span[class^=g-],.pa,.c-nom,.c-akk,.c-dat,.c-gen,script,style,input,textarea,button,h1,h2,h3,th')?NodeFilter.FILTER_REJECT:(/[A-Za-z]/.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT)});
    const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n=>{
      const t=n.data, cell=n.parentElement.closest('td[class*=g-]'), cg=cell&&/g-[mfnp]/.exec(cell.className);
      const hits=[]; let m;
      if(cg){ ARTX.lastIndex=0; while((m=ARTX.exec(t))) hits.push([m.index,m.index+m[0].length,cg[0],'art']);
        { const row=(cell.parentElement.cells[0]?.textContent||'').trim(), pl=/g-p/.test(cg[0]); for(const x of t.matchAll(/\b[A-ZÄÖÜ][a-zäöüß]{3,}\b/g)){ const baza=(cell.closest('table').rows[0].cells[cell.cellIndex]?.textContent||'').trim().split(' ').pop(), e=nounEnd(x[0],row,pl)||(baza.length>3&&x[0]!==baza&&x[0].startsWith(baza)&&/^(e?n|e?ns)$/.test(x[0].slice(baza.length))?x[0].length-baza.length:0); if(e) hits.push([x.index+x[0].length-e,x.index+x[0].length,cg[0],'nend']); } }
        for(const x of t.matchAll(/\b[a-zäöüß]{3,}\b/g)) if(!new RegExp('^('+ART+')$').test(x[0]) && !hits.some(h=>x.index<h[1]&&x.index+x[0].length>h[0])) hits.push([x.index,x.index+x[0].length,cg[0],'adj']); }
      else { RX.lastIndex=0;
        while((m=RX.exec(t))){ let g=NOUN[m[3]]||guess(m[3]); /* die Lehrer, keine Fenster: przy męskim i nijakim „die” to liczba mnoga */ if(/^(g-m|g-n)$/.test(g)&&/^(die|keine|meine|deine|unsere|diese)$/i.test(m[1])) g='g-p'; if(g) hits.push([m.index,m.index+m[1].length,g,'art'],...[...m[2].matchAll(/[a-zäöüß]+/g)].map(x=>[m.index+m[1].length+x.index,m.index+m[1].length+x.index+x[0].length,g,'full']),[m.index+m[0].length-m[3].length,m.index+m[0].length,g,'full']);
        } }
      CASE.lastIndex=0; while((m=CASE.exec(t))) hits.push([m.index,m.index+m[0].length,CK[m[1]],'case']);
      if(!hits.length) return; hits.sort((x,y)=>x[0]-y[0]);
      const f=document.createDocumentFragment(); let p=0;
      hits.forEach(([a,b,c,k])=>{ if(a<p) return; f.append(t.slice(p,a)); const word=t.slice(a,b);
        if(k==='adj') adj(word,c,f); else if(k==='art'&&cg){ const [st,en]=artSplit(word); if(st) f.append(st); f.append(span(c,en)); } else if(k==='case'){ const e=span(c,word); e.className=c+' case pa'; f.append(e); } else f.append(span(c,word)); p=b; });
      f.append(t.slice(p)); n.replaceWith(f); });
  }
  window.nounClass=n=>{ if(!NOUN) build(); return NOUN[n]||guess(n); };
  window.paintColors=el=>paint(el);
  on('routed',()=>{ if(/^#\/(gramatyka|biznes\/[^/]+\/tabele)/.test(location.hash)&&!/\/cwicz|zestaw\/zadania/.test(location.hash)) paint(view); });
})();
