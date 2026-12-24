// Słówka z tematów ustnych SGH jako zwykła talia (fiszki, powtórki, ćwiczenia). Źródło: E.topics w data/exam*.js
addDeck('biz-tematy','Słówka z tematów ustnych','',(()=>{ const seen=new Set(VOCAB.flatMap(d=>d.text.trim().split('\n').map(l=>l.split('|')[0].split('~')[0].trim().toLowerCase())));
  return EXAM.topics.flatMap(t=>t.words||[]).filter(([de])=>{ const k=de.toLowerCase(); return !seen.has(k)&&seen.add(k); }).map(([de,pl])=>de.replace(/^((?:der|die|das) \S+), die (\S+)$/,'$1~$2')+'|'+pl).join('\n'); })(),'sgh');
