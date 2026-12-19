# Gemini jako generator materiałów

Gemini robi hurtową produkcję treści, a apka (albo ja, kilkoma poleceniami) wkłada je do środka. Poniżej: co już jest, czego brakuje i gotowe prompty. Wszystkie prompty zakładają, że jesteś Polakiem na poziomie B1/B2, uczysz się przed wymianą Erasmus w Liechtensteinie (od lutego) i chcesz swobodnie rozmawiać z lokalnymi.

## Co jest w apce teraz, czego brakuje

| Obszar | Jest | Brak (priorytet) | Jak wchodzi do apki |
|---|---|---|---|
| Słówka | 1606 w 49 taliach | tematy z listy poniżej (wysoki) | „Moje słówka” → „Wklej listę” (od ręki) |
| Zdania do dziur w rodzajnikach/końcówkach | ok. 780 dziur z istniejących zdań, tylko 71 w końcówkach przymiotników | ok. 300 nowych zdań z przymiotnikami (wysoki) | Gramatyka → Ćwicz → „Baza zdań” (od ręki) |
| Własne luki gramatyczne (Perfekt, Konjunktiv II, spójniki, przyimki, rekcja…) | brak (poza 3–6 pytaniami przy lekcji) | duży zbiór, 15 tematów (najwyższy) | to samo okno, format z klamrami `{ }` (od ręki) |
| Dialogi | 17 (ok. 150 linii) | 30–50 nowych do codziennych sytuacji (wysoki) | wklej mi, dopiszę do danych |
| Pytania small talk | 50 | 100 (średni) | wklej mi |
| Teksty do słuchania | 8 (neuronowy lektor) | 10–15 nowych (średni) | wklej mi, wygeneruję nagrania |
| Slang, zwroty | 61 | 80 szwajcarsko-niemieckich i młodzieżowych (niski) | wklej mi |

## 1. Zdania z rodzajnikami i przymiotnikami (dziury w rodzajniku i końcówce)

```
Jestem Polakiem (B1/B2) i uczę się niemieckiego przed wymianą Erasmus w Liechtensteinie. Wygeneruj 100 zdań po niemiecku z polskim tłumaczeniem do ćwiczenia z deklinacji.

Wymagania:
- Zdania 6–14 słów, naturalne, potoczne, poprawne. Tematy: studia, Erasmus, góry i narty, zakupy, jedzenie, transport, mieszkanie, praca dorywcza, urzędy, znajomi. Gdzie pasuje, słownictwo szwajcarskie (Velo, Trottoir, Znüni).
- W każdym zdaniu co najmniej jedna fraza rzeczownikowa z rodzajnikiem (der/die/das, ein/eine, kein, mein, dein), a w co najmniej 70% zdań także przymiotnik przed rzeczownikiem (np. „mit dem alten Rucksack”).
- Równomiernie: ok. 25% rodzaj męski, 25% żeński, 25% nijaki, 25% liczba mnoga.
- Przypadki: Akkusativ ok. 35%, Dativ ok. 35%, Nominativ ok. 20%, Genitiv ok. 10%.
- Przyimki z Akkusativ (durch, für, gegen, ohne, um), z Dativ (aus, bei, mit, nach, seit, von, zu) oraz zmienne (in, an, auf, über, unter, vor, hinter, neben, zwischen), tak żeby z kontekstu było jasne, czy to „wo?” czy „wohin?”.
- Żaden rzeczownik częściej niż 2 razy w całej liście.
- Każde zdanie ma mieć jednoznaczną poprawną odpowiedź.

Format wyjścia: TYLKO surowy tekst w bloku kodu, jedna linia na zdanie, bez numeracji i komentarzy:
niemieckie zdanie;polskie tłumaczenie
```

## 2. Własne luki gramatyczne (najwyższy priorytet)

Można wygenerować dowolny temat i wszystko ćwiczy się w jednym ćwiczeniu (Gramatyka → Ćwicz → tryb „Własne luki”). Poprawna opcja jest zawsze pierwsza, apka sama miesza kolejność.

