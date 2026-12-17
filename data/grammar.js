window.GRAMMAR = [
{id:'ende',title:'Czasownik na końcu (Twój błąd nr 1)',short:'dass, weil, wenn, ob, obwohl…',
body:`<p>Po spójniku podrzędnym odmieniony czasownik idzie na sam koniec.</p>
<div class="ex">Ich bin müde. → …, <mark>weil</mark> ich müde <mark>bin</mark>.</div>
<div class="ex">Ich weiß nicht, <mark>ob</mark> er heute <mark>kommt</mark>.</div>
<div class="ex">…, <mark>dass</mark> ich viele Fehler <mark>mache</mark>.</div>
<p>Przy dwóch czasownikach odmieniony jest ostatni: <i>…, dass ich nicht kommen <b>kann</b></i>.</p>
<p>Gdy zdanie podrzędne stoi pierwsze, zdanie główne zaczyna się od czasownika: <i>Wenn es schneit, <b>bleiben</b> wir daheim.</i></p>
<p>Spójniki: weil, dass, wenn, als, ob, obwohl, bevor, nachdem, damit, falls, während, seit, bis. Bez zmiany szyku: und, aber, oder, denn, sondern.</p>`,
quiz:[['Ich komme nicht, weil ich krank ___.','bin',['bin','ist','habe']],['Które jest poprawne?','Ich weiß, dass du recht hast.',['Ich weiß, dass du recht hast.','Ich weiß, dass du hast recht.','Ich weiß, dass hast du recht.']],['Wenn das Wetter gut ist, ___ wir wandern.','gehen',['gehen','wir gehen','gegangen']],['Ich bin zu Hause, denn ich ___ müde.','bin',['bin','— (na końcu)','sein']]]},
{id:'perfekt',title:'Perfekt: jak mówi się o przeszłości',short:'haben/sein + Partizip II',
body:`<p>W mowie przeszłość to prawie zawsze Perfekt. Präteritum zostaje dla <i>war, hatte, konnte, musste, wollte</i>.</p>
<div class="ex">Ich <mark>habe</mark> gestern lange <mark>geschlafen</mark>.</div>
<div class="ex">Wir <mark>sind</mark> nach Zürich <mark>gefahren</mark>.</div>
<p><b>sein</b>: ruch z miejsca na miejsce i zmiana stanu (gehen, fahren, kommen, aufstehen, einschlafen) oraz sein i bleiben. Reszta: <b>haben</b>.</p>
<p>Czasowniki rozdzielne: ge- w środku (auf<b>ge</b>standen). Czasowniki na -ieren i z przedrostkami be-, ver-, er-: bez ge- (studiert, verstanden).</p>`,
quiz:[['Ich ___ spät aufgestanden.','bin',['bin','habe','werde']],['Wir ___ eine Pizza gegessen.','haben',['haben','sind','werden']],['Partizip II od "vorbereiten":','vorbereitet',['vorbereitet','gevorbereitet','vorgebereitet']],['Partizip II od "verlieren":','verloren',['verloren','geverloren','verliert']]]},
{id:'trenn',title:'Czasowniki rozdzielne',short:'aufstehen, mitkommen, anrufen…',
body:`<p>Przedrostek odpada i ląduje na końcu zdania głównego.</p>
<div class="ex">aufstehen → Ich <mark>stehe</mark> um sieben <mark>auf</mark>.</div>
<div class="ex">W zdaniu podrzędnym wraca: …, weil ich um sieben <mark>aufstehe</mark>.</div>
<div class="ex">Z zu: um das Referat vor<mark>zu</mark>bereiten.</div>
<p>Rozdzielne przedrostki: ab-, an-, auf-, aus-, ein-, mit-, nach-, vor-, weg-, zu-, zurück-. Nierozdzielne: be-, ge-, er-, ver-, zer-, ent-, emp-, miss-.</p>`,
quiz:[['Ich ___ dich um acht ___. (abholen)','hole … ab',['hole … ab','abhole … —','ab … hole']],['…, weil ich heute früh ___.','aufstehe',['aufstehe','stehe auf','auf stehe']],['Który NIE jest rozdzielny?','verstehen',['verstehen','einkaufen','anrufen']],['Hast du Lust ___?','mitzukommen',['mitzukommen','zu mitkommen','mitkommen zu']]]},
{id:'kasus',title:'Przypadki i przyimki',short:'mit + Dativ, für + Akkusativ',
body:`<table><tr><th></th><th>der</th><th>die</th><th>das</th><th>mn.</th></tr>
<tr><td>Nom</td><td>der</td><td>die</td><td>das</td><td>die</td></tr><tr><td>Akk</td><td>den</td><td>die</td><td>das</td><td>die</td></tr>
<tr><td>Dat</td><td>dem</td><td>der</td><td>dem</td><td>den + -n</td></tr></table>
<p><b>Zawsze Dativ:</b> aus, bei, mit, nach, seit, von, zu. <b>Zawsze Akkusativ:</b> durch, für, gegen, ohne, um.</p>
<p><b>Zmienne</b> (in, an, auf, über, unter, vor, hinter, neben, zwischen): wohin? → Akk, wo? → Dat.</p>
<div class="ex">Ich gehe <mark>in die</mark> Berge. / Ich bin <mark>in den</mark> Bergen.</div>`,
quiz:[['Danke, dass du mit ___ sprichst.','mir',['mir','mich','ich']],['Das ist für ___.','dich',['dich','dir','du']],['Wir fahren in ___ Berge.','die',['die','den','der']],['Ich wohne bei ___ Familie.','einer',['einer','eine','einem']]]},
{id:'konj',title:'Uprzejmie i hipotetycznie (Konjunktiv II)',short:'könnte, würde, hätte, wäre',
body:`<p>Cztery formy załatwiają większość sytuacji:</p>
<div class="ex"><mark>Könntest</mark> du mir helfen? (mógłbyś)</div>
<div class="ex">Ich <mark>hätte</mark> gern ein Bier. (poproszę)</div>
<div class="ex">Das <mark>wäre</mark> super. (byłoby)</div>
<div class="ex">Ich <mark>würde</mark> gern mitkommen. (poszedłbym)</div>
<p>Przeszłość: hätte/wäre + Partizip II: <i>Wenn ich das gewusst hätte, wäre ich gekommen.</i></p>`,
quiz:[['___ du das wiederholen?','Könntest',['Könntest','Konntest','Kanntest']],['Wenn ich Zeit ___, würde ich mitkommen.','hätte',['hätte','habe','hatte']],['Ich ___ gern einen Kaffee.','hätte',['hätte','wäre','würde']],['Das ___ toll!','wäre',['wäre','würde','hätte']]]},
{id:'partikel',title:'Partykuły: brzmij jak człowiek',short:'doch, mal, halt, ja, denn',
body:`<p>Małe słówka, które nadają mowie naturalność.</p>
<div class="ex"><mark>mal</mark> łagodzi prośbę: Warte mal.</div>
<div class="ex"><mark>doch</mark> zachęca: Komm doch mit! Także "a właśnie że tak" po przeczeniu.</div>
<div class="ex"><mark>denn</mark> w pytaniu, z ciekawości: Wo wohnst du denn?</div>
<div class="ex"><mark>halt / eben</mark> "no po prostu": So ist das halt.</div>
<div class="ex"><mark>ja</mark> "przecież": Du kennst ihn ja.</div>`,
quiz:[['"Kommst du nicht?" Chcesz powiedzieć, że owszem:','Doch!',['Doch!','Ja!','Nein!']],['Łagodna prośba: Schau ___!','mal',['mal','denn','eben']],['Ciekawość: Woher kommst du ___?','denn',['denn','halt','mal']]]},
{id:'adj',title:'Końcówki przymiotników w praktyce',short:'ein großer, der große, einen großen',
body:`<p>Zasada: ktoś musi pokazać rodzaj. Jeśli robi to rodzajnik, przymiotnik dostaje -e lub -en. Jeśli nie, przymiotnik przejmuje końcówkę.</p>
<div class="ex">der gro<mark>ße</mark> Kaffee / ein gro<mark>ßer</mark> Kaffee / Ich nehme einen gro<mark>ßen</mark> Kaffee.</div>
<div class="ex">das neu<mark>e</mark> Zimmer / ein neu<mark>es</mark> Zimmer</div>
<p>W Dativie i w liczbie mnogiej z rodzajnikiem prawie zawsze -en.</p>`,
quiz:[['Ich hätte gern einen ___ Kaffee.','großen',['großen','großer','große']],['Das ist ein ___ Zimmer.','schönes',['schönes','schöne','schöner']],['mit meinem ___ Freund','neuen',['neuen','neuem','neuer']]]},
{id:'ktora',title:'Godziny po szwajcarsku i niemiecku',short:'halb acht = 7:30',
body:`<div class="ex"><mark>halb acht</mark> = 7:30 (pół do ósmej, jak po polsku)</div>
<div class="ex"><mark>Viertel nach / vor acht</mark> = 8:15 / 7:45</div>
<div class="ex"><mark>fünf vor halb acht</mark> = 7:25</div>
<p>W części Niemiec i Austrii spotkasz też <i>viertel acht</i> (7:15) i <i>drei viertel acht</i> (7:45). Przy umawianiu się dopytaj cyframi.</p>`,
quiz:[['halb neun to:','8:30',['8:30','9:30','9:00']],['Viertel vor sechs to:','5:45',['5:45','6:15','6:45']],['fünf nach halb drei to:','2:35',['2:35','3:35','2:25']]]}
];
