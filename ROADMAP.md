# Bergdeutsch – plan rozwoju

Długa lista małych zadań do robienia po kolei, bez pośpiechu. Każde zadanie mieści się w jednej sesji. Kolejność ma sens (wcześniejsze ułatwiają późniejsze), ale nic tu nie jest obowiązkowe: zadanie, które w praktyce okaże się zbędne, można pominąć z krótką notatką.

## Jak tego używać

Użytkownik wkleja do czatu (z repo podpiętym jako BartoszKrop/bergdeutsch):

Najkrócej: polecenie z etykietą modelu (niżej). Starszy wariant, zadanie po zadaniu:

> Weź ROADMAP.md z repo bergdeutsch i zrób następne niezrobione zadanie (albo dwa, jeśli są małe). Przetestuj, odhacz w pliku, zrób commit i push.

Wykonawca:
1. Czyta sekcje 0 i „Zasady pracy”, potem bierze pierwsze zadanie z `[ ]`.
2. Robi je, testuje, zmienia `[ ]` na `[x]` i dopisuje datę (np. `[x] 2026-12-20`).
3. Jeśli zadanie jest za duże, dzieli je na mniejsze w tym pliku i robi pierwszą część.
4. Na koniec pisze użytkownikowi 2–3 zdania: co się zmieniło i co sprawdzić na telefonie.

Użytkownik: Polak, 22 lata, niemiecki ok. B1/B2, od 1 lutego 2027 Erasmus w Liechtensteinie. Cel: swobodna codzienna rozmowa z lokalnymi. Używa głównie telefonu (PWA na ekranie głównym). Nie znosi infantylności (konfetti, maskotki, emotki-nagrody). Chce mechanizmów, które realnie wciągają dorosłego: postęp widoczny w liczbach, strata, rywalizacja, szybkie pętle, ciekawość. Apka ma być też miejscem do szlifowania niemieckiego po przyjeździe, nie tylko przed.

Zasada nadrzędna: każda zmiana ma albo skrócić drogę od otwarcia apki do nauki, albo zbliżyć naukę do prawdziwej rozmowy, albo dać powód, żeby wrócić jutro.

## Polecenia z etykietą modelu

Użytkownik pisze np.:

> użyj roadmap.md i zrób wszystko co ma zrobić sonnet medium

Etykiety: `[sonnet medium]`, `[sonnet high]`, `[opus]`. Wykonawca:
1. Bierze wszystkie zadania `- [ ]` z podaną etykietą, po kolei z góry na dół. Innych etykiet i zadań bez etykiety nie rusza.
2. Nie pyta o zgodę i nie kończy po jednym zadaniu. Gdy czegoś nie da się zrobić, dopisuje przy zadaniu powód i idzie dalej.
3. Po każdym zadaniu: testy, zrzuty ekranu 390×844 (jasny i ciemny motyw, jeśli apka go ma) i obejrzenie ich, odhaczenie `[x]` z datą, osobny commit.
4. Na końcu podbija `V` w `sw.js`, publikuje na `main` sam i pisze krótko: co zrobione, co pominięte, co sprawdzić na telefonie.
5. Kolejność etykiet: medium, potem high, na końcu opus. Jeśli wcześniejsza etykieta ma niezrobione zadania, mówi o tym jednym zdaniem i robi to, o co poproszono.

Numery linii mogą się przesunąć, szukaj po nazwie funkcji lub znaczniku.

Przygotowanie zrzutów: ustaw w `S` pole `mode` (`ogolny` albo `sgh`) i wywołaj `save()`, inaczej okienko wyboru trybu zasłoni ekran.

## P. Czytelność i wygląd (analiza z 2026-12-23)

Kierunek: intuicyjnie, czytelnie, bez legend i infantylności. Kolor tylko tam, gdzie coś znaczy (rodzajniki, przypadki, wynik). Nie zmieniać treści nauki ani zapisanych postępów.

### Sonnet medium: małe, konkretne poprawki

- [x] 2026-12-23 P1. `[sonnet medium]` Górny pasek na telefonie (`js/nav.js`, `js/boot.js` `#ver`, `css` `@@CSS-HEADER`). Teraz z logo zostaje „Be” / „Wirtschaftsd…”, a numer wersji jest ucięty. Do 480 px: sama ikona, seria, cel dnia, profil, lupa. Przełącznik trybu przenieś na początek ekranu Profil, a numer wersji na dół Ustawień (w obu miejscach także na komputerze). Popraw tekst w okienku wyboru trybu („przyciskiem u góry”). Gotowe, gdy: nic nie jest ucięte przy 320, 390 i 480 px w obu trybach, a tryb da się zmienić z Profilu.
- [x] 2026-12-23 P2. `[sonnet medium]` Zła podpowiedź po błędzie (`js/views/translate.js`, `check` i `checkFree`). Po błędnej odpowiedzi główny i sfokusowany jest „Miałem dobrze”, więc Enter fałszuje powtórki. Ma być: po błędzie główny i sfokusowany „Muszę powtórzyć”, „Miałem dobrze” zwykły. Po dobrej odpowiedzi bez zmian. W `checkFree` główny zależy od tego, czy słowo zostało użyte. Gotowe, gdy: scenariusz testu potwierdza, że błąd + Enter zapisuje błąd.
- [x] 2026-12-23 P3. `[sonnet medium]` Odstępy. Gramatyka: dwa przyciski i wyszukiwarka stykają się (ma być 12 px). Luki: „Sprawdź” dotyka pola. Przejrzyj pozostałe `.row` i pola w ćwiczeniach. Gotowe, gdy: między sąsiednimi kontrolkami jest co najmniej 8 px na każdym ekranie ćwiczeń.
- [x] 2026-12-23 P4. `[sonnet medium]` Plan i cele (`js/views/settings.js`): bieżąca faza na górze i rozwinięta, zakończone zwinięte na dole, przyszłe zwinięte. Fazę wyznacza data. Gotowe, gdy: 23 grudnia na górze jest faza 2.
- [x] 2026-12-23 P5. `[sonnet medium]` „Wróć” na każdym ekranie poza zakładkami dolnego paska (brakuje m.in. w Słówkach, Tłumaczeniach, Ćwiczeniach, Dialogach, Rozmówkach, Słabych punktach, Na miejscu, Planie, Ustawieniach). Prowadzi do działu, w którym ekran leży (`groupOf` w `js/nav.js`), także w trybie SGH.
- [x] 2026-12-23 P6. `[sonnet medium]` Cele dotykowe. „← wróć” ma 49×22 px, gwiazdka i flaga ok. 32×36, profil i lupa 32–34. Minimum 44×44 px obszaru dotyku (może być większy niż widoczna ikona), z odstępem, żeby gwiazdka nie łapała flagi.
- [x] 2026-12-23 P7. `[sonnet medium]` Pasek treningu (`sessionBar` w `js/extra.js`). Po wyjściu z etapu zawija się do dwóch linii, a dymek „3 z rzędu” zasłania „zakończ”. Ma być jedna linia przy 320 px: nazwa etapu, „pomiń” i reszta w menu „…”. Dymek nie może zasłaniać kontrolek.
- [x] 2026-12-23 P8. `[sonnet medium]` Drobiazgi: usuń emotkę z „Pisanie słówek” (`js/more.js`); podpowiedzi klawiszy („spacja lub ↑”, „lewo lub ←”) tylko przy `(hover:hover)`; „Kopiuj do Quizleta” z listy słówek do menu „…”; „Zgłoś błąd” jako mały link na dole, nie przycisk pod zadaniem.
- [x] 2026-12-23 P9. `[sonnet medium]` Ochrona postępów: raz po starcie wywołaj `navigator.storage.persist()` (jeśli istnieje) i pokaż wynik w Ustawieniach przy kopii. To zmniejsza ryzyko, że przeglądarka skasuje dane. Notatkę „Dawno nie było kopii” zamień na jeden przycisk „Pobierz kopię”, który robi to od razu.
- [x] 2026-12-23 P10. `[sonnet medium]` Testy. Napraw `cwiczenie_zdania` i `import_docx` albo, jeśli brakuje pliku lub funkcja się zmieniła, dostosuj scenariusz. Dodaj scenariusz przechodzący przez wszystkie `ROUTES` w obu trybach przy 320 i 390 px: brak błędów JS, brak przewijania w bok, brak pustego ekranu. Potem usuń z `CLAUDE.md` i `docs/MAP.md` wzmianki o znanych niepowodzeniach.

