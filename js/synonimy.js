/* @@SYNONIMY-KARTA: synonimy na odwróconej fiszce (lista data/synonimy.js, do tego synonimy zapisane przy własnym słówku) */
(()=>{
  const goly=s=>String(s).replace(/^(der|die|das) /,'').toLowerCase();
  const G=new Map();
  SYNONIMY.trim().split('\n').forEach(l=>{ const g=l.split(';').map(x=>x.trim()); g.forEach(x=>{ if(!G.has(x)) G.set(x,[]); G.get(x).push(g); }); });
  window.synonimyDla=w=>{
    const sam=new Set([goly(w.de)]), o=[];
    [...(G.get(w.de)||[]).flat(), ...(w.syn||[])].forEach(x=>{ if(!sam.has(goly(x))&&o.length<3){ sam.add(goly(x)); o.push(x); } });
    return o;
  };
  /* drugiego słowa z PARY_SLOW (z opisem różnicy) nie powtarzamy */
  window.synonimyHTML=w=>{
    const para=PARY_SLOW.find(([a,b])=>a===w.de||b===w.de), l=synonimyDla(w).filter(x=>!para?.includes(x));
    return l.length?`<div class="syny"><span class="syn-n">inaczej</span>${l.map(x=>`<span class="syn ${gender(x)}" lang="de">${esc(x)}</span>`).join('')}</div>`:'';
  };
})();
