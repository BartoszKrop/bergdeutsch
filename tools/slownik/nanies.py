#!/usr/bin/env python3
"""Nanosi braki.txt i reczne.txt wprost na istniejące data/slownik/*.txt, gdy nie ma źródeł do pełnej budowy (build.py).
Wielokrotne uruchomienie daje ten sam wynik.
W starszych wierszach de| (nad nagłówkiem „przegląd” w reczne.txt) ta sama treść nie zmienia kolejności znaczeń. Wymaga: pip install wordfreq simplemma.
Użycie: python3 tools/slownik/nanies.py [katalog z paczką]"""
import collections, pathlib, sys
from wordfreq import zipf_frequency, top_n_list
from simplemma.strategies.dictionaries.dictionary_factory import DefaultDictionaryFactory

TU = pathlib.Path(__file__).resolve().parent
WY = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else TU.parent.parent / 'data' / 'slownik'
low = str.lower
czyt = lambda n: [l for l in (WY / n).read_text(encoding='utf8').split('\n') if l]
czest = lambda w, j: str(round(zipf_frequency(w, j) * 10))


def zn_z_tekstu(s):
    """'a,b=syn;c' → [[[a,b],[syn]], [[c],[]]]"""
    return [[z.split('=')[0].split(','), z.split('=')[1].split(',') if '=' in z else []] for z in s.split(';')]


H, SICH = {}, set()                      # hasło bez „sich” → [pos, g, mn, częstość, znaczenia]
for l in czyt('hasla.txt'):
    w, pos, g, mn, f, zn = l.split('|')
    if w.startswith('sich ') and ' ' not in w[5:]: w = w[5:]; SICH.add(w)      # „sich an … heften” zostaje w całości
    H[w] = [pos, g, w if mn == '=' else mn, f, zn_z_tekstu(zn)]
PL = {}                                  # polskie → [częstość, para aspektowa, ['niemieckie~opis']]
for l in czyt('pl.txt'):
    p, f, z, de = l.split('|'); PL[p] = [f, z, de.split(';')]
F = {l.split('|')[0]: l.split('|')[1].split(',') for l in czyt('formy.txt')}
FP = dict(l.split('|') for l in czyt('formy-pl.txt'))
BYLO_H, BYLO_PL = set(H), set(PL)
def goly(x):
    w = x.split('~')[0]
    return w[5:] if w.startswith('sich ') and ' ' not in w[5:] else w
polskie = lambda w: [t for z, _ in H[w][4] for t in z] if w in H else []

# ---------- wczytanie poprawek: dla hasła i polskiego słowa liczy się ostatni wiersz ----------
DE, RPL, BEZ, USUN, RF, RFPL = {}, {}, set(), set(), collections.defaultdict(list), {}
sek = 'o'; NOWA_CZESC = False; SWIEZE = set()
for l in (TU / 'braki.txt').read_text(encoding='utf8').split('\n'):
    l = l.strip()
    if l.startswith('# --'): sek = {'c': 'v', 'p': 'a', 'r': 'n'}[next(c for c in l if c in 'cpr')]; continue
    if not l or l[0] == '#': continue
    w, zn = l.split('|')
    if w not in H: DE[w] = ['o' if ' ' in w else 'n' if w[0].isupper() else sek, '', '', zn]
for l in (TU / 'reczne.txt').read_text(encoding='utf8').split('\n'):
    l = l.strip()
    if l.startswith('# ---------- przegląd'): NOWA_CZESC = True
    if not l or l.startswith('#'): continue
    typ, *f = l.split('|')
    if typ == 'de': w, pos, g, mn, zn = (f + [''] * 5)[:5]; DE[w] = [pos or 'o', g, mn, zn]; (SWIEZE.add if NOWA_CZESC else SWIEZE.discard)(w)
    elif typ == 'pl': RPL[f[0]] = [x.strip() for x in f[1].split(',')]
    elif typ == 'bez': BEZ |= {x.strip() for x in f[0].split(',')}
    elif typ == 'sich': SICH |= {x.strip() for x in f[0].split(',')}
    elif typ == 'usun': USUN.add(f[0])
    elif typ == 'forma': RF[f[0]] += [x for x in f[1].split(',') if x not in RF[f[0]]]
    elif typ == 'formapl': RFPL[f[0]] = f[1]
    else: sys.exit(f'nieznany typ wiersza: {l}')


def z_sich(w):
    return ('sich ' if w in SICH else '') + w


