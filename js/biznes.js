'use strict';
/* ================= NIEMIECKI BIZNESOWY I EGZAMINY SGH ================= */
(()=>{
const E=window.EXAM, M=window.MGR;
const LT_KEY='bergdeutsch.teksty';  // teksty wczytane z pliku zostają tylko na tym urządzeniu
const imported=()=>{ try{ return JSON.parse(localStorage.getItem(LT_KEY))||[]; }catch(e){ return []; } };
const B=()=>(S.biz ||= {d:{},ok:{},intro:{}});
const words=t=>(t.trim().match(/\S+/g)||[]).length;
const mark=(key,pts,max)=>{ B().ok[key]=[pts,max]; save(); };
const badge=key=>{ const r=B().ok[key]; return r?`<span class="muted">Ostatnio: ${r[0]}/${r[1]}</span>`:''; };
/* skąd jest materiał: z prawdziwych materiałów czy wygenerowany na ich wzór */
const lab=x=>x&&x.own?'<em class="tag real">Własne</em> ':x&&x.real?'<em class="tag real">Z materiałów</em> ':'<em class="tag gen">Wygenerowane</em> ';
const list=(items,base,key)=>items.map(x=>tile(`#/${base}/${x.id}`,esc(x.title),lab(x)+(x.d||''),key?badge(key+x.id):'')).join('');
const grid=html=>`<div class="list">${html}</div>`;
const speakAll=(text,slow)=>{ const k=vnorm(text); if(typeof VOICE_HASH!=='undefined'&&VOICE_HASH.has(vhash(k))) return speak(k,slow);
  speakSeq(text.match(/[^.!?]+[.!?]*/g)||[text],slow); };

/* pole na dłuższy tekst: zapisuje szkic, liczy słowa, pozwala wkleić do sprawdzenia */
const draftBox=(key,label)=>`<textarea id="draft" lang="de" rows="10" aria-label="${label}" placeholder="${label}">${esc(B().d[key]||'')}</textarea>
  <div class="row"><span class="muted" id="count"></span>${SR?'<button class="btn" id="mic">Podyktuj</button>':''}<button class="btn" id="send">Skopiuj do sprawdzenia</button></div>`;
function bindDraft(key,task){
  const t=$('#draft'); const upd=()=>{ $('#count').textContent='Słów: '+words(t.value); };
  t.oninput=()=>{ B().d[key]=t.value; save(); upd(); }; upd();
  const m=$('#mic'); if(m) m.onclick=()=>listen(x=>{ t.value=(t.value?t.value+' ':'')+x; t.oninput(); });
  $('#send').onclick=()=>{ if(!t.value.trim()) return toast('Najpierw coś napisz.');
    copy(`Sprawdź mój tekst jak na egzaminie z niemieckiego biznesowego na SGH. Popraw błędy, krótko je wyjaśnij i oceń.\n\nZadanie: ${task}\n\nMój tekst:\n${t.value}`); };
}
/* wzór odsłaniany na żądanie razem z listą do samooceny */
const reveal=(model,checks)=>`<button class="btn primary" id="show">Pokaż wzór i oceń się</button>
  <div id="key" hidden><div class="card"><h2>Przykładowa odpowiedź</h2><p style="white-space:pre-line">${esc(model)}</p></div>
  <div class="card"><h2>Czy masz to w swoim tekście?</h2>${checks.map((c,i)=>`<label class="check"><input type="checkbox" data-c="${i}"><span>${esc(c)}</span></label>`).join('')}
  <button class="btn" id="rate">Zapisz samoocenę</button></div></div>`;
function bindReveal(okKey){
  $('#show').onclick=()=>{ $('#key').hidden=false; $('#show').hidden=true; };
  $('#rate').onclick=()=>{ const all=$$('[data-c]'); const n=all.filter(c=>c.checked).length; mark(okKey,n,all.length); track(3); toast(`Zapisane: ${n}/${all.length}`); };
}

/* ---------- strony główne ---------- */
function hub(){
  view.innerHTML=head('SGH i biznes','Niemiecki biznesowy i przygotowanie do egzaminów.')+
  grid(tile('#/biznes/lic','Egzamin licencjacki','Słuchanie, luki, streszczenie, pisma, ustny')+
    tile('#/biznes/mgr','Egzamin magisterski','To samo plus słówka, tabele i tłumaczenia'));
}
function level(lv){
  const f=E.formats[lv], b=`biznes/${lv}`;
  const table=(t,rows)=>`<h2>${t}</h2><table><tbody>${rows.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p} pkt</td></tr>`).join('')}</tbody></table>`;
  let html=head(f.name,f.note,'biznes')+
    `<details class="card"><summary>Jak wygląda egzamin</summary>${table('Pisemny',f.written)}${table('Ustny',f.oral)}<p class="muted">Według <a href="${E.source}" target="_blank" rel="noopener">zasad SGH na 2025/26</a>. Przed egzaminem sprawdź aktualne.</p></details>`+
    `<a class="btn primary wide" href="#/${b}/proba">Próbny egzamin pisemny</a><h2>Część pisemna</h2>`+
    grid(tile(`#/${b}/sluch`,'Słuchanie','Nagranie i pytania')+tile(`#/${b}/nagr`,'Moje nagrania','Własne mp3 z odtwarzaczem')+tile(`#/${b}/luki`,'Luki w tekście','10 luk, 15 słów')+
      tile(`#/${b}/stresz`,'Streszczenie','Polski artykuł, niemiecki tekst')+tile(`#/${b}/pisma`,'Pisma','Wzory, zwroty i zadania'))+
    '<h2>Część ustna</h2>'+
    grid(tile(`#/${b}/auto`,'Autoprezentacja','Ułóż swoją i przećwicz')+tile(`#/${b}/tematy`,'Tematy i pytania',E.topics.length+' tematów gospodarczych')+
      (lv==='lic'?tile(`#/${b}/prasa`,'Tekst prasowy','Przeczytaj i omów'):tile(`#/${b}/tlum`,'Tłumaczenie','Z polskiego, ok. 70 słów')));
  if(lv==='mgr') html+='<h2>Powtórka do magisterki</h2>'+
    grid(tile(`#/${b}/slowka`,'Słówka','Fiszki z przykładami')+tile(`#/${b}/zdania`,'Zdania z lukami',M.sentences.length+' zdań')+
      tile(`#/${b}/czasowniki`,'Czasowniki','Odmiana i rekcja')+tile(`#/${b}/tabele`,'Tabele','Gramatyka w pigułce')+
      tile(`#/${b}/teksty`,'Teksty z pliku','Wczytaj własne teksty z lukami'));
  view.innerHTML=html;
}