```
Jestem Polakiem (B1/B2), uczę się niemieckiego przed wymianą Erasmus w Liechtensteinie. Wygeneruj ćwiczenia z lukami do gramatyki. Dla KAŻDEGO z poniższych tematów po 15 zdań (razem 225):

1. Perfekt: haben czy sein (Ich {bin/habe/war} nach Hause gegangen.)
2. Perfekt: poprawna forma Partizip II (Wir haben gestern Pizza {gegessen/gegessst/geessen}.)
3. Präteritum sein/haben i czasowników modalnych (war, hatte, konnte, musste, wollte)
4. Konjunktiv II: wäre, hätte, würde, könnte (Wenn ich Zeit {hätte/habe/hatte}, würde ich kommen.)
5. Spójniki i szyk: weil, dass, obwohl, wenn, als, damit, ob (do wyboru: spójnik; zdanie jest jednoznaczne po polsku)
6. Wenn czy als (przeszłość jednorazowa vs powtarzalna)
7. Przyimki z ustaloną rekcją: warten auf, sich freuen auf/über, denken an, sich interessieren für, Angst haben vor (Ich warte {auf/an/für} den Bus.)
8. Przyimki zmienne: wo? czy wohin? (Ich hänge das Bild an {die/der} Wand.)
9. Zaimki zwrotne i osobowe w Akkusativ i Dativ: mir/mich, dir/dich, ihm/ihn (Kannst du {mir/mich} helfen?)
10. Zaimki względne: der/die/das/dessen/denen (Das ist der Mann, {der/den/dem} ich gestern getroffen habe.)
11. Passiv: wird/wurde/worden/geworden (Das Haus {wurde/wird/worden} 1990 gebaut.)
12. Stopniowanie: Komparativ i Superlativ (besser, am besten, mehr, lieber, am liebsten)
13. Przeczenie: nicht czy kein (Ich habe {keine/nicht} Zeit.)
14. um … zu / damit / ohne … zu / statt … zu (Ich lerne Deutsch, {um/damit/zu} in Liechtenstein zu studieren.)
15. Czasowniki rozdzielne i zwrotne: poprawna forma w zdaniu (Ich {stehe/aufstehe/stehe auf} um sieben auf.)

Zasady:
- Zdania 6–14 słów, naturalne, potoczne, tematy z życia studenta: studia, Erasmus, góry i narty, zakupy, jedzenie, transport, mieszkanie, praca dorywcza, urzędy, znajomi.
- Każda luka ma dokładnie jedną poprawną odpowiedź i 2–3 wiarygodne błędne opcje, takie, jakie robi Polak (np. pomylenie haben/sein, złego przypadku).
- Jedna luka na zdanie. Poprawna opcja ZAWSZE pierwsza.
- Opcje mogą być jednym wyrazem albo krótką frazą (bez „/” wewnątrz opcji).

Format wyjścia: TYLKO surowy tekst w bloku kodu, jedna linia na zdanie, bez numeracji i nagłówków tematów:
Zdanie z {poprawna/błędna1/błędna2} luką.;polskie tłumaczenie
```

## 3. Słówka z brakujących tematów

Dołącz plik `bergdeutsch-slowka.tsv` (lista tego, co już jest), żeby nie powtarzał. Powtórz prompt dla każdego tematu osobno, po 60 słówek.

Tematy do zlecenia: życie w Szwajcarii i Liechtensteinie (Gemeinde, Anmeldung, Abo, Kehrichtsack, Znüni, Billett, Franken); bank i ubezpieczenie (Krankenkasse, Konto eröffnen, Überweisung); uczelnia (Semesterbeitrag, Prüfungsanmeldung, Studierendenausweis, Vorlesungsverzeichnis); siłownia i sport; randki i relacje; emocje i potoczny język młodych; partykuły modalne (halt, eben, doch, mal, ja, schon, eigentlich) ze zdaniami; kolokacje czasownik + rzeczownik (eine Entscheidung treffen); czasowniki z przyimkami; idiomy codzienne.

