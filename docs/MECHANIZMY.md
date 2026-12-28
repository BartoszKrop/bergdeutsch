# Jak działa Bergdeutsch

Opis zasad działania apki: co się z czym liczy i dlaczego. Gdzie leży kod, mówi `docs/MAP.md`.
Stan na v133 (28.12.2026). Zmieniasz zasadę, liczbę albo zachowanie opisane tutaj: popraw ten plik w tym samym PR.
Szukaj po nagłówkach: `grep -n "^##" docs/MECHANIZMY.md`.

## Całość
- Statyczna strona (HTML, CSS, JS bez budowania) na GitHub Pages; merge do `main` publikuje.
- Wszystko działa z danymi w przeglądarce (localStorage). Supabase służy do wspólnych profilów, słownika i gry razem.
- Trasy to adresy `#/nazwa/…` (`ROUTES`, router w `js/plan.js`). „Wróć” do tego samego adresu rysuje ekran od nowa.

## Stan i zapis
- Jeden obiekt `S` na profil: `srs` (karty), `custom` (własne słówka), `folders`, `days` (odpowiedzi dziennie), `met` (dni z celem), `xp`, `rating`, `mode` i ustawienia.
- `save()` zapisuje do localStorage; gdy w międzyczasie zapisała inna karta przeglądarki, stany są łączone.
- Zmiana struktury `S` idzie przez `migrate()` i `SAVE_V` (teraz 12) w `js/core.js`.

## Profile i chmura
- Profile (`js/profile.js`) rozdzielają postępy; PIN i „admin” (profil Bartek) to umowa, nie zabezpieczenie.
- Chmura (`js/chmura.js`) wymaga wspólnego kodu; na stronie github.io ustawia się sam.
- Wysyłka: w trakcie nauki najwyżej raz na minutę, poza tym przy powrocie do apki, odzyskaniu sieci i wyjściu.
- Łączenie dwóch urządzeń: z dwóch wersji karty wygrywa później ćwiczona, liczniki sumują przyrosty.
- Na urządzeniu zostają: głos, motyw, rozmiar tekstu, tryb, folder i kilka drobiazgów.

## Słówka: talie i stosy
- Talie to teksty `de|pl|przykład|tłumaczenie` w `data/vocab*.js`. To samo słowo w dwóch taliach ma jedną kartę.
- Dwa stosy: codzienny i biznesowy (talie z grupy „sgh” oraz słówka dodane w trybie Biznesowym). Widać tylko stos bieżącego trybu.
- Słówko należące do obu stosów ma wspólny postęp.
- „Moje” to słówka dodane samemu i oznaczone gwiazdką.

## Znajomość słówka i powtórki
Pasek 0–100 na każdym słówku (`js/pasek.js`, `rate()` w `js/core.js`).

| Dobra odpowiedź | Punkty |
|---|---|
| fiszki: całe zdanie | 24 |
| fiszki: pisanie słówka | 20 |
| fiszka „Wiem” | 16 |
| fiszki: luka | 12 |
| fiszki: wybór z czterech | 10 |
| luka (ćwiczenia) | 8 |
| fiszka „Trudne” | 6 |
| słówko w dobrym zdaniu | 4 |
| wybór z kilku (ćwiczenia) | 3 |
| pary, sprint | 2 |

- Pod słówkiem widać sam pasek, bez liczby; procent pokazuje się na 2 sekundy po dotknięciu.
- Jednego dnia słówko zyskuje najwyżej 30 pkt.
- Błąd na fiszce: −20%, drugi z rzędu −40%, trzeci i dalej −60%; słówko wraca po 10 minutach.
- Błąd w ćwiczeniu pobocznym (`punkt()`): połowa tej straty, powtórka najpóźniej jutro. Ćwiczenia poboczne nie dodają słówek do nauki.
- Odstęp w dniach: 1,049^pasek, od 1 do 120. Pierwsza dobra po błędzie: 35% tego. Od 7 dni dochodzi losowe ±10%.
- Porcja powtórek (10, 20, 40 albo wszystko): najpierw mocno zaległe, z krótkim paskiem i świeżymi błędami.
- Losowanie do ćwiczeń: szansa maleje z paskiem (poniżej 25 pkt pełna, od 80 pkt 5%); ćwiczone dziś 4 razy rzadziej.
- W zadaniu najpierw do 3 własnych słówek, których jeszcze w zadaniach nie było, i do połowy z pomylonym rodzajnikiem; resztę dobiera pasek.
- Fiszki pytają w formie zależnej od paska (tabela w „Fiszki”). Pole `stage` (po 3 ocenach „Wiem”) zostaje w statystykach, o formie nie decyduje.
- „Znane” w statystykach: odstęp co najmniej 7 dni.

