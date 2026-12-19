'use strict';
/* Kolory w gramatyce: wyrażenia „rodzajnik (+ przymiotnik) + rzeczownik” dostają kolor rodzaju rzeczownika
   (znanego ze słownika apki), a skróty Nom/Akk/Dat/Gen kolor tła przypadku. Dotyczy tylko zakładki Gramatyka. */
(()=>{
  let NOUN=null;
  /* rzeczowniki z przykładów, których nie ma w słowniku apki */
  const EXTRA={m:'Bus Bürgersteig Film Freund Herr Herrn Kaffee Lehrer Mai Mann Mannes Mensch Name Park Praktikant Student Tag Preisanstiegs Regens',
    f:'Entscheidung Frage Frau Karte Lage Million Oma Schule Schweiz Straßenbahn Tür Wand Ware Zeit',
    n:'Bier Billett Ende Handy Haus Jahr Natel Poulet Prüfungsamt Ticket Trottoir Velo Kindes Geschenks Wetters',
    p:'Bergen Büchern Films Frauen Kindern Leuten Tage'};
  const build=()=>{ NOUN={}; Object.entries(EXTRA).forEach(([k,v])=>v.split(' ').forEach(n=>NOUN[n]='g-'+k)); (typeof allWords==='function'?allWords():[]).forEach(w=>{
    const m=/^(der|die|das) (.+)$/.exec(w.de); if(!m) return; const g={der:'g-m',die:'g-f',das:'g-n'}[m[1]];
    NOUN[m[2]]=NOUN[m[2]]||g;
    (w.plural||'').split(/[,\/]/).map(x=>x.trim().replace(/^[-¨]+/,'')).forEach(p=>{ if(p&&/^[A-ZÄÖÜ]/.test(p)&&!NOUN[p]) NOUN[p]='g-p'; });
  }); };
  const ART='der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|unser|unsere|unseren|unserem|unserer|dieser|diese|dieses|diesen|diesem';
  const RX=new RegExp('\\b('+ART+')((?:\\s+[a-zäöüß]+(?:e|en|er|es|em)){0,2})\\s+([A-ZÄÖÜ][A-Za-zäöüßÄÖÜ-]+)','g');
  const CASE=/\b(Nom|Akk|Dat|Gen)(?:inativ|usativ|iv|itiv)?\b/g, CK={Nom:'c-nom',Akk:'c-akk',Dat:'c-dat',Gen:'c-gen'};
  function paint(root){
    if(!NOUN) build();
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.g-m,.g-f,.g-n,.g-p,.c-nom,.c-akk,.c-dat,.c-gen,script,style,input,textarea,button,h1,h2,h3,th')?NodeFilter.FILTER_REJECT:(/[A-Z]/.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT)});
    const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n=>{
      const t=n.data; const hits=[];
      let m; RX.lastIndex=0;
      while((m=RX.exec(t))){ const g=NOUN[m[3]]; if(g) hits.push([m.index,m.index+m[0].length,g]); }
      CASE.lastIndex=0; while((m=CASE.exec(t))) if(!hits.some(h=>m.index<h[1]&&m.index+m[0].length>h[0])) hits.push([m.index,m.index+m[0].length,CK[m[1]]]);
      if(!hits.length) return; hits.sort((a,b)=>a[0]-b[0]);
      const f=document.createDocumentFragment(); let p=0;
      hits.forEach(([a,b,c])=>{ if(a<p) return; f.append(t.slice(p,a)); const s=document.createElement('span'); s.className=c+(c[0]==='c'?' case':''); s.textContent=t.slice(a,b); f.append(s); p=b; });
      f.append(t.slice(p)); n.replaceWith(f); });
  }
  on('routed',name=>{ if(name==='gramatyka'||location.hash.startsWith('#/gramatyka')) paint(view); });
})();
