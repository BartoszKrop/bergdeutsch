# Jak działa Bergdeutsch

Opis zasad działania apki: co się z czym liczy i dlaczego. Gdzie leży kod, mówi `docs/MAP.md`.
Stan na v160 (2.01.2027). Zmieniasz zasadę, liczbę albo zachowanie opisane tutaj: popraw ten plik w tym samym PR.
Szukaj po nagłówkach: `grep -n "^##" docs/MECHANIZMY.md`.

## Całość
- Statyczna strona (HTML, CSS, JS bez budowania) na GitHub Pages; merge do `main` publikuje.
- Wszystko działa z danymi w przeglądarce (localStorage). Supabase służy do wspólnych profilów, słownika i gry razem.
- Trasy to adresy `#/nazwa/…` (`ROUTES`, router w `js/plan.js`). „Wróć” do tego samego adresu rysuje ekran od nowa.

## Stan i zapis
- Jeden obiekt `S` na profil: `srs` (karty), `custom` (własne słówka), `folders`, `days` (odpowiedzi dziennie), `met` (dni z celem), `xp`, `rating`, `mode` i ustawienia.
- `save()` zapisuje do localStorage; gdy w międzyczasie zapisała inna karta przeglądarki, stany są łączone.
- Zmiana struktury `S` idzie przez `migrate()` i `SAVE_V` (teraz 13) w `js/core.js`.

## Profile i chmura
- Profile (`js/profile.js`) rozdzielają postępy; PIN i „admin” (profil Bartek) to umowa, nie zabezpieczenie.
- Profilu nie może usunąć nikt, także admin: w apce nie ma takiego przycisku, a baza nie udostępnia takiej funkcji. Zostaje panel Supabase. Admin może profil wyzerować (najpierw pobiera się kopia).
- Chmura (`js/chmura.js`) wymaga wspólnego kodu; na stronie github.io ustawia się sam.
- Wysyłka: w trakcie nauki najwyżej raz na minutę, poza tym przy powrocie do apki, odzyskaniu sieci i wyjściu.
- Łączenie dwóch urządzeń: z dwóch wersji karty wygrywa później ćwiczona, liczniki sumują przyrosty.
- Na urządzeniu zostają: głos, motyw, rozmiar tekstu, tryb, folder i kilka drobiazgów.

- Druga część bazy (`docs/supabase-v2.sql`: skrzynka słówek, punkty znajomych, powiadomienia) jest osobno, wdrożona 2027-01-02. Bez niej apka działa normalnie, a te trzy miejsca piszą, że funkcja jest jeszcze niedostępna.

## Słowa z innych apek (`js/skrzynka.js`)
- iPhone: Skrót wysyła zaznaczone słowo zapytaniem POST prosto do bazy. Nie otwiera strony, bo otwarłaby się w Safari, które ma inną pamięć niż apka z ekranu początkowego.
- Skrót używa klucza skrzynki, nie wspólnego kodu. Kluczem da się tylko dopisać słowo do tego jednego profilu. Jeden klucz na profil: nowy unieważnia poprzedni. Klucz jest na urządzeniu, na którym powstał, w bazie jest jego skrót (sha256); nie wchodzi do postępów ani do kopii.
- Limity: 120 znaków, 200 słów czekających na profil. Ten sam tekst czeka tylko raz.
- Apka odbiera słowa po synchronizacji z chmurą (start, powrót do apki), najwyżej co 30 s. Pewne trafienie ze słownika wchodzi od razu do „Moich” w bieżącym trybie, reszta jako słówko bez tłumaczenia, które sprawdza ekran Dodaj. Ze skrzynki znika dopiero to, co zapisało się w apce.
- Android: `share_target` w manifeście otwiera ekran Dodaj z wypełnionym polem; zapisuje dopiero użytkownik.

## Kopia tekstem i miejsce (`js/kopia.js`)
- „Kopiuj postępy” pakuje stan profilu (gzip + base64, przedrostek `BD1.`; starsze telefony `BD0.` bez pakowania). Nie ma w nim ustawień urządzenia (jak wyżej), kodu chmury, tokena GitHuba, e-maila ani PIN-u.
- „Wklej postępy” pokazuje liczbę własnych słówek i kart powtórek w tekście i na urządzeniu; dopiero „Zastąp” nadpisuje (przy włączonej chmurze zmiana trafia też tam). Rozpakowany tekst ma limit 30 MB, kopia z nowszej wersji apki jest odrzucana.
- Ustawienia pokazują, ile z ok. 5 mln znaków `localStorage` jest zajęte (liczą się wszystkie klucze pod tym adresem). Od 80% ostrzeżenie w Ustawieniach i dymek raz po otwarciu apki.

