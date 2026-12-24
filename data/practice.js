// Rozmówki: niemiecki|polski
window.PHRASES = [
['W Liechtensteinie',`
Nehmen Sie auch Euro?|Przyjmujecie euro?
Wo ist der nächste Coop oder die nächste Migros?|Gdzie jest najbliższy Coop albo Migros?
Fährt der LIEmobil-Bus auch am Sonntag?|Czy autobus LIEmobil jeździ też w niedzielę?
Wie komme ich nach Feldkirch?|Jak dojechać do Feldkirch?
Muss ich in Sargans umsteigen?|Czy muszę się przesiąść w Sargans?
Wo ist die Universität in Vaduz?|Gdzie w Vaduz jest uniwersytet?
Ich wohne in Schaan.|Mieszkam w Schaan.
Wie komme ich nach Malbun?|Jak dojechać do Malbun?
Kostet das mehr mit ausländischer Karte?|Czy zagraniczną kartą wychodzi drożej?
Wie viel ist das in Franken?|Ile to we frankach?
`],
['Ratunek w rozmowie',`
Sprechen Sie bitte etwas langsamer.|Proszę mówić trochę wolniej.
Können Sie das bitte wiederholen?|Może pan powtórzyć?
Entschuldigung, ich habe das nicht verstanden.|Przepraszam, nie zrozumiałem.
Ich lerne noch Deutsch.|Jeszcze uczę się niemieckiego.
Können wir Hochdeutsch sprechen?|Możemy mówić w Hochdeutsch?
Wie heißt das auf Deutsch?|Jak to się nazywa po niemiecku?
Können Sie das aufschreiben?|Może pan to zapisać?
Sprechen Sie Englisch?|Mówi pan po angielsku?`],
['Pierwszy dzień',`
Ich bin der neue Austauschstudent.|Jestem nowym studentem z wymiany.
Wo bekomme ich den Schlüssel?|Gdzie dostanę klucz?
Wie ist das WLAN-Passwort?|Jakie jest hasło do wifi?
Wo ist der nächste Supermarkt?|Gdzie najbliższy supermarket?
Wo kann ich mein Auto parken?|Gdzie mogę zaparkować?
Wie komme ich zur Universität?|Jak dojść na uniwersytet?
Wann muss ich die Miete bezahlen?|Kiedy muszę zapłacić czynsz?
Wohin kommt der Müll?|Gdzie wyrzuca się śmieci?`],
['W drodze',`
Fährt dieser Bus nach Vaduz?|Czy ten autobus jedzie do Vaduz?
Einmal hin und zurück, bitte.|Bilet w obie strony, proszę.
Gibt es eine Ermäßigung für Studenten?|Jest zniżka studencka?
Wo muss ich umsteigen?|Gdzie się przesiąść?
Sagen Sie mir bitte, wann ich aussteigen muss.|Proszę powiedzieć, kiedy mam wysiąść.
Einmal volltanken, bitte.|Do pełna, proszę.`],
['Sklep i knajpa',`
Ich hätte gern das hier.|Poproszę to.
Was kostet das?|Ile to kosztuje?
Kann ich mit Karte zahlen?|Mogę płacić kartą?
Ein Glas Leitungswasser, bitte.|Szklankę kranówki, proszę.
Die Rechnung, bitte.|Rachunek proszę.
Zum Mitnehmen, bitte.|Na wynos, proszę.
Ich schaue mich nur um.|Tylko się rozglądam.`],
['Stok i szlak',`
Ist die Piste offen?|Czy trasa jest otwarta?
Wie ist die Lawinenlage?|Jakie jest zagrożenie lawinowe?
Ist hier noch frei?|Czy tu jeszcze wolne?
Welchen Weg empfehlen Sie?|Którą drogę pan poleca?
Wann fährt die letzte Gondel?|O której ostatnia gondola?
Geht es euch gut?|Wszystko z wami dobrze?`],
['Nagły wypadek',`
Ich brauche Hilfe!|Potrzebuję pomocy!
Rufen Sie bitte einen Rettungswagen!|Proszę wezwać karetkę!
Es gab einen Unfall.|Był wypadek.
Er ist nicht ansprechbar.|On nie reaguje.
Wir sind auf dem Wanderweg bei Malbun.|Jesteśmy na szlaku przy Malbun.
Ich kann nicht mehr laufen.|Nie mogę dalej iść.
Mein Geldbeutel wurde gestohlen.|Ukradziono mi portfel.`]
];
// Mówienie: temat|zwroty na start
window.TOPICS = `
Przedstaw się nowej osobie|Ich heiße… / Ich komme aus… / Ich studiere…
Opisz swój dzisiejszy dzień|Zuerst habe ich… / Danach… / Am Abend…
Co robiłeś w ostatni weekend?|Am Samstag bin ich… / Dann haben wir…
Opowiedz o swoim kanale|Ich habe einen Kanal über… / Am liebsten filme ich…
Twoja najlepsza wycieczka w góry|Letzten Winter war ich… / Die Aussicht war…
Czemu Liechtenstein?|Ich habe mich beworben, weil… / Ich wollte…
Opisz swoje miasto|Ich komme aus… / Dort gibt es…
Opisz swój pokój|In meinem Zimmer steht… / Neben dem Bett…
Plany na przyszły tydzień|Nächste Woche will ich… / Vielleicht…
Zimowy sprzęt, bez którego nie wychodzisz|Ich nehme immer… mit, weil…
Ulubione jedzenie i jak je zrobić|Zuerst schneidet man… / Dann…
Zaproś kogoś na wypad w góry|Hast du Lust… / Wir könnten… / Treffen wir uns…
Zgłoś usterkę w mieszkaniu|Seit gestern… / Könnten Sie bitte…
Poleć film albo serial|Ich habe neulich… gesehen. Es geht um…
Lato czy zima?|Ich mag… lieber als…, weil…
Gdybyś miał wolny miesiąc|Ich würde… / Ich hätte endlich Zeit, um…
Coś, co cię ostatnio zdziwiło|Es hat mich überrascht, dass…
Jak się uczysz języków?|Am besten lerne ich, wenn…
`;
// Symulacje: q = co słyszysz; opcje: [odpowiedź, dobra?, wyjaśnienie]
window.SIMS = [
{id:'nachbar',title:'Sąsiad zagaduje',turns:[
 ['Hoi! Du bist neu hier, gell?',[['Ja, ich bin seit gestern hier.',1,'seit + czas teraźniejszy'],['Ja, ich bin hier von gestern.',0,'"von gestern" to "zacofany". Mówi się seit gestern.'],['Ja, ich war hier seit gestern.',0,'Trwa nadal, więc czas teraźniejszy: ich bin.']]],
 ['Und, wie gefällt es dir?',[['Mir gefällt es richtig gut.',1,'gefallen + Dativ'],['Ich gefalle es gut.',0,'To znaczyłoby, że ty się podobasz. Poprawnie: Mir gefällt es.'],['Es gefällt mich gut.',0,'gefallen łączy się z celownikiem: mir.']]],
 ['Wenn du was brauchst, klingel einfach.',[['Das ist nett, danke!',1,'Naturalna odpowiedź'],['Nein, ich brauche nichts von dir.',0,'Brzmi szorstko.'],['Bitte schön.',0,'Bitte schön mówi ten, kto daje.']]]]},
{id:'bar',title:'Zaproszenie na wieczór',turns:[
 ['Wir gehen noch was trinken. Kommst du mit?',[['Klar, ich bin dabei!',1,'Luźno i naturalnie'],['Ja, ich komme damit.',0,'damit = z tym. "Idę z wami" to ich komme mit.'],['Ja, ich will bekommen.',0,'bekommen = dostać, nie "przyjść".']]],
 ['Was nimmst du?',[['Ich nehme ein Bier.',1,'nehmen przy zamawianiu'],['Ich werde ein Bier.',0,'To znaczy "stanę się piwem".'],['Ich nehme einen Bier.',0,'das Bier → ein Bier.']]],
 ['Noch eins?',[['Nein danke, ich muss noch fahren.',1,'Jasno i grzecznie'],['Nein danke, ich muss noch gefahren.',0,'Po muss stoi bezokolicznik: fahren.'],['Nein, danke, ich bin voll.',0,'voll po niemiecku sugeruje "pijany". Powiedz satt albo ich habe genug.']]]]},
{id:'bus2',title:'Kierowca autobusu',turns:[
 ['Wohin wollen Sie?',[['Nach Triesenberg, bitte.',1,'nach + miejscowość'],['Zu Triesenberg, bitte.',0,'Przed nazwą miejscowości: nach.'],['In Triesenberg, bitte.',0,'in z celownikiem to "w", nie "do".']]],
 ['Einfach oder retour?',[['Retour, bitte.',1,'retour = w obie strony (CH/FL), w DE: hin und zurück'],['Ja, bitte.',0,'Pytanie jest "w jedną czy w obie".'],['Zurück, bitte.',0,'Samo zurück to "z powrotem". Powiedz retour albo hin und zurück.']]],
 ['Haben Sie ein Halbtax?',[['Nein, ich habe keins.',1,'Halbtax to karta zniżkowa na pół ceny'],['Nein, ich habe nicht eins.',0,'Przeczenie z rzeczownikiem: kein.'],['Nein, ich bin nicht.',0,'Pytanie o posiadanie: ich habe.']]]]},
{id:'dozent',title:'Rozmowa z wykładowcą',turns:[
 ['Sie wollten mit mir sprechen?',[['Ja, hätten Sie kurz Zeit?',1,'Uprzejme hätten'],['Ja, hast du kurz Zeit?',0,'Do wykładowcy: Sie.'],['Ja, haben du Zeit?',0,'Forma nie pasuje: haben Sie.']]],
 ['Natürlich. Worum geht es?',[['Es geht um die Abgabefrist.',1,'es geht um + biernik'],['Es geht über die Abgabefrist.',0,'Utarty zwrot to es geht um.'],['Ich gehe um die Frist.',0,'Bezosobowo: es geht.']]],
 ['Bis wann brauchen Sie mehr Zeit?',[['Wäre Montag möglich?',1,'Uprzejme Wäre'],['Ich will bis Montag.',0,'Zbyt żądająco.'],['Seit Montag wäre gut.',0,'"Do" to bis, seit to "od".']]]]},
{id:'piste2',title:'Ktoś upadł na stoku',turns:[
 ['Au! Mein Bein!',[['Alles okay? Kannst du aufstehen?',1,'Krótko i konkretnie'],['Alles klar? Kannst du stehen auf?',0,'W pytaniu z können cały czasownik na końcu: aufstehen.'],['Bist du gut? Kannst du aufstehen?',0,'Kalka z angielskiego. Alles okay?']]],
 ['Nein, es tut total weh.',[['Bleib liegen, ich rufe Hilfe.',1,'Dobra reakcja'],['Bleib liegen, ich rufe dich Hilfe.',0,'"Wezwę pomoc" bez dich.'],['Bleib legen, ich rufe Hilfe.',0,'legen = kłaść, liegen = leżeć.']]],
 ['Wo sind wir überhaupt?',[['An der roten Piste, kurz unter der Bergstation.',1,'an + Dativ'],['Auf die rote Piste.',0,'Położenie (wo?) wymaga celownika.'],['Bei rote Piste.',0,'Brakuje rodzajnika i końcówki: bei der roten Piste.']]]]},
{id:'coop',title:'Przy kasie',turns:[
 ['Haben Sie eine Supercard?',[['Nein, leider nicht.',1,'Krótko i grzecznie. Supercard to karta lojalnościowa Coopa.'],['Nein, ich habe nicht Supercard.',0,'Przed rzeczownikiem: keine Supercard.'],['Nein, ich bin keine.',0,'Pytanie o posiadanie: ich habe keine.']]],
 ['Brauchen Sie einen Sack?',[['Ja, einen kleinen, bitte.',1,'der Sack → einen kleinen (Akkusativ)'],['Ja, ein klein, bitte.',0,'der Sack w bierniku: einen kleinen.'],['Ja, ich brauche Tasche nehmen.',0,'brauchen łączy się tu z samym rzeczownikiem: Ja, eine Tasche, bitte.']]],
 ['Zahlen Sie bar oder mit Karte?',[['Mit Karte, bitte.',1,'mit Karte, bez rodzajnika'],['Bei Karte, bitte.',0,'Płaci się mit Karte.'],['Ich zahle die Karte.',0,'To znaczy, że płacisz za kartę. Poprawnie: mit Karte.']]],
 ['Möchten Sie den Kassenzettel?',[['Nein danke, brauche ich nicht.',1,'W mowie „das” na początku często znika.'],['Nein danke, ich möchte nicht ihn.',0,'nicht stoi za zaimkiem: ich möchte ihn nicht.'],['Nein danke, ich will keinen Zettel nicht.',0,'Po niemiecku jest tylko jedno przeczenie.']]]]},
{id:'gemeinde',title:'Meldunek w gminie',turns:[
 ['Grüezi, was kann ich für Sie tun?',[['Ich möchte mich gern anmelden.',1,'sich anmelden = zameldować się'],['Ich möchte gern anmelden.',0,'Brakuje mich: sich anmelden.'],['Ich will mich melden.',0,'sich melden = odezwać się, zgłosić się.']]],
 ['Seit wann wohnen Sie hier?',[['Seit dem ersten Februar.',1,'seit + Dativ: dem ersten'],['Seit den ersten Februar.',0,'Po seit jest celownik: dem ersten.'],['Vor dem ersten Februar.',0,'vor = przed. Pytanie jest „od kiedy”.']]],
 ['Haben Sie den Mietvertrag dabei?',[['Ja, hier bitte.',1,'dabeihaben = mieć przy sobie'],['Ja, ich habe es dabei.',0,'der Mietvertrag → ihn: ich habe ihn dabei.'],['Ja, ich bin dabei.',0,'To znaczy „piszę się na to”.']]],
 ['Sie müssen hier noch unterschreiben.',[['Klar. Wo genau?',1,'Naturalnie i krótko'],['Klar. Wohin genau?',0,'Miejsce podpisu: wo.'],['Klar. Ich schreibe unter.',0,'unterschreiben jest nierozdzielne: ich unterschreibe.']]]]},
{id:'arzt2',title:'Telefon do lekarza',turns:[
 ['Praxis Doktor Marxer, guten Tag.',[['Guten Tag, ich hätte gern einen Termin.',1,'Uprzejme hätte gern'],['Guten Tag, ich will Termin.',0,'Zbyt ostro i brakuje rodzajnika: einen Termin.'],['Guten Tag, ich habe gern einen Termin.',0,'Prośba wymaga hätte: ich hätte gern.']]],
 ['Worum geht es denn?',[['Ich habe seit drei Tagen Halsschmerzen.',1,'seit + Dativ, czas teraźniejszy'],['Ich habe seit drei Tage Halsschmerzen.',0,'Celownik liczby mnogiej: drei Tagen.'],['Mein Hals macht weh seit drei Tagen.',0,'Mówi się: Mein Hals tut weh.']]],
 ['Passt es Ihnen morgen um zehn?',[['Ja, das passt mir gut.',1,'passen + Dativ'],['Ja, das passt mich gut.',0,'passen łączy się z celownikiem: mir.'],['Ja, ich passe gut.',0,'To termin pasuje, nie ty: das passt mir.']]]]},
{id:'wg2',title:'Współlokator i sprzątanie',turns:[
 ['Du, die Küche sieht schlimm aus.',[['Stimmt, sorry. Ich räume gleich auf.',1,'aufräumen: ich räume auf'],['Stimmt, sorry. Ich aufräume gleich.',0,'aufräumen się rozdziela: ich räume auf.'],['Stimmt, sorry. Ich räume gleich aus.',0,'ausräumen = opróżnić, np. zmywarkę.']]],
 ['Wer ist eigentlich mit dem Müll dran?',[['Ich glaube, ich bin dran.',1,'dran sein = mieć swoją kolej'],['Ich glaube, ich habe dran.',0,'Zwrot ma czasownik sein: ich bin dran.'],['Ich glaube, es ist mein Reihe.',0,'die Reihe, a zwrot to: ich bin an der Reihe.']]],
 ['Kochen wir heute zusammen?',[['Gern, worauf hast du Lust?',1,'Lust haben auf → worauf'],['Gern, was hast du Lust?',0,'Lust haben auf, więc pytasz: worauf.'],['Gern, auf wen hast du Lust?',0,'auf wen pyta o osobę.']]]]},
{id:'verleih',title:'Wypożyczalnia nart',turns:[
 ['Hoi, was darf es sein?',[['Ich würde gern Ski ausleihen.',1,'ausleihen = wypożyczyć od kogoś'],['Ich würde gern Ski verleihen.',0,'verleihen = wypożyczać komuś.'],['Ich würde gern Ski ausgeliehen.',0,'Po würde stoi bezokolicznik: ausleihen.']]],
 ['Für wie lange?',[['Für das ganze Wochenende.',1,'für + Akkusativ'],['Für dem ganzen Wochenende.',0,'Po für jest biernik: das ganze.'],['Seit dem Wochenende.',0,'seit = od. Pytanie jest „na jak długo”.']]],
 ['Wie gut fährst du denn?',[['Ziemlich gut, meistens schwarze Pisten.',1,'Konkretnie, od razu wiadomo, jakie narty'],['Ziemlich Gute, meistens schwarze Pisten.',0,'Pytanie „jak?”: gut, bez końcówki.'],['Ich kann gut Ski zu fahren.',0,'Po können nie ma zu.']]],
 ['Drückt der Schuh irgendwo?',[['Ja, vorne an den Zehen.',1,'an + Dativ: an den Zehen'],['Ja, vorne an die Zehen.',0,'Gdzie? Celownik: an den Zehen.'],['Ja, er drückt mich vor.',0,'vor to przyimek. Z przodu to vorne.']]]]},
{id:'date2',title:'Umawianie się',turns:[
 ['Hast du am Freitag schon was vor?',[['Nein, noch nichts. Warum?',1,'etwas vorhaben = mieć plany'],['Nein, ich habe nicht vor. Warum?',0,'Brakuje nichts: ich habe nichts vor.'],['Nein, noch nicht was.',0,'„Jeszcze nic” to noch nichts.']]],
 ['Wollen wir was essen gehen?',[['Ja, total gern! Wohin denn?',1,'Dokąd: wohin'],['Ja, total gern! Wo gehen wir hin zu?',0,'Samo wohin albo wo … hin wystarczy.'],['Ja, ich will essen dich.',0,'To znaczy „chcę cię zjeść”. Powiedz: mit dir essen.']]],
 ['Ich hol dich um sieben ab, okay?',[['Super, ich freue mich!',1,'sich freuen = cieszyć się'],['Super, ich freue!',0,'Brakuje mich: ich freue mich.'],['Super, ich bin froh dich.',0,'Mówi się: ich freue mich auf dich.']]]]},
{id:'zug2',title:'Spóźniony pociąg',turns:[
 ['Entschuldigung, ist das der Zug nach Buchs?',[['Ja, aber er hat Verspätung.',1,'Verspätung haben = być opóźnionym'],['Ja, aber er ist Verspätung.',0,'Verspätung łączy się z haben.'],['Ja, aber er ist spät Verspätung.',0,'Albo er hat Verspätung, albo er ist zu spät.']]],
 ['Oh nein. Wie viel denn?',[['Etwa zwanzig Minuten.',1,'etwa = około'],['Etwas zwanzig Minuten.',0,'etwas = coś, trochę. Około to etwa.'],['Um zwanzig Minuten.',0,'Um podaje godzinę. Około to etwa albo ungefähr.']]],
 ['Dann verpasse ich meinen Anschluss.',[['Frag mal den Schaffner, der weiß das bestimmt.',1,'fragen + Akkusativ'],['Frag mal dem Schaffner, der weiß das bestimmt.',0,'fragen łączy się z biernikiem: den Schaffner.'],['Bitte mal den Schaffner, der kennt das bestimmt.',0,'bitten = prosić. Pytać to fragen, wiedzieć to wissen.']]]]}
];
