# Plan: ogólne działanie apki (dla agenta)

Podstawa: przegląd wszystkich ekranów 2026-12-24 (`python3 tools/audyt.py`). Stan wyjściowy: zero błędów JS, brak przewijania w bok, kontrast w porządku. Poniżej to, co przeszkadza w używaniu. Zasady pracy jak w `docs/PLAN-SLOWNIK.md`, wygląd według `docs/WYGLAD.md` (popraw istniejącą regułę zamiast dopisywać kolejną).

F1. Niższe nagłówki podstron (R7). Dziś treść zaczyna się na 214–294 px z 844 (tryb Codzienny). Cel na telefonie: najwyżej 170 px na podstronach i 190 px w zakładkach. „← wróć” i tytuł w jednym wierszu, podtytuł najwyżej w jednej linii albo wcale, góry niższe, ale zostają. Pełna scena tylko na starcie. Na komputerze bez zmian.
F2. Start bez powtórzeń (R8): gdy linia stanu mówi o teście dnia, kafel „Test dnia” pokazuje tylko „1 próba”, a linia mówi o następnej ważnej rzeczy (kontrakt, prognoza); test w linii dopiero po 18:00. Powtórki jako porcja (R14): „20 z 174”, tak samo na ekranie Słówka („Do powtórki: 20”, mniejszym tekstem „zaległe 174”).
F3. Wyłącznik słuchania i mówienia (R13). W Ustawieniach, sekcja Dźwięk: „Zadania ze słuchu” i „Zadania z mówieniem” (domyślnie włączone, `S.sluch`, `S.mowa`, przez `migrate`, w `LOKALNE` chmury nie). Wyłączone: trening dnia i mieszanki nie losują takich zadań (dyktando, rozumienie, wymowa, powtarzanie, odpowiadanie głosem), w Mów te kafle są na dole pod nagłówkiem „Wyłączone teraz”, z możliwością wejścia. Skrót w menu „…” trwającego zadania: „Teraz nie mogę słuchać” / „Teraz nie mogę mówić”: pomija zadanie i wyłącza do końca dnia (`S.ciszaDo` = data). Przy wyłączonym słuchaniu fiszki nie czytają na głos.
F4. Cele dotyku co najmniej 44 px (obszar, niekoniecznie wygląd): „zmień” na starcie, linia stanu, przełączniki `.seg` (37 px), chipsy kategorii w Slangu i Na miejscu (37), „Posłuchaj” (34×34), „pokaż” w Rozmówkach, nagłówki zwijanych sekcji (26), „Ćwicz zdania” i „Mój zestaw” (32), linki talii w Słabych punktach (19), pola wyboru w Planie i Na miejscu (cała linia klikalna), ikona trybu Biznesowego (24).
F5. Długie listy: Slang i Dialekt rysują wszystko naraz (27 tys. px, 33 ekrany). Pokazuj kategoriami: na wejściu lista kategorii z liczbą, po wybraniu hasła tej kategorii; szukanie działa po całości. Lista talii i słówek ponad 60 pozycji: „Pokaż więcej”.
F6. Jeden wzór listy (R10): Dialogi i Artykuły dostają ikony, podpis i wysokość wiersza jak Tłumaczenia.
F7. „Moje” (R5, R6): „edytuj” otwiera tę samą edycję w miejscu co ekran Dodaj (bez `prompt`); przyciski w jednym wierszu ze słówkiem; tryb „Zaznacz”: wiele słówek naraz do folderu albo do usunięcia, z „Cofnij”. Nowy folder i jego nazwa przez pole w miejscu, nie `prompt`.
F8. Duplikaty między taliami (R16): 8 wpisów z `node tests/content.js`; usuń późniejsze, postęp przenieś w `migrate` na zostające hasło. Skrypt ma kończyć się bez błędów.
F9. Zadania „wróć” i odświeżenie: przejdź ręcznie skryptem trening dnia od „Zaczynamy” do ekranu ukończenia, z pominięciem etapu, wyjściem i powrotem, odświeżeniem w środku, w obu motywach. Napraw, co się wysypie albo zgubi postęp.

Gotowe, gdy: `tools/audyt.py` nie wypisuje celów poniżej 40 px poza polami w tekście, testy przechodzą, a do F2, F3, F7 i F9 są nowe scenariusze w `tests/run.py`.

Etap E (treść słownika), osobno: przegląd list z `python3 tools/slownik/listy.py <katalog>`, wpisy do `tools/slownik/reczne.txt`, potem `build.py`.
