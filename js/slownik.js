'use strict';
/* @@DICT: sprawdzanie niemieckiego słowa w Wiktionary (de.wiktionary.org, API z CORS).
   dictCheck(słowo) → {state:'ok', title, art, alt, pos} | {state:'none', suggest} | {state:'offline'}
   Rodzajnik bierze z nagłówka hasła ({{m}}/{{f}}/{{n}}). Offline nic nie blokuje: wynik 'offline'. */
(()=>{
  const cache={}, ART={m:'der',f:'die',n:'das'};
  const API='https://de.wiktionary.org/w/api.php?format=json&formatversion=2&origin=*&';
  async function get(q){
    const c=new AbortController(), t=setTimeout(()=>c.abort(),7000);
    try{ const r=await fetch(API+q,{signal:c.signal}); if(!r.ok) throw 0; return await r.json(); } finally{ clearTimeout(t); }
  }
  /* z wikitekstu wyciąga część "Deutsch": listę {pos, genders} z nagłówków === {{Wortart|Substantiv|Deutsch}}, {{n}} === */
  function parse(txt){
    const parts=txt.split(/^==\s*[^=\n]*\{\{Sprache\|/m); let de=null;
    for(const p of parts.slice(1)) if(p.startsWith('Deutsch}}')) de=p;
    if(!de) return null;
    const end=de.search(/^==\s*[^=\n]*\{\{Sprache\|/m), body=end<0?de:de.slice(0,end), out=[];
    for(const m of body.matchAll(/^===\s*\{\{Wortart\|([^|}]+)\|Deutsch\}\}([^\n]*)$/gm))
      out.push({pos:m[1], g:[...m[2].matchAll(/\{\{([mfn])\}\}/g)].map(x=>x[1])});
    return out;
  }
  const bare=s=>s.trim().replace(/^(der|die|das)\s+/i,'');
  async function dictCheck(word){
    const w=bare(word); if(!w||/\s/.test(w)) return {state:'offline'};
    const key=w.toLowerCase(); if(cache[key]) return cache[key];
    const cap=w[0].toUpperCase()+w.slice(1), low=w[0].toLowerCase()+w.slice(1);
    const order=/^[A-ZÄÖÜ]/.test(w)?[cap,low]:[low,cap];
    try{
      const j=await get('action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles='+encodeURIComponent(order.join('|')));
      const pages=j.query?.pages||[], want=order.map(t=>t.toLowerCase());
      /* strony wg kolejności preferencji; przekierowania podmieniają tytuł */
      const redir=Object.fromEntries((j.query?.redirects||[]).map(r=>[r.from,r.to]));
      const byTitle={}; pages.forEach(p=>byTitle[p.title]=p);
      for(const t of order){
        const p=byTitle[redir[t]||t]; if(!p||p.missing||!p.revisions) continue;
        const entries=parse(p.revisions[0].slots?.main?.content||''); if(!entries||!entries.length) continue;
        const noun=entries.find(e=>/^Substantiv$/.test(e.pos)&&e.g.length), other=entries.find(e=>!/^Substantiv$/.test(e.pos));
        const pick=/^[A-ZÄÖÜ]/.test(p.title)&&noun?noun:(other||noun||entries[0]);
        const g=pick.g.length?pick.g:[];
        return cache[key]={state:'ok',title:p.title,pos:pick.pos,art:g[0]?ART[g[0]]:'',alt:g.slice(1).map(x=>ART[x])};
      }
      let suggest='';
      try{ const s=await get('action=query&list=search&srlimit=1&srinfo=suggestion&srprop=&srsearch='+encodeURIComponent(w)); suggest=s.query?.searchinfo?.suggestion||''; }catch(e){}
      return cache[key]={state:'none',suggest};
    }catch(e){ return {state:'offline'}; }
  }
  /* zmiana pisowni własnego słówka (np. po dopisaniu rodzajnika); scala z istniejącym o tej samej pisowni */
  function renameCustom(w,de){
    const dup=S.custom.find(x=>x!==w&&fold(x.de)===fold(de));
    delete BY_ID[w.id];
    if(dup){ S.custom=S.custom.filter(x=>x!==w); if(!dup.pl&&w.pl) dup.pl=w.pl; save(); return dup; }
    w.de=de; w.id='my:'+de; BY_ID[w.id]=w; indexWord(w); save(); return w;
  }
  function removeCustom(w){ delete BY_ID[w.id]; S.custom=S.custom.filter(x=>x!==w); save(); }
  Object.assign(window,{dictCheck,renameCustom,removeCustom});
})();
