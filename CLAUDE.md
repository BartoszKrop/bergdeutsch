# Bergdeutsch: instrukcje dla Claude

Zanim zaczniesz szukać w kodzie, jak coś działa, zajrzyj do `docs/MECHANIZMY.md` (opis zasad: powtórki, ocenianie, punkty, chmura, gry).

Szukaj, nie czytaj całych plików (oszczędza tokeny):
- `python3 tools/where.py słowo`: gdzie to jest (mapa, znaczniki `@@`, funkcje, testy).
- `python3 tools/where.py --kod @@NAZWA` albo `--kod funkcja`: sam ten fragment kodu.
- `python3 tools/where.py --css .klasa`: wszystkie reguły tej klasy. `--pliki`: spis plików z opisem.
- `docs/MAP.md` w całości tylko wtedy, gdy wyszukiwarka nie wystarcza; `ROADMAP.md` przez `grep -n "\- \[ \]"`.

Gdzie co leży:
| Obszar | Pliki |
|---|---|
| Stan, powtórki (model pamięci), pasek słówka, mowa, porównanie odpowiedzi | `js/core.js`, `js/pamiec.js`, `js/pasek.js`, `js/mowa.js`, `js/porownanie.js` |
| Start, Słówka, fiszki, Ustawienia | `js/views/`, forma pytania na fiszkach `js/formy.js` |
| Wspólne zadania i nagłówek ćwiczeń | `js/more.js`, `js/zadania.js`, `js/exercise.js`, `js/cwicz.js` |
| Gramatyka | `js/kompendium.js`, `js/dzial.js`, `js/zestaw.js`, treść `data/kompendium.js` |
| Dodawanie słówek, słownik | `js/dodaj.js` (ekran), `js/dodaj-silnik.js`, `js/moje.js`, `js/slownik.js`, `js/paczka.js` |
| Mikrofon, nagrywanie, wymowa | `js/mikrofon.js`, `js/audio.js`, `js/mowienie.js` |
| Trening dnia, mówienie, lupa | `js/sesja.js`, `js/mowienie.js`, `js/szukaj.js` |
| Biznes i egzaminy, Artykuły | `js/biznes*.js` |
| Gry, test dnia, Wyniki | `js/material.js` (słówka do gier, ekran startowy), `js/games.js`, `js/games2.js`, `js/game.js`, `js/wyniki.js` |
| Razem przez internet (pokoje) | `js/razem.js`, `js/razem-gra.js`, `js/razem-zestaw.js`, `js/razem-sluch.js`, inne gry online `js/razem-{rodzaje,kto,bomba,kategorie,tabu,rozmowa}.js` |
| Profile, chmura | `js/profile.js`, `js/chmura.js`, baza `docs/supabase.sql` i `docs/supabase-v2.sql` |
| Skrzynka słówek (Skrót), punkty znajomych, powiadomienia | `js/skrzynka.js`, `js/punkty.js`, `js/push.js`, `supabase/functions/` |
| Wygląd | `css/1-…` do `css/11-…` (późniejszy nadpisuje), najpierw `--css` |
| Testy | `tests/t1_…` do `t7_…`, narzędzia `tests/apka.py` |

Zasady pracy:
- Każda zmiana zasady, liczby albo zachowania (także nowy mechanizm) ma w tym samym PR poprawkę w `docs/MECHANIZMY.md`.
- Po zmianie plików podbij wersję `V` w `sw.js` (nowy plik dopisz też do `FILES` i `index.html`).
- W trakcie pracy uruchamiaj tylko pasujące testy (`python3 tests/run.py nazwa` albo `t3`), a przed publikacją raz całość (ok. 7 min); ma przejść bez błędów.
- Plik, który przekracza ok. 25 kB, podziel; pierwsza linia komentarza mówi, co w nim jest.
- PR przez `gh api .../pulls` (GraphQL zablokowane).
- Przy większych zmianach dopisz znacznik `@@NAZWA` w kodzie i wiersz w `docs/MAP.md`.
- Nagrań głosu użytkownika nigdy nie zapisuj: tylko w pamięci, do wyjścia z ekranu.
- Język interfejsu: polski. Nie używaj pogrubień w tekstach apki.
- „Użyj roadmap.md i zrób wszystko, co ma zrobić sonnet medium / sonnet high / opus”: zrób wszystkie niezrobione zadania z tą etykietą z `ROADMAP.md`, według sekcji „Polecenia z etykietą modelu”.
