// Dodatki do egzaminów SGH: tematy ustne, luki, pisma i pytania do własnych nagrań.
// Wszystkie teksty napisane własnymi słowami (repozytorium jest publiczne, więc nie ma tu cudzych artykułów ani nagrań).
// Wzór luk: {poprawna} lub {poprawna|druga poprawna}; 10 luk i 5 słów dodatkowych, bez powtórek w banku.
(()=>{
const E=window.EXAM;

E.topics.push(
{id:'knapp', title:'Knappheit und ökonomisches Prinzip',
 q:['Warum müssen Menschen wirtschaften?','Was besagt das ökonomische Prinzip?','Worin unterscheiden sich freie und wirtschaftliche Güter?'],
 words:[['die Knappheit','niedobór, rzadkość'],['das Bedürfnis','potrzeba'],['die Mittel (Pl.)','środki, zasoby'],['das wirtschaftliche Gut','dobro ekonomiczne'],['das freie Gut','dobro wolne'],['die Opportunitätskosten','koszty alternatywne'],['das Minimalprinzip','zasada minimalizacji nakładów'],['das Maximalprinzip','zasada maksymalizacji efektu'],['der Mitteleinsatz','nakład środków']],
 model:'Die Bedürfnisse der Menschen sind unbegrenzt, die Mittel, sie zu befriedigen, aber nicht. Diesen Widerspruch nennt man Knappheit. Sie betrifft nicht nur Geld, sondern auch Zeit: Wer ins Kino geht, kann in dieser Zeit nicht lernen. Deshalb muss man wählen, und jede Wahl hat Opportunitätskosten, also den Wert der besten Alternative, auf die man verzichtet. Wirtschaftliche Güter sind knapp und haben einen Preis. Freie Güter wie Sonnenlicht sind fast unbegrenzt und kostenlos, können aber knapp werden, zum Beispiel saubere Luft in großen Städten. Das ökonomische Prinzip hilft bei der Entscheidung: Nach dem Minimalprinzip erreicht man ein festes Ziel mit möglichst geringem Aufwand, nach dem Maximalprinzip erzielt man mit festen Mitteln den größtmöglichen Erfolg. Ein Haushalt spart also Ausgaben oder steigert seinen Nutzen, ein Unternehmen senkt Kosten oder steigert den Gewinn.'},
{id:'tisch', title:'Wirtschaftssektoren und Wertschöpfung (Beispiel Tisch)',
 q:['Welche Sektoren durchläuft ein Tisch, bevor er im Laden steht?','Was versteht man unter Wertschöpfung?','Wie hat sich die Beschäftigung in den Sektoren verändert?'],
 words:[['die Wertschöpfung','wartość dodana'],['die Rohstoffgewinnung','pozyskiwanie surowców'],['die Massenproduktion','produkcja masowa'],['die Dienstleistung','usługa'],['der technische Fortschritt','postęp techniczny'],['der Strukturwandel','zmiany strukturalne']],
 model:'Am Anfang steht der primäre Sektor: Ein Holzfäller fällt einen Baum, der Stamm wird abtransportiert. Im sekundären Sektor schneidet ein Sägewerk Bretter, und eine Tischlerin oder eine Fabrik baut daraus den Tisch. Die meisten Tische entstehen heute in der Massenproduktion. Danach gehören Handel, Transport und Werbung zum tertiären Sektor, der alle Dienstleistungen umfasst. Mit jeder Stufe steigt der Wert: Der Tisch im Geschäft ist mehr wert als das Holz. Diesen Zuwachs nennt man Wertschöpfung. Früher arbeiteten die meisten Menschen in der Landwirtschaft. Durch technischen Fortschritt und die Industrialisierung verlagerte sich die Arbeit in die Fabriken, heute überwiegen Dienstleistungen. Die drei Sektoren sind voneinander abhängig und müssen zusammenarbeiten, damit wir ausreichend Waren und Dienstleistungen bekommen.'},
{id:'sharing', title:'Sharing Economy',
 q:['Was versteht man unter Sharing Economy?','Welche Chancen und Probleme sehen Sie?'],
 words:[['die gemeinschaftliche Nutzung','wspólne użytkowanie'],['die Plattform','platforma'],['der Vermittler','pośrednik'],['die Auslastung','wykorzystanie mocy'],['der Rebound-Effekt','efekt odbicia'],['der Wettbewerb','konkurencja'],['die Regulierung','regulacja']],
 model:'Unter Sharing Economy versteht man, dass Menschen Güter gemeinsam nutzen, tauschen, leihen oder kurz mieten, statt sie zu besitzen. Beispiele sind Carsharing, Mitfahrdienste und Wohnungsvermittlung. Moderne Plattformen und Smartphones machen das einfach und schnell. Die Chancen: Vorhandene Dinge werden besser ausgelastet, man spart Geld und Ressourcen und lernt Leute kennen. Die Probleme: Aus Nachbarschaftshilfe sind oft Geschäftsmodelle geworden, bei denen vermietet statt geteilt wird. Plattformen konkurrieren mit Taxis und Hotels, die strengere Regeln befolgen müssen, und Ferienwohnungen können Mietwohnungen verdrängen. Ob die Umwelt wirklich profitiert, ist unklar: Wer beim Teilen Geld spart, gibt es vielleicht für etwas anderes aus. Das nennt man Rebound-Effekt. Deshalb diskutiert man über Steuern und neue Regeln.'},
{id:'pharma', title:'Marketing für Medikamente',
 q:['Wie dürfen Pharmafirmen in Deutschland werben?','Mit welchen Strategien steigern sie trotzdem ihren Absatz?'],
 words:[['rezeptpflichtig','na receptę'],['das Heilmittelwerbegesetz','ustawa o reklamie leków'],['die Fachkreise','środowisko lekarskie'],['die PR-Agentur','agencja PR'],['die Selbsthilfegruppe','grupa wsparcia'],['den Bedarf schaffen','kreować popyt'],['der Grenzwert','wartość graniczna']],
 model:'In Deutschland ist Werbung für rezeptpflichtige Medikamente gegenüber Laien verboten. Das Heilmittelwerbegesetz erlaubt sie nur für Fachkreise, also Ärzte und Apotheker. Trotzdem geben die Hersteller viel Geld für Marketing aus. Sie erweitern das Anwendungsgebiet eines Präparats, arbeiten mit PR-Agenturen, Ärzten und Selbsthilfegruppen zusammen, veranstalten Fortbildungen und betreiben Internetseiten, die neutral wirken. Besonders umstritten ist, einen Bedarf zu schaffen: Werden Grenzwerte gesenkt, gelten mehr Menschen als behandlungsbedürftig, und die Nachfrage steigt. Verbraucherschützer kritisieren den Interessenkonflikt und fordern mehr Transparenz.'},
{id:'junk', title:'Marketing für Kinder und Jugendliche (Junkfluencer)',
 q:['Wie sprechen Fast-Food-Konzerne junge Leute an?','Welche Regeln oder Maßnahmen halten Sie für sinnvoll?'],
 words:[['der Influencer','influencer'],['die Zielgruppe','grupa docelowa'],['die Kennzeichnungspflicht','obowiązek oznaczania reklam'],['das Übergewicht','nadwaga'],['das Werbeverbot','zakaz reklamy'],['die Selbstverpflichtung','dobrowolne zobowiązanie']],
 model:'Fast-Food-Ketten und Süßwarenhersteller sprechen Jugendliche dort an, wo sie ihre Zeit verbringen: in sozialen Netzwerken. Sie bezahlen Influencer, die ihre Produkte in Videos zeigen, und starten Aktionen mit Rabatten oder Spielen. Die Empfehlung wirkt persönlich und glaubwürdig, deshalb ist sie oft erfolgreicher als klassische Werbung. Kritiker warnen vor Übergewicht und sagen, dass junge Menschen Werbung schwer erkennen. Sinnvoll wären eine klare Kennzeichnung bezahlter Beiträge, Werbebeschränkungen für ungesunde Produkte und mehr Aufklärung in der Schule. Die Firmen verweisen dagegen auf freiwillige Regeln und die Eigenverantwortung der Eltern.'},
{id:'mixfall', title:'Marketing-Mix: Fall „Absatzrückgang beim Smartphone“',
 q:['Der Absatz eines neuen Smartphones sinkt. Welche Maßnahmen schlagen Sie in den vier Bereichen vor?','Wo können Zielkonflikte entstehen?'],
 words:[['der Absatzrückgang','spadek sprzedaży'],['die Produktvariation','modyfikacja produktu'],['die Preisdifferenzierung','dyferencjacja cen'],['die Verkaufsförderung','promocja sprzedaży'],['der Absatzweg','kanał dystrybucji'],['der Zielkonflikt','konflikt celów']],
 model:'Zuerst würde ich die Ursachen klären. Bei der Produktpolitik kann man das Gerät verbessern, etwa mit besserer Kamera oder längerer Akkulaufzeit, oder ein weiteres Modell anbieten. Bei der Preispolitik kommen befristete Rabatte, Angebote für Studenten oder Ratenzahlung infrage. Zur Kommunikationspolitik gehören Online-Werbung, Influencer, Verkaufsaktionen im Laden und Sponsoring. Bei der Distributionspolitik sollte das Smartphone auch im Onlineshop und bei weiteren Händlern erhältlich sein. Zielkonflikte entstehen, wenn Maßnahmen gegeneinander arbeiten: Eine bessere Ausstattung erhöht die Kosten, ein niedriger Preis senkt die Einnahmen. Der beste Mix kombiniert Maßnahmen aus mehreren Bereichen und passt zur Zielgruppe.'},
{id:'kommunikation', title:'Instrumente der Kommunikationspolitik',
 q:['Welche Kommunikationsinstrumente kennen Sie?','Worin unterscheiden sich Werbung und Öffentlichkeitsarbeit?'],
 words:[['die Werbung','reklama'],['die Verkaufsförderung','promocja sprzedaży'],['die Öffentlichkeitsarbeit','public relations'],['das Direktmarketing','marketing bezpośredni'],['das Sponsoring','sponsoring'],['das Product Placement','lokowanie produktu'],['die Imagepflege','dbanie o wizerunek']],
 model:'Die Kommunikationspolitik will mit potenziellen Käufern in Kontakt kommen und sie zum Kauf bewegen. Die wichtigsten Instrumente sind: klassische Werbung, etwa Anzeigen und Spots; Verkaufsförderung, zum Beispiel Verkostungen und Gewinnspiele; Öffentlichkeitsarbeit, die das Ansehen des ganzen Unternehmens pflegt; Direktmarketing, etwa persönliche Werbebriefe; Sponsoring von Sport- oder Kulturveranstaltungen und Product Placement, wenn eine Marke in einem Film vorkommt. Werbung wirbt für ein bestimmtes Produkt, Öffentlichkeitsarbeit dagegen für das Image des Unternehmens. Heute kommt Influencer-Marketing in sozialen Netzwerken dazu.'},
{id:'grafik', title:'Grafik beschreiben',
 q:['Beschreiben Sie die Grafik: Thema, Zeitraum, Entwicklung und Ihr Fazit.'],
 words:[['Die Grafik zeigt …','Wykres pokazuje …'],['im Zeitraum von … bis …','w okresie od … do …'],['ist von … auf … gestiegen','wzrósł z … do …'],['hat sich verdoppelt','podwoił się'],['ist um … % zurückgegangen','spadł o … %'],['den höchsten Wert erreichen','osiągnąć najwyższą wartość'],['Im Vergleich zu …','W porównaniu z …'],['Man kann deutlich erkennen, dass …','Wyraźnie widać, że …']],
 model:'(Beispiel mit erfundenen Zahlen.) Die Grafik zeigt die Entwicklung des Umsatzes eines Outdoor-Unternehmens in den Jahren von 2019 bis 2023, angegeben in Millionen Euro. 2019 lag der Umsatz bei rund 20 Millionen. Im Jahr 2020 ist er auf 17 Millionen gesunken, vermutlich wegen der Pandemie. Danach stieg er von Jahr zu Jahr und erreichte 2023 mit 28 Millionen den höchsten Wert. Im Vergleich zu 2020 hat er sich also um fast zwei Drittel erhöht. Man kann deutlich erkennen, dass sich das Unternehmen von dem Einbruch erholt hat. Aus der Grafik geht allerdings nicht hervor, wie sich der Gewinn entwickelt hat.\n\nAufbau: 1. Thema, Quelle, Zeitraum · 2. wichtigste Werte (Anfang, Tief- und Höhepunkt) · 3. Vergleich und Tendenz · 4. Fazit oder Kritik an der Grafik.'}
);

E.gaps.push(
{id:'g7', title:'Marketing für Medikamente',
 extra:['Umsatz','verboten','Symptome','kündigen','Lager'],
 text:'In Deutschland darf für rezeptpflichtige Medikamente nicht öffentlich {geworben} werden. Das Gesetz erlaubt Anzeigen und Prospekte nur für Ärzte und Apotheker. Trotzdem sind die {Ausgaben} der Hersteller für Marketing hoch. Ein großer Teil des {Budgets} fließt in Veranstaltungen für Fachleute. Dort stellen Vertreter neue Präparate vor und laden zu Fortbildungen ein.\n\nEine weitere Strategie besteht darin, das Anwendungsgebiet eines Mittels zu {erweitern}: Was zuerst nur gegen Kopfschmerzen helfen sollte, wird nun auch gegen andere {Beschwerden} empfohlen. Manche Unternehmen betreiben außerdem Internetseiten, die wie neutrale {Ratgeber} wirken, in Wirklichkeit aber das eigene Produkt {bewerben}.\n\nKritiker bemängeln, dass auf diese Weise ein {Bedarf} erst geschaffen wird. Wenn Grenzwerte {gesenkt} werden, gelten plötzlich mehr Menschen als krank, und die Nachfrage steigt. Verbraucherschützer fordern deshalb mehr {Transparenz}.'},
{id:'g8', title:'Die drei Wirtschaftssektoren',
 extra:['Gewinn','verkauft','Lager','Zinsen','Standort'],
 text:'Jedes Produkt, das wir kaufen, hat einen langen Weg hinter sich. Im primären Sektor werden {Rohstoffe} gewonnen, zum Beispiel Holz, Erz oder Getreide. Der sekundäre Sektor {verarbeitet} diese Rohstoffe in Werkstätten und Fabriken zu fertigen Waren. Werden Güter in großen Mengen und mit Maschinen hergestellt, spricht man von {Massenproduktion}.\n\nZum tertiären Sektor zählen alle {Dienstleistungen}, etwa Handel, Banken oder Tourismus. Auch ein Steuerberater {gehört} in diesen Bereich. Mit jeder Stufe steigt der {Wert} des Produkts: Ein Tisch im Geschäft ist mehr wert als das Holz, aus dem er gebaut wurde. Diesen Zuwachs nennt man {Wertschöpfung}.\n\nFrüher arbeiteten die meisten Menschen in der {Landwirtschaft}. Durch den technischen {Fortschritt} verlagerte sich die Arbeit zuerst in die Industrie und später in den {Dienstleistungssektor}.'}
);

const L=id=>E.letters.find(l=>l.id===id);
L('anfrage').tasks.push(
 'Eröffnest du ein Spielwarengeschäft? Napisz ogólne zapytanie do producenta, którego ogłoszenie widziałeś w gazecie: prospekty, cennik, warunki płatności, próbki najnowszej kolekcji.',
 'Sklep RTV z Warszawy potrzebuje 500 małych telewizorów do końca roku (powstaje osiedle na 3000 rodzin). Napisz szczegółowe zapytanie do niemieckiej fabryki poznanej na targach: termin dostawy, płatność w 30 dni, rabat specjalny, cena i jakość.');
L('maengel').tasks.push(
 'Zamówiłeś 2 t czarnych porzeczek i 2 t malin. Maliny w większości są nadpsute. Zaproponuj zatrzymanie ich ze zniżką 30% i poproś o szybkie stanowisko.',
 'Zamówiłeś po 5000 arkuszy bibuły nr 113 i nr 115, a przyszło 10000 sztuk nr 113. Zaproponuj zatrzymanie 5000 sztuk i poproś o natychmiastowe dosłanie nr 115.',
 'Sklep rowerowy: w 15 rowerach lakier jest rozmazany, w 10 papier opakowaniowy przykleił się do ramy. Zaproponuj zatrzymanie 25 sztuk po cenie niższej o 15%.');
L('reklantwort').tasks.push(
 'Odpowiedz klientowi z owocami: przeproś, wyjaśnij przyczynę (zbyt długi transport i upał) i zgódź się na obniżkę ceny malin o 30%.',
 'Odpowiedz klientowi z bibułą: wyraź ubolewanie, wyjaśnij pomyłkę (nowy pracownik, dużo zleceń), przyjmij jego propozycję i daj nadzieję na dalsze zamówienia.');
E.letters.push({id:'verzug', title:'Lieferverzug (przypomnienie o dostawie)',
 structure:['Betreff: Bestellung vom … – Lieferverzug','Anrede','Przypomnienie zamówienia (data, towar, ilość)','Ustalony termin dostawy i potwierdzenie sprzedawcy','Konsekwencje opóźnienia (Nachfrist, odstąpienie od umowy)','Prośba o szybką odpowiedź','Grußformel'],
 phrases:[['wir erinnern Sie an unsere Bestellung vom …','przypominamy o naszym zamówieniu z dnia …'],['Die Lieferung ist bis heute nicht eingetroffen.','Dostawa do dziś nie nadeszła.'],['Wir setzen Ihnen eine Nachfrist bis zum …','Wyznaczamy Państwu dodatkowy termin do …'],['Andernfalls müssen wir vom Vertrag zurücktreten.','W przeciwnym razie będziemy musieli odstąpić od umowy.'],['Wir bitten um umgehende Mitteilung, wann wir mit der Lieferung rechnen können.','Prosimy o niezwłoczną informację, kiedy możemy spodziewać się dostawy.'],['Wir hoffen, dass die bisherige gute Zusammenarbeit nicht beeinträchtigt wird.','Mamy nadzieję, że dotychczasowa dobra współpraca nie zostanie zakłócona.']],
 model:'Betreff: Bestellung vom 10. Juli – Lieferverzug\n\nSehr geehrte Damen und Herren,\n\nam 10. Juli haben wir bei Ihnen 40 Türschlösser vom Typ „Alpha“ bestellt. Herr Braun hat uns am 16. Juli telefonisch zugesagt, dass die Ware noch im Juli bei uns eintrifft. Leider ist die Lieferung bis heute nicht angekommen.\n\nDa wir in der Nähe unseres Geschäfts viele neue Wohnungen haben, ist die Nachfrage nach diesen Schlössern groß. Wir setzen Ihnen deshalb eine Nachfrist bis zum 31. August. Sollte die Ware bis dahin nicht bei uns sein, müssen wir die Bestellung stornieren und uns einen anderen Lieferanten suchen.\n\nWir hoffen, dass es nicht so weit kommt und unsere bisher gute Geschäftsbeziehung bestehen bleibt.\n\nMit freundlichen Grüßen',
 tasks:['Fritz Dietrich (Velbert) przypomina firmie Kleineisenfabrik AG (Göttingen) o zamówieniu z 10 lipca na 40 zamków do drzwi „Alpha 113”. Pan Braun obiecał realizację w lipcu, dostawy nadal nie ma. Wyznacz dodatkowy termin (koniec sierpnia) i zapowiedz rezygnację z zamówienia.',
        'Zamówiłeś 200 krzeseł biurowych na 1 marca. Dostawa miała być do 15 marca, jest 25 marca. Napisz przypomnienie, wyznacz dodatkowy termin 7 dni i zapowiedz odstąpienie od umowy.']});

// Pytania do własnych nagrań (zapis na urządzeniu, w aplikacji: Słuchanie → Moje nagrania).
// match: wzorzec nazwy pliku. Odpowiedzi (drugi element) są tylko tam, gdzie znam treść nagrania.
E.recFiles=[
{id:'b1',src:'audio/egzamin-sgh-1.mp3',title:'Egzamin SGH 1: Chiny, G20 w Szanghaju (2016)',preset:'china'},
{id:'b2',src:'audio/egzamin-sgh-2.mp3',title:'Egzamin SGH 2: Nigeria i cena ropy (2016)',preset:'nigeria'},
{id:'b3',src:'audio/egzamin-sgh-3.mp3',title:'Egzamin SGH 3: Wzrost w Niemczech (2016)',preset:'solider'},
{id:'b4',src:'audio/egzamin-sgh-4.mp3',title:'Egzamin SGH 4: UE i Meksyk (2018)',preset:'allg'},
{id:'b5',src:'audio/egzamin-sgh-5.mp3',title:'Egzamin SGH 5: Reformy UE (2018)',preset:'allg'},
{id:'b6',src:'audio/egzamin-sgh-6.mp3',title:'Egzamin SGH 6: Włochy przed wyborami (2018)',preset:'allg'},
{id:'b7',src:'audio/egzamin-sgh-7.mp3',title:'Materiał od lektorki: Junkfluencer (2021)',preset:'allg'}
];
E.recSource='Źródło nagrań: Deutschlandfunk, © Deutschlandradio. Materiał do własnej nauki, niekomercyjnie.';
E.recQs=[
{id:'solider', title:'Wzrost w Niemczech i na świecie (słaby przyszły rok)', match:/solider|wachstumskurs|maue/i, qs:[
 ['Warum hatte man in Deutschland und Europa mehr Wachstum erwartet, und wodurch ist die deutsche Lage gekennzeichnet?','Die Bedingungen waren günstig (niedrige Zinsen und Inflation, billige Rohstoffe und Energie, schwacher Euro). Trotzdem lieferte der Außenhandel im vierten Quartal keinen Beitrag mehr. Die Binnenkonjunktur läuft gut: Der Staat gibt mehr aus, und die Verbraucher profitieren von Rekordbeschäftigung. Industrieproduktion und Auslandsbestellungen gehen zurück, die Weltkonjunktur stottert. Die EU wuchs im vierten Quartal um 0,3 %.'],
 ['Mit welchen Problemen kämpfen Länder außerhalb der EU, und welche Rolle haben die USA?','Auch die US-Wirtschaft hat sich abgeschwächt (nur 0,2 % Wachstum), China und viele Schwellenländer schwächeln schon länger, und der niedrige Ölpreis belastet ihre Energiewirtschaft. Die USA waren 2015 Deutschlands wichtigster Partner und haben den chinesischen Abschwung abgefedert. Rutscht die US-Wirtschaft in eine Rezession, ist die ganze Weltwirtschaft in Gefahr.'],
 ['Wie sind die Prognosen für die deutsche Wirtschaft?','Die Experten bleiben optimistisch: keine Rezession, voraussichtlich etwa 2 % Wachstum, mäßiger Export, aber eines der besten Jahre für die Binnenwirtschaft. Die Erwerbstätigkeit stieg um rund 1 % (mehr als 400 000 Personen). Den stärksten Impuls gibt 2016 der Staat mit höheren Ausgaben für Flüchtlinge und Infrastruktur.']]},
{id:'china', title:'Weniger Wachstum in China', match:/china/i, qs:[
 ['Wie schätzt die Staatsführung die Stimmung in der Wirtschaft ein, und wovon hängt es ab, ob die Verbraucher wieder mehr kaufen?',''],
 ['Was trug zum zweistelligen Wachstum bei, und wie wirkt sich die heutige Lage auf deutsche Firmen in China aus?',''],
 ['Welche Probleme Chinas werden genannt, und was wird von der Führung verlangt?','']]},
{id:'nigeria', title:'Nigeria und der Ölpreisverfall', match:/nigeria/i, qs:[
 ['Wodurch ist die wirtschaftliche Lage Nigerias gekennzeichnet, und wie beeinflussen die sinkenden Ölpreise die Kauflaune der Verbraucher?',''],
 ['Welche Folgen hat der Ölpreisverfall für den Staat, und welche Reformen schlägt Präsident Buhari vor?',''],
 ['Welche Position nimmt der Ölminister in der Diskussion über die Ölkrise ein?','']]},
{id:'allg', title:'Allgemein (3 typische Fragen)', match:/.*/, qs:[
 ['Worum geht es? Nennen Sie Thema, Land oder Branche und die wichtigsten Zahlen.',''],
 ['Welche Ursachen und welche Folgen werden genannt?',''],
 ['Welche Meinungen, Prognosen oder Forderungen kommen vor?','']]}
];
})();
