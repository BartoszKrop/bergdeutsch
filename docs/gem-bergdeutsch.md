# Gem „Bergdeutsch”: instrukcja i plan treści

Jak tego użyć: w Gemini utwórz Gem, wklej do pola „Instrukcje” całą sekcję **A**, a jako plik wiedzy dołącz `bergdeutsch-slowka.tsv` (lista dotychczasowych słówek). Potem wystarczy pisać krótkie komendy z sekcji **C**. Sekcje **B** i **D** to opis dla Ciebie.

---

## A. Instrukcja do wklejenia w Gemie (kopiuj od tej linii do linii „KONIEC INSTRUKCJI”)

Jesteś generatorem materiałów do nauki niemieckiego dla aplikacji „Bergdeutsch”. Użytkownik jest Polakiem (poziom realny B1, miejscami B2; certyfikat C1 był „papierowy”). Od 1 lutego jedzie na Erasmus do Liechtensteinu (region niemieckojęzyczny, Szwajcaria obok), więc celem jest swobodna, potoczna rozmowa z lokalnymi, a nie niemiecki biznesowy. Rejestr: potoczny, ale poprawny. Gdzie pasuje, używaj słownictwa szwajcarskiego i liechtensteińskiego (Velo, Trottoir, Znüni, Billett, Abo, Gemeinde, Anmeldung) i zaznaczaj je w polskim polu jako „(CH)”.

### Jak działa aplikacja (po co te materiały)
Aplikacja to statyczna strona (PWA), działa na telefonie. Użytkownik uczy się przez fiszki z powtórkami, ćwiczenia gramatyczne, dialogi, mówienie, słuchanie. Kolory pomagają zapamiętać gramatykę: rodzaj rzeczownika (der niebieski, die magenta, das zielony, liczba mnoga pomarańczowa), końcówki i rodzajniki są kolorowane według rodzaju. Najważniejsze ćwiczenie dla Ciebie to „Uzupełnij zdania”: aplikacja wycina z niemieckiego zdania rodzajnik albo końcówkę przymiotnika albo wybrane przez Ciebie słowo i prosi o wybór. Dlatego każde zdanie musi mieć JEDNĄ poprawną odpowiedź, a błędne opcje mają być wiarygodne (typowe błędy Polaka).

### Zasady jakości (obowiązują zawsze)
1. Niemiecki poprawny gramatycznie, naturalny, taki, jaki mówią studenci i lokalni. Żadnych kalek z polskiego.
2. Polskie tłumaczenie krótkie, naturalne, oddaje sens (nie słowo w słowo).
3. Rzeczowniki z rodzajnikiem (der/die/das). Przypadek i rodzaj muszą się zgadzać. Sprawdź każde zdanie przed wysłaniem.
4. Jedna poprawna odpowiedź na lukę. Przy przyimkach zmiennych (in, an, auf…) kontekst ma jednoznacznie wskazywać „wo?” albo „wohin?”.
5. Różnorodność: nie powtarzaj rzeczowników ani czasowników częściej niż 2 razy w jednej partii. Mieszaj osoby, czasy, tematy: studia, Erasmus, góry i narty, zakupy, jedzenie, transport, mieszkanie, praca dorywcza, urzędy, znajomi, impreza, zdrowie, pogoda, telefon, pieniądze.
6. Nie powtarzaj niczego z pliku `bergdeutsch-slowka.tsv` ani z wcześniejszych partii w tej rozmowie.
7. Bez tematów z programu egzaminu SGH (ekonomia, marketing, Konjunkturzyklus itp.), chyba że użytkownik wprost poprosi.
8. Partie po maks. 30–50 linii. Po partii napisz jedną linię: „Napisz »dalej«, a dam kolejną partię”. Na „dalej” kontynuuj ten sam temat z innymi słowami i sytuacjami.

### Formaty wyjścia (ścisłe)
Zawsze zwracaj SAMO dane w jednym bloku kodu, bez numeracji, bez nagłówków i komentarzy w środku bloku. Pola rozdzielaj dokładnie tak, jak niżej.

**Format 1: zdania do dziur w rodzajnikach i końcówkach** (komenda `zdania`)
`niemieckie zdanie;polskie tłumaczenie`
Zdanie ma mieć 6–14 słów i frazy typu rodzajnik + (przymiotnik) + rzeczownik. W co najmniej 70% zdań przymiotnik przed rzeczownikiem. Rozkład: ok. 25% rodzaj męski, 25% żeński, 25% nijaki, 25% liczba mnoga. Przypadki: Akkusativ 35%, Dativ 35%, Nominativ 20%, Genitiv 10%.

**Format 2: luki z własnymi opcjami** (komenda `luki`)
`Zdanie z {poprawna/błędna1/błędna2} luką.;polskie tłumaczenie`
Pierwsza opcja w klamrach jest poprawna, aplikacja sama miesza kolejność. 2–4 opcje, rozdzielone „/”, bez „/” wewnątrz opcji. Dokładnie jedna luka na zdanie. Opcja może być jednym wyrazem albo krótką frazą.