## Fiszki
- Rundy po 10. Po rundzie można powtórzyć nieumiane; powtórka nie zmienia już zapisanej oceny, dobra tylko przesuwa na jutro.
- Nowe słówka najpierw 5 do przeczytania, potem pytania o nie.
- Nowe: domyślnie 10; do 7 z 10 to własne, reszta przeplatana z talii według ważności.
- Ocenę można cofnąć przez 3 sekundy. „Powtórz te” po sesji nie zmienia terminów.

### Forma pytania (`js/formy.js`)
Od najłatwiejszej: wybór, luka, fiszka, pisanie.

| Pasek | Forma | Punkty |
|---|---|---|
| nowe lub poniżej 10 | wybór z czterech (klawisze 1–4, „Nie wiem”) | 10 |
| 10–24 | luka w zdaniu z przykładu, pod nią tłumaczenie zdania i szukane słowo po polsku | 12 |
| 25–64 | fiszka | 16 („Trudne” 6) |
| od 65 | pisanie słówka | 20 |
| od 80, co druga odpowiedź, bez świeżych błędów | całe zdanie po niemiecku (przykład ma 3–9 słów) | 24 |

- Małe „Wiem” obok „Nie wiem” pomija słówko: pasek skacze do 80 (kolejne pominięcie +10), więc wraca po ok. 6 tygodniach. Bez punktów i bez wpływu na cel dnia, można cofnąć przez 3 sekundy. „Nie wiem” liczy się jak błąd. W ćwiczeniach z wpisywaniem „Wiem” działa tak samo i nie obniża wyniku.
- Każdy błąd z rzędu cofa o jedną formę, najniżej do wyboru.
- Bez przykładu z dokładnie jedną luką i tłumaczeniem zamiast luki jest fiszka; bez 3 błędnych odpowiedzi zamiast wyboru też.
- Błędne odpowiedzi w wyborze: z tego samego stosu, najpierw ta sama talia i część mowy; nigdy o wspólnym znaczeniu.
- W luce: rodzajnik lub „sich” dopisane do słówka nie szkodzi, a dobre słówko w złej formie liczy się jak „Trudne”.
- W całym zdaniu: dobre szukane słowo przy błędach w reszcie liczy się jak „Trudne” (bez kary).
- „Bez pisania, same fiszki” w menu „…” wyłącza wszystkie formy poza fiszką; „powtórz te” po sesji to zawsze fiszki.

## Ocena wpisanej odpowiedzi
- `judge()` (`js/exercise.js`) daje: dobrze, prawie (zaliczone) albo źle.
- Prawie: brak umlautu lub jedna literówka w słowie od 5 liter, z niezmienioną końcówką.
- Błąd w rodzajniku, zaimku, końcówce albo umlaut zmieniający znaczenie (wurde/würde) to źle.
- W prostych zdaniach uznawany jest też inny poprawny szyk.
- Synonim zamiast szukanego słowa nie jest błędem: żółty panel z właściwym słówkiem, pasek bez zmian, powtórka jutro. Synonimy rozpoznaje po wspólnym polskim znaczeniu w taliach i w słowniku apki.

## Ćwiczenia
- Wspólna pętla `quizRun` (`js/more.js`): błędne zadanie nie wraca w tej samej rundzie. Na końcu można powtórzyć same błędy albo je pominąć, tak jak w fiszkach i tłumaczeniach; wracają później w zwykłych powtórkach.
- Niedokończona seria czeka do końca dnia: po wyjściu i powrocie jest to samo zadanie i ten sam wynik. Tłumaczenia pamiętają ją także po zamknięciu apki, ćwiczenia do jej zamknięcia. „Zacznij od nowa” jest w menu „…”.
- W tłumaczeniach „Nie wiem” od razu pokazuje wzorzec, „Wiem” pomija zdanie jako znane.
- Poziomy: Prościej (wybór, klocki), Trudniej (wpisywanie), Całe zdanie.
- Typy w `#/cwicz` (`js/zadania.js`): luki, szyk, rodzajniki, pary, pisanie, czasowniki, odmiana, przypadki, budowanie zdania, kolokacje, wypełniacze.
- Tłumaczenia: zdania mają własne karty (`s:…`) w tym samym systemie powtórek; mieszanka to własne, zaległe, potknięcia i nowe.
- Słuch i mówienie można wyłączyć na stałe albo do końca dnia (`js/cisza.js`).
- Mikrofon: słucha do dotknięcia „Gotowe” (pasek na dole) albo drugiego dotknięcia przycisku; pauzy nie przerywają. Sam kończy po 30 s ciszy albo w tłumaczeniu i wymowie, gdy powiedziane jest już całe poprawne zdanie.
- Nagrania głosu są tylko w pamięci, do wyjścia z ekranu; nigdzie się nie zapisują.

