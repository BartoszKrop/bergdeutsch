// polski|niemiecki (warianty po ##)|wskazówka
window.SENTENCES = [];
const addSet = (id, name, level, text) => SENTENCES.push({id, name, level, text});
addSet('talk','Small talk',1,`
Cześć, jestem Bartosz i przyjechałem z Polski.|Hallo, ich bin Bartosz und komme aus Polen.##Hi, ich heiße Bartosz und ich komme aus Polen.|heißen / kommen aus
Jestem tu na semestr na wymianie.|Ich bin für ein Semester hier auf Erasmus.##Ich bin für ein Semester im Austausch hier.##Ich bin hier für ein Semester auf Erasmus.##Für ein Semester bin ich hier auf Erasmus.|das Semester
A ty? Skąd jesteś i co studiujesz?|Und du? Woher kommst du und was studierst du?|
Mój niemiecki trochę zardzewiał.|Mein Deutsch ist etwas eingerostet.##Mein Deutsch ist ein bisschen eingerostet.|eingerostet
Mów proszę trochę wolniej.|Sprich bitte etwas langsamer.##Sprich bitte ein bisschen langsamer.|tryb rozkazujący: sprich
Możesz to powtórzyć?|Kannst du das wiederholen?##Kannst du das noch mal sagen?|
Nie zrozumiałem ostatniego zdania.|Ich habe den letzten Satz nicht verstanden.##Den letzten Satz habe ich nicht verstanden.|der Satz → den Satz
Jak to się mówi po niemiecku?|Wie sagt man das auf Deutsch?|
Od jak dawna tu mieszkasz?|Seit wann wohnst du hier?##Wie lange wohnst du schon hier?##Wie lange wohnst du hier schon?|seit + czas teraźniejszy
Miło było cię poznać.|Es war schön, dich kennenzulernen.##Schön, dich kennengelernt zu haben.|zu w środku: kennenzulernen
Czym się zajmujesz w wolnym czasie?|Was machst du in deiner Freizeit?|
Prowadzę kanał o zimie i górach.|Ich habe einen Kanal über Winter und Berge.|über + biernik
Odezwę się wieczorem.|Ich melde mich heute Abend.##Heute Abend melde ich mich.|sich melden
Daj znać, jak będziesz na miejscu.|Sag Bescheid, wenn du da bist.##Gib Bescheid, wenn du da bist.|czasownik na końcu po wenn
`);
addSet('daily','Życie codzienne',1,`
Poproszę duże cappuccino na wynos.|Einen großen Cappuccino zum Mitnehmen, bitte.|der Cappuccino → einen großen
Czy mogę zapłacić kartą?|Kann ich mit Karte zahlen?##Kann ich mit Karte bezahlen?|
Przepraszam, gdzie kupię bilet do Vaduz?|Entschuldigung, wo kann ich ein Ticket nach Vaduz kaufen?##Entschuldigung, wo kriege ich eine Fahrkarte nach Vaduz?|das Ticket
Prysznic w moim pokoju się zepsuł.|Die Dusche in meinem Zimmer ist kaputt.##In meinem Zimmer ist die Dusche kaputt.|kaputt, nie zerstört
Do kogo mam się z tym zwrócić?|An wen kann ich mich damit wenden?##An wen soll ich mich wenden?|sich wenden an
Znasz jakiś tani sklep w okolicy?|Kennst du ein günstiges Geschäft in der Nähe?|das Geschäft
Muszę dziś zrobić pranie.|Ich muss heute Wäsche waschen.##Heute muss ich Wäsche waschen.|bezokolicznik na końcu
Czyja kolej na wynoszenie śmieci?|Wer ist dran mit Müll rausbringen?##Wer bringt den Müll raus?|dran sein
Zapomniałem klucza, możesz mi otworzyć?|Ich habe meinen Schlüssel vergessen, kannst du mir aufmachen?|
Wstaję jutro o szóstej.|Ich stehe morgen um sechs auf.##Morgen stehe ich um sechs auf.##Um sechs stehe ich morgen auf.##Morgen um sechs stehe ich auf.|aufstehen (rozdzielny)
Sklep jest dziś już zamknięty.|Das Geschäft ist heute schon zu.##Der Laden hat heute schon zu.##Heute ist das Geschäft schon zu.|zu haben / zu sein
Skoczę szybko na zakupy, chcesz coś?|Ich gehe schnell einkaufen, willst du was?##Ich gehe kurz einkaufen, brauchst du was?|was = etwas
`);
addSet('plans','Wspólne plany',2,`
Masz ochotę dziś wieczorem gdzieś wyjść?|Hast du Lust, heute Abend wegzugehen?##Hast du Lust, heute Abend irgendwohin zu gehen?##Hast du Lust, heute Abend was zu unternehmen?|Lust haben + zu
Chętnie poszedłbym z wami w góry.|Ich würde gern mit euch in die Berge gehen.##Ich würde gern mit euch in die Berge fahren.|in die Berge (biernik)
Jeśli macie jeszcze miejsce w samochodzie, jadę z wami.|Falls ihr noch einen Platz im Auto habt, komme ich mit.|czasownik na końcu + inwersja
Szczerze mówiąc, jestem dziś zmęczony.|Ehrlich gesagt bin ich heute müde.##Ich bin heute ehrlich gesagt müde.##Heute bin ich ehrlich gesagt müde.|po Ehrlich gesagt od razu czasownik
Następnym razem chętnie.|Nächstes Mal gern.|
Podwieźć cię? I tak tam jadę.|Soll ich dich mitnehmen? Ich fahre sowieso hin.##Soll ich dich mitnehmen? Ich fahre sowieso in die Richtung.|mitnehmen
Znasz fajne miejsca, których nie ma w przewodnikach?|Kennst du coole Orte, die nicht im Reiseführer stehen?|zdanie względne
Odbiorę cię o ósmej.|Ich hole dich um acht ab.##Um acht hole ich dich ab.|abholen
Niestety muszę odwołać, źle się czuję.|Ich muss leider absagen, mir geht es nicht gut.##Ich muss leider absagen, ich fühle mich nicht gut.##Leider muss ich absagen, mir geht es nicht gut.|
Gdzie i o której się spotykamy?|Wo und wann treffen wir uns?##Wann und wo treffen wir uns?|sich treffen
Mogę przyjść z kolegą?|Kann ich einen Freund mitbringen?|mitbringen
To zależy od pogody.|Das kommt auf das Wetter an.##Das hängt vom Wetter ab.|ankommen auf + biernik
`);
addSet('snow','Narty i góry',2,`
Jaki jest dziś śnieg?|Wie ist der Schnee heute?|der Schnee
Czy warto dziś jechać na stok?|Lohnt es sich, heute auf die Piste zu gehen?##Lohnt es sich heute, auf die Piste zu fahren?|es lohnt sich + zu
Buty narciarskie mnie uwierają.|Die Skischuhe drücken.##Meine Skischuhe drücken.|
Ta trasa jest dla mnie za stroma.|Diese Piste ist mir zu steil.##Die Piste ist mir zu steil.|mir = dla mnie
Pojadę wolniej i spotkamy się na dole.|Ich fahre langsamer und wir treffen uns unten.|
Jutro pogoda ma się załamać.|Morgen soll das Wetter schlecht werden.##Das Wetter soll morgen umschlagen.##Das Wetter soll morgen schlecht werden.|sollen = podobno
Lepiej wyjdźmy wcześnie rano.|Wir sollten lieber früh losgehen.##Gehen wir lieber früh los.|losgehen
Przeszkadza ci, że cię czasem sfilmuję?|Stört es dich, wenn ich dich ab und zu filme?##Stört es dich, wenn ich dich mal filme?|wenn + czasownik na końcu
Nie jestem pewien, czy szlak jest otwarty.|Ich bin nicht sicher, ob der Weg offen ist.|ob + przecinek
Chyba się zgubiliśmy.|Ich glaube, wir haben uns verlaufen.|sich verlaufen
Zanim pójdziemy, sprawdźmy zagrożenie lawinowe.|Bevor wir losgehen, sollten wir die Lawinenlage checken.##Bevor wir gehen, checken wir die Lawinenlage.|czasownik + czasownik przy przecinku
Ile kosztuje karnet na pół dnia?|Was kostet ein Skipass für einen halben Tag?##Wie viel kostet eine Halbtageskarte?|
`);
addSet('study','Uczelnia',2,`
Czy to miejsce jest wolne?|Ist dieser Platz frei?##Ist hier noch frei?|der Platz
Ma ktoś notatki z ostatniego wykładu?|Hat jemand die Notizen von der letzten Vorlesung?|von + celownik
Wczoraj mnie nie było.|Ich war gestern nicht da.##Gestern habe ich gefehlt.##Gestern war ich nicht da.|nie: nicht abwesend!
Nie jestem pewien, czy dobrze zrozumiałem zadanie.|Ich bin nicht sicher, ob ich die Aufgabe richtig verstanden habe.|czasownik na końcu
Możemy to razem przejrzeć?|Können wir das zusammen durchgehen?|
Spotkajmy się wcześniej, żeby przygotować prezentację.|Treffen wir uns früher, um die Präsentation vorzubereiten.|um … vorzubereiten
W Polsce wygląda to trochę inaczej.|In Polen sieht das ein bisschen anders aus.##In Polen ist das etwas anders.|aussehen
Mam jutro rano zajęcia.|Ich habe morgen früh Unterricht.##Morgen früh habe ich eine Vorlesung.##Morgen früh habe ich Unterricht.|der Unterricht
Do kiedy musimy to oddać?|Bis wann müssen wir das abgeben?|abgeben
Zajęcia o dziesiątej są odwołane.|Die Vorlesung um zehn fällt aus.|ausfallen
`);
addSet('hard','Wyższa poprzeczka (Konjunktiv, podrzędne)',3,`
Gdybym wiedział, że będzie tak zimno, wziąłbym cieplejszą kurtkę.|Wenn ich gewusst hätte, dass es so kalt wird, hätte ich eine wärmere Jacke mitgenommen.|hätte + Partizip II
Czy mógłbyś ściszyć muzykę?|Könntest du bitte die Musik leiser machen?|die Musik
Nie chciałbym być niegrzeczny, ale muszę już iść.|Ich möchte nicht unhöflich sein, aber ich muss jetzt los.|po möchte bez zu
Zaskoczyło mnie, jak bardzo ludzie tu trzymają się planów.|Es hat mich überrascht, wie sehr sich die Leute hier an Pläne halten.|sich halten an
Rozumiem więcej, niż potrafię powiedzieć.|Ich verstehe mehr, als ich sagen kann.|als po stopniu wyższym
Dzięki, że mówisz ze mną po niemiecku, mimo że robię dużo błędów.|Danke, dass du mit mir Deutsch sprichst, obwohl ich viele Fehler mache.|mit mir; obwohl → czasownik na końcu
Na twoim miejscu wziąłbym kolejkę.|An deiner Stelle würde ich die Seilbahn nehmen.|würde + bezokolicznik
Gdybym miał więcej czasu, poszedłbym z wami.|Wenn ich mehr Zeit hätte, würde ich mitkommen.|Konjunktiv II
Im dłużej tu jestem, tym bardziej mi się podoba.|Je länger ich hier bin, desto besser gefällt es mir.|je … desto
Nie wiem, gdzie zaparkowałem.|Ich weiß nicht, wo ich geparkt habe.|pytanie zależne
Zadzwoń do mnie, zanim wyjdziesz.|Ruf mich an, bevor du gehst.##Ruf mich an, bevor du losgehst.|anrufen
Chociaż padał śnieg, poszliśmy na szlak.|Obwohl es geschneit hat, sind wir wandern gegangen.|po zdaniu podrzędnym od razu czasownik
`);
addSet('sos','Załatwianie i nagłe sytuacje',2,`
Potrzebuję pomocy.|Ich brauche Hilfe.|
Boli mnie kolano.|Mein Knie tut weh.##Mir tut das Knie weh.|wehtun
Gdzie jest najbliższa apteka?|Wo ist die nächste Apotheke?|
Zgubiłem portfel.|Ich habe meinen Geldbeutel verloren.##Ich habe mein Portemonnaie verloren.|
Ktoś ukradł mi telefon.|Jemand hat mein Handy gestohlen.##Mein Handy wurde gestohlen.|
Proszę wezwać karetkę.|Rufen Sie bitte einen Rettungswagen.##Bitte rufen Sie einen Krankenwagen.|
Czy mówi pan po angielsku?|Sprechen Sie Englisch?|
Chciałbym otworzyć konto.|Ich möchte ein Konto eröffnen.|
Muszę się zameldować w urzędzie.|Ich muss mich beim Amt anmelden.|sich anmelden
`);