### Sonnet high: zmiany układu wielu ekranów

- [x] 2026-12-23 P11. `[sonnet high]` Kompaktowy nagłówek ćwiczeń. Tytuł, górki i licznik zajmują prawie 1/4 ekranu. W trakcie fiszek, tłumaczeń, ćwiczeń, testu dnia i zadań SGH: jeden wiersz z „wróć”, paskiem postępu i „3 z 10”. Połącz go z paskiem treningu, żeby nie było dwóch pasków. Zadanie większą czcionką, główny przycisk na całą szerokość na dole, nad klawiaturą i rzędem ä ö ü ß. Przełącznik „pytaj po polsku” do menu „…”.
- [x] 2026-12-23 P12. `[sonnet high]` Wzorzec po błędzie (`@@DIFF`, `@@FEEDBACK-PANEL`). Dziś cały wzorzec jest pomarańczowy, więc nic się nie wyróżnia. Najpierw czysty wzorzec z głośnikiem, w nim zaznaczone tylko brakujące słowa. Gdy różnic jest ponad połowa, nie podświetlaj niczego i pokaż po prostu „Poprawnie: …”. Pod spodem mniejszą czcionką odpowiedź użytkownika. Rozróżnij: brak słowa, zły szyk, zła końcówka.
- [x] 2026-12-23 P13. `[sonnet high]` Słówka (`js/views/words.js`). Ok. 60 talii to 8 ekranów przewijania. Góra: Powtórki, Nowe, Moje, Szukaj. Niżej „W trakcie” (zaczęte talie), dalej zwinięte grupy: życie codzienne, góry i podróże, studia, wypełniacze i zwroty, SGH. Grupa jest polem talii, talia bez grupy trafia do „Inne”.
- [x] 2026-12-23 P14. `[sonnet high]` Ustawienia: prawie 4 ekrany. Zwijane sekcje: Nauka, Dźwięk, Wygląd, Kopia i synchronizacja, Profil, O aplikacji. Każda pokazuje w zwiniętym wierszu bieżącą wartość. „Wyloguj” i „Usuń profil” na końcu, nie jako główny przycisk.
- [x] 2026-12-23 P15. `[sonnet high]` „Mów” ma 11 kafelków. Trzy grupy: Rozmowa, Słuchanie, Wymowa. Usuń powtórzenia (dyktando i wymowa są też w Ćwiczeniach): jedno miejsce docelowe, stare adresy przekierowują.
- [x] 2026-12-23 P16. `[sonnet high]` Porcje powtórek. `vFiszki('due')` daje wszystko naraz („1 z 110”), co zniechęca i blokuje pierwszy etap treningu. Porcja 20 (do ustawienia: 10, 20, 40, wszystko), najpierw najbardziej zaległe i najczęściej mylone. Na końcu „Jeszcze 20 (zostało 70)”. W treningu dnia jedna porcja. Przy zaległości ponad 60 trening dodaje mniej nowych słówek.
- [x] 2026-12-23 P17. `[sonnet high]` Rozmiar tekstu w Ustawieniach (normalny, większy, duży). Przy 22 px zakładki dolnego paska nachodzą na siebie; popraw to. Sprawdź tabele gramatyki przy 320 px w największym rozmiarze.

### Opus: wygląd i hierarchia (po P1–P17)

- [x] 2026-12-23 P18. `[opus]` Trzy poziomy zamiast jednakowych białych kart: jedna karta główna na ekran, listy z cienkimi liniami (jak w Gramatyce), małe kafelki. Najpierw krótki opis zasad w `docs/WYGLAD.md`, potem wdrożenie na wszystkich listach.
- [x] 2026-12-23 P19. `[opus]` Ikony i spokojny kolor działu także na listach talii, gier, dialogów i ćwiczeń. Jeden styl kreski. Kolory nie mogą mylić się z der/die/das ani z przypadkami.
- [x] 2026-12-23 P20. `[opus]` Górki tylko na starcie i na ekranie ukończenia. Na starcie pokazują drogę do 1 lutego (pozycja na zboczu według dni), po 1 lutego coś sensownego zamiast odliczania.
- [x] 2026-12-23 P21. `[opus]` Start: seria i cel są dwa razy (pasek i trzy liczby), a „Więcej” rozwija drugi ekran pełen kart. Jedna decyzja na ekranie: „Zaczynamy” z tym, co czeka, pod spodem najwyżej trzy skróty. Reszta do Wyników.
- [x] 2026-12-23 P22. `[opus]` Wyniki i Tydzień: zamiast tabel z ramkami duże liczby, kalendarz serii i jeden czytelny wykres. Płaski wykres rankingu bez danych zastąp zdaniem.
- [x] 2026-12-23 P23. `[opus]` Ekran ukończenia: co poszło źle (lista z głośnikiem i „powtórz te”), ile doszło, co dalej. Bez konfetti.
- [x] 2026-12-23 P24. `[opus]` Spójność trybu Biznesowego (ten sam układ, inne kolory i krój) oraz końcowy przegląd wszystkich ekranów na zrzutach w obu motywach. Posprzątaj w `css/style.css` nadpisujące się reguły.