## Słówka: talie i stosy
- Talie to teksty `de|pl|przykład|tłumaczenie` w `data/vocab*.js`. To samo słowo w dwóch taliach ma jedną kartę.
- Grupa „Podstawy według kategorii” (ubrania, części ciała, potrawy, zawody itd.) celowo powtarza część słówek z innych talii, żeby dało się przerobić całą kategorię.
- Nowe pliki talii ładują się po `biz-talia.js`, inaczej wspólne słówka zmieniłyby id i straciły postęp. Dopiski do starych talii (`data/vocab16.js`) nie mogą zawierać słówek, które już gdzieś są.
- Dwa stosy: codzienny i biznesowy (talie z grupy „sgh” oraz słówka dodane w trybie Biznesowym). Widać tylko stos bieżącego trybu.
- Słówko należące do obu stosów ma wspólny postęp.
- „Moje” to słówka dodane samemu i oznaczone gwiazdką.

## Pamięć słówka i powtórki
Terminy liczy model pamięci FSRS-6 (`js/pamiec.js`; wzory i parametry z open-spaced-repetition/py-fsrs, test `model_pamieci` pilnuje zgodności). Nie zależy od języka.

- Każda karta ma trwałość (po tylu dniach szansa, że pamiętasz, spada do 90%) i trudność 1–10. Powtórka wypada wtedy, gdy ta szansa spada do celu: 90% (`CEL_PAMIECI`). Odstęp od 1 do 365 dni; od 7 dni losowe ±10%.
- Czas się liczy: dobra odpowiedź po długiej przerwie wzmacnia dużo, a kilka powtórek tego samego dnia prawie nic.
- Słówko bez błędów: dzień 0, 2, ok. 11, ok. 42, ok. 140, potem raz w roku.
- Błąd na fiszce: trwałość spada do kilku dni, trudność rośnie, słówko wraca po 10 minutach. „Trudne”: mniejszy zysk i większa trudność.
- Odpowiedzi mają wagę (nasze ustalenie, nie z badań), czyli jaką część zmiany z modelu dają:

| Odpowiedź | Waga |
|---|---|
| fiszki: fiszka, pisanie, całe zdanie | 1 |
| fiszki: luka | 0,8 |
| fiszki: wybór z czterech | 0,5 |
| to samo z podpowiedzią | połowa |
| ćwiczenia: pisanie | 1 |
| ćwiczenia: luka | 0,8 |
| ćwiczenia: wybór, słówko w dobrym zdaniu | 0,3 |
| ćwiczenia: pary, sprint | 0,2 |

- Ćwiczenia obok fiszek (`punkt()`): dobra odpowiedź może tylko odsunąć powtórkę, błąd waży połowę i ściąga ją najpóźniej na jutro. Nie dodają słówek do nauki.
- Dopasowanie do osoby (`mnoznik()`): apka porównuje, ile słówek model przewidywał, z tym, ile naprawdę pamiętałeś (90 dni, `S.pam`), i wydłuża albo skraca wszystkie odstępy, od 0,5 do 2 razy. Przy kilkudziesięciu odpowiedziach prawie nie działa, po kilkuset wyraźnie. Wynik jest w Wynikach: „Ile pamiętasz przy powtórce”; z podpowiedzią to nie jest „pamiętam”.
- Historia: pole `h` karty, ostatnie 24 odpowiedzi, np. `w20 l20 F22`: litera formy (wielka = z podpowiedzią, `n` = pominięte „Wiem”), ocena 0–2 (`n` ma 3), dni od poprzedniego razu. Z niej da się policzyć własne parametry modelu.
- Stare karty (bez trwałości) przechodzą same przy pierwszej odpowiedzi: trwałość z dawnego odstępu i paska, trudność z liczby błędów. Terminy się nie zmieniają.

Pasek 0–100 na każdym słówku (`js/pasek.js`) to ta sama trwałość na skali logarytmicznej: 3 dni to 23, 10 dni 48, 30 dni 71, 120 dni 100. Widać sam pasek; procent pokazuje się na 2 sekundy po dotknięciu.
- Porcja powtórek (10, 20, 40 albo wszystko): najpierw mocno zaległe, z krótkim paskiem i świeżymi błędami.
- Losowanie do ćwiczeń: szansa maleje z paskiem (poniżej 25 pełna, od 80 już 5%); ćwiczone dziś 4 razy rzadziej.
- W zadaniu najpierw do 3 własnych słówek, których jeszcze w zadaniach nie było, i do połowy z pomylonym rodzajnikiem; resztę dobiera pasek.
- Pole `stage` (po 3 ocenach „Wiem”) zostaje w statystykach, o formie nie decyduje.
- „Znane” w statystykach: odstęp co najmniej 7 dni. „W głowie”: suma szans z modelu.