## Trening dnia
- Etapy zależą od długości sesji: powtórki (gdy są), nowe słówka, ćwiczenie dnia; od 15 min tłumaczenia, od 20 dialog, od 40 symulacja i mówienie.
- Przeżywa zamknięcie apki, ale tylko tego samego dnia. Etap można pominąć.
- Gdy zaległych powtórek jest ponad 60, nowych słówek jest o połowę mniej.

## Cel, seria, ranking
- Cel dzienny: liczba odpowiedzi (domyślnie 30). Seria to kolejne dni z celem.
- Zamrożenia: najwyżej 2, nowe co 7 dni serii, zużywane same po 1–2 opuszczonych dniach.
- Punkty rosną z odpowiedziami; od 10 dobrych z rzędu jest punkt ekstra.
- Test dnia: 12 pytań, te same dla wszystkich, jedna próba, 10 s na pytanie (20 s przy wpisywaniu). Wyjście liczy się jako błędy.
- Ranking startuje od 800, zmienia się po teście, spada o 5 za dzień bez testu (nie niżej niż 600).
- Kontrakt: stawka 15, 40 lub 100 punktów rankingu na 3, 7 lub 14 dni z celem.

## Tryb Biznesowy
- Przełącznik w lewym górnym rogu. Osobny stos słówek, egzaminy SGH, inne menu.
- Nic nie liczy się do celu, serii, punktów ani rankingu (`freeMode()`); powtórki słówek działają normalnie.
- „Ucz się słówek” na starcie: do 15 zaległych i 5–15 nowych, razem ok. 20 (im mniej zaległych, tym więcej nowych). Pasek, formy pytań i odstępy są te same co w trybie codziennym, tylko na słówkach biznesowych.
- Zadania egzaminu losowane bez powtórek, aż pula się wyczerpie.

## Dodawanie słówek i słownik
- Kolejność szukania: paczka słownika w apce (bez sieci), Wikisłownik, tłumacz MyMemory (ma dzienny limit).
- Samo zapisuje się tylko to, co jest w słowniku. Literówka, zwrot, złożenie i tłumaczenie maszynowe czekają na zatwierdzenie.
- Bez internetu słowo zapisuje się i sprawdza później.
- Uzupełnienia i braki słownika są wspólne przez Supabase (`js/wspolne.js`).
- Dotknięcie niemieckiego słowa w tekście: znaczenie; dwa dotknięcia: dodanie.
- Folder fiszek można wysłać linkiem; cały zestaw siedzi w adresie.

## Razem przez internet
- Egzamin testowy (Business): „Losuj egzamin” daje luki, pismo i temat ustny do zrobienia samemu. Jest zapisany tylko w telefonie, działa bez internetu i nikogo nie zaprasza; teksty ocenia się samemu z listy kontrolnej. „Rozwiąż z kimś” zamienia go w pokój z tymi samymi zadaniami i dotychczasowymi odpowiedziami.
- Pokój z czteroliterowym kodem, do 8 osób, stan w Supabase (`docs/supabase.sql`).
- Apka pyta o zmiany co 1 s (bomba i „kto pierwszy” co 0,6 s, zestaw i kategorie co 2,5 s), w tle wcale.
- Gry: pojedynek i jego warianty, bomba, tabu, kategorie. Zestaw zadań: cudzą odpowiedź widać po oddaniu swojej, potem wzajemna ocena.
- Stare pokoje baza usuwa po 60 dniach bez zmian.

## Aktualizacje i offline
- `sw.js` trzyma pliki w pamięci pod numerem `V`. Nowa wersja pobiera się w tle i włącza przy następnym otwarciu, na Starcie.
- Po zmianie plików trzeba podbić `V`, a nowy plik dopisać do `FILES` i `index.html`.
