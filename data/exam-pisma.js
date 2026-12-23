// @@PISMA: rozszerzony opis Anfrage, Mängelrüge i odpowiedzi na nią: informacje, zwroty, słówka, przykłady, zdania do tłumaczenia.
// Wszystko własnymi słowami (repozytorium jest publiczne). Jednoelementowy wpis w phrases to nagłówek grupy.
(()=>{
const L=id=>window.EXAM.letters.find(l=>l.id===id);
const add=(id,o)=>Object.assign(L(id),o);

add('anfrage',{
src:'Bęzy',
info:[
 'Zapytanie zwykle otwiera kontakt handlowy. Wysyłasz je do kilku firm, żeby porównać ceny oraz warunki dostawy i płatności, a potem wybrać najkorzystniejszą ofertę.',
 'Jest niewiążące (unverbindlich): nie zobowiązuje do zamówienia.',
 'Allgemeine Anfrage (ogólna): prosisz o katalog, cennik, prospekty, próbki albo wizytę przedstawiciela.',
 'Bestimmte Anfrage (szczegółowa): pytasz o konkretny towar, ilość, jakość, cenę, termin dostawy i płatność. Ta zdarza się częściej.',
 'Cztery kroki: skąd znasz adres → dlaczego piszesz → o co pytasz → ewentualnie referencje.',
 'Skąd adres: ogłoszenie w gazecie, targi, wystawa, polecenie, partner handlowy.',
 'Układ listu: nadawca, odbiorca, miejscowość i data, temat, powitanie z przecinkiem (dalej małą literą), treść, Mit freundlichen Grüßen, podpis. W prawdziwym liście temat pisze się bez słowa „Betreff”. Oznaczenia typu Einschreiben stoją nad adresem odbiorcy.'],
phrases:[
 ['Nawiązanie (Bezugnahme)'],
 ['Ihre Anzeige in … haben wir mit großem Interesse gelesen.','Z dużym zainteresowaniem przeczytaliśmy Państwa ogłoszenie w …'],
 ['Auf der Messe in … haben wir Ihren Stand besucht.','Na targach w … odwiedziliśmy Państwa stoisko.'],
 ['Herr … hat uns auf Ihre Firma aufmerksam gemacht.','Pan … zwrócił naszą uwagę na Państwa firmę.'],
 ['Von unserem Geschäftspartner haben wir erfahren, dass Sie … herstellen.','Od naszego partnera dowiedzieliśmy się, że produkują Państwo …'],
 ['Cel listu (Zweck)'],
 ['Wir möchten unser Sortiment erweitern.','Chcemy rozszerzyć asortyment.'],
 ['Wir sind an Ihren Erzeugnissen interessiert.','Jesteśmy zainteresowani Państwa wyrobami.'],
 ['Wir haben ständig Bedarf an …','Mamy stałe zapotrzebowanie na …'],
 ['Wir sind auf der Suche nach einem zuverlässigen Lieferanten.','Szukamy niezawodnego dostawcy.'],
 ['Prośba (Bitte)'],
 ['Bitte unterbreiten Sie uns ein ausführliches Angebot über …','Prosimy o szczegółową ofertę na …'],
 ['Senden Sie uns bitte Ihren Katalog und Ihre Preisliste.','Prosimy o przesłanie katalogu i cennika.'],
 ['Wir wären Ihnen dankbar, wenn Sie uns einige Muster zusenden könnten.','Bylibyśmy wdzięczni za przesłanie kilku próbek.'],
 ['Wir würden uns freuen, wenn Ihr Vertreter uns besuchen könnte.','Ucieszylibyśmy się z wizyty Państwa przedstawiciela.'],
 ['Dürfen wir Sie bitten, uns nähere Informationen über … zuzuschicken?','Czy możemy prosić o bliższe informacje o …?'],
 ['Teilen Sie uns bitte mit, ob Sie bis zum … liefern können.','Prosimy o informację, czy mogą Państwo dostarczyć do …'],
 ['Jakość i warunki (Qualität und Bedingungen)'],
 ['Wir legen großen Wert auf einwandfreie Qualität und pünktliche Lieferung.','Bardzo zależy nam na nienagannej jakości i punktualnej dostawie.'],
 ['Nennen Sie uns bitte Ihre Liefer- und Zahlungsbedingungen.','Prosimy o podanie warunków dostawy i płatności.'],
 ['Wir erwarten ein Zahlungsziel von 30 Tagen.','Oczekujemy 30-dniowego terminu płatności.'],
 ['Gewähren Sie bei größeren Mengen einen Rabatt?','Czy przy większych ilościach udzielają Państwo rabatu?'],
 ['Referencje i zakończenie'],
 ['Auskünfte über uns erhalten Sie bei der … Bank in …','Informacji o nas udzieli bank … w …'],
 ['Sollte Ihr Angebot günstig sein, können Sie mit regelmäßigen Aufträgen rechnen.','Przy korzystnej ofercie mogą Państwo liczyć na regularne zamówienia.'],
 ['Wir sehen Ihrer Antwort mit Interesse entgegen.','Z zainteresowaniem oczekujemy odpowiedzi.']],
words:[['die Anfrage, -n','zapytanie'],['unverbindlich','niewiążący'],['das Angebot, -e','oferta'],['die Geschäftsbeziehung, -en','kontakt handlowy'],['der Lieferant, -en','dostawca'],['die Lieferungsbedingung, -en','warunek dostawy'],['die Zahlungsbedingung, -en','warunek płatności'],['das Zahlungsziel','termin płatności'],['der Mengenrabatt, -e','rabat ilościowy'],['die Preisliste, -n','cennik'],['das Muster, -','próbka, wzór'],['der Vertreter, -','przedstawiciel'],['die Messe, -n','targi'],['das Erzeugnis, -se','wyrób'],['herstellen','produkować'],['benötigen','potrzebować'],['liefern','dostarczać'],['den Termin einhalten','dotrzymać terminu'],['der Umsatz, Umsätze','obrót'],['konkurrenzfähig','konkurencyjny'],['die Auskunft, Auskünfte','informacja'],['zur Verfügung stellen','udostępnić']],
examples:[
['Ogólna: sklep sportowy prosi o katalog',`Bergsport Nowak
ul. Górska 12
34-500 Zakopane

Alpentex GmbH
Verkaufsabteilung
Talstraße 8
83022 Rosenheim

Zakopane, 12.10.2026

Anfrage wegen Skibekleidung

Sehr geehrte Damen und Herren,

Ihre Anzeige in der Zeitschrift „Sporthandel“ haben wir mit großem Interesse gelesen. Wir führen seit fünf Jahren ein Sportgeschäft und möchten unser Sortiment um Skibekleidung erweitern.

Bitte senden Sie uns Ihren aktuellen Katalog, Ihre Preisliste und Ihre Lieferungs- und Zahlungsbedingungen. Wir wären Ihnen auch dankbar, wenn uns Ihr Vertreter einige Muster vorstellen könnte.

Mit freundlichen Grüßen

Bergsport Nowak
Anna Nowak`],
['Szczegółowa: 300 termosów po targach',`Anfrage nach Thermosflaschen

Sehr geehrter Herr Weber,

auf der Messe in München haben wir Ihren Stand besucht und erfahren, dass Sie auch Thermosflaschen aus Edelstahl herstellen.

Wir benötigen bis spätestens 15. November 300 Flaschen mit 0,75 Litern Inhalt. Bitte teilen Sie uns mit, ob Sie diesen Termin einhalten können. Er ist für uns sehr wichtig, da wir die Flaschen im Weihnachtsgeschäft verkaufen möchten.

Bitte unterbreiten Sie uns bis zum 30. September ein ausführliches Angebot. Wir rechnen mit einem Zahlungsziel von 30 Tagen und einem Mengenrabatt. Sollten Preis und Qualität konkurrenzfähig sein, sind wir an einer dauerhaften Zusammenarbeit interessiert.

Mit freundlichen Grüßen`]],
drill:[['Zwracamy się do Państwa firmy i prosimy o szczegółową ofertę.','Wir wenden uns an Ihre Firma und bitten um ein ausführliches Angebot.'],['Chcielibyśmy porównać warunki dostawy.','Wir möchten die Lieferbedingungen vergleichen.'],['Zapytanie nie zobowiązuje do zamówienia.','Eine Anfrage verpflichtet nicht zu einer Bestellung.'],['Czy zmieniły się Państwa warunki płatności?','Haben sich Ihre Zahlungsbedingungen geändert?'],['O Państwa firmie dowiedzieliśmy się na targach w Kolonii.','Von Ihrer Firma haben wir auf der Kölner Messe erfahren.'],['Czy mogliby Państwo dostarczyć te urządzenia do końca roku?','Könnten Sie diese Geräte bis Ende des Jahres liefern?'],['Byłbym wdzięczny, gdyby mogli mi Państwo przysłać cennik.','Ich wäre Ihnen dankbar, wenn Sie mir die Preisliste zuschicken könnten.'],['Liczymy na duże obroty.','Wir rechnen mit hohen Umsätzen.']]
});

add('maengel',{
src:'Bęzy',
info:[
 'Kupujący sprawdza towar od razu po odbiorze i zgłasza wady niezwłocznie (unverzüglich). Między firmami to obowiązek z §377 HGB: kto się spóźni, może stracić prawo do reklamacji.',
 'Inne nazwy: Reklamation, Beanstandung, Beschwerde.',
 'Typowe powody: wada, uszkodzenie, zły towar, zła ilość, zepsuty towar, złe opakowanie, inna jakość niż próbka.',
 'Ton rzeczowy i uprzejmy, nawet gdy jesteś zły. Warto pochwalić to, co się udało, np. punktualną dostawę albo dobrą część towaru.',
 'Trzy kroki: potwierdzenie odbioru → dokładny opis wady (ile sztuk, co jest nie tak) → twoja propozycja albo prośba o stanowisko.',
 'Czego możesz żądać: wymiany lub dostawy zastępczej (Umtausch, Ersatzlieferung), naprawy (Reparatur), upustu (Preisnachlass), a w ostateczności odstąpienia od umowy (Rücktritt).',
 'Jak wybrać: towaru nie da się sprzedać → oddajesz do dyspozycji dostawcy; potrzebujesz dobrego towaru → wymiana; drobna wada → zatrzymujesz z rabatem; sprzęt techniczny → naprawa lub wymiana części.'],
phrases:[
 ['Potwierdzenie odbioru (Empfangsbestätigung)'],
 ['Vielen Dank für die pünktliche Lieferung unserer Bestellung vom …','Dziękujemy za punktualną dostawę zamówienia z …'],
 ['Ihre Sendung ist heute bei uns eingetroffen.','Państwa przesyłka dotarła do nas dzisiaj.'],
 ['Mit Ihrer Lieferung sind wir leider nicht zufrieden.','Niestety nie jesteśmy zadowoleni z dostawy.'],
 ['Opis wady (Mängelbeschreibung)'],
 ['Bei der Prüfung der Sendung haben wir leider festgestellt, dass …','Przy kontroli przesyłki niestety stwierdziliśmy, że …'],
 ['Anstelle von … haben Sie uns … geschickt.','Zamiast … przysłali nam Państwo …'],
 ['Von dem Artikel … haben Sie … Stück zu wenig geliefert.','Artykułu … dostarczyli Państwo o … sztuk za mało.'],
 ['Die Ware weist folgende Mängel auf: …','Towar ma następujące wady: …'],
 ['Die Qualität weicht erheblich vom Muster ab.','Jakość znacznie odbiega od próbki.'],
 ['Ein Teil der Ware ist so stark beschädigt, dass wir ihn nicht verkaufen können.','Część towaru jest tak uszkodzona, że nie możemy jej sprzedać.'],
 ['Der Schaden ist offenbar auf unsachgemäße Verpackung zurückzuführen.','Szkoda wynika najwyraźniej z niewłaściwego opakowania.'],
 ['Żądania (Ansprüche)'],
 ['Wir bitten um umgehende Ersatzlieferung.','Prosimy o niezwłoczną dostawę zastępczą.'],
 ['Wir stellen Ihnen die beschädigte Ware zur Verfügung.','Stawiamy uszkodzony towar do Państwa dyspozycji.'],
 ['Wir sind bereit, die Ware zu behalten, wenn Sie uns … % Rabatt einräumen.','Zatrzymamy towar, jeśli dadzą nam Państwo …% rabatu.'],
 ['Wir schlagen vor, den Rechnungsbetrag um … % zu kürzen.','Proponujemy obniżyć kwotę rachunku o …%.'],
 ['Für den entstandenen Schaden machen wir Sie haftbar.','Czynimy Państwa odpowiedzialnymi za powstałą szkodę.'],
 ['Andernfalls treten wir vom Kaufvertrag zurück.','W przeciwnym razie odstąpimy od umowy kupna.'],
 ['Zakończenie (Stellungnahme)'],
 ['Wir bitten um Ihre umgehende Stellungnahme.','Prosimy o niezwłoczne zajęcie stanowiska.'],
 ['Bitte teilen Sie uns mit, was mit der Sendung geschehen soll.','Prosimy o informację, co zrobić z przesyłką.']],
words:[['die Mängelrüge, -n','reklamacja'],['der Mangel, Mängel','wada, brak'],['beanstanden','reklamować, zakwestionować'],['beschädigt','uszkodzony'],['verdorben','zepsuty'],['mangelhaft','wadliwy'],['einwandfrei','bez zarzutu'],['unverzüglich, umgehend','niezwłocznie'],['feststellen','stwierdzić'],['aufweisen','wykazywać'],['eintreffen (ist eingetroffen)','dotrzeć'],['die Wareneingangskontrolle','kontrola przy odbiorze'],['die Ersatzlieferung, -en','dostawa zastępcza'],['der Umtausch','wymiana'],['der Preisnachlass, Preisnachlässe','upust'],['ermäßigen','obniżyć (cenę)'],['behalten','zatrzymać'],['zur Verfügung stellen','oddać do dyspozycji'],['die Stellungnahme, -n','stanowisko'],['der Spediteur, -e','spedytor'],['zurückführen auf (+Akk.)','przypisywać czemuś'],['vom Vertrag zurücktreten','odstąpić od umowy']],
examples:[
['Uszkodzenie: żądanie dostawy zastępczej',`Dom i Kuchnia Sp. z o.o.
ul. Lipowa 4
00-316 Warszawa

Keramik Huber GmbH
Lindenweg 21
93047 Regensburg

Warszawa, 25.08.2026

Mängelrüge: Ihre Lieferung vom 24. August

Sehr geehrte Damen und Herren,

vielen Dank für die pünktliche Lieferung der am 5. August bestellten 80 Tassen und 40 Teller. Die Teller sind in einwandfreiem Zustand bei uns eingetroffen. Leider haben wir beim Auspacken festgestellt, dass 22 Tassen beschädigt sind und nicht verkauft werden können. Der Schaden ist offenbar auf unsachgemäße Verpackung zurückzuführen.

Wir stellen Ihnen die beschädigten Tassen zur Verfügung und bitten um Ersatzlieferung bis zum 5. September.

Mit freundlichen Grüßen`],
['Zła ilość i zły towar',`Mängelrüge: Bestellung Nr. 58 vom 2. Oktober

Sehr geehrte Damen und Herren,

Ihre Sendung ist heute bei uns eingetroffen. Bei der Prüfung haben wir leider festgestellt, dass Sie anstelle von je 100 Paar Handschuhen in den Größen M und L 200 Paar in Größe M geschickt haben.

Wir sind bereit, 50 Paar zusätzlich zu behalten, wenn Sie uns darauf 10 % Rabatt gewähren. Die übrigen 50 Paar senden wir auf Ihre Kosten zurück. Außerdem bitten wir um umgehende Nachlieferung der 100 Paar in Größe L.

Für Ihre baldige Stellungnahme wären wir Ihnen dankbar.

Mit freundlichen Grüßen`],
['Wada jakości: zatrzymanie z upustem',`Mängelrüge: Ihre Lieferung vom 15. Dezember

Sehr geehrte Damen und Herren,

vielen Dank für die schnelle Lieferung. Leider mussten wir feststellen, dass bei 12 von 60 Schlitten der Lack zerkratzt ist. In diesem Zustand können wir sie nur als zweite Wahl anbieten.

Wir sind daher bereit, diese Schlitten zu behalten, wenn Sie den Preis dafür um 20 % ermäßigen. Wir bitten um Ihre Stellungnahme bis zum 20. Dezember.

Mit freundlichen Grüßen`]],
drill:[['Dostarczony towar należy sprawdzić natychmiast po otrzymaniu.','Die gelieferte Ware muss sofort nach Erhalt geprüft werden.'],['Wady muszą być dokładnie opisane.','Die Mängel müssen genau beschrieben werden.'],['Państwa przesyłka dotarła do mnie dzisiaj uszkodzona.','Ihre Sendung ist heute beschädigt bei mir eingetroffen.'],['Proszę o natychmiastową dostawę zastępczą.','Ich bitte um sofortige Ersatzlieferung.'],['Połowa artykułów ma poważne wady.','Die Hälfte der Artikel weist erhebliche Mängel auf.'],['Zatrzymamy towar, jeśli obniżą Państwo cenę o 20%.','Wir behalten die Ware, wenn Sie den Preis um 20 % ermäßigen.'],['Jeśli dostawca nie uzna reklamacji, nalega na zapłatę rachunku.','Wenn der Lieferant die Mängelrüge nicht anerkennt, besteht er auf der Bezahlung der Rechnung.'],['Proszę jak najszybciej poinformować mnie o decyzji.','Bitte teilen Sie mir Ihre Entscheidung möglichst bald mit.']]
});

add('reklantwort',{
src:'Bęzy',
info:[
 'Dostawca sprawdza reklamację i ją uznaje (Anerkennung) albo odrzuca (Zurückweisung).',
 'Kroki: nawiązanie i wyrazy ubolewania → wynik kontroli → zgoda na propozycję klienta albo kontrpropozycja (Gegenvorschlag) → przy słusznej reklamacji przeprosiny → nadzieja na dalszą współpracę.',
 'Odrzucając, zostań uprzejmy: podaj dowód (np. towar był sprawdzony i dobrze zapakowany) i możliwą przyczynę, np. transport albo złe obchodzenie się z towarem.'],
phrases:[
 ['Nawiązanie i przeprosiny'],
 ['Vielen Dank für Ihr Schreiben vom …','Dziękujemy za pismo z …'],
 ['Wir bedauern sehr, dass Sie Grund zur Beanstandung hatten.','Bardzo żałujemy, że mieli Państwo powód do reklamacji.'],
 ['Sie haben Recht. Uns ist ein Fehler unterlaufen.','Mają Państwo rację. Popełniliśmy błąd.'],
 ['Wir bitten Sie, unser Versehen zu entschuldigen.','Prosimy o wybaczenie naszego przeoczenia.'],
 ['Uznanie reklamacji'],
 ['Die Prüfung hat ergeben, dass ein Fabrikationsfehler vorliegt.','Kontrola wykazała wadę fabryczną.'],
 ['Mit einem Preisnachlass von … % sind wir einverstanden.','Zgadzamy się na upust …%.'],
 ['Die Ersatzlieferung ist bereits unterwegs.','Dostawa zastępcza jest już w drodze.'],
 ['Für den Schaden erhalten Sie eine Gutschrift über …','Za szkodę otrzymają Państwo notę uznaniową na …'],
 ['Odrzucenie i kontrpropozycja'],
 ['Die Ware hat unser Haus in einwandfreiem Zustand verlassen.','Towar opuścił naszą firmę w nienagannym stanie.'],
 ['Der Schaden muss auf dem Transport entstanden sein.','Szkoda musiała powstać w transporcie.'],
 ['Wir empfehlen Ihnen, sich an den Spediteur zu wenden.','Radzimy zwrócić się do spedytora.'],
 ['Mit Ihrem Vorschlag können wir uns leider nicht einverstanden erklären.','Niestety nie możemy zgodzić się na Państwa propozycję.'],
 ['Um Ihnen entgegenzukommen, bieten wir Ihnen … an.','Wychodząc naprzeciw, proponujemy …'],
 ['Zakończenie'],
 ['Ein solcher Fehler wird sich nicht wiederholen.','Taki błąd się nie powtórzy.'],
 ['Künftige Aufträge werden wir mit größter Sorgfalt ausführen.','Przyszłe zamówienia zrealizujemy z największą starannością.'],
 ['Wir hoffen weiterhin auf eine gute Geschäftsverbindung.','Liczymy na dalszą dobrą współpracę.']],
words:[['die Anerkennung','uznanie'],['die Zurückweisung','odrzucenie'],['der Gegenvorschlag, Gegenvorschläge','kontrpropozycja'],['bedauern','żałować'],['das Versehen','przeoczenie'],['berechtigt','słuszny'],['die Gutschrift, -en','nota uznaniowa'],['entgegenkommen','wyjść naprzeciw'],['das Verschulden','wina'],['aufkommen für','pokryć (koszty)'],['der Versand','wysyłka'],['die Sorgfalt','staranność']],
examples:[
['Uznanie reklamacji',`Ihre Mängelrüge vom 25. August

Sehr geehrte Damen und Herren,

wir bedauern sehr, dass 22 Tassen beschädigt bei Ihnen angekommen sind. Unsere Prüfung hat ergeben, dass ein neuer Mitarbeiter die Ware nicht sorgfältig genug verpackt hat.

Die Ersatzlieferung geht noch heute an Sie ab. Als Entschädigung erhalten Sie eine Gutschrift über 50 Euro. Wir haben dafür gesorgt, dass sich ein solcher Fehler nicht wiederholt.

Bitte entschuldigen Sie die Unannehmlichkeiten.

Mit freundlichen Grüßen`],
['Odrzucenie z kontrpropozycją',`Ihre Mängelrüge vom 16. Dezember

Sehr geehrte Damen und Herren,

wir bedauern, dass Sie mit unserer Lieferung Ärger hatten. Alle Schlitten wurden jedoch vor dem Versand geprüft und sorgfältig verpackt. Die Kratzer müssen daher auf dem Transport entstanden sein.

Mit einem Nachlass von 20 % können wir uns leider nicht einverstanden erklären. Um Ihnen entgegenzukommen, bieten wir Ihnen 10 % an. Sollten Sie damit nicht einverstanden sein, nehmen wir die 12 Schlitten zurück.

Wir sehen Ihrer Antwort mit Interesse entgegen.

Mit freundlichen Grüßen`]],
drill:[['Przykro nam, że mieli Państwo przez nas nieprzyjemności.','Es tut uns leid, dass wir Ihnen Unannehmlichkeiten bereitet haben.'],['Ponieważ przyspieszyliśmy produkcję, powstały te wady.','Da wir die Produktion beschleunigt haben, sind diese Mängel entstanden.'],['Jesteśmy gotowi udzielić Państwu rabatu w wysokości 5%.','Wir sind bereit, Ihnen einen Rabatt von 5 % zu gewähren.'],['Prosimy o wybaczenie tego zajścia.','Wir bitten Sie, diesen Vorfall zu entschuldigen.'],['Mamy nadzieję, że dobre kontakty handlowe będą kontynuowane.','Wir hoffen, dass die guten Geschäftskontakte fortgesetzt werden.']]
});

// Nowe zadania tylko na końcu listy: szkice użytkownika są zapisane pod numerem zadania.
L('anfrage').tasks.push(
 'Hurtownia z Wiednia zobaczyła w czasopiśmie ogłoszenie o nowej kopiarce producenta z Monachium. Poproś o prospekt z dokładnym opisem oraz o warunki dostawy i płatności. Podaj firmę, która może udzielić referencji.',
 'Polska firma zauważyła na wystawie ekspres do kawy niemieckiego producenta. Poproś o prospekt, atesty i szczegółową ofertę, zapytaj o darmowy egzemplarz próbny. Napisz, że popyt w Polsce rośnie i że przy dobrej ofercie będą regularne zamówienia.',
 'Szwajcarski sklep obuwniczy powołuje się na ogłoszenie producenta butów z Radomia. Przedstaw firmę, poproś o katalog, cennik i warunki, zapytaj o rabat ilościowy i o to, czy zamówienie próbne da się zrealizować jeszcze w tym roku.');
L('maengel').tasks.push(
 'Zamówiłeś w listopadzie skarpety: 1000 par w rozmiarze 40–41 i 1000 par w 42–43, z dostawą przed świętami. Przyszły w styczniu, wszystkie w rozmiarze 44–45. Zaproponuj zwrot połowy na koszt producenta i zatrzymanie reszty z rabatem 20%.');
L('reklantwort').tasks.push(
 'Odpowiedz klientowi od skarpet jako producent: wyraź ubolewanie, wyjaśnij opóźnienie i pomyłkę w rozmiarach, przyjmij jego propozycję albo przedstaw własną.');
})();
