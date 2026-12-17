'use strict';
/* ================= WYPRAWA: metry, szczyty, misje, odznaki, lawina ================= */
const PEAKS=[ // próg w metrach wspinaczki (punktach), nazwa, prawdziwa wysokość, pocztówka
 [0,'Vaduz',455,'Grüezi!','Dzień dobry (uprzejmie)'],
 [60,'Triesenberg',884,'Hoi zäme!','Cześć wszystkim!'],
 [160,'Gaflei',1483,'En Guete!','Smacznego!'],
 [320,'Malbun',1600,'Merci vielmal','Wielkie dzięki'],
 [550,'Sareiserjoch',2000,'Znüni','drugie śniadanie (około dziewiątej)'],
 [850,'Drei Schwestern',2053,'Zmorge','śniadanie'],
 [1250,'Augstenberg',2359,'Velo','rower'],
 [1750,'Naafkopf',2570,'lässig','super, fajnie'],
 [2350,'Vorder Grauspitz',2599,'Es bitzeli','troszeczkę'],
 [3100,'Piz Buin',3312,'Chuchichäschtli','szafka kuchenna (test wymowy)'],
 [4100,'Eiger',3967,'Gell?','prawda? co nie?'],
 [5500,'Matterhorn',4478,'Uf Wiederluege','do widzenia'],
 [7500,'Dufourspitze',4634,'Mir händ’s gschafft!','Udało nam się!']];

S.freeze ??= 1; S.frozen ||= {}; S.xpd ||= {}; S.st ||= {}; S.sound ??= true;
if(S.xp===undefined) S.xp=Object.values(S.days).reduce((a,b)=>a+b,0);
const peakIdx=(x=S.xp)=>PEAKS.reduce((a,p,i)=>x>=p[0]?i:a,0);
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- efekty ---------- */
let actx;
function beep(notes){ if(!S.sound) return; try{ actx ||= new (window.AudioContext||window.webkitAudioContext)(); actx.resume();
  notes.forEach((f,i)=>{const o=actx.createOscillator(), g=actx.createGain(), t=actx.currentTime+i*.08;
    o.frequency.value=f; g.gain.setValueAtTime(.08,t); g.gain.exponentialRampToValueAtTime(.001,t+.18); o.connect(g).connect(actx.destination); o.start(t); o.stop(t+.2);}); }catch(e){} }
const buzz=p=>navigator.userActivation?.hasBeenActive!==false && navigator.vibrate?.(p);
function confetti(n=60){ if(calm()) return; const box=document.createElement('div'); box.className='confetti';
  box.innerHTML=[...Array(n)].map(()=>`<i style="left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 60%);animation-delay:${Math.random()*.4}s;animation-duration:${1.4+Math.random()}s"></i>`).join('');
  document.body.append(box); setTimeout(()=>box.remove(),3000); }
function chip(text){ const c=document.createElement('div'); c.className='chipfly'; c.textContent=text; c.style.top=`calc(24% + ${$$('.chipfly').length*42}px)`; document.body.append(c); setTimeout(()=>c.remove(),1300); }
function modal(html){ $('.modal')?.remove(); const m=document.createElement('div'); m.className='modal'; m.innerHTML=`<div class="card center" role="dialog">${html}<button class="btn primary" data-close>Super</button></div>`;
  document.body.append(m); $('[data-close]',m).onclick=()=>m.remove(); $('[data-close]',m).focus(); confetti(); beep([523,659,784,1047]); buzz([40,60,40]); }