## Fiszki
- Przerwane fiszki (krzyżyk, wyjście, zamknięcie apki) wracają tego samego dnia na tej samej karcie: ta sama kolejka, numer i lista do powtórki. Dotyczy powtórek, nowych, „Ucz się słówek” i tematów; nie dotyczy „Jeszcze 5” i „Powtórz te”. Słówka ocenione w międzyczasie gdzie indziej wypadają; zmiana porcji (albo skupienia przy nowych) zaczyna od nowa. Cofanie ocen sprzed wyjścia nie działa (`js/fiszki-stan.js`).
- Rundy po 10. Po rundzie można powtórzyć nieumiane; powtórka nie zmienia już zapisanej oceny, dobra tylko przesuwa na jutro.
- Nowe słówka najpierw 5 do przeczytania, potem pytania o nie. Trafione w wyborze wracają na końcu tej samej rundy, już z głowy (luka albo fiszka).
- Nowe: domyślnie 10; do 7 z 10 to własne, reszta przeplatana z talii według ważności. Najważniejsze są talie do rozmowy (`data/vocab18.js`: dopełnienia, zapchajdziury, kiedy, da-, najczęstsze słowa).
- Ocenę można cofnąć do końca rundy, także kilka po kolei; przycisk ↶ stoi zawsze w nagłówku (wygaszony, gdy nie ma czego cofać). „Powtórz te” po sesji nie zmienia terminów.
- Po ukończeniu nowych jest „Jeszcze 5”. Dzień ukończenia (`S.noweDzien`) zdejmuje etap „Nowe słówka” z treningu.

### Jak się uczyć (`js/jak-sie-uczyc.js`)
Jeden arkusz: spod „…” na fiszce, ze Słówek i z Ustawień.
- Zestawy: Pełna nauka (wszystkie formy), Bez pisania (tylko wybór z czterech), Same fiszki (żadna); każdą formę można też włączyć osobno (`S.formy`).
- Bez dźwięku (`S.cicho`, tylko na tym urządzeniu): nic nie czyta samo, bez sygnałów i bez zadań ze słuchu i mówienia. Przycisk głośnika działa.
- Pytaj: po polsku, po niemiecku albo na zmianę (losowane raz na słówko). Czytaj na głos: wszystko, tylko niemiecki, nic.
- Po rundzie: zapytaj o powtórkę, powtórz od razu albo idź dalej. Nowe słówka naraz: 5, 10, 15, 20; pokaz po 5 można wyłączyć.

### Tryb wieczorny (`js/wieczor.js`)
- Zwykłe fiszki bez końca na ciemnym ekranie: bez piątek, form pytań, rund i timerów. W prawo „Wiem”, w lewo „Nie wiem”, dotknięcie odsłania i czyta.
- Oceny, cel dnia, seria i punkty jak na zwykłych fiszkach. Pomylone wraca po 4–6 kartach, a ta powtórka nie zmienia pierwszej oceny.
- Kolejność: zaległe, nowe (jeśli dziś ich nie było), najbliższe powtórki, potem od nowa.
- Wychodzi się tylko krzyżykiem. Ekran nie gaśnie; po 5 minutach bez dotknięcia może, a sesja czeka.
- Wejścia: Słówka zawsze, start od 20:00 do 5:00. Na komputerze kafel na starcie jest czwartym wierszem „Na szybko”, obok zostaje „Ostatnio dodane”, a start się nie przewija.

### Skojarzenia (`js/skojarzenia.js`)
- Po 3. pomyłce z rzędu na słówku apka raz proponuje dopisać własne skojarzenie (`S.skoj`). Widać je pod odpowiedzią, można poprawić albo usunąć. W trybie wieczornym nic nie wyskakuje, jest tylko przycisk.

### Forma pytania (`js/formy.js`)
Drabina, od rozpoznania do samodzielnego pisania. Poziom to pole `f` karty.

| Poziom | Forma |
|---|---|
| 0 | wybór z czterech (klawisze 1–4, „Nie wiem”) |
| 1 | luka w zdaniu z przykładu, pod nią tłumaczenie zdania i szukane słowo po polsku |
| 2 | fiszka |
| 3 | pisanie słówka |
| 4 | na zmianę całe zdanie po niemiecku (przykład ma 3–9 słów) i pisanie słówka |

