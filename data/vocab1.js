// Format linii: niemiecki~liczba mnoga|polski|przykład z [luką]|tłumaczenie przykładu
window.VOCAB = window.VOCAB || [];
// grupa: zycie, gory, studia, zwroty, sgh (ekran Słówka); talia bez grupy trafia do „Inne”
const addDeck = (id, name, icon, text, grupa) => VOCAB.push({id, name, icon, text, grupa});

addDeck('start','Poznawanie i small talk','👋',`
sich vorstellen|przedstawić się|Darf ich mich kurz [vorstellen]?|Mogę się krótko przedstawić?
der Austauschstudent~Austauschstudenten|student z wymiany|Ich bin [Austauschstudent] aus Polen.|Jestem studentem z wymiany z Polski.
kennenlernen|poznać (kogoś)|Schön, dich [kennenzulernen].|Miło cię poznać.
woher|skąd|[Woher] kommst du?|Skąd jesteś?
die Gegend~Gegenden|okolica|Bist du aus der [Gegend]?|Jesteś stąd, z okolicy?
seit|od (trwa nadal)|Ich bin [seit] einer Woche hier.|Jestem tu od tygodnia.
der Nachname~Nachnamen|nazwisko|Wie schreibt man deinen [Nachnamen]?|Jak się pisze twoje nazwisko?
gerade|właśnie, teraz|Ich bin [gerade] angekommen.|Właśnie przyjechałem.
übrigens|swoją drogą, przy okazji|[Übrigens], ich heiße Bartosz.|Swoją drogą, mam na imię Bartosz.
eingerostet|zardzewiały (o umiejętności)|Mein Deutsch ist etwas [eingerostet].|Mój niemiecki jest trochę zardzewiały.
langsam|wolno|Kannst du etwas [langsamer] sprechen?|Możesz mówić trochę wolniej?
wiederholen|powtórzyć|Kannst du das [wiederholen]?|Możesz to powtórzyć?
die Bedeutung~Bedeutungen|znaczenie|Was ist die [Bedeutung] von diesem Wort?|Co znaczy to słowo?
sich unterhalten|rozmawiać, gawędzić|Wir haben uns lange [unterhalten].|Długo rozmawialiśmy.
die Muttersprache~Muttersprachen|język ojczysty|Meine [Muttersprache] ist Polnisch.|Mój język ojczysty to polski.
das Heimweh|tęsknota za domem|Hast du manchmal [Heimweh]?|Tęsknisz czasem za domem?
der Mitbewohner~Mitbewohner|współlokator|Mein [Mitbewohner] kommt aus Österreich.|Mój współlokator jest z Austrii.
die Nummer~Nummern|numer|Gibst du mir deine [Nummer]?|Dasz mi swój numer?
sich melden|odezwać się|Ich [melde] mich später.|Odezwę się później.
Bescheid sagen|dać znać|Sag mir [Bescheid], wenn du da bist.|Daj znać, jak będziesz.
ehrlich gesagt|szczerze mówiąc|[Ehrlich gesagt] habe ich das nicht verstanden.|Szczerze mówiąc, nie zrozumiałem tego.
sowieso|i tak, tak czy siak|Ich fahre [sowieso] in die Richtung.|I tak jadę w tamtą stronę.
irgendwo|gdzieś (miejsce)|Ich habe dich [irgendwo] schon gesehen.|Gdzieś cię już widziałem.
irgendwohin|dokądś, gdzieś (kierunek)|Wollen wir heute [irgendwohin] gehen?|Pójdziemy dziś gdzieś?
ziemlich|dość, całkiem|Das ist [ziemlich] cool.|To całkiem fajne.
`,'zycie');