---

## 0. Stan obecny (grudzień 2026)

- Statyczna PWA: `index.html` + skrypty bez modułów, wspólne zmienne globalne. Brak builda, brak serwera, GitHub Pages.
- Kolejność skryptów: `data/*` → `js/profile.js` → `core.js` → `app.js` → `more.js` → `plan.js` → `extra.js` → `streak.js` → `game.js` → `games.js`.
- Późniejsze pliki opakowują wcześniejsze (`const base=ROUTES.start; ROUTES.start=()=>{base(); ...}`, to samo dla `done`, `track`, `rate`, `ROUTES.wiecej`, `updateChrome`). Każdy plik na końcu woła `route()`. To działa, ale jest kruche i przy starcie renderuje widok kilka razy.
- Treść: 1363 słówek (talie w `data/vocab1-8.js`), 139 zdań, 15 dialogów, rozmówki, symulacje, gramatyka, slang, Schwiizerdütsch.
- Postępy: `localStorage` pod kluczem profilu (`PKEY`), obiekt `S`. Profile lokalne, PIN tylko jako bariera przed pomyłką.
- Motywacja: seria z celem dziennym, ranking (test dnia, spadek za brak testu), kontrakt ze stawką, „w głowie”, gry (łączenie, pojedynek, bomba, przetrwanie, sprint).
- Testy: stare skrypty Playwright w `tests/legacy/` (z twardymi ścieżkami, do uporządkowania w zadaniu A3).

Główne problemy (od najważniejszego):
1. Ekran startowy jest przeładowany: hero, panel rankingu, seria, kontrakt, trening, sesja, skróty, statystyki, wykres. Nie wiadomo, co kliknąć.
2. Dolna nawigacja ma kilkanaście zakładek przewijanych w bok. Na telefonie widać 5.
3. Każde ćwiczenie ma trochę inny wygląd informacji zwrotnej, inne przyciski „dalej”, inną obsługę klawiatury.
4. Nauka jest głównie rozpoznawaniem (wybór z listy). Mało produkcji: pisania, mówienia, budowania zdań.
5. Brak poczucia „historii”: nie ma powodu z ciekawości, żeby iść dalej.
6. Kod łańcuchowo opakowany – każda kolejna funkcja zwiększa ryzyko.


---

## Zadania

### A. Fundament (najpierw, bo upraszcza wszystko dalej)

- [x] 2026-12-17 A1. Haki zamiast opakowań. W `core.js` dodaj `on(event,f)` i `emit(event,...args)`. Zdarzenia: `answer`, `track`, `rated`, `done`, `render:start`, `render:settings`, `route`. Przepisz `extra.js`, `streak.js`, `game.js`, `games.js` na `on(...)` zamiast podmieniania `ROUTES.start`, `done`, `track`, `rate`, `ROUTES.wiecej`, `updateChrome`. Gotowe: brak wzorca `const base…=ROUTES.` w `js/`.
- [x] 2026-12-17 A2. Jeden `route()` przy starcie. Nowy `js/boot.js` na końcu `index.html` wywołuje `route()`; usuń wywołania z końców innych plików. Gotowe: start renderuje się raz (licznik w teście).
- [x] 2026-12-17 A3. Testy w repo. Folder `tests/`, plik `tests/run.py` (Playwright): serwer, profil testowy przez `add_init_script`, przejście wszystkich tras z `ROUTES`, zbieranie `pageerror` i błędów konsoli, zrzuty do `tests/out/` (w `.gitignore`). Gotowe: wypisuje „OK”.
- [x] 2026-12-17 A4. Scenariusze testów: fiszki, tłumaczenie, test dnia, kontrakt, profile i PIN, każda gra. Wzoruj się na starych testach w `tests/legacy/` (ścieżki do repo i porty trzeba poprawić).
- [x] 2026-12-17 A5. Migracje danych. Pole `S.v` i funkcja `migrate(S)` w `core.js`; przenieś tam wszystkie rozsiane `S.x ??= …`. Gotowe: stary zapis bez `v` wczytuje się poprawnie (test na kopii).
- [x] 2026-12-17 A6. Test treści `tests/content.js`: duplikaty słówek i zdań, brak tłumaczeń, złe formaty linii, niezamknięte `[ ]` w przykładach.
- [x] 2026-12-17 A7. Podział `app.js` na pliki według ekranów (`js/views/start.js`, `words.js`, `translate.js`, `settings.js`). Bez zmian w działaniu.

### B. Prostota i nawigacja

- [x] 2026-12-17 B1. Nowy ekran startowy: pasek (seria, ranking, dziś x/cel), jedna karta „Dziś” z dużym przyciskiem Zaczynamy i jedną linią, co w sesji. Reszta niżej. Gotowe: karta mieści się bez przewijania na 390×844.
- [x] 2026-12-17 B2. Linia stanu pod kartą „Dziś”, jedna, według priorytetu: seria przepadnie (po 18:00) → test dnia czeka → kontrakt → rywal → prognoza zapominania.
- [x] 2026-12-17 B3. Rząd 3 kafli na starcie: Test dnia, Gry, Rozmówki. Resztę (kontrakt, wykres, statystyki, plan fazy) schowaj w zwijanej sekcji „Więcej”. Usuń duplikaty.
- [x] 2026-12-17 B4. Dolny pasek z 5 zakładkami: Start · Ucz się · Gry · Mów · Profil. „Ucz się”, „Mów”, „Profil” to ekrany z kaflami. Każda dotychczasowa trasa osiągalna w max. 2 stuknięciach.
- [x] 2026-12-17 B5. Na desktopie boczny pasek z pełną listą, na telefonie 5 zakładek.
- [x] 2026-12-17 B6. Ustawienie „długość sesji” (10/15/20/40 min), przycisk Zaczynamy go używa.
- [x] 2026-12-17 B7. „Kontynuuj”: jeśli sesja została przerwana, na starcie przycisk wraca do tego samego etapu (stan sesji w `sessionStorage`).
- [x] 2026-12-17 B8. Szukaj globalnie: ikona lupy w górnym pasku, wyniki ze słówek, zdań, rozmówek i slangu.

### C. Ćwiczenia: jeden standard, szybkie i wygodne

