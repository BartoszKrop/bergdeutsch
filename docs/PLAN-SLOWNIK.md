# Plan wdrożenia słownika w apce (dla agenta)

Tło i pomiary: `docs/SLOWNIK.md`. Mapa kodu: `docs/MAP.md`. Zasady repo: `CLAUDE.md`.
Gotowe i sprawdzone, nie przebudowuj: `js/paczka.js` (silnik `PACZKA`), `tools/slownik/build.py`, `data/slownik/*`, `tests/slownik/test.js`, tabele i funkcje w Supabase (`bergdeutsch_hasla_od`, `bergdeutsch_hasla_dodaj`, `bergdeutsch_braki_dodaj`).

Zasada nadrzędna: użytkownik wpisuje cokolwiek po polsku albo niemiecku i jednym ruchem ma właściwe słówko. Bez czekania, bez pytań, które można pominąć, bez zapisywania czegoś, czego nikt nie zatwierdził.

## Etap A: silnik w apce

A1. Wczytywanie. W `js/paczka.js` (na końcu, poza czystym silnikiem) `PACZKA_GOTOWA()`: jedna wspólna obietnica, pobiera cztery pliki `data/slownik/{hasla,pl,formy,formy-pl}.txt?w=<WERSJA_PACZKI>`, woła `PACZKA.wczytaj`, potem `PACZKA.talie(WORDS)`. Błąd pobrania: obietnica zwraca false, następne wywołanie próbuje znowu. Uruchamiana przy wejściu na `#/dodaj`, przy dotknięciu słowa i przy pierwszym `slowo()`; 8 s po starcie apki, gdy nic się nie dzieje, same pliki trafiają do pamięci (bez parsowania), chyba że `navigator.connection?.saveData`.
A2. `sw.js`: adresy z `/data/slownik/` najpierw z osobnej pamięci `slownik-bergdeutsch` (jak `snd-bergdeutsch`), pełny adres z `?w=`; po zapisaniu nowej wersji usuń z niej stare. Pliki nie idą do `FILES`. Nowe pliki js do `FILES` i `index.html`, podbij `V`.
A3. `js/slownik.js` `slowo(raw)`: najpierw `await PACZKA_GOTOWA()` i `PACZKA.szukaj(raw)`; wynik pewny (`pewne`, typ haslo/forma/talia, `lang:'de'`) zamień na dotychczasowy kształt (`state,de,title,art,plural,pl,src:'słownik',note,alts,syn,zn`) bez żadnego zapytania do sieci. Gdy paczka nie zna słowa: wspólne uzupełnienia (B), potem dotychczasowy Wikisłownik; podpowiedzi literówek z paczki łącz z tymi z sieci. Zachowaj działanie `js/slowo.js` i `js/translate.js`.
A4. `zPolskiego(raw)`: tak samo, najpierw paczka (`lang:'pl'`), sieć tylko przy pustym wyniku.
A5. Usuń `js/baza.js` i pamięć zapytań (`BAZA`, klucze `bergdeutsch.slownik`, `mt:`), zastępuje je B. Wyniku tłumacza nigdy nie zapisuj bez zatwierdzenia przez użytkownika: ma być podpowiedzią w polu, jak dziś przy polskim słowie bez odpowiednika. Dotyczy też niemieckich zwrotów i słów bez znaczenia.

Gotowe, gdy: test przeglądarkowy z odciętym Wikisłownikiem i tłumaczem dodaje „Hunde”, „ging”, „zamek”, „umówić się”, „Fahrad” poprawnie; `slowo('Hunde')` robi 0 zapytań.

## Etap B: wspólne uzupełnienia (Supabase)

B1. `js/wspolne.js` (`@@WSPOLNE`): `WSPOLNE.pobierz()` przez `CHMURA` woła `hasla_od` z ostatnim znanym `updated_at` (raz na 6 h i przy wejściu na `#/dodaj`), trzyma mapę w localStorage `bergdeutsch.wspolne`, dokłada do silnika (nowa metoda `PACZKA.wspolne(lista)`; pierwszeństwo: talie apki, paczka, wspólne; ręczne wspólne przed paczką tylko dla tego samego hasła). Sieć nigdy nie blokuje dodawania.
B2. `WSPOLNE.dodaj(slowko, src)`: słowo spoza paczki po zapisaniu przez użytkownika trafia do kolejki i idzie `hasla_dodaj` (`k` = hasło bez rodzajnika małymi literami; `w` = `{de,pl,plural,pos,syn,ex}`; `src`: `wikislownik` albo `reczne`; tłumaczenie maszynowe zatwierdzone bez zmian: `maszyna`). Nie wysyłaj: z profilu z PIN-em, gdy słowo jest w paczce lub taliach, gdy tekst ma ponad 60 znaków. Kolejka przeżywa brak internetu.
B3. `WSPOLNE.brak(q)`: gdy nic nie znaleziono albo wynik jest tylko domysłem, zbierz zapytania i wyślij `braki_dodaj` najwyżej raz na minutę.
B4. `docs/supabase.sql`: zamień fragment o `bergdeutsch_slownik` na treść z `docs/supabase-hasla.sql` i usuń ten plik. Zaktualizuj udawaną bazę `Baza` w `tests/run.py` i test `wspolny_slownik`.

