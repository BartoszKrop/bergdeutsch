'use strict';
/* Synchronizacja materiałów z repozytorium GitHub (opcjonalna).
   Po wklejeniu własnego tokena (Ustawienia) każdy import (słówka, zdania, luki, dialogi, pytania, teksty) jest zapisywany
   do data/shared/materialy.json w repozytorium, a przy starcie apka wczytuje ten plik. Dzięki temu baza jest wspólna dla urządzeń.
   Token zostaje wyłącznie w pamięci tej przeglądarki (localStorage) i jest wysyłany tylko do api.github.com. */
(()=>{
  const TK='bergdeutsch.ghtoken', REPO='BartoszKrop/bergdeutsch', PATH='data/shared/materialy.json';
  const token=()=>localStorage.getItem(TK)||'';
  const KEYS={bank:x=>x.de,dialogs:x=>x.id,questions:x=>x.de,listenOwn:x=>x.id,words:x=>String(x.de).toLowerCase(),reports:x=>x.id};
  window.SHARED={bank:[],dialogs:[],questions:[],listenOwn:[],words:[],reports:[]};
  window.sharedArr=k=>Array.isArray(SHARED[k])?SHARED[k]:[];
  const HOOKS_=[]; window.onShared=f=>HOOKS_.push(f);
  /* zwykle wygrywa wpis z repozytorium; wyjątek: decyzja admina (zatwierdzone słówko, zamknięte zgłoszenie) wygrywa z otwartym */
  const settled=x=>x.st?x.st!=='open':!x.u;
  const union=(a,b,k)=>{ const m=new Map(); [...a,...b].forEach(x=>{ if(!x) return; const o=m.get(k(x)); if(!o||(!settled(o)&&settled(x))) m.set(k(x),x); }); return [...m.values()]; };
  const local=()=>({bank:S.bank||[],dialogs:S.dialogs||[],questions:S.questions||[],listenOwn:S.listenOwn||[],reports:S.reports||[],
    words:(S.custom||[]).filter(w=>w.deck==='my'&&w.de).map(w=>{ const o={de:w.de,pl:w.pl||'',ex:(w.ex||'').replace(/[\[\]]/g,'')}; if(w.u) o.u=1; if(w.b) o.b=w.b; if(w.x) o.x=1; return o; })});
  const b64e=s=>{ const u=new TextEncoder().encode(s); let b=''; for(let i=0;i<u.length;i+=8192) b+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(b); };
  const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
  async function gh(method,body){
    const r=await fetch(`https://api.github.com/repos/${REPO}/contents/${PATH}`+(method==='GET'?'?ref=main':''),{method,
      headers:{Authorization:'Bearer '+token(),Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:body&&JSON.stringify(body)});
    if(r.status===404&&method==='GET') return null;
    if(!r.ok) throw new Error(String(r.status));
    return r.json();
  }
  async function remote(){
    if(token()){ const j=await gh('GET'); return j?{data:JSON.parse(b64d(j.content)||'{}'),sha:j.sha}:{data:{},sha:null}; }
    const r=await fetch(PATH+'?v='+Date.now()); return {data:r.ok?await r.json():{},sha:null};
  }
  function apply(data){
    Object.keys(KEYS).forEach(k=>{ SHARED[k]=union(sharedArr(k),Array.isArray(data[k])?data[k]:[],KEYS[k]); });
    /* poprawka z repozytorium: wpis z polem „was” (stara pisownia) albo bez flagi u podmienia słówko do weryfikacji */
    const lo=x=>String(x||'').toLowerCase();
    sharedArr('words').forEach(w=>{ if(!w.de||S.gone?.[lo(w.de)]) return;
      if(w.x){ const i=S.custom.findIndex(x=>lo(x.de)===lo(w.de)); if(i>=0){ S.custom.splice(i,1); save(); } return; }
      const old=w.was&&S.custom.find(x=>lo(x.de)===lo(w.was)), cur=S.custom.find(x=>lo(x.de)===lo(w.de));
      if(old&&old!==cur){ old.de=w.de; old.pl=w.pl||old.pl; old.id='my:'+w.de; delete old.u; if(w.ex) old.ex=w.ex; BY_ID[old.id]=old; save(); return; }
      if(cur){ if(cur.u&&!w.u){ if(w.pl) cur.pl=w.pl; delete cur.u; save(); } return; }
      if(!allWords().some(x=>lo(x.de)===lo(w.de))){ addCustom(w.de,w.pl,w.ex||''); const n=S.custom.find(x=>lo(x.de)===lo(w.de)); if(n){ if(w.u) n.u=1; if(w.b) n.b=w.b; else delete n.b; } save(); } });
    sharedArr('reports').forEach(r=>{ const l=(S.reports||[]).find(x=>x.id===r.id); if(l&&l.st!==r.st){ l.st=r.st; save(); } });
    HOOKS_.forEach(f=>f());
  }
  async function pull(){ try{ const {data}=await remote(); apply(data); return true; }catch(e){ return false; } }
  async function push(){
    if(!token()) return false;
    for(let i=0;i<2;i++){
      const {data,sha}=await remote(), L=local(), out={};
      Object.keys(KEYS).forEach(k=>{ out[k]=union(Array.isArray(data[k])?data[k]:[],L[k],KEYS[k]); });
      const body={message:'Materiały z aplikacji',content:b64e(JSON.stringify(out)),branch:'main'}; if(sha) body.sha=sha;
      try{ await gh('PUT',body); SHARED=out; HOOKS_.forEach(f=>f()); return true; }
      catch(e){ if(!/^(409|422)$/.test(e.message)) throw e; }
    }
    return false;
  }
  let t=null;
  window.syncPush=()=>{ if(!token()) return; clearTimeout(t); t=setTimeout(async()=>{
    try{ toast(await push()?'Zapisane w repozytorium.':'Nie udało się zapisać w repozytorium.'); }
    catch(e){ toast(e.message==='401'||e.message==='403'?'Token odrzucony. Sprawdź go w Ustawieniach.':'Brak połączenia z GitHubem.'); } },1500); };
  window.syncNow=async()=>{ if(!token()) return toast('Najpierw wklej token w Ustawieniach.'); try{ const ok=await push(); toast(ok?'Zsynchronizowano.':'Nie udało się zapisać.'); return ok; }catch(e){ toast('Błąd: '+e.message); } };
  window.hasToken=()=>!!token();
  pull();
  on('render:settings',()=>{
    $('#goal')?.closest('.card')?.insertAdjacentHTML('afterend',`<section class="card"><h2>Synchronizacja z repozytorium</h2>
      <p class="muted">Wklej token GitHuba (tylko repozytorium bergdeutsch, uprawnienie „Contents: read and write”). Zostaje w tej przeglądarce. Po zapisaniu każdy import trafia też do repozytorium i do innych urządzeń.</p>
      <label>Token<input type="password" id="ghtk" autocomplete="off" placeholder="${token()?'zapisany (wpisz nowy, żeby zmienić)':'github_pat_…'}"></label>
      <div class="row"><button class="btn primary" id="ghsave">Zapisz token</button><button class="btn" id="ghnow">Synchronizuj teraz</button>${token()?'<button class="btn" id="ghdel">Usuń token</button>':''}</div></section>`);
    $('#ghsave').onclick=()=>{ const v=$('#ghtk').value.trim(); if(!v) return toast('Wklej token.'); localStorage.setItem(TK,v); toast('Token zapisany.'); $('#ghtk').value=''; };
    $('#ghnow').onclick=()=>syncNow();
    const d=$('#ghdel'); if(d) d.onclick=()=>{ localStorage.removeItem(TK); toast('Token usunięty.'); location.reload(); };
  });
})();
