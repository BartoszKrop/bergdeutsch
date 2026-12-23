'use strict';
/* @@DATE: sekcja „Randka” (#/randka): zwroty na kolejne etapy, „Co odpowiesz?”, dialogi i talie. Treść: data/randka.js */
(()=>{
  const ODP=lines(RANDKA_ODP).map(([de,pl,ok,z1,z2,why])=>({de,pl,ok,bad:[z1,z2],why}));
  const GR=RANDKA_ZWROTY.trim().split('=== ').filter(Boolean).map(g=>{ const [name,...r]=g.trim().split('\n'); return [name,r.map(l=>l.split('|'))]; });
  function quiz(){
    quizRun({title:'Co odpowiesz?',back:'randka',items:shuffle(ODP).slice(0,8),miss:x=>({de:x.ok,pl:x.de}),render:(box,x,end)=>{
      box.innerHTML=`<p class="prompt">${esc(x.de)} ${say(x.de)}</p><p class="muted">${esc(x.pl)}</p><div class="opts odp">${shuffle([x.ok,...x.bad]).map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      $$('[data-o]',box).forEach(b=>b.onclick=()=>{ const ok=b.dataset.o===x.ok;
        $$('[data-o]',box).forEach(y=>{ y.disabled=true; if(y.dataset.o===x.ok) y.classList.add('right'); }); if(!ok) b.classList.add('wrong');
        end(ok,`<p>${esc(x.why)}</p>`); });
    }});
  }
  ROUTES.randka=a=>{
    if(a==='odpowiedzi') return quiz();
    view.innerHTML=head('Randka','Od zaproszenia do drugiego spotkania.','mow')+
      lead('#/randka/odpowiedzi','Co odpowiesz?','Ktoś coś mówi, Ty wybierasz odpowiedź.','Ćwicz')+
      `<h2>Rozmowy</h2><div class="list">${DLG.filter(d=>d.id.startsWith('randka-')).map(d=>tile('#/dialogi/'+d.id,d.title,`${d.lines.length} kwestii, z podziałem na role`)).join('')}</div>
      <h2>Zwroty</h2>${GR.map(([n,r])=>`<details class="card"><summary>${esc(n)}</summary>${phraseList(r)}</details>`).join('')}
      <h2>Słówka i zdania</h2><div class="list">${tile('#/fiszki/randka','Randka i związek','Fiszki')}${tile('#/fiszki/czat','Wiadomości i umawianie się','Fiszki')}${tile('#/tlumacz/randka','Zdania do tłumaczenia','Z polskiego na niemiecki')}</div>`;
    bindBig();
  };
})();