/* ---------- metry ---------- */
function climb(n){
  const before=peakIdx(); S.xp+=n; const d=today(); S.xpd[d]=(S.xpd[d]||0)+n; const after=peakIdx();
  if(after>before){ const p=PEAKS[after]; modal(`<div class="big">🏔️</div><h2>Zdobyte: ${p[1]} (${p[2]} m n.p.m.)</h2><p class="muted">Nowa pocztówka</p><p class="model">${esc(p[3])} ${say(p[3])}</p><p>${esc(p[4])}</p>`); }
  save();
}
const gameTrack=track;
track=function(n){
  const had=!!S.met[today()], h=new Date().getHours();
  if(h>=22) S.st.night=1; if(h<8) S.st.early=1;
  gameTrack(n); climb(n);
  if(!had && S.met[today()]){ confetti(); beep([392,523,659,784]); buzz(80);
    if(streak()%7===0 && S.freeze<2){ S.freeze++; chip('⛺ Nowe schronisko!'); save(); } }
  updateChrome();
};

/* ---------- kombo i niespodzianki ---------- */
let combo=0;
function answered(ok){
  if(!ok){ combo=0; beep([180]); return; }
  combo++; S.st.bestCombo=Math.max(S.st.bestCombo||0,combo);
  const q=day(); q.correct++; q.combo=Math.max(q.combo,combo);
  beep([520+Math.min(combo,12)*40]); buzz(15);
  const bonus=combo>=10?2:combo>=5?1:0;
  if(bonus) climb(bonus);
  if(combo>=3) chip(`×${combo}${bonus?` · +${bonus} m`:''}`);
  if(Math.random()<.05){ climb(15); setTimeout(()=>{chip('🚡 Kolejka górska! +15 m'); beep([660,880,1320]);},250); }
  checkMissions();
}

/* ---------- misje dnia ---------- */
const MISSIONS={correct:['Daj 20 dobrych odpowiedzi',20,'fiszki/due'],newW:['Poznaj 8 nowych słówek',8,'fiszki/new'],tr:['Przetłumacz 6 zdań',6,'tlumacz/mix'],
  dlg:['Zalicz 1 dialog',1,'dialogi'],combo:['Zrób kombo 8 z rzędu',8,'cwicz/rodzaj'],blitz:['Zagraj w Lawinę',1,'lawina']};
function day(){
  if(S.q?.d!==today()) S.q={d:today(),correct:0,newW:0,tr:0,dlg:0,combo:0,blitz:0,done:{},chest:false};
  return S.q;
}
function todays(){ // te same trzy przez cały dzień, inne następnego
  const n=Math.floor(Date.parse(today())/DAY), rest=['tr','dlg','combo','blitz'];
  const a=rest[n%4], b=rest[(n+1+n%3)%4];
  return [n%2?'correct':'newW', a, b===a?rest[(n+2)%4]:b];
}
function checkMissions(){
  const q=day();
  for(const k of todays()) if(!q.done[k] && q[k]>=MISSIONS[k][1]){ q.done[k]=1; climb(20); chip('✅ Misja zaliczona! +20 m'); }
  save();
}
function gev(k){ const q=day(); q[k]++; S.st[k]=(S.st[k]||0)+1; checkMissions(); }
const gameRate=rate;
rate=function(id,g,quiet){ const fresh=!S.srs[id]; gameRate(id,g,quiet); if(fresh) gev('newW'); };

function openChest(){
  const q=day(); if(q.chest || !todays().every(k=>q.done[k])) return;
  q.chest=true; S.st.chests=(S.st.chests||0)+1;
  const r=Math.random(); let text;
  if(r<.2 && S.freeze<2){ S.freeze++; text='<div class="big">⛺</div><h2>Schronisko!</h2><p>Uratuje serię, gdy opuścisz jeden dzień.</p>'; }
  else { const m=r>.92?150:30+Math.floor(Math.random()*40); text=`<div class="big">${m>100?'💎':'🎁'}</div><h2>${m>100?'Jackpot! ':''}+${m} m</h2>`; climb(m); }
  const s=SLANGS[Math.floor(Math.random()*SLANGS.length)];
  save(); modal(text+`<p class="muted">W skrzyni jeszcze zwrot:</p><p class="model">${esc(s.de)} ${say(s.de)}</p><p>${esc(s.pl)}</p>`); route();
}

