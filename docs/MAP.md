# Mapa kodu Bergdeutsch

Czysty HTML + CSS + JS, bez budowania. Hostowane z gałęzi `main` na GitHub Pages (merge = publikacja).
Zacznij od `grep -rn "@@" js css`: to lista znaczników `@@NAZWA` przy najważniejszych miejscach. Zamiast czytać całe pliki, szukaj po znaczniku albo po nazwie funkcji z tabeli poniżej.

## Jak to działa
- `index.html` ładuje skrypty po kolei (kolejność ma znaczenie), `js/boot.js` na końcu robi pierwszy render.
- Trasy (`#/nazwa/arg1/arg2`) → `ROUTES` w `js/plan.js`; wiele plików dopisuje własne `ROUTES.xxx=` (grep `ROUTES\.` i `Object.assign(ROUTES`). Ostatnie przypisanie wygrywa (np. `gramatyka` jest nadpisywane w kompendium, cwicz, zestaw).
- Stan profilu: globalne `S` (`js/core.js`, `save()`), localStorage `bergdeutsch.<profil>`. Profile: `js/profile.js`.
- Widoki piszą HTML do `view.innerHTML`, pomocniki: `$`, `$$`, `esc`, `head()`, `tile()`, `say()`, `tap()` (`js/app.js`, `js/core.js`).
- Dane (słówka, zdania, dialogi, gramatyka) leżą w `data/*.js` jako teksty z separatorem `|` (słówka: `de|pl|przykład`). Wczytują się jako globalne zmienne.
- Service worker `sw.js`: lista `FILES` + numer wersji `V`. Przy każdej zmianie plików podbij `V`, a nowy plik dopisz do `FILES` i do `index.html`.

