'use strict';
/* Słabe punkty, lupa, trasy tych widoków i podpięcia do apki */
/* ====== słabe punkty i statystyki ====== */
const hardWords=()=>allWords().filter(w=>inPile(w) && S.srs[w.id]?.lapses>0 && S.srs[w.id].ivl<21 && znaPkt(w.id)<70).sort((a,b)=>S.srs[b.id].lapses-S.srs[a.id].lapses);
const vWeak=()=>{
  const hw=hardWords(), log=(S.log||[]).slice().reverse();
  const per=VOCAB.map(d=>{const ws=deckWords(d.id); return [d,ws.filter(w=>S.srs[w.id]).length,ws.length];}).filter(x=>x[1]).sort((a,b)=>b[1]/b[2]-a[1]/a[2]);
  view.innerHTML=head('Słabe punkty','Rzeczy, które Ci uciekają.')+`
  <section class="card"><h2>Trudne słówka (${hw.length})</h2>${hw.length?`<div class="row"><a class="btn primary" href="#/fiszki/hard">Fiszki</a><a class="btn" href="#/cwicz/pisz/hard">Pisanie</a><a class="btn" href="#/cwicz/luki/hard">Luki</a></div><ul class="words">${hw.slice(0,15).map(wordRow).join('')}</ul>`:'<p class="muted">Jeszcze nic. Pojawią się po pierwszych „Nie wiem”.</p>'}</section>
  <section class="card"><h2>Ostatnie potknięcia w tłumaczeniach</h2>${log.length?`<button class="btn" id="copylog">Skopiuj do analizy przez Claude’a</button>${log.slice(0,20).map(x=>`<div class="errlog"><p>${esc(x.pl)}</p><p class="bad">${esc(x.you||'—')}</p><p class="ok">${esc(x.de)}</p></div>`).join('')}`:'<p class="muted">Pusto.</p>'}</section>
  <section class="card"><h2>Postęp w taliach</h2>${per.length?per.map(([d,k,n])=>`<a class="wtal" href="#/slowka/${d.id}"><b>${esc(d.name)}</b> <span class="muted">${k}/${n}</span><div class="bar"><i style="width:${k/n*100}%"></i></div></a>`).join(''):'<p class="muted">Zacznij od fiszek.</p>'}</section>`;
  const c=$('#copylog'); if(c) c.onclick=()=>copy('Przeanalizuj moje błędy w niemieckim, znajdź 3 powtarzające się wzorce i daj mi po 3 zdania do przećwiczenia każdego (bez pogrubień).\n\n'+log.slice(0,20).map(x=>`PL: ${x.pl}\nJa: ${x.you}\nWzorzec: ${x.de}`).join('\n\n'));
};

/* ====== wyszukiwarka wszystkiego ====== */
const vSearch=()=>{
  view.innerHTML=head('Szukaj','Po polsku lub niemiecku, w całej apce.')+'<input class="search" id="q" placeholder="np. klucz, Schlüssel"><ul class="words" id="res"></ul>';
  /* @@SZUKAJ: słówka z apki, potem słownik (js/paczka.js, „+” dodaje do Twoich), na końcu zdania */
  const slowa=allWords().filter(w=>w.de&&w.pl).map(w=>[w.de,w.pl,'słówko']), zdania=[...SENT.map(s=>[s.de[0],s.pl,'zdanie']),...PHRASES.flatMap(([,t])=>lines(t).map(([a,b])=>[a,b,'rozmówki'])),...SLANGS.map(s=>[s.de,s.pl,'slang']),...DLG.flatMap(d=>d.lines.map(l=>[l.de,l.pl,'dialog']))];
  const i=$('#q'), res=$('#res'); let zeSl=[]; i.focus();
  const goly=t=>fold(t).replace(/^(der|die|das|sich) /,''), rysuj=()=>{ const v=i.value.trim(), q=fold(v); if(q.length<2) return res.innerHTML='';
    /* całe słowo przed słowem w środku innego */
    const cale=([a,b])=>goly(a)===q||fold(b).split(/\s*[,;/]\s*/).includes(q)?0:1, szuk=(l,n)=>l.filter(([a,b])=>fold(a+' '+b).includes(q)).sort((a,b)=>cale(a)-cale(b)||a[0].length-b[0].length).slice(0,n);
    const pocz=b=>(' '+fold(b).replace(/[(),;/-]/g,' ')).includes(' '+q), w=szuk(slowa.filter(([a,b])=>fold(a).includes(q)||pocz(b)),12), z=szuk(zdania,28), mam=new Set(slowa.map(([a])=>a.toLowerCase()));
    zeSl=PACZKA.pelna?PACZKA.podpowiedz(v,8).map(x=>zPaczki(x,x.wpis||v)).filter(x=>x.pl&&!mam.has(x.de.toLowerCase())).slice(0,6):[];
    const glowne=w[0], wg=glowne&&allWords().find(x=>x.de===glowne[0]&&x.pl===glowne[1]), bez=new Set(glowne?[glowne[0].toLowerCase()]:[]), reszta=w.slice(1).filter(([a])=>!bez.has(a.toLowerCase())&&bez.add(a.toLowerCase()));
    const duza=glowne&&goly(glowne[0])&&(cale(glowne)===0||fold(glowne[0]).includes(q))?`<li class="naj"><div>${say(glowne[0])}<span><b class="${gender(glowne[0])}" lang="de">${esc(glowne[0])}</b>${wg?.plural?` <em>mn. ${esc(wg.plural)}</em>`:''}<br>${esc(glowne[1])}${wg?.ex?`<small>${tap(wg.ex.replace(/[\[\]]/g,''))}</small>`:''}</span></div>${wg&&wg.deck!=='my'?`<span class="acts"><button class="mini star ${wMoich(wg.de)?'on':''}" aria-pressed="${wMoich(wg.de)}" data-star="${esc(wg.id)}" aria-label="W moich słówkach: ${esc(wg.de)}">${svgIc('star')}</button></span>`:''}</li>`:'';
    const sk=skoki(q).map(([,h,n])=>`<li class="skok"><a href="#/${h}">${esc(n)}</a></li>`).join('');
    const wiersz=([a,b,k])=>`<li><div>${say(a)}<span><b class="${k==='słówko'?gender(a):''}">${tap(a)}</b> ${k==='słówko'?'':`<em class="tag">${k}</em>`}<br>${esc(b)}</span></div></li>`, grupa=(n,l)=>l.length?`<li class="poz"><h2>${n}</h2></li>`+l.join(''):'';
    res.innerHTML=sk+duza+grupa('W apce',(duza?reszta:w).map(wiersz))+grupa('Ze słownika',zeSl.map((x,k)=>`<li><div>${say(x.de)}<span><b class="${gender(x.de)}">${esc(x.de)}</b>${x.plural?` <em>mn. ${esc(x.plural)}</em>`:''}<br>${esc(x.pl)}</span></div><span class="acts"><button class="mini" data-dod="${k}" aria-label="Dodaj do słówek: ${esc(x.de)}" title="Dodaj do słówek">${svgIc('plus')}</button></span></li>`))+grupa('W zdaniach',z.map(wiersz))+(sk||w.length||z.length||zeSl.length?'':'<li>Nic nie znalazłem.</li>')+`<li><a href="#/dodaj/${encodeURIComponent(v)}">Dodaj „${esc(v)}” do słówek</a></li>`; };
  i.oninput=rysuj; if(!PACZKA.pelna) PACZKA_PELNA().then(ok=>{ if(ok&&i.isConnected) rysuj(); });
  res.addEventListener('click',e=>{ const b=e.target.closest('[data-dod]'), x=b&&zeSl[b.dataset.dod]; if(!x) return; quickAdd(x.de,x.pl,'',x.plural,true); b.disabled=true; b.innerHTML='✓'; toast('Dodane do Twoich słówek'); });
};

