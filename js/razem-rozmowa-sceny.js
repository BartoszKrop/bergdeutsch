'use strict';
/* @@ROZMOWA-SCENY: trzy sceny rozmowy na dwa telefony (js/razem-rozmowa.js). Każde założenie pokoju losuje nowe godziny, ceny i terminy.
   Scena: {t: tytuł, r: [rola, rola]}; rola: {kto, cel, k: karta [[po niemiecku, wartość]], p: pytania [{q, o: odpowiedzi, a: dobra}], z: zwroty [[de, pl]]}.
   Odpowiedzi na pytania jednej roli są zawsze na karcie drugiej. */
const ROZMOWA_SCENY=(()=>{
  const rnd=n=>Math.floor(Math.random()*n), los=l=>l[rnd(l.length)], dwie=n=>String(n).padStart(2,'0');
  const godz=m=>`${Math.floor(m/60)}:${dwie(m%60)}`;
  const pyt=(q,dobra,zle)=>{ const o=shuffle([dobra,...shuffle([...new Set(zle)].filter(x=>x!==dobra)).slice(0,3)]); return {q,o,a:o.indexOf(dobra)}; };
  /* dwa kalendarze z dokładnie jednym wspólnym wolnym terminem */
  const ZAJETE=[['Arzttermin','wizyta u lekarza'],['Deutschkurs','kurs niemieckiego'],['Arbeit','praca'],['Training','trening'],['Besuch von den Eltern','wizyta rodziców'],['Prüfung','egzamin'],['Umzug von einem Freund','przeprowadzka kolegi'],['Zahnarzt','dentysta'],['Skifahren','narty'],['Videoanruf mit der Familie','wideorozmowa z rodziną']];
  function kalendarze(terminy){
    const [wsp,a1,a2,b1,b2]=shuffle(terminy), zaj=shuffle(ZAJETE); let i=0;
    const kal=wolne=>terminy.map(t=>[t,...(wolne.includes(t)?['frei','']:zaj[i++%zaj.length])]), A=kal([wsp,a1,a2]); i=5; const B=kal([wsp,b1,b2]);
    const karta=k=>k.map(([t,de])=>[t,de]), termin=(q,moje,cudze)=>pyt(q,wsp,[...moje,cudze]);
    /* co druga osoba robi wtedy, gdy ja mam wolne */
    const co=(moj,K)=>pyt(`Co druga osoba ma w planie: ${moj}?`,K.find(x=>x[0]===moj)[2],ZAJETE.map(x=>x[1]));
    return {A:karta(A),B:karta(B),wsp,tA:q=>termin(q,[a1,a2],b1),tB:q=>termin(q,[b1,b2],a1),coA:co(a1,B),coB:co(b1,A)};
  }
  const TERMIN_ZW=[['Hast du am Freitag um 15 Uhr Zeit?','Masz czas w piątek o 15?'],['Da kann ich leider nicht, ich habe …','Wtedy niestety nie mogę, mam …'],['Passt dir Samstag besser?','Pasuje ci lepiej sobota?'],['Kannst du das bitte wiederholen?','Możesz powtórzyć?']];
  const TERMIN_ZW_PAN=[['Passt es Ihnen am Freitag um 17 Uhr?','Pasuje Panu/Pani piątek o 17?'],['Da kann ich leider nicht, ich habe …','Wtedy niestety nie mogę, mam …'],['Können Sie das bitte wiederholen?','Może Pan/Pani powtórzyć?']];

  function kawiarnia(){
    const k=kalendarze(['Donnerstag, 15 Uhr','Donnerstag, 18 Uhr','Freitag, 15 Uhr','Freitag, 18 Uhr','Samstag, 11 Uhr','Sonntag, 14 Uhr']);
    const GDZIE=[['neben der Post','obok poczty'],['gegenüber vom Museum','naprzeciwko muzeum'],['hinter dem Rathaus','za ratuszem'],['an der Bushaltestelle','przy przystanku']], g=los(GDZIE);
    const cena=420+rnd(8)*10, fr=x=>`CHF ${Math.floor(x/100)}.${dwie(x%100)}`, min=5+rnd(5)*5;
    const c=[2+rnd(7),2+rnd(7)], nr=(a,b)=>`079 555 ${a}${b} ${b}${a}`, [x,y]=c[0]===c[1]?[c[0],c[0]===8?3:c[0]+1]:c;
    return {t:'kawiarnia',r:[
      {kto:'Zapraszasz na kawę',cel:'Umówcie się na kawę. Kawiarnia jest już wybrana, znajdźcie termin, który pasuje obu osobom.',
        k:[...k.A,['Café',g[0]],['Kaffee',fr(cena)]],
        p:[k.tA('Kiedy oboje macie czas?'),k.coA,pyt('Ile minut druga osoba jedzie autobusem?',`${min} min`,[min+5,min+10,min+15,min===5?30:min-5].map(x=>`${x} min`)),pyt('Jaki numer telefonu ma druga osoba?',nr(x,y),[nr(y,x),nr(x,x),nr(y,y)])],
        z:[...TERMIN_ZW,['Wie lange brauchst du mit dem Bus?','Ile jedziesz autobusem?'],['Gibst du mir deine Nummer?','Dasz mi swój numer?']]},
      {kto:'Dostajesz zaproszenie',cel:'Umówcie się na kawę. Znajdźcie wspólny termin i dowiedz się, dokąd iść.',
        k:[...k.B,['Mit dem Bus',`${min} Minuten`],['Handynummer',nr(x,y)]],
        p:[k.tB('Kiedy oboje macie czas?'),k.coB,pyt('Gdzie jest kawiarnia?',g[1],GDZIE.map(x=>x[1])),pyt('Ile kosztuje kawa?',fr(cena),[fr(cena+10),fr(cena-10),fr(cena+100),fr(cena+50)])],
        z:[...TERMIN_ZW,['Wo ist das Café genau?','Gdzie dokładnie jest ta kawiarnia?'],['Was kostet dort ein Kaffee?','Ile tam kosztuje kawa?']]}]};
  }

  function dworzec(){
    const cel=los(['Zürich','Chur','St. Gallen','Innsbruck','Bregenz']), start=(8+rnd(5))*60+rnd(4)*5, cz=70+rnd(5)*5;
    /* pasuje tylko jedno połączenie: bez przesiadki i na czas; reszta jest z przesiadką albo za późno */
    const tory=shuffle([1,2,3,4,5,6,7,8]), ceny=shuffle([24,27,31,34,38,42,46]), odj=[start,start+20,start+45,start+75], ok=1+rnd(2), limit=Math.ceil((odj[ok]+cz+5)/15)*15;
    const P=odj.map((o,i)=>({o,przes:i<ok?1:i===ok?0:i===3?0:1,t:tory[i],c:ceny[i]})).map(p=>({...p,d:p.o+cz+(p.przes?10:0)})); P[3].d=Math.max(P[3].d,limit+10);
    const os=2+rnd(3), D=P[ok], bagaz=los([['zwei Koffer','dwie walizki'],['Ski','narty'],['ein Fahrrad','rower'],['ein Hund','pies']]), op=5+rnd(5);
    return {t:'dworzec',r:[
      {kto:'Podróżny',cel:'Stoisz przy okienku i pytasz o pociąg. Powiedz, czego potrzebujesz, i dowiedz się szczegółów.',
        k:[['Ziel',cel],['Ankunft spätestens',godz(limit)],['Umsteigen','nein, lieber direkt'],['Personen',String(os)],['Gepäck',bagaz[0]]],
        p:[pyt('O której odjeżdża Twój pociąg?',godz(D.o),P.map(p=>godz(p.o))),pyt('Z którego toru?',`tor ${D.t}`,P.map(p=>`tor ${p.t}`)),pyt('Ile kosztuje bilet dla jednej osoby?',`CHF ${D.c}`,P.map(p=>`CHF ${p.c}`)),pyt('Ile minut spóźnienia ma dziś ten pociąg?',`${op} min`,[op+1,op+2,op-1,op+10].map(x=>`${x} min`))],
        z:[[`Ich möchte nach ${cel} fahren.`,`Chcę jechać do: ${cel}.`],[`Ich muss spätestens um ${godz(limit).replace(':','.').replace('.00','')} Uhr da sein.`,`Muszę być najpóźniej o ${godz(limit)}.`],['Muss ich umsteigen?','Czy muszę się przesiadać?'],['Von welchem Gleis fährt der Zug?','Z którego toru odjeżdża?'],['Hat der Zug Verspätung?','Czy pociąg jest spóźniony?']]},
      {kto:'Osoba w okienku',cel:'Ktoś pyta o pociąg. Zapytaj, czego potrzebuje, i znajdź w rozkładzie jedyne pasujące połączenie.',
        k:[...P.map(p=>[`Ab ${godz(p.o)}, an ${godz(p.d)}`,`${p.przes?'1 Mal umsteigen':'direkt'}, Gleis ${p.t}, CHF ${p.c}`]),['Verspätung heute',`alle Züge ${op} Minuten`]],
        p:[pyt('Który pociąg pasuje?',`odjazd ${godz(D.o)}`,P.map(p=>`odjazd ${godz(p.o)}`)),pyt('Do której najpóźniej trzeba dojechać?',godz(limit),[limit-15,limit+15,limit+30,limit-30].map(godz)),pyt('Ile osób jedzie?',String(os),['1','2','3','4','5']),pyt('Co podróżny ma ze sobą?',bagaz[1],['dwie walizki','narty','rower','pies'])],
        z:[['Wohin möchten Sie fahren?','Dokąd chce Pan/Pani jechać?'],['Wann möchten Sie ankommen?','O której chce Pan/Pani być na miejscu?'],['Für wie viele Personen?','Dla ilu osób?'],['Haben Sie Gepäck?','Czy ma Pan/Pani bagaż?'],['Der Zug fährt um 10.20 Uhr von Gleis 3.','Pociąg odjeżdża o 10:20 z toru 3.']]}]};
  }

  function mieszkanie(){
    const k=kalendarze(['Montag, 17 Uhr','Dienstag, 12 Uhr','Mittwoch, 18 Uhr','Freitag, 17 Uhr','Samstag, 10 Uhr','Samstag, 14 Uhr']);
    const m=560+rnd(12)*20, neb=60+rnd(6)*10, qm=13+rnd(9), kau=los([1,2,3]), OD=[['1. Februar','1 lutego'],['15. Februar','15 lutego'],['1. März','1 marca'],['15. März','15 marca']];
    const ME=[['Bett und Schrank','łóżko i szafa'],['nur ein Schreibtisch','tylko biurko'],['keine Möbel','bez mebli'],['Bett und Schreibtisch','łóżko i biurko']], meb=los(ME), od=los(OD), DL=[['5 Monate','5 miesięcy'],['6 Monate','6 miesięcy'],['1 Jahr','rok'],['3 Monate','3 miesiące']], dl=los(DL), CO=[['eine Katze','kota'],['Klavier (spielt abends)','pianino, gra wieczorami'],['ein Auto (braucht einen Parkplatz)','auto, potrzebuje parkingu'],['zwei Fahrräder','dwa rowery']], co=los(CO);
    return {t:'mieszkanie',r:[
      {kto:'Szukasz pokoju',cel:'Dzwonisz w sprawie pokoju. Dowiedz się o nim wszystkiego i umów się na oglądanie.',
        k:[...k.A,['Einzug',od[0]],['Mietdauer',dl[0]],['Ich habe',co[0]]],
        p:[pyt('Ile płacisz miesięcznie razem z opłatami?',`CHF ${m+neb}`,[`CHF ${m}`,`CHF ${m+neb+20}`,`CHF ${m+neb-10}`]),pyt('Jak duży jest pokój?',`${qm} m²`,[qm+1,qm-1,qm+10,qm+2].map(x=>`${x} m²`)),pyt('Co jest w pokoju?',meb[1],ME.map(x=>x[1])),pyt('Ile wynosi kaucja?',`${ileCzego(kau,['czynsz','czynsze','czynszów'])}`,['1 czynsz','2 czynsze','3 czynsze','bez kaucji']),k.tA('Kiedy możecie obejrzeć pokój?')],
        z:[['Ist das Zimmer noch frei?','Czy pokój jest jeszcze wolny?'],['Wie hoch sind die Miete und die Nebenkosten?','Ile wynoszą czynsz i opłaty?'],['Ist das Zimmer möbliert?','Czy pokój jest umeblowany?'],['Wie hoch ist die Kaution?','Ile wynosi kaucja?'],['Wann kann ich das Zimmer anschauen?','Kiedy mogę obejrzeć pokój?'],...TERMIN_ZW_PAN]},
      {kto:'Wynajmujesz pokój',cel:'Ktoś dzwoni w sprawie pokoju. Odpowiadaj na pytania i dowiedz się, kto chce się wprowadzić.',
        k:[...k.B,['Miete',`CHF ${m}`],['Nebenkosten',`CHF ${neb}`],['Zimmer',`${qm} m²`],['Möbel',meb[0]],['Kaution',kau===1?'1 Monatsmiete':`${kau} Monatsmieten`]],
        p:[pyt('Od kiedy ta osoba chce się wprowadzić?',od[1],OD.map(x=>x[1])),pyt('Na jak długo?',dl[1],DL.map(x=>x[1])),pyt('Co ta osoba ma ze sobą?',co[1],CO.map(x=>x[1])),k.coB,k.tB('Kiedy możecie obejrzeć pokój?')],
        z:[['Ab wann möchten Sie einziehen?','Od kiedy chce się Pan/Pani wprowadzić?'],['Wie lange möchten Sie bleiben?','Na jak długo?'],['Haben Sie Haustiere oder Instrumente?','Czy ma Pan/Pani zwierzęta albo instrumenty?'],['Die Nebenkosten kommen noch dazu.','Opłaty dochodzą do tego.'],...TERMIN_ZW_PAN]}]};
  }
  return {kawiarnia:['W kawiarni','Umówcie się na kawę: dwa kalendarze, jeden wspólny termin','lokal',kawiarnia],dworzec:['Na dworcu','Podróżny i okienko: znajdźcie pasujący pociąg','verkehr',dworzec],mieszkanie:['Mieszkanie','Rozmowa o pokoju: czynsz, kaucja, oglądanie','mieszkanie',mieszkanie]};
})();