## Gdzie czego szukać
| Co | Plik / znacznik |
|---|---|
| Router, tabela tras | `js/plan.js` `@@ROUTER` |
| Stan, zapis, SRS (`rate`, `dueWords`, `allWords`) | `js/core.js` `@@STATE` |
| Mowa (głos przeglądarki + nagrania `audio/v`) | `js/core.js` `@@SPEECH` (`say1`, `speak`, `isWord`) |
| Porównanie odpowiedzi (tokeny, diff) | `js/core.js` `@@DIFF`, `js/exercise.js` `@@JUDGE` |
| Panel wyniku „Dobrze / Nie tym razem” | `js/exercise.js` `@@FEEDBACK-PANEL` |
| Wzorzec po błędzie (brak słowa, szyk, końcówka) | `js/core.js` `@@DIFF`, `js/exercise.js` `modelHTML`, `css/style.css` `@@CSS-DIFF` |
| Zwarty nagłówek ćwiczeń (wróć, pasek, „3 z 10”, menu „…”) | `js/exercise.js` `@@EX-HEADER`, `css/style.css` `@@CSS-EXERCISE` |
| Lista talii w Słówkach, grupy talii (`grupa` w `addDeck`) | `js/views/words.js` `@@DECK-LIST`, `css/style.css` `@@CSS-DECKS` |
| Zwijane sekcje Ustawień (karty dokładane z różnych plików przez `render:settings`) | `js/views/settings.js` `@@SETTINGS-GROUPS`, `css/style.css` `@@CSS-SETTINGS` |
| Rozmiar tekstu (normalny, większy, duży) | `js/plan.js` `applyTheme`, `css/style.css` `@@CSS-TEXT-SIZE` |
| Skróty klawiszowe, strzałki | `js/app.js` `@@KEYS-HANDLER`, `@@KEYS-ARROWS` |
| Fiszki (Nie wiem / Trudne / Wiem, pisanie) | `js/views/words.js` `@@FLASHCARDS` |
| Czytanie fiszek na głos (przód i tył, przełącznik „czytaj na głos”) | `js/views/words.js` `@@FLASHCARDS-AUDIO` |
| Rundy po 10 fiszek, pytanie o powtórkę nieumianych | `js/views/words.js` `@@FLASH-ROUNDS` |
| Podpowiedź niemieckiej klawiatury na telefonie, ukrywanie paska z umlautami | `js/klawiatura.js` `@@KEYBOARD`, pasek w `js/exercise.js` |
| Słówka codzienne (owoce, pieczywo, kolory, drobiazgi) i z wiadomości | `data/vocab10.js` `@@SLOWKA-CODZIENNE` |
| Radio: audycje Deutschlandfunk, lista z API Apple Podcasts (numery w `KANALY`) | `js/radio.js` `@@RADIO` |
| Gramatyka: płaski układ, ćwiczenia nad tekstem działu | `css/style.css` `@@CSS-GRAM`, `js/kompendium.js` `@@GRAM-HEAD`, `@@GRAM-CWICZENIA` |
| Kolejność działów gramatyki (od najtrudniejszych), dawne krótkie lekcje w działach („W skrócie”, sprawdzian) | `js/kompendium.js` `@@GRAM-KOLEJNOSC`, `@@GRAM-LEKCJE`, treść `data/grammar.js` |
| Arkusz od dołu nad ekranem (`arkusz()`) | `js/arkusz.js` `@@ARKUSZ`, `css/style.css` `@@CSS-ARKUSZ` |
| Szybkie dodawanie słówka z „+” | `js/dodaj.js` `@@SZYBKO` |
| Nowy folder, zmiana nazwy i koloru; dokładanie słówek z „Moich” do folderu | `js/foldery.js` `@@NOWY-FOLDER`, `@@Z-MOICH` |
| Cel dnia: kółko wokół inicjału, szczegóły po dotknięciu | `js/app.js` `@@KOLKO`, `js/nav.js`, `css/style.css` `@@CSS-KOLKO` |
| Wykres „słówka w głowie” (`S.glowa`, `S.glowaCel`) | `js/game.js` `@@GLOWA`, `css/style.css` `@@CSS-GLOWA` |
| Powrót na listę w to samo miejsce (`SLAD`) | `js/plan.js` `@@POWROT` |
| Błędy w gramatyce: zadania do poprawy na początek, „Tu mylisz się najczęściej” | `js/kompendium.js` `@@GRAM-BLEDY` (`gramWynik`), `js/dzial.js` `build`, `js/przymiotniki.js` |
| Błąd wraca w tej samej rundzie, samo przejście dalej, „Nie wiem” przy pustym polu | `js/more.js` `@@POPRAWKA`, `@@OD-RAZU` (`S.odrazu`), `@@NIE-WIEM` |
| Inna poprawna kolejność zdania (`szyki`, `zSzykiem`) | `js/exercise.js` `@@SZYKI` |
| Pisanie, gdy kursor wypadł z pola | `js/exercise.js` `@@PISANIE` |
| Własne nagranie obok wzoru w wymowie | `js/audio.js` `@@ODSLUCH` |
| Własne ułożenie działów gramatyki według trudności (`S.gKol`) | `js/kompendium.js` `@@GRAM-UKLAD`, `poziomy()` |
| Lupa: apka, słownik, zdania | `js/extra.js` `@@SZUKAJ` |
| Szukanie bez polskich ogonków | `js/paczka.js` `@@BEZ-OGONKOW`, `fold` w `js/core.js` |
| Karty przy dodawaniu: wybór znaczenia, literówka, złożenie, tłumaczenie do zatwierdzenia, „Dodaj mimo to” | `js/dodaj.js` `@@KARTY`, `js/slowo.js` `ask` |
| Lista słówek, talie | `js/views/words.js` (`vSlowka`) |
| Tłumaczenia (zdania PL→DE) | `js/views/translate.js` `@@TRANSLATE-VIEW` |
| Start (ekran główny), górki i szlak do 1 lutego | `js/views/start.js` `@@HILLS` |
| Plan dnia jako szlak na starcie | `js/views/start.js` `@@SZLAK-DNIA`, `css/style.css` `@@CSS-SZLAK-DNIA` |
| Fiszka na cały ekran, ocena „Trudne” | `js/views/words.js` `@@FISZKA-EKRAN`, `rate` w `js/core.js`, `css/style.css` `@@CSS-FISZKA` |
| Przykłady na spisie gramatyki | `js/kompendium.js` `@@GRAM-PRZYKLAD` |
| Gotowe tematy (talie) na osobnym ekranie | `js/views/words.js` `@@TEMATY`, wspólne dane `talie()` |
| Pora dnia i flaga na starcie, kropki na fiszce | `js/views/start.js` `pora`, `flaga`; `js/views/words.js` `@@ZNASZ`; `css/style.css` `@@CSS-PORA` |
| Trzy poziomy wyglądu: `lead()`, `tile()` | `js/app.js` `@@LEVELS`, `docs/WYGLAD.md` |
| Ikony list i kolor działu | `js/ikony.js` `@@ICONS`, `css/style.css` `@@CSS-ICONS` |
| Ekran ukończenia, lista błędów, „powtórz te” | `js/app.js` `@@DONE` |
| Wyniki, kalendarz, wykres rankingu | `js/game.js` `@@RESULTS`, tydzień i rekordy w `js/habit.js` |
| Ustawienia, plan i cele | `js/views/settings.js` |
| Trening dnia (pasek 2/4, pomiń/wróć/zakończ) | `js/extra.js` `@@SESSION` |
| Ćwiczenia z wyborem odpowiedzi | `js/more.js` `@@QUIZ-RUNNER`, `@@CHOICE` |
| Uzupełnij zdania (luki) | `js/cwicz.js` |
| Dyktando, rozumienie, wymowa | `js/audio.js` |
| Niemiecki biznesowy, egzaminy SGH | `js/biznes.js`, dane `data/exam*.js`, `data/mgr*.js` |
| Pisma: informacje, zwroty w grupach, słówka, przykłady, zdania do tłumaczenia (Anfrage, Mängelrüge, odpowiedź) | `data/exam-pisma.js` `@@PISMA` |
| Losowanie przykładów w trybie Biznesowym | `js/biznes.js` `@@BIZ-RANDOM` (adres `biznes/lic/losuj`, `biznes/lic/luki/losuj`) |
| Tryb Biznesowy bez celu, serii i punktów | `js/core.js` `@@FREE-MODE` |
| Kod ustawiany sam każdemu na opublikowanej stronie (tymczasowo) | `js/chmura.js` `@@AUTO-KOD` |
| Zerowanie i usuwanie profili tylko przez admina | `js/profile.js` `@@ADMIN`, lista osób w `js/zgloszenia.js` |
| Foldery fiszek i słówka innych profili (talie `f:` i `p:`) | `js/foldery.js` `@@FOLDERS`; chipsy w `js/dodaj.js`, listy w `js/views/words.js` |
| Dawne wspólne słówka (dopisane do talii, migracja v9 w `js/core.js`) | `data/dodatkowe.js` |
| Ulubione działy gramatyki (gwiazdka) | `js/kompendium.js` `@@GRAM-FAV` |
| Trening odmiany przymiotników (generator) | `js/przymiotniki.js` `@@ADJ-DRILL` |
| trzeci poziom „Całe zdanie” w ćwiczeniach z luką (dsw, zdanieZLuki, caleZdanie) | `js/more.js` @@CALE; własne renderery w `js/cwicz.js`, `js/zestaw.js`, `js/przymiotniki.js` |
| Powtórka z działu gramatyki (4 typy zadań) | `js/dzial.js` `@@CHAPTER-DRILL`, dane `data/zdania-gram.js`, `data/zdania-gram2.js`, `zdania-gram3.js` (`GRAMSENT`, `GRAMTRANS`) |
| Stosy słówek: codzienne, biznesowe, razem | `js/core.js` `@@PILES`, `data/biznes-talia.js` |
| Gramatyka: kompendium, kolory, zestawy | `js/kompendium.js`, `js/kolory.js`, `js/zestaw.js` |
| Slang, austriacki, szwajcarski | `js/regio.js`, `data/regio-*.js` |
| Gry (pary, pojedynek, bomba, tabu...) | `js/games.js`, `js/games2.js`, `js/game.js` (ranking, test dnia) |
| Nawyki, seria, przypomnienia | `js/habit.js`, `js/streak.js` |
| Dodawanie / import własnych słówek | `js/dodaj.js`, `js/import.js`, `js/sync.js` (zapis do GitHub) |
| Projekt słownika w apce, pomiary, czego nie robić | `docs/SLOWNIK.md`, plan `docs/PLAN-SLOWNIK.md`, zadania S1–S7 w `ROADMAP.md` |
| Polskie słowo → niemieckie odpowiedniki (paczka z taliami apki, potem pl.wiktionary) | `js/slownik.js` `@@PO-POLSKU` (`zPolskiego`), karta wyboru w `js/dodaj.js` |
| Para lub zestaw w polu dodawania, rozpoznawanie kierunku | `js/dodaj.js` `@@PARA` (`para`, `wpisz`, `zestaw`) |
| Słownik w apce: silnik i pobieranie danych | `js/paczka.js` `@@PACZKA` (`szukaj`, `podpowiedz`, `formy`, `wspolne`), `@@PACZKA-SIEC` (`PACZKA_GOTOWA`, `PACZKA_CZEKAJ`, `WERSJA_PACZKI`), dane `data/slownik/`, budowa `tools/slownik/build.py`, jakość `node tests/slownik/test.js` |
| Wspólne uzupełnienia i lista braków (Supabase + kopia na urządzeniu) | `js/wspolne.js` `@@WSPOLNE` (`pobierz`, `dodaj`, `brak`), funkcje `bergdeutsch_hasla_*` i `bergdeutsch_braki_dodaj` w `docs/supabase.sql` |
| Wczytywanie słownika bez zacięć (kroki, `porcjami`, `dokoncz`, `PACZKA_PELNA`) | `js/paczka.js`, spis zdań `js/zdania.js` `buduj` |
| Wyłącznik zadań ze słuchu i mówieniem (`wolno`, `samo`, `S.sluch`, `S.mowa`, `S.ciszaDo`) | `js/cisza.js` `@@CISZA` |
| „Moje”: edycja w miejscu, zaznaczanie wielu, listy po 60 („Pokaż więcej”) | `js/moje.js` `@@MOJE` (`wPorcjach`, `zaznaczanie`), formularz `js/dodaj.js` `@@EDYCJA`, `css/style.css` `@@CSS-MOJE` |
| Nagłówek podstrony na telefonie, długi opis pod nim | `head()` w `js/app.js`, `css/style.css` `@@CSS-NAGLOWEK` |
| Postęp treningu po odświeżeniu (`SES.k`, `fin`, `pom`, `odKtorego`) | `js/extra.js` `@@SESSION`, scenariusz `trening_do_konca` |
| Postęp słówek usuniętych z drugiej talii (zapis v10) | `js/core.js` `POWTORZONE` |
| Podpowiedzi w trakcie pisania słówka | `js/dodaj.js` `@@PODPOWIEDZI`, `css/style.css` `@@CSS-PODPOWIEDZI` |
| Zdanie do własnego słówka z treści apki | `js/zdania.js` `@@ZDANIA` (`zdanieDo`), z Wikisłownika `zdaniaWiki` w `js/slownik.js` |
| Limit tłumacza MyMemory, e-mail | `js/dodaj.js` `@@LIMIT-TLUMACZA` (`tlumMasz`) |
| Synonim zamiast właściwego słówka | `js/learn.js` `@@SYNONIMY` |
| Sprawdzanie słowa i rodzajnik (paczka, potem Wikisłownik) | `js/slownik.js` `@@DICT` (`slowo`, `szukajP`, `synDla`, `dictCheck`), użycie w `js/dodaj.js`, `js/slowo.js`, `js/translate.js` |
| Tłumacz na zaznaczenie, dotknięcie słowa | `js/translate.js`, `js/slowo.js` |
| Postęp na kilku urządzeniach (Supabase) | `js/chmura.js` `@@CLOUD` (łączenie stanów `polacz`, wysyłka `sync`), logowanie w `js/profile.js`, schemat bazy `docs/supabase.sql` |
| Ekran powitalny, wybór profilu | `js/profile.js` `@@WELCOME` (`hej()`), style `@@CSS-WELCOME`; używa go też wybór trybu w `js/nav.js` |
| Wygląd: niebo, arkusz, kroje | `css/style.css` `@@CSS-SWIT`, `@@CSS-FONTS`, zasady w `docs/WYGLAD.md`; luka po odpowiedzi `js/more.js` `@@FILL` |
| Sytuacje: zwroty, dialogi i symulacje według okazji (dawne Dialogi, Symulacje, Rozmówki, „Przed rozmową”, ściąga) | `js/sytuacje.js` `@@SYTUACJE` (przydział w `SYT`), dialog przydziela `grupaDlg` w `js/more.js`; ćwiczenie randkowe `js/randka.js` `@@DATE` |
| Własne słówka w zadaniach (`S.wz`, „Z Twoich słówek”) | `js/learn.js` `@@WLASNE-W-ZADANIACH`; użycie w `js/more.js` (`pick`, luki), `js/cwicz.js`, `mixQueue` |
| Artykuły (część ogólna) | `js/biznes.js` `@@ARTICLES`, `@@OG`; podział tekstów ogólne / biznesowe: `data/artykuly.js` |
| Układ na komputer | `css/style.css` `@@CSS-DESKTOP`, menu boczne `js/nav.js` (`boczne`, `mark`) |
| Aktualizacja apki (nowa wersja sama się wczytuje) | `sw.js`, `js/plan.js` `@@UPDATE` |
| Mikrofon: rozpoznawanie mowy, nagrywanie, komunikaty błędów | `js/mikrofon.js` `@@MIKROFON`; w Dodaj przycisk `#dmic` |
| Animacje: ekrany, fiszki, reakcje | `js/ruch.js` `@@RUCH`, `@@CSS-RUCH` |
| Nawigacja, zakładki (`TABS_BY`; „Dodaj” na środku w obu trybach, „Mów” w „Ucz się”) | `js/nav.js`, `@@NAV-DODAJ` w `css/style.css`, `@@EGZAMIN` w `js/biznes.js` |
| Zgłaszanie błędów, admin | `js/zgloszenia.js` |
| Odcinki (historia) | `js/story.js` |
| Na miejscu, misje | `js/local.js` |
| Talie słówek (dodawanie: `addDeck(id,nazwa,ikona,tekst)` w `data/vocab*.js`, nowy plik dopisz do `index.html` i `sw.js`) | `data/vocab1-9.js` (np. `vocab9.js` = Rekcja czasowników) |
| Nagrania neuronowe zdań | `audio/v/*.mp3`, spis `data/voices.js`, generator `tools/gen_voices.py` |

