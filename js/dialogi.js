'use strict';
/* widoki: dialog, legenda kolorów, slang, szwajcarski */
/* ================= DIALOGI ================= */
// @@DLG-GROUPS: grupa dialogu z miejsca i tytułu (także dla dialogów z importu); pierwsze trafienie wygrywa
const DLG_GRUPY=[['Randka',/randk/i],['Mieszkanie',/akademik|mieszk|\bwg\b|pralni|zepsuł|prąd|wynajem pokoju/i],['Góry i sport',/stok|\bski|nart|szlak|gór|schronisk|fitness|siłowni|biega|sport(?!ow)|wyciąg|dolnej stacji/i],['W drodze',/autobus|przystan|pociąg|dworz|prom|lotnisk|samoch|rower|drog|bilet/i],['Zdrowie',/lekarz|przychod|aptek|szpital/i],['Zakupy i jedzenie',/sklep|super|coop|kasa|kasie|piekar|restaur|kawiar|kawa|knajp|stolik/i],['Urzędy i usługi',/urząd|gmin|poczt|bank|fryzjer|warsztat|meldun/i],['Uczelnia i znajomi',/uczel|wykład|stołówk|zajęć|imprez|znajom|czat|wieczór/i],['Inne',/./]];
const grupaDlg=d=>DLG_GRUPY.find(([,rx])=>rx.test(d.where+' '+d.title))[0];
const vDialogi=id=>{
  const d=DLG.find(x=>x.id===id); /* lista dialogów jest w Sytuacjach (js/sytuacje.js) */
  let mode='read', shown=new Set(), ile=1;
  /* widzisz polskie kwestie swojej postaci, mówisz albo piszesz po niemiecku */
  const reverse=()=>{
    $('.chat').innerHTML=d.lines.map((l,i)=>l.who!=='Du'
      ? `<div class="msg"><small>${esc(l.who)}</small><p>${tap(l.de)}</p>${say(l.de)}</div>`
      : `<div class="msg me" data-line="${i}"><small>Ty</small><p class="muted">${esc(l.pl)}</p><input lang="de" autocapitalize="off" aria-label="Twoja kwestia po niemiecku">
         <div class="row">${SR?'<button class="mini" data-mic>powiedz</button>':''}<button class="mini" data-cmp>porównaj</button></div><div class="res"></div></div>`).join('');
    $('#all').hidden=$('#stop').hidden=true;
    $$('.msg[data-line]').forEach(box=>{ const l=d.lines[+box.dataset.line], inp=$('input',box);
      const cmp=()=>{ const r=diff(inp.value,l.de); $('.res',box).innerHTML=`${modelHTML(r,inp.value,l.de)}<p class="muted">Zgodność ${Math.round(r.score*100)}%</p>`;
        if(!box.dataset.done){ box.dataset.done=1; emit('answer',r.score>=.7); track(1); } };
      $('[data-cmp]',box).onclick=cmp; inp.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();cmp();} };
      const mic=$('[data-mic]',box); if(mic) mic.onclick=()=>listen(x=>{inp.value=x;cmp();});
    });
  };
  const draw=()=>{
    view.innerHTML=head(d.title,d.where,SYTUACJE.dlaDialogu(d))+`
    <div class="seg">${[['read','Czytaj'],['role','Zagraj rolę'],['ear','Tylko słuchaj'],['rev','Z pamięci']].map(([m,n])=>`<button data-m="${m}" class="${mode===m?'on':''}">${n}</button>`).join('')}</div>
    <div class="row"><button class="btn" id="all">▶ Cały dialog</button><button class="btn" id="stop">■ Stop</button></div>
    <div class="chat">${d.lines.slice(0,mode==='read'?ile:d.lines.length).map((l,i)=>{const hide=!shown.has(i)&&(mode==='ear'||mode==='role'&&l.who==='Du');
      return `<div class="msg ${l.who==='Du'?'me':''}"><small>${esc(l.who)}</small>${hide?`<p class="muted">${mode==='ear'?'(słuchaj)':esc(l.pl)+' — powiedz po niemiecku'}</p><button class="mini" data-show="${i}">pokaż</button>`:`<p>${tap(l.de)}</p><details><summary>po polsku</summary>${esc(l.pl)}</details>`}${say(l.de)}</div>`;}).join('')}</div>
    ${mode==='read'&&ile<d.lines.length?`<div class="row"><button class="btn primary" id="kw">Następna kwestia</button><button class="btn" id="kwsz">Pokaż całość</button></div>`:''}<button class="btn ${mode==='read'&&ile<d.lines.length?'':'primary'}" id="fin">Zaliczone</button>`;
    $$('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;shown.clear();ile=1;draw();});
    if(mode==='rev') return reverse();
    /* najpierw słychać, po chwili widać tekst */
    const kw=$('#kw'); if(kw){ $('#kwsz').onclick=()=>{ ile=d.lines.length; draw(); };
      kw.onclick=()=>{ const l=d.lines[ile++]; const y=scrollY; draw(); scrollTo(0,y); const ost=$$('.chat .msg').at(-1); ost.classList.add('slychac'); ost.scrollIntoView({block:'nearest'});
        let juz=false; const widac=()=>{ if(juz) return; juz=true; ost.classList.remove('slychac'); }; stopSpeak(); say1(l.de,false,widac); setTimeout(widac,1800); }; }
    $$('[data-show]').forEach(b=>b.onclick=()=>{shown.add(+b.dataset.show);draw();});
    $('#all').onclick=()=>speakSeq(d.lines);
    $('#stop').onclick=()=>stopSpeak();
    $('#fin').onclick=()=>{gev('dlg');track(5);toast('+5 punktów');SES?sessionNext():go(SYTUACJE.dlaDialogu(d));};
  };
  draw();
};

