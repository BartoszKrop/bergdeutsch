// Linie: kto|niemiecki|polski   (kto = "Du" to Twoja rola)
window.DIALOGS = [];
const addDlg = (id, title, where, text) => DIALOGS.push({id, title, where, text});
addDlg('wg','Pierwszy dzień w mieszkaniu','Akademik',`
Lena|Hoi! Du musst der neue Mitbewohner sein, oder?|Cześć! Ty pewnie jesteś nowym współlokatorem?
Du|Genau, ich bin Bartosz. Schön, dich kennenzulernen.|Dokładnie, jestem Bartosz. Miło cię poznać.
Lena|Ich bin Lena. Soll ich dir alles kurz zeigen?|Jestem Lena. Pokazać ci szybko wszystko?
Du|Ja, gern. Wo ist denn die Waschmaschine?|Tak, chętnie. A gdzie jest pralka?
Lena|Im Keller. Du brauchst aber eine Karte dafür.|W piwnicy. Ale potrzebujesz do niej karty.
Du|Alles klar. Und wer bringt den Müll raus?|Jasne. A kto wynosi śmieci?
Lena|Wir wechseln uns ab. Der Plan hängt am Kühlschrank.|Zmieniamy się. Grafik wisi na lodówce.
Du|Super, dann schaue ich gleich nach.|Super, to zaraz sprawdzę.
Lena|Und wenn was ist, klopf einfach.|A jakby co, po prostu zapukaj.
Du|Mache ich, danke dir!|Zapukam, dzięki!
`);
addDlg('cafe','Kawa na wynos','Kawiarnia',`
Verkäuferin|Grüezi, was darf es sein?|Dzień dobry, co podać?
Du|Einen großen Cappuccino zum Mitnehmen, bitte.|Duże cappuccino na wynos, proszę.
Verkäuferin|Mit normaler Milch oder Hafermilch?|Ze zwykłym mlekiem czy owsianym?
Du|Normale Milch, bitte.|Zwykłym, proszę.
Verkäuferin|Sonst noch etwas?|Coś jeszcze?
Du|Ja, was ist das da für ein Gebäck?|Tak, co to za wypiek?
Verkäuferin|Das ist ein Nussgipfel. Ganz frisch.|To rogalik orzechowy. Świeżutki.
Du|Dann nehme ich einen. Kann ich mit Karte zahlen?|To wezmę. Mogę kartą?
Verkäuferin|Klar. Einen schönen Tag noch!|Jasne. Miłego dnia!
Du|Danke, gleichfalls!|Dzięki, wzajemnie!
`);
addDlg('bus','Autobus i przesiadka','Przystanek',`
Du|Entschuldigung, fährt dieser Bus nach Malbun?|Przepraszam, czy ten autobus jedzie do Malbun?
Fahrer|Nein, da müssen Sie in Vaduz umsteigen.|Nie, musi pan przesiąść się w Vaduz.
Du|Und welche Linie fährt dann weiter?|A która linia jedzie dalej?
Fahrer|Schauen Sie auf die Anzeige, da steht Malbun dran.|Proszę patrzeć na tablicę, będzie napis Malbun.
Du|Wo kaufe ich die Fahrkarte?|Gdzie kupię bilet?
Fahrer|Bei mir oder in der App.|U mnie albo w aplikacji.
Du|Dann einmal nach Malbun, hin und zurück.|To raz do Malbun w obie strony.
Fahrer|Gerne. Gute Fahrt!|Proszę. Szerokiej drogi!
`);
addDlg('piste','Na wyciągu','Stok',`
Jonas|Na, erste Abfahrt heute?|No i jak, pierwszy zjazd dzisiaj?
Du|Ja, ich wollte mal schauen, wie der Schnee ist.|Tak, chciałem zobaczyć, jaki jest śnieg.
Jonas|Oben richtig gut, unten schon ein bisschen matschig.|Na górze super, na dole już trochę breja.
Du|Welche Piste würdest du empfehlen?|Którą trasę byś polecił?
Jonas|Nimm die rote rechts, die ist leer.|Weź czerwoną po prawej, jest pusta.
Du|Ist die sehr steil?|Jest bardzo stroma?
Jonas|Nur am Anfang. Du schaffst das locker.|Tylko na początku. Spokojnie dasz radę.
Du|Okay. Stört es dich, wenn ich kurz filme?|Okej. Przeszkadza ci, że chwilę pofilmuję?
Jonas|Überhaupt nicht, mach ruhig.|Wcale, śmiało.
Du|Cool, vielleicht sieht man sich unten!|Super, może widzimy się na dole!
`);
addDlg('party','Impreza studencka','Wieczór',`
Mia|Dich habe ich noch nie gesehen. Bist du neu?|Nigdy cię nie widziałam. Nowy jesteś?
Du|Ja, ich bin erst seit zwei Wochen hier.|Tak, jestem tu dopiero od dwóch tygodni.
Mia|Und, wie gefällt es dir?|I jak ci się podoba?
Du|Richtig gut. Die Berge sind der Wahnsinn.|Bardzo. Góry są obłędne.
Mia|Gehst du viel wandern?|Dużo chodzisz po górach?
Du|So oft wie möglich. Ich mache auch Videos darüber.|Tak często, jak się da. Robię też o tym filmy.
Mia|Echt? Zeig mal!|Serio? Pokaż!
Du|Klar, hier. Das war letzten Winter in Polen.|Jasne, proszę. To było zeszłej zimy w Polsce.
Mia|Mega schön. Wir gehen Samstag auf den Berg, kommst du mit?|Ale pięknie. W sobotę idziemy w góry, idziesz z nami?
Du|Auf jeden Fall! Sag mir Bescheid, wann es losgeht.|Na pewno! Daj znać, o której ruszamy.
`);
addDlg('uni','Po wykładzie','Uczelnia',`
Du|Hey, hast du verstanden, was wir bis Freitag machen sollen?|Hej, zrozumiałeś, co mamy zrobić do piątku?
Tim|So halb. Irgendwas mit einer Gruppenarbeit.|Tak na pół. Coś z pracą w grupie.
Du|Wollen wir das zusammen machen?|Zrobimy to razem?
Tim|Gern. Wann hast du Zeit?|Chętnie. Kiedy masz czas?
Du|Morgen nach der Vorlesung würde gehen.|Jutro po wykładzie by pasowało.
Tim|Passt. Treffen wir uns in der Mensa?|Pasuje. Spotkamy się na stołówce?
Du|Lieber in der Bibliothek, da ist es ruhiger.|Lepiej w bibliotece, tam ciszej.
Tim|Stimmt. Schick mir deine Nummer.|Racja. Wyślij mi swój numer.
`);
addDlg('miete','Coś się zepsuło','Telefon',`
Verwalter|Hausverwaltung, Müller.|Administracja, Müller.
Du|Guten Tag, hier spricht Bartosz aus Zimmer zwölf.|Dzień dobry, mówi Bartosz z pokoju dwanaście.
Verwalter|Guten Tag, was gibt es?|Dzień dobry, o co chodzi?
Du|Seit gestern geht meine Heizung nicht mehr.|Od wczoraj nie działa mi ogrzewanie.
Verwalter|Haben Sie den Regler aufgedreht?|Odkręcił pan zawór?
Du|Ja, aber sie bleibt trotzdem kalt.|Tak, ale i tak jest zimny.
Verwalter|Dann schicke ich morgen jemanden vorbei.|To jutro kogoś przyślę.
Du|Vielen Dank. Ungefähr um wie viel Uhr?|Dziękuję. Mniej więcej o której?
Verwalter|Zwischen acht und zehn.|Między ósmą a dziesiątą.
Du|Perfekt, dann bin ich da.|Świetnie, będę.
`);
addDlg('arzt','Po upadku na stoku','Przychodnia',`
Ärztin|Was ist denn passiert?|Co się stało?
Du|Ich bin beim Skifahren gestürzt.|Przewróciłem się na nartach.
Ärztin|Wo tut es weh?|Gdzie boli?
Du|Am linken Knie, vor allem beim Gehen.|W lewym kolanie, zwłaszcza przy chodzeniu.
Ärztin|Können Sie das Bein strecken?|Może pan wyprostować nogę?
Du|Ja, aber es zieht ziemlich.|Tak, ale dość mocno ciągnie.
Ärztin|Wir machen zur Sicherheit ein Röntgenbild.|Dla pewności zrobimy prześwietlenie.
Du|Alles klar. Übernimmt das meine Versicherung?|Jasne. Czy pokryje to moje ubezpieczenie?
Ärztin|Zeigen Sie mir bitte Ihre Versicherungskarte.|Proszę pokazać kartę ubezpieczenia.
`);
addDlg('lift','Podwózka w góry','Samochód',`
Sophie|Danke, dass du fährst!|Dzięki, że prowadzisz!
Du|Kein Problem, ich wollte sowieso hoch.|Nie ma sprawy, i tak chciałem jechać na górę.
Sophie|Hast du Winterreifen drauf?|Masz zimówki?
Du|Klar, und Schneeketten sind im Kofferraum.|Jasne, a łańcuchy są w bagażniku.
Sophie|Da vorne musst du rechts abbiegen.|Tam z przodu skręć w prawo.
Du|Hier? Bist du sicher?|Tutaj? Jesteś pewna?
Sophie|Ja, das ist die Abkürzung.|Tak, to skrót.
Du|Okay. Magst du die Musik aussuchen?|Okej. Chcesz wybrać muzykę?
Sophie|Aber nur, wenn du nicht meckerst.|Tylko jeśli nie będziesz marudził.
Du|Ich meckere nie. Na ja, fast nie.|Nigdy nie marudzę. No, prawie nigdy.
`);
