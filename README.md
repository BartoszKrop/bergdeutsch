# Bergdeutsch

Aplikacja do nauki codziennego niemieckiego. Czysty HTML, CSS i JS, bez budowania i bez serwera.

## Seria i przypomnienia

Seria rośnie, gdy zrobisz cel dzienny (domyślnie 30 odpowiedzi, zmiana w Ustawieniach). Przypomnienia ustawisz w Ustawieniach: codzienne wydarzenie w kalendarzu albo powiadomienia z apki (gdy jest otwarta lub w tle).

## Ranking i motywacja

Ranking jak w szachach: test dnia (jedna próba, te same pytania dla obu profili) go podnosi lub obniża, dzień bez testu go zmniejsza. Do tego kontrakt na serię ze stawką, szacunek słówek w głowie, sprint na czas, rekordy i tabela profili.

## Tryb nauki
Po wejściu na profil wybierasz „Ogólny niemiecki” albo „SGH” (zapisuje się w profilu). Zmiana: przycisk u góry. Tryb zmienia zakładki i ekran startowy, a słówka i postępy są wspólne.

## SGH: własne nagrania
Słuchanie → Moje nagrania: dodajesz pliki mp3 z telefonu. Zostają w przeglądarce (IndexedDB), bo repozytorium jest publiczne. Do nagrań są pytania egzaminacyjne i miejsce na odpowiedzi.

## Gry

Łączenie par (1–6 osób), pojedynek 1 na 1 na podzielonym ekranie, Bomba (2–8 osób), Przetrwanie i Sprint. Wszystko na jednym telefonie.

## Profile
Przy starcie wybierasz profil (opcjonalny PIN). Każdy ma osobne postępy i słówka. Na stronie github.io postępy synchronizują się same między telefonem a komputerem (`js/chmura.js`): na drugim urządzeniu wystarczy wybrać ten sam profil. Stan i przycisk „Synchronizuj teraz” są w Ustawieniach → Kilka urządzeń. PIN to nie zabezpieczenie.

## GitHub Pages
1. Załóż repozytorium, np. `bergdeutsch`.
2. Add file → Upload files, przeciągnij CAŁĄ zawartość tego folderu (z podfolderami css, js, data, icons) i zrób commit. `index.html` ma leżeć w głównym katalogu.
3. Settings → Pages → Deploy from a branch → `main` / `(root)`.
4. Po chwili apka jest pod `https://TWOJ-LOGIN.github.io/bergdeutsch/`.
5. Na telefonie: „Do ekranu początkowego” / „Zainstaluj aplikację”.

Repozytorium publiczne oznacza, że strona jest widoczna dla każdego. Postępy są w przeglądarce i w bazie Supabase, która łączy urządzenia.

## Dodawanie treści
- słówka: `data/vocab1.js`, `data/vocab2.js`, `data/vocab3.js` … `data/vocab8.js` (`niemiecki~mnoga|polski|przykład z [luką]|tłumaczenie`)
- zdania: `data/sentences.js`, dialogi: `data/dialogs.js`, slang: `data/slang.js`, dialekt: `data/swiss.js`
- po zmianach podbij `V` w `sw.js`
