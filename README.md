# Bergdeutsch

Aplikacja do nauki codziennego niemieckiego. Czysty HTML, CSS i JS, bez budowania i bez serwera.

## Seria i przypomnienia

Seria rośnie, gdy zrobisz cel dzienny (domyślnie 30 odpowiedzi, zmiana w Ustawieniach). Przypomnienia ustawisz w Ustawieniach: codzienne wydarzenie w kalendarzu albo powiadomienia z apki (gdy jest otwarta lub w tle).

## Wyprawa i motywacja

Każda odpowiedź to metry wspinaczki. Są szczyty z pocztówkami, kombo, trzy misje dziennie ze skrzynią, schroniska ratujące serię, odznaki, Lawina (quiz na czas) i ranking profili na tym urządzeniu.

## Profile
Przy starcie wybierasz profil (opcjonalny PIN). Każdy ma osobne postępy i słówka, ale tylko w obrębie jednego urządzenia. PIN to nie zabezpieczenie.

## GitHub Pages
1. Załóż repozytorium, np. `bergdeutsch`.
2. Add file → Upload files, przeciągnij CAŁĄ zawartość tego folderu (z podfolderami css, js, data, icons) i zrób commit. `index.html` ma leżeć w głównym katalogu.
3. Settings → Pages → Deploy from a branch → `main` / `(root)`.
4. Po chwili apka jest pod `https://TWOJ-LOGIN.github.io/bergdeutsch/`.
5. Na telefonie: „Do ekranu początkowego” / „Zainstaluj aplikację”.

Repozytorium publiczne oznacza, że strona jest widoczna dla każdego. Postępy zostają w Twojej przeglądarce.

## Dodawanie treści
- słówka: `data/vocab1.js`, `data/vocab2.js`, `data/vocab3.js` … `data/vocab8.js` (`niemiecki~mnoga|polski|przykład z [luką]|tłumaczenie`)
- zdania: `data/sentences.js`, dialogi: `data/dialogs.js`, slang: `data/slang.js`, dialekt: `data/swiss.js`
- po zmianach podbij `V` w `sw.js`