addDeck('alltag','Dom i codzienność','🏠',`
die Wohngemeinschaft~Wohngemeinschaften|mieszkanie studenckie (WG)|Ich wohne in einer [Wohngemeinschaft].|Mieszkam w mieszkaniu współdzielonym.
das Studentenwohnheim~Studentenwohnheime|akademik|Das [Studentenwohnheim] ist neu.|Akademik jest nowy.
die Miete~Mieten|czynsz|Die [Miete] ist ziemlich hoch.|Czynsz jest dość wysoki.
der Vermieter~Vermieter|wynajmujący, właściciel|Ich schreibe dem [Vermieter].|Napiszę do właściciela.
die Kaution~Kautionen|kaucja|Wann bekomme ich die [Kaution] zurück?|Kiedy dostanę zwrot kaucji?
der Schlüssel~Schlüssel|klucz|Ich habe meinen [Schlüssel] vergessen.|Zapomniałem klucza.
die Dusche~Duschen|prysznic|Die [Dusche] ist kaputt.|Prysznic się zepsuł.
kaputt|zepsuty|Die Heizung ist [kaputt].|Ogrzewanie nie działa.
die Heizung~Heizungen|ogrzewanie, grzejnik|Kann ich die [Heizung] höher drehen?|Mogę podkręcić ogrzewanie?
die Waschmaschine~Waschmaschinen|pralka|Wo ist die [Waschmaschine]?|Gdzie jest pralka?
die Wäsche|pranie|Ich muss [Wäsche] waschen.|Muszę zrobić pranie.
der Müll|śmieci|Wer bringt heute den [Müll] raus?|Kto dziś wynosi śmieci?
aufräumen|posprzątać|Ich [räume] mein Zimmer [auf].|Sprzątam swój pokój.
putzen|czyścić, sprzątać|Du bist mit [Putzen] dran.|Twoja kolej na sprzątanie.
abwaschen|zmywać|Ich [wasche] später [ab].|Pozmywam później.
der Kühlschrank~Kühlschränke|lodówka|Im [Kühlschrank] ist nichts mehr.|W lodówce nic już nie ma.
die Steckdose~Steckdosen|gniazdko|Gibt es hier eine [Steckdose]?|Jest tu gdzieś gniazdko?
das Ladekabel~Ladekabel|kabel do ładowania|Kann ich dein [Ladekabel] leihen?|Mogę pożyczyć twój kabel?
leihen|pożyczyć|Kannst du mir deinen Föhn [leihen]?|Pożyczysz mi suszarkę?
ausschalten|wyłączyć|Vergiss nicht, das Licht [auszuschalten].|Nie zapomnij zgasić światła.
einziehen|wprowadzić się|Ich [ziehe] am ersten Februar [ein].|Wprowadzam się pierwszego lutego.
leiser|ciszej|Kannst du die Musik [leiser] machen?|Możesz ściszyć muzykę?
der Lärm|hałas|Der [Lärm] stört mich.|Hałas mi przeszkadza.
aufstehen|wstawać|Ich [stehe] um sieben [auf].|Wstaję o siódmej.
verschlafen|zaspać|Sorry, ich habe [verschlafen].|Sorry, zaspałem.
sich beeilen|spieszyć się|Wir müssen uns [beeilen].|Musimy się spieszyć.
erledigen|załatwić|Ich muss noch etwas [erledigen].|Muszę jeszcze coś załatwić.
`,'zycie');