- Dobra odpowiedź bez podpowiedzi: poziom wyżej. „Trudne” albo podpowiedź: ten sam. Błąd: poziom niżej. Karty sprzed pola `f` mają poziom z paska.
- Podpowiedź (fiszka, luka, pisanie): najpierw pierwsza litera, bez rodzajnika i „sich”, potem zdanie z luką. W luce tylko litera, przy pytaniu po niemiecku tylko przykład. Połowa zysku, bez kary.
- Gdy polskie słowo pasuje też do innego słówka na inną literę, litera jest widoczna od razu i nic nie kosztuje.
- Małe „Wiem” obok „Nie wiem” pomija słówko: wraca po ok. tygodniu do napisania i dopiero potem znika na dłużej. Bez punktów i bez wpływu na cel dnia, można cofnąć przez 3 sekundy. „Nie wiem” liczy się jak błąd. W ćwiczeniach z wpisywaniem „Wiem” działa tak samo i nie obniża wyniku.
- Bez przykładu z dokładnie jedną luką i tłumaczeniem zamiast luki jest fiszka; bez 3 błędnych odpowiedzi zamiast wyboru też.
- Błędne odpowiedzi w wyborze: z tego samego stosu, najpierw ta sama talia i część mowy; nigdy o wspólnym znaczeniu.
- W luce: rodzajnik lub „sich” dopisane do słówka nie szkodzi, a dobre słówko w złej formie liczy się jak „Trudne”.
- W całym zdaniu: dobre szukane słowo przy błędach w reszcie liczy się jak „Trudne” (bez kary).
- Wyłączona forma zamienia się w zwykłą fiszkę, a wyłączone całe zdanie w pisanie (gdy włączone). „Powtórz te” po sesji to zawsze fiszki.

## Ocena wpisanej odpowiedzi
- `judge()` (`js/exercise.js`) daje: dobrze, prawie (zaliczone) albo źle.
- Prawie: brak umlautu lub jedna literówka w słowie od 5 liter, z niezmienioną końcówką.
- Błąd w rodzajniku, zaimku, końcówce albo umlaut zmieniający znaczenie (wurde/würde) to źle.
- Wyjątek: w tłumaczeniu całego zdania sam umlaut nigdy nie jest błędem. Zdanie jest zaliczone, a miejsce zaznaczone na żółto.
- W prostych zdaniach uznawany jest też inny poprawny szyk.
- Jedyny błąd to im/in, am/an, zum albo zur/zu, beim/bei, vom/von (przy całym zdaniu w tłumaczeniu): „Drobny błąd: rodzajnik”, turkusowy panel, zaliczone, ale w pamięci liczy się jak „Trudne”. Zły rodzaj (der/die) dalej jest błędem.
- Inne szyki obejmują też zdania z „das” jako zaimkiem i z określeniem miejsca („in Polen”) na początku. Nie każdy poprawny szyk da się wyliczyć.
- Reguła szyku przestawia jeden okolicznik (czas albo miejsce, też „zu Hause”, „am Bahnhof”, „nach der Arbeit”, „um halb acht”, „manchmal”, „leider”). Nie rusza go po „nicht, noch, auch, erst” itp., miejsca po rzeczowniku („ein Zimmer im Zentrum”) ani „um acht” przed rzeczownikiem. Inne kolejności są dopisane ręcznie po `##` w `data/sentences*.js`.
- Same dobre słowa w złej kolejności to nadal źle (liczy się jak błąd), ale panel ma tytuł „Prawie: zły szyk” i fioletowy kolor. Przy całym zdaniu wpisywanym w ćwiczeniach widać też, co przestawić.
- Synonim zamiast szukanego słowa nie jest błędem: żółty panel z właściwym słówkiem, pasek bez zmian, powtórka jutro. Synonimy rozpoznaje po liście `data/synonimy.js`, po wspólnym polskim znaczeniu w taliach i po słowniku apki.
- Na odwróconej fiszce (także w trybie wieczornym i po odpowiedzi w innych formach) pod słówkiem stoi „inaczej” i do 3 synonimów. Biorą się z ręcznie sprawdzonej listy `data/synonimy.js` (grupy po `;`) i z synonimów zapisanych przy własnym słówku. Automatycznie po polskim tłumaczeniu ich nie dobieramy, bo to dawało błędy (np. „die Alm” i „die Halle”).
- Koniec rundy: kreski (ile kart od razu dobrze) i lista słówek do powtórki.

## Ćwiczenia
- Wspólna pętla `quizRun` (`js/more.js`): błędne zadanie nie wraca w tej samej rundzie. Na końcu można powtórzyć same błędy albo je pominąć, tak jak w fiszkach i tłumaczeniach; wracają później w zwykłych powtórkach.
- Niedokończona seria czeka do końca dnia: po wyjściu i powrocie jest to samo zadanie i ten sam wynik. Tłumaczenia pamiętają ją także po zamknięciu apki, ćwiczenia do jej zamknięcia. „Zacznij od nowa” jest w menu „…”.
- W tłumaczeniach „Nie wiem” od razu pokazuje wzorzec, „Wiem” pomija zdanie jako znane. Pod polem jest jeden rząd: Podpowiedź, Nie wiem, Wiem; „Powiem na głos” i „Zgłoś błąd” są w menu „…”.
- Po błędzie: poprawne zdanie z zaznaczoną poprawką, odpowiedź z zaznaczonym błędem i rodzaj błędu, każde raz.
- Poziomy: Prościej (wybór, klocki), Trudniej (wpisywanie), Całe zdanie.
- Typy w `#/cwicz` (`js/zadania.js`): luki, szyk, rodzajniki, pary, pisanie, czasowniki, odmiana, przypadki, budowanie zdania, kolokacje, wypełniacze.
- Tłumaczenia: zdania mają własne karty (`s:…`) w tym samym systemie powtórek; mieszanka to własne, zaległe, potknięcia i nowe.
- Słuch i mówienie można wyłączyć na stałe albo do końca dnia (`js/cisza.js`).
- Mikrofon: słucha do dotknięcia „Gotowe” (pasek na dole) albo drugiego dotknięcia przycisku; pauzy nie przerywają. Sam kończy po 30 s ciszy albo w tłumaczeniu i wymowie, gdy powiedziane jest już całe poprawne zdanie.
- Nagrania głosu są tylko w pamięci, do wyjścia z ekranu; nigdzie się nie zapisują.

