# Mapa kodu Bergdeutsch

Czysty HTML + CSS + JS, bez budowania. Hostowane z gałęzi `main` na GitHub Pages (merge = publikacja).
Nie czytaj tego pliku w całości: `python3 tools/where.py słowo` wypisze pasujące wiersze tabeli, znaczniki `@@` i funkcje, a `where.py --kod @@NAZWA` sam fragment kodu.

## Jak to działa
- Zasady działania (powtórki, ocenianie, punkty, chmura, gry) opisuje `docs/MECHANIZMY.md`; aktualizuj go razem z kodem.
- `index.html` ładuje skrypty po kolei (kolejność ma znaczenie), `js/boot.js` na końcu robi pierwszy render.
- Trasy (`#/nazwa/arg1/arg2`) → `ROUTES` w `js/plan.js`; wiele plików dopisuje własne `ROUTES.xxx=` (grep `ROUTES\.` i `Object.assign(ROUTES`). Ostatnie przypisanie wygrywa (np. `gramatyka` jest nadpisywane w kompendium, cwicz, zestaw).
- Stan profilu: globalne `S` (`js/core.js`, `save()`), localStorage `bergdeutsch.<profil>`. Profile: `js/profile.js`.
- Widoki piszą HTML do `view.innerHTML`, pomocniki: `$`, `$$`, `esc`, `head()`, `tile()`, `say()`, `tap()` (`js/app.js`, `js/core.js`).
- Dane (słówka, zdania, dialogi, gramatyka) leżą w `data/*.js` jako teksty z separatorem `|` (słówka: `de|pl|przykład`). Wczytują się jako globalne zmienne.
- Service worker `sw.js`: lista `FILES` + numer wersji `V`. Przy każdej zmianie plików podbij `V`, a nowy plik dopisz do `FILES` i do `index.html`.