addDeck('essen','Sklep, kawiarnia, jedzenie','🛒',`
einkaufen|robić zakupy|Ich gehe schnell [einkaufen].|Skoczę na zakupy.
die Kasse~Kassen|kasa|Du kannst an der [Kasse] zahlen.|Możesz zapłacić przy kasie.
die Tüte~Tüten|torebka, reklamówka|Brauchen Sie eine [Tüte]?|Potrzebuje pan torby?
das Angebot~Angebote|promocja, oferta|Das ist heute im [Angebot].|To jest dziś w promocji.
günstig|tani, korzystny|Wo kann man hier [günstig] essen?|Gdzie tu można tanio zjeść?
teuer|drogi|Alles ist so [teuer] hier.|Wszystko tu takie drogie.
das Bargeld|gotówka|Ich habe kein [Bargeld] dabei.|Nie mam przy sobie gotówki.
das Wechselgeld|reszta|Sie haben Ihr [Wechselgeld] vergessen.|Zapomniał pan reszty.
die Quittung~Quittungen|paragon|Brauchen Sie die [Quittung]?|Potrzebuje pan paragonu?
zum Mitnehmen|na wynos|Einen Kaffee [zum Mitnehmen], bitte.|Kawę na wynos, proszę.
das Leitungswasser|woda z kranu|Kann ich ein Glas [Leitungswasser] haben?|Mogę szklankę kranówki?
das Trinkgeld|napiwek|Gibt man hier [Trinkgeld]?|Daje się tu napiwki?
die Speisekarte~Speisekarten|menu|Kann ich die [Speisekarte] haben?|Mogę prosić menu?
bestellen|zamawiać|Wir möchten [bestellen].|Chcielibyśmy zamówić.
zusammen oder getrennt|razem czy osobno|Zahlen Sie [zusammen oder getrennt]?|Płacicie razem czy osobno?
das Brötchen~Brötchen|bułka|Zwei [Brötchen], bitte.|Dwie bułki, proszę.
das Gemüse|warzywa|Ich kaufe noch [Gemüse].|Kupię jeszcze warzywa.
das Hähnchen~Hähnchen|kurczak|Heute gibt es [Hähnchen].|Dziś jest kurczak.
lecker|pyszny|Das schmeckt richtig [lecker].|To jest naprawdę pyszne.
satt|najedzony|Nein danke, ich bin [satt].|Nie, dzięki, jestem najedzony.
der Hunger|głód|Ich habe einen riesigen [Hunger].|Jestem strasznie głodny.
der Durst|pragnienie|Hast du [Durst]?|Chce ci się pić?
das Pfand|kaucja za butelkę|Auf der Flasche ist [Pfand].|Na butelce jest kaucja.
die Mensa~Mensen|stołówka uczelniana|Gehen wir in die [Mensa]?|Idziemy na stołówkę?
ausverkauft|wyprzedany|Die Tickets sind [ausverkauft].|Bilety są wyprzedane.
anstehen|stać w kolejce|Wir müssen kurz [anstehen].|Musimy chwilę postać.
`,'zycie');

addDeck('verkehr','Transport i droga','🚌',`
die Haltestelle~Haltestellen|przystanek|Wo ist die nächste [Haltestelle]?|Gdzie najbliższy przystanek?
der Fahrplan~Fahrpläne|rozkład jazdy|Schau mal im [Fahrplan] nach.|Sprawdź w rozkładzie.
umsteigen|przesiadać się|In Schaan musst du [umsteigen].|W Schaan musisz się przesiąść.
einsteigen|wsiadać|Bitte vorne [einsteigen].|Proszę wsiadać z przodu.
aussteigen|wysiadać|Ich [steige] hier [aus].|Wysiadam tutaj.
verpassen|spóźnić się na, przegapić|Ich habe den Bus [verpasst].|Uciekł mi autobus.
die Verspätung~Verspätungen|opóźnienie|Der Zug hat [Verspätung].|Pociąg ma opóźnienie.
die Fahrkarte~Fahrkarten|bilet|Wo kaufe ich eine [Fahrkarte]?|Gdzie kupię bilet?
hin und zurück|w obie strony|Einmal [hin und zurück] nach Sargans.|Bilet w obie strony do Sargans.
geradeaus|prosto|Geh einfach [geradeaus].|Idź po prostu prosto.
abbiegen|skręcić|Da vorne musst du links [abbiegen].|Tam z przodu skręć w lewo.
die Kreuzung~Kreuzungen|skrzyżowanie|An der [Kreuzung] rechts.|Na skrzyżowaniu w prawo.
die Ampel~Ampeln|sygnalizacja|Warte an der [Ampel].|Poczekaj na światłach.
tanken|tankować|Wir müssen noch [tanken].|Musimy jeszcze zatankować.
die Tankstelle~Tankstellen|stacja benzynowa|Gibt es eine [Tankstelle] in der Nähe?|Jest w pobliżu stacja?
der Parkplatz~Parkplätze|parking, miejsce|Ich finde keinen [Parkplatz].|Nie mogę znaleźć miejsca.
das Parkverbot~Parkverbote|zakaz parkowania|Hier ist [Parkverbot].|Tu jest zakaz parkowania.
die Vignette~Vignetten|winieta|In der Schweiz braucht man eine [Vignette].|W Szwajcarii potrzebna jest winieta.
die Winterreifen~Winterreifen|opony zimowe|Hast du [Winterreifen] drauf?|Masz założone zimówki?
die Schneekette~Schneeketten|łańcuch śniegowy|Nimm besser [Schneeketten] mit.|Lepiej weź łańcuchy.
der Stau~Staus|korek|Wir stehen im [Stau].|Stoimy w korku.
mitnehmen|podwieźć, zabrać ze sobą|Soll ich dich [mitnehmen]?|Podwieźć cię?
abholen|odebrać|Ich [hole] dich um acht [ab].|Odbiorę cię o ósmej.
die Grenze~Grenzen|granica|Die [Grenze] ist ganz nah.|Granica jest całkiem blisko.
der Ausweis~Ausweise|dowód, legitymacja|Hast du deinen [Ausweis] dabei?|Masz przy sobie dowód?
`,'gory');