- [x] 2026-12-17 C1. Wspólny komponent `exercise({prompt, input, check, explain})`. Panel po odpowiedzi zawsze taki sam: pasek koloru, poprawna wersja, Dalej na dole w zasięgu kciuka, Enter = Dalej. Najpierw przepnij na niego fiszki i luki.
- [x] 2026-12-17 C2. Przepnij na komponent: rodzajniki, pisanie, dyktando, rozdzielne.
- [x] 2026-12-17 C3. Przepnij tłumaczenia i symulacje.
- [x] 2026-12-17 C4. Cienki pasek postępu u góry każdego ćwiczenia, licznik ciągu poprawnych w rogu.
- [x] 2026-12-17 C5. Odpowiedzi w quizach na `pointerdown` (natychmiastowa reakcja), przyciski min. 48 px.
- [x] 2026-12-17 C6. Fiszki: przesunięcie palcem w prawo = Wiem, w lewo = Nie wiem, z kolorem narastającym podczas przesuwania.
- [x] 2026-12-17 C7. Przejścia między pytaniami (przesunięcie 150 ms), wyłączone przy `prefers-reduced-motion`.
- [x] 2026-12-17 C8. Cofnij ostatnią ocenę (mały przycisk przez 3 s po odpowiedzi w fiszkach).
- [x] 2026-12-17 C9. Klawiatura z umlautami jako pasek nad klawiaturą systemową we wszystkich polach wpisywania (już jest w tłumaczeniach; ujednolić).
- [x] 2026-12-17 C10. Tolerancja w wpisywaniu: brak umlautu lub ß→ss = „prawie”, literówka o 1 znak = „prawie”, liczone jako dobre, ale pokazane na żółto.

### D. Produkcja: mniej klikania, więcej pisania i mówienia

- [x] 2026-12-18 D1. Etapy słówka w `S.srs[id].stage`: 0 rozpoznanie, 1 wpisywanie. Po 3 udanych rozpoznaniach słówko przechodzi do wpisywania.
- [x] 2026-12-18 D2. W trybie wpisywania rzeczownik wymaga rodzajnika; zły rodzajnik = „prawie” i słówko trafia do ćwiczenia rodzajników.
- [x] 2026-12-18 D3. W Wynikach: ile słówek umiesz czynnie (stage 1 z ivl ≥ 7).
- [x] 2026-12-18 D4. Powtórki zdań: `S.srs['s:'+id]` z tym samym algorytmem co słówka; tłumaczenia z błędami wracają w czasie.
- [x] 2026-12-18 D5. Z każdego przykładu w słówku powstaje zadanie „przetłumacz całe zdanie” w powtórkach zdań.
- [x] 2026-12-18 D6. „Zbuduj zdanie”: dostajesz 3 słówka z ostatnich dni i piszesz jedno zdanie z nimi; sprawdzenie obecności słów + przycisk „kopiuj do Claude’a do oceny”.
- [x] 2026-12-18 D7. Tryb odwrotny dla dialogów: widzisz polskie kwestie Twojej postaci, mówisz lub piszesz po niemiecku, porównanie z wzorcem.
- [x] 2026-12-18 D8. Konjugacja w locie: przy czasownikach krótkie zadanie „ich / du / er” w Präsens i Perfekt (dane: dopisać formy dla 100 najczęstszych czasowników w `data/verbs.js`).
- [x] 2026-12-18 D9. Przypadki w praktyce: zadania „mit dem / mit der …” na rzeczownikach z talii (wybór formy rodzajnika po przyimku).

### E. Odcinki „Pierwszy semestr w Liechtensteinie”

Rozgałęziona historia dla dorosłych, bez maskotek. Wybory zmieniają przebieg i ton rozmowy, nie tylko punkty. Scena odblokowuje się po celu dziennym (jedna na dzień).

- [x] 2026-12-18 E1. Silnik scen: `data/story.js` z węzłami `{id, who, de, pl, opts:[{de, pl, next, tone}]}`, widok w `js/story.js`, zapis postępu i wyborów w `S.story`. Odpowiedź z listy albo własna (pisana lub mówiona, ocena przez `diff`).
- [x] 2026-12-18 E2. Test automatyczny przechodzący wszystkie gałęzie każdej sceny do końca.
- [x] 2026-12-18 E3. Scena 1: przyjazd, parking i pierwsza rozmowa z właścicielem mieszkania.
- [x] 2026-12-18 E4. Scena 2: klucze, umowa, co działa w mieszkaniu, śmieci (Abfallkalender).
- [x] 2026-12-18 E5. Scena 3: zakupy w Coop, kasa samoobsługowa, Cumulus/Supercard.
- [x] 2026-12-18 E6. Scena 4: uczelnia, rejestracja, legitymacja, plan zajęć.
- [x] 2026-12-18 E7. Scena 5: autobus LIEmobil, bilet, pytanie o przystanek.
- [x] 2026-12-18 E8. Scena 6: bar ze studentami, small talk, skąd jesteś, co studiujesz.
- [x] 2026-12-18 E9. Scena 7: lekarz lub apteka, objawy, ubezpieczenie.
- [x] 2026-12-18 E10. Scena 8: Malbun, karnet, wypożyczalnia, rozmowa na wyciągu.
- [x] 2026-12-18 E11. Scena 9: awaria w mieszkaniu, telefon do Hauswart.
- [x] 2026-12-18 E12. Scena 10: impreza, żarty, slang, umawianie się.
- [x] 2026-12-18 E13. Scena 11: sąsiad (konsekwencje wcześniejszych wyborów z sceny 2 i 9).
- [x] 2026-12-18 E14. Scena 12: koniec semestru, pożegnanie, plany.
- [x] 2026-12-18 E15. Słowa ze sceny trafiają do talii „Historia”, powtórki od następnego dnia.
- [x] 2026-12-18 E16. Mapa odcinków (ekran z listą scen, zrobione/zablokowane, skrót wyborów „sąsiad: przyjazny”).
- [x] 2026-12-18 E17. Drugi sezon: sceny z wybranych realnych sytuacji, które użytkownik wpisze po przyjeździe (zostaw formularz „co Cię dziś zaskoczyło w rozmowie”; dane do przyszłych scen).

### F. Słuchanie

- [x] 2026-12-18 F1. Dyktando zdań: odtwarzane wolno i normalnie, wpisujesz, porównanie słowo po słowie.
- [x] 2026-12-18 F2. Tryb słuchawek: pętla polski → pauza → niemiecki ×2, Media Session API (sterowanie z ekranu blokady), działa przy wygaszonym ekranie; na iOS komunikat, jeśli przerywa.
- [x] 2026-12-18 F3. Wybór głosu niemieckiego z listy dostępnych (ustawienia), zapamiętany.
- [x] 2026-12-18 F4. Słuchanie dialogów z ukrytym tekstem i pytaniami „o czym była rozmowa” (3 pytania wielokrotnego wyboru na dialog).
- [x] 2026-12-18 F5. Liczby, godziny i ceny ze słuchu w szybkim tempie (już są liczby; dodać godziny „Viertel nach…”, daty, numery telefonów).
- [x] 2026-12-18 F6. Szybkość mowy rosnąca automatycznie, gdy odpowiedzi są dobre.