### Rozmowy z rozwidleniami (`js/rozmowa.js`, `data/rozmowy.js`)
- W Sytuacjach. Dwie z trzech odpowiedzi są poprawne i prowadzą rozmowę w różne strony, trzecia ma błąd językowy: apka go wyjaśnia i można wybrać inną. Znalezione zakończenia zapisują się w `S.rozm`; ukończenie daje 5 odpowiedzi do celu.

### Synonimy w tłumaczeniu zdań (`js/synonimy-zdanie.js`)
- Słowo inne niż we wzorcu, ale o tym samym znaczeniu, nie jest błędem: liczy się jak wzorcowe, a pod oceną stoi, które słowo zaliczono. Znaczenie to: lista `data/synonimy.js`, synonimy ze słownika w apce albo wspólne polskie tłumaczenie.
- Końcówka musi się zgadzać (przymiotniki, czas teraźniejszy czasownika, bezokolicznik). Przy rzeczowniku musi się też zgadzać słowo przed nim, więc synonim o innym rodzaju (inny rodzajnik) zostaje błędem. Wyrażeń wielowyrazowych i czasowników nieregularnych w odmianie nie rozpoznaje.

### Zbuduj zdanie (`js/ocena-zdania.js`)
- Poza obecnością trzech słów sprawdza tylko to, co pewne: formę czasownika przy ich/du/er/wir (czasowniki z `data/verbs.js`), czasownik na końcu po weil, dass, wenn itp. (także bez przecinka), czasownik na drugim miejscu po okoliczniku albo przy modalnym, rodzajnik i przypadek przed znanym rzeczownikiem (po przyimku też), końcówkę przymiotnika.
- Gdy coś może być poprawne (zaimek względny po przecinku, samo „das”, rzeczownik o dwóch rodzajach, nieznane słowo), milczy. Dlatego wynik bez błędów to „Wygląda dobrze”, nie „poprawne”.
- Rodzaje rzeczowników bierze z talii i paczki słownika; bez paczki sprawdza tylko rzeczowniki z talii.
- Test `ocena_zdania` pilnuje, że na zdaniach z apki nie ma ani jednego zgłoszenia.

## Trening dnia
- Etapy zależą od długości sesji: powtórki (gdy są), nowe słówka, ćwiczenie dnia; od 15 min tłumaczenia, od 20 dialog, od 40 symulacja i mówienie.
- Nowe słówka zrobione dziś poza treningiem (kafelek na starcie, tryb wieczorny) nie wracają jako etap.
- Przeżywa zamknięcie apki, ale tylko tego samego dnia.
- „Pomiń etap” i „zakończ” są na starcie. W ćwiczeniach i fiszkach treningu nie widać; dialog i symulacja jako etap mają u góry „pomiń”.
- Gdy zaległych powtórek jest ponad 60, nowych słówek jest o połowę mniej.

## Cel, seria, ranking
- Cel dzienny: liczba odpowiedzi (domyślnie 30). Seria to kolejne dni z celem.
- Zamrożenia: najwyżej 2, nowe co 7 dni serii, zużywane same po 1–2 opuszczonych dniach.
- Punkty rosną z odpowiedziami; od 10 dobrych z rzędu jest punkt ekstra.
- Test dnia: 12 pytań, te same dla wszystkich, jedna próba, 10 s na pytanie (20 s przy wpisywaniu). Wyjście liczy się jako błędy.
- Ranking startuje od 800, zmienia się po teście, spada o 5 za dzień bez testu (nie niżej niż 600).
- Punkty znajomych (Wyniki, `js/punkty.js`): punkty od poniedziałku, ja i profile z chmury, które w tym tygodniu coś zdobyły. Bez lig. Profilu z PIN-em inni nie widzą.
- Powiadomienie o serii (`js/push.js`): domyślnie wyłączone, osobno na każdym urządzeniu. Przychodzi raz dziennie o wybranej godzinie (19:00, strefa telefonu), tylko gdy seria ma co najmniej dzień, a celu na dziś w chmurze jeszcze nie ma. Harmonogram sprawdza co 5 minut i próbuje najdłużej 2 godziny po czasie. Gdy jest włączone, otwarta apka nie pokazuje drugiego powiadomienia, tylko dymek.
- Klucze VAPID zakłada sama funkcja Edge i trzyma w `bergdeutsch_push_konfig` (dostęp tylko `service_role`). Adresy telefonów, których usługa push już nie zna, kasują się same; najwyżej 5 urządzeń na profil.
- Kontrakt: stawka 15, 40 lub 100 punktów rankingu na 3, 7 lub 14 dni z celem.