/* ================= GRAMATYKA ================= */
/* ściągawka kolorów: tekst = rodzaj, tło = przypadek */
const GRAM_LEGEND=`<div class="card legend"><p><b>Kolory w całej apce</b></p>
  <p>Rodzaj (kolor tekstu): <b class="g-m">der</b> męski · <b class="g-f">die</b> żeński · <b class="g-n">das</b> nijaki · <b class="g-p">die</b> liczba mnoga</p>
  <p>Przypadek (kolor tła): <b class="c-nom">Nom</b> <b class="c-akk">Akk</b> <b class="c-dat">Dat</b> <b class="c-gen">Gen</b></p></div>`;
/* ================= SLANG ================= */
const vSlang=()=>{
  let tag='';
  view.innerHTML=head('Slang i potoczne','Żebyś rozumiał, co mówią przy piwie. Etykieta „mocne” znaczy: rozpoznawaj, używaj ostrożnie. „AT” to Austria.')+
  `<div class="row"><input id="q" class="search" placeholder="Szukaj…"><button class="btn primary" id="quiz">Quiz ze slangu</button></div>
   <div class="seg">${['','spoko','młodzież','mocne','AT'].map(t=>`<button data-t="${t}" class="${t===''?'on':''}">${t||'wszystko'}</button>`).join('')}</div><ul class="words" id="list"></ul>`;
  const list=()=>{const q=fold($('#q').value);
    $('#list').innerHTML=SLANGS.filter(s=>(!tag||s.tag===tag)&&fold(s.de+s.pl).includes(q)).map(s=>`<li><div>${say(s.de)}<span><b>${esc(s.de)}</b> <em class="tag t-${s.tag}">${s.tag}</em><br>${esc(s.pl)}<small>${tap(s.ex)}</small></span></div><button class="mini star ${wMoich(s.de)?'on':''}" aria-pressed="${wMoich(s.de)}" data-slang="${esc(s.de)}" title="${wMoich(s.de)?'Usuń z moich':'Dodaj do moich'}" aria-label="W moich słówkach: ${esc(s.de)}">★</button></li>`).join('');};
  $('#q').oninput=list; $$('[data-t]').forEach(b=>b.onclick=()=>{tag=b.dataset.t;$$('[data-t]').forEach(x=>x.classList.toggle('on',x===b));list();});
  $('#quiz').onclick=()=>quizRun({title:'Slang',back:'slang',items:shuffle(SLANGS).slice(0,10),render:(box,s,end)=>
    choice(box,`<p class="prompt">${esc(s.de)}</p><p class="muted">${esc(s.ex)}</p>`,[s.pl,...shuffle(SLANGS.filter(x=>x.pl!==s.pl)).slice(0,3).map(x=>x.pl)],s.pl,end)});
  list();
};

/* ================= SZWAJCARSKI ================= */
const vSwiss=()=>{
  const all=SWISS.groups.flatMap(g=>lines(g.text));
  view.innerHTML=head('Schwiizerdütsch ','Dodatek, nie cel główny.')+`<div class="card prose"><p>${SWISS.intro}</p></div>
  <button class="btn primary" id="quiz">Quiz: co to znaczy?</button>
  <section class="card"><h2>Jak brzmi dialekt</h2><table>${SWISS.sound.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table></section>
  ${SWISS.groups.map(g=>`<h2>${g.name}</h2><ul class="words">${lines(g.text).map(([a,b])=>`<li><div><span><b>${esc(a)}</b><br>${esc(b)}</span></div></li>`).join('')}</ul>`).join('')}
  <p class="note">Bez przycisku odsłuchu, bo syntezator czyta dialekt po niemiecku i uczyłby złej wymowy. Do osłuchania: radio SRF 1 albo Radio Liechtenstein.</p>`;
  $('#quiz').onclick=()=>quizRun({title:'Dialekt',back:'swiss',items:shuffle(all).slice(0,10),miss:([de,pl])=>({de,pl,mute:true}),render:(box,[a,b],end)=>
    choice(box,`<p class="prompt">${esc(a)}</p>`,[b,...shuffle(all.filter(x=>x[1]!==b)).slice(0,3).map(x=>x[1])],b,end)});
};