### G. Mówienie

- [x] 2026-12-18 G1. Ocena wymowy w procentach przez rozpoznawanie mowy i `diff`, niezrozumiane słowa na czerwono.
- [x] 2026-12-18 G2. Historia procentów wymowy w Wynikach.
- [x] 2026-12-18 G3. Monolog 60 s: temat dnia, nagranie, odsłuchanie, zapis w IndexedDB; porównanie z nagraniem sprzed tygodnia na ten sam temat.
- [x] 2026-12-18 G4. Shadowing: zdanie odtwarzane, potem Twoje nagranie, oba do odsłuchania jedno po drugim.
- [x] 2026-12-18 G5. Tryb „odpowiedz na pytanie”: apka zadaje pytanie głosem (np. „Was hast du am Wochenende gemacht?”), odpowiadasz głosem, transkrypcja + kopiuj do Claude’a do oceny.
- [x] 2026-12-18 G6. 50 pytań do small talku w `data/questions.js` (dla G5).

### H. Wciąganie (dla dorosłych)

- [ ] ~~H1.~~ (rezygnacja) Liga tygodniowa: Talstation, Mittelstation, Bergstation, Gipfel. Próg awansu względem własnej średniej z 4 tygodni; w poniedziałek awans lub spadek.
- [ ] ~~H2.~~ (rezygnacja) „Do awansu brakuje X pkt” w linii stanu, w niedzielę wieczorem przypomnienie przy otwarciu.
- [x] 2026-12-18 H3. Podsumowanie tygodnia: w niedzielę ekran z liczbami tygodnia i różnicą do poprzedniego, wybór jednego celu na kolejny tydzień.
- [x] 2026-12-18 H4. Test dnia mieszany: 4 rozpoznania, 4 rodzajniki, 2 wpisywania, 2 ze słuchu. Numer testu w udostępnianym wyniku.
- [x] 2026-12-18 H5. Bilans meczów między profilami (Pojedynek, Łączenie) widoczny w Wynikach.
- [x] 2026-12-18 H6. Wyzwanie: wynik w Sprincie lub Przetrwaniu wysłany drugiemu profilowi, widoczny u niego na starcie.
- [x] 2026-12-18 H7. Prognoza: „przy obecnym tempie 500 słówek utrwalonych osiągniesz około 14.01”.
- [x] 2026-12-18 H8. Mapa cieplna roku (jak na GitHubie) w Wynikach.
- [x] 2026-12-18 H9. Rekordy osobiste z datą i powiadomieniem przy pobiciu („Najlepszy tydzień od 3 tygodni”).
- [x] 2026-12-18 H10. Tryb „ostatnia szansa”: po 21:00 bez celu przycisk startuje 5-minutową sesję dokładnie na brakującą liczbę odpowiedzi.

### I. Gry

- [x] 2026-12-18 I1. Wyścig zdań (1v1, podzielony ekran): te same klocki, kto pierwszy ułoży zdanie.
- [x] 2026-12-18 I2. Tabu po niemiecku (grupa): słowo i 3 zakazane, 60 s, punkty dla drużyn. Dane: 150 kart w `data/tabu.js`.
- [x] 2026-12-18 I3. Słowo na czole (grupa): telefon przy czole, przechylenie = zgadnięte lub pominięte (DeviceOrientation, zgoda na iOS).
- [x] 2026-12-18 I4. Liczby ze słuchu 1v1: kto pierwszy wybierze usłyszaną cenę lub godzinę.
- [x] 2026-12-18 I5. Wisielec na rodzajnikach i liczbie mnogiej (solo).
- [x] 2026-12-18 I6. Kategorie (grupa, jak „państwa-miasta”): litera + 5 kategorii po niemiecku, 90 s, wspólne sprawdzanie.
- [x] 2026-12-18 I7. Kto to powiedział: zdanie z dialogu, wybierz sytuację (sklep, lekarz, bar).
- [x] 2026-12-18 I8. Pary na czas w wersji 1v1 na podzielonym ekranie (każdy swoje 6 par).
- [x] 2026-12-18 I9. Turniej: kilka gier pod rząd, sumaryczna tabela dla grupy.
- [x] 2026-12-18 I10. Historia meczów i rekordy każdej gry w Wynikach.

### J. Wygląd i wrażenie

- [x] 2026-12-18 J1. Jedna skala odstępów (4/8/12/16/24) i typografii (3 rozmiary tekstu, 2 nagłówków) w zmiennych CSS; przepnij istniejące style.
- [x] 2026-12-18 J2. Kolory: granat i jeden pomarańczowy akcent, zielony i czerwony tylko do ocen. Sprawdź oba motywy.
- [x] 2026-12-18 J3. Nagłówki sekcji z cienką linią gór w SVG (jak w hero), żadnych postaci.
- [x] 2026-12-18 J4. Liczniki punktów „odliczają” do nowej wartości (300 ms), pasek celu wypełnia się płynnie, przy domknięciu krótki błysk akcentu.
- [x] 2026-12-18 J5. Brak skoków układu przy przejściach; szkielety zamiast pustych ekranów.
- [x] 2026-12-18 J6. Ikona apki i ekran powitalny PWA w wysokiej jakości (maskable icon), kolor paska systemowego zgodny z motywem.
- [x] 2026-12-18 J7. Dostępność: kontrast min. 4.5:1, widoczny focus, etykiety przycisków. Gotowe: Lighthouse Accessibility ≥ 95.
- [x] 2026-12-18 J8. Lighthouse Performance ≥ 90 na mobile; dane słówek ładowane leniwie, jeśli trzeba.

### K. Treść (w tle, po trochu)

