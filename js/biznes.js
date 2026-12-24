'use strict';
/* ================= NIEMIECKI BIZNESOWY I EGZAMINY SGH ================= */
(()=>{
const E=window.EXAM, M=window.MGR;
const LT_KEY='bergdeutsch.teksty';  // teksty wczytane z pliku zostają tylko na tym urządzeniu
const imported=()=>{ try{ return JSON.parse(localStorage.getItem(LT_KEY))||[]; }catch(e){ return []; } };
const B=()=>(S.biz ||= {d:{},ok:{},intro:{}});
/* @@OG: lv='og' = część ogólna (Artykuły); te same widoki, inne teksty. Znacznik og:1 nadaje data/artykuly.js i import */
const dla=(lv,k)=>E[k].filter(x=>lv==='og'?x.og:!x.og);
const dom=lv=>lv==='og'?'artykuly':`biznes/${lv}`, wroc=(lv,k)=>lv==='og'?'artykuly':`biznes/${lv}/${k}`;
const words=t=>(t.trim().match(/\S+/g)||[]).length;
const mark=(key,pts,max)=>{ B().ok[key]=[pts,max]; save(); };
/* skąd jest materiał: z prawdziwych materiałów czy wygenerowany na ich wzór */
const lab=x=>x&&x.og?'':x&&x.own?'<em class="tag real">Własne</em> ':x&&x.real?'<em class="tag real">Z materiałów</em> ':x&&x.src?`<em class="tag gen">Na podstawie ${x.src}</em> `:'<em class="tag gen">Wygenerowane</em> ';
const list=(items,base)=>shuffle(items).map(x=>tile(`#/${base}/${x.id}`,esc(x.title),lab(x)+(x.d||''))).join('');
// @@BIZ-RANDOM: losowanie bez powtórek: worek z id na każdy rodzaj, nowy dopiero po wyczerpaniu starego
const POOL={luki:lv=>dla(lv,'gaps'),sluch:lv=>dla(lv,'listening'),nagr:()=>E.recFiles,stresz:lv=>dla(lv,'summaries'),pisma:lv=>drawLetters(lv),tematy:()=>E.topics,prasa:lv=>[...dla(lv,'press'),...dla(lv,'listening')],tlum:lv=>dla(lv,'translations')};
const mixKinds=lv=>['luki','sluch','nagr','stresz','pisma','tematy',lv==='lic'?'prasa':'tlum'];
function pull(key,ids){
  const bags=(B().bag ||= {}); let bag=(bags[key]||[]).filter(x=>ids.includes(x));
  if(!bag.length){ bag=shuffle(ids); if(bag.length>1&&bag[bag.length-1]===(B().last||{})[key]) bag.unshift(bag.pop()); }
  const id=bag.pop(); bags[key]=bag; (B().last ||= {})[key]=id; save(); return id;
}
let viaMix=false;
const drawOne=(lv,kind)=>{ const id=pull(lv+kind,POOL[kind](lv).map(x=>x.id));
  return `biznes/${lv}/${kind}/${id}`+(kind==='pisma'?'/'+Math.floor(Math.random()*letters(lv).find(l=>l.id===id).tasks.length):''); };
const grid=html=>`<div class="list">${html}</div>`;
const speakAll=(text,slow)=>{ const k=vnorm(text); if(typeof VOICE_HASH!=='undefined'&&VOICE_HASH.has(vhash(k))) return speak(k,slow);
  speakSeq(text.match(/[^.!?]+[.!?]*/g)||[text],slow); };

/* pole na dłuższy tekst: zapisuje szkic, liczy słowa, pozwala wkleić do sprawdzenia */
const draftBox=(key,label)=>`<textarea id="draft" lang="de" rows="10" aria-label="${label}" placeholder="${label}">${esc(B().d[key]||'')}</textarea>
  <div class="row"><span class="muted" id="count"></span>${SR?'<button class="btn" id="mic">Podyktuj</button>':''}<button class="btn" id="send">Skopiuj do sprawdzenia</button></div>`;
function bindDraft(key,task){
  const t=$('#draft'); const upd=()=>{ $('#count').textContent='Słów: '+words(t.value); };
  t.oninput=()=>{ B().d[key]=t.value; save(); upd(); }; upd();
  const m=$('#mic'); if(m) m.onclick=()=>listen(x=>{ t.value=(t.value?t.value+' ':'')+x; t.oninput(); },{dlugo:true});
  $('#send').onclick=()=>{ if(!t.value.trim()) return toast('Najpierw coś napisz.');
    copy(`Sprawdź mój tekst${S.mode==='sgh'?' jak na egzaminie z niemieckiego biznesowego na SGH':' po niemiecku'}. Popraw błędy, krótko je wyjaśnij i oceń.\n\nZadanie: ${task}\n\nMój tekst:\n${t.value}`); };
}
/* wzór odsłaniany na żądanie razem z listą do samooceny */
const reveal=(model,checks)=>`<button class="btn primary" id="show">Pokaż wzór</button>
  <div id="key" hidden><div class="card"><h2>Przykładowa odpowiedź</h2><p style="white-space:pre-line">${esc(model)}</p></div>
  <div class="card"><h2>Czy masz to w swoim tekście?</h2>${checks.map((c,i)=>`<label class="check"><input type="checkbox" data-c="${i}"><span>${esc(c)}</span></label>`).join('')}</div></div>`;
function bindReveal(okKey){
  $('#show').onclick=()=>{ $('#key').hidden=false; $('#show').hidden=true; };
}

/* ---------- strony główne ---------- */
function hub(){
  view.innerHTML=head('SGH i biznes','Niemiecki biznesowy i egzaminy.')+
  grid(tile('#/biznes/lic','Egzamin licencjacki','Słuchanie, luki, streszczenie, pisma, ustny')+
    tile('#/biznes/mgr','Egzamin magisterski','To samo plus słówka, tabele i tłumaczenia'));
}
function level(lv){
  const f=E.formats[lv], b=`biznes/${lv}`;
  const table=(t,rows)=>`<h2>${t}</h2><table><tbody>${rows.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p} pkt</td></tr>`).join('')}</tbody></table>`;
  let html=head(f.name,f.note,'biznes')+
    `<details class="card"><summary>Jak wygląda egzamin</summary>${table('Pisemny',f.written)}${table('Ustny',f.oral)}<p class="muted">Według <a href="${E.source}" target="_blank" rel="noopener">zasad SGH na 2025/26</a>. Przed egzaminem sprawdź aktualne.</p></details>`+
    `<a class="btn primary wide" href="#/${b}/proba">Próbny egzamin pisemny</a><h2>Część pisemna</h2>`+
    grid(tile(`#/${b}/sluch`,'Słuchanie','Nagranie i pytania')+tile(`#/${b}/nagr`,'Nagrania z egzaminów','Nagrania od lektorki i własne mp3')+tile(`#/${b}/luki`,'Luki w tekście','10 luk, 15 słów')+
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
  const b=dom(lv), g=E.gaps.find(x=>x.id===id);
  if(!g){ view.innerHTML=head('Luki w tekście','Na egzaminie tekst jest dłuższy (ok. 300–400 słów).',b)+grid(list(dla(lv,'gaps'),b+'/luki')); return; }
  view.innerHTML=head(esc(g.title),lab(g)+'Dotknij słowa, żeby wpisać je w zaznaczoną lukę.',wroc(lv,'luki'))+'<div class="card" id="gbox"></div><div id="res"></div>';
  gapText($('#gbox'),parseGap(g),(n,m)=>{ mark('g:'+g.id,n,m); $('#res').innerHTML=`<p class="note">Wynik: ${n} z ${m}.</p>`; });
}

