# Zasady wyglądu

Oba tryby (Codzienny i Biznesowy) mają ten sam układ. Różnią się kolorami, które ustawia `body[data-mode=sgh]`.

## Trzy poziomy
1. Karta główna `.lead` (`lead()` w `js/app.js`): najwyżej jedna na ekranie, na górze. To, co najlepiej zrobić teraz, z jednym dużym przyciskiem. Tylko ona ma cień.
2. Lista `.list` (`tile()` w środku, talie, `.toc`, `.words`, sąsiednie `details.card`): wiersze oddzielone cienką linią, bez ramki. Tak wygląda wszystko, co się przegląda i wybiera.
3. Spis działów `.menu`: wiersze z cienką linią w grupach (`.dzialy`), na telefonie jedna pod drugą, na komputerze obok siebie. Skróty na starcie `.tiles3`: małe kafelki tylko na telefonie.

Zwykła treść (tekst, formularz, zadanie) leży w `.card`: ramka, bez cienia.

## Kolor
- Niebieski, różowy i zielony tekst to zawsze der, die, das. Szare, żółte, fioletowe i beżowe tło to zawsze przypadki. Pomarańczowy to liczba mnoga i główny przycisk startu.
- Kolor działu (`--sec`, ustawiany przez `body[data-sec]`) barwi tylko ikony: Ucz się petrol, Mów oliwkowy, Gry glina, reszta szary. Nigdy nie barwi niemieckich słów.
- W trybie Biznesowym ikony mają jeden kolor (granat).

## Ikony
Jeden styl: obrys 1,8, zaokrąglone końce, siatka 24×24, bez wypełnienia i bez emoji. Rysunki są w `js/ikony.js` (`IC`), tam też tabela, który adres ma którą ikonę.

## Niebo i arkusz (`@@CSS-SWIT`)
Każdy ekran to obraz u góry i biały arkusz z zaokrąglonymi rogami pod nim. Codzienny („Świt”): niebo i góry. Biznesowy: jasnoszare tło, białe karty, granatowe akcenty, bez obrazków i ozdób (`@@CSS-MODE-SGH`).
- Start: plan dnia jako wejście na szczyt (`gora()`, `etapy()` w `js/views/start.js`, `@@CSS-SZLAK-DNIA`); wysokość sceny `--hh` jest tak dobrana, żeby „Zaczynamy” było widać bez przewijania. Na telefonie góra jest niska, a etapy z czasem stoją jako lista pod przyciskiem (`@@CSS-PLAN-LISTA`). Ukończenie: scena `hills()`.
- Fiszka: karta na cały ekran, pasek postępu zamiast scenerii, oceny Nie wiem / Trudne / Wiem przy dolnej krawędzi (`@@CSS-FISZKA`).
- Spis gramatyki: pod nazwą działu krótki przykład po niemiecku z wyróżnionym tym, o czym jest dział (`@@GRAM-PRZYKLAD`).
- Zwykły ekran: nagłówek `.ph` z granią (zmienna `--gran`), w biznesowym sam tekst. Na telefonie „wróć” i tytuł są w jednym wierszu, podtytuł do ok. 50 znaków, treść zaczyna się najdalej na 170 px; dłuższy opis `head()` stawia pod nagłówkiem.
- Cel dotyku: co najmniej 44 px (`tools/audyt.py`). Zwijana grupa na liście: `grupa()` w `js/app.js`, wygląda jak `tile()`.
- Ćwiczenie i fiszka: jasne tło (`--bg`), sam pasek postępu, zadanie na białej karcie, wynik na kolorowej karcie pod nim, przyciski przy dolnej krawędzi (`@@CSS-CWICZENIE`); górny pasek jest wtedy ukryty na telefonie.
- Listy (`@@CSS-JEDNOLITE`): wszędzie wiersze z cienką linią i gołe ikony, bez ramek; nagłówek sekcji to mały szary napis; zwijane części mają jedną strzałkę. Ramkę ma karta główna, pole i treść do czytania. Biznesowy na telefonie: listy na białych kartach.
- Pomarańczowy przycisk = zacznij naukę (start, powtórki, karta główna), niebieski = krok w zadaniu lub zapis.
Tło strony to `--card` (w biznesowym `--bg`), a `--bg` jest dla pól, kafelków i karty głównej. Kroje: Figtree w obu trybach (`fonts/`). Przyciski jednolite, bez gradientów.

