# Prompty dla Gemini

Gemini generuje bazy, a apka z nich korzysta bez udziału Claude'a. Wyniki wklejasz bezpośrednio w apce albo dopisujesz do plików z danymi.

## 1. Zdania do ćwiczenia „Uzupełnij zdania” (Gramatyka → Ćwicz)

Apka losowo wycina z tych zdań rodzajnik albo końcówkę przymiotnika. Im więcej różnorodnych zdań, tym lepiej.

```
Jestem Polakiem (poziom ok. B1/B2) i uczę się niemieckiego przed wymianą Erasmus w Liechtensteinie. Wygeneruj 100 zdań po niemiecku z polskim tłumaczeniem do ćwiczenia z deklinacji.

Wymagania:
- Zdania 6–14 słów, naturalne, potoczne, poprawne gramatycznie. Tematy: studia, Erasmus, góry i narty, zakupy, jedzenie, transport, mieszkanie, praca dorywcza, urzędy, znajomi. Jeśli pasuje, użyj słownictwa szwajcarskiego (Velo, Trottoir, Znüni).
- W każdym zdaniu co najmniej jedna fraza rzeczownikowa z rodzajnikiem (der/die/das, ein/eine, kein, mein, dein), a w co najmniej połowie zdań także przymiotnik przed rzeczownikiem (np. „mit dem alten Rucksack”).
- Równomiernie rodzaje: ok. 25% męski, 25% żeński, 25% nijaki, 25% liczba mnoga.
- Przypadki: Akkusativ ok. 35%, Dativ ok. 35%, Nominativ ok. 20%, Genitiv ok. 10%.
- Używaj przyimków z Akkusativ (durch, für, gegen, ohne, um), z Dativ (aus, bei, mit, nach, seit, von, zu) i przyimków zmiennych (in, an, auf, über, unter, vor, hinter, neben, zwischen) tak, żeby z kontekstu było jasne, czy to „wo?” czy „wohin?”.
- Nie powtarzaj rzeczowników częściej niż 2 razy w całej liście.
- Każde zdanie musi mieć jednoznaczną poprawną odpowiedź: unikaj konstrukcji, w których dwa rodzajniki byłyby poprawne.

Format wyjścia: TYLKO surowy tekst w bloku kodu, jedna linia na zdanie, bez numeracji i bez komentarzy:
niemieckie zdanie;polskie tłumaczenie
```

**Gdzie to wkleić:**
- W apce: Gramatyka → „Ćwicz: uzupełnij zdania” → rozwiń „Baza zdań” → wklej → „Dodaj”. Zdania zostają na tym urządzeniu.
- Na stałe, na wszystkich urządzeniach: wklej mi je w czacie, dopiszę do `data/bank.js`.

## 2. Słówka

Prompt jest w osobnym pliku `prompt-dla-gemini.md` (razem z plikiem `bergdeutsch-slowka.tsv`). Wynik wklejasz w „Moje słówka” → „Wklej listę”.

## 3. Pomysły na kolejne bazy

- 20 krótkich dialogów (6–8 kwestii) do sytuacji X: do czytania, nie do wklejenia w apkę. Wklej je mi, dopiszę do dialogów.
- Rozmowa głosowa w Gemini Live: ćwiczenie mówienia i odpytywanie z tematu.