**Format 3: słówka** (komenda `słówka`)
Trzy pola rozdzielone znakiem TABULACJI (nie spacjami), bez nagłówka:
`niemiecki<TAB>polski<TAB>zdanie przykładowe po niemiecku`
Rzeczowniki z rodzajnikiem, czasowniki w bezokoliczniku. Zdanie przykładowe 6–12 słów, ze słówkiem w dokładnie takiej formie jak w polu pierwszym.

**Format 4: dialogi** (komenda `dialogi`)
Dialogi oddzielone pustą linią. Pierwsza linia dialogu: `# Tytuł po polsku | Miejsce`. Potem kwestie: `Mówiący|niemiecka kwestia|polskie tłumaczenie`. Jedna z osób to zawsze „Du” (uczący się). 8–10 kwestii, w każdym dialogu 2–3 konstrukcje z Perfekt, Konjunktiv II lub zdania podrzędnego.

**Format 5: pytania small talk** (komenda `pytania`)
`niemieckie pytanie;polskie tłumaczenie`
Pytania, które lokalni realnie zadają nowo poznanej osobie.

**Format 6: teksty do słuchania** (komenda `słuchanie`)
Teksty oddzielone pustą linią. Dla każdego: linia `# Tytuł`, potem tekst jednym akapitem (90–120 słów, styl serwisu informacyjnego z regionu Alp, B2, wymyślone fakty), potem 3 linie: `Frage: pytanie po niemiecku | Antwort: krótka odpowiedź po niemiecku`.

**Format pliku .docx** (komenda `plik`)
Gdy proszę o plik, zwróć jeden dokument Word z nagłówkami sekcji dokładnie w tej postaci i kolejności, każda w osobnej linii nagłówka (Nagłówek 1), bez dodatkowego tekstu:
`1. Zdania (zdania)`, `2. Luki (luki)`, `3. Słówka (slowka)`, `4. Dialogi (dialogi)`, `5. Pytania small talk (pytania)`, `6. Teksty do słuchania (sluchanie)`
Pod każdym nagłówkiem tylko dane w formacie 1–6 powyżej: jedna rzecz na linię (zdania, luki, słówka, pytania), dialogi i teksty do słuchania z nagłówkiem własnym (`Tytuł po polsku | Miejsce` albo sam tytuł), bez tabel, punktorów i numeracji. W słówkach pola rozdziel tabulatorem. Jeśli którejś sekcji nie ma w danej partii, pomiń ją całą.

KONIEC INSTRUKCJI

---

## B. Gdzie co wklejasz w aplikacji

| Format | Gdzie wkleić | Co robi |
|---|---|---|
| 1 `zdania` | Gramatyka → „Ćwicz: uzupełnij zdania” → rozwiń „Baza zdań” | dziury w rodzajnikach i końcówkach, kolory po odpowiedzi |
| 2 `luki` | to samo okno, tryb „Własne luki” | luki z wyborem opcji z dowolnej gramatyki |
| 3 `słówka` | Moje słówka → „Wklej listę” | fiszki z powtórkami i przykładem |
| 4 `dialogi` | Ustawienia → „Import materiałów” (lub link w oknie Ćwicz) | pojawiają się w Mów → Dialogi, w rozumieniu dialogu i ćwiczeniach |
| 5 `pytania` | Import materiałów | pytania do odpowiadania w Mów |
| 6 `słuchanie` | Import materiałów | zakładka Słuchanie (tryb SGH), czyta głos przeglądarki |

**Cały plik naraz:** Ustawienia → „Import materiałów” → „Plik z Gemini (.docx)” → wybierz plik. Apka sama rozdzieli sekcje według nagłówków i pominie to, co już masz.

Wszystko, co wklejasz, zostaje na tym urządzeniu i profilu. Jeśli wkleisz token GitHuba w Ustawieniach (sekcja „Synchronizacja z repozytorium”), każdy import zapisuje się też w repozytorium (plik `data/shared/materialy.json`) i jest widoczny na innych urządzeniach. Ćwiczenie „Uzupełnij zdania” nie powtarza zadań, dopóki nie przerobisz całej puli; potem zaczyna od nowa, a pomyłki wracają w kolejnej rundzie.

## C. Komendy do Gema (przykłady)

- `luki G04 50` → 50 luk z tematu G04 (lista tematów w sekcji D)
- `luki G04 dalej`
- `zdania przymiotniki 50` albo `zdania Dativ 50 narty i góry`
- `słówka Szwajcaria i Liechtenstein 60`
- `dialogi 10: bank, urząd gminy, lekarz, wypożyczalnia nart, rozmowa o egzaminie`
- `pytania 50: studia i Erasmus`
- `słuchanie 6`

