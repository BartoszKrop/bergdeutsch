# Słownik w apce: analiza i projekt (2026-12-24)

Cel: wpisuję cokolwiek po polsku albo niemiecku i od razu mam właściwe słówko z rodzajnikiem, dobrym znaczeniem, synonimami i zdaniem. Także bez internetu.

## Wniosek

Słownik ma być w apce, nie w sieci. Supabase zostaje do tego, czego gotowy słownik nie da: poprawek, brakujących słów i wspólnych uzupełnień. Tłumacz maszynowy jest ostatnią deską ratunku i nic nie zapisuje bez zgody użytkownika.

## Pomiary

Źródła z pakietów Ubuntu i PyPI: FreeDict/WikDict de-pl i pl-de (wydanie 2022), german-nouns (rodzaj, liczba mnoga, formy), OpenThesaurus (wydanie 2016). Lista częstości: wordfreq.

| Co | Wynik |
|---|---|
| Hasła niemieckie z polskim znaczeniem (oba kierunki razem), 2027-01-01 | ok. 39,9 tys. (polskich ok. 39,4 tys.) |
| Rozmiar całej paczki po kompresji (gzip -9), 2027-01-01 | ok. 1,6 MB, w tym formy odmienione (nagrania to 61 MB) |
| 1000 najczęstszych słów niemieckich / 1001–3000 / 3001–5000 (z taliami apki), 2027-01-01: jakakolwiek odpowiedź (pewna) | 98% / 98% / 97% (98% / 96% / 92%) |
| 1000 najczęstszych słów polskich / 1001–3000 / 3001–5000, jak wyżej | 99% / 99% / 98% (99% / 98% / 96%) |
| Słowa „z życia” na Erasmusie: 55 niemieckich, 50 polskich (lista ręczna) | 53 i 41 |
| Trafne pierwsze tłumaczenie pl→de, 60 słów (ocena ręczna) | 41 w kolejności słownika, 58 po rankingu |
| 50 celowo trudnych słów w pl.wiktionary na żywo | 42 (de.wiktionary dokłada 1) |
| Słowa z więcej niż jednym znaczeniem | 26% |
| Synonimy: pierwszy z brzegu z tezaurusa bez wspólnego polskiego znaczenia | 79% słów |
| Zapytania obecnej wersji do Wikisłownika na jedno nowe słowo | 3–8, jedno po drugim |
| Pary zdań de-pl już w apce / częste słowa, które mają w nich zdanie | 2581 / 37% |

Procenty dla list częstości liczą także literówki i domysły jako odpowiedź (w nawiasie bez nich). Są zaniżone: w próbce braków mniej więcej połowa to nazwy własne, skróty i źle sprowadzone formy.

## Co jest słabe w wersji z PR #68

1. Zapamiętuje odpowiedzi na zapytania, nie słowa: „hunde”, „Hunde” i „Hund” to trzy osobne wpisy.
2. Wpisy słownikowe i maszynowe są zamrożone. Błąd tłumacza albo parsera zostaje u wszystkich.
3. Synonimy bierze z pierwszego znaczenia, nawet gdy wybrano inne (das Schloss: kłódka dostaje synonimy pałacu).
4. Baza startuje pusta, więc długo nie pomaga.
5. Pierwsze tłumaczenie bywa rzadkie: skręcić → zwirbeln zamiast abbiegen.
6. Mała litera wygrywa z sensem: „reihen” zapisane jako czasownik ze znaczeniem „seria” (powinno być die Reihe).

## Projekt

### Warstwy, od najszybszej
1. Talie apki i własne słówka.
2. Paczka w apce (`data/slownik/`), wczytywana dopiero przy polu dodawania i dotknięciu słowa.
3. Wspólna baza w Supabase: poprawki i uzupełnienia, pobierane raz dziennie w tle jako różnica, nie przy każdym słowie.
4. pl.wiktionary na żywo (najlepsze dla polskich znaczeń), potem de.wiktionary (rodzajnik, odmiana, zdania).
5. Złożenia: Skigebiet = Ski + das Gebiet, z podpowiedzią znaczenia do zatwierdzenia.
6. Tłumacz maszynowy: tylko podpowiedź w polu, zapis po zatwierdzeniu.

### Jedno hasło
`lemat, część mowy, rodzaj, liczba mnoga, znaczenia[]`, a każde znaczenie ma `polskie[], krótki opis, synonimy[], zdanie de, zdanie pl, źródło, wersja`. Osobna tabela `forma → lemat`. Słówko użytkownika wskazuje na konkretne znaczenie, więc fiszka, synonimy i zdanie pasują do siebie.