Gotowe, gdy: test na dwóch profilach pokazuje, że słowo dodane ręcznie przez pierwszy drugi dostaje bez Wikisłownika i tłumacza, a bez kodu i bez internetu wszystko działa jak zwykle.

## Etap C: pole dodawania

C1. Podpowiedzi w trakcie pisania pod polem: `PACZKA.podpowiedz(tekst)`, do 6 wierszy, bez migania. Wiersz: niemieckie słowo w kolorze rodzaju, polskie znaczenie, mniejszą czcionką `opis` (gdy jest) albo skąd („forma: ging”, „jak: skręcać”). Dotknięcie dodaje, czyści pole, zostawia kursor w polu i klawiaturę otwartą (`pointerdown` + `preventDefault`). Słowo, które już mam, ma dopisek „masz”. Na komputerze strzałki w górę i w dół oraz Enter; bez zaznaczenia Enter działa jak dziś. Role `listbox`/`option`, `aria-activedescendant`. Wiersz ma min. 48 px. Podpowiedzi nie zasłaniają paska z umlautami.
C2. Enter: najlepszy wynik wchodzi od razu, inne możliwości jako przyciski „Chodziło o inne?” (są, `info.alts`). Karta wyboru zostaje tylko dla polskiego słowa, którego znaczenia mają różne `opis` i różne niemieckie słowa (zamek). Literówka i złożenie (`pewne:false`): karta jak dziś przy nieznanym słowie, z podpowiedziami; złożenie pokazuje `opis` i pole na polskie znaczenie.
C3. Znaczenia: w edycji słówka przyciski ze znaczeniami z `zn` (np. „zamek”, „pałac, zamek”); dotknięcie ustawia `pl` i `syn` tego znaczenia. Nowe słówko dostaje `syn` tylko ze znaczeń, które weszły do `pl`.
C4. Synonimy w ocenie (`js/learn.js`): bez zmian w działaniu, tylko dane z C3.
C5. „Dodaj” na górze ekranu Słówka (zadanie R9): przycisk obok Powtórek.

Gotowe, gdy: na telefonie 390×844 „zam” pokazuje od razu das Schloss, die Burg i Reißverschluss, a dodanie słówka to pisanie i jedno dotknięcie.

## Etap D: zdania z apki

D1. `js/zdania.js` (`@@ZDANIA`): `zdanieDo(title)` szuka w przykładach talii, zdaniach i dialogach (mają polskie tłumaczenie) zdania z dowolną formą słowa; forma przez `PACZKA.formy(slowo)` (dodaj małą metodę: czy token należy do hasła). Najlepiej 4–12 słów, pełne zdanie. Zapis: `w.ex` z formą w nawiasie `[ ]`, `w.expl` po polsku.
D2. Przy dodaniu słówka i raz dla starszych własnych słówek bez zdania. Własnego zdania użytkownika nie ruszaj. Dopiero gdy apka nie ma zdania, bierz z Wikisłownika (jak dziś).

Gotowe, gdy: „Schlüssel” dodane jako własne ma zdanie z polskim tłumaczeniem i działa w Lukach.

## Etap E: treść (osobne polecenie)

`tools/slownik/reczne.txt`, listy z `tools/slownik/listy.py`. Opis w poleceniu.

## Zasady

- Po każdym etapie: `python3 tests/run.py`, `node tests/slownik/test.js`, zrzuty 390×844 jasny i ciemny oraz 1280×800, obejrzane; osobny commit.
- Nowe testy w `tests/run.py` do każdego „Gotowe, gdy”. Nie osłabiaj istniejących; gdy zachowanie celowo się zmieniło, popraw test i napisz to w commicie.
- Nie dotykaj bazy Supabase, nie wypychaj na GitHub, nie scalaj. Pracuj na gałęzi `przeglad-slowka`.
- Teksty w apce krótkie, po polsku, bez pogrubień i emotek. Kolor tylko dla rodzaju.
- Styl kodu jak w plikach obok. Bez nowych zależności.
- Zapis postępów: nowe pola w słówku są opcjonalne, starych nie kasuj.
