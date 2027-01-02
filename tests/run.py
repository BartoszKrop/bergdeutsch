#!/usr/bin/env python3
"""Testy apki (wymaga Playwright z Chromium).
python3 tests/run.py                 wszystko (ok. 7 min)
python3 tests/run.py fiszki biznes   wybrane scenariusze
python3 tests/run.py t3              cały plik t3_*.py
python3 tests/run.py --lista         nazwy scenariuszy z plikami"""
import sys

from playwright.sync_api import sync_playwright

from apka import *
import t1_podstawy
import t2_nauka
import t3_biznes_gramatyka
import t4_slownik_dodawanie
import t5_widoki
import t6_chmura_reszta
import t7_razem_gry
import t7_wyzwania


def main():
    OUT.mkdir(exist_ok=True)
    url = serve()
    failed = 0
    only = sys.argv[1:]
    if only == ['--lista']:
        return print('\n'.join(f'{f.__module__}  {f.__name__}' for f in SCENARIOS))
    zly = [x for x in only if not any(x == f.__name__ or f.__module__.startswith(x + '_') or f.__module__ == x for f in SCENARIOS)]
    if zly: sys.exit(f'Nie ma scenariusza: {", ".join(zly)} (zob. --lista)')
    with sync_playwright() as p:
        browser = p.chromium.launch(proxy=zapora())
        for f in SCENARIOS:
            if only and f.__name__ not in only and not any(f.__module__.startswith(x + '_') or f.__module__ == x for x in only):
                continue
            apps = []; Zapora.teraz = f.__name__

            def new(**kw):
                apps.append(App(browser, url, **kw))
                return apps[-1]

            try:
                f(new)
                errors = [e for a in apps for e in a.errors]
                siec = sorted({u.split('?')[0] for a in apps for u in a.siec}); assert not siec, f'prawdziwe adresy: {siec}'
                assert not errors, errors
                print('ok  ', f.__name__)
            except Exception as e:
                failed += 1
                import traceback; line='>'.join(str(x.lineno) for x in traceback.extract_tb(e.__traceback__) if '/tests/' in x.filename and not x.filename.endswith(('run.py','apka.py')))
                print('BŁĄD', f.__name__, f'(linia {line})', str(e).split('\n')[0])
            for a in apps:
                a.close()
        browser.close()
    for x in sorted(set(WYCIEKI)):
        failed += 1; print('BŁĄD', x[0], 'łączy się z', x[1])
    print('OK' if not failed else f'Nieudane: {failed}')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
