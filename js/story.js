'use strict';
/* ================= ODCINKI: rozgałęziona historia ================= */
(()=>{
const ST=()=>(S.story ||= {done:{},tone:{},notes:[]});
/* jedna nowa scena dziennie, po zrobionym celu; pierwsza zawsze otwarta, przejrzane można powtarzać */
function state(i){
  const st=ST(), sc=STORY[i];
  if(st.done[sc.id]) return 'done';
  if(i===0) return 'open';
  const prev=st.done[STORY[i-1].id];
  if(!prev) return 'locked';
  return prev<today() && S.met[today()] ? 'open' : 'wait';
}
const toneLabel=t=>t>0?'przyjaźnie':t<0?'chłodno':'neutralnie';
function reward(sc){
  const due=Date.now()+DAY;
  lines(sc.words).forEach(([de,pl,ex,expl])=>{
    const id='story:'+de;
    if(S.custom.some(w=>w.id===id)) return;
    const w={id,deck:'story',de,pl,ex,expl,plural:''}; S.custom.push(w); BY_ID[id]=w;
    S.srs[id]={ivl:1,ease:2.4,reps:1,lapses:0,due};
  });
}
function mapView(){
  const st=ST();
  view.innerHTML=head('Historia','Pierwszy semestr w Liechtensteinie. Odpowiedzi zmieniają przebieg rozmów.','mow')+'<div class="list">'+
    STORY.map((sc,i)=>{ const s=state(i);
      const info=s==='done'?`Zrobione, rozmowy: ${toneLabel(st.tone[sc.id]||0)}`:s==='open'?'Gotowa do gry':s==='wait'?'Otworzy się po celu dziennym, najwcześniej dzień po poprzedniej':'Zablokowana';
      const inner=`<h3>${i+1}. ${esc(sc.title)}</h3><p>${info}</p>`;
      return s==='open'||s==='done'?`<a class="tile" href="#/historia/${sc.id}">${tileIcon('#/historia/')}<div>${inner}</div></a>`:`<div class="tile off" aria-disabled="true">${tileIcon('#/historia/')}<div>${inner}</div></div>`;
    }).join('')+'</div>'+
    `<form class="card" id="note"><h2>Co Cię dziś zaskoczyło w rozmowie?</h2><p class="muted">Z tych notatek powstaną sceny drugiego sezonu.</p>
      <textarea name="t" rows="3" aria-label="Notatka"></textarea><div class="row"><button class="btn primary">Zapisz</button>${st.notes.length?'<button type="button" class="btn" id="copyNotes">Skopiuj notatki ('+st.notes.length+')</button>':''}</div></form>`;
  $('#note').onsubmit=e=>{ e.preventDefault(); const t=e.target.t.value.trim(); if(!t) return; st.notes.push({d:today(),t}); save(); toast('Zapisane'); mapView(); };
  const c=$('#copyNotes'); if(c) c.onclick=()=>copy('Dopisz do aplikacji sceny z tych sytuacji:\n'+st.notes.map(n=>n.d+': '+n.t).join('\n'));
}
const words=s=>fold(s).split(/[^a-z]+/).filter(Boolean);
const overlap=(a,b)=>{ const x=new Set(words(a)), y=words(b); return y.filter(w=>x.has(w)).length/Math.max(x.size,y.length,1); };
function play(id){
  const i=STORY.findIndex(s=>s.id===id), sc=STORY[i];
  if(!sc || !['open','done'].includes(state(i))) return mapView();
  const st=ST(), log=[]; let tone=0;
  /* sąsiad pamięta, jak rozmawiałeś wcześniej */
  let at=sc.pick ? (sc.pick.from.reduce((a,k)=>a+(st.tone[k]||0),0)>=0?sc.pick.good:sc.pick.bad) : sc.start;
  const draw=()=>{
    const [who,de,pl,opts]=sc.nodes[at];
    view.innerHTML=head(esc(sc.title),esc(sc.intro),'historia')+
      log.map(l=>`<p class="muted"><b>${esc(l[0])}:</b> ${esc(l[1])}</p>`).join('')+
      `<div class="card slide"><p class="muted">${esc(who)}</p><p class="prompt">${tap(de)} ${say(de)}</p><details><summary>Po polsku</summary><p class="muted">${esc(pl)}</p></details>
      <div class="opts">${opts.map((o,k)=>`<button class="btn" data-o="${k}">${esc(o[0])}<br><small class="muted">${esc(o[1])}</small></button>`).join('')}</div>
      <div class="row"><input id="own" lang="de" autocomplete="off" placeholder="albo odpowiedz po swojemu" aria-label="Twoja odpowiedź">${SR?'<button class="btn" id="mic">Powiedz</button>':''}<button class="btn" id="send">Wyślij</button></div><div id="cmp"></div></div>`;
    const choose=k=>{ const o=opts[k]; tone+=o[3]; log.push([who,de],['Ty',o[0]]); emit('answer',true); track(1); if(o[2]==='end') return finish(); at=o[2]; draw(); window.scrollTo(0,document.body.scrollHeight); };
    $$('[data-o]').forEach(b=>b.onclick=()=>choose(+b.dataset.o));
    const own=()=>{ const v=$('#own').value.trim(); if(!v) return;
      const best=opts.map((o,k)=>[overlap(v,o[0]),k]).sort((a,b)=>b[0]-a[0])[0];
      if(best[0]<0.4){ $('#cmp').innerHTML='<p class="note">Nie pasuje do żadnej odpowiedzi. Spróbuj inaczej albo wybierz z listy.</p>'; return; }
      $('#cmp').innerHTML=`<p class="muted">Najbliżej: ${esc(opts[best[1]][0])}</p><p>${diff(v,opts[best[1]][0])}</p><button class="btn primary" id="go">Dalej</button>`;
      $('#go').onclick=()=>choose(best[1]);
    };
    $('#send').onclick=own; $('#own').onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();own();} };
    const m=$('#mic'); if(m) m.onclick=()=>listen(t=>$('#own').value=t);
  };
  const finish=()=>{
    const first=!st.done[sc.id];
    if(first){ st.done[sc.id]=today(); reward(sc); }
    st.tone[sc.id]=Math.sign(tone); save();
    view.innerHTML=head('Koniec sceny',esc(sc.title),'historia')+log.map(l=>`<p class="muted"><b>${esc(l[0])}:</b> ${esc(l[1])}</p>`).join('')+
      `<div class="card"><p>Rozmawiałeś ${toneLabel(st.tone[sc.id])}.</p>${first?`<p>Słowa z tej sceny trafiły do talii „Historia”, pierwsza powtórka jutro.</p>`:''}
      <ul>${lines(sc.words).map(([d,p])=>`<li><b>${esc(d)}</b> – ${esc(p)}</li>`).join('')}</ul><a class="btn primary wide" href="#/historia">Mapa odcinków</a></div>`;
    window.scrollTo(0,0);
  };
  draw();
}
ROUTES.historia=id=>id?play(id):mapView();
})();