## Gdzie czego szukać
| Co | Plik / znacznik |
|---|---|
| Słuchanka z kimś | `js/razem-sluch.js` `@@RAZEM-SLUCH`, wybór „Sam / Z kimś” w `js/radio.js` |
| Rozmowy z rozwidleniami | `js/rozmowa.js` `@@ROZMOWA`, `data/rozmowy.js` |
| Rozmiary po rozwinięciu i w okienkach | `css/11-ukryte.css` `@@CSS-UKRYTE`, `@@CSS-OKIENKA` |
| Wymiary i wzorce z przeglądu (pola, przyciski, arkusz, pasek) | `css/8-dodatki.css` `@@CSS-WYMIARY`, `@@CSS-MENU…`, `@@MENU-ARKUSZ` (`js/arkusz.js`) |
| Końcówki rodzajników, „jeszcze minutka”, pary synonimów, prognoza i pasmo wiedzy | `js/dodatki.js` `@@KONCOWKI`, `@@MINUTKA`, `@@PARY-SLOW`, `@@PROGNOZA`, `@@PASMO` |
| Tempa nauki, liczba graczy w grach, wzorce błędów, szukanie, skróty | `js/dodatki2.js` `@@ZESTAWY-TEMPA`, `@@GRY-ILU` |
| Lista słówek w talii: zasłanianie kolumny, gęste wiersze, od najsłabszych | `js/dodatki3.js` `@@LISTA`, `css/8-dodatki.css` `@@CSS-LISTA` |
| Nowe słówka piątkami; dyktando z dwiema lukami | `js/views/fiszki.js` `@@PIATKI`, `js/audio.js` `@@DYKTANDO-LUKI` |
| Mówienie: zwroty, podsumowanie, trzy rundy; zestaw egzaminacyjny (SGH) | `js/mowienie.js` `@@MOWIENIE-ZWROTY`, `css/8-dodatki.css` `@@CSS-ZWROTY`, `js/biznes-start.js` `@@ZESTAW-EGZAMINU` |
| Ekran Dodaj: słowa z wklejonego tekstu, ostatnio sprawdzane | `js/dodatki4.js` `@@Z-TEKSTU`, `@@SPRAWDZANE`, `css/8-dodatki.css` `@@CSS-SPRAWDZANE` |
| Router, tabela tras | `js/plan.js` `@@ROUTER` |
| Stan, zapis, SRS (`rate`, `dueWords`, `allWords`) | `js/core.js` `@@STATE` |
| Mowa (głos przeglądarki + nagrania `audio/v`) | `js/mowa.js` `@@SPEECH` (`say1`, `speak`, `isWord`) |
| Porównanie odpowiedzi (tokeny, diff) | `js/porownanie.js` `@@DIFF`, `js/exercise.js` `@@JUDGE` |
| Panel wyniku „Dobrze / Nie tym razem” | `js/exercise.js` `@@FEEDBACK-PANEL` |
| Wzorzec po błędzie (brak słowa, szyk, końcówka) | `js/porownanie.js` `@@DIFF`, `js/exercise.js` `modelHTML`, `css/4-cwiczenia-listy.css` `@@CSS-DIFF` |
| Zwarty nagłówek ćwiczeń (wróć, pasek, „3 z 10”, menu „…”) | `js/exercise.js` `@@EX-HEADER`, `css/4-cwiczenia-listy.css` `@@CSS-EXERCISE` |
| Lista talii w Słówkach, grupy talii (`grupa` w `addDeck`) | `js/views/words.js` `@@DECK-LIST`, `css/4-cwiczenia-listy.css` `@@CSS-DECKS` |
| Zwijane sekcje Ustawień (karty dokładane z różnych plików przez `render:settings`) | `js/views/settings.js` `@@SETTINGS-GROUPS`, `css/4-cwiczenia-listy.css` `@@CSS-SETTINGS` |
| Rozmiar tekstu (normalny, większy, duży) | `js/plan.js` `applyTheme`, `css/4-cwiczenia-listy.css` `@@CSS-TEXT-SIZE` |
| Skróty klawiszowe, strzałki | `js/app.js` `@@KEYS-HANDLER`, `@@KEYS-ARROWS` |
| Arkusz „Jak się uczyć” (formy, dźwięk, kierunek) | `js/jak-sie-uczyc.js` `@@JAK-SIE-UCZYC`, `css/10-slowka.css` `@@CSS-JAK` |
| Tryb wieczorny (`#/wieczor`) | `js/wieczor.js` `@@WIECZOR`, `@@CSS-WIECZOR` |
| Własne skojarzenia do słówek | `js/skojarzenia.js` `@@SKOJARZENIA` |
| Fiszki (Nie wiem / Trudne / Wiem, pisanie) | `js/views/fiszki.js` `@@FLASHCARDS` |
| Forma pytania na fiszce według tego, co już się udało (wybór z czterech, luka, fiszka, pisanie, całe zdanie) | `js/formy.js` `@@FORMA-PYTANIA`, ekrany `js/views/fiszki.js` `@@FORMA-EKRAN` |
| Czytanie fiszek na głos (przód i tył, przełącznik „czytaj na głos”) | `js/views/fiszki.js` `@@FLASHCARDS-AUDIO` |
| Rundy po 10 fiszek, pytanie o powtórkę nieumianych | `js/views/fiszki.js` `@@FLASH-ROUNDS` |
| Przerwane fiszki wracają na tej samej karcie | `js/fiszki-stan.js` `@@FISZKI-STAN` |
| Podpowiedź niemieckiej klawiatury na telefonie, ukrywanie paska z umlautami | `js/klawiatura.js` `@@KEYBOARD`, pasek w `js/exercise.js` |
| Słówka codzienne (owoce, pieczywo, kolory, drobiazgi) i z wiadomości | `data/vocab10.js` `@@SLOWKA-CODZIENNE` |
| Radio: audycje Deutschlandfunk, lista z API Apple Podcasts (numery w `KANALY`) | `js/radio.js` `@@RADIO` |
| Znak zapytania przy potencjalnych egzaminach (skąd ta lista) | `js/radio.js` `@@CZEMU`, `css/7-gramatyka-listy.css` `@@CSS-CZEMU` |
| Gramatyka: płaski układ, ćwiczenia nad tekstem działu | `css/7-gramatyka-listy.css` `@@CSS-GRAM`, `js/kompendium.js` `@@GRAM-HEAD`, `@@GRAM-CWICZENIA` |
| Kolejność działów gramatyki (od najtrudniejszych), dawne krótkie lekcje w działach („W skrócie”, sprawdzian) | `js/kompendium.js` `@@GRAM-KOLEJNOSC`, `@@GRAM-LEKCJE`, treść `data/grammar.js` |
| Arkusz od dołu nad ekranem (`arkusz()`) | `js/arkusz.js` `@@ARKUSZ`, `css/7-gramatyka-listy.css` `@@CSS-ARKUSZ` |
| Szybkie dodawanie słówka z „+” | `js/dodaj.js` `@@SZYBKO` |
| Nowy folder, zmiana nazwy i koloru; dokładanie słówek z „Moich” do folderu | `js/foldery.js` `@@NOWY-FOLDER`, `@@Z-MOICH` |
| Cel dnia: kółko wokół inicjału, szczegóły po dotknięciu | `js/app.js` `@@KOLKO`, `js/nav.js`, `css/7-gramatyka-listy.css` `@@CSS-KOLKO` |
| Wykres „słówka w głowie” (`S.glowa`, `S.glowaCel`) | `js/wyniki.js` `@@GLOWA`, `css/8-dodatki.css` `@@CSS-GLOWA` |
| Powrót na listę w to samo miejsce (`SLAD`) | `js/plan.js` `@@POWROT` |
| Błędy w gramatyce: zadania do poprawy na początek, „Tu mylisz się najczęściej” | `js/kompendium.js` `@@GRAM-BLEDY` (`gramWynik`), `js/dzial.js` `build`, `js/przymiotniki.js` |
| Błędy do powtórzenia po rundzie, niedokończona runda czeka, samo przejście dalej, „Nie wiem” przy pustym polu | `js/more.js` `@@POPRAWKA`, `@@OD-RAZU` (`S.odrazu`), `@@NIE-WIEM` |
| Niedokończona seria tłumaczeń (powrót do tego samego zdania) | `js/views/translate.js` `@@SERIA`, ćwiczenia `SERIE` w `js/more.js` |
| Lupa: apka, słownik, zdania | `js/szukaj.js` `@@SZUKAJ` |
| Szukanie bez polskich ogonków | `js/paczka.js` `@@BEZ-OGONKOW`, `fold` w `js/core.js` |
| Karty przy dodawaniu: wybór znaczenia, literówka, złożenie, tłumaczenie do zatwierdzenia, „Dodaj mimo to” | `js/dodaj.js` `@@KARTY`, `js/slowo.js` `ask` |
| Pole do pisania i przyciski pod nim na telefonie (nie skaczą z klawiaturą) | `js/exercise.js` `@@POLE-I-PRZYCISKI`, `css/8-dodatki.css` `@@CSS-POLE` |
| Synonimy w oknie po dotknięciu słowa | `js/slowo.js` `@@SYNONIMY-OKNO` (`podobne`) |
| Inna poprawna kolejność zdania (`szyki`, `zSzykiem`) | `js/exercise.js` `@@SZYKI` |
| Pisanie, gdy kursor wypadł z pola | `js/exercise.js` `@@PISANIE` |
| Własne ułożenie działów gramatyki według trudności (`S.gKol`) | `js/kompendium.js` `@@GRAM-UKLAD`, `poziomy()` |
| Własne nagranie obok wzoru (wymowa; na telefonie osobny przycisk) | `js/audio.js` `@@ODSLUCH` |
| Gwiazdka przy słówku: dodaje do „Moich” i usuwa | `js/slownik.js` `@@GWIAZDKA` (`gwiazdkaSlowa`, `wMoich`) |
| Lista słówek, talie | `js/views/words.js` (`vSlowka`) |
| Tłumaczenia (zdania PL→DE) | `js/views/translate.js` `@@TRANSLATE-VIEW` |
| Start (ekran główny), górki i szlak do 1 lutego | `js/views/start.js` `@@HILLS` |
| Plan dnia jako szlak na starcie | `js/views/start.js` `@@SZLAK-DNIA`, `css/5-swit.css` `@@CSS-SZLAK-DNIA` |
| Fiszka na cały ekran, ocena „Trudne” | `js/views/fiszki.js` `@@FISZKA-EKRAN`, `rate` w `js/core.js`, `css/5-swit.css` `@@CSS-FISZKA` |
| Przykłady na spisie gramatyki | `js/kompendium.js` `@@GRAM-PRZYKLAD` |
| Gotowe tematy (talie) na osobnym ekranie | `js/views/words.js` `@@TEMATY`, wspólne dane `talie()` |
| Pora dnia i flaga na starcie, kropki na fiszce | `js/views/start.js` `pora`, `flaga`; `js/views/fiszki.js` `@@ZNASZ`; `css/7-gramatyka-listy.css` `@@CSS-PORA` |
| Trzy poziomy wyglądu: `lead()`, `tile()` | `js/app.js` `@@LEVELS`, `docs/WYGLAD.md` |
| Ikony list i kolor działu | `js/ikony.js` `@@ICONS`, `css/4-cwiczenia-listy.css` `@@CSS-ICONS` |
| Ekran ukończenia, lista błędów, „powtórz te” | `js/app.js` `@@DONE` |
| Wyniki, kalendarz, wykres rankingu | `js/wyniki.js` `@@RESULTS`, tydzień i rekordy w `js/habit.js` |
| Ustawienia, plan i cele | `js/views/settings.js` |
| Trening dnia (pasek 2/4, pomiń/wróć/zakończ) | `js/sesja.js` `@@SESSION` |
| Ćwiczenia z wyborem odpowiedzi | pętla `js/more.js` `@@QUIZ-RUNNER`, `@@CHOICE`; typy zadań (`EX`) i ekran `#/cwicz`: `js/zadania.js` `@@TYPY-ZADAN` |
| Uzupełnij zdania (luki) | `js/cwicz.js` |
| Dyktando, rozumienie, wymowa | `js/audio.js` |
| Niemiecki biznesowy, egzaminy SGH | `js/biznes.js`, dane `data/exam*.js`, `data/mgr*.js` |
| Pisma: informacje, zwroty w grupach, słówka, przykłady, zdania do tłumaczenia (Anfrage, Mängelrüge, odpowiedź) | `data/exam-pisma.js` `@@PISMA` |
| Losowanie przykładów w trybie Biznesowym | `js/biznes.js` `@@BIZ-RANDOM` (adres `biznes/lic/losuj`, `biznes/lic/luki/losuj`) |
| Tryb Biznesowy bez celu, serii i punktów | `js/core.js` `@@FREE-MODE` |
| Słowa z innych apek: skrzynka i Skrót na iPhonie, udostępnianie na Androidzie | `js/skrzynka.js` `@@SKRZYNKA`, `@@SHARE-TARGET`, `css/4-cwiczenia-listy.css` `@@CSS-SKROT`, baza `docs/supabase-v2.sql` |
| Punkty znajomych w Wynikach | `js/punkty.js` `@@PUNKTY-ZNAJOMYCH`, baza `docs/supabase-v2.sql` |
| Powiadomienie o serii (Web Push) | `js/push.js` `@@PUSH`, `sw.js`, `supabase/functions/bergdeutsch-push/index.ts`, `docs/supabase-v2.sql`, test `tests/push.mjs` |
| Kod ustawiany sam każdemu na opublikowanej stronie (tymczasowo) | `js/chmura.js` `@@AUTO-KOD` |
| Zerowanie profili tylko przez admina; usuwania nie ma | `js/profile.js` `@@ADMIN`, lista osób w `js/zgloszenia.js` |
| Foldery fiszek i słówka innych profili (talie `f:` i `p:`) | `js/foldery.js` `@@FOLDERS`; chipsy w `js/dodaj.js`, listy w `js/views/words.js` |
| Dawne wspólne słówka (dopisane do talii, migracja v9 w `js/core.js`) | `data/dodatkowe.js` |
| Małe kafelki zadań i strzałki do sąsiednich działów | `css/8-dodatki.css` `@@CSS-MALE-KAFELKI`, `@@CSS-GNAST`, `js/kompendium.js` `chapter` |
| Ulubione działy gramatyki (gwiazdka) | `js/kompendium.js` `@@GRAM-FAV` |
| Trening odmiany przymiotników (generator) | `js/przymiotniki.js` `@@ADJ-DRILL` |
| trzeci poziom „Całe zdanie” w ćwiczeniach z luką (dsw, zdanieZLuki, caleZdanie) | `js/more.js` @@CALE; własne renderery w `js/cwicz.js`, `js/zestaw.js`, `js/przymiotniki.js` |
| Powtórka z działu gramatyki (4 typy zadań) | `js/dzial.js` `@@CHAPTER-DRILL`, dane `data/zdania-gram.js`, `data/zdania-gram2.js`, `zdania-gram3.js`, `zdania-gram4.js` (`GRAMSENT`, `GRAMTRANS`) |
| Stosy słówek: codzienne, biznesowe, razem | `js/core.js` `@@PILES`, `data/biznes-talia.js` |
| Gramatyka: kompendium, kolory, zestawy | `js/kompendium.js`, `js/kolory.js`, `js/zestaw.js` |
| Slang, austriacki, szwajcarski | `js/regio.js`, `data/regio-*.js` |
| Gry (pary, pojedynek, bomba, tabu...) | `js/games.js`, `js/games2.js`, `js/game.js` (ranking, test dnia) |
| Słówka do gier (folder albo kategoria) i wspólny ekran startowy gry | `js/material.js` `@@MATERIAL` `@@MATERIAL-ARKUSZ` `@@EKRAN-GRY`, wygląd `css/9-razem.css` |
| Razem przez internet: pokoje, zaproszenia, pojedynek na słówka, zestaw zadań z wzajemną oceną | `js/razem.js` `@@RAZEM`, `js/razem-gra.js` `@@RAZEM-POJEDYNEK`, `js/razem-zestaw.js` `@@RAZEM-ZESTAW`, `css/9-razem.css`, baza `docs/supabase.sql` `@@POKOJE` |
| Egzamin testowy: samemu (`#/razem/SAM`) i zamiana na wspólny pokój | `js/razem.js` `@@SOLO`, ekrany `js/razem-zestaw.js` |
| Gry online: warianty pojedynku, kto pierwszy, bomba, kategorie, tabu | `js/razem-rodzaje.js` `@@RAZEM-RODZAJE`, `js/razem-kto.js` `@@RAZEM-KTO`, `js/razem-bomba.js` `@@RAZEM-BOMBA` `@@RAZEM-SKLAD`, `js/razem-kategorie.js` `@@RAZEM-KATEGORIE`, `js/razem-tabu.js` `@@RAZEM-TABU` |
| Rozmowa na dwa telefony | `js/razem-rozmowa.js` `@@RAZEM-ROZMOWA`, `js/razem-rozmowa-sceny.js` `@@ROZMOWA-SCENY` |
| „Sprawdź w grze” przy folderze i talii, „Rzuć wyzwanie” | `js/sprawdz.js` `@@SPRAWDZ`, `js/wyzwanie.js` `@@WYZWANIE`, gry `js/wyzwanie-gry.js` `@@PROBY` |
| Nawyki, seria, przypomnienia | `js/habit.js`, `js/streak.js` |
| Dodawanie / import własnych słówek | ekran `js/dodaj.js`, silnik (kolejka, słownik, zapis) `js/dodaj-silnik.js` (wspólny obiekt `DODAJ`), `js/import.js`, `js/sync.js` (zapis do GitHub) |
| Projekt słownika w apce, pomiary, czego nie robić | `docs/SLOWNIK.md`, plan `docs/PLAN-SLOWNIK.md`, zadania S1–S7 w `ROADMAP.md` |
| Polskie słowo → niemieckie odpowiedniki (paczka z taliami apki, potem pl.wiktionary) | `js/slownik.js` `@@PO-POLSKU` (`zPolskiego`), karta wyboru w `js/dodaj.js` |
| Para lub zestaw w polu dodawania, rozpoznawanie kierunku | `js/dodaj-silnik.js` `@@PARA` (`para`, `wpisz`, `zestaw`) |
| Słownik w apce: silnik i pobieranie danych | `js/paczka.js` `@@PACZKA` (`szukaj`, `podpowiedz`, `formy`, `wspolne`), `js/paczka-siec.js` `@@PACZKA-SIEC` (`PACZKA_GOTOWA`, `PACZKA_CZEKAJ`, `WERSJA_PACZKI`), dane `data/slownik/`, budowa `tools/slownik/build.py`, jakość `node tests/slownik/test.js` |
| Podgląd wklejonego zestawu, „Wklej z Quizleta” i instrukcja eksportu | `js/dodaj-zestaw.js` `@@PODGLAD`, czytanie linii `js/dodaj-silnik.js` (`rozloz`, `dodajPary`), `css/10-slowka.css` `@@CSS-PODGLAD` |
| Przeniesienie postępów tekstem, miejsce w pamięci przeglądarki | `js/kopia.js` `@@KOPIA-TEKST`, `@@MIEJSCE` |
| Ekran folderu: przyciski, menu „…”, niepełne słówka | `js/views/words.js` `@@FOLDER-AKCJE`, `css/10-slowka.css` `@@CSS-FOLDER`, pasek nad listą `js/dodatki3.js` `@@LISTA` |
| Wspólne uzupełnienia i lista braków (Supabase + kopia na urządzeniu) | `js/wspolne.js` `@@WSPOLNE` (`pobierz`, `dodaj`, `brak`), funkcje `bergdeutsch_hasla_*` i `bergdeutsch_braki_dodaj` w `docs/supabase.sql` |
| Wczytywanie słownika bez zacięć (kroki, `porcjami`, `dokoncz`, `PACZKA_PELNA`) | `js/paczka.js`, spis zdań `js/zdania.js` `buduj` |
| Wyłącznik zadań ze słuchu i mówieniem (`wolno`, `samo`, `S.sluch`, `S.mowa`, `S.ciszaDo`) | `js/cisza.js` `@@CISZA` |
| „Moje”: edycja w miejscu, zaznaczanie wielu, listy po 60 („Pokaż więcej”) | `js/moje.js` `@@MOJE` (`wPorcjach`, `zaznaczanie`), formularz `js/dodaj-silnik.js` `@@EDYCJA`, `css/7-gramatyka-listy.css` `@@CSS-MOJE` |
| Nagłówek podstrony na telefonie, długi opis pod nim | `head()` w `js/app.js`, `css/5-swit.css` `@@CSS-NAGLOWEK` |
| Postęp treningu po odświeżeniu (`SES.k`, `fin`, `pom`, `odKtorego`) | `js/sesja.js` `@@SESSION`, scenariusz `trening_do_konca` |
| Postęp słówek usuniętych z drugiej talii (zapis v10) | `js/core.js` `POWTORZONE` |
| Podpowiedzi w trakcie pisania słówka | `js/dodaj.js` `@@PODPOWIEDZI`, `css/5-swit.css` `@@CSS-PODPOWIEDZI` |
| Zdanie do własnego słówka z treści apki | `js/zdania.js` `@@ZDANIA` (`zdanieDo`) |
| „Zbuduj zdanie”: sprawdzanie szyku i końcówek (`bledyZdania`) | `js/ocena-zdania.js` `@@OCENA-ZDANIA`, rodzaje `PACZKA.rzecz` w `js/paczka.js` |
| Limit tłumacza MyMemory, e-mail | `js/dodaj-silnik.js` `@@LIMIT-TLUMACZA` (`tlumMasz`) |
| Business: „Ucz się słówek” na starcie | `js/biznes-start.js` `naukaHTML`, kolejka `js/views/fiszki.js` `@@NAUKA` |
| Synonim zamiast właściwego słówka | `js/learn.js` `@@SYNONIMY` |
| Sprawdzanie słowa i rodzajnik (paczka, potem Wikisłownik) | `js/slownik.js` `@@DICT` (`slowo`, `szukajP`, `synDla`, `dictCheck`), użycie w `js/dodaj.js`, `js/slowo.js`, `js/translate.js` |
| Tłumacz na zaznaczenie, dotknięcie słowa | `js/translate.js`, `js/slowo.js` |
| Postęp na kilku urządzeniach (Supabase) | `js/chmura.js` `@@CLOUD` (łączenie stanów `polacz`, wysyłka `sync`), logowanie w `js/profile.js`, schemat bazy `docs/supabase.sql` |
| Ekran powitalny, wybór profilu | `js/profile.js` `@@WELCOME` (`hej()`), style `@@CSS-WELCOME`; używa go też wybór trybu w `js/nav.js` |
| Wygląd: niebo, arkusz, kroje | `css/5-swit.css`, `css/1-baza.css` `@@CSS-SWIT`, `@@CSS-FONTS`, zasady w `docs/WYGLAD.md`; luka po odpowiedzi `js/more.js` `@@FILL` |
| Sytuacje: zwroty, dialogi i symulacje według okazji (dawne Dialogi, Symulacje, Rozmówki, „Przed rozmową”, ściąga) | `js/sytuacje.js` `@@SYTUACJE` (przydział w `SYT`), dialog przydziela `grupaDlg` w `js/more.js`; ćwiczenie randkowe `js/randka.js` `@@DATE` |
| Własne słówka w zadaniach (`S.wz`, „Z Twoich słówek”) | `js/learn.js` `@@WLASNE-W-ZADANIACH`; użycie w `js/more.js` (`pick`), `js/zadania.js` (luki), `js/cwicz.js`, `mixQueue` |
| Artykuły (część ogólna) | `js/biznes-start.js`, `js/biznes.js` `@@ARTICLES`, `@@OG`; podział tekstów ogólne / biznesowe: `data/artykuly.js` |
| Układ na komputer | `css/6-biznes-komputer.css` `@@CSS-DESKTOP`, menu boczne `js/nav.js` (`boczne`, `mark`) |
| Aktualizacja apki (nowa wersja sama się wczytuje) | `sw.js`, `js/plan.js` `@@UPDATE` |
| Mikrofon: rozpoznawanie mowy, nagrywanie (`MIK.nagraj`, `zakoncz`, `porzuc`), komunikaty błędów | `js/mikrofon.js` `@@MIKROFON`, `@@SLUCHANIE` (słucha do „Gotowe”, pasek `#mikpas`), `@@NAGRYWANIE`; w Dodaj przycisk `#dmic` |
| Animacje: ekrany, fiszki, reakcje | `js/ruch.js` `@@RUCH`, `@@CSS-RUCH` |
| Fiszki linkiem (udostępnij folder, podgląd i dodanie, wklejenie linku) | `js/udostepnij.js` `@@UDOSTEPNIJ`, przyciski w `js/views/words.js` |
| Model pamięci FSRS-6: trwałość, trudność, terminy, historia odpowiedzi | `js/pamiec.js` `@@PAMIEC`, `rate()` w `js/core.js` |
| Dopasowanie odstępów do osoby, „Ile pamiętasz przy powtórce” | `js/pamiec.js` `@@DOPASOWANIE`, `js/wyniki.js` `@@ILE-PAMIETASZ` |
| Podpowiedź na fiszce, w luce i przy pisaniu (litera, zdanie z luką) | `js/formy.js` `@@PODPOWIEDZ`, `js/views/fiszki.js` `@@PODPOWIEDZ-EKRAN`, `@@CSS-PODPOWIEDZ` |
| Nowe słówka drugi raz w tej samej rundzie | `js/views/fiszki.js` `@@DRUGI-RAZ` |
| Pasek słówka 0–100, wagi odpowiedzi, ćwiczenia obok fiszek, „Wiem”, losowanie do ćwiczeń | `js/pasek.js` `@@PASEK-SLOWKA`, `@@ZNAM-JUZ`, `pick()` w `js/more.js` |
| Przełącznik Normal/Business w lewym górnym rogu | `index.html` `#msw`, `js/nav.js` `@@TRYB`, `css/8-dodatki.css` `@@CSS-TRYB` |
| Nawigacja, zakładki (`TABS_BY`; „Dodaj” na środku w obu trybach, „Mów” w „Ucz się”) | `js/nav.js`, `@@NAV-DODAJ` w `css/7-gramatyka-listy.css`, `@@EGZAMIN` w `js/biznes-start.js` |
| Częste słowa do rozmowy, zapchajdziury (pierwsze w nowych słówkach) | `data/vocab18.js` `@@SLOWKA-ROZMOWA`, kolejność `PRIORITY` w `js/sesja.js`; ćwiczenie „Wypełniacze”: `data/fill.js` |
| Zgłaszanie błędów, admin | `js/zgloszenia.js` |
| Odcinki (historia) | `js/story.js` |
| Na miejscu, misje | `js/local.js` |
| Talie słówek (dodawanie: `addDeck(id,nazwa,ikona,tekst)` w `data/vocab*.js`, nowy plik dopisz do `index.html` i `sw.js`) | `data/vocab1-10.js` (np. `vocab9.js` = Rekcja czasowników), kategorie i biznes `vocab11-17.js`, dopiski do talii biznesowych `vocab16.js` `@@SLOWKA-BIZNES-WIECEJ` |
| Synonimy na fiszce; koniec rundy | `js/synonimy.js` `@@SYNONIMY-KARTA`, `data/synonimy.js`; `js/views/fiszki.js` `@@KONIEC-RUNDY` |
| Nagrania neuronowe zdań | `audio/v/*.mp3`, spis `data/voices.js`, generator `tools/gen_voices.py` |

