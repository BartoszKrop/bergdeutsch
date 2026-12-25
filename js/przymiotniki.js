'use strict';
/* @@ADJ-DRILL: trening odmiany przymiotników (#/gramatyka/przymiotnik/trening). Zdania składane z ramek i list słów,
   końcówka wynika z tabel niżej, więc zadań jest praktycznie bez końca i każde ma wyjaśnienie. */
(()=>{
  const N=15, ENDS=['e','en','er','es','em'];
  const CASES={nom:'Nominativ',akk:'Akkusativ',dat:'Dativ',gen:'Genitiv'};
  const DETS={der:'po der / die / das',ein:'po ein / mein',bez:'bez rodzajnika'};
  const G={m:0,f:1,n:2,p:3}, GN=['rodzaj męski','rodzaj żeński','rodzaj nijaki','liczba mnoga'];
  /* kolejność w tabelach: m, f, n, mn. */
  const END={der:{nom:['e','e','e','en'],akk:['en','e','e','en'],dat:['en','en','en','en'],gen:['en','en','en','en']},
             ein:{nom:['er','e','es','en'],akk:['en','e','es','en'],dat:['en','en','en','en'],gen:['en','en','en','en']},
             bez:{nom:['er','e','es','e'],akk:['en','e','es','e'],dat:['em','er','em','en'],gen:['en','er','en','er']}};
  const ART={der:{nom:['der','die','das','die'],akk:['den','die','das','die'],dat:['dem','der','dem','den'],gen:['des','der','des','der']},
             ein:{nom:['ein','eine','ein',''],akk:['einen','eine','ein',''],dat:['einem','einer','einem',''],gen:['eines','einer','eines','']},
             mein:{nom:['mein','meine','mein','meine'],akk:['meinen','meine','mein','meine'],dat:['meinem','meiner','meinem','meinen'],gen:['meines','meiner','meines','meiner']}};
  /* rzeczownik: rodzaj | mianownik | dopełniacz | liczba mnoga | mn. w Dativie | po polsku */
  const rz=t=>t.trim().split(';').map(x=>{ const [g,sg,gen,pl,pld,tr]=x.trim().split(' '); return {g,sg,gen,pl:pl==='-'?'':pl,pld,tr:tr.replace(/_/g,' ')}; });
  const NOUNS={
    miejsca:rz('m Turm Turms Türme Türmen wieża;f Kirche Kirche Kirchen Kirchen kościół;n Dorf Dorfes Dörfer Dörfern wieś;n Haus Hauses Häuser Häusern dom;f Stadt Stadt Städte Städten miasto;m See Sees Seen Seen jezioro;f Hütte Hütte Hütten Hütten schronisko;n Schloss Schlosses Schlösser Schlössern zamek;m Platz Platzes Plätze Plätzen plac'),
    rzeczy:rz('f Jacke Jacke Jacken Jacken kurtka;m Rucksack Rucksacks Rucksäcke Rucksäcken plecak;m Mantel Mantels Mäntel Mänteln płaszcz;n Hemd Hemdes Hemden Hemden koszula;m Schal Schals Schals Schals szalik;n Handy Handys Handys Handys telefon;n Fahrrad Fahrrads Fahrräder Fahrrädern rower;f Lampe Lampe Lampen Lampen lampa;m Koffer Koffers Koffer Koffern walizka;m Schuh Schuhs Schuhe Schuhen but'),
    pojazdy:rz('m Zug Zuges Züge Zügen pociąg;m Bus Busses Busse Bussen autobus;n Auto Autos Autos Autos samochód;f Bahn Bahn Bahnen Bahnen kolejka;n Schiff Schiffes Schiffe Schiffen statek'),
    ludzie:rz('m Mann Mannes Männer Männern mężczyzna;f Frau Frau Frauen Frauen kobieta;n Kind Kindes Kinder Kindern dziecko;m Freund Freundes Freunde Freunden przyjaciel;f Freundin Freundin Freundinnen Freundinnen przyjaciółka;f Lehrerin Lehrerin Lehrerinnen Lehrerinnen nauczycielka;m Arzt Arztes Ärzte Ärzten lekarz;f Dozentin Dozentin Dozentinnen Dozentinnen wykładowczyni'),
    zdarzenia:rz('m Tag Tages Tage Tagen dzień;f Wanderung Wanderung Wanderungen Wanderungen wędrówka;f Reise Reise Reisen Reisen podróż;f Prüfung Prüfung Prüfungen Prüfungen egzamin;m Abend Abends Abende Abenden wieczór;f Woche Woche Wochen Wochen tydzień'),
    pogoda:rz('n Wetter Wetters - - pogoda;m Regen Regens - - deszcz;m Wind Windes - - wiatr;f Kälte Kälte - - mróz;m Schnee Schnees - - śnieg'),
    jedzenie:rz('m Kaffee Kaffees - - kawa;m Tee Tees - - herbata;m Wein Weines - - wino;f Milch Milch - - mleko;n Wasser Wassers - - woda;n Brot Brotes - - chleb;m Käse Käses - - ser;f Suppe Suppe - - zupa')
  };
  /* przymiotnik: forma=temat,po polsku (temat tylko, gdy różni się od formy) */
  const PL={alt:'stary',klein:'mały',groß:'duży',schön:'ładny',bekannt:'znany',ruhig:'spokojny',neu:'nowy',rot:'czerwony',schwarz:'czarny',blau:'niebieski',teuer:'drogi',billig:'tani',schnell:'szybki',nett:'miły',jung:'młody',freundlich:'przyjazny',lustig:'zabawny',lang:'długi',anstrengend:'męczący',schwer:'ciężki, trudny',kurz:'krótki',toll:'świetny',schlecht:'zły, kiepski',stark:'silny',kalt:'zimny',eisig:'lodowaty',nass:'mokry',frisch:'świeży',heiß:'gorący',grün:'zielony',süß:'słodki',trocken:'wytrawny',weich:'miękki',würzig:'wyrazisty',dunkel:'ciemny',warm:'ciepły',lecker:'pyszny'};
  const STEM={teuer:'teur',dunkel:'dunkl'};
  const ADJ={miejsca:'alt klein groß schön bekannt ruhig',rzeczy:'neu alt schön rot schwarz blau teuer billig klein',pojazdy:'neu alt schnell rot klein groß',
    ludzie:'nett jung neu freundlich lustig',zdarzenia:'lang anstrengend schwer kurz schön toll',
    pogoda:{Wetter:'schlecht kalt',Regen:'stark kalt',Wind:'stark kalt eisig',Kälte:'groß eisig',Schnee:'nass frisch'},
    jedzenie:{Kaffee:'heiß stark kalt schwarz',Tee:'heiß grün süß',Wein:'rot trocken süß',Milch:'warm frisch kalt',Wasser:'kalt frisch warm',Brot:'frisch dunkel lecker',Käse:'würzig frisch weich',Suppe:'heiß lecker warm'}};
  /* ramka: przypadek | słowa | okoliczniki (der, ein, mein, bez) | zdanie z {} | zdanie dla liczby mnogiej */
  const F=[
    ['nom','miejsca rzeczy pojazdy','der ein','Das ist {}.','Das sind {}.'],
    ['nom','ludzie','der ein mein','Das ist {}.','Das sind {}.'],
    ['nom','rzeczy pojazdy miejsca','der mein','{} gefällt mir.','{} gefallen mir.'],
    ['nom','zdarzenia','der ein','Das war {}.',''],
    ['nom','jedzenie','bez der','{} schmeckt mir.',''],
    ['akk','miejsca pojazdy ludzie','der ein','Ich sehe {}.','Ich sehe {}.'],
    ['akk','rzeczy','der ein mein','Ich suche {}.','Ich suche {}.'],
    ['akk','ludzie','der mein','Ich mag {}.','Ich mag {}.'],
    ['akk','jedzenie','bez der','Ich möchte {}.',''],
    ['akk','jedzenie','bez','Wir kaufen {}.',''],
    ['dat','pojazdy','der ein','Wir fahren mit {}.','Wir fahren mit {}.'],
    ['dat','ludzie','der ein mein','Ich spreche mit {}.','Ich spreche mit {}.'],
    ['dat','miejsca','der ein','Wir stehen vor {}.','Wir stehen vor {}.'],
    ['dat','zdarzenia','der ein','Nach {} bin ich müde.',''],
    ['dat','jedzenie','bez der','Ich bin mit {} zufrieden.',''],
    ['dat','pogoda','bez','Bei {} bleiben wir zu Hause.',''],
    ['gen','pogoda','bez der','Trotz {} gehen wir spazieren.',''],
    ['gen','zdarzenia','der ein','Wegen {} komme ich später.',''],
    ['gen','rzeczy pojazdy miejsca','der ein mein','Die Farbe {} gefällt mir.','']
  ];
  const one=a=>a[Math.floor(Math.random()*a.length)];
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  /* jedno losowe zadanie dla wybranego przypadku ('' = dowolny) i rodzaju okolicznika */
  function make(kase='',det=''){
    for(let i=0;i<300;i++){
      const [c,kinds,dets,sg,pl]=one(F); if(kase&&c!==kase) continue;
      const d=one(dets.split(' ')), grupa=d==='mein'?'ein':d; if(det&&grupa!==det) continue;
      const kind=one(kinds.split(' ')), n=one(NOUNS[kind]);
      const mass=kind==='jedzenie'||kind==='pogoda';
      /* liczba mnoga: po der/mein albo bez rodzajnika (ein nie ma liczby mnogiej) */
      const canPl=!!pl&&!!n.pl&&!mass; let many=canPl&&Math.random()<.3;
      if(d==='ein'&&many) many=false;
      /* bez rodzajnika przy rzeczach policzalnych tylko w liczbie mnogiej */
      const g=many?'p':n.g, noun=many?(c==='dat'?n.pld:n.pl):c==='gen'?n.gen:n.sg;
      const art=d==='bez'?'':ART[d][c][G[g]];
      const adj=one((mass?ADJ[kind][n.sg]:ADJ[kind]).split(' '));
      const end=END[grupa][c][G[g]], stem=STEM[adj]||adj;
      const tpl=many?pl:sg, start=tpl.startsWith('{}');
      let przed=art?art+' ':'', forma=stem+end;
      if(start){ if(przed) przed=cap(przed); else forma=cap(forma); }
      const [a,b]=tpl.split('{}');
      return {c,grupa,g,adj,end,forma,stem:start&&!przed?cap(stem):stem,przed:a+przed,po:' '+noun+b,pl:`${adj} = ${PL[adj]} · ${n.sg} = ${n.tr}${many?' (liczba mnoga)':''}`};
    }
    return null;
  }
  const why=x=>`${CASES[x.c]}, ${GN[G[x.g]]}, ${DETS[x.grupa]}: końcówka -${x.end}`;
  function table(){
    return `<details class="card"><summary>Tabele końcówek</summary>${Object.entries(END).map(([d,t])=>`<h3>${DETS[d]}</h3><div class="scroll"><table class="gt"><thead><tr><th></th><th class="g-m">m</th><th class="g-f">f</th><th class="g-n">n</th><th class="g-p">mn.</th></tr></thead><tbody>${Object.entries(t).map(([c,r])=>`<tr><td class="c-${c}">${CASES[c]}</td>${r.map(e=>`<td>-${e}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')}</details>`;
  }
  let kase='', det='';
  function setup(){
    const chips=(name,cur,items)=>`<div class="foldery" role="group" data-set="${name}">${[['','Wszystko'],...items].map(([k,n])=>`<button class="mini ${cur===k?'on':''}" aria-pressed="${cur===k}" data-v="${k}">${n}</button>`).join('')}</div>`;
    view.innerHTML=head('Odmiana przymiotników','Losowe zdania, po każdej odpowiedzi wyjaśnienie. Zadania się nie kończą.','gramatyka/przymiotnik')+
      `<section class="card lead"><h2>Przypadek</h2>${chips('k',kase,Object.entries(CASES))}<h2>Rodzajnik</h2>${chips('d',det,Object.entries(DETS))}<button class="btn primary wide" id="go">Zaczynamy (${N} zadań)</button></section>`+table();
    $$('[data-set] button').forEach(b=>b.onclick=()=>{ if(b.parentElement.dataset.set==='k') kase=b.dataset.v; else det=b.dataset.v; setup(); });
    $('#go').onclick=run;
  }
  const wzor=x=>[x.c,x.grupa,x.g].join('|');
  function run(){
    const seen=new Set(), items=[];
    for(let i=0;items.length<N&&i<600;i++){ const x=make(kase,det); if(!x) break; const k=x.przed+x.forma+x.po; if(!seen.has(k)){ seen.add(k); items.push(x); } }
    /* najpierw końcówki, w których ostatnio był błąd (S.gBl.przymiotnik: przypadek|grupa|rodzaj) */
    const bl=(S.gBl?.przymiotnik||[]).filter(k=>/\|/.test(k)).slice(-4).reverse(), pocz=[]; for(const k of bl) for(let i=0;i<300;i++){ const x=make(kase,det); if(x&&wzor(x)===k&&!pocz.some(p=>p.adj===x.adj&&p.po===x.po)){ pocz.push(x); break; } }
    items.splice(0,pocz.length,...pocz);
    if(!items.length) return toast('Dla tego połączenia nie ma zdań. Zmień wybór.');
    quizRun({title:'Odmiana przymiotników',back:'gramatyka/przymiotnik/trening',items,
      po:(x,ok)=>gramWynik('przymiotnik',wzor(x),ok),
      miss:x=>({de:x.przed+x.forma+x.po,pl:why(x)}),
      render:(box,x,end)=>{
        const full=x.przed+x.forma+x.po, info=()=>`<p class="muted">${why(x)}</p><p class="model" lang="de">${esc(full)} ${say(full)}</p>`;
        const draw=()=>{
          if(S.hard){
            typed(box,`<p class="prompt" lang="de">${esc(x.przed)}___${esc(x.po)}</p><p class="muted">Wpisz przymiotnik „${x.adj}” w dobrej formie.<br>${esc(x.pl)}</p>`,[x.forma],end,info,{wsk:`Przymiotnik „${x.adj}”. ${x.pl}`});
          } else {
            box.setAttribute('data-cale','');
            box.innerHTML=`<p class="prompt" lang="de">${esc(x.przed)}${esc(x.stem)}___${esc(x.po)}</p><p class="muted">${esc(x.pl)}</p><div class="opts kr">${ENDS.map(e=>`<button class="btn" data-o="${e}">-${e}</button>`).join('')}</div>`;
            $$('[data-o]',box).forEach(b=>press(b,()=>{ if(b.disabled) return; $$('[data-o]',box).forEach(z=>{ z.disabled=true; if(z.dataset.o===x.end) z.classList.add('right'); });
              const ok=b.dataset.o===x.end; if(!ok) b.classList.add('wrong'); $('.prompt',box).textContent=full; end(ok,info()); }));
          }
          dsw(box,draw);
        };
        draw();
      }});
  }
  window.adjDrill={make,END};
  const prev=ROUTES.gramatyka;
  ROUTES.gramatyka=(id,a,b)=>id==='przymiotnik'&&a==='trening'?setup():prev(id,a,b);
})();
