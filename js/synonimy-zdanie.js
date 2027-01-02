'use strict';
/* @@SYNONIMY-ZDANIE: w tłumaczeniu zdania słowo o tym samym znaczeniu nie jest błędem („unhöflich” zamiast „unartig”).
   Ta sama końcówka po obu stronach; synonim = lista data/synonimy.js, synonimy ze słownika albo wspólne polskie znaczenie. */
const SYNZD=(()=>{
  const goly=x=>String(x).replace(/^(der|die|das|sich) /i,'').toLowerCase();
  const hasla=t=>PACZKA.gotowa?PACZKA.szukaj(t,true).filter(h=>h.lang==='de'&&h.pewne&&goly(h.title)===t):[];
  const zListy=(a,b)=>SYNONIMY.split('\n').some(l=>{ const g=l.split(';').map(goly); return g.includes(a)&&g.includes(b); });
  const syn=h=>h.zn.flatMap(m=>m.syn).map(goly), zn=h=>h.zn.flatMap(m=>m.pl).map(x=>x.toLowerCase().trim());
  function tenSens(a,b,pos){
    if(a===b) return false;
    if(zListy(a,b)) return true;
    const x=hasla(a).filter(h=>!pos||h.pos===pos), y=hasla(b).filter(h=>!pos||h.pos===pos);
    return x.some(h=>syn(h).includes(b))||y.some(h=>syn(h).includes(a))||x.some(h=>y.some(k=>h.pos===k.pos&&zn(h).some(p=>zn(k).includes(p))));
  }
  /* końcówki: przymiotnik (te same po obu stronach), czasownik w czasie teraźniejszym (bezokolicznik = rdzeń + en) */
  function para(u,w){
    const a=u.toLowerCase(), b=w.toLowerCase();
    for(const k of ['','e','en','er','es','em']) if(a.endsWith(k)&&b.endsWith(k)&&tenSens(a.slice(0,a.length-k.length),b.slice(0,b.length-k.length))) return true;
    for(const k of ['e','t','st']) if(a.endsWith(k)&&b.endsWith(k)&&tenSens(a.slice(0,-k.length)+'en',b.slice(0,-k.length)+'en','v')) return true;
    return false;
  }
  /* zdanie ucznia z synonimami podmienionymi na słowa wzorca */
  function podmien(val,model){
    const tu=tokens(val), tm=tokens(model), ma=(l,x)=>l.some(y=>norm(y)===norm(x)), brak=tm.filter(w=>!ma(tu,w)), pary=[]; let out=val;
    tu.forEach((u,i)=>{ if(ma(tm,u)||GRAMMAR_WORDS.has(u.toLowerCase())) return;
      const k=brak.findIndex(w=>{ if(GRAMMAR_WORDS.has(w.toLowerCase())) return false;
        /* rzeczownik: słowo przed nim (rodzajnik) musi się zgadzać z wzorcem */
        const j=tm.indexOf(w); if(j>0&&/^[A-ZÄÖÜ]/.test(w)&&GRAMMAR_WORDS.has(tm[j-1].toLowerCase())&&norm(tu[i-1]||'')!==norm(tm[j-1])) return false;
        return para(u,w); });
      if(k<0) return; const w=brak.splice(k,1)[0]; pary.push([u,w]);
      out=out.replace(new RegExp(`(^|[^\\p{L}])${u.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}])`,'u'),(_,p)=>p+w);
    });
    return {val:out,pary};
  }
  /* najlepsza wersja odpowiedzi względem wzorców */
  function ocen(val,models){
    if(judge(val,models)) return {val,pary:[]};
    let naj=null;
    for(const m of models){ const r=podmien(val,m); if(!r.pary.length) continue; if(judgeZdanie(r.val,[m])) return r; naj||=r; }
    return naj||{val,pary:[]};
  }
  /* słownik wczytuje się już przy pokazaniu zdania, więc do czasu odpowiedzi jest na miejscu; sprawdzenie nie czeka */
  const wczytaj=()=>PACZKA_PELNA().catch(()=>{});
  const nota=r=>r.pary.length?`<p class="note" id="synzd">${r.pary.map(([u,w])=>`<span lang="de">${esc(u)}</span> znaczy to samo co <span lang="de">${esc(w)}</span>, liczę jako dobre.`).join(' ')}</p>`:'';
  return {ocen,wczytaj,nota};
})();