/* ---------- luki w tekście: bank słów, klikasz lukę i słowo ---------- */
const parseGap=g=>{ const gaps=[]; const parts=g.text.split(/\{([^}]+)\}/).map((p,i)=>i%2?{gap:gaps.push(p.split('|'))-1}:p);
  return {parts,gaps,bank:shuffle([...gaps.map(x=>x[0]),...g.extra])}; };
const fromImport=t=>{ const gaps=[]; const parts=t.segments.map(s=>s.g?{gap:gaps.push(s.g)-1}:s.t); return {parts,gaps,bank:shuffle(gaps.map(x=>x[0]))}; };
/* forma podstawowa słowa z banku: bierzemy ją ze słownika (INDEX); jeśli jej nie znamy, zostaje forma z tekstu */
const lem=a=>{ if(!/^[A-Za-zÄÖÜäöüß]{4,}$/.test(a)||/^[a-zäöüß]+en$/.test(a)) return a; const f=fold(a), c=[]; let m;
  if((m=/^(.*?)ge(.{2,})t$/i.exec(a))) c.push(m[1]+m[2].replace(/e$/,'')+'en',m[1]+m[2]+'en');
  c.push(a.replace(/(en|em|er|es|e)$/,''),a.replace(/(en|n|e|s)$/,''),a.replace(/(en|n)$/,'')+'e',a.replace(/(e|st|t|en)$/,'')+'en');
  for(const x of c){ if(!x||fold(x)===f) continue; const h=INDEX[fold(x)]; if(h){ const b=h.de.replace(/^(der|die|das|sich) /,''); if(!/\s/.test(b)&&/^[A-ZÄÖÜ]/.test(b)===/^[A-ZÄÖÜ]/.test(a)) return b; } }
  return a; };
window.gapLem=lem;
function gapText(box,{parts,gaps,bank},done){
  const val=gaps.map(()=>null), ed=gaps.map(()=>null); let cur=0, checked=false, editing=null;
  /* w banku jest forma podstawowa; wstawiona i nieodmieniona świeci na żółto, dotknięcie luki pozwala ją poprawić */
  const disp=i=>lem(bank[i]), txt=g=>ed[g]??disp(val[g]), okg=g=>val[g]!==null&&gaps[g].some(a=>a.toLowerCase()===txt(g).trim().toLowerCase());
  const setTop=()=>document.documentElement.style.setProperty('--toph',($('#top').offsetHeight-1)+'px'); setTop(); addEventListener('resize',setTop);
  const draw=()=>{
    const yellow=g=>!checked&&val[g]!==null&&ed[g]===null&&!okg(g);
    box.innerHTML=`${checked?'':`<div class="chips bank sticky">${bank.map((w,i)=>`<button data-w="${i}" data-ans="${esc(bank[i])}" ${val.includes(i)?'disabled':''}>${esc(disp(i))}</button>`).join('')}</div>`}<p style="white-space:pre-line;line-height:2.3">${parts.map(p=>typeof p==='string'?esc(p):
      p.gap===editing?`<input class="gapin" id="gin" value="${esc(txt(p.gap))}" size="${Math.max(6,txt(p.gap).length+1)}" autocapitalize="off" autocorrect="off" spellcheck="false" lang="de" aria-label="odmień słowo">`:
      `<button class="gapbtn ${checked?(okg(p.gap)?'right':'wrong'):yellow(p.gap)?'unfl':p.gap===cur?'sel':''}" data-g="${p.gap}" ${yellow(p.gap)?'title="nieodmienione: dotknij i odmień"':''}>${val[p.gap]===null?p.gap+1:esc(txt(p.gap))}</button>${checked&&!okg(p.gap)?` <b class="ok">${esc(gaps[p.gap][0])}</b>`:''}`).join('')}</p>
      ${!checked&&gaps.some((_,g)=>yellow(g))?'<p class="muted"><small>Żółte słowo jest w formie podstawowej. Dotknij go i wpisz właściwą formę.</small></p>':''}
      ${checked?'':'<button class="btn primary" id="chk">Sprawdź</button>'}`;
    $$('[data-g]',box).forEach(b=>b.onclick=()=>{ if(checked) return; const g=+b.dataset.g; cur=g; if(val[g]!==null) editing=g; draw(); });
    const gi=$('#gin',box); if(gi){ gi.focus(); gi.select();
      const commit=()=>{ if(editing===null) return; const g=editing, v=gi.value.trim(); editing=null; if(!v){ val[g]=null; ed[g]=null; } else ed[g]=v===disp(val[g])?null:v; draw(); };
      gi.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); commit(); } }; gi.onblur=commit; }
    $$('[data-w]',box).forEach(b=>b.onclick=()=>{ val[cur]=+b.dataset.w; ed[cur]=null; const nxt=val.findIndex(v=>v===null); if(nxt>=0) cur=nxt; draw(); });
    const c=$('#chk',box); if(c) c.onclick=()=>{ checked=true; const n=gaps.filter((g,i)=>okg(i)).length; draw(); track(gaps.length); emit('answer',n*2>=gaps.length); done(n,gaps.length); };
  };
  draw();
}
function gapsView(lv,id){
  const b=`biznes/${lv}`, g=E.gaps.find(x=>x.id===id);
  if(!g){ view.innerHTML=head('Luki w tekście','Na egzaminie tekst jest dłuższy (ok. 300–400 słów).',b)+grid(list(E.gaps,b+'/luki','g:')); return; }
  view.innerHTML=head(esc(g.title),lab(g)+'Dotknij słowa, żeby wpisać je w zaznaczoną lukę.',b+'/luki')+'<div class="card" id="gbox"></div><div id="res"></div>';
  gapText($('#gbox'),parseGap(g),(n,m)=>{ mark('g:'+g.id,n,m); $('#res').innerHTML=`<p class="note">Wynik: ${n} z ${m}.</p>`; });
}

