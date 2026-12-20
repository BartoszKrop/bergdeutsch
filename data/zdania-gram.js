// Zdania do ćwiczeń z gramatyki (napisane przez Claude). Format: dział|niemiecki z **celem**|polski|zła1,zła2,zła3
// Dział = id z data/kompendium.js. Cel w ** ** zamienia się w lukę, zła opcje to dystraktory.
window.GRAMSENT=`
szyk|Morgen **fahre** ich nach Vaduz.|Jutro jadę do Vaduz.|fahren,ich fahre,gefahren
szyk|Gestern **habe** ich lange geschlafen.|Wczoraj długo spałem.|bin,hat,ich habe
szyk|Heute **gehen** wir in die Berge.|Dziś idziemy w góry.|wir gehen,gegangen,geht
szyk|Im Winter **fahren** viele Leute Ski.|Zimą wiele osób jeździ na nartach.|viele fahren,fährt,gefahren
szyk|**Kommst** du morgen mit?|Idziesz jutro z nami?|Du kommst,Kommen,Komm
szyk|Ich kann heute **nicht** kommen.|Nie mogę dziś przyjść.|kein,keine,nichts
szyk|Der Zug kommt um neun Uhr **an**.|Pociąg przyjeżdża o dziewiątej.|auf,ab,aus
szyk|Wann **kommt** der Bus?|Kiedy przyjeżdża autobus?|kommen,kommst,gekommen
szyk|Am Wochenende **haben** wir frei.|W weekend mamy wolne.|wir haben,hat,gehabt
szyk|Ich gebe **ihm** das Buch.|Daję mu książkę.|ihn,er,sein
zlozone|Ich bleibe zu Hause, weil ich krank **bin**.|Zostaję w domu, bo jestem chory.|ist,sind,habe
zlozone|Ich weiß nicht, **ob** er heute kommt.|Nie wiem, czy dziś przyjdzie.|dass,weil,damit
zlozone|Er sagt, **dass** er müde ist.|Mówi, że jest zmęczony.|ob,weil,damit
zlozone|**Obwohl** es regnet, gehen wir wandern.|Chociaż pada, idziemy na wędrówkę.|Weil,Damit,Dass
zlozone|Ich lerne Deutsch, **damit** ich in Liechtenstein alles verstehe.|Uczę się niemieckiego, żeby w Liechtensteinie wszystko rozumieć.|weil,obwohl,ob
zlozone|**Wenn** es schneit, bleiben wir daheim.|Gdy pada śnieg, zostajemy w domu.|Ob,Dass,Damit
zlozone|**Als** ich ein Kind war, wohnte ich in Polen.|Gdy byłem dzieckiem, mieszkałem w Polsce.|Wenn,Ob,Weil
zlozone|Ich ziehe die Jacke an, **bevor** ich rausgehe.|Zakładam kurtkę, zanim wyjdę.|nachdem,obwohl,ob
zlozone|Das Wetter ist schlecht. **Deshalb** bleiben wir drinnen.|Pogoda jest zła. Dlatego zostajemy w środku.|Weil,Obwohl,Damit
zlozone|Er ist müde, **trotzdem** arbeitet er weiter.|Jest zmęczony, mimo to pracuje dalej.|deshalb,weil,damit
wzgledne|Der Mann, **der** dort steht, ist mein Nachbar.|Mężczyzna, który tam stoi, jest moim sąsiadem.|den,dem,dessen
wzgledne|Die Frau, **die** ich gestern getroffen habe, arbeitet hier.|Kobieta, którą wczoraj spotkałem, pracuje tutaj.|der,den,deren
wzgledne|Das Kind, **dem** ich das Buch gegeben habe, ist krank.|Dziecko, któremu dałem książkę, jest chore.|das,den,dessen
wzgledne|Das ist der Freund, mit **dem** ich wandere.|To jest przyjaciel, z którym chodzę na wędrówki.|der,den,das
wzgledne|Die Stadt, in **der** ich wohne, ist klein.|Miasto, w którym mieszkam, jest małe.|dem,den,die
wzgledne|Der Berg, **den** wir besteigen, ist 2000 Meter hoch.|Góra, na którą wchodzimy, ma 2000 metrów.|der,dem,dessen
wzgledne|Das ist die Kollegin, **deren** Auto kaputt ist.|To jest koleżanka, której auto jest zepsute.|dessen,die,der
wzgledne|Ich kenne einen Mann, **dessen** Sohn in Vaduz arbeitet.|Znam mężczyznę, którego syn pracuje w Vaduz.|deren,der,den
wzgledne|Alles, **was** du sagst, ist richtig.|Wszystko, co mówisz, jest prawdą.|das,wer,dass
wzgledne|Das Buch, **das** auf dem Tisch liegt, gehört mir.|Książka, która leży na stole, jest moja.|dem,den,die
rzeczownik|**Der** Berg ist hoch.|Góra jest wysoka.|Die,Das,Den
rzeczownik|**Die** Seilbahn fährt jede Stunde.|Kolej linowa kursuje co godzinę.|Der,Das,Den
rzeczownik|**Das** Auto steht vor dem Haus.|Auto stoi przed domem.|Der,Die,Den
rzeczownik|Ich habe zwei **Brüder**.|Mam dwóch braci.|Bruder,Brüders,Brudern
rzeczownik|In der Stadt gibt es viele **Geschäfte**.|W mieście jest dużo sklepów.|Geschäft,Geschäfts,Geschäfter
rzeczownik|Die **Kinder** spielen im Schnee.|Dzieci bawią się w śniegu.|Kinde,Kindern,Kinds
rzeczownik|Ich kenne den **Studenten** gut.|Dobrze znam tego studenta.|Student,Studentes,Studentens
rzeczownik|Er hat dem **Kollegen** geholfen.|Pomógł koledze.|Kollege,Kollegens,Kollegem
rzeczownik|Die **Wohnungen** sind teuer.|Mieszkania są drogie.|Wohnunge,Wohnungs,Wohnunger
rzeczownik|Der Preis **des** Tickets ist hoch.|Cena biletu jest wysoka.|dem,der,das
przypadki|Ich sehe **den** Mann.|Widzę tego mężczyznę.|der,dem,des
przypadki|Ich helfe **dem** Mann.|Pomagam temu mężczyźnie.|den,der,des
przypadki|Das ist das Auto **des** Mannes.|To jest auto tego mężczyzny.|dem,den,der
przypadki|Wir wohnen in **der** Stadt.|Mieszkamy w mieście.|die,den,das
przypadki|Wir fahren in **die** Stadt.|Jedziemy do miasta.|der,dem,den
przypadki|Ich gebe **der** Frau das Buch.|Daję kobiecie książkę.|die,den,des
przypadki|Sie kauft **einen** Pullover.|Kupuje sweter.|ein,einem,einer
przypadki|Er wartet auf **den** Bus.|Czeka na autobus.|dem,der,das
przypadki|Ich fahre mit **dem** Bus.|Jadę autobusem.|den,der,das
przypadki|Hast du **ein** Buch?|Masz książkę?|einen,einem,eine
zaimki|Ich helfe **dir**.|Pomagam ci.|dich,du,dein
zaimki|Ich sehe **ihn** morgen.|Zobaczę go jutro.|ihm,er,sein
zaimki|Kannst du **mir** helfen?|Możesz mi pomóc?|mich,ich,mein
zaimki|Das ist **mein** Bruder.|To jest mój brat.|meine,meinen,meinem
zaimki|Das ist **meine** Schwester.|To jest moja siostra.|mein,meinen,meiner
zaimki|Wir besuchen **unsere** Eltern.|Odwiedzamy naszych rodziców.|unser,unseren,unserem
zaimki|Er freut **sich** auf das Wochenende.|Cieszy się na weekend.|ihn,ihm,mich
zaimki|Ich interessiere **mich** für Berge.|Interesuję się górami.|mir,sich,dich
zaimki|Das Buch gehört **ihr**.|Książka należy do niej.|sie,ihre,ihm
zaimki|Er gibt **uns** das Geld.|Daje nam pieniądze.|wir,unser,euch
przymiotnik|Das ist ein **guter** Film.|To jest dobry film.|gute,gutes,guten
przymiotnik|Das ist eine **schöne** Stadt.|To jest piękne miasto.|schöner,schönes,schönen
przymiotnik|Ich habe ein **neues** Handy.|Mam nowy telefon.|neue,neuer,neuen
przymiotnik|Der **alte** Mann wohnt hier.|Stary mężczyzna mieszka tutaj.|alter,alten,altes
przymiotnik|Wir wohnen in einem **kleinen** Dorf.|Mieszkamy w małej wsi.|kleine,kleiner,kleines
przymiotnik|Ich kaufe einen **roten** Pullover.|Kupuję czerwony sweter.|roter,rote,rotes
przymiotnik|Die **neuen** Skier sind teuer.|Nowe narty są drogie.|neue,neuer,neues
przymiotnik|Sie trägt eine **warme** Jacke.|Nosi ciepłą kurtkę.|warmen,warmer,warmes
przymiotnik|Heute ist das Wetter **schöner** als gestern.|Dziś pogoda jest ładniejsza niż wczoraj.|schön,am schönsten,schönste
przymiotnik|Er ist der **schnellste** Skifahrer.|Jest najszybszym narciarzem.|schneller,schnellere,am schnellsten
czasownik|Du **fährst** morgen nach Zürich.|Jedziesz jutro do Zurychu.|fahrst,fahrt,fährt
czasownik|Er **liest** gern Bücher.|Lubi czytać książki.|lesen,lest,lese
czasownik|Wir **sind** schon da.|Jesteśmy już na miejscu.|haben,seid,ist
czasownik|Ich **habe** Hunger.|Jestem głodny.|bin,hast,ist
czasownik|Der Bus fährt um acht **ab**.|Autobus odjeżdża o ósmej.|an,auf,aus
czasownik|Ich stehe jeden Tag um sieben **auf**.|Wstaję codziennie o siódmej.|an,ab,aus
czasownik|Er **spricht** gut Deutsch.|Mówi dobrze po niemiecku.|sprecht,sprichst,sprechen
czasownik|Ihr **seid** sehr nett.|Jesteście bardzo mili.|bist,sind,seit
czasownik|Ich wasche **mich** jeden Morgen.|Myję się codziennie rano.|mir,sich,dich
czasownik|Sie **nimmt** den Bus.|Jedzie autobusem.|nehmt,nehme,nimmst
przeszlosc|Ich **habe** gestern lange geschlafen.|Wczoraj długo spałem.|bin,hat,war
przeszlosc|Wir **sind** nach Zürich gefahren.|Pojechaliśmy do Zurychu.|haben,waren,hat
przeszlosc|Er hat das Buch **gelesen**.|Przeczytał książkę.|gelest,geliest,lesen
przeszlosc|Sie ist früh **aufgestanden**.|Wstała wcześnie.|geaufstanden,aufgestehen,gestanden
przeszlosc|Ich habe viel **gearbeitet**.|Dużo pracowałem.|gearbeit,gearbeiten,arbeitet
przeszlosc|Wir haben Pizza **gegessen**.|Jedliśmy pizzę.|geessen,gegesst,essen
przeszlosc|Er **war** gestern krank.|Wczoraj był chory.|hat,ist,wurde
przeszlosc|Gestern **hatte** ich keine Zeit.|Wczoraj nie miałem czasu.|habe,hätte,wurde
przeszlosc|Sie hat ihn schon **besucht**.|Już go odwiedziła.|gebesucht,besuchen,besuche
przeszlosc|Nachdem wir gegessen **hatten**, gingen wir spazieren.|Po tym jak zjedliśmy, poszliśmy na spacer.|haben,waren,hätten
modalne|Ich **muss** heute lernen.|Muszę dziś się uczyć.|musst,müssen,müsste
modalne|Du **kannst** hier parken.|Możesz tu parkować.|kann,könnt,können
modalne|Hier **darf** man nicht rauchen.|Tu nie wolno palić.|darfst,dürfen,dürft
modalne|Wir **wollen** im Februar nach Liechtenstein fahren.|Chcemy w lutym pojechać do Liechtensteinu.|will,wollt,wolle
modalne|**Kannst** du mir helfen?|Możesz mi pomóc?|Kann,Könnt,Können
modalne|Er **soll** mehr schlafen.|Powinien więcej spać.|sollen,sollst,sollt
modalne|Ich **möchte** einen Kaffee.|Chciałbym kawę.|möchtest,möchten,möchtet
modalne|Gestern **musste** ich arbeiten.|Wczoraj musiałem pracować.|muss,müsste,musst
modalne|Ich habe nicht kommen **können**.|Nie mogłem przyjść.|gekonnt,konnte,kann
modalne|Ihr **müsst** leise sein.|Musicie być cicho.|muss,müssen,musst
tryby|**Komm** bitte pünktlich!|Przyjdź proszę punktualnie!|Kommst,Kommt,Kommen
tryby|**Seid** bitte leise!|Bądźcie proszę cicho!|Sei,Seien,Bist
tryby|**Fahren** Sie bitte langsam!|Proszę jechać wolno!|Fahrt,Fahr,Fährst
tryby|Wenn ich Zeit **hätte**, würde ich mitkommen.|Gdybym miał czas, poszedłbym z wami.|habe,hatte,hat
tryby|Ich **würde** gern in den Bergen wohnen.|Chciałbym mieszkać w górach.|werde,wurde,wird
tryby|Wenn ich reich **wäre**, würde ich reisen.|Gdybym był bogaty, podróżowałbym.|bin,war,werde
tryby|**Könnten** Sie mir bitte helfen?|Czy mogliby Państwo mi pomóc?|Konnten,Können,Kannten
tryby|An deiner Stelle **würde** ich das nicht tun.|Na twoim miejscu bym tego nie zrobił.|werde,wurde,wird
tryby|Ich **hätte** gern ein Zimmer.|Poproszę pokój.|habe,hatte,hat
bierna|Das Haus **wird** gerade gebaut.|Dom jest właśnie budowany.|ist,hat,wurden
bierna|Das Haus **wurde** 1990 gebaut.|Dom zbudowano w 1990 roku.|wird,ist,hat
bierna|Das Buch wurde von einem Schweizer **geschrieben**.|Książkę napisał Szwajcar.|schreiben,geschriebt,schrieb
bierna|Hier **wird** Deutsch gesprochen.|Tu mówi się po niemiecku.|ist,hat,wurden
bierna|Der Brief muss noch **geschrieben** werden.|List musi jeszcze zostać napisany.|schreiben,geschrieb,schrieb
bierna|Die Skier **werden** morgen geliefert.|Narty zostaną dostarczone jutro.|wird,wurde,sind
bierna|Die Straße **wurde** wegen Schnee gesperrt.|Drogę zamknięto z powodu śniegu.|wird,ist,hat
bezokolicznik|Ich habe keine Lust, heute zu **arbeiten**.|Nie mam ochoty dziś pracować.|arbeite,gearbeitet,arbeitet
bezokolicznik|Ich gehe in die Stadt, **um** Brot zu kaufen.|Idę do miasta, żeby kupić chleb.|damit,weil,dass
bezokolicznik|Er ist gegangen, **ohne** sich zu verabschieden.|Wyszedł, nie żegnając się.|damit,um,weil
bezokolicznik|Ich versuche, jeden Tag Deutsch **zu** lernen.|Próbuję codziennie uczyć się niemieckiego.|um,zum,ohne
bezokolicznik|Hast du Zeit, mir **zu** helfen?|Masz czas, żeby mi pomóc?|um,dass,für
bezokolicznik|Ich habe vergessen, die Tür **abzuschließen**.|Zapomniałem zamknąć drzwi na klucz.|zuzuschließen,abschließen zu,zu abschließen
bezokolicznik|Es fängt an zu **schneien**.|Zaczyna padać śnieg.|geschneit,schneit,schneie
przyimki|Ich fahre **mit** dem Bus.|Jadę autobusem.|bei,für,ohne
przyimki|Das Geschenk ist **für** dich.|Prezent jest dla ciebie.|mit,von,bei
przyimki|Wir wohnen **in** der Nähe von Vaduz.|Mieszkamy blisko Vaduz.|auf,zu,an
przyimki|Ich warte **auf** den Bus.|Czekam na autobus.|an,für,über
przyimki|Er kommt **aus** der Schweiz.|Pochodzi ze Szwajcarii.|von,bei,nach
przyimki|Wir fliegen **nach** Zürich.|Lecimy do Zurychu.|zu,in,bei
przyimki|Ich gehe **zu** meiner Freundin.|Idę do mojej dziewczyny.|nach,bei,in
przyimki|**Seit** drei Wochen bin ich hier.|Od trzech tygodni tu jestem.|Vor,Für,Bei
przyimki|**Wegen** des Wetters bleiben wir zu Hause.|Z powodu pogody zostajemy w domu.|Mit,Aus,Zu
przyimki|Das Bild hängt **an** der Wand.|Obraz wisi na ścianie.|auf,in,über
rekcja|Ich freue mich **auf** das Wochenende.|Cieszę się na weekend.|über,für,an
rekcja|Ich freue mich **über** das Geschenk.|Cieszę się z prezentu.|auf,für,an
rekcja|Er wartet **auf** den Zug.|Czeka na pociąg.|für,an,über
rekcja|Ich denke oft **an** meine Familie.|Często myślę o rodzinie.|auf,für,mit
rekcja|Wir sprechen **über** das Wetter.|Rozmawiamy o pogodzie.|an,auf,für
rekcja|Sie interessiert sich **für** Geschichte.|Interesuje się historią.|an,auf,über
rekcja|Ich träume **von** einem Urlaub.|Marzę o urlopie.|auf,an,für
rekcja|Er ärgert sich **über** den Lärm.|Denerwuje się hałasem.|auf,an,für
rekcja|Ich bin **mit** dem Ergebnis zufrieden.|Jestem zadowolony z wyniku.|von,über,für
rekcja|Das hängt **von** dir ab.|To zależy od ciebie.|auf,an,für
liczby|Ich stehe um **sieben** Uhr auf.|Wstaję o siódmej.|siebzehn,siebten,siebzig
liczby|Es ist **halb** acht.|Jest wpół do ósmej (7:30).|Viertel,zehn,Hälfte
liczby|Ich wohne im **dritten** Stock.|Mieszkam na trzecim piętrze.|drei,dritte,dritter
liczby|Mein Geburtstag ist am **fünften** Mai.|Moje urodziny są piątego maja.|fünf,fünfte,fünfter
liczby|Wir treffen uns um **Viertel** nach drei.|Spotykamy się kwadrans po trzeciej.|halb,Hälfte,zehn
przeczenie|Ich habe **kein** Auto.|Nie mam samochodu.|nicht,keine,keinen
przeczenie|Ich habe **keine** Zeit.|Nie mam czasu.|kein,nicht,keinen
przeczenie|Das ist **nicht** mein Auto.|To nie jest moje auto.|kein,keine,nichts
przeczenie|Ich habe **keinen** Hunger.|Nie jestem głodny.|kein,keine,nicht
przeczenie|Er ist **nie** pünktlich.|Nigdy nie jest punktualny.|nicht,kein,nichts
przeczenie|Ich verstehe **nichts**.|Niczego nie rozumiem.|kein,nicht,niemand
przeczenie|**Niemand** hat angerufen.|Nikt nie dzwonił.|Nichts,Nie,Kein
przeczenie|Du kommst nicht? — **Doch**, ich komme!|Nie idziesz? — Właśnie że idę!|Ja,Nein,Nicht
przeczenie|Ich habe das **nicht** gewusst.|Nie wiedziałem tego.|kein,keine,nichts
`;