### Ranking znaczeń
Punkty za: obecność w taliach apki, zgodność obu kierunków słownika, częstość słowa w języku, kolejność w słowniku. Czasowniki dokonane prowadzą do niedokonanych i odwrotnie.

### Synonimy
Tylko potwierdzone: wspólne polskie znaczenie. Bez tego słowo może być pokazane jako „podobne”, ale nie wpływa na ocenę.

### Zdania
Najpierw zdania z apki (mają polskie tłumaczenie i nagranie), potem de.wiktionary, potem partia przygotowana jednorazowo i przejrzana.

### Pole dodawania
Skoro słownik jest lokalny, podpowiedzi pojawiają się w trakcie pisania, w obu językach: „zam” → das Schloss (kłódka), die Burg, der Reißverschluss. Dotknięcie dodaje.

### Supabase
- `slownik_poprawki`: znaczenie, nowa treść, kto, stan (nowa, przyjęta). Swoją poprawkę widzisz od razu, inni po przyjęciu przez admina.
- `slownik_braki`: czego szukano i nie znaleziono, z licznikiem. To lista do kolejnego uzupełnienia paczki.
- Obecna tabela `bergdeutsch_slownik` do wyczyszczenia i zastąpienia.
- Darmowy projekt zasypia po tygodniu bez ruchu, więc apka nie może od niego zależeć.

### Tłumacz
- MyMemory: zostaje jako ostatni krok.
- Gemini API za darmo: odpada dla apki udostępnianej osobom w Europie (regulamin wymaga płatnej usługi). Jednorazowe przygotowanie treści poza apką to co innego.
- DeepL: nie działa z przeglądarki, potrzebna funkcja po stronie serwera i konto.

### Kontrola jakości
`tests/slownik.json`: ok. 200 par „wpisane → oczekiwane” (formy, polskie słowa, aspekty, literówki, potoczne). Zmiana, która obniża wynik, nie przechodzi. Próg na start: 95% trafnej pierwszej podpowiedzi albo właściwa w pierwszej trójce w 98%.

### Licencje
FreeDict/WikDict i Wikisłowniki: CC BY-SA (podać źródło, plik danych zostaje na tej samej licencji). OpenThesaurus: LGPL. Informacja w „O aplikacji” i w `data/slownik/LICENCJA.md`.

## Czego nie sprawdzono
- Czasu odpowiedzi na prawdziwym telefonie.
- Zdań z Tatoeba (strona wymaga potwierdzenia, że nie jest się botem).
- Pełnego zrzutu pl.wiktionary (ok. 44,6 tys. haseł niemieckich): lepsze pokrycie niż FreeDict, ale trzeba go pobrać poza tym środowiskiem.

## Poprawianie treści słownika

- `tools/slownik/braki.txt`: częste niemieckie słowa, których nie ma w źródłach (`słowo|znaczenia`); rodzaj i liczbę mnogą dokłada `build.py`.
- `tools/slownik/reczne.txt`: poprawki, które wygrywają ze źródłami (`de|`, `pl|`, `sich|`, `bez|`).
- Typy wierszy w `reczne.txt` są opisane w jego nagłówku; `usun|`, `forma|` i `formapl|` usuwają hasło i dopisują formy odmienione.
- Potem `python3 tools/slownik/build.py <katalog z danymi>`, `node tests/slownik/test.js`, nowa `WERSJA_PACZKI` w `js/paczka-siec.js` i nowe `V` w `sw.js`.
- Bez źródeł (albo gdy budowa z nich wyraźnie różni się od paczki w repo): `python3 tools/slownik/nanies.py` nanosi `braki.txt` i `reczne.txt` wprost na `data/slownik/*.txt`; wymaga tylko `wordfreq` i `simplemma`, drugie uruchomienie nic nie zmienia. Rodzaj i liczbę mnogą nowego rzeczownika trzeba wpisać w wierszu `de|`. Na 2027-01-01 budowa z pakietów Ubuntu 24.04 dawała o ok. 2,3 tys. haseł mniej niż paczka w repo, więc paczkę zaktualizowano przez `nanies.py`.
- Kolejność przy tej samej pisowni (`nadzieja` i imię `Nadzieja`) ustala `kolejnosc()` w `js/paczka.js`: słowo pospolite przed nazwą własną, chyba że nazwa jest po niemiecku wyraźnie częstsza.
- Znaczenie z dopiskiem w talii („rak (na but)”) nie wygrywa z głównym znaczeniem.
- „ss” zamiast „ß” (Strasse, heissen) jest rozpoznawane.