# ---------- hasła (de|) ----------
for w, (pos, g, mn, tekst) in DE.items():
    if w in USUN: continue
    stare = polskie(w)
    zn = [[[x.strip() for x in z.split(',')], []] for z in tekst.split(';')]
    komplet = lambda l: sorted(sorted(z) for z, _ in l)
    if w not in SWIEZE and w in H and komplet(H[w][4]) == komplet(zn): zn = [[z, []] for z, _ in H[w][4]]   # starszy wiersz: kolejność z paczki
    for z in zn:                         # synonimy zostają przy znaczeniu o wspólnym polskim słowie
        for sz, syn in (H[w][4] if w in H else []):
            if set(sz) & set(z[0]): z[1] += [s for s in syn if s not in z[1]]
        z[1] = z[1][:5]
    H[w] = [pos, g, mn, H[w][3] if w in H else czest(w, 'de'), zn]
    nowe = polskie(w)
    for p in set(stare) - set(nowe):     # znaczenie, które wypadło, nie może dalej prowadzić do hasła
        if p in PL and w not in RPL.get(p, []): PL[p][2] = [x for x in PL[p][2] if goly(x) != w]
    for p in nowe:
        if p in stare and p in PL: continue
        x = PL.setdefault(p, [czest(p, 'pl'), '', []])
        if all(goly(y) != w for y in x[2]): x[2] = x[2][:7] + [z_sich(w)]
for w in BEZ:
    if w in H: H[w][1] = H[w][2] = ''

# ---------- kolejność po polsku (pl|) ----------
for p, l in RPL.items():
    x = PL.setdefault(p, [czest(p, 'pl'), '', []])
    stare = {goly(y): y for y in x[2]}
    x[2] = ([stare.get(w, z_sich(w)) for w in l if w in H] + [y for y in x[2] if goly(y) not in l])[:8]

# ---------- usuwanie ----------
for w in USUN: H.pop(w, None)
for x in PL.values():
    x[2] = [(y if y.startswith('sich ') or y.split('~')[0] not in SICH else 'sich ' + y) for y in x[2] if goly(y) in H]
PL = {p: x for p, x in PL.items() if x[2]}


# ---------- formy ----------
def forma(f, w):
    if w not in F.setdefault(f, []): F[f].append(w)


NOWE = set(H) - BYLO_H
MALE = {low(w) for w in H if w[:1].islower()}
FDE = DefaultDictionaryFactory().get_dictionary('de')
for f, w in FDE.items():                 # czasowniki i przymiotniki: formy nowych haseł
    if w in NOWE and f != w and w[:1].islower() and f not in MALE and f.isalpha() and f.islower() and zipf_frequency(f, 'de') >= 1.2:
        if H[w][0] == 'a' and any(f == w + k for k in ('e', 'en', 'er', 'es', 'em')): continue      # końcówki zdejmuje apka
        forma(f, w)
for w in sorted(NOWE):                   # liczba mnoga nowych rzeczowników
    mn = H[w][2]
    if H[w][0] == 'n' and mn and mn != w and ' ' not in mn and low(mn) not in MALE and mn not in H: forma(low(mn), w)
PRZEDR = ['ab', 'an', 'auf', 'aus', 'bei', 'ein', 'fest', 'her', 'hin', 'los', 'mit', 'nach', 'vor', 'weg', 'weiter', 'zu', 'zurück', 'zusammen', 'um', 'durch', 'rum', 'raus', 'rein', 'runter', 'be', 'ver', 'er', 'ent', 'zer', 'ge', 'miss', 'hervor', 'hinzu']
for l in (TU / 'nieregularne.txt').read_text(encoding='utf8').split('\n'):
    if not l.strip() or l[0] == '#': continue
    inf, *formy = l.split()
    for p in PRZEDR:
        w = p + inf
        if w not in NOWE or H[w][0] == 'n': continue
        for x in formy:
            nier = p in ('be', 'ver', 'er', 'ent', 'zer', 'ge', 'miss')
            for y in {p + x} | ({p + x[2:]} if x.startswith('ge') and nier else set()):
                if y not in H: forma(y, w)
for f, ws in RF.items():
    for w in ws:
        if w in H: forma(f, w)
F = {f: [w for w in ws if w in H] for f, ws in F.items()}
F = {f: ws for f, ws in F.items() if ws}
FPL = DefaultDictionaryFactory().get_dictionary('pl')
dodane = set(PL) - BYLO_PL
if dodane:
    for f in top_n_list('pl', 60000):
        if f in FPL and FPL[f] != f and FPL[f] in dodane and f not in PL: FP[f] = FPL[f]
FP.update(RFPL)
PLM = {low(p) for p in PL}                 # apka szuka polskiego hasła małymi literami
FP = {f: w for f, w in FP.items() if w in PL or w in PLM and f not in PLM}
FP = {f: w for f, w in FP.items() if f not in PL}


# ---------- zapis ----------
def zapisz(n, l):
    (WY / n).write_text('\n'.join(l) + '\n', encoding='utf8'); print(f'{n}: {len(l)} linii')


zapisz('hasla.txt', ['|'.join([z_sich(w), pos, g, '=' if mn == w else mn, f, ';'.join(','.join(z) + ('=' + ','.join(s) if s else '') for z, s in zn)])
                     for w, (pos, g, mn, f, zn) in sorted(H.items())])
zapisz('pl.txt', [f'{p}|{f}|{z}|{";".join(de)}' for p, (f, z, de) in sorted(PL.items())])
zapisz('formy.txt', [f + '|' + ','.join(ws) for f, ws in sorted(F.items())])
zapisz('formy-pl.txt', [f + '|' + w for f, w in sorted(FP.items())])
print('dodane hasła', len(set(H) - BYLO_H), 'usunięte', len(BYLO_H - set(H)))