- [x] 2026-12-18 K1. Oznacz 300 słówek „rdzeniowych” (`core:true`), idą jako pierwsze w nowych.
- [x] 2026-12-18 K2. Dopisz realia Liechtensteinu do dialogów i rozmówek: CHF, Coop, Migros, LIEmobil, Malbun, Uni Liechtenstein, Vaduz, Schaan, Feldkirch.
- [x] 2026-12-18 K3. Talia „Uczelnia” (Vorlesung, Prüfung, Anmeldung, Semesterticket itd.), 80 słówek.
- [x] 2026-12-18 K4. Talia „Mieszkanie i administracja” (Gemeinde, Anmeldung, Aufenthaltsbewilligung, Nebenkosten), 80 słówek.
- [x] 2026-12-18 K5. Talia „Narty i góry” rozszerzona o język ze stoku i schronisk, 60 słówek.
- [x] 2026-12-18 K6. Talia „Media i internet” (do opowiadania o swoim kanale), 60 słówek.
- [x] 2026-12-18 K7. 100 nowych zdań do tłumaczeń poziomu B2 (opinie, hipotezy, Konjunktiv II w rozmowie).
- [x] 2026-12-18 K8. Schwiizerdütsch: 100 najczęstszych wyrażeń z wymową opisową; uczciwa notka, że głos TTS nie wymówi dialektu.
- [x] 2026-12-18 K9. Przycisk „zgłoś błąd” przy zdaniach: kopiuje zdanie z prośbą do Claude’a o sprawdzenie. Lista zgłoszonych w ustawieniach.
- [x] 2026-12-18 K10. Kolokacje: 150 par „czasownik + rzeczownik” (eine Entscheidung treffen) jako osobna talia i ćwiczenie łączenia.
- [x] 2026-12-18 K11. Wypełniacze rozmowy (also, halt, eben, genau, na ja) z przykładami użycia i ćwiczeniem „wstaw naturalnie”.
- [ ] K12. Przegląd całej treści przez osobny przebieg z prośbą o poprawki (partiami po 200 słówek), zmiany oznaczone w commitach.
  Opis (do akceptacji): Przejrzenie wszystkich słówek i zdań partiami po 200 i poprawienie błędów; każda partia osobno, żeby dało się cofnąć.

### L. Życie na miejscu (przydatne od lutego)

- [x] 2026-12-18 L1. Misje z życia: 30 zadań („zamów kawę po niemiecku”, „zapytaj o drogę”, „pogadaj 5 min z sąsiadem”), 3 na tydzień, odhaczasz sam, punkty rankingu. Przed 1.02 widoczne jako zablokowane.
- [x] 2026-12-18 L2. Notatnik „usłyszałem dziś”: szybkie dodanie słowa lub zdania z kontekstem (gdzie, od kogo), od razu do moich słówek.
- [x] 2026-12-18 L3. Tryb „przed rozmową”: wybierasz sytuację (urząd, lekarz, Hauswart), dostajesz 10 zwrotów do przejrzenia w 2 minuty.
- [x] 2026-12-18 L4. Ściąga offline na ekranie blokady: najważniejsze zwroty jako duży tekst do pokazania rozmówcy (już jest „pokaż rozmówcy”; uporządkować w jedno miejsce).
- [x] 2026-12-18 L5. Dziennik: jedno zdanie dziennie po niemiecku o tym, co się wydarzyło, z przyciskiem do oceny przez Claude’a. Historia w Wynikach.

### M. Kopie i dane

- [ ] ~~M1.~~ (rezygnacja 2027-01-02: postępy łączy chmura) Cotygodniowa kopia.
- [x] 2027-01-02 M2. Kopia przez link: postępy skompresowane do tekstu (gzip + base64) do skopiowania i wklejenia na drugim urządzeniu.
  Zrobione w `js/kopia.js`.
  Opis (do akceptacji): Przycisk „Kopiuj postępy” daje długi tekst, na drugim telefonie pole „Wklej”. Przed nadpisaniem pytanie i liczba słówek po obu stronach. Przy chmurze mało potrzebne; propozycja: zrezygnować.
- [x] 2026-12-19 M3. Eksport moich słówek do CSV (do Anki lub Quizletu).
- [x] 2027-01-02 M4. Statystyka miejsca w `localStorage` i ostrzeżenie przed zapełnieniem.
  Opis (do akceptacji): W Ustawieniach przy kopii: ile miejsca zajęte; ostrzeżenie od ok. 80%. Dziś apka ostrzega dopiero, gdy zapis się nie uda.

### N. Chmura (tylko jeśli użytkownik założy projekt)

Wymaga darmowego projektu w Firebase (Auth + Firestore) albo Supabase i podania konfiguracji przez użytkownika. Bez tego wszystko ma działać lokalnie.

- [x] N1. Synchronizacja `S` między urządzeniami (Supabase, wspólny kod zamiast e-maila, łączenie zmian zamiast „ostatni wygrywa”): `js/chmura.js`, `docs/supabase.sql`.
- [x] 2027-01-02 N2. Pojedynek na dwóch telefonach: pokój z 4-znakowym kodem (jest w „Razem”).
- [x] 2027-01-02 N3. Wspólna liga z innymi osobami z Erasmusa.
  Opis (do akceptacji): Wspólna tabela tygodnia ze znajomymi. Uwaga: ligi (H1, H2) zostały odrzucone 18.12. Propozycja: sama lista punktów znajomych, bez awansów. Pytanie: czy w ogóle?
  Zrobione w apce: lista punktów z tygodnia w Wynikach, bez lig; czeka na wdrożenie na serwerze (`docs/supabase-v2.sql`).
- [x] 2027-01-02 N4. Powiadomienia push o serii (FCM; iPhone tylko z apki dodanej do ekranu głównego).
  Opis (do akceptacji): Przypomnienie o serii, gdy apka jest zamknięta. Dziś działa tylko przy otwartej. Wymaga wysyłki z serwera (Supabase), na iPhonie tylko z ekranu głównego. Pytanie: o której i jak często?
  Zrobione w apce: wyłącznik i godzina w Ustawieniach (domyślnie wyłączone, 19:00); czeka na wdrożenie na serwerze (`docs/supabase-v2.sql`, funkcja `bergdeutsch-push`, harmonogram).

---

## Zasady pracy dla wykonawcy

1. Jedno zadanie = jeden commit z opisem po polsku. Push po każdym etapie.
2. Przed commitem: `python3 tests/run.py` bez błędów. Nowa funkcja = nowy scenariusz testu.
3. Każda zmiana plików: podbij `V` w `sw.js` i dopisz nowe pliki do `FILES`.
4. Nie psuj zapisanych postępów: zmiana struktury `S` tylko przez `migrate`. Przetestuj na kopii starego zapisu.
5. Bez nowych zależności i bez builda. Zwykły JS, działa z GitHub Pages i offline.
6. Teksty w apce po polsku, krótko, bez emotek-nagród, bez wykrzyknikowego entuzjazmu.
7. Po każdym etapie zrzuty ekranu 390×844 (jasny i ciemny motyw) i obejrzenie ich przed pushem.
8. Jeśli coś w planie okaże się złym pomysłem w praktyce, zrób prostszą wersję i dopisz notatkę w sekcji „Odstępstwa” na dole.