/* ---------- słuchanie ---------- */
function listenView(lv,id){
  const b=dom(lv), x=E.listening.find(l=>l.id===id);
  if(!x){ view.innerHTML=head('Słuchanie','Posłuchaj, potem odpowiedz po niemiecku.',b)+grid(list(dla(lv,'listening'),b+'/sluch')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+'Na egzaminie odpowiadasz pełnymi zdaniami.',wroc(lv,'sluch'))+
    `<div class="card">${x.audio?`<audio id="aud" controls preload="none" src="${x.audio}"></audio><div class="row"><button class="btn" id="slow">Wolniej (×0,8)</button><button class="btn" id="norm">Normalnie</button></div>`
      :'<div class="row"><button class="btn primary" id="play">▶ Odtwórz</button><button class="btn" id="slow">Wolno</button><button class="btn" id="stop">Stop</button></div>'}
    <details><summary>Pokaż tekst nagrania</summary><p>${tap(x.text)}</p></details></div>`+
    x.qs.map(([q,a],i)=>`<div class="card"><p><b>${i+1}. ${esc(q)}</b></p><textarea lang="de" rows="2" aria-label="Odpowiedź ${i+1}"></textarea><p class="model" data-a hidden>${esc(a)}</p>
      <label class="check" data-a hidden><input type="checkbox" data-c><span>Moja odpowiedź ma to samo</span></label></div>`).join('')+
    '<button class="btn primary" id="show">Sprawdź odpowiedzi</button>';
  if(x.audio){ const a=$('#aud'); $('#slow').onclick=()=>{ a.playbackRate=0.8; a.play(); }; $('#norm').onclick=()=>{ a.playbackRate=1; a.play(); }; }
  else { $('#play').onclick=()=>speakAll(x.text); $('#slow').onclick=()=>speakAll(x.text,true); $('#stop').onclick=()=>stopSpeak(); }
  $('#show').onclick=()=>{ $$('[data-a]').forEach(e=>e.hidden=false); $('#show').hidden=true; };
}

/* ---------- streszczenie ---------- */
const sumTask=x=>`Streść po niemiecku ten artykuł (ok. 180 słów własnego tekstu): ${x.pl}`;
function summaryView(lv,id){
  const b=dom(lv), x=E.summaries.find(s=>s.id===id);
  if(!x){ view.innerHTML=head('Streszczenie','Relacjonujesz, co pisze autor. Artykuły są krótsze niż na egzaminie (tam ok. 500 słów).',b)+grid(list(dla(lv,'summaries'),b+'/stresz')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+(lv==='og'?'Napisz kilka zdań po niemiecku, własnymi słowami.':lv==='lic'?'Napisz ok. 180 słów po niemiecku.':'Napisz co najmniej 200 słów po niemiecku.'),wroc(lv,'stresz'))+
    `<div class="card"><p style="white-space:pre-line">${esc(x.pl)}</p></div>
    ${scheme()}`+
    draftBox('s:'+x.id,'Twoje streszczenie')+reveal(x.model,x.points);
  bindDraft('s:'+x.id,sumTask(x)); bindReveal('s:'+x.id);
}

/* ---------- pisma ---------- */
// licencjat: na egzaminie jest jedno z trzech pism; odpowiedzi tylko do poćwiczenia, Lieferverzug wyłącznie na magisterce
const LIC_PISMA=['anfrage','angebot','maengel'];
const drawLetters=lv=>lv==='lic'?letters(lv).filter(l=>LIC_PISMA.includes(l.id)):letters(lv);
const letters=lv=>[...E.letters.filter(l=>lv==='mgr'||l.id!=='verzug'), ...(lv==='mgr'?Object.entries(M.letters).map(([id,l])=>({id,title:l.title,context:l.context,structure:l.structure,phrases:l.vocab.map(v=>[v.de,v.pl]),model:l.example_de,tasks:l.tasks})):[])];
const CHECKS=['Temat (Betreff) i powitanie','Wszystkie informacje z polecenia','Forma Sie / Ihnen wielką literą','Po przecinku w powitaniu mała litera','Zakończenie: Mit freundlichen Grüßen'];
function lettersView(lv,id,n){
  const b=`biznes/${lv}`, l=letters(lv).find(x=>x.id===id);
  if(!l){
    const t=x=>tile(`#/${b}/pisma/${x.id}`,esc(x.title),lab(x)), ex=drawLetters(lv), inne=letters(lv).filter(x=>!ex.includes(x));
    view.innerHTML=head('Pisma',lv==='lic'?'Na egzaminie jest jedno z tych trzech pism.':'Wzór, zwroty i zadania do każdego typu.',b)+grid(ex.map(t).join(''))+
      (inne.length?'<h2>Dodatkowo do poćwiczenia</h2>'+grid(inne.map(t).join('')):''); return; }
  const k=Math.min(+n||0,l.tasks.length-1), key=`l:${l.id}:${k}`;
  view.innerHTML=head(esc(l.title),(l.src?lab(l):'')+(l.context?esc(l.context):''),b+'/pisma')+
    (l.info?`<details class="card"><summary>Informacje</summary><ul style="padding-left:20px">${l.info.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details>`:'')+
    `<details class="card"><summary>Budowa pisma</summary><ol style="padding-left:20px">${l.structure.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
    <details class="card"><summary>Zwroty (${l.phrases.filter(x=>x[1]).length})</summary><ul class="words">${l.phrases.map(([de,pl])=>pl?`<li><div><div><b>${esc(de)}</b><small>${esc(pl)}</small></div></div></li>`:`<li class="phgroup"><h2>${esc(de)}</h2></li>`).join('')}</ul></details>
    ${l.words?`<details class="card"><summary>Słówka (${l.words.length})</summary><ul class="words">${l.words.map(([de,pl])=>`<li><div><div><b>${esc(de)}</b><small>${esc(pl)}</small></div></div></li>`).join('')}</ul></details>`:''}
    ${l.examples?`<details class="card"><summary>Przykłady (${l.examples.length})</summary>${l.examples.map(([t,x])=>`<details><summary>${esc(t)}</summary><p lang="de" style="white-space:pre-line">${esc(x)}</p></details>`).join('')}</details>`:''}
    ${l.drill?`<details class="card"><summary>Przetłumacz (${l.drill.length})</summary>${l.drill.map(([pl,de])=>`<details><summary>${esc(pl)}</summary><p lang="de">${esc(de)}</p></details>`).join('')}</details>`:''}
    <div class="seg">${l.tasks.map((t,i)=>`<button data-t="${i}" class="${i===k?'on':''}">Zadanie ${i+1}</button>`).join('')}</div>
    <p class="note">${esc(l.tasks[k])}</p>`+draftBox(key,'Twoje pismo')+reveal(l.model,CHECKS);
  $$('[data-t]').forEach(x=>x.onclick=()=>location.replace(`#/${b}/pisma/${id}/${x.dataset.t}`));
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
    `<button class="btn primary wide" id="draw">Wylosuj dwa tematy</button><div id="drawn"></div><h2>Wszystkie</h2>`+grid(list(E.topics,b+'/tematy'));
    $('#draw').onclick=()=>{ $('#drawn').innerHTML=grid(list(shuffle(E.topics).slice(0,2),b+'/tematy','t:')); }; return; }
  const q=t.q[Math.floor(Math.random()*t.q.length)];
  view.innerHTML=head(esc(t.title),'Mów ok. 2 minut, zanim zajrzysz do wzoru.',b+'/tematy')+oralBox(q,'t:'+t.id)+
    `<details class="card"><summary>Słówka do tematu</summary><ul>${t.words.map(([de,pl])=>`<li><b>${esc(de)}</b> – ${esc(pl)}</li>`).join('')}</ul></details>`+
    reveal(t.model,['Odpowiedź wprost na pytanie','Co najmniej trzy słowa z tematu','Przykład','Krótkie zakończenie']);
  bindDraft('t:'+t.id,'Odpowiedź ustna na pytanie: '+q); bindReveal('t:'+t.id);
}
function pressView(lv,id){
  const b=dom(lv), all=[...dla(lv,'press'),...dla(lv,'listening')], x=all.find(l=>l.id===id);
  if(!x){ view.innerHTML=head('Tekst prasowy','Przeczytaj, zrelacjonuj, co pisze autor, i powiedz, co o tym myślisz.',b)+grid(list(all,b+'/prasa')); return; }
  view.innerHTML=head(esc(x.title),lab(x)+'Najpierw przeczytaj, potem mów.',wroc(lv,'prasa'))+`<div class="card"><p>${tap(x.text)}</p></div>
    ${x.ask?`<div class="card"><h2>Pytania komisji</h2><ul>${x.ask.map(q=>`<li>${esc(q)} ${say(q)}</li>`).join('')}</ul></div>`:''}
    ${scheme()}<p class="muted">Potem opinia: Meiner Meinung nach … · Einerseits …, andererseits …</p>`+
    oralBox('Worum geht es im Text und wie ist Ihre Meinung dazu?','p:'+x.id);
  bindDraft('p:'+x.id,'Omów ustnie tekst i wyraź opinię: '+x.text);
}
function translView(lv,id){
  const b=dom(lv), x=E.translations.find(t=>t.id===id);
  if(!x){ view.innerHTML=head('Tłumaczenie','Na egzaminie ok. 120 słów, ustnie.',b)+grid(list(dla(lv,'translations'),b+'/tlum')); return; }
  view.innerHTML=head(esc(x.title),'Przetłumacz na niemiecki.',wroc(lv,'tlum'))+`<div class="card"><p>${esc(x.pl)}</p></div>`+draftBox('x:'+x.id,'Twoje tłumaczenie')+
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
    const rec=one(E.recFiles.filter(f=>recQs(f).every(q=>q[1]))), h={qs:recQs(rec)}, g=one(dla(lv,'gaps')), s=one(dla(lv,'summaries')), l=one(drawLetters(lv)), task=one(l.tasks), end=Date.now()+120*6e4;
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
    typed(box,`<p class="prompt">${esc(s.a)}<span class="gap">_____</span>${esc(s.b)}</p><p class="muted">${esc(s.pl)}</p>`,s.ok,end,null,s.pl);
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
    grid(all.map((t,k)=>tile('#/biznes/mgr/teksty/'+k,esc(t.title),'')).join(''));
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
  let all; try{ all=await idbDo('readonly',s=>s.getAll()); }catch(e){ view.innerHTML=head('Nagrania z egzaminów','',b)+'<p class="note">Ta przeglądarka nie pozwala zapisać plików na urządzeniu.</p>'; return; }
  const bi=E.recFiles.find(f=>f.id===id), x=bi?{id:bi.id,name:bi.title,preset:bi.preset,src:bi.src,qs:bi.qs,zr:bi.zr,builtin:true}:all.find(r=>r.id===+id);
  if(!x){
    view.innerHTML=head('Nagrania z egzaminów','Nazwy jak w plikach od lektorki. Możesz dodać własne mp3, zostaną tylko na tym urządzeniu.',b)+
      `<label class="btn primary wide">Dodaj nagrania<input type="file" id="file" accept="audio/*,.mp3" multiple hidden></label>`+
      grid(E.recFiles.map(f=>tile(`#/${b}/nagr/${f.id}`,esc(f.title),'<em class="tag real">Z materiałów</em> '+esc(f.opis))).join('')+all.map(r=>tile(`#/${b}/nagr/${r.id}`,esc(r.name.replace(/\.[^.]+$/,'')),esc(E.recQs.find(p=>p.id===r.preset).title))).join(''))+
      '<p class="muted">'+esc(E.recSource)+'</p>';
    $('#file').onchange=async e=>{ for(const f of e.target.files) await idbDo('readwrite',s=>s.add({name:f.name,blob:f,preset:presetFor(f.name)}));
      toast('Dodano: '+e.target.files.length); recView(lv); };
    return;
  }
  const p=x.qs?{qs:x.qs}:E.recQs.find(q=>q.id===x.preset), url=x.builtin?x.src:URL.createObjectURL(x.blob), key='r:'+x.id;
  view.innerHTML=head(esc(x.name.replace(/\.[^.]+$/,'')),'Na egzaminie słuchasz dwa razy i odpowiadasz pełnymi zdaniami.',b+'/nagr')+
    `<div class="card"><audio controls src="${url}" id="rec"></audio><div class="row"><button class="btn" id="cof">10 s wstecz</button><button class="btn" id="wol" aria-pressed="false">Wolniej</button></div>
      ${x.builtin?`<p class="muted">${esc(x.zr||E.recSource)}</p>`:''}<label class="muted" ${x.builtin?'hidden':''}>Pytania: <select id="preset">${E.recQs.map(q=>`<option value="${q.id}" ${q.id===x.preset?'selected':''}>${esc(q.title)}</option>`).join('')}</select></label></div>`+
    p.qs.map(([q,a],i)=>`<div class="card qacard"><p><b>${i+1}. ${esc(q)}</b></p><div class="qaw"><textarea lang="de" rows="5" data-q="${i}" aria-label="Odpowiedź ${i+1}">${esc(B().d[key+':'+i]||'')}</textarea>
      ${a?`<div class="model" data-a hidden><small class="muted">Jak bym odpowiedział:</small><p>${esc(a)}</p></div>`:''}</div>${a?`<label class="check" data-a hidden><input type="checkbox" data-c><span>Moja odpowiedź ma to samo</span></label>`:''}</div>`).join('')+
    (p.qs.some(q=>q[1])?'<button class="btn primary" id="show">Pokaż wzorcowe odpowiedzi (jak bym odpowiedział)</button>'
      :'<p class="muted">Dla tego nagrania nie mam wzoru. Po odsłuchaniu porównaj odpowiedzi ze swoimi notatkami albo wklej je do sprawdzenia.</p>')+
    `<div class="row"><button class="btn" id="send">Skopiuj odpowiedzi do sprawdzenia</button>${x.builtin?'':'<button class="btn" id="del">Usuń nagranie</button>'}</div>`;
  const au=$('#rec'); $('#cof').onclick=()=>au.currentTime=Math.max(0,au.currentTime-10);
  $('#wol').onclick=e=>{ const w=au.playbackRate===1; au.playbackRate=au.defaultPlaybackRate=w?.8:1; e.target.textContent=w?'Normalne tempo':'Wolniej'; e.target.setAttribute('aria-pressed',w); };
  $$('[data-q]').forEach(t=>t.oninput=()=>{ B().d[key+':'+t.dataset.q]=t.value; save(); });
  $('#preset').onchange=async e=>{ x.preset=e.target.value; await idbDo('readwrite',s=>s.put(x)); recView(lv,id); };
  const sh=$('#show'); if(sh) sh.onclick=()=>{ $$('[data-a]').forEach(e=>e.hidden=false); sh.hidden=true; };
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
const ptile=(href,t,d)=>`<a class="tile ptile" href="${href}">${tileIcon(href)}<div><h3>${t}</h3><p>${d}</p></div></a>`;
function sghHome(){
  const lv=sghLv(), f=E.formats[lv], b=`biznes/${lv}`;
  const table=(t,rows)=>`<h2>${t}</h2><table><tbody>${rows.map(([n,p])=>`<tr><td>${esc(n)}</td><td>${p} pkt</td></tr>`).join('')}</tbody></table>`;
  const parts=[['ustna','Część ustna',lv==='lic'?'Autoprezentacja · tekst prasowy · temat':'Autoprezentacja · pytanie problemowe · tłumaczenie'],
    ['pisemna','Część pisemna','Luki · streszczenie · pismo'],
    ['slucha','Słuchanie','Nagranie i pytania, nagrania z egzaminów']];
  /* sam tytuł i spis: bez planu, celu i serii */
  view.innerHTML=`<header class="ph"><h1>${esc(f.name)}</h1><p>Niemiecki biznesowy, egzamin SGH</p></header>
    <a class="btn primary wide losuj" href="#/${b}/losuj">${svgIc('repeat')}Losowe ćwiczenie</a>
    <h2 class="sec">Egzamin</h2><div class="list">${parts.map(([r,t,d])=>ptile('#/'+r,t,esc(d))).join('')}</div>
    <h2 class="sec">Materiał</h2>`+
    grid(tile('#/slowka','Słówka biznesowe','Fiszki i powtórki')+tile(`#/${b}/slownik`,'Słówka z tematów','Lista z kart tematów ustnych')+tile('#/gramatyka','Gramatyka','Zasady i zadania do każdego działu')+(lv==='mgr'?
      tile(`#/${b}/slowka`,'Słówka magisterskie','Fiszki z przykładami')+tile(`#/${b}/zdania`,'Zdania z lukami',M.sentences.length+' zdań')+
      tile(`#/${b}/czasowniki`,'Czasowniki','Odmiana i rekcja')+tile(`#/${b}/tabele`,'Tabele','Gramatyka w pigułce')+
      tile(`#/${b}/teksty`,'Teksty z pliku','Wczytaj własne teksty z lukami'):''))+
    `<details class="card"><summary>Jak wygląda egzamin</summary><p>${esc(f.note)}</p>${table('Pisemny',f.written)}${table('Ustny',f.oral)}<p class="muted">Według <a href="${E.source}" target="_blank" rel="noopener">zasad SGH na 2025/26</a>. Przed egzaminem sprawdź aktualne.</p></details><button class="btn wide" id="modeback">Wróć do niemieckiego codziennego</button>`;
}
/* kategoria otwiera listę przykładów; losowanie jest przyciskiem na tej liście, nigdy od razu po wejściu */
function sghCzesci(){
  const lv=sghLv(), b=`biznes/${lv}`, r=(k,t,d)=>[`${b}/${k}`,t,d];
  return {
    ustna:['Część ustna','Wybierz rodzaj, potem konkretny przykład.',
      [[`${b}/auto`,'Autoprezentacja','Ułóż swoją i przećwicz'],...(lv==='lic'?[r('prasa','Tekst prasowy','Przeczytaj, zrelacjonuj i omów')]:[]),r('tematy',lv==='lic'?'Temat z programu':'Pytanie problemowe',E.topics.length+' tematów gospodarczych'),...(lv==='mgr'?[r('tlum','Tłumaczenie','Z polskiego na niemiecki')]:[])]],
    pisemna:['Część pisemna','Wybierz rodzaj, potem konkretny przykład.',
      [r('luki','Luki w tekście','10 luk, 15 słów do wyboru'),r('stresz','Streszczenie','Polski artykuł, niemiecki tekst'),r('pisma','Pisma',lv==='lic'?'Anfrage, Angebot i Mängelrüge':'Anfrage, Angebot, Mängelrüge, Lieferverzug i inne'),[`${b}/proba`,'Próbny egzamin','Całość na czas, jeśli masz ochotę']]],
    slucha:['Słuchanie','Wybierz rodzaj, potem konkretny przykład.',
      [r('sluch','Zadania ze słuchania','Nagranie i pytania'),[`${b}/nagr`,'Nagrania z egzaminów',E.recFiles.length+' nagrań z pytaniami i Twoje własne mp3'],['radio','Radio','Krótkie audycje Deutschlandfunk']]]
  };
}
const czescLista=T=>`<div class="list">${T[2].map(([h,t,d])=>ptile('#/'+h,t,d)).join('')}</div>`;
function sghPart(kind){ const T=sghCzesci()[kind]; view.innerHTML=head(T[0],T[1],'egzamin')+czescLista(T); }
/* @@EGZAMIN: zakładka z wszystkimi zadaniami egzaminu, w trzech częściach */
function sghEgzamin(){ view.innerHTML=head('Egzamin',esc(E.formats[sghLv()].name)+': wybierz zadanie.')+Object.values(sghCzesci()).map(T=>`<h2 class="sec">${T[0]}</h2>`+czescLista(T)).join(''); }
/* @@ARTICLES: Artykuły w części ogólnej: czytanie z dotykaniem słów, słuchanie, pytania z odpowiedziami */
const ART_GRUPY=[['Góry i pogoda',/berg|ski|wander|wetter|winter|alp|hütte|seilbahn|gór/i],['W drodze',/bus|bahn|zug|züge|zugs|park|rad|brücke|straße|\bE-Bike|elektrobus/i],['Miasto i ludzie',/./]];
const ART_IK={'Góry i pogoda':'mount','W drodze':'bus','Miasto i ludzie':'people'};
const grupaArt=x=>ART_GRUPY.find(([,rx])=>rx.test(x.title))[0], artyk=()=>[...dla('og','press'),...dla('og','listening')], otwarteArt=new Set();
function artykul(id){
  const x=artyk().find(l=>l.id===id); if(!x) return location.replace('#/artykuly');
  const n=artyk().filter(a=>a.id!==x.id), nast=n.find(a=>!S.art?.[a.id]&&grupaArt(a)===grupaArt(x))||n.find(a=>!S.art?.[a.id])||n[0];
  view.innerHTML=head(esc(x.title),'Dotknij słowa, żeby zobaczyć znaczenie.','artykuly')+
    `<div class="row artr"><button class="btn" id="play">▶ Posłuchaj</button><button class="btn" id="slow">Wolniej</button><button class="btn" id="stop">Stop</button><button class="btn" id="schowaj" aria-pressed="false">Schowaj tekst</button></div>
    <article class="artt" id="tekst" lang="de">${(x.text.match(/[^.!?]+[.!?]+["“”]?\s*/g)||[x.text]).reduce((a,z,i)=>{ if(i%3===0) a.push(''); a[a.length-1]+=z; return a; },[]).map(p=>`<p>${tap(p.trim())}</p>`).join('')}</article>`+
    (x.qs?`<h2>Pytania</h2>${x.qs.map(([q,a],i)=>`<details class="card"><summary lang="de"><b>${i+1}. ${esc(q)}</b></summary><p class="model">${tap(a)} ${say(a)}</p></details>`).join('')}<p class="muted">Najpierw odpowiedz na głos, potem dotknij pytania.</p>`:'')+
    (x.ask?`<h2>Do rozmowy</h2><ul class="words">${x.ask.map(q=>`<li><div>${say(q)}<span>${tap(q)}</span></div></li>`).join('')}</ul>`:'')+
    `<button class="btn primary wide" id="gotowe">${S.art?.[x.id]?'Następny artykuł':'Przeczytane, następny'}</button>`;
  $('#play').onclick=()=>speakAll(x.text); $('#slow').onclick=()=>speakAll(x.text,true); $('#stop').onclick=()=>stopSpeak();
  $('#schowaj').onclick=e=>{ const h=$('#tekst').hidden=!$('#tekst').hidden; e.target.textContent=h?'Pokaż tekst':'Schowaj tekst'; e.target.setAttribute('aria-pressed',h); };
  $('#gotowe').onclick=()=>{ stopSpeak(); if(!S.art?.[x.id]){ (S.art ||= {})[x.id]=1; save(); track(5); } go('artykuly/czytaj/'+nast.id); };
}
function artykuly(){
  const a=artyk(), nowe=a.filter(x=>!S.art?.[x.id]), dz=(nowe.length?nowe:a)[new Date().getDate()%(nowe.length||a.length)], t=x=>tile('#/artykuly/czytaj/'+x.id,esc(x.title),(S.art?.[x.id]?'przeczytane · ':'')+(x.qs?'pytania: '+x.qs.length:'do rozmowy'));
  const zad=[['luki','gaps','Uzupełnij luki'],['stresz','summaries','Streść po niemiecku'],['tlum','translations','Przetłumacz na niemiecki']].flatMap(([k,e,n])=>dla('og',e).map(x=>tile(`#/artykuly/${k}/${x.id}`,esc(x.title),n)));
  view.innerHTML=head('Artykuły','Krótkie teksty do czytania i słuchania.','ucz')+lead('#/artykuly/czytaj/'+dz.id,'Artykuł na dziś',esc(dz.title),'Czytaj')+
    ART_GRUPY.map(([n])=>[n,a.filter(x=>grupaArt(x)===n)]).filter(([,l])=>l.length).map(([n,l])=>`<details class="card dgr" data-g="${n}" ${otwarteArt.has(n)?'open':''}>${grupa(ART_IK[n],n,ileCzego(l.length,['tekst','teksty','tekstów'])+(p=>p?` · przeczytane: ${p}`:'')(l.filter(x=>S.art?.[x.id]).length))}<div class="list">${l.map(t).join('')}</div></details>`).join('')+
    (zad.length?`<h2 class="menuh">Zadania z tekstem</h2>${grid(zad.join(''))}`:'');
  $$('.dgr').forEach(x=>x.ontoggle=()=>x.open?otwarteArt.add(x.dataset.g):otwarteArt.delete(x.dataset.g));
}
ROUTES.artykuly=(k,id)=>k==='czytaj'?artykul(id):{luki:gapsView,stresz:summaryView,tlum:translView}[k]&&id?({luki:gapsView,stresz:summaryView,tlum:translView}[k])('og',id):artykuly();
ROUTES.sghstart=sghHome; ROUTES.egzamin=()=>S.mode==='sgh'?sghEgzamin():location.replace('#/biznes'); ROUTES.ustna=()=>sghPart('ustna'); ROUTES.pisemna=()=>sghPart('pisemna'); ROUTES.slucha=()=>sghPart('slucha');
/* „wróć” z podstrony egzaminu prowadzi do właściwej części, nie do starego spisu */
const PART_OF={auto:'ustna',prasa:'ustna',tematy:'ustna',tlum:'ustna',sluch:'slucha',nagr:'slucha',slownik:'sghstart',slowka:'sghstart',zdania:'sghstart',czasowniki:'sghstart',tabele:'sghstart',teksty:'sghstart'};
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a.back');
  if(!a||S.mode!=='sgh'||!/^#\/biznes\/(lic|mgr)$/.test(a.getAttribute('href'))) return;
  e.preventDefault(); location.hash='#/'+(PART_OF[location.hash.split('/')[3]]||'pisemna'); },true);

const PAGES={slownik:topicWords,nagr:recView,luki:gapsView,sluch:listenView,stresz:summaryView,pisma:lettersView,auto:introView,tematy:topicsView,prasa:pressView,tlum:translView,proba:mockView,
  slowka:mgrWords,zdania:mgrSentences,czasowniki:mgrVerbs,tabele:mgrTables,teksty:(lv,id)=>mgrTexts(id)};
ROUTES.biznes=(lv,page,...rest)=>{
  if(S.mode==='sgh' && (!E.formats[lv]||!(PAGES[page]||page==='losuj'))){ if(E.formats[lv]) S.sghLv=lv; return location.replace('#/sghstart'); }
  if(!E.formats[lv]) return hub();
  if(page==='losuj'){ viaMix=true; const ks=mixKinds(lv); return location.replace('#/'+drawOne(lv,pull(lv+'mix',ks))); }
  if(!PAGES[page]) return level(lv);
  if(rest[0]==='losuj'&&POOL[page]) return location.replace('#/'+drawOne(lv,page));
  const mix=viaMix; viaMix=false;
  const after=()=>{ if(!POOL[page]||location.hash.split('/')[3]!==page) return;
    if(rest[0]) view.insertAdjacentHTML('beforeend',`<div class="row nextrow"><a class="btn" id="nextrand" href="#/biznes/${lv}/${mix?'losuj':page+'/losuj'}">Następny losowy</a><a class="btn" href="#/biznes/${lv}/${page}">Wszystkie</a></div>`);
    else view.querySelector('.ph').insertAdjacentHTML('afterend',`<a class="btn primary wide" href="#/biznes/${lv}/${page}/losuj">Losowy przykład</a>`); };
  Promise.resolve(PAGES[page](lv,...rest)).then(after);
};
})();
