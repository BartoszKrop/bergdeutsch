// Small talk: pytanie|po polsku
window.QUESTIONS = `
Wie war dein Tag?|Jak minął dzień?
Was hast du am Wochenende gemacht?|Co robiłeś w weekend?
Was machst du heute Abend?|Co robisz dziś wieczorem?
Woher kommst du genau?|Skąd dokładnie jesteś?
Wie gefällt es dir hier?|Jak ci się tu podoba?
Was studierst du und warum?|Co studiujesz i dlaczego?
Wie lange bleibst du?|Na jak długo zostajesz?
Was vermisst du am meisten von zu Hause?|Czego najbardziej ci brakuje z domu?
Wie ist das Wetter bei euch im Winter?|Jaka jest u was pogoda zimą?
Fährst du lieber Ski oder Snowboard?|Wolisz narty czy snowboard?
Wohin würdest du gern reisen?|Dokąd chciałbyś pojechać?
Was war deine schönste Reise?|Jaka była twoja najlepsza podróż?
Was machst du in deiner Freizeit?|Co robisz w wolnym czasie?
Hast du schon neue Leute kennengelernt?|Poznałeś już nowych ludzi?
Wie findest du die Preise hier?|Co sądzisz o tutejszych cenach?
Kochst du gern? Was zum Beispiel?|Lubisz gotować? Na przykład co?
Was isst man typischerweise in Polen?|Co się typowo je w Polsce?
Welche Musik hörst du gerade?|Czego teraz słuchasz?
Hast du zuletzt einen guten Film gesehen?|Widziałeś ostatnio dobry film?
Treibst du Sport?|Uprawiasz sport?
Bist du eher ein Morgenmensch oder eine Nachteule?|Ranny ptaszek czy nocny marek?
Wie bist du hierher gekommen?|Jak tu dotarłeś?
Was hast du in den Ferien vor?|Jakie masz plany na ferie?
Arbeitest du neben dem Studium?|Pracujesz obok studiów?
Was war dein erster Job?|Jaka była twoja pierwsza praca?
Wie wohnst du hier?|Jak tu mieszkasz?
Wie sind deine Mitbewohner?|Jacy są twoi współlokatorzy?
Was nervt dich im Alltag?|Co cię denerwuje na co dzień?
Worüber hast du dich zuletzt gefreut?|Z czego się ostatnio ucieszyłeś?
Was würdest du an deiner Uni ändern?|Co byś zmienił na uczelni?
Wie lernst du am besten?|Jak najlepiej się uczysz?
Welche Sprachen sprichst du?|Jakimi językami mówisz?
Warum lernst du Deutsch?|Dlaczego uczysz się niemieckiego?
Was ist an Polen schön?|Co jest ładnego w Polsce?
Welche Stadt in Polen soll ich besuchen?|Które miasto w Polsce odwiedzić?
Wanderst du gern? Wo warst du schon?|Lubisz chodzić po górach? Gdzie byłeś?
Was nimmst du immer mit auf eine Tour?|Co zawsze bierzesz w góry?
Wie nutzt du soziale Medien?|Jak korzystasz z social mediów?
Was filmst du am liebsten?|Co najchętniej filmujesz?
Könntest du ohne Handy leben?|Mógłbyś żyć bez telefonu?
Wie feiert ihr Weihnachten?|Jak obchodzicie święta?
Was machst du an Silvester?|Co robisz w sylwestra?
Hast du Geschwister?|Masz rodzeństwo?
Hast du ein Haustier?|Masz zwierzaka?
Was würdest du mit einer Million machen?|Co byś zrobił z milionem?
Wo siehst du dich in fünf Jahren?|Gdzie widzisz się za pięć lat?
Was ist dein bester Reisetipp?|Twoja najlepsza rada w podróży?
Was hast du heute gelernt?|Czego się dziś nauczyłeś?
Kommst du am Samstag mit?|Idziesz z nami w sobotę?
Was schlägst du vor?|Co proponujesz?`;
// pytania do dialogów: pytanie|dobra odpowiedź|zła|zła
window.DIALOG_Q = {
"wg": [
"Kim jest Lena?|Współlokatorką|Właścicielką mieszkania|Koleżanką z pracy",
"Czego potrzeba do pralki?|Karty|Monet|Klucza",
"Gdzie wisi grafik śmieci?|Na lodówce|Na drzwiach|W piwnicy"
],
"cafe": [
"Jakie mleko wybrano?|Zwykłe|Owsiane|Bez mleka",
"Co to za wypiek?|Rogalik orzechowy|Sernik|Precel",
"Jak pada płatność?|Kartą|Gotówką|Telefonem"
],
"bus": [
"Gdzie trzeba się przesiąść?|W Vaduz|W Schaan|W Triesen",
"Gdzie kupić bilet?|U kierowcy lub w aplikacji|Tylko w automacie|W sklepie",
"Jaki bilet wybrano?|W obie strony|W jedną stronę|Dzienny"
],
"piste": [
"Jaki jest śnieg na dole?|Trochę mokry|Zlodzony|Świeży puch",
"Którą trasę poleca Jonas?|Czerwoną po prawej|Niebieską po lewej|Czarną",
"O co pytasz przed zjazdem?|Czy możesz filmować|Czy pożyczy kijki|O której koniec"
],
"party": [
"Od kiedy tu jesteś?|Od dwóch tygodni|Od dwóch dni|Od pół roku",
"O czym są twoje filmy?|O wędrówkach po górach|O gotowaniu|O studiach",
"Co proponuje Mia?|Wyjście w góry w sobotę|Kino w piątek|Narty w niedzielę"
],
"uni": [
"Co trzeba zrobić do piątku?|Pracę w grupie|Egzamin|Prezentację w pojedynkę",
"Kiedy się spotkacie?|Jutro po wykładzie|Dziś wieczorem|W weekend",
"Gdzie?|W bibliotece|W stołówce|W akademiku"
],
"miete": [
"Z którego pokoju dzwonisz?|Z dwunastego|Z drugiego|Z dwudziestego",
"Co nie działa?|Ogrzewanie|Internet|Prysznic",
"Kiedy ktoś przyjdzie?|Jutro między 8 a 10|Dziś po południu|W przyszłym tygodniu"
],
"arzt": [
"Jak doszło do urazu?|Upadek na nartach|Wypadek na rowerze|Potknięcie na schodach",
"Co boli?|Lewe kolano|Prawa kostka|Bark",
"Co zleca lekarka?|Prześwietlenie|Operację|Tylko maść"
],
"lift": [
"Co jest w bagażniku?|Łańcuchy śniegowe|Narty|Prowiant",
"Gdzie skręcić?|W prawo|W lewo|Zawrócić",
"O co prosisz Sophie?|Żeby wybrała muzykę|Żeby prowadziła|Żeby zapłaciła za paliwo"
],
"super": [
"Czy masz kartę klienta?|Nie|Tak|Zostawiłeś w domu",
"Co nie zadziałało?|Płatność zbliżeniowa|Skaner|Kasa",
"Czego potrzebujesz?|Torby|Paragonu|Koszyka"
],
"amt": [
"Po co przyszedłeś?|Żeby się zameldować|Po wizę|Po prawo jazdy",
"Czego jeszcze brakuje?|Potwierdzenia z uczelni|Zdjęcia|Umowy najmu",
"Ile trwa załatwienie?|Około dwóch tygodni|Dwa dni|Miesiąc"
],
"rent": [
"Na jak długo bierzesz sprzęt?|Na dwa dni|Na tydzień|Na jeden dzień",
"Co jest nie tak z butami?|Uciskają z przodu|Są za duże|Są mokre",
"Do kiedy oddać?|Jutro do piątej|Dziś do siódmej|W niedzielę"
],
"plan": [
"Kiedy chcecie iść w góry?|W niedzielę|W sobotę|W piątek",
"Dlaczego rozważacie zimowy spacer?|Bo szlak może być zamknięty|Bo nie macie butów|Bo jest za daleko",
"Kto przynosi herbatę?|Lukas|Ty|Nikt"
],
"film": [
"Po co filmujesz?|Na swój kanał|Na zaliczenie|Dla rodziny",
"Jak Nina jest na nagraniu?|Od tyłu|Z bliska|Wcale",
"O czym jest kanał?|O zimie, górach i mniej znanych miejscach|O samochodach|O życiu na uczelni"
],
"lost": [
"Dokąd chcecie wrócić?|Na parking w Steg|Na dworzec w Schaan|Do schroniska",
"Którędy po moście?|W lewo wzdłuż potoku|W prawo pod górę|Prosto przez las",
"Ile to potrwa?|Pół godziny|Dwie godziny|Kwadrans"
],
"coop": [
"O jaką kartę pyta kasjerka?|O Supercard|O kartę studencką|O Cumulus",
"W jakiej walucie jest reszta?|We frankach|W euro|W dowolnej",
"Jak w końcu płacisz?|Kartą|Gotówką w euro|Telefonem"
],
"liemobil": [
"Dokąd chcesz jechać?|Do Malbun|Do Schaan|Do Feldkirch",
"Gdzie można załatwić bilet okresowy?|Online lub w okienku w Schaan|Tylko u kierowcy|W sekretariacie uczelni",
"Co z nartami?|Do uchwytu z tyłu|Nie wolno ich brać|Trzeba dopłacić"
]
};