/* ---------- słuchanie ---------- */
function listenView(lv,id){
  const b=`biznes/${lv}`, x=E.listening.find(l=>l.id===id);
  if(!x){ view.innerHTML=head('Słuchanie','Posłuchaj, potem odpowiedz po niemiecku.',b)+grid(list(E.listening,b+'/sluch','h:')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+'Na egzaminie odpowiadasz pełnymi zdaniami.',b+'/sluch')+
    `<div class="card">${x.audio?`<audio id="aud" controls preload="none" src="${x.audio}"></audio><div class="row"><button class="btn" id="slow">Wolniej (×0,8)</button><button class="btn" id="norm">Normalnie</button></div>`
      :'<div class="row"><button class="btn primary" id="play">▶ Odtwórz</button><button class="btn" id="slow">Wolno</button><button class="btn" id="stop">Stop</button></div>'}
    <details><summary>Pokaż tekst nagrania</summary><p>${tap(x.text)}</p></details></div>`+
    x.qs.map(([q,a],i)=>`<div class="card"><p><b>${i+1}. ${esc(q)}</b></p><textarea lang="de" rows="2" aria-label="Odpowiedź ${i+1}"></textarea><p class="model" data-a hidden>${esc(a)}</p>
      <label class="check" data-a hidden><input type="checkbox" data-c><span>Moja odpowiedź ma to samo</span></label></div>`).join('')+
    '<button class="btn primary" id="show">Sprawdź odpowiedzi</button> <button class="btn" id="rate" hidden>Zapisz wynik</button>';
  if(x.audio){ const a=$('#aud'); $('#slow').onclick=()=>{ a.playbackRate=0.8; a.play(); }; $('#norm').onclick=()=>{ a.playbackRate=1; a.play(); }; }
  else { $('#play').onclick=()=>speakAll(x.text); $('#slow').onclick=()=>speakAll(x.text,true); $('#stop').onclick=()=>stopSpeak(); }
  $('#show').onclick=()=>{ $$('[data-a]').forEach(e=>e.hidden=false); $('#show').hidden=true; $('#rate').hidden=false; };
  $('#rate').onclick=()=>{ const n=$$('[data-c]').filter(c=>c.checked).length; mark('h:'+x.id,n,x.qs.length); track(x.qs.length); toast(`Zapisane: ${n}/${x.qs.length}`); };
}

/* ---------- streszczenie ---------- */
const sumTask=x=>`Streść po niemiecku ten artykuł (ok. 180 słów własnego tekstu): ${x.pl}`;
function summaryView(lv,id){
  const b=`biznes/${lv}`, x=E.summaries.find(s=>s.id===id);
  if(!x){ view.innerHTML=head('Streszczenie','Relacjonujesz, co pisze autor. Artykuły są krótsze niż na egzaminie (tam ok. 500 słów).',b)+grid(list(E.summaries,b+'/stresz','s:')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+(lv==='lic'?'Napisz ok. 180 słów po niemiecku.':'Napisz co najmniej 200 słów po niemiecku.'),b+'/stresz')+
    `<div class="card"><p style="white-space:pre-line">${esc(x.pl)}</p></div>
    ${scheme()}`+
    draftBox('s:'+x.id,'Twoje streszczenie')+reveal(x.model,x.points);
  bindDraft('s:'+x.id,sumTask(x)); bindReveal('s:'+x.id);
}

/* ---------- pisma ---------- */
const letters=lv=>[...E.letters, ...(lv==='mgr'?Object.entries(M.letters).map(([id,l])=>({id,title:l.title,context:l.context,structure:l.structure,phrases:l.vocab.map(v=>[v.de,v.pl]),model:l.example_de,tasks:l.tasks})):[])];
const CHECKS=['Temat (Betreff) i powitanie','Wszystkie informacje z polecenia','Forma Sie / Ihnen wielką literą','Po przecinku w powitaniu mała litera','Zakończenie: Mit freundlichen Grüßen'];
function lettersView(lv,id,n){
  const b=`biznes/${lv}`, l=letters(lv).find(x=>x.id===id);
  if(!l){ view.innerHTML=head('Pisma','Wzór, zwroty i zadania do każdego typu.',b)+grid(list(letters(lv),b+'/pisma','l:')); return; }
  const k=Math.min(+n||0,l.tasks.length-1), key=`l:${l.id}:${k}`;
  view.innerHTML=head(esc(l.title),l.context?esc(l.context):'',b+'/pisma')+
    `<details class="card"><summary>Budowa pisma</summary><ol style="padding-left:20px">${l.structure.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
    <details class="card"><summary>Zwroty (${l.phrases.length})</summary><ul class="words">${l.phrases.map(([de,pl])=>`<li><div><div><b>${esc(de)}</b><small>${esc(pl)}</small></div></div></li>`).join('')}</ul></details>
    <div class="seg">${l.tasks.map((t,i)=>`<button data-t="${i}" class="${i===k?'on':''}">Zadanie ${i+1}</button>`).join('')}</div>
    <p class="note">${esc(l.tasks[k])}</p>`+draftBox(key,'Twoje pismo')+reveal(l.model,CHECKS);
  $$('[data-t]').forEach(x=>x.onclick=()=>lettersView(lv,id,x.dataset.t));
  bindDraft(key,`${l.title}. ${l.tasks[k]}`); bindReveal('l:'+l.id);
}

/* ---------- ustny ---------- */
function introView(lv){
  const d=B().intro;
  view.innerHTML=head('Autoprezentacja','Dokończ zdania po niemiecku. Całość zapisuje się na Twoim profilu.',`biznes/${lv}`)+
    E.intro.map(([k,pl,ph])=>`<label><span class="muted">${esc(pl)}</span><textarea lang="de" rows="2" data-i="${k}" placeholder="${esc(ph)}">${esc(d[k]||'')}</textarea></label>`).join('')+
    `<div class="row"><button class="btn primary" id="play">▶ Posłuchaj całości</button><button class="btn" id="send">Skopiuj do sprawdzenia</button></div>
    <div class="card"><h2>Możliwe pytania komisji</h2><ul>${E.followup.map(q=>`<li>${esc(q)} ${say(q)}</li>`).join('')}</ul></div>`;
  const all=()=>E.intro.map(([k])=>(d[k]||'').trim()).filter(Boolean).join(' ');
  $$('[data-i]').forEach(t=>t.oninput=()=>{ d[t.dataset.i]=t.value; save(); });
  $('#play').onclick=()=>all()?speakAll(all()):toast('Najpierw uzupełnij zdania.');
  $('#send').onclick=()=>all()?copy('Popraw moją autoprezentację na ustny egzamin z niemieckiego i zaproponuj, co dodać:\n'+all()):toast('Najpierw uzupełnij zdania.');
}
const oralBox=(q,key)=>`<p class="prompt">${esc(q)} ${say(q)}</p>`+draftBox(key,'Odpowiedz na głos albo napisz');
function topicsView(lv,id){
  const b=`biznes/${lv}`, t=E.topics.find(x=>x.id===id);
  if(!t){ view.innerHTML=head('Tematy i pytania','Na egzaminie losujesz dwa i wybierasz jeden.',b)+
    `<button class="btn primary wide" id="draw">Wylosuj dwa tematy</button><div id="drawn"></div><h2>Wszystkie</h2>`+grid(list(E.topics,b+'/tematy','t:'));
    $('#draw').onclick=()=>{ $('#drawn').innerHTML=grid(list(shuffle(E.topics).slice(0,2),b+'/tematy','t:')); }; return; }
  const q=t.q[Math.floor(Math.random()*t.q.length)];
  view.innerHTML=head(esc(t.title),'Mów ok. 2 minut, zanim zajrzysz do wzoru.',b+'/tematy')+oralBox(q,'t:'+t.id)+
    `<details class="card"><summary>Słówka do tematu</summary><ul>${t.words.map(([de,pl])=>`<li><b>${esc(de)}</b> – ${esc(pl)}</li>`).join('')}</ul></details>`+
    reveal(t.model,['Odpowiedź wprost na pytanie','Co najmniej trzy słowa z tematu','Przykład','Krótkie zakończenie']);
  bindDraft('t:'+t.id,'Odpowiedź ustna na pytanie: '+q); bindReveal('t:'+t.id);
}
function pressView(lv,id){
  const b=`biznes/${lv}`, all=[...E.press,...E.listening], x=all.find(l=>l.id===id);
  if(!x){ view.innerHTML=head('Tekst prasowy','Przeczytaj, zrelacjonuj, co pisze autor, i powiedz, co o tym myślisz.',b)+grid(list(all,b+'/prasa')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+'Najpierw przeczytaj, potem mów.',b+'/prasa')+`<div class="card"><p>${tap(x.text)}</p></div>
    ${x.ask?`<div class="card"><h2>Pytania komisji</h2><ul>${x.ask.map(q=>`<li>${esc(q)} ${say(q)}</li>`).join('')}</ul></div>`:''}
    ${scheme()}<p class="muted">Potem opinia: Meiner Meinung nach … · Einerseits …, andererseits …</p>`+
    oralBox('Worum geht es im Text und wie ist Ihre Meinung dazu?','p:'+x.id);
  bindDraft('p:'+x.id,'Omów ustnie tekst i wyraź opinię: '+x.text);
}
function translView(lv,id){
  const b=`biznes/${lv}`, x=E.translations.find(t=>t.id===id);
  if(!x){ view.innerHTML=head('Tłumaczenie','Na egzaminie ok. 120 słów, ustnie.',b)+grid(list(E.translations,b+'/tlum','x:')); return; }
  view.innerHTML=head(esc(x.title),'Przetłumacz na niemiecki.',b+'/tlum')+`<div class="card"><p>${esc(x.pl)}</p></div>`+draftBox('x:'+x.id,'Twoje tłumaczenie')+
    reveal(x.de,['Czas przeszły i teraźniejszy się zgadzają','Czasownik na drugim miejscu / na końcu zdania podrzędnego','Rodzajniki i przypadki','Słownictwo gospodarcze bez opisywania']);
  bindDraft('x:'+x.id,'Przetłumacz na niemiecki: '+x.pl); bindReveal('x:'+x.id);
}

/* pytania do nagrania: własne pytania z wzorem albo zestaw z E.recQs */
const recQs=f=>f.qs||E.recQs.find(q=>q.id===f.preset).qs;
/* ---------- próbny egzamin pisemny: cztery zadania, zegar 120 minut ---------- */
function mockView(lv){
  const b=`biznes/${lv}`, one=a=>a[Math.floor(Math.random()*a.length)];
  view.innerHTML=head('Próbny egzamin pisemny','Cztery zadania, 120 minut, 50 punktów.',b)+
    '<div class="card center"><p>Przygotuj się na dwie godziny bez przerwy. Zadania zamknięte liczą się same, resztę oceniasz z listą kontrolną.</p><button class="btn primary" id="go">Zaczynam</button></div>';
  $('#go').onclick=()=>{
    const rec=one(E.recFiles.filter(f=>recQs(f).every(q=>q[1]))), h={qs:recQs(rec)}, g=one(E.gaps), s=one(E.summaries), l=one(letters(lv)), task=one(l.tasks), end=Date.now()+120*6e4;
    const pts={h:0,g:0,s:0,l:0};
    view.innerHTML=head('Próbny egzamin','',b)+`<p class="clock center" id="clk"></p>
      <div class="card"><h2>1. Słuchanie (10 pkt)</h2><p class="muted">Nagranie z radia. Słuchasz dwa razy, bez przewijania.</p><div class="row"><button class="btn" id="play">▶ Odtwórz</button><span class="muted" id="plays">Odsłuchy: 0/2</span></div><audio id="aud" src="${rec.src}" preload="none" hidden></audio>${h.qs.map(([q],i)=>`<p>${esc(q)}</p><textarea lang="de" rows="2" aria-label="Pytanie ${i+1}"></textarea>`).join('')}</div>
      <div class="card"><h2>2. Luki (10 pkt)</h2><div id="gbox"></div></div>
      <div class="card"><h2>3. Streszczenie (20 pkt)</h2><p style="white-space:pre-line">${esc(s.pl)}</p><textarea lang="de" rows="10" aria-label="Streszczenie"></textarea></div>
      <div class="card"><h2>4. Pismo (10 pkt)</h2><p class="note">${esc(task)}</p><textarea lang="de" rows="10" aria-label="Pismo"></textarea></div>
      <button class="btn primary wide" id="end">Oddaję</button><div id="res"></div>`;
    let plays=0; const aud=$('#aud'), pb=$('#play');
    pb.onclick=()=>{ if(plays>=2) return toast('Na egzaminie tylko dwa odsłuchy.'); plays++; $('#plays').textContent=`Odsłuchy: ${plays}/2`; pb.disabled=true; aud.currentTime=0; aud.play().catch(()=>{ plays--; $('#plays').textContent=`Odsłuchy: ${plays}/2`; pb.disabled=false; toast('Nie udało się odtworzyć nagrania.'); }); };
    aud.onended=()=>{ pb.disabled=plays>=2; };
    let gapDone=false; gapText($('#gbox'),parseGap(g),(n)=>{ pts.g=n; gapDone=true; });
    const clock=()=>{ const c=$('#clk'); if(!c) return clearInterval(timer); const left=Math.max(0,Math.round((end-Date.now())/1000));
      c.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); if(!left){ clearInterval(timer); toast('Czas minął.'); } };
    const timer=setInterval(clock,1000); clock();
    $('#end').onclick=()=>{
      clearInterval(timer); $('#aud').pause(); $('#end').hidden=true; const chk=$('#chk'); if(chk&&!gapDone) chk.click();
      const self=(k,title,model,checks,max)=>`<div class="card"><h2>${title}</h2><p style="white-space:pre-line">${esc(model)}</p>${checks.map(c=>`<label class="check"><input type="checkbox" data-k="${k}" data-v="${max/checks.length}"><span>${esc(c)}</span></label>`).join('')}</div>`;
      $('#res').innerHTML=self('h','Słuchanie: odpowiedzi',h.qs.map(q=>q[1]).join('\n'),h.qs.map((q,i)=>'Dobrze na pytanie '+(i+1)),10)+
        self('s','Streszczenie: wzór',s.model,s.points,20)+self('l','Pismo: wzór',l.model,CHECKS,10)+'<button class="btn primary wide" id="sum">Policz wynik</button><p class="gain center" id="score"></p>';
      $('#sum').onclick=()=>{ for(const k of ['h','s','l']) pts[k]=$$(`[data-k=${k}]:checked`).reduce((a,c)=>a+ +c.dataset.v,0);
        const total=Math.round(pts.h+pts.g+pts.s+pts.l); mark('proba:'+lv,total,50); track(10); $('#score').textContent=`Wynik: ${total} z 50 (${total*2}%). Próg to 60%.`; };
      $('#res').scrollIntoView();
    };
  };
}

/* ---------- powtórka do magisterki ---------- */
function mgrWords(){
  view.innerHTML=head('Słówka do magisterki','Te same fiszki i powtórki co w reszcie aplikacji.','biznes/mgr')+
    grid(VOCAB.filter(d=>d.id.startsWith('mgr-')).map(d=>tile('#/slowka/'+d.id,esc(d.name.replace('Mgr: ','')),deckWords(d.id).length+' słówek')).join(''));
}
/* słówka z tematów ustnych: ta sama lista, co w kartach tematów, w jednym miejscu */
function topicWords(lv,id){
  const b=`biznes/${lv}`;
  view.innerHTML=head('Słówka z tematów','Wszystkie słówka z tematów ustnych. Stuknij głośnik, żeby usłyszeć.',S.mode==='sgh'?'sghstart':b)+
    '<input id="q" class="search" placeholder="Szukaj…" aria-label="Szukaj słówka">'+
    E.topics.filter(t=>t.words&&t.words.length).map(t=>`<section class="card tw" data-t="${esc(fold(t.title+' '+t.words.map(w=>w.join(' ')).join(' ')))}"><h2>${esc(t.title)}</h2>
      <ul class="words">${t.words.map(([de,pl])=>`<li><div><b>${esc(de)}</b><small>${esc(pl)}</small></div><button class="icon say" data-s="${esc(de.replace(/^(der|die|das) /,''))}" aria-label="Posłuchaj">${icon('M5 9v6h4l5 4V5L9 9zM17 8a5 5 0 010 8')}</button></li>`).join('')}</ul></section>`).join('');
  $$('.say').forEach(x=>x.onclick=()=>speakAll(x.dataset.s));
  $('#q').oninput=e=>{ const q=fold(e.target.value); $$('.tw').forEach(c=>c.hidden=!!q&&!c.dataset.t.includes(q)); };
}
function mgrSentences(){
  const items=shuffle(M.sentences).slice(0,10);
  quizRun({title:'Zdania z lukami',back:'biznes/mgr',items,render:(box,s,end)=>{
    typed(box,`<p class="prompt">${esc(s.a)}<span class="gap">_____</span>${esc(s.b)}</p><p class="muted">${esc(s.pl)}</p>`,s.ok,end);
  }});
}
function mgrVerbs(){
  view.innerHTML=head('Czasowniki','Rozwiń, żeby zobaczyć odmianę.','biznes/mgr')+
    '<input id="q" class="search" placeholder="Szukaj czasownika…" aria-label="Szukaj czasownika"><div id="vl">'+
    Object.entries(M.verbs).map(([v,x])=>`<details class="card" data-v="${esc(fold(v))}"><summary><b>${esc(v)}</b> <span class="muted">${esc(x.case)}</span></summary>
      <table><thead><tr><th>Präsens</th><th>Präteritum</th></tr></thead><tbody>${x.praesens.map((p,i)=>`<tr><td>${esc(p)}</td><td>${esc(x.praeteritum[i])}</td></tr>`).join('')}</tbody></table><p>Perfekt: <b>${esc(x.perfekt)}</b></p></details>`).join('')+'</div>';
  $('#q').oninput=e=>{ const q=fold(e.target.value); $$('[data-v]').forEach(d=>d.hidden=!d.dataset.v.includes(q)); };
}
function mgrTables(){
  view.innerHTML=head('Tabele','Gramatyka w pigułce.','biznes/mgr')+Object.values(M.tables).map(t=>`<details class="card"><summary><b>${esc(t.title)}</b></summary>${t.intro?`<p>${esc(t.intro)}</p>`:''}
    ${t.tables.map(x=>`<h2>${esc(x.name)}</h2>${x.note?`<p class="muted">${esc(x.note)}</p>`:''}<div style="overflow-x:auto"><table><thead><tr>${x.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${x.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')}</details>`).join('');
}
const validText=t=>t&&typeof t.title==='string'&&Array.isArray(t.segments)&&t.segments.every(s=>typeof s.t==='string'||(Array.isArray(s.g)&&s.g.every(x=>typeof x==='string')));
function readTexts(src){
  const m=src.match(/window\.LUECKENTEXTE\s*=\s*(\[[\s\S]*?\]);/);
  const data=JSON.parse(m?m[1]:src);
  if(!Array.isArray(data)||!data.length||!data.every(validText)) throw new Error('format');
  return data;
}
function mgrTexts(id){
  const all=imported(), i=id===undefined?-1:+id;
  if(all[i]){
    view.innerHTML=head(esc(all[i].title),'Dotknij słowa, żeby wpisać je w zaznaczoną lukę.','biznes/mgr/teksty')+'<div class="card" id="gbox"></div><div id="res"></div>';
    return gapText($('#gbox'),fromImport(all[i]),(n,m)=>{ mark('i:'+i,n,m); $('#res').innerHTML=`<p class="note">Wynik: ${n} z ${m}.</p>`; });
  }
  view.innerHTML=head('Teksty z pliku','Teksty z gazet nie trafiają do aplikacji, bo jej kod jest publiczny. Wczytaj swój plik powtórki (HTML), a zostaną tylko na tym urządzeniu.','biznes/mgr')+
    `<label class="btn primary wide">Wybierz plik<input type="file" id="file" accept=".html,.json,text/html,application/json" hidden></label>`+
    grid(all.map((t,k)=>tile('#/biznes/mgr/teksty/'+k,esc(t.title),'',badge('i:'+k))).join(''));
  $('#file').onchange=e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(src=>{
    const data=readTexts(src); localStorage.setItem(LT_KEY,JSON.stringify(data)); toast('Wczytano teksty: '+data.length); mgrTexts();
  }).catch(()=>toast('Nie znalazłem tekstów z lukami w tym pliku.')); };
}

/* ---------- moje nagrania: pliki mp3 zostają tylko na tym urządzeniu (IndexedDB), bo repozytorium jest publiczne ---------- */
const idb=()=>new Promise((ok,no)=>{ const r=indexedDB.open('bergdeutsch-audio',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('rec',{keyPath:'id',autoIncrement:true}); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
const idbDo=(mode,f)=>idb().then(db=>new Promise((ok,no)=>{ const t=db.transaction('rec',mode), q=f(t.objectStore('rec')); t.oncomplete=()=>ok(q&&q.result); t.onerror=()=>no(t.error); }));
const presetFor=name=>(E.recQs.find(p=>p.match.test(name))||E.recQs[E.recQs.length-1]).id;
async function recView(lv,id){
  const b=`biznes/${lv}`;
  let all; try{ all=await idbDo('readonly',s=>s.getAll()); }catch(e){ view.innerHTML=head('Moje nagrania','',b)+'<p class="note">Ta przeglądarka nie pozwala zapisać plików na urządzeniu.</p>'; return; }
  const bi=E.recFiles.find(f=>f.id===id), x=bi?{id:bi.id,name:bi.title,preset:bi.preset,src:bi.src,qs:bi.qs,builtin:true}:all.find(r=>r.id===+id);
  if(!x){
    view.innerHTML=head('Moje nagrania','Nagrania od lektorki oraz Twoje własne pliki mp3 (zostają tylko na tym urządzeniu).',b)+
      `<label class="btn primary wide">Dodaj nagrania<input type="file" id="file" accept="audio/*,.mp3" multiple hidden></label>`+
      grid(E.recFiles.map(f=>tile(`#/${b}/nagr/${f.id}`,esc(f.title),'<em class="tag real">Z materiałów</em> '+esc(f.qs?'3 pytania z wzorcowymi odpowiedziami':E.recQs.find(p=>p.id===f.preset).title),badge('r:'+f.id))).join('')+all.map(r=>tile(`#/${b}/nagr/${r.id}`,esc(r.name.replace(/\.[^.]+$/,'')),esc(E.recQs.find(p=>p.id===r.preset).title),badge('r:'+r.id))).join(''))+
      '<p class="muted">'+esc(E.recSource)+'</p>';
    $('#file').onchange=async e=>{ for(const f of e.target.files) await idbDo('readwrite',s=>s.add({name:f.name,blob:f,preset:presetFor(f.name)}));
      toast('Dodano: '+e.target.files.length); recView(lv); };
    return;
  }
  const p=x.qs?{qs:x.qs}:E.recQs.find(q=>q.id===x.preset), url=x.builtin?x.src:URL.createObjectURL(x.blob), key='r:'+x.id;
  view.innerHTML=head(esc(x.name.replace(/\.[^.]+$/,'')),'Na egzaminie słuchasz dwa razy i odpowiadasz pełnymi zdaniami.',b+'/nagr')+
    `<div class="card"><audio controls src="${url}"></audio>
      ${x.builtin?`<p class="muted">${esc(E.recSource)}</p>`:''}<label class="muted" ${x.builtin?'hidden':''}>Pytania: <select id="preset">${E.recQs.map(q=>`<option value="${q.id}" ${q.id===x.preset?'selected':''}>${esc(q.title)}</option>`).join('')}</select></label></div>`+
    p.qs.map(([q,a],i)=>`<div class="card qacard"><p><b>${i+1}. ${esc(q)}</b></p><div class="qaw"><textarea lang="de" rows="5" data-q="${i}" aria-label="Odpowiedź ${i+1}">${esc(B().d[key+':'+i]||'')}</textarea>
      ${a?`<div class="model" data-a hidden><small class="muted">Jak bym odpowiedział:</small><p>${esc(a)}</p></div>`:''}</div>${a?`<label class="check" data-a hidden><input type="checkbox" data-c><span>Moja odpowiedź ma to samo</span></label>`:''}</div>`).join('')+
    (p.qs.some(q=>q[1])?'<button class="btn primary" id="show">Pokaż wzorcowe odpowiedzi (jak bym odpowiedział)</button> <button class="btn" id="rate" hidden>Zapisz wynik</button>'
      :'<p class="muted">Dla tego nagrania nie mam wzoru. Po odsłuchaniu porównaj odpowiedzi ze swoimi notatkami albo wklej je do sprawdzenia.</p>')+
    `<div class="row"><button class="btn" id="send">Skopiuj odpowiedzi do sprawdzenia</button>${x.builtin?'':'<button class="btn" id="del">Usuń nagranie</button>'}</div>`;
  $$('[data-q]').forEach(t=>t.oninput=()=>{ B().d[key+':'+t.dataset.q]=t.value; save(); });
  $('#preset').onchange=async e=>{ x.preset=e.target.value; await idbDo('readwrite',s=>s.put(x)); recView(lv,id); };
  const sh=$('#show'); if(sh) sh.onclick=()=>{ $$('[data-a]').forEach(e=>e.hidden=false); sh.hidden=true; $('#rate').hidden=false; };
  const rt=$('#rate'); if(rt) rt.onclick=()=>{ const n=$$('[data-c]').filter(c=>c.checked).length; mark(key,n,$$('[data-c]').length); track(p.qs.length); toast(`Zapisane: ${n}/${$$('[data-c]').length}`); };
  $('#send').onclick=()=>copy('Sprawdź moje odpowiedzi do słuchania z egzaminu SGH. Popraw błędy i oceń.\n\n'+p.qs.map(([q],i)=>`${i+1}. ${q}\n${$$('[data-q]')[i].value}`).join('\n\n'));
  const dl=$('#del'); if(dl) dl.onclick=async()=>{ if(!confirm('Usunąć to nagranie z urządzenia?')) return; await idbDo('readwrite',s=>s.delete(x.id)); location.hash='#/'+b+'/nagr'; };
}

/* streszczenie = relacja z tekstu („autor informuje, wspomina, omawia”), a nie skrócona wersja */
const scheme=()=>`<details class="card"><summary><b>Jak streszczać: relacjonuj, nie skracaj</b></summary>
  <p class="muted">Nie przepisujesz tekstu w krótszej wersji. Piszesz po kolei, co autor mówi.</p>
  <ol class="scheme"><li><b>Wstęp:</b> Der Text, der von … geschrieben wurde, mit dem Titel „…“, auf der Seite … handelt von …</li>
  <li><b>Zunächst</b> informiert der Autor uns über …</li>
  <li><b>Dann</b> bespricht der Autor … · <b>Außerdem</b> erwähnt er, dass …</li>
  <li><b>Zum Schluss</b> werden wir informiert, dass …</li></ol>
  <p class="muted">Czasowniki: informieren über · erwähnen · besprechen · beschreiben · nennen · betonen · hinweisen auf · zu dem Schluss kommen</p></details>`;

/* ---------- tryb SGH: start i trzy części egzaminu ---------- */
const sum=a=>a.reduce((n,[,p])=>n+p,0);
const sghLv=()=>E.formats[S.sghLv]?S.sghLv:'lic';
const ptile=(href,t,d,pts)=>`<a class="tile ptile" href="${href}">${tileIcon(href)}<div><h3>${t}</h3><p>${d}</p></div><span class="pts">${pts} pkt</span></a>`;
function sghHome(){
  const lv=sghLv(), f=E.formats[lv], b=`biznes/${lv}`;
  const table=(t,rows)=>`<h2>${t}</h2><table><tbody>${rows.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p} pkt</td></tr>`).join('')}</tbody></table>`;
  const parts=[['ustna','Część ustna',sum(f.oral),lv==='lic'?'Autoprezentacja · tekst prasowy · temat':'Autoprezentacja · pytanie problemowe · tłumaczenie'],
    ['pisemna','Część pisemna',sum(f.written.slice(1)),'Luki · streszczenie · pismo'],
    ['slucha','Słuchanie',f.written[0][1],'Nagranie i pytania, nagrania z egzaminów']];
  /* ten sam układ co zwykły start: jedna karta „Dziś”, trzy skróty, potem listy */
  const day=[['luki','Luki w tekście'],['tematy','Temat ustny'],['sluch','Słuchanie'],['stresz','Streszczenie'],['auto','Autoprezentacja'],['pisma','Pismo'],lv==='lic'?['prasa','Tekst prasowy']:['tlum','Tłumaczenie']];
  const [page,name]=day[Math.floor(Date.parse(today())/DAY)%day.length], due=dueWords().length;
  view.innerHTML=`<section class="card today"><small>${esc(f.name)}</small><h1>Dziś</h1><p>${name}</p><a class="btn primary big" href="#/${b}/${page}">Zaczynamy</a><p class="muted">codziennie inna część egzaminu</p>${scene()}</section>
    <nav class="tiles3" aria-label="Skróty">
      <a class="tile" href="#/${b}/proba">${svgIc('timer')}<b>Próbny</b><span>egzamin pisemny</span></a>
      <a class="tile" href="#/fiszki/due">${svgIc('cards')}<b>Powtórki</b><span>${due?due+' czeka':'nic zaległego'}</span></a>
      <a class="tile" href="#/${b}/slownik">${svgIc('chat')}<b>Tematy</b><span>słówka</span></a>
    </nav>
    <div class="list">${parts.map(([r,t,pts,d])=>ptile('#/'+r,t,esc(d),pts)).join('')}</div>
    <h2 class="sec">Powtórka</h2>`+
    grid(tile('#/slowka','Słówka','Ta sama baza co w ogólnym niemieckim')+tile(`#/${b}/slownik`,'Słówka z tematów','Lista z kart tematów ustnych')+(lv==='mgr'?
      tile(`#/${b}/slowka`,'Słówka magisterskie','Fiszki z przykładami')+tile(`#/${b}/zdania`,'Zdania z lukami',M.sentences.length+' zdań')+
      tile(`#/${b}/czasowniki`,'Czasowniki','Odmiana i rekcja')+tile(`#/${b}/tabele`,'Tabele','Gramatyka w pigułce')+
      tile(`#/${b}/teksty`,'Teksty z pliku','Wczytaj własne teksty z lukami'):''))+
    `<details class="card"><summary>Jak wygląda egzamin</summary><p>${esc(f.note)}</p>${table('Pisemny',f.written)}${table('Ustny',f.oral)}<p class="muted">Według <a href="${E.source}" target="_blank" rel="noopener">zasad SGH na 2025/26</a>. Przed egzaminem sprawdź aktualne.</p></details><button class="btn wide" id="modeback">Wróć do niemieckiego codziennego</button>`;
}
function sghPart(kind){
  const lv=sghLv(), f=E.formats[lv], b=`biznes/${lv}`;
  const T={
    ustna:['Część ustna',`${sum(f.oral)} pkt. Autoprezentacja, omówienie tekstu i temat z programu.`,
      lv==='lic'?[[`${b}/auto`,'Autoprezentacja','Ułóż swoją i przećwicz',f.oral[0][1]],[`${b}/prasa`,'Tekst prasowy','Przeczytaj niemiecki tekst, zrelacjonuj go i omów',f.oral[1][1]],[`${b}/tematy`,'Temat z programu',E.topics.length+' tematów gospodarczych, na egzaminie losujesz jeden z dwóch',f.oral[2][1]]]
      :[[`${b}/auto`,'Autoprezentacja','Ułóż swoją i przećwicz',f.oral[0][1]],[`${b}/tematy`,'Pytania problemowe',E.topics.length+' tematów gospodarczych',f.oral[1][1]],[`${b}/tlum`,'Tłumaczenie','Z polskiego, ok. 120 słów',f.oral[2][1]]]],
    pisemna:['Część pisemna',`${sum(f.written.slice(1))} pkt. Luki, streszczenie i pismo.`,
      [[`${b}/luki`,'Luki w tekście','10 luk, 15 słów do wyboru',f.written[1][1]],[`${b}/stresz`,'Streszczenie','Polski artykuł, niemiecki tekst',f.written[2][1]],[`${b}/pisma`,'Pisma','Anfrage, Mängelrüge, Angebot i odpowiedzi',f.written[3][1]]]],
    slucha:['Słuchanie',`${f.written[0][1]} pkt. Jedno nagranie z radia i pytania.`,
      [[`${b}/sluch`,'Zadania ze słuchania','Nagranie i pytania',f.written[0][1]],[`${b}/nagr`,'Nagrania z egzaminów',E.recFiles.length+' nagrań z pytaniami oraz Twoje własne mp3',f.written[0][1]]]]
  }[kind];
  view.innerHTML=head(T[0],T[1],'sghstart')+`<div class="list">${T[2].map(([h,t,d,p])=>ptile('#/'+h,t,d,p)).join('')}</div>`+
    (kind==='pisemna'?`<a class="btn primary wide" href="#/${b}/proba">Próbny egzamin pisemny</a>`:'');
}
ROUTES.sghstart=sghHome; ROUTES.ustna=()=>sghPart('ustna'); ROUTES.pisemna=()=>sghPart('pisemna'); ROUTES.slucha=()=>sghPart('slucha');
/* „wróć” z podstrony egzaminu prowadzi do właściwej części, nie do starego spisu */
const PART_OF={auto:'ustna',prasa:'ustna',tematy:'ustna',tlum:'ustna',sluch:'slucha',nagr:'slucha',slownik:'sghstart',slowka:'sghstart',zdania:'sghstart',czasowniki:'sghstart',tabele:'sghstart',teksty:'sghstart'};
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a.back');
  if(!a||S.mode!=='sgh'||!/^#\/biznes\/(lic|mgr)$/.test(a.getAttribute('href'))) return;
  e.preventDefault(); location.hash='#/'+(PART_OF[location.hash.split('/')[3]]||'pisemna'); },true);

const PAGES={slownik:topicWords,nagr:recView,luki:gapsView,sluch:listenView,stresz:summaryView,pisma:lettersView,auto:introView,tematy:topicsView,prasa:pressView,tlum:translView,proba:mockView,
  slowka:mgrWords,zdania:mgrSentences,czasowniki:mgrVerbs,tabele:mgrTables,teksty:(lv,id)=>mgrTexts(id)};
ROUTES.biznes=(lv,page,...rest)=>{
  if(S.mode==='sgh' && (!E.formats[lv]||!PAGES[page])){ if(E.formats[lv]) S.sghLv=lv; return location.replace('#/sghstart'); }
  if(!E.formats[lv]) return hub();
  if(!PAGES[page]) return level(lv);
  PAGES[page](lv,...rest);
};
})();
