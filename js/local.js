'use strict';
/* ================= NA MIEJSCU: misje, zapiski, przed rozmową, ściąga, dziennik ================= */
(()=>{
const START='2027-02-01';
const TABS=[['misje','Misje'],['zapiski','Usłyszane'],['przed','Przed rozmową'],['sciaga','Ściąga'],['dziennik','Dziennik']];
const weekNo=()=>Math.max(0,Math.floor((Date.parse(today())-Date.parse(START))/(7*DAY)));
const phraseList=rows=>`<ul class="words">${rows.map(([de,pl])=>`<li><div>${say(de)}<span><b>${esc(de)}</b><br>${esc(pl)}</span></div><button class="mini" data-big="${esc(de)}" data-pl="${esc(pl)}">pokaż</button></li>`).join('')}</ul>`;
const bindBig=()=>$$('[data-big]').forEach(b=>b.onclick=()=>bigShow(b.dataset.big,b.dataset.pl));
Object.assign(window,{phraseList,bindBig});

const PANES={
  misje(box){
    const all=lines(MISSIONS).map(x=>x[0]), done_=(S.missions ||= {}), open=today()>=START, upto=open?Math.min(all.length,(weekNo()+1)*3):0;
    const count=Object.keys(done_).length;
    box.innerHTML=`<p class="muted">${open?`Trzy nowe co tydzień. Zrobione: ${count} z ${all.length}. Każda to 20 punktów.`:'Odblokują się 1 lutego, trzy co tydzień. Poniżej pierwsze trzy na zachętę.'}</p>`+
      `<ul class="checks">${all.slice(0,open?upto:3).map((m,i)=>`<li><label class="check"><input type="checkbox" data-m="${i}" ${done_[i]?'checked':''} ${open&&!done_[i]?'':'disabled'}><span>${esc(m)}</span></label></li>`).join('')}</ul>`;
    $$('[data-m]',box).forEach(c=>c.onchange=()=>{ done_[c.dataset.m]=today(); c.disabled=true; climb(20); toast('Misja zaliczona, +20 pkt'); });
  },
  zapiski(box){
    const list=(S.heard ||= []);
    box.innerHTML=`<form id="hf"><label>Po niemiecku<input name="de" lang="de" required autocomplete="off"></label><label>Po polsku (jeśli wiesz)<input name="pl" autocomplete="off"></label><label>Gdzie i od kogo<input name="where" autocomplete="off" placeholder="np. w Coopie, od kasjerki"></label><button class="btn primary">Zapisz</button></form>
      <p class="muted">Trafia od razu do „Moich słówek”, więc wróci w powtórkach.</p>
      <ul class="words">${list.slice().reverse().map(h=>`<li><div>${say(h.de)}<span><b>${esc(h.de)}</b><br>${esc(h.pl||'bez tłumaczenia')}<small>${plDate(h.d)}${h.where?', '+esc(h.where):''}</small></span></div></li>`).join('')}</ul>`;
    $('#hf').onsubmit=e=>{ e.preventDefault(); const f=e.target, de=f.de.value.trim(), pl=f.pl.value.trim(); if(!de) return;
      list.push({de,pl,where:f.where.value.trim(),d:today()}); addCustom(de,pl||'(usłyszane)'); save(); toast('Zapisane'); speaking('zapiski'); };
  },
  przed(box,id){
    const b=BEFORE[id];
    if(!b){ box.innerHTML=`<p class="muted">Wybierz sytuację. Dziesięć zdań, dwie minuty.</p><div class="opts">${Object.entries(BEFORE).map(([k,[n]])=>`<a class="btn" href="#/namiejscu/przed/${k}">${esc(n)}</a>`).join('')}</div>`; return; }
    box.innerHTML=`<h2>${esc(b[0])}</h2>${phraseList(lines(b[1]))}<a class="btn" href="#/namiejscu/przed">Inna sytuacja</a>`; bindBig();
  },
  sciaga(box){
    box.innerHTML=`<p class="muted">Działa bez internetu. „Pokaż” wyświetla zdanie dużymi literami, żeby dać telefon rozmówcy. Alarmowe: 112, pogotowie 144.</p>${phraseList(lines(SHEET))}`; bindBig();
  },
  dziennik(box){
    const d=(S.diary ||= {}), past=Object.keys(d).filter(k=>k!==today()).sort().reverse();
    box.innerHTML=`<label>Jedno zdanie o dzisiejszym dniu, po niemiecku<textarea id="dt" lang="de" rows="3">${esc(d[today()]||'')}</textarea></label><div class="row"><button class="btn primary" id="ds">Zapisz</button><button class="btn" id="dc">Skopiuj do oceny</button></div>
      ${past.slice(0,30).map(k=>`<p class="errlog"><small class="muted">${plDate(k)}</small><br>${esc(d[k])}</p>`).join('')}`;
    $('#ds').onclick=()=>{ const v=$('#dt').value.trim(); if(!v) return toast('Napisz choć jedno zdanie.'); const fresh=!d[today()]; d[today()]=v; save(); if(fresh) track(2); toast('Zapisane'); };
    $('#dc').onclick=()=>$('#dt').value.trim()?copy(`Popraw moje zdanie z dziennika po niemiecku i wyjaśnij błędy po polsku:\n${$('#dt').value.trim()}`):toast('Najpierw coś napisz.');
  },
};
function speaking(tab='misje',arg){
  if(!PANES[tab]) tab='misje';
  view.innerHTML=head('Na miejscu','Rzeczy na życie w Liechtensteinie.')+`<div class="seg">${TABS.map(([id,n])=>`<a href="#/namiejscu/${id}" class="${id===tab?'on':''}">${n}</a>`).join('')}</div><div class="card" id="pane"></div>`;
  PANES[tab]($('#pane'),arg);
  $('.seg a.on')?.scrollIntoView({block:'nearest',inline:'center'});
}
ROUTES.namiejscu=speaking;

/* ---------- zgłaszanie błędów w zdaniach ---------- */
on('routed',name=>{
  if(!['tlumacz','dialogi','rozmowki','slowka','cwicz','historia'].includes(name)) return;
  view.insertAdjacentHTML('beforeend','<p class="center report"><button class="linklike" id="report">Zgłoś błąd</button></p>');
  $('#report').onclick=()=>{
    const text=[...$$('#view .prompt, #view .model, #view .msg, #view h1')].map(e=>e.textContent.trim()).filter(Boolean).slice(0,8).join(' / ');
    const note=prompt('Co jest nie tak?'); if(note===null) return;
    (S.reports ||= []).push({d:today(),route:location.hash.slice(2),text,note:note.trim()}); save();
    copy(`Sprawdź, czy to jest poprawny niemiecki i dobre tłumaczenie.\nEkran: ${location.hash.slice(2)}\nTreść: ${text}\nUwaga: ${note}`);
  };
});
on('render:settings',()=>{
  const r=S.reports||[]; if(!r.length) return;
  view.insertAdjacentHTML('beforeend',`<section class="card"><h2>Zgłoszone błędy (${r.length})</h2>${r.slice(-10).reverse().map(x=>`<p class="errlog"><small class="muted">${plDate(x.d)}, ${esc(x.route)}</small><br>${esc(x.text)}${x.note?'<br><b>'+esc(x.note)+'</b>':''}</p>`).join('')}<div class="row"><button class="btn" id="rc">Skopiuj wszystkie</button><button class="btn" id="rx">Wyczyść</button></div></section>`);
  $('#rc').onclick=()=>copy(r.map(x=>`${x.route}: ${x.text} — ${x.note}`).join('\n'));
  $('#rx').onclick=()=>{ S.reports=[]; save(); route(); };
});
})();