```
Dołączam plik bergdeutsch-slowka.tsv z moimi dotychczasowymi słówkami (kolumna „niemiecki”). Wygeneruj 60 NOWYCH słówek lub zwrotów na temat: [TEMAT].

Zasady:
- Nie powtarzaj niczego z pliku.
- Rzeczowniki z rodzajnikiem (der/die/das). Czasowniki w bezokoliczniku.
- Każdy wpis ma zdanie przykładowe po niemiecku (6–12 słów), w którym słówko występuje dokładnie w podanej formie.
- Polskie tłumaczenie krótkie i konkretne. Wariant szwajcarski zaznacz w nawiasie w polu polskim, np. „bilet (CH)”.

Format: TYLKO surowy tekst w bloku kodu, jedna linia na wpis, trzy pola rozdzielone tabulacją, bez nagłówka:
niemiecki<TAB>polski<TAB>zdanie przykładowe po niemiecku
```

Wynik wklejasz w „Moje słówka” → „Wklej listę”.

## 4. Dialogi (wklej mi wynik)

```
Napisz 20 krótkich dialogów po niemiecku z polskim tłumaczeniem dla Polaka (B1/B2) po wymianie Erasmus w Liechtensteinie. Sytuacje: powitanie nowych współlokatorów, zakupy w Coopie, bilet na autobus LIEmobil, wypożyczalnia nart, kolejka do wyciągu, lekarz, urząd gminy (Anmeldung), bank, spóźnienie na zajęcia, rozmowa z profesorem o egzaminie, impreza studencka, zgubiony telefon, awaria w mieszkaniu, plany na weekend, kolacja w restauracji, pytanie o drogę, rozmowa o pogodzie i lawinach, wynajem pokoju, praca dorywcza w hotelu, rozmowa telefoniczna.

Zasady: 8–10 kwestii, dwie osoby (jedna to „Du” = ja, uczący się), naturalnie, potocznie, poprawnie. Każda kwestia ma tłumaczenie. W każdym dialogu 2–3 konstrukcje z Perfekt, Konjunktiv II lub zdania podrzędnego.

Format: blok kodu, najpierw linia z tytułem po polsku (zaczyna się od #), potem linie „Mówiący|niemiecka kwestia|polskie tłumaczenie”, dialogi oddzielone pustą linią:
# Tytuł dialogu
Lena|Hoi! Du musst der neue Mitbewohner sein, oder?|Cześć! Ty pewnie jesteś nowym współlokatorem?
Du|Genau, ich bin Bartosz.|Dokładnie, jestem Bartosz.
```

## 5. Pytania small talk (wklej mi wynik)

```
Wygeneruj 100 pytań, które lokalni (Szwajcarzy, Liechtensteińczycy, studenci z Niemiec) realnie zadają na imprezie, w kolejce, w kawiarni i na zajęciach nowo poznanej osobie. Format: pytanie po niemiecku;tłumaczenie po polsku, jedna linia, w bloku kodu. Potocznie, poprawnie, różne tematy (skąd jesteś, co studiujesz, narty, pogoda, plany, jedzenie, muzyka, podróże).
```

## 6. Teksty do słuchania (wklej mi wynik, zrobię nagrania)

```
Napisz 12 krótkich tekstów do ćwiczenia słuchania po niemiecku w stylu serwisu informacyjnego (po 90–120 słów): lokalne wiadomości z regionu Alp, uczelnia, transport, pogoda i narty, ceny, ciekawostki. Do każdego 3 pytania sprawdzające rozumienie (po niemiecku, z krótką poprawną odpowiedzią). Poziom B2. Wymyślone fakty i liczby, bez prawdziwych osób.
Format: blok kodu, najpierw „# Tytuł”, potem tekst jednym akapitem, potem 3 linie „Frage: ... | Antwort: ...”.
```

## Praktyczne uwagi

- Zawsze przeglądaj wyniki Gemini: bywa, że myli rodzaj rzeczownika albo daje zdanie, w którym dwie opcje są poprawne.
- Do ćwiczeń z lukami wystarczy najpierw wypróbować 15 zdań jednego tematu. Jeśli jakość jest zła, popraw prompt zamiast czyścić wynik ręcznie.
- Pytania do tekstów i dialogów wklejasz mi w czacie. Nowe zdania i słówka możesz sam wkleić w apce.