## Tryb Biznesowy
- Przełącznik w lewym górnym rogu. Osobny stos słówek, egzaminy SGH, inne menu.
- Nic nie liczy się do celu, serii, punktów ani rankingu (`freeMode()`); powtórki słówek działają normalnie.
- „Ucz się słówek” na starcie: do 15 zaległych i 5–15 nowych, razem ok. 20 (im mniej zaległych, tym więcej nowych). Model pamięci, formy pytań i odstępy są te same co w trybie codziennym, tylko na słówkach biznesowych.
- Zadania egzaminu losowane bez powtórek, aż pula się wyczerpie.

### Trening słuchanki i potencjalne egzaminy (`js/radio.js`)
- W trybie biznesowym „Radio” nazywa się „Trening słuchanki”; w codziennym zostaje „Radio”.
- Na dole Słuchania jest kafelek „★ Potencjalne egzaminy” (`#/radio/egzamin`): tylko audycje 2–4 min ze stycznia i lutego roku egzaminu (`rokEgz`: od października następny rok), bez limitu 60. Gdy takich nie ma, ekran pokazuje tylko, że żadna jeszcze nie została wykryta.
- Sortowanie „Według szansy” (domyślnie) albo „Od najnowszych”. Szansa (`szansa`): do 80 za bliskość przełomu stycznia i lutego, do 20 za długość bliską 3 min.
- Na listę trafia tylko jeden temat gospodarczy albo polityczny (`pasuje`), komentarze też. Wiadomości, przeglądy prasy, Sternzeit, sport, kultura, religia i odcinki serii odpadają (zostają w Treningu słuchanki). Temat jest zgadywany z nazwy programu, tytułu i opisu; nagrania nikt nie analizuje, więc coś może się prześlizgnąć albo wypaść.
- Znak zapytania na ekranie potencjalnych egzaminów (`@@CZEMU`) tłumaczy te zasady uczącemu się; zmiana zasad wymaga poprawki także w tym tekście.
- Pierwsza zakładka radia, „Temat egzaminowy” (`#/radio/temat`), to ten sam filtr tematu (`pasuje`) bez ograniczenia do stycznia i lutego, od najnowszych.
- Radio bierze wszystkie programy Deutschlandfunk z katalogu Apple Podcasts; jedyny filtr to długość 2–4 min. Sześć programów z `KANALY` ma własne zakładki i pytania, reszta jest w „Inne programy”. Opis audycji otwiera przycisk „Opis” przy nagraniu. Pod nagraniem wybiera się „Sam” (pytania i „Odsłuchane”) albo „Z kimś”; osobnego streszczenia nie ma.
- Lista sięga tak daleko, jak katalog: 200 ostatnich odcinków programu z `KANALY`, 100 każdego z pozostałych.

## Dodawanie słówek i słownik
- Kolejność szukania: paczka słownika w apce (bez sieci), Wikisłownik, tłumacz MyMemory (ma dzienny limit).
- Podpowiedzi w trakcie pisania: pojedyncze słowa przed zwrotami („zamek” przed „zamiast tego”).
- Samo zapisuje się tylko to, co jest w słowniku. Literówka, zwrot, złożenie i tłumaczenie maszynowe czekają na zatwierdzenie.
- Bez internetu słowo zapisuje się i sprawdza później.
- Zdanie do własnego słówka bierze się tylko z treści apki (`js/zdania.js`: zdania do rozmów, dialogi, przykłady talii, zdania z gramatyki), od 3 do 11 słów i 70 znaków, z polskim tłumaczeniem; biznesowe na końcu. Bez dobrego zdania słówko zostaje bez (zdania z Wikisłownika nie mają tłumaczenia, więc się nie dopisują). Skasowane zdanie nie wraca.
- Uzupełnienia i braki słownika są wspólne przez Supabase (`js/wspolne.js`).
- Wklejony zestaw (pole zestawu albo kilka linii wklejonych w zwykłe pole) najpierw pokazuje się jako tabela: można poprawić i odznaczyć, dodaje dopiero „Dodaj zaznaczone” (`js/dodaj-zestaw.js`).
- Z Quizleta apka niczego nie pobiera. „Wklej z Quizleta” w folderze otwiera pole zestawu z instrukcją eksportu (Quizlet pozwala eksportować tylko własny zestaw, na stronie); ten sam opis dostaje link quizlet.com wklejony w „Fiszki z linku”.
- Ekran folderu: „Fiszki”, pod nim Luki, Pary, Pisanie, Gra; potem dodawanie i menu „…” (zaznaczanie, udostępnianie, wybór z moich, kopia do Quizleta, nazwa i usuwanie). Niepełne słówka to jedna linijka: „uzupełnij” (po jednym) albo „skopiuj dla Claude”.
- Dotknięcie niemieckiego słowa w tekście: znaczenie; dwa dotknięcia: dodanie. O tym, czy były dwa, decyduje chwila samego dotknięcia i licznik kliknięć przeglądarki, więc chwilowo zajęty telefon ich nie rozdziela.
- Folder fiszek można wysłać linkiem; cały zestaw siedzi w adresie.