/* ---------- schronisko ratuje serię ---------- */
function useShelter(){
  const miss=[]; const d=new Date();
  for(let i=0;i<3;i++){ d.setDate(d.getDate()-1); const k=today(d); if(S.met[k]) break; miss.push(k); }
  if(!miss.length || miss.length>2 || miss.length>S.freeze) return;
  d.setTime(Date.now()); d.setDate(d.getDate()-miss.length-1); if(!S.met[today(d)]) return;
  miss.forEach(k=>{S.met[k]=1; S.frozen[k]=1;}); S.freeze-=miss.length; save(); toast('⛺ Schronisko uratowało Twoją serię!');
}

/* ---------- odznaki ---------- */
const BADGES=[['👣','Pierwszy krok','zrób cel dzienny',()=>bestStreak()>=1],['🔥','Trzy dni','seria 3',()=>bestStreak()>=3],['📅','Tydzień','seria 7',()=>bestStreak()>=7],['🗓️','Dwa tygodnie','seria 14',()=>bestStreak()>=14],['👑','Miesiąc','seria 30',()=>bestStreak()>=30],
 ['🌱','Setka','100 słówek w obiegu',()=>Object.keys(S.srs).length>=100],['🌳','Pięćset','500 słówek w obiegu',()=>Object.keys(S.srs).length>=500],['🧠','Utrwalacz','50 słówek utrwalonych',()=>known()>=50],['🏛️','Skarbiec','250 utrwalonych',()=>known()>=250],
 ['⚡','Kombo 10','10 z rzędu',()=>(S.st.bestCombo||0)>=10],['🌪️','Kombo 25','25 z rzędu',()=>(S.st.bestCombo||0)>=25],['✍️','Tłumacz','100 zdań',()=>(S.st.tr||0)>=100],['🎭','Aktor','10 dialogów',()=>(S.st.dlg||0)>=10],
 ['❄️','Lawina 20','20 w Lawinie',()=>(S.blitz||0)>=20],['🎁','Poszukiwacz','7 otwartych skrzyń',()=>(S.st.chests||0)>=7],['🦉','Nocny marek','nauka po 22',()=>S.st.night],['🐓','Ranny ptak','nauka przed 8',()=>S.st.early]];

/* ---------- ranking profili na tym urządzeniu ---------- */
const weekXp=xpd=>[...Array(7)].reduce((sum,_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return sum+((xpd||{})[today(d)]||0);},0);
const ranking=()=>PROFILES.map(p=>({name:p.name,me:p.id===ME?.id,m:weekXp(p.id===ME?.id?S.xpd:readJSON(p.key,{}).xpd)})).sort((a,b)=>b.m-a.m);
function rivalLine(){
  if(PROFILES.length<2) return '';
  const r=ranking(), i=r.findIndex(x=>x.me); if(i<0) return '';
  if(i===0) return r[0].m>r[1].m?`Prowadzisz w tym tygodniu: ${r[0].m-r[1].m} m przed ${esc(r[1].name)}.`:`Remis z ${esc(r[1].name)}.`;
  return `${esc(r[i-1].name)} wyprzedza Cię o ${r[i-1].m-r[i].m} m w tym tygodniu.`;
}