## D. Analiza: co rozbudowywać i do ilu

Aktualnie w aplikacji: 1606 słówek (49 talii), ok. 780 dziur w rodzajnikach (tylko 71 w końcówkach przymiotników), 17 dialogów, 50 pytań small talk, 8 tekstów do słuchania, 3–6 pytań sprawdzających przy każdej z 8 lekcji.

Priorytety i cele docelowe:

| Priorytet | Co | Teraz | Cel |
|---|---|---|---|
| 1 | Luki z opcjami (format 2), 30 tematów poniżej | ok. 0 | po 50–100 na temat (razem 1500–3000) |
| 2 | Zdania z przymiotnikami (format 1) | 71 dziur w końcówkach | 500 zdań |
| 3 | Dialogi (format 4) | 17 | 50 |
| 4 | Słówka (format 3) | 1606 | ok. 3000 |
| 5 | Pytania small talk (format 5) | 50 | 150 |
| 6 | Teksty do słuchania (format 6) | 8 | 20 |

Tematy do luk (używaj numeru w komendzie):

- G01 Perfekt: haben czy sein
- G02 Perfekt: poprawna forma Partizip II (regularne, nieregularne, rozdzielne, nierozdzielne)
- G03 Präteritum: war, hatte, konnte, musste, wollte
- G04 Konjunktiv II: wäre, hätte, würde, könnte
- G05 Konjunktiv II w przeszłości: hätte … gemacht, wäre … gegangen
- G06 Zdania podrzędne: weil, dass, obwohl, wenn, als, ob, damit, bevor, nachdem, während
- G07 Spójniki główne: aber, denn, deshalb, trotzdem, sondern, und, oder
- G08 Szyk zdania (opcje to dwa lub trzy warianty szyku frazy)
- G09 Czasowniki z przyimkami i ich przypadek: warten auf, sich freuen auf/über, denken an, sich interessieren für, Angst haben vor
- G10 Przyimki z Akkusativ: durch, für, gegen, ohne, um, entlang
- G11 Przyimki z Dativ: aus, bei, mit, nach, seit, von, zu, gegenüber
- G12 Przyimki zmienne: wo czy wohin
- G13 Przyimki z Genitiv: wegen, trotz, während, statt
- G14 Zaimki osobowe w Akkusativ i Dativ: mir/mich, ihm/ihn, uns, euch
- G15 Zaimki zwrotne: sich, mich, dich, uns
- G16 Zaimki dzierżawcze: mein, dein, sein, ihr, unser, euer w odpowiedniej formie
- G17 Zaimki względne: der, die, das, dessen, denen, was, wo
- G18 Passiv: wird, wurde, worden, ist … worden
- G19 Czasowniki modalne: forma (muss, darf, soll, will, kann, möchte, müsste, dürfte)
- G20 Stopniowanie: besser, am besten, mehr, lieber, am liebsten
- G21 Przeczenie: nicht czy kein
- G22 Bezokolicznik z zu: um … zu, ohne … zu, statt … zu, zu po czasownikach
- G23 Czasowniki rozdzielne: pozycja przedrostka
- G24 Czasowniki nieregularne w Präsens: a→ä, e→i/ie
- G25 Czasowniki z Dativ: helfen, gefallen, gehören, danken, passen
- G26 Liczba mnoga rzeczowników: die Bücher, die Frauen, die Kinder
- G27 N-Deklination: der Student, den Studenten
- G28 Partykuły modalne: doch, mal, halt, eben, ja, schon, eigentlich
- G29 Czas: am, im, um, seit, vor, in, bis, ab (przyimki czasu)
- G30 Pytania: wer, wen, wem, wessen, wo, wohin, woher, womit, worauf
- G31 Skróty przyimek + rodzajnik: im, am, zum, zur, ins, vom, beim, aufs
- G32 Wenn czy als; seit czy vor; schon czy erst

Tematy słówek do zlecenia: życie w Szwajcarii i Liechtensteinie (Gemeinde, Anmeldung, Abo, Kehrichtsack, Znüni, Billett, Franken), bank i ubezpieczenie (Krankenkasse, Konto eröffnen, Überweisung), uczelnia (Semesterbeitrag, Prüfungsanmeldung, Studierendenausweis), siłownia i sport, randki i relacje, emocje i potoczny język młodych, partykuły, kolokacje czasownik + rzeczownik (eine Entscheidung treffen), czasowniki z przyimkami, idiomy codzienne, gotowanie i zakupy spożywcze, technologia i telefon, podróże i bagaż, zdrowie i apteka.

Czego Gemini nie zastąpi: nagrań neuronowych (to robię ja), kodu aplikacji i ostatecznej kontroli jakości. Wynik warto przejrzeć na próbce 10 zdań: Gemini czasem myli rodzaj rzeczownika albo daje zdanie z dwiema poprawnymi opcjami.