Tłumacz na zaznaczenie (`js/translate.js`) działa w obie strony. Tekst z polskimi literami jest polski. Poza niemieckim tekstem polskie jest też słowo, które słownik zna tylko po polsku (np. „kawa”), a niemiecki rzeczownik napisany małą literą się nie liczy („dom” to nie „der Dom”); gdy zna je w obu językach (np. „list”), pokazuje niemieckie znaczenie i dopisek „Jako polskie słowo”. Polskie słowo dostaje do 3 niemieckich odpowiedników ze słownika, każdy z odsłuchem i „+”; gdy słownik nic nie ma, jest tłumaczenie maszynowe bez zapisu.

Okienko tłumacza: u góry kierunek i zaznaczony tekst, niżej wyniki jako wiersze z okrągłymi przyciskami (odsłuch, „+”); długie objaśnienia są przycięte do 2 linii.

## Ustawienia (`js/views/settings.js`)
- Osiem zwiniętych grup, otwarta najwyżej jedna: Nauka, Przypomnienie, Dźwięk, Wygląd, Dodawanie słówek, Profil i kopia, Zaawansowane, O aplikacji.
- Rzadko zmieniane ustawienia nauki (ile nowych, porcja, talia, odliczanie) są w „Więcej” na dole Nauki. Import, token GitHuba, sprawy admina i zerowanie są w Zaawansowanych.

## Razem przez internet
- Egzamin testowy (Business): „Losuj egzamin” daje luki, pismo i temat ustny do zrobienia samemu. Jest zapisany tylko w telefonie, działa bez internetu i nikogo nie zaprasza; teksty ocenia się samemu z listy kontrolnej. „Rozwiąż z kimś” zamienia go w pokój z tymi samymi zadaniami i dotychczasowymi odpowiedziami.
- Pokój z czteroliterowym kodem, do 8 osób, stan w Supabase (`docs/supabase.sql`).
- Apka pyta o zmiany co 1 s (bomba i „kto pierwszy” co 0,6 s, zestaw i kategorie co 2,5 s), w tle wcale.
- Gry: pojedynek i jego warianty, bomba, tabu, kategorie, rozmowa na dwa telefony. Zestaw zadań: cudzą odpowiedź widać po oddaniu swojej, potem wzajemna ocena.
- Słuchanka z kimś (`js/razem-sluch.js`): z audycji w radiu, zakładka „Z kimś”. To pokój „zestaw” z jednym zadaniem i tą samą audycją; zaczęte odpowiedzi przechodzą do pokoju. Po oddaniu widać cudze odpowiedzi, przy każdym pytaniu zaznacza się „Zgadza się” i dopisuje uwagę. Pokoje są na górze listy audycji, nie w „Egzaminie testowym”.
- Rozmowa na dwa telefony (`js/razem-rozmowa.js`, sceny `js/razem-rozmowa-sceny.js`): dwie osoby mówią na głos po niemiecku, każda widzi inną kartę i ma 4–5 pytań, na które odpowiedź jest na karcie drugiej. Sceny: kawiarnia, dworzec, mieszkanie; godziny, ceny i terminy losują się przy każdym zakładaniu. Apka nie używa mikrofonu i niczego nie nagrywa, liczą się zaznaczone odpowiedzi.
  - Po „Gotowe” karta zostaje na ekranie, bo druga osoba może jeszcze pytać. Wynik (wspólny) jest, gdy skończą oboje; potem „Jeszcze raz, zamiana ról”.
  - Rozmawia osoba, która założyła pokój, i pierwsza, która dołączyła; kolejne tylko czekają na wynik. W bazie to pokój typu „tabu” z `dane.roz`, więc baza jest bez zmian.
- Stare pokoje baza usuwa po 60 dniach bez zmian.