## Testy na telefonie (ręcznie, przez użytkownika)
- Instalacja na ekranie głównym, działanie offline.
- Wibracje, dźwięk, mikrofon, mowa niemiecka.
- Pojedynek: dwa palce jednocześnie.
- Słuchanie przy wygaszonym ekranie.
- Przypomnienie w kalendarzu.

## Odstępstwa

- Poza planem (życzenie właściciela 2026-12-18): zakładka „Gramatyka” z kompendium (`data/kompendium.js`) w dolnym menu oraz jaśniejszy wygląd. Motyw domyślny to teraz jasny; „jak w systemie” i „ciemny” są w ustawieniach.
- J5: szkielety ekranów niepotrzebne, bo cała treść jest w plikach i rysuje się od razu.
- K12 (przegląd całej treści osobnym przebiegiem): niezrobione. Nowa treść z sekcji K i kompendium też czeka na taki przegląd.

- H1, H2 (ligi tygodniowe i „brakuje do awansu”): pominięte na życzenie właściciela (2026-12-18). Z apki korzysta kilka osób, więc ligi nie mają sensu.
- B1–B3 i B6 oraz B4–B5 trafiły do wspólnych commitów, bo dotyczą tych samych plików.
- Od 2026-12-17 są testy w `tests/`: `python3 tests/run.py` i `node tests/content.js`.
- E17: jest formularz na notatki; same sceny drugiego sezonu powstaną z notatek po przyjeździe.

## R. Przegląd z 2026-12-24

Zrobione od razu: polski w polu dodawania, pary i zestawy bez wybierania separatora, limit tłumacza, synonimy, umlauty i końcówki w ocenie, własne słówka pierwsze w nowych, bez podwójnych w „Moich”.

Słówka:
- [x] 2026-12-24 Wspólny słownik (zastąpiony przez `js/wspolne.js`, zadanie S5): każde sprawdzone słowo z synonimami i zdaniem zostaje w bazie dla wszystkich.
- [x] 2027-01-02 R1. Zdanie przykładowe: krótkie zdania z de.wiktionary już się dopisują, gdy są. Zostaje: sprawdzić na 30 słowach, czy są codzienne, i dodać tłumaczenie zdania.
  Opis (do akceptacji): Przy własnym słówku krótkie, codzienne zdanie z polskim tłumaczeniem pod spodem. Gdy dobrego brak, słówko zostaje bez zdania.
- [x] 2027-01-02 R2. Udostępnianie do apki: `share_target` w manifeście (Android), zaznaczone słowo z innej apki trafia do `#/dodaj/słowo`. Na iPhonie skrót otwierający ten sam adres.
  Opis (do akceptacji): Zaznaczasz słowo w innej apce, „Udostępnij”, Bergdeutsch otwiera Dodaj z tym słowem (Android). Na iPhonie potrzebny Skrót do jednorazowego dodania.
  Zrobione w apce: Android przez `share_target` działa od razu; iPhone przez Skrót i skrzynkę słówek czeka na wdrożenie na serwerze (`docs/supabase-v2.sql`).
- [x] 2026-12-24 R3. Dyktowanie słówek w polu dodawania (mikrofon, niemiecki), z wyłącznikiem.
- [x] 2027-01-02 R4. Podgląd wklejonego zestawu przed zapisem: tabela par, możliwość odznaczenia.
  Opis (do akceptacji): Po wklejeniu listy tabela „niemiecki, polski” z ptaszkami; można odznaczyć i poprawić, dopiero potem „Dodaj”.
- [x] 2026-12-24 R5. „edytuj” w „Moich” używa okienek `prompt`; ma być ta sama edycja w miejscu co na ekranie Dodaj.
- [x] 2026-12-24 R6. Zaznaczanie wielu słówek: przenieś do folderu, usuń.

Układ i wygląd:
- [x] 2026-12-24 R7. Niższy nagłówek na podstronach: tytuł i góry zajmują ok. 220–270 px z 844, treść zaczyna się za nisko. Pełna scena tylko na starcie i w zakładkach.
- [x] 2026-12-24 R8. Start: „Test dnia” jest dwa razy (linia stanu i kafel).
- [x] 2026-12-24 R9. Słówka: „Dodaj” na górze ekranu, obok Powtórek; dziś trzeba wejść w Moje albo w osobny kafel.
- [x] 2026-12-24 R10. Jeden wzór listy: Dialogi i Artykuły mają wiersze po 80 px bez ikon, reszta list ma ikony i podpis.
- [x] R11. Wysokość kafli w Ucz się i Mów: 7 i 11 kafli to ponad ekran. Lista jak na komputerze zmieści wszystko. (2026-12-25)
- [x] 2026-12-24 R12. Małe cele dotykowe: „zmień” na starcie (18 px), linia o teście (24 px), „Ćwicz zdania” i „Mój zestaw” (32 px).

Nauka:
- [x] 2026-12-24 R13. Wyłącznik zadań ze słuchu i mówienia (życzenie właściciela), także w treningu dnia.
- [x] 2026-12-24 R14. Zaległość: 174 powtórki na starcie zniechęcają; pokazywać porcję („20 z 174”).
- [ ] R15. Rozmowa na dwa telefony z różnymi informacjami (życzenie właściciela).
  Opis (do akceptacji): Dwie osoby, dwa telefony, każda widzi inne informacje (np. godziny i ceny) i muszą się dogadać po niemiecku. Na start kilka scen: umawianie, dworzec, mieszkanie. Pytanie: rozmowa na głos czy pisana?
- [x] 2026-12-24 R16. Osiem powtórzonych słówek między taliami (`node tests/content.js`).

## S. Słownik w apce (projekt i pomiary: docs/SLOWNIK.md, plan wdrożenia: docs/PLAN-SLOWNIK.md)

