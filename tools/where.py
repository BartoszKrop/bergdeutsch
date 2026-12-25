#!/usr/bin/env python3
"""Szukanie w kodzie bez czytania całych plików.
python3 tools/where.py fiszki          wiersze mapy, znaczniki @@, funkcje i trasy pasujące do słowa (plik:linia)
python3 tools/where.py --kod @@CHOICE  sam fragment: od znacznika do następnego (albo od funkcji: --kod quizRun)
python3 tools/where.py --css .mini     reguły CSS z tym selektorem
python3 tools/where.py --pliki         pliki z rozmiarem i jednym zdaniem opisu"""
import glob, re, sys

KOD = sorted(glob.glob('js/**/*.js', recursive=True) + glob.glob('css/*.css'))
czytaj = lambda f: open(f, encoding='utf8').read().split('\n')
DEF = re.compile(r'^\s{0,2}(?:async )?(?:function ([\w$]+)|(?:const|let) ([\w$]+)\s*=|(?:window|ROUTES)\.([\w$]+)\s*=)|^def (\w+)')


def szukaj(q):
    q = q.lower()
    for l in czytaj('docs/MAP.md'):
        if l.startswith('| ') and q in l.lower(): print('MAPA', l[:260])
    for f in KOD + sorted(glob.glob('tests/*.py')) + ['data/kompendium.js']:
        for i, l in enumerate(czytaj(f), 1):
            z = re.match(r'(=== .*?\||## .*)', l) if f.startswith('data') else re.search(r'@@[A-ZĄĆĘŁŃÓŚŹŻ0-9-]+.*', l)
            if z and q in (f + z.group(0)).lower(): print(f'{f}:{i}  {z.group(0).strip()[:110]}'); continue
            d = DEF.match(l)
            if d and q in next(x for x in d.groups() if x).lower(): print(f'{f}:{i}  {l.strip()[:90]}')


def kod(q):
    znak = q.startswith('@@')
    for f in KOD:
        L = czytaj(f)
        for i, l in enumerate(L):
            d = DEF.match(l)
            if not (re.search(re.escape(q) + r'(?![\w-])', l) and re.search(r'(/\*|//|^\s+).*' + re.escape(q) + r'(:|,| )', l) if znak else d and q in d.groups()): continue
            k = i + 1; wc = len(l) - len(l.lstrip())
            while k < len(L) and k - i < 120 and not (re.search(r'(/\*|//).*@@\w', L[k]) or (not znak and L[k].strip() and len(L[k]) - len(L[k].lstrip()) <= wc and (DEF.match(L[k]) or L[k].lstrip().startswith('/*')))): k += 1
            print(f'--- {f}:{i + 1}-{k}'); print('\n'.join(L[i:k])); return
    print('Nie ma takiego znacznika ani funkcji. Spróbuj bez --kod.')


def css(q):
    for f in KOD:
        if f.endswith('.css'):
            for i, l in enumerate(czytaj(f), 1):
                for r in re.findall(r'[^{}]+\{[^{}]*\}', l):
                    if re.search(re.escape(q) + r'(?![\w-])', r.split('{')[0]): print(f'{f}:{i}  {r.strip()[:240]}')


def pliki():
    for f in KOD:
        L = czytaj(f); o = next((x for x in L[:4] if '/*' in x or x.startswith('//')), '')
        print(f"{f}  {len(chr(10).join(L)) / 1000:.0f}k  {re.sub(r'[/*=]{2,}|^/[*]|[*]/', '', o).strip()[:130]}")


a = sys.argv[1:]
if not a: print(__doc__)
elif a[0] == '--pliki': pliki()
elif a[0] in ('--kod', '--css') and len(a) > 1: (kod if a[0] == '--kod' else css)(a[1])
else: szukaj(a[0])
