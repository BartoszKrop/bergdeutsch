window.GRAMMAR = [
{id:'ende',title:'Czasownik na końcu (Twój błąd nr 1)',short:'dass, weil, wenn, ob, obwohl…',
body:`<p>Po spójniku podrzędnym odmieniony czasownik idzie na sam koniec.</p>
<div class="ex">Ich bin müde. → …, <mark>weil</mark> ich müde <mark>bin</mark>. <small>(…, bo jestem zmęczony)</small></div>
<div class="ex">Ich weiß nicht, <mark>ob</mark> er heute <mark>kommt</mark>. <small>(czy dziś przyjdzie)</small></div>
<div class="ex">…, <mark>dass</mark> ich viele Fehler <mark>mache</mark>. <small>(…, że robię dużo błędów)</small></div>
<p>Przy dwóch czasownikach odmieniony jest ostatni: <i>…, dass ich nicht kommen <b>kann</b></i>.</p>
<p>Gdy zdanie podrzędne stoi pierwsze, zdanie główne zaczyna się od czasownika: <i>Wenn es schneit, <b>bleiben</b> wir daheim.</i></p>
<p><b>Czasownik na końcu:</b> weil (bo), dass (że), wenn (jeśli, zawsze gdy), als (gdy, jednorazowo w przeszłości), ob (czy), obwohl (chociaż), bevor (zanim), nachdem (po tym jak), damit (żeby, inny podmiot), falls (gdyby), während (podczas gdy), seit (odkąd), bis (aż).</p>
<p><b>Szyk bez zmian:</b> und (i), aber (ale), oder (albo), sondern (tylko, po przeczeniu), <b>denn</b> (bo). Różnica: <i>weil</i> zmienia szyk, <i>denn</i> nie.</p>`,
quiz:[['Ich komme nicht, weil ich krank ___.','bin',['bin','ist','habe']],['Które jest poprawne?','Ich weiß, dass du recht hast.',['Ich weiß, dass du recht hast.','Ich weiß, dass du hast recht.','Ich weiß, dass hast du recht.']],['Wenn das Wetter gut ist, ___ wir wandern.','gehen',['gehen','wir gehen','gegangen']],['Ich bin zu Hause, denn ich ___ müde.','bin',['bin','— (na końcu)','sein']]]},
{id:'perfekt',title:'Perfekt: jak mówi się o przeszłości',short:'haben/sein + Partizip II',
body:`<p>W mowie przeszłość to prawie zawsze Perfekt: <b>haben/sein</b> (odmienione, 2. miejsce) + <b>Partizip II</b> (na końcu). Präteritum zostaje dla <i>war, hatte, konnte, musste, wollte</i>.</p>
<div class="ex">Ich <mark>habe</mark> gestern lange <mark>geschlafen</mark>. <small>(spałem wczoraj długo)</small></div>
<div class="ex">Wir <mark>sind</mark> nach Zürich <mark>gefahren</mark>. <small>(pojechaliśmy do Zurychu)</small></div>
<p><b>sein</b>: ruch z miejsca na miejsce i zmiana stanu (gehen, fahren, kommen, aufstehen, einschlafen) oraz sein i bleiben. Reszta: <b>haben</b>.</p>
<p>Rozdzielne: ge- w środku (auf<b>ge</b>standen). Na -ieren i z be-, ver-, er-: bez ge- (studiert, verstanden). Regularne: ge-…-<b>t</b> (gemacht), nieregularne: ge-…-<b>en</b> (gefahren).</p>`,
quiz:[['Ich ___ spät aufgestanden.','bin',['bin','habe','werde']],['Wir ___ eine Pizza gegessen.','haben',['haben','sind','werden']],['Partizip II od "vorbereiten":','vorbereitet',['vorbereitet','gevorbereitet','vorgebereitet']],['Partizip II od "verlieren":','verloren',['verloren','geverloren','verliert']]]},
{id:'trenn',title:'Czasowniki rozdzielne i zu',short:'aufstehen, um … zu, ohne … zu',
body:`<p>Przedrostek odpada i ląduje na końcu zdania głównego.</p>
<div class="ex">aufstehen → Ich <mark>stehe</mark> um sieben <mark>auf</mark>. <small>(wstaję o siódmej)</small></div>
<div class="ex">W zdaniu podrzędnym wraca: …, weil ich um sieben <mark>aufstehe</mark>.</div>
<p>Rozdzielne: ab-, an-, auf-, aus-, ein-, mit-, nach-, vor-, weg-, zu-, zurück-. Nierozdzielne: be-, ge-, er-, ver-, zer-, ent-, emp-, miss-.</p>
<p><b>zu + bezokolicznik</b> (po przecinku, <i>zu</i> tuż przed czasownikiem; z rozdzielnym w środku: auf<mark>zu</mark>stehen):</p>
<div class="ex"><mark>um … zu</mark> = żeby: Ich lerne Deutsch, <mark>um</mark> Freunde <mark>zu</mark> finden. <small>(uczę się, żeby znaleźć znajomych)</small></div>
<div class="ex"><mark>ohne … zu</mark> = bez (robienia): Er ging, <mark>ohne</mark> etwas <mark>zu</mark> sagen. <small>(wyszedł, nic nie mówiąc)</small></div>
<div class="ex"><mark>statt … zu</mark> = zamiast: Statt <mark>zu</mark> lernen, schaut er Serien. <small>(zamiast się uczyć, ogląda seriale)</small></div>
<div class="ex">Lust / Zeit / Angst haben, … <mark>zu</mark>: Ich habe Lust, mit<mark>zu</mark>kommen. <small>(mam ochotę iść razem)</small></div>
<p>Ten sam podmiot w obu częściach. Inny podmiot: <b>damit</b> (<i>Ich erkläre es, damit du es verstehst</i>). Po können, müssen, wollen, dürfen, sollen <i>zu</i> nie ma.</p>`,
quiz:[['Ich ___ dich um acht ___. (abholen)','hole … ab',['hole … ab','abhole … —','ab … hole']],['…, weil ich heute früh ___.','aufstehe',['aufstehe','stehe auf','auf stehe']],['Który NIE jest rozdzielny?','verstehen',['verstehen','einkaufen','anrufen']],['Hast du Lust ___?','mitzukommen',['mitzukommen','zu mitkommen','mitkommen zu']],['Ich spare Geld, ___ ein Auto ___ kaufen.','um … zu',['um … zu','damit … zu','ohne … zu']],['Er ging, ___ etwas ___ sagen. (nic nie mówiąc)','ohne … zu',['ohne … zu','um … zu','statt … zu']]]},
{id:'kasus',title:'Przypadki i przyimki',short:'mit + Dativ, für + Akkusativ',
body:`<div class="scroll"><table class="gt"><tr><th></th><th class="g-m">der</th><th class="g-f">die</th><th class="g-n">das</th><th class="g-p">mn.</th></tr><tr><td class="c-nom">Nom</td><td class="g-m">der</td><td class="g-f">die</td><td class="g-n">das</td><td class="g-p">die</td></tr><tr><td class="c-akk">Akk</td><td class="g-m"><b>den</b></td><td class="g-f">die</td><td class="g-n">das</td><td class="g-p">die</td></tr><tr><td class="c-dat">Dat</td><td class="g-m"><b>dem</b></td><td class="g-f"><b>der</b></td><td class="g-n"><b>dem</b></td><td class="g-p"><b>den</b> + -n</td></tr></table></div><p class="muted">Kolor tekstu = rodzaj (<b class="g-m">der</b> <b class="g-f">die</b> <b class="g-n">das</b> <b class="g-p">mn.</b>), kolor tła etykiety = przypadek. Podkreślone = zmiana względem Nom.</p>
<p><b class="c-nom">Nom</b> kto? co? · <b class="c-akk">Akk</b> kogo? co? (dopełnienie, kierunek) · <b class="c-dat">Dat</b> komu? czemu? · <b class="c-gen">Gen</b> czyj? (rzadko w mowie)</p>
<p><b>Zawsze Dativ:</b> aus (z), bei (u, przy), mit (z), nach (po; do miast), seit (od, odkąd), von (od, z), zu (do kogoś, gdzieś). <b>Zawsze Akkusativ:</b> durch (przez), für (dla), gegen (przeciw), ohne (bez), um (wokół; o godzinie).</p>
<p><b>Zmienne</b> (in w, an przy, auf na, über nad, unter pod, vor przed, hinter za, neben obok, zwischen między): wohin? (dokąd, ruch) → Akk, wo? (gdzie, stan) → Dat.</p>
<div class="ex">Ich gehe <mark>in <b class="g-p">die</b></mark> Berge. <small>(idę w góry)</small></div><div class="ex">Ich bin <mark>in <b class="g-p">den</b></mark> Bergen. <small>(jestem w górach)</small></div>`,
quiz:[['Danke, dass du mit ___ sprichst.','mir',['mir','mich','ich']],['Das ist für ___.','dich',['dich','dir','du']],['Wir fahren in ___ Berge.','die',['die','den','der']],['Ich wohne bei ___ Familie.','einer',['einer','eine','einem']]]},
{id:'konj',title:'Uprzejmie i hipotetycznie (Konjunktiv II)',short:'könnte, würde, hätte, wäre',
body:`<p>Konjunktiv II = uprzejmość i „gdyby”. Cztery formy załatwiają większość sytuacji:</p>
<div class="ex"><mark>Könntest</mark> du mir helfen? (mógłbyś)</div>
<div class="ex">Ich <mark>hätte</mark> gern ein Bier. (poproszę)</div>
<div class="ex">Das <mark>wäre</mark> super. (byłoby)</div>
<div class="ex">Ich <mark>würde</mark> gern mitkommen. (poszedłbym)</div>
<p>Przeszłość: hätte/wäre + Partizip II: <i>Wenn ich das gewusst hätte, wäre ich gekommen.</i> <small>(gdybym to wiedział, przyszedłbym)</small></p>`,
quiz:[['___ du das wiederholen?','Könntest',['Könntest','Konntest','Kanntest']],['Wenn ich Zeit ___, würde ich mitkommen.','hätte',['hätte','habe','hatte']],['Ich ___ gern einen Kaffee.','hätte',['hätte','wäre','würde']],['Das ___ toll!','wäre',['wäre','würde','hätte']]]},
{id:'partikel',title:'Partykuły: brzmij jak człowiek',short:'doch, mal, halt, ja, denn',
body:`<p>Małe słówka, które nadają mowie naturalność.</p>
<div class="ex"><mark>mal</mark> łagodzi prośbę: Warte mal. <small>(poczekaj chwilę)</small></div>
<div class="ex"><mark>doch</mark> zachęca: Komm doch mit! <small>(no chodź z nami)</small> Po przeczeniu = „a właśnie że tak”: „Du kommst nicht?“ – „Doch!“</div>
<div class="ex"><mark>denn</mark> w pytaniu, z ciekawości: Wo wohnst du denn? <small>(a gdzie ty mieszkasz?)</small></div>
<div class="ex"><mark>halt / eben</mark> "no po prostu": So ist das halt. <small>(tak już jest)</small></div>
<div class="ex"><mark>ja</mark> "przecież": Du kennst ihn ja. <small>(przecież go znasz)</small></div>`,
quiz:[['"Kommst du nicht?" Chcesz powiedzieć, że owszem:','Doch!',['Doch!','Ja!','Nein!']],['Łagodna prośba: Schau ___!','mal',['mal','denn','eben']],['Ciekawość: Woher kommst du ___?','denn',['denn','halt','mal']]]},
{id:'adj',title:'Końcówki przymiotników w praktyce',short:'ein großer, der große, einen großen',
body:`<p>Końcówka pokazuje rodzaj. Pokazał go już rodzajnik → przymiotnik ma <b>-e</b> lub <b>-en</b>. Nie pokazał (ein…, brak rodzajnika) → przymiotnik bierze końcówkę rodzajnika: <b class="g-m">-er</b> (<b class="g-m">der</b>), <b class="g-f">-e</b> (<b class="g-f">die</b>), <b class="g-n">-es</b> (<b class="g-n">das</b>).</p>
<h3>po der / die / das</h3><div class="scroll"><table class="gt"><tr><th></th><th class="g-m">m</th><th class="g-f">f</th><th class="g-n">n</th><th class="g-p">mn.</th></tr><tr><td class="c-nom">Nom</td><td class="g-m">der gro<b>ße</b></td><td class="g-f">die gro<b>ße</b></td><td class="g-n">das gro<b>ße</b></td><td class="g-p">die gro<b>ßen</b></td></tr><tr><td class="c-akk">Akk</td><td class="g-m">den gro<b>ßen</b></td><td class="g-f">die gro<b>ße</b></td><td class="g-n">das gro<b>ße</b></td><td class="g-p">die gro<b>ßen</b></td></tr><tr><td class="c-dat">Dat</td><td class="g-m">dem gro<b>ßen</b></td><td class="g-f">der gro<b>ßen</b></td><td class="g-n">dem gro<b>ßen</b></td><td class="g-p">den gro<b>ßen</b></td></tr></table></div><h3>po ein / kein / mein</h3><div class="scroll"><table class="gt"><tr><th></th><th class="g-m">m</th><th class="g-f">f</th><th class="g-n">n</th><th class="g-p">mn.</th></tr><tr><td class="c-nom">Nom</td><td class="g-m">ein gro<b>ßer</b></td><td class="g-f">eine gro<b>ße</b></td><td class="g-n">ein gro<b>ßes</b></td><td class="g-p">keine gro<b>ßen</b></td></tr><tr><td class="c-akk">Akk</td><td class="g-m">einen gro<b>ßen</b></td><td class="g-f">eine gro<b>ße</b></td><td class="g-n">ein gro<b>ßes</b></td><td class="g-p">keine gro<b>ßen</b></td></tr><tr><td class="c-dat">Dat</td><td class="g-m">einem gro<b>ßen</b></td><td class="g-f">einer gro<b>ßen</b></td><td class="g-n">einem gro<b>ßen</b></td><td class="g-p">keinen gro<b>ßen</b></td></tr></table></div><h3>bez rodzajnika</h3><div class="scroll"><table class="gt"><tr><th></th><th class="g-m">m</th><th class="g-f">f</th><th class="g-n">n</th><th class="g-p">mn.</th></tr><tr><td class="c-nom">Nom</td><td class="g-m">gro<b>ßer</b> Kaffee</td><td class="g-f">gro<b>ße</b> Pizza</td><td class="g-n">gro<b>ßes</b> Zimmer</td><td class="g-p">gro<b>ße</b> Berge</td></tr><tr><td class="c-akk">Akk</td><td class="g-m">gro<b>ßen</b> Kaffee</td><td class="g-f">gro<b>ße</b> Pizza</td><td class="g-n">gro<b>ßes</b> Zimmer</td><td class="g-p">gro<b>ße</b> Berge</td></tr><tr><td class="c-dat">Dat</td><td class="g-m">gro<b>ßem</b> Kaffee</td><td class="g-f">gro<b>ßer</b> Pizza</td><td class="g-n">gro<b>ßem</b> Zimmer</td><td class="g-p">gro<b>ßen</b> Bergen</td></tr></table></div><p class="muted">Skrót: -en wszędzie, poza Nom (m, f, n) i Akk (f, n). Dativ i liczba mnoga: prawie zawsze -en.</p>`,
quiz:[['Ich hätte gern einen ___ Kaffee.','großen',['großen','großer','große']],['Das ist ein ___ Zimmer.','schönes',['schönes','schöne','schöner']],['mit meinem ___ Freund','neuen',['neuen','neuem','neuer']]]},
{id:'ktora',title:'Godziny po szwajcarsku i niemiecku',short:'halb acht = 7:30',
body:`<div class="ex"><mark>halb acht</mark> = 7:30 (pół do ósmej, jak po polsku)</div>
<div class="ex"><mark>Viertel nach / vor acht</mark> = 8:15 / 7:45</div>
<div class="ex"><mark>fünf vor halb acht</mark> = 7:25</div>
<p>W części Niemiec i Austrii spotkasz też <i>viertel acht</i> (7:15) i <i>drei viertel acht</i> (7:45). Przy umawianiu się dopytaj cyframi.</p>`,
quiz:[['halb neun to:','8:30',['8:30','9:30','9:00']],['Viertel vor sechs to:','5:45',['5:45','6:15','6:45']],['fünf nach halb drei to:','2:35',['2:35','3:35','2:25']]]}
];