## CSS (`css/style.css`, jeden plik)
Znaczniki `@@CSS-...`: zmienne motywu (`@@CSS-THEME-VARS`), nagłówek, przyciski, fiszka, pasek treningu, panel wyniku, tryb Biznesowy (`body[data-mode=sgh]`). Zasady wyglądu (trzy poziomy, ikony, kolory) są w `docs/WYGLAD.md`, a ich reguły na końcu pliku: `@@CSS-LEVELS`, `@@CSS-ICONS`, `@@CSS-HILLS`, `@@CSS-RESULTS`. Zmieniając wygląd elementu, popraw istniejącą regułę zamiast dopisywać kolejną. Uwaga: `color-mix()` w starszych przeglądarkach unieważnia całą deklarację; ważne style daj z zapasowym kolorem albo w `@supports`.

## Pułapki, na które już trafiono
- Klasa `.flash` to styl fiszki; nie używaj jej do animacji innych elementów (kółko celu ma `goalflash`).
- Nazwy tras `gramatyka`, `gry` są definiowane w kilku plikach; sprawdź, który ładuje się ostatni.
- Przyciski `.btn.primary` muszą mieć tło także bez `color-mix`.

## Testy i wdrożenie
- Testy nie łączą się z siecią: adres bez podstawionej odpowiedzi albo wyciek przez `Zapora` to błąd scenariusza. Przed `reload()` w teście z `Baza` wywołaj `CHMURA.sync()`.
- `python3 tools/audyt.py`: przegląd wszystkich ekranów (cele dotyku, kontrast, nagłówki).
- Testy: `python3 tests/run.py` (Playwright + Chromium). Cały zestaw ma przechodzić bez błędów.
- Przepływ: gałąź → commit → push → PR przez `gh api repos/BartoszKrop/bergdeutsch/pulls` (GraphQL jest zablokowane, `gh pr create` nie zadziała) → merge.

- `python3 tools/where.py [fragment]` wypisuje wszystkie znaczniki `@@` oraz działy i nagłówki kompendium z numerami linii (np. `where.py quiz`, `where.py wo(r)`). Zacznij od tego zamiast czytać cały plik, potem otwórz tylko wskazany zakres (`sed -n 100,140p`).
- Teksty gramatyki są w `data/kompendium.js` (znaczniki w pierwszej linii pliku); dział zaczyna się od `=== id|...`, podrozdział od `## `.