## Zadania
- Luka `___` po odpowiedzi wypełnia się dobrą formą, a grupa z rodzajnikiem dostaje tło przypadku (`wypelnij()` w `js/more.js`), tylko gdy przypadek jest pewny.
- der, die, das stoją zawsze w tej kolejności i w swoich kolorach (`.opts.rodz`).

## Liczby
Wyniki to duże liczby z małym podpisem (`.nums`), bez tabel z ramkami. Wykres tylko wtedy, gdy ma co pokazać, inaczej jedno zdanie.

## Treść po rozwinięciu i w okienkach (`@@CSS-UKRYTE`, `@@CSS-OKIENKA`)
Jest mniejsza niż główne listy (te mają 1,125rem): nagłówek 1rem pogrubiony, treść 0,94rem, tłumaczenia i dopiski 0,88rem. Klikany wiersz ma co najmniej 44 px. Krótkie słówka stoją w dwóch kolumnach (`.words.pary`), całe zdania mają polski pod niemieckim. Pola do pisania nie schodzą poniżej 16 px, bo iPhone przybliża wtedy ekran. Artykuły, fiszki i tabele odmian zostają bez zmian.

## Komputer (`@@CSS-DESKTOP`, od 960 px)
Reguły są w jednym bloku na końcu `css/` i nie dotykają telefonu. Menu po lewej: działy; strony działu rozwijają się pod nim dopiero na jednej z nich (na stronie działu są już na liście, nie dublować). Nagłówek na całą szerokość, treść w kolumnie `--w` (1000 px, zadania i artykuły 760 px), listy i działy to zwykłe wiersze w dwóch kolumnach, bez ramek i kafelków (życzenie właściciela). Nagłówek podstrony ma najwyżej ok. 120 px, „wróć” stoi w nim po prawej. Start: pejzaż u góry, plan w poziomie, pod nim skróty i ostatnio dodane słówka. Dział gramatyki ma spis przyklejony z prawej (`@@CSS-SPIS`, od 1200 px). W zadaniu przyciski stoją pod odpowiedzią; cyfry 1–9 wybierają odpowiedź, Enter przechodzi dalej.
- Góry są tylko na starcie i w zakładkach. Podstrona (ma „wróć”) dostaje sam tytuł na białym tle (`@@CSS-CICHY-NAGLOWEK`).
- Start: niebo według godziny (`pora()`, `@@CSS-PORA`), przebyty szlak na pomarańczowo, flaga po zrobionym treningu (`S.zdobyte`). Do podglądu: `window.PORA='noc'`.
- Fiszka: pięć kropek znajomości pod słówkiem (`@@ZNASZ`).
- Krótka czynność nad ekranem (dodanie słówka, nowy folder, cel dnia) otwiera się w arkuszu od dołu (`arkusz()`), nie na nowej stronie. Arkusz stojący na dole ma uchwyt i zamyka się też przeciągnięciem w dół.
- Gramatyka: przy każdym dziale znaczek ćwiczenia i gwiazdka, bez napisów. W dziale najpierw zadania, potem „W skrócie” i pełny tekst.
- Górny pasek nie ma liczb: cel dnia to kółko wokół inicjału.
- Zadanie z polem do wpisania: „Sprawdź” stoi zaraz pod polem, a arkusz z polem jest u góry ekranu; nic nie może zależeć od miejsca przy klawiaturze.

## Po przeglądzie z grudnia 2026 (decyzje właściciela)
- Rogi: karty 0, przyciski i pola 10–14 px; wartości w zmiennych `@@CSS-WYMIARY`.
- Ustawienia to wiersze z przełącznikami; otwarta jest jedna sekcja naraz.
- Menu „…” w zadaniu i opcje wysuwają się arkuszem od dołu. Na telefonie „wróć” i tytuł stoją w górnym pasku.
- Lista słówek w talii: gęste wiersze z kropką znajomości, przyciski po dotknięciu wiersza.