/* ====== podpięcie do apki ====== */
Object.assign(ROUTES,{sym:vSim,mowienie:vTalk,sluchanie:vListen,liczby:vNumbers,slabe:vWeak,szukaj:vSearch});
on('render:start',()=>{
  if(!CHMURA.kod && Object.keys(S.srs).length>50 && Date.now()-(S.lastBackup||0)>7*DAY) {
    view.insertAdjacentHTML('beforeend','<button class="btn wide" id="bknow">Pobierz kopię</button>');
    $('#bknow').onclick=e=>{ downloadBackup(); e.target.remove(); toast('Kopia zapisana w pobranych plikach.'); }; }
});
on('render:settings',()=>{
  view.querySelector('.ph').insertAdjacentHTML('afterend',`<section class="card"><h2>Profil: ${esc(ME?.name||'')}</h2><div class="row"><button class="btn primary" id="out">Wyloguj / zmień osobę</button>${isAdmin()?'<button class="btn" id="delme">Usuń ten profil</button>':''}</div>${isAdmin()?'':'<p class="muted">Wyzerowanie albo usunięcie profilu: poproś Bartka.</p>'}</section>`);
  $('#out').onclick=logout;
  if(isAdmin()) $('#delme').onclick=async()=>{ if(!confirm('Usunąć profil „'+ME.name+'” razem z postępami'+(CHMURA.kod?', także z chmury':'')+'?')) return; try{ await CHMURA.usun(ME); }catch(e){ return toast(CHMURA.tekst(e)); } localStorage.removeItem(KEY); PROFILES=PROFILES.filter(p=>p.id!==ME.id); saveProfiles(); logout(); };
  $('#goal').closest('.card').insertAdjacentHTML('afterend',`<section class="card"><h2>Nowe słówka</h2><label>Ile naraz<input type="number" id="newN" min="3" max="50" value="${S.newN||10}"></label>
  <label>Porcja powtórek<select id="dueN">${[10,20,40,0].map(n=>`<option value="${n}" ${(S.dueN??20)===n?'selected':''}>${n||'wszystko'}</option>`).join('')}</select></label>
  <label>Na czym się skupić<select id="focus"><option value="">automatycznie</option>${VOCAB.map(d=>`<option value="${d.id}" ${S.focus===d.id?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label></section>`);
  $('#dueN').onchange=e=>{S.dueN=+e.target.value;save();};
  $('#newN').onchange=e=>{S.newN=Math.min(50,Math.max(3,+e.target.value||10));save();};
  $('#focus').onchange=e=>{S.focus=e.target.value;save();};
});
new MutationObserver(()=>{ if(SES&&!$('#sbar')&&$('#view .ph')) sessionBar(); }).observe(view,{childList:true});
on('route',()=>{ stopPlay(); stopMedia(); $$('.big-show').forEach(x=>x.remove()); });
on('routed',sessionBar);
/* odświeżenie na ekranie skończonego etapu: od razu następny */
let pierwszy=true; on('routed',()=>{ if(pierwszy){ pierwszy=false; if(SES?.fin&&wEtapie()) sessionNext(); } });