## CSS (`css/1-…` do `css/8-…`)
Pliki ładują się po kolei i późniejszy nadpisuje wcześniejszy, więc kolejności w `index.html` i `sw.js` nie zmieniaj. Reguły jednego elementu bywają w kilku plikach: `python3 tools/where.py --css .mini` pokazuje wszystkie. Popraw istniejącą regułę zamiast dopisywać kolejną. Wielkość pobocznych przycisków jest w jednym miejscu: `@@CSS-MALE-KAFELKI` (`--maly`, `--sredni`). Zasady wyglądu: `docs/WYGLAD.md`. Uwaga: `color-mix()` w starszych przeglądarkach unieważnia całą deklarację; ważne style daj z zapasowym kolorem albo w `@supports`.

## Podzielone pliki
Skrypty dzielą globalne nazwy (bez modułów), więc liczy się kolejność w `index.html`. Części niemieckiego biznesowego (`js/biznes*.js`) są zamknięte i wymieniają się nazwami przez obiekt `BIZ`: na początku pliku `const {…}=BIZ`, na końcu `Object.assign(window.BIZ…)`.

## Pułapki, na które już trafiono
- Klasa `.flash` to styl fiszki; nie używaj jej do animacji innych elementów (kółko celu ma `goalflash`).
- Nazwy tras `gramatyka`, `gry` są definiowane w kilku plikach; sprawdź, który ładuje się ostatni.
- Przyciski `.btn.primary` muszą mieć tło także bez `color-mix`.