## Aktualizacje i offline
- `sw.js` trzyma pliki w pamięci pod numerem `V`. Nowa wersja pobiera się w tle i włącza przy następnym otwarciu, na Starcie.
- Po zmianie plików trzeba podbić `V`, a nowy plik dopisać do `FILES` i `index.html`.

## Sprawdź w grze i wyzwania (`js/sprawdz.js`, `js/wyzwanie.js`, `js/wyzwanie-gry.js`)
- „Sprawdź w grze” jest przy każdym folderze i talii: przetrwanie, test (do 20 pytań), pisanie (do 15 słówek), pary (do 3 rund), rodzajniki i pojedynek na żywo (od 8 słówek). Fałszywe odpowiedzi są z tej samej talii, a przy mniej niż 4 słówkach także z reszty apki.
- „Na żywo” i „Nowy pojedynek” biorą też słówka z folderu; przy rewanżu druga osoba gra na tych samych pytaniach.
- „Rzuć wyzwanie” pojawia się po grach ze „Sprawdź w grze”, po Przetrwaniu z Gier, po powtórce działu gramatyki i po zadaniach z „Mojego zestawu”. Inne ćwiczenia go nie mają.
- Wyzwanie to pokój „pojedynek” z `dane.wyz` (zadania w pokoju, więc druga osoba nie potrzebuje folderu; słówka z niego zobaczy). Nie trzeba grać naraz.
- Wygrywa więcej dobrych odpowiedzi, przy remisie krótszy czas (liczony tylko czas odpowiadania). Przerwaną grę można zacząć od nowa; wynik ma wtedy dopisek „2. podejście”. Ukończonej nie da się poprawić.
- W przetrwaniu limit maleje z każdą dobrą odpowiedzią: rodzajniki 5 → 1,5 s, tłumaczenia 8 → 3 s; trzy życia.
- Zadania, które nie mieszczą się w pokoju (30 000 znaków), są obcinane od końca. Wyzwanie widać w „Razem” i na starcie u wybranej osoby; znika po 60 dniach bez zmian.
- „Rzuć wyzwanie” najpierw pyta, komu (profile z chmury poza własnym). Wyzwanie (`dane.wyz.dla`) widzi u siebie na starcie i w „Razem” tylko ta osoba, dopóki pokój istnieje; pozostali go nie dostają. Link z kodem nadal działa u każdego, kto go dostanie.

## Słówka w grach i ekran startowy gry (`js/material.js`)
- Sprint, Przetrwanie, Łączenie par, Pojedynek, Bomba, Pary 1 na 1, Słowo na czole i Wisielec, a przez internet Pojedynek na słówka, Rodzajniki, Łączenie par, Wisielec i Bomba biorą słówka z jednego wybranego miejsca: folderu, „Moich słówek”, kategorii (talii, także biznesowej) albo słówek innej osoby.
- Wybór jest wspólny dla wszystkich tych gier i zapamiętany (`S.graMat`). Zanim ktoś wybierze, i gdy wybrany folder zniknie, obowiązują „Wszystkie słówka” z trybu, w którym jest apka.
- Gra potrzebuje co najmniej 6 słówek (pojedynek przez internet 8). Gry z rodzajnikami i Wisielec liczą same rzeczowniki, Wisielec tylko jednowyrazowe po 4–14 liter. Słówka z takim samym tłumaczeniem liczą się raz. Gdy jest za mało, kafel mówi, ilu brakuje do gry, Start jest wyłączony, a na liście miejsce jest wyszarzone.
- Przy 6–11 słówkach w Parach 1 na 1 obie osoby dostają te same sześć par; Łączenie par przez internet ma wtedy mniej rund (jedna na każde 6 słówek, najwyżej 3).
- Rekordy są wspólne dla wszystkich miejsc. Gry bez słówek z talii (Tabu, Wyścig zdań, Liczby, Kategorie, Gdzie to padło?) nie mają wyboru.
- Ekran startowy każdej gry ma ten sam układ: słówka, gracze (1 kafel na osobę, puste imię = „Gracz 2”) albo rekord, Start.
- Rewanż przez internet: jeśli słówka są z cudzego folderu, druga osoba gra na tych samych pytaniach w nowej kolejności.
- W trybie biznesowym „Gry” leżą w „Ucz się” (nie są zakładką); ekran `#/gry` jest ten sam co w codziennym, z „Razem przez internet” na początku.

## Nagłówek i klawiatura na telefonie
- Przy zmianie ekranu z przyklejonym tytułem przenika tylko treść pod nagłówkiem; tytuł i strzałka stoją.
- Po wysunięciu klawiatury i przy pierwszej literze ekran ćwiczenia przewija się tak, żeby góra zadania była pod paskiem stanu, a pole nad klawiaturą (`js/exercise.js` `@@POLE-I-PRZYCISKI`).
