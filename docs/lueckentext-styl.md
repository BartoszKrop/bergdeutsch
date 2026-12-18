# Luki w tekście na egzaminie SGH: styl i jak generować kolejne

Notatka powstała z formatu egzaminu (zasady SGH 2025/26) i z dwóch własnych tekstów w `data/exam-plus.js` (g7, g8) oraz tekstów w `data/exam.js`. Teksty od lektorki nie są tu przepisane.

## Format
- Licencjat: tekst ok. 300 słów, 10 luk, 15 słów do wyboru (10 pasuje, 5 to dystraktory).
- Magisterka: tekst ok. 400 słów, 10 luk.
- Tekst jest ciągły, publicystyczno-ekonomiczny, 2–3 akapity, bez wypunktowań.

## Styl tekstu
- Temat ze standardowego programu: sektory gospodarki, niedobór, marketing, sharing economy.
- Zdania średniej długości, strona czynna i bierna, dużo spójników (trotzdem, außerdem, dagegen, deshalb).
- Rejestr neutralny, jak w prasie ekonomicznej lub podręczniku.

## Co jest luką
- Głównie rzeczowniki z tematu (Ausgaben, Budget, Wertschöpfung) w formie wymaganej przez zdanie.
- Kilka czasowników w formie osobowej lub imiesłowu (geworben, erweitern).
- Rzadziej przyimki lub spójniki. Luka ma tylko jedną sensowną odpowiedź w kontekście.

## Dystraktory
- Pasują tematycznie, ale nie gramatycznie lub znaczeniowo (inny rodzaj, zły czas, zbliżone słowo).
- Słowa w banku są wymieszane, a żadne nie powtarza się dwa razy.

## Jak poprosić o kolejne
Skopiuj do rozmowy:

> Napisz po niemiecku tekst ok. 300 słów o temacie: <TEMAT>, w stylu prasy ekonomicznej. Wstaw 10 luk w formacie {poprawna}, głównie rzeczowniki i kilka czasowników. Dodaj 5 dystraktorów tematycznie pasujących, ale błędnych w kontekście. Podaj wynik w formacie z `data/exam-plus.js`: id, title, extra:[5 słów], text.

Sprawdzenie: `node tests/content.js` wymaga dokładnie 10 luk, 5 słów dodatkowych i braku powtórek w banku.