/* ---------- widoki ---------- */
function peakBar(){
  const i=peakIdx(), p=PEAKS[i], n=PEAKS[i+1];
  return n?`<p><b>${p[1]}</b> → <b>${n[1]}</b>: jeszcze ${n[0]-S.xp} m</p><div class="bar climb"><i style="width:${(S.xp-p[0])/(n[0]-p[0])*100}%"></i></div>`
          :`<p><b>Wszystkie szczyty zdobyte!</b> ${S.xp} m</p>`;
}
function gameCard(){
  const q=day(), ids=todays(), all=ids.every(k=>q.done[k]);
  return `<section class="card" id="gameCard"><h2>Wyprawa</h2>${peakBar()}
    <ul class="missions">${ids.map(k=>`<li class="${q.done[k]?'on':''}"><a href="#/${MISSIONS[k][2]}"><span>${q.done[k]?'✅':'⬜'} ${MISSIONS[k][0]}</span><small>${Math.min(q[k],MISSIONS[k][1])}/${MISSIONS[k][1]}</small></a></li>`).join('')}</ul>
    ${q.chest?'<p class="muted">Skrzynia otwarta. Jutro nowe misje.</p>':all?'<button class="btn primary wide shake" id="chest">🎁 Otwórz skrzynię</button>':'<p class="muted">Zrób trzy misje, żeby otworzyć skrzynię.</p>'}
    ${rivalLine()?`<p class="note">${rivalLine()}</p>`:''}
    <div class="row"><a class="btn primary" href="#/lawina">❄️ Lawina (60 s)</a><a class="btn" href="#/wyprawa">Szczyty i odznaki</a></div></section>`;
}
const gameStart=ROUTES.start;
ROUTES.start=()=>{
  useShelter(); gameStart();
  $('#streakCard').insertAdjacentHTML('afterend',gameCard());
  if(S.freeze) $('#streakCard .shead').insertAdjacentHTML('beforeend',`<em class="shelter" title="schroniska ratują serię">${'⛺'.repeat(S.freeze)}</em>`);
  const c=$('#chest'); if(c) c.onclick=openChest;
};
ROUTES.wyprawa=()=>{
  const i=peakIdx(), got=BADGES.filter(b=>b[3]()).length;
  view.innerHTML=head('Wyprawa',`${S.xp} m wspinaczki. Metry to punkty za odpowiedzi.`,'start')+
  `<section class="card">${peakBar()}<p class="muted">Schroniska: ${'⛺'.repeat(S.freeze)||'brak'} (dostajesz co 7 dni serii i czasem w skrzyni, maks. 2)</p></section>
  ${PROFILES.length>1?`<section class="card"><h2>Ranking z 7 dni</h2><ol class="rank">${ranking().map(r=>`<li class="${r.me?'on':''}"><span>${esc(r.name)}</span><b>${r.m} m</b></li>`).join('')}</ol></section>`:''}
  <section class="card"><h2>Szczyty</h2><ul class="peaklist">${PEAKS.map((p,k)=>`<li class="${k<=i?'on':''}"><b>${k<=i?'🏔️':'🔒'} ${p[1]}</b><small>${p[2]} m n.p.m.</small><span>${k<=i?`${esc(p[3])} ${say(p[3])} <em>${esc(p[4])}</em>`:`od ${p[0]} m`}</span></li>`).reverse().join('')}</ul></section>
  <section class="card"><h2>Odznaki ${got}/${BADGES.length}</h2><div class="badges">${BADGES.map(b=>`<div class="${b[3]()?'on':''}"><i>${b[0]}</i><b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}</div></section>`;
};

/* ---------- Lawina: 60 sekund ---------- */
let blitzTimer=null;
ROUTES.lawina=()=>{
  clearInterval(blitzTimer);
  view.innerHTML=head('❄️ Lawina','60 sekund. Wybierz tłumaczenie. Błąd kosztuje 3 sekundy.','start')+`<div class="card center"><p>Rekord: <b>${S.blitz||0}</b></p><button class="btn primary" id="go">Start</button></div>`;
  $('#go').onclick=()=>{
    const seen=allWords().filter(w=>S.srs[w.id]&&w.de&&w.pl);
    const pool=shuffle(seen.length>=30?seen:allWords().filter(w=>w.de&&w.pl));
    let i=0, score=0, end=Date.now()+60000;
    const stop=()=>{ clearInterval(blitzTimer); keys(null); };
    const finish=()=>{ stop(); const rec=score>(S.blitz||0); if(rec){S.blitz=score;} gev('blitz'); save();
      view.innerHTML=head('❄️ Lawina','','start')+`<div class="card center"><div class="big">${rec?'🏆':'❄️'}</div><h2>${score}</h2><p>${rec?'Nowy rekord!':`Do rekordu zabrakło ${S.blitz-score+1}.`}</p><div class="row center"><button class="btn primary" id="again">Jeszcze raz</button><a class="btn" href="#/start">Na start</a></div></div>`;
      $('#again').onclick=ROUTES.lawina; if(rec) confetti(); };
    const next=()=>{
      const w=pool[i++%pool.length];
      const wrong=shuffle(allWords().filter(x=>x.pl&&x.pl!==w.pl&&x.deck===w.deck)).concat(shuffle(WORDS)).filter(x=>x.pl!==w.pl);
      const opts=shuffle([w.pl,...[...new Set(wrong.map(x=>x.pl))].slice(0,3)]);
      view.innerHTML=head('❄️ Lawina','','start')+`<div class="bar climb"><i id="tl"></i></div><div class="card center"><p class="muted" id="sc">Punkty: ${score}</p><p class="prompt ${gender(w.de)}">${esc(w.de)}</p><div class="opts">${opts.map(o=>`<button class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
      tick();
      const btns=$$('[data-o]');
      const pickOpt=b=>{ if(btns[0].disabled) return; btns.forEach(x=>{x.disabled=true; if(x.dataset.o===w.pl) x.classList.add('right');});
        const ok=b.dataset.o===w.pl; answered(ok);
        if(ok){ score++; track(1); } else { b.classList.add('wrong'); end-=3000; if(S.srs[w.id]) rate(w.id,0,true); }
        setTimeout(()=>{ if(location.hash==='#/lawina' && blitzTimer) next(); },ok?220:900); };
      btns.forEach(b=>b.onclick=()=>pickOpt(b));
      keys(e=>{ const b=btns[+e.key-1]; if(b) pickOpt(b); });
    };
    const tick=()=>{ const left=end-Date.now(), bar=$('#tl'); if(bar) bar.style.width=Math.max(0,left/600)+'%'; if(left<=0) finish(); };
    blitzTimer=setInterval(tick,200); next();
  };
};
window.addEventListener('hashchange',()=>{ if(location.hash!=='#/lawina'){ clearInterval(blitzTimer); blitzTimer=null; } });

/* po rundzie: ile zdobyte i jak blisko następny szczyt */
let roundXp=S.xp;
window.addEventListener('hashchange',()=>{ roundXp=S.xp; combo=0; });
const gameDone=done;
done=function(title,msg,back){
  gameDone(title,msg,back);
  const card=$('#view .card'); if(card) card.insertAdjacentHTML('beforeend',`<p class="gain">+${S.xp-roundXp} m</p>${peakBar()}`);
};

/* ustawienia: dźwięk i PIN */
const gameSet=ROUTES.wiecej;
ROUTES.wiecej=()=>{
  gameSet();
  view.querySelector('.ph').nextElementSibling.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn" id="pinset">${ME?.pin?'Zmień PIN':'Ustaw PIN'}</button>${ME?.pin?'<button class="btn" id="pindel">Usuń PIN</button>':''}</div>
    <label class="switch"><input type="checkbox" id="snd" ${S.sound?'checked':''}> dźwięki</label>`);
  const setPin=v=>{ const p=PROFILES.find(x=>x.id===ME.id); p.pin=v?pinHash(v):''; ME.pin=p.pin; saveProfiles(); toast(v?'PIN zapisany':'PIN usunięty'); route(); };
  $('#pinset').onclick=()=>{ const v=prompt('Nowy PIN:'); if(v) setPin(v.slice(0,12)); };
  const del=$('#pindel'); if(del) del.onclick=()=>setPin('');
  $('#snd').onchange=e=>{ S.sound=e.target.checked; save(); };
};
const gameChrome=updateChrome;
updateChrome=()=>{ gameChrome(); const p=PEAKS[peakIdx()]; $('.hud').title=`${S.xp} m · ${p[1]}`; };
$('#nav a[data-id=start]').insertAdjacentHTML('afterend',navLink(['wyprawa','Wyprawa','M3 20L10 7l4 7 2-3 5 9z']));
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) useShelter(); });
route();
