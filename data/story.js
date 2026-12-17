// Odcinki „Pierwszy semestr w Liechtensteinie”.
// Węzeł: [kto, po niemiecku, po polsku, [ [odpowiedź, po polsku, następny węzeł | 'end', ton: 1 miły, -1 chłodny] ]]
// words: niemiecki|polski|przykład z [luką]|tłumaczenie
window.STORY = [
{id:'s1', title:'Przyjazd', intro:'Wieczór, Triesen. Parkujesz pod domem, w którym wynajmujesz pokój.', start:'1', nodes:{
'1':['Herr Büchel','Hoi! Sie müssen der Student aus Polen sein. Sie stehen aber auf meinem Platz.','Cześć! To pan jest tym studentem z Polski. Ale stoi pan na moim miejscu.',[
 ['Oh, Entschuldigung! Wo darf ich parken?','O, przepraszam! Gdzie mogę zaparkować?','2',1],['Ich habe kein Schild gesehen.','Nie widziałem żadnej tabliczki.','3',-1]]],
'2':['Herr Büchel','Kein Problem. Hinter dem Haus, Platz Nummer vier. War die Fahrt lang?','Nie ma sprawy. Za domem, miejsce numer cztery. Długo pan jechał?',[
 ['Ungefähr zwölf Stunden, ich bin ziemlich müde.','Około dwunastu godzin, jestem dość zmęczony.','4',1],['Es ging. Zeigen Sie mir das Zimmer?','Dało się. Pokaże mi pan pokój?','5',0]]],
'3':['Herr Büchel','Das Schild hängt direkt vor Ihnen. Parken Sie bitte hinten auf Platz vier.','Tabliczka wisi prosto przed panem. Proszę zaparkować z tyłu, na czwórce.',[
 ['Stimmt, tut mir leid. Ich fahre sofort um.','Racja, przepraszam. Od razu przestawiam.','4',1],['Gut, mache ich.','Dobrze, zrobię to.','5',0]]],
'4':['Herr Büchel','Dann trinken Sie zuerst einen Tee bei uns. Meine Frau hat auch Kuchen gebacken.','To najpierw napije się pan u nas herbaty. Żona upiekła też ciasto.',[
 ['Sehr gern, das ist nett von Ihnen.','Bardzo chętnie, to miłe z państwa strony.','6',1],['Danke, aber ich möchte lieber gleich schlafen.','Dziękuję, ale wolę od razu iść spać.','5',0]]],
'5':['Herr Büchel','Gut. Die Treppe hoch, erste Tür links. Die Schlüssel besprechen wir morgen um neun.','Dobrze. Schodami do góry, pierwsze drzwi po lewej. Klucze omówimy jutro o dziewiątej.',[
 ['Alles klar, bis morgen. Gute Nacht!','Jasne, do jutra. Dobranoc!','end',1],['Um neun. In Ordnung.','O dziewiątej. W porządku.','end',0]]],
'6':['Frau Büchel','Und was studieren Sie bei uns in Vaduz?','A co pan studiuje u nas w Vaduz?',[
 ['Wirtschaft. Ich bleibe ein Semester.','Ekonomię. Zostaję na semestr.','5',1],['Das erzähle ich Ihnen ein andermal.','Opowiem innym razem.','5',-1]]]},
words:`der Parkplatz|miejsce parkingowe|Wo ist mein [Parkplatz]?|Gdzie jest moje miejsce?
das Schild|tabliczka, znak|Ich habe das [Schild] nicht gesehen.|Nie widziałem znaku.
umparken|przeparkować|Ich muss kurz [umparken].|Muszę przeparkować.
ungefähr|mniej więcej|Es sind [ungefähr] zwölf Stunden.|To około dwunastu godzin.
ein andermal|innym razem|Das erzähle ich [ein andermal].|Opowiem innym razem.`},

{id:'s2', title:'Klucze i umowa', intro:'Następny ranek. Herr Büchel rozkłada umowę na stole.', start:'1', nodes:{
'1':['Herr Büchel','Hier ist der Mietvertrag. Haben Sie Fragen, bevor Sie unterschreiben?','Tu jest umowa najmu. Ma pan pytania przed podpisaniem?',[
 ['Sind die Nebenkosten im Preis inbegriffen?','Czy opłaty dodatkowe są w cenie?','2',1],['Nein, ich unterschreibe gleich.','Nie, od razu podpisuję.','3',0]]],
'2':['Herr Büchel','Strom und Internet ja, die Waschmaschine kostet zwei Franken pro Wäsche.','Prąd i internet tak, pralka kosztuje dwa franki za pranie.',[
 ['Und wie hoch ist die Kaution?','A ile wynosi kaucja?','3',1],['Gut. Wann darf ich waschen?','Dobrze. Kiedy mogę prać?','4',1]]],
'3':['Herr Büchel','Die Kaution ist eine Monatsmiete. Sie bekommen sie zurück, wenn nichts kaputt ist.','Kaucja to jeden czynsz. Dostanie ją pan z powrotem, jeśli nic nie będzie zepsute.',[
 ['Einverstanden. Was muss ich beim Müll beachten?','Zgoda. O czym pamiętać przy śmieciach?','5',1],['Das ist ganz schön viel.','To całkiem sporo.','4',-1]]],
'4':['Herr Büchel','Waschen dürfen Sie werktags bis einundzwanzig Uhr, sonntags nie.','Prać można w dni robocze do 21, w niedziele nigdy.',[
 ['Verstanden, sonntags ist Ruhe.','Rozumiem, w niedzielę cisza.','5',1],['Sonntags auch nicht kurz?','W niedzielę nawet na chwilę nie?','6',-1]]],
'5':['Herr Büchel','Schauen Sie in den Abfallkalender. Karton kommt nur gebündelt raus, und Abfallsäcke brauchen eine Gebührenmarke.','Proszę zajrzeć do kalendarza śmieci. Karton wystawiamy tylko związany, a worki muszą mieć opłaconą naklejkę.',[
 ['Danke, ich hänge den Kalender in die Küche.','Dziękuję, powieszę kalendarz w kuchni.','end',1],['So kompliziert? Na gut.','Tak skomplikowane? No dobrze.','end',-1]]],
'6':['Herr Büchel','Nein, auch nicht kurz. Die Nachbarn sind da empfindlich.','Nie, nawet na chwilę. Sąsiedzi są na to wrażliwi.',[
 ['In Ordnung, ich halte mich daran.','W porządku, będę się trzymał.','5',1],['Na ja, mal sehen.','No, zobaczymy.','5',-1]]]},
words:`der Mietvertrag|umowa najmu|Ich unterschreibe den [Mietvertrag].|Podpisuję umowę najmu.
die Nebenkosten|opłaty dodatkowe|Sind die [Nebenkosten] inbegriffen?|Czy opłaty są w cenie?
die Kaution|kaucja|Wie hoch ist die [Kaution]?|Ile wynosi kaucja?
der Abfallkalender|kalendarz wywozu śmieci|Schau in den [Abfallkalender].|Zajrzyj do kalendarza śmieci.
beachten|zwracać uwagę, przestrzegać|Was muss ich [beachten]?|O czym muszę pamiętać?`},

{id:'s3', title:'Zakupy w Coopie', intro:'Kasa samoobsługowa zaczyna pikać.', start:'1', nodes:{
'1':['Verkäuferin','Grüezi! Die Kasse ist blockiert. Haben Sie die Tomaten gewogen?','Dzień dobry! Kasa się zablokowała. Zważył pan pomidory?',[
 ['Nein, wo ist die Waage?','Nie, gdzie jest waga?','2',0],['Entschuldigung, das wusste ich nicht. Können Sie mir helfen?','Przepraszam, nie wiedziałem. Pomoże mi pani?','3',1]]],
'2':['Verkäuferin','Dort beim Gemüse. Sie drücken die Nummer, die auf dem Schild steht.','Tam przy warzywach. Naciska pan numer z tabliczki.',[
 ['Alles klar, ich bin gleich zurück.','Jasne, zaraz wracam.','4',1],['Dann lasse ich die Tomaten hier.','To zostawię pomidory.','4',-1]]],
'3':['Verkäuferin','Klar, ich wäge sie schnell für Sie. Haben Sie eine Supercard?','Jasne, szybko zważę. Ma pan Supercard?',[
 ['Noch nicht. Lohnt sich das?','Jeszcze nie. Opłaca się?','5',1],['Nein, danke.','Nie, dziękuję.','4',0]]],
'4':['Verkäuferin','So, das macht dreiundzwanzig Franken vierzig. Karte oder bar?','To będzie 23 franki 40. Kartą czy gotówką?',[
 ['Mit Karte, bitte. Und eine Quittung.','Kartą, proszę. I paragon.','end',1],['Kann ich auch in Euro zahlen?','Mogę zapłacić w euro?','6',0]]],
'5':['Verkäuferin','Schon. Sie sammeln Punkte und bekommen oft Rabattbons.','Tak. Zbiera pan punkty i często dostaje kupony.',[
 ['Dann nehme ich eine.','To biorę.','4',1],['Vielleicht beim nächsten Mal.','Może następnym razem.','4',0]]],
'6':['Verkäuferin','Ja, aber das Rückgeld gibt es in Franken.','Tak, ale reszta jest we frankach.',[
 ['Dann lieber mit Karte.','To lepiej kartą.','end',0],['Passt, kein Problem.','Pasuje, nie ma sprawy.','end',1]]]},
words:`wiegen|ważyć|Haben Sie die Tomaten [gewogen]?|Zważył pan pomidory?
die Waage|waga|Wo ist die [Waage]?|Gdzie jest waga?
sich lohnen|opłacać się|Das [lohnt sich].|To się opłaca.
die Quittung|paragon|Eine [Quittung], bitte.|Paragon poproszę.
das Rückgeld|reszta|Das [Rückgeld] gibt es in Franken.|Reszta jest we frankach.`},

{id:'s4', title:'Pierwszy dzień na uczelni', intro:'Sekretariat uniwersytetu w Vaduz.', start:'1', nodes:{
'1':['Sekretärin','Guten Morgen. Wie kann ich Ihnen helfen?','Dzień dobry. W czym mogę pomóc?',[
 ['Ich bin Austauschstudent und möchte mich einschreiben.','Jestem z wymiany i chcę się zapisać.','2',1],['Ich brauche einen Ausweis.','Potrzebuję legitymacji.','3',0]]],
'2':['Sekretärin','Schön. Haben Sie das Learning Agreement und ein Passfoto dabei?','Świetnie. Ma pan ze sobą Learning Agreement i zdjęcie?',[
 ['Ja, hier bitte.','Tak, proszę.','4',1],['Das Foto habe ich leider vergessen.','Zdjęcia niestety zapomniałem.','3',0]]],
'3':['Sekretärin','Für den Ausweis brauche ich ein Foto. Sie können es mir bis Freitag per Mail schicken.','Do legitymacji potrzebuję zdjęcia. Może je pan przysłać mailem do piątku.',[
 ['Das mache ich noch heute.','Zrobię to jeszcze dziś.','4',1],['Geht es auch nächste Woche?','Może być w przyszłym tygodniu?','5',-1]]],
'4':['Sekretärin','Perfekt. Ihren Stundenplan finden Sie online. Sonst noch etwas?','Doskonale. Plan zajęć jest online. Coś jeszcze?',[
 ['Ja, gibt es einen Deutschkurs für Austauschstudierende?','Tak, jest kurs niemieckiego dla studentów z wymiany?','6',1],['Nein, das war alles. Vielen Dank.','Nie, to wszystko. Dziękuję.','end',1]]],
'5':['Sekretärin','Ungern. Ohne Ausweis bekommen Sie in der Mensa keinen Rabatt.','Niechętnie. Bez legitymacji nie ma zniżki w stołówce.',[
 ['Dann schicke ich es heute Abend.','To wyślę dziś wieczorem.','4',1],['Schon gut, dann eben ohne Rabatt.','Trudno, to bez zniżki.','4',-1]]],
'6':['Sekretärin','Ja, mittwochs um achtzehn Uhr. Melden Sie sich bis Ende der Woche an.','Tak, w środy o 18. Proszę zapisać się do końca tygodnia.',[
 ['Super, ich melde mich gleich an.','Super, od razu się zapiszę.','end',1],['Mittwochs? Mal schauen.','W środy? Zobaczę.','end',0]]]},
words:`sich einschreiben|zapisać się (na studia)|Ich möchte mich [einschreiben].|Chcę się zapisać.
der Ausweis|legitymacja, dowód|Haben Sie Ihren [Ausweis]?|Ma pan legitymację?
der Stundenplan|plan zajęć|Der [Stundenplan] ist online.|Plan jest online.
sich anmelden|zarejestrować się, zapisać|Ich [melde] mich an.|Zapisuję się.
die Mensa|stołówka|Wir essen in der [Mensa].|Jemy w stołówce.`},

{id:'s5', title:'Autobus', intro:'Przystanek w Triesen, autobus LIEmobil właśnie podjeżdża.', start:'1', nodes:{
'1':['Fahrer','Grüezi. Wohin soll es gehen?','Dzień dobry. Dokąd?',[
 ['Nach Vaduz, zur Universität, bitte.','Do Vaduz, na uniwersytet, proszę.','2',1],['Ein Ticket.','Bilet.','3',-1]]],
'2':['Fahrer','Einzelbillett oder Tageskarte?','Bilet jednorazowy czy dzienny?',[
 ['Was ist günstiger, wenn ich heute zurückfahre?','Co taniej, jeśli dziś wracam?','4',1],['Einzeln, bitte.','Jednorazowy.','5',0]]],
'3':['Fahrer','Ein Ticket wohin? Ich bin kein Hellseher.','Bilet dokąd? Nie jestem jasnowidzem.',[
 ['Entschuldigung, nach Vaduz.','Przepraszam, do Vaduz.','2',1],['Vaduz.','Vaduz.','5',-1]]],
'4':['Fahrer','Die Tageskarte. Und für Studenten gibt es auch ein Semesterabo.','Dzienny. A dla studentów jest też abonament semestralny.',[
 ['Wo kann ich das Abo kaufen?','Gdzie kupię abonament?','6',1],['Dann heute die Tageskarte.','To dziś dzienny.','5',0]]],
'5':['Fahrer','Bitte sehr. Sagen Sie Bescheid, wenn Sie nicht wissen, wo Sie aussteigen müssen.','Proszę. Niech pan da znać, jeśli nie wie, gdzie wysiąść.',[
 ['Können Sie mir bitte sagen, wann wir da sind?','Powie mi pan, kiedy dojedziemy?','end',1],['Schon gut, ich schaue aufs Handy.','Dzięki, sprawdzę w telefonie.','end',0]]],
'6':['Fahrer','Online oder am Schalter in Schaan.','Przez internet albo w okienku w Schaan.',[
 ['Danke für den Tipp!','Dzięki za radę!','5',1],['Aha.','Aha.','5',0]]]},
words:`das Billett|bilet (szwajc.)|Ein [Billett] nach Vaduz, bitte.|Bilet do Vaduz proszę.
die Tageskarte|bilet dzienny|Ich nehme die [Tageskarte].|Biorę dzienny.
aussteigen|wysiadać|Wo muss ich [aussteigen]?|Gdzie mam wysiąść?
Bescheid sagen|dać znać|[Sag] mir [Bescheid].|Daj mi znać.
der Schalter|okienko, kasa|Am [Schalter] in Schaan.|W okienku w Schaan.`},

{id:'s6', title:'Bar ze studentami', intro:'Czwartek wieczór. Ktoś z twojej grupy macha od stolika.', start:'1', nodes:{
'1':['Lea','Hoi! Du sitzt doch mit mir in Finance, oder? Setz dich!','Cześć! Chodzisz ze mną na finanse, nie? Siadaj!',[
 ['Ja, genau! Ich bin neu hier, ich komme aus Polen.','Tak! Jestem tu nowy, z Polski.','2',1],['Kann sein.','Możliwe.','3',-1]]],
'2':['Lea','Cool! Und wie gefällt es dir bis jetzt?','Super! I jak ci się na razie podoba?',[
 ['Die Berge sind der Wahnsinn, aber alles ist so teuer.','Góry są obłędne, ale wszystko takie drogie.','4',1],['Ganz okay.','Całkiem ok.','3',0]]],
'3':['Jonas','Und was machst du so, wenn du nicht in der Vorlesung bist?','A co robisz, jak nie masz wykładów?',[
 ['Ich filme viel in den Bergen, für Social Media.','Dużo filmuję w górach, do social mediów.','4',1],['Nicht viel.','Niewiele.','5',-1]]],
'4':['Jonas','Fährst du Ski? Wir gehen am Samstag nach Malbun.','Jeździsz na nartach? W sobotę jedziemy do Malbun.',[
 ['Klar! Ich habe ein Auto, ich kann euch mitnehmen.','Jasne! Mam auto, mogę was zabrać.','6',1],['Ich überlege es mir.','Zastanowię się.','5',0]]],
'5':['Lea','Na komm, sei nicht so. Was trinkst du?','No weź, nie bądź taki. Co pijesz?',[
 ['Ein Bier, die nächste Runde geht auf mich.','Piwo, następna kolejka na mój koszt.','6',1],['Nur ein Wasser, ich muss bald los.','Tylko woda, zaraz muszę lecieć.','end',0]]],
'6':['Lea','Du bist ja super. Gib mir deine Nummer, ich füge dich zur Gruppe hinzu.','Świetny jesteś. Daj numer, dodam cię do grupy.',[
 ['Gern, hier ist sie.','Chętnie, proszę.','end',1],['Schreib sie mir auf, ich melde mich.','Zapisz mi swój, odezwę się.','end',0]]]},
words:`der Wahnsinn|coś niesamowitego|Die Berge sind der [Wahnsinn].|Góry są obłędne.
die Runde|kolejka (w barze)|Die nächste [Runde] geht auf mich.|Następna kolejka na mnie.
mitnehmen|zabrać, podwieźć|Ich kann euch [mitnehmen].|Mogę was zabrać.
hinzufügen|dodać|Ich [füge] dich zur Gruppe [hinzu].|Dodam cię do grupy.
sich überlegen|zastanowić się|Ich [überlege] es mir.|Zastanowię się.`},

{id:'s7', title:'W aptece', intro:'Budzisz się z bólem gardła i gorączką.', start:'1', nodes:{
'1':['Apothekerin','Grüezi, was fehlt Ihnen denn?','Dzień dobry, co panu dolega?',[
 ['Ich habe Halsschmerzen und seit gestern Fieber.','Boli mnie gardło i od wczoraj mam gorączkę.','2',1],['Ich bin krank.','Jestem chory.','3',0]]],
'2':['Apothekerin','Wie hoch ist das Fieber? Und nehmen Sie schon etwas?','Jak wysoka gorączka? I bierze pan już coś?',[
 ['Achtunddreissig fünf, bisher habe ich nichts genommen.','38,5, na razie nic nie brałem.','4',1],['Weiss ich nicht genau.','Nie wiem dokładnie.','3',0]]],
'3':['Apothekerin','Was genau tut weh? Der Kopf, der Hals, der Bauch?','Co dokładnie boli? Głowa, gardło, brzuch?',[
 ['Vor allem der Hals, ich kann kaum schlucken.','Głównie gardło, ledwo przełykam.','4',1],['Eigentlich alles.','Właściwie wszystko.','4',0]]],
'4':['Apothekerin','Ich gebe Ihnen Lutschtabletten und etwas gegen das Fieber. Haben Sie Allergien?','Dam panu tabletki do ssania i coś na gorączkę. Ma pan alergie?',[
 ['Nein, keine. Wie oft soll ich das nehmen?','Nie. Jak często mam to brać?','5',1],['Nein. Was kostet das?','Nie. Ile to kosztuje?','6',0]]],
'5':['Apothekerin','Wie es auf der Packung steht. Wenn das Fieber nach drei Tagen nicht sinkt, gehen Sie zum Arzt.','Jak na opakowaniu. Jeśli gorączka nie spadnie po trzech dniach, proszę iść do lekarza.',[
 ['Gut, vielen Dank für die Beratung.','Dobrze, dziękuję za poradę.','end',1],['Zahlt das meine Versicherung?','Czy moje ubezpieczenie to pokryje?','6',0]]],
'6':['Apothekerin','Achtzehn Franken. Mit der europäischen Karte bezahlen Sie hier selbst und reichen die Quittung ein.','18 franków. Z kartą europejską płaci pan tu sam i potem składa rachunek.',[
 ['Dann brauche ich bitte eine Quittung.','To poproszę rachunek.','end',1],['Alles klar.','Jasne.','end',0]]]},
words:`die Halsschmerzen|ból gardła|Ich habe [Halsschmerzen].|Boli mnie gardło.
schlucken|przełykać|Ich kann kaum [schlucken].|Ledwo przełykam.
die Packung|opakowanie|Es steht auf der [Packung].|Jest na opakowaniu.
die Versicherung|ubezpieczenie|Zahlt das die [Versicherung]?|Czy ubezpieczenie to pokryje?
einreichen|złożyć (dokument)|Sie [reichen] die Quittung [ein].|Składa pan rachunek.`},

{id:'s8', title:'Malbun', intro:'Sobota, słońce, świeży śnieg.', start:'1', nodes:{
'1':['Kassierer','Grüezi! Tageskarte oder nur den Nachmittag?','Dzień dobry! Karnet całodniowy czy popołudniowy?',[
 ['Eine Tageskarte, gibt es Studentenrabatt?','Całodniowy, jest zniżka studencka?','2',1],['Nachmittag.','Popołudniowy.','3',0]]],
'2':['Kassierer','Ja, mit Ausweis. Brauchen Sie auch Ausrüstung?','Tak, z legitymacją. Potrzebuje pan też sprzętu?',[
 ['Ja, Ski und einen Helm, bitte.','Tak, narty i kask.','4',1],['Nein, ich habe alles dabei.','Nie, mam wszystko.','5',0]]],
'3':['Kassierer','Gern. Ab halb eins gültig. Ausrüstung?','Proszę. Ważny od 12:30. Sprzęt?',[
 ['Nein, danke, habe ich selbst.','Nie, dzięki, mam swój.','5',0],['Ich würde gern Ski mieten.','Chciałbym wypożyczyć narty.','4',1]]],
'4':['Verleiher','Welche Schuhgrösse haben Sie, und wie gut fahren Sie?','Jaki rozmiar buta i jak pan jeździ?',[
 ['Dreiundvierzig, ich fahre ziemlich sicher.','43, jeżdżę dość pewnie.','5',1],['Dreiundvierzig. Anfänger bin ich nicht.','43. Początkujący nie jestem.','5',0]]],
'5':['Frau am Lift','Schön heute, oder? Sind Sie zum ersten Mal in Malbun?','Ładnie dziś, co? Pierwszy raz w Malbun?',[
 ['Ja, und ich bin begeistert. Welche Piste empfehlen Sie?','Tak, i jestem zachwycony. Którą trasę pani poleca?','6',1],['Ja.','Tak.','end',-1]]],
'6':['Frau am Lift','Die vom Sareis oben. Aber am Nachmittag wird es dort eisig.','Tę z góry z Sareis. Ale po południu robi się tam lód.',[
 ['Dann fahre ich sie gleich. Danke!','To zjadę od razu. Dzięki!','end',1],['Kommen Sie mit? Sie kennen sich aus.','Jedzie pani ze mną? Zna pani teren.','end',1]]]},
words:`die Ausrüstung|sprzęt, wyposażenie|Brauchen Sie [Ausrüstung]?|Potrzebuje pan sprzętu?
mieten|wypożyczyć, wynająć|Ich will Ski [mieten].|Chcę wypożyczyć narty.
begeistert|zachwycony|Ich bin [begeistert].|Jestem zachwycony.
die Piste|trasa narciarska|Welche [Piste] empfehlen Sie?|Którą trasę pan poleca?
sich auskennen|znać się, orientować|Sie [kennen] sich [aus].|Zna się pani.`},

{id:'s9', title:'Awaria', intro:'Kaloryfer nie grzeje, a na dworze minus dziesięć. Dzwonisz do Hauswarta.', start:'1', nodes:{
'1':['Hauswart','Marxer, Hauswartung.','Marxer, obsługa budynku.',[
 ['Guten Tag, hier spricht der Mieter aus Zimmer zwei. Meine Heizung ist ausgefallen.','Dzień dobry, mówi najemca z pokoju 2. Padło mi ogrzewanie.','2',1],['Es ist kalt! Kommen Sie sofort!','Zimno! Niech pan natychmiast przyjdzie!','3',-1]]],
'2':['Hauswart','Ist nur Ihr Zimmer betroffen oder das ganze Haus?','Tylko pana pokój czy cały dom?',[
 ['Nur mein Zimmer, im Bad ist es warm.','Tylko mój pokój, w łazience ciepło.','4',1],['Das weiss ich nicht, ich schaue kurz nach.','Nie wiem, zaraz sprawdzę.','4',1]]],
'3':['Hauswart','Langsam. Wer sind Sie überhaupt, und was ist los?','Spokojnie. Kim pan w ogóle jest i co się dzieje?',[
 ['Entschuldigung. Ich wohne bei Büchels, die Heizung geht nicht.','Przepraszam. Mieszkam u Büchelów, nie działa ogrzewanie.','2',1],['Die Heizung. Kaputt.','Ogrzewanie. Zepsute.','4',-1]]],
'4':['Hauswart','Haben Sie den Regler schon aufgedreht?','Odkręcił pan już zawór?',[
 ['Ja, ganz auf, der Heizkörper bleibt trotzdem kalt.','Tak, do końca, a kaloryfer i tak zimny.','5',1],['Natürlich, ich bin doch nicht blöd.','Oczywiście, nie jestem głupi.','5',-1]]],
'5':['Hauswart','Ich kann heute gegen siebzehn Uhr vorbeikommen. Passt das?','Mogę wpaść dziś koło 17. Pasuje?',[
 ['Das passt, vielen Dank.','Pasuje, dziękuję.','end',1],['Geht es nicht früher? Ich friere.','Nie da się wcześniej? Marznę.','6',0]]],
'6':['Hauswart','Um fünfzehn Uhr, aber dann müssen Sie sicher da sein.','O 15, ale wtedy musi pan na pewno być.',[
 ['Ich bin da. Danke, dass Sie es einrichten.','Będę. Dziękuję, że się udało.','end',1],['Ja ja.','Tak, tak.','end',-1]]]},
words:`die Heizung|ogrzewanie|Die [Heizung] ist ausgefallen.|Padło ogrzewanie.
ausfallen|przestać działać|Der Strom ist [ausgefallen].|Nie ma prądu.
betroffen|dotknięty (problemem)|Ist das ganze Haus [betroffen]?|Czy dotyczy to całego domu?
der Heizkörper|kaloryfer|Der [Heizkörper] ist kalt.|Kaloryfer jest zimny.
vorbeikommen|wpaść, zajrzeć|Ich kann um fünf [vorbeikommen].|Mogę wpaść o piątej.`},

{id:'s10', title:'Impreza', intro:'WG-party u Lei. Jonas już opowiada swoje żarty.', start:'1', nodes:{
'1':['Jonas','Da ist ja unser Pole! Na, hast du Malbun überlebt?','Jest nasz Polak! I co, przeżyłeś Malbun?',[
 ['Knapp! Du fährst ja wie ein Verrückter.','Ledwo! Jeździsz jak wariat.','2',1],['Klar.','Jasne.','3',0]]],
'2':['Jonas','Ha, das nehme ich als Kompliment. Willst du Raclette? Sonst isst Lea alles weg.','Ha, biorę to za komplement. Chcesz raclette? Inaczej Lea wszystko zje.',[
 ['Her damit, ich habe einen Bärenhunger.','Dawaj, jestem głodny jak wilk.','4',1],['Nein, ich habe schon gegessen.','Nie, już jadłem.','3',0]]],
'3':['Lea','Du wirkst etwas fertig. Alles gut bei dir?','Wyglądasz na padniętego. Wszystko ok?',[
 ['Ja, nur eine anstrengende Woche. Jetzt wird es besser.','Tak, tylko ciężki tydzień. Teraz będzie lepiej.','4',1],['Passt schon.','Spoko.','4',0]]],
'4':['Lea','Nächstes Wochenende wollen wir wandern und auf einer Hütte übernachten. Bist du dabei?','W przyszły weekend idziemy w góry z noclegiem w schronisku. Wchodzisz w to?',[
 ['Auf jeden Fall! Wann treffen wir uns?','Na pewno! O której się spotykamy?','5',1],['Ich sage dir noch Bescheid.','Dam ci jeszcze znać.','6',0]]],
'5':['Lea','Samstag um sieben am Bahnhof Schaan. Und kein Verschlafen!','W sobotę o 7 na dworcu w Schaan. I nie zaspać!',[
 ['Versprochen, ich stelle drei Wecker.','Słowo, nastawię trzy budziki.','end',1],['Sieben? Echt früh.','O siódmej? Strasznie wcześnie.','end',0]]],
'6':['Lea','Aber bis Mittwoch, sonst ist die Hütte voll.','Ale do środy, inaczej schronisko będzie pełne.',[
 ['Gut, spätestens am Mittwoch.','Dobrze, najpóźniej w środę.','end',1],['Schauen wir mal.','Zobaczymy.','end',-1]]]},
words:`knapp|ledwo, o włos|Das war [knapp].|O włos.
der Bärenhunger|wilczy głód|Ich habe einen [Bärenhunger].|Jestem głodny jak wilk.
dabei sein|brać udział|Bist du [dabei]?|Wchodzisz w to?
verschlafen|zaspać|Ich habe [verschlafen].|Zaspałem.
spätestens|najpóźniej|[Spätestens] am Mittwoch.|Najpóźniej w środę.`},

{id:'s11', title:'Sąsiad', intro:'Frau Gassner z dołu puka do drzwi. To, jak traktowałeś ludzi wcześniej, już do niej dotarło.', start:'1', pick:{from:['s2','s9'],good:'1',bad:'4'}, nodes:{
'1':['Frau Gassner','Hoi! Herr Büchel sagt, Sie sind ein angenehmer Mieter. Könnten Sie nächste Woche meine Katze füttern?','Cześć! Pan Büchel mówi, że miły z pana najemca. Nakarmiłby pan w przyszłym tygodniu mojego kota?',[
 ['Sehr gern. Zeigen Sie mir, wo das Futter ist?','Bardzo chętnie. Pokaże mi pani, gdzie jest karma?','2',1],['Ich habe leider viel zu tun.','Niestety mam dużo na głowie.','3',0]]],
'2':['Frau Gassner','Sie sind ein Schatz! Als Dankeschön bringe ich Ihnen Käse aus dem Wallis mit.','Skarb z pana! W podzięce przywiozę panu ser z Wallis.',[
 ['Da sage ich nicht nein. Gute Reise!','Nie odmówię. Udanej podróży!','end',1],['Das ist wirklich nicht nötig.','Naprawdę nie trzeba.','end',1]]],
'3':['Frau Gassner','Schade. Kennen Sie vielleicht jemanden, der Zeit hat?','Szkoda. Zna pan może kogoś, kto ma czas?',[
 ['Ich frage meine Freundin aus der Uni.','Zapytam koleżankę z uczelni.','end',1],['Nein, keine Ahnung.','Nie, nie mam pojęcia.','end',-1]]],
'4':['Frau Gassner','Guten Abend. Ich wollte nur sagen: Gestern war es nach zweiundzwanzig Uhr ziemlich laut.','Dobry wieczór. Chciałam tylko powiedzieć: wczoraj po 22 było dość głośno.',[
 ['Das tut mir wirklich leid, es kommt nicht mehr vor.','Bardzo przepraszam, to się nie powtórzy.','5',1],['Das war ich nicht.','To nie ja.','6',-1]]],
'5':['Frau Gassner','Schon gut. Nett, dass Sie es so sagen. Kommen Sie mal auf einen Kaffee vorbei.','W porządku. Miło, że pan tak mówi. Proszę kiedyś wpaść na kawę.',[
 ['Gern, am Sonntag?','Chętnie, w niedzielę?','end',1],['Mal sehen, danke.','Zobaczę, dziękuję.','end',0]]],
'6':['Frau Gassner','Die Musik kam aus Ihrem Zimmer. Bitte halten Sie die Nachtruhe ein.','Muzyka szła z pana pokoju. Proszę przestrzegać ciszy nocnej.',[
 ['Sie haben recht, ich achte darauf.','Ma pani rację, dopilnuję.','end',1],['Na gut.','No dobrze.','end',-1]]]},
words:`füttern|karmić|Könnten Sie die Katze [füttern]?|Nakarmi pan kota?
das Futter|karma|Wo ist das [Futter]?|Gdzie jest karma?
angenehm|miły, przyjemny|Er ist ein [angenehmer] Mieter.|To miły najemca.
die Nachtruhe|cisza nocna|Bitte halten Sie die [Nachtruhe] ein.|Proszę przestrzegać ciszy nocnej.
vorkommen|zdarzać się|Es [kommt] nicht mehr [vor].|To się nie powtórzy.`},

{id:'s12', title:'Koniec semestru', intro:'Ostatni wieczór. Walizki prawie spakowane.', start:'1', nodes:{
'1':['Lea','Und, was wirst du am meisten vermissen?','I czego będzie ci najbardziej brakować?',[
 ['Euch natürlich, und die Berge direkt vor der Tür.','Was, oczywiście, i gór tuż za progiem.','2',1],['Den Käse, ehrlich gesagt.','Sera, szczerze mówiąc.','3',0]]],
'2':['Lea','Oh, jetzt werde ich sentimental. Kommst du wieder?','Oj, wzruszam się. Wrócisz?',[
 ['Im Winter bestimmt. Ihr müsst aber auch nach Polen kommen.','Zimą na pewno. Ale wy też musicie przyjechać do Polski.','4',1],['Vielleicht irgendwann.','Może kiedyś.','4',0]]],
'3':['Jonas','Den Käse! Und wir? Sind wir dir egal?','Sera! A my? Jesteśmy ci obojętni?',[
 ['Quatsch, ihr kommt gleich nach dem Käse.','Bzdura, jesteście zaraz po serze.','4',1],['Ein bisschen vermisse ich euch auch.','Za wami też trochę zatęsknię.','2',1]]],
'4':['Jonas','Was hast du hier eigentlich gelernt, ausser Skifahren?','A czego się tu właściwie nauczyłeś, poza nartami?',[
 ['Dass ich mich auf Deutsch durchschlagen kann.','Że potrafię sobie poradzić po niemiecku.','end',1],['Dass Sonntag zum Waschen da ist. Nicht.','Że w niedzielę się pierze. Nie.','end',1]]]},
words:`vermissen|tęsknić, brakować|Ich werde euch [vermissen].|Będzie mi was brakować.
ehrlich gesagt|szczerze mówiąc|[Ehrlich gesagt] bin ich traurig.|Szczerze mówiąc, smutno mi.
Quatsch|bzdura|Das ist doch [Quatsch].|To bzdura.
ausser|oprócz|Alle [ausser] mir.|Wszyscy oprócz mnie.
sich durchschlagen|radzić sobie jakoś|Ich kann mich [durchschlagen].|Jakoś sobie poradzę.`}
];
