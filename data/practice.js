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
 ['Wo sind wir überhaupt?',[['An der roten Piste, kurz unter der Bergstation.',1,'an + Dativ'],['Auf die rote Piste.',0,'Położenie (wo?) wymaga celownika.'],['Bei rote Piste.',0,'Brakuje rodzajnika i końcówki: bei der roten Piste.']]]]}
];