## Testy i wdrożenie
- Testy nie łączą się z siecią (Supabase ma w nich adres lokalny przez `window.TEST_SUPABASE`, bo Chromium potrafił sam otworzyć połączenie z prawdziwym): adres bez podstawionej odpowiedzi albo wyciek przez `Zapora` to błąd scenariusza. Przed `reload()` w teście z `Baza` wywołaj `CHMURA.sync()`.
- `python3 tools/audyt.py`: przegląd wszystkich ekranów (cele dotyku, kontrast, nagłówki).
- Testy: `python3 tests/run.py` (Playwright + Chromium). Cały zestaw ma przechodzić bez błędów.
- Przepływ: gałąź → commit → push → PR przez `gh api repos/BartoszKrop/bergdeutsch/pulls` (GraphQL jest zablokowane, `gh pr create` nie zadziała) → merge.

- Testy są w `tests/t1_…` do `t7_…`, wspólne narzędzia (`App`, `zapora`) w `tests/apka.py`. W trakcie pracy uruchamiaj tylko potrzebne: `python3 tests/run.py nazwa_scenariusza` albo `run.py t3`; całość raz, na końcu.
- Teksty gramatyki są w `data/kompendium.js` (znaczniki w pierwszej linii pliku); dział zaczyna się od `=== id|...`, podrozdział od `## `.
| Synonim w tłumaczeniu zdania (nie liczy się jako błąd) | `js/synonimy-zdanie.js` `@@SYNONIMY-ZDANIE` |
