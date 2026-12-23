# Bergdeutsch: instrukcje dla Claude

Przeczytaj `docs/MAP.md` (mapa kodu, gdzie czego szukać) zamiast przeglądać całe repo. `grep -rn "@@" js css` pokazuje znaczniki przy najważniejszych miejscach.

Zasady pracy:
- Po zmianie plików podbij wersję `V` w `sw.js` (nowy plik dopisz też do `FILES` i `index.html`).
- Uruchom `python3 tests/run.py`; znane stare błędy: `cwiczenie_zdania`, `import_docx`.
- PR przez `gh api .../pulls` (GraphQL zablokowane).
- Przy większych zmianach dopisz znacznik `@@NAZWA` w kodzie i wiersz w `docs/MAP.md`.
- Język interfejsu: polski. Nie używaj pogrubień w tekstach apki.
- „Użyj roadmap.md i zrób wszystko, co ma zrobić sonnet medium / sonnet high / opus”: zrób wszystkie niezrobione zadania z tą etykietą z `ROADMAP.md`, według sekcji „Polecenia z etykietą modelu”.