- [x] 2026-12-24 S1. `[opus]` `tools/slownik/`: budowa paczki `data/slownik/` z FreeDict, german-nouns i OpenThesaurus; ranking znaczeń, potwierdzone synonimy, formy → lematy, licencje. Paczka ma 1,5 MB po kompresji (z polskim indeksem i formami).
- [x] 2026-12-24 S2. `[opus]` `tests/slownik.json` (ok. 200 przypadków) i wynik w `tests/run.py`. Robić razem z S1, przed zmianą apki.
- [x] 2026-12-24 S3. `[opus]` `js/slownik.js`: najpierw paczka, sieć tylko przy braku; słówko pamięta wybrane znaczenie; mała litera nie przesądza o czasowniku (reihen → die Reihe).
- [x] 2026-12-24 S4. `[sonnet high]` Podpowiedzi w trakcie pisania, w obu językach, dotknięcie dodaje.
- [x] 2026-12-24 S5. `[opus]` Supabase: wspólne uzupełnienia i lista braków zamiast pamięci zapytań (tabele są gotowe).
- [x] 2026-12-24 S6. `[sonnet high]` Zdania: najpierw z treści apki, z tłumaczeniem i nagraniem.
- [ ] S7. `[opus]` Uzupełnienie: zrzut pl.wiktionary i lista z `slownik_braki`; partia 3000 najczęstszych słów ze zdaniem i opisem znaczenia, przejrzana.
  Opis (do akceptacji): Lepsze tłumaczenia i zdania dla najczęstszych słów oraz uzupełnienie tych, których szukaliście i nie było.
  Zrobione z tego: przejrzane 3800 częstych haseł, ok. 600 brakujących niemieckich słów (`tools/slownik/braki.txt`), ok. 200 polskich, nazwy własne nie wygrywają ze słowami pospolitymi. Zostało: zrzut pl.wiktionary, `slownik_braki`, zdania. Zestawy testowe były oglądane przy poprawkach, więc ich 97–99% jest zawyżone; losowe 120 słów z 24.12.2026 dało ok. 90% dobrych pierwszych odpowiedzi.

## O. Niemiecki biznesowy i egzaminy SGH

- [x] 2026-12-18 O1. Zakładka „SGH i biznes”: licencjat i magisterka, struktura według zasad CNJO 2025/26.
- [x] 2026-12-18 O2. Część pisemna: słuchanie, luki, streszczenie, pisma, próbny egzamin z zegarem.
- [x] 2026-12-18 O3. Część ustna: autoprezentacja, 11 tematów, tekst prasowy, tłumaczenie.
- [x] 2026-12-18 O4. Powtórka do magisterki: słówka, zdania z lukami, czasowniki, tabele, pisma, wczytywanie tekstów z pliku.
- Zasada właściciela: część Biznesowa jest czysto gospodarcza, w stylu SGH, bez gór, Liechtensteinu i wyjazdu. Nowych tekstów biznesowych nie generować, dopóki nie przyśle wzorów. Teksty ogólne idą do Artykułów (`data/artykuly.js`).
- [ ] O7. Więcej luk w tekście: dopiero gdy właściciel doda słówka biznesowe (tryb Biznesowy → Dodaj słówka). Luki budować na tych słówkach (`b` w `data/shared/materialy.json`).
  Opis (do akceptacji): Czeka na Twoje słówka biznesowe; z nich powstaną luki.
- [ ] O5. Poprawki po szczegółach egzaminu od właściciela.
  Opis (do akceptacji): Czeka na szczegóły egzaminu od Ciebie.
- [ ] O6. Dłuższe teksty, jak na egzaminie (luki ok. 300–400 słów, artykuły ok. 500).
  Opis (do akceptacji): Dłuższe teksty jak na egzaminie. Czeka na wzory (nowych tekstów biznesowych nie generuję bez nich).

Teksty prasowe z pliku powtórki nie są w repo (jest publiczne); wczytuje się je lokalnie w aplikacji.
Nowe materiały: kolejne obiekty w `data/exam.js`.

## T. Po przeglądzie 24.12.2026 (wieczór)

- [x] 2027-01-02 T1. Szyk zdania: przyjmować inne poprawne kolejności (okolicznik na początku, przestawione okoliczniki), dziś zalicza tylko zapisane warianty.
  Opis (do akceptacji): Od v156: zdania z „das” i z „in + kraj” na początku. Zostaje: inne okoliczniki na początku (np. „Am Bahnhof…”), dwa okoliczniki, zdania złożone. Propozycja: dopisywać warianty ręcznie do częstych zdań zamiast zgadywać regułą.
- [x] 2026-12-31 T2. Symulacje: rozwidlenia, czyli odpowiedź zmienia dalszą rozmowę; więcej wymian.
- [x] 2027-01-02 T3. Zbuduj zdanie: ocena gramatyki, dziś apka sprawdza tylko obecność słów.
  Opis (do akceptacji): W „Zbuduj zdanie” sprawdzać szyk czasownika i końcówki, nie tylko obecność słów. Reguły złapią część błędów; apka powinna mówić „wygląda dobrze”, a nie „poprawne”.
- [x] T4. Rozmówki: ikony tematów jak na innych listach. (2026-12-25: Rozmówki są częścią Sytuacji)
- [x] 2027-01-02 T5. Test `chmura_dwa_urzadzenia` czasem nie przechodzi przy pełnym przebiegu (wyścig w teście).
  Opis (do akceptacji): Naprawa testu; w apce nic się nie zmienia.
- [x] 2027-01-02 T6. Test `razem_pojedynek` czasem (ok. 1 na 4) próbuje przy zamykaniu karty połączyć się z prawdziwym Supabase; zapora to blokuje, ale scenariusz wtedy nie przechodzi.
  Opis (do akceptacji): Naprawa testu; w apce nic się nie zmienia.

## U. Słówka od nowa (2026-12-29, z uwagami właściciela)

- [x] 2026-12-29 U1. `[sonnet high]` Kafelek „Nowe słówka” na starcie zamiast Gier.
- [x] 2026-12-29 U2. `[sonnet high]` Formy pytań do włączania osobno.
- [x] 2026-12-29 U3. `[sonnet high]` Arkusz „Jak się uczyć”, także „Bez dźwięku” (życzenie właściciela).
- [x] 2026-12-29 U4. `[sonnet high]` Tryb wieczorny: zwykłe fiszki bez końca, oceny i cel dnia normalnie, bez timerów i odkładania na później.
- [x] 2026-12-29 U5. `[sonnet medium]` Zamiast zmiany przesuwania (właściciel: nie): cofanie w stałym miejscu nagłówka.
- [x] 2026-12-29 U6. `[sonnet medium]` „Jeszcze 5” i skojarzenia po 3. pomyłce z rzędu; bez liczby powtórek na jutro.
- [x] 2026-12-29 U7. Tłumaczenia odchudzone (życzenie właściciela): jeden rząd przycisków pod polem, wynik bez powtórzeń, rzadkie opcje w menu „…”.
- [ ] ~~U8.~~ (rezygnacja 2027-01-02) Tryby w „Przetrwaniu”.
- [ ] 2027-01-02 U9. `[opus]` Wybór materiału w grach (właściciel): zamiast „codzienne / biznesowe / wszystko” wybór folderu fiszek albo kategorii słów, tak samo i spójnie we wszystkich grach; przemyśleć układ ekranu startowego gry.