addDeck('berge','Góry i wędrówki','⛰️',`
der Gipfel~Gipfel|szczyt|In einer Stunde sind wir am [Gipfel].|Za godzinę będziemy na szczycie.
der Wanderweg~Wanderwege|szlak|Der [Wanderweg] ist gesperrt.|Szlak jest zamknięty.
wandern|wędrować|Gehst du gern [wandern]?|Lubisz chodzić po górach?
die Hütte~Hütten|schronisko, chata|Wir übernachten in der [Hütte].|Nocujemy w schronisku.
die Aussicht~Aussichten|widok|Die [Aussicht] ist der Wahnsinn.|Widok jest obłędny.
steil|stromy|Das ist mir zu [steil].|To dla mnie za stromo.
der Abstieg~Abstiege|zejście|Der [Abstieg] war anstrengend.|Zejście było męczące.
der Aufstieg~Aufstiege|podejście|Der [Aufstieg] dauert zwei Stunden.|Podejście trwa dwie godziny.
anstrengend|męczący|Die Tour war echt [anstrengend].|Wycieczka była naprawdę męcząca.
losgehen|wyruszyć|Wann [gehen] wir [los]?|Kiedy ruszamy?
der Rucksack~Rucksäcke|plecak|Mein [Rucksack] ist zu schwer.|Mój plecak jest za ciężki.
die Stirnlampe~Stirnlampen|czołówka|Pack eine [Stirnlampe] ein.|Spakuj czołówkę.
die Wanderschuhe~Wanderschuhe|buty trekkingowe|Zieh [Wanderschuhe] an.|Załóż buty trekkingowe.
rutschig|śliski|Vorsicht, es ist [rutschig].|Uwaga, ślisko.
der Gratweg~Gratwege|ścieżka granią|Der [Gratweg] ist ausgesetzt.|Grań jest eksponowana.
schwindelfrei|bez lęku wysokości|Bist du [schwindelfrei]?|Nie masz lęku wysokości?
die Trittsicherheit|pewny krok|Man braucht hier [Trittsicherheit].|Trzeba tu pewnie stąpać.
der Sonnenaufgang~Sonnenaufgänge|wschód słońca|Wir wollen den [Sonnenaufgang] sehen.|Chcemy zobaczyć wschód słońca.
dämmern|zmierzchać, świtać|Es fängt an zu [dämmern].|Zaczyna się ściemniać.
umkehren|zawrócić|Wir sollten lieber [umkehren].|Lepiej zawróćmy.
der Umweg~Umwege|objazd, okrężna droga|Das ist ein großer [Umweg].|To spore nadłożenie drogi.
sich verlaufen|zgubić drogę|Ich glaube, wir haben uns [verlaufen].|Chyba się zgubiliśmy.
die Seilbahn~Seilbahnen|kolejka linowa|Wir nehmen die [Seilbahn] nach oben.|Wjedziemy kolejką na górę.
oben|na górze|Wir treffen uns [oben].|Spotkamy się na górze.
unten|na dole|Ich warte [unten] auf dich.|Poczekam na ciebie na dole.
`,'gory');
