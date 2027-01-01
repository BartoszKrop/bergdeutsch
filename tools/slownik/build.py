#!/usr/bin/env python3
"""Buduje paczkę słownika data/slownik/ (projekt i pomiary: docs/SLOWNIK.md).

Źródła (pobierane z pakietów Ubuntu i PyPI do katalogu DANE, nie trafiają do repo):
  FreeDict/WikDict de-pl i pl-de (dict-freedict-*, CC BY-SA 3.0), german-nouns (PyPI, CC BY-SA 4.0),
  OpenThesaurus (mythes-de, LGPL), wordfreq (częstości), simplemma (formy, MIT).
Użycie: python3 tools/slownik/build.py <katalog DANE>
Wynik:
  hasla.txt  hasło|część mowy n/v/a/o|rodzaj m/f/n/p|liczba mnoga|częstość 0-80|znaczenia rozdzielone ;  (znaczenie: polskie,polskie=synonim,synonim)
  pl.txt     polskie|częstość|para aspektowa, z której wzięto tłumaczenie|niemieckie~opis;niemieckie…   od najlepszego
  formy.txt  forma|hasło,hasło   (gehen: ging, gegangen…; rzeczowniki, czasowniki, przymiotniki nieregularne)
  formy-pl.txt forma|hasło
Ręczne uzupełnienia i poprawki: reczne.txt (mają pierwszeństwo).
"""
import base64, collections, csv, gzip, pathlib, re, sys
from wordfreq import zipf_frequency, top_n_list
from simplemma.strategies.dictionaries.dictionary_factory import DefaultDictionaryFactory

DANE = pathlib.Path(sys.argv[1]); TU = pathlib.Path(__file__).resolve().parent; WY = TU.parent.parent / 'data' / 'slownik'
low = str.lower
zf = lambda w, l: zipf_frequency(w, l)
B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
liczba = lambda s: sum(B64.index(c) * 64 ** i for i, c in enumerate(reversed(s)))
POS = {'n': 'n', 'v': 'v', 'adj': 'a'}


def freedict(para):
    """[(hasło, pos, rodzaj, [([tłumaczenia], opis)])]"""
    k = next(DANE.glob(f'n_{para}/usr/share/dictd/*.dict.dz')); dane = gzip.open(k).read(); out = []
    for l in open(str(k).replace('.dict.dz', '.index'), encoding='utf8'):
        w, o, n = l.rstrip('\n').split('\t')[:3]
        if w.startswith('00-'): continue
        t = dane[liczba(o):liczba(o) + liczba(n)].decode('utf8').rstrip('\n').split('\n')
        m = re.match(r'^(.*?)(?: /.*/)?(?: <([^<>]*)>)?$', t[0]); haslo = m.group(1).strip(); p = (m.group(2) or '').split(', ')
        g = {'masc': 'm', 'fem': 'f', 'neut': 'n'}.get(p[1] if len(p) > 1 else '', '')
        gr = []; nr = 1; wiele = len(t) > 1 and t[1].startswith('1. ')
        for i, x in enumerate(t[1:]):
            if not x.strip() or re.fullmatch(r'\s*\d+\.', x): continue
            y = re.sub(r'\s+\d+\.$', '', x)
            if wiele and y.startswith(f'{nr}. '): gr.append([y.split('. ', 1)[1], '']); nr += 1
            elif not wiele and i == 0: gr.append([y, ''])
            elif gr and not gr[-1][1]: gr[-1][1] = y.strip()
        tl = lambda s: [re.sub(r'\s*\([^)]*\)', '', z).strip() for z in re.split(r',\s*(?![^()]*\))', s)]
        out.append((haslo, POS.get(p[0], 'o'), g, [([z for z in tl(a) if z and len(z) < 45], b) for a, b in gr]))
    return out


def opis(s):
    """polska definicja → krótka podpowiedź znaczenia"""
    s = re.sub(r'\([^)]*\)\s*', '', s); s = re.split(r'[;.]|, który|, która|, które|, zobacz|, \(', s)[0].strip(' ,:')
    if len(s) > 46: s = s[:46].rsplit(' ', 1)[0] + '…'
    return s.replace('|', '/').replace('~', '-')


# ---------- wczytanie ----------
DP, PD = freedict('deu-pol'), freedict('pol-deu')
BEZ = set(); ZWYKLE = set(); G = {}; FN = collections.defaultdict(set); PRZYM = {}               # PRZYM: rzeczownik odmieniany jak przymiotnik (Deutscher → der Deutsche)
for r in csv.DictReader(open(next(DANE.glob('gn/*/german_nouns/nouns.csv')), encoding='utf8')):
    w = r['lemma']; g = r['genus'] or r['genus 1']; mn = r['nominativ plural'] or r['nominativ plural 1']; lp = r['nominativ singular'] or r['nominativ singular 1']
    if ' ' in w or w.startswith('-'): continue
    slaba = r.get('nominativ singular schwach', '')
    if slaba and slaba != w: PRZYM[w] = slaba
    # nazwy własne: Berlin, Hans bez rodzajnika, ale die Schweiz, der Rhein, die USA z rodzajnikiem
    if re.search('Vorname|Nachname', r['pos']) and 'Toponym' not in r['pos'] or 'Toponym' in r['pos'] and g == 'n': BEZ.add(w); continue
    ZWYKLE.add(w)
    if w not in G and (g in ('m', 'f', 'n') or (mn and not lp)): G[w] = (g if g in ('m', 'f', 'n') else 'p', '' if mn == w and g not in ('m', 'f', 'n') else mn)
    for k, v in r.items():
        if v and k not in ('lemma', 'pos') and not k.startswith('genus') and v != w: FN[v].add(w)
BEZ -= ZWYKLE                                    # Winter, Müller: nazwisko, ale przede wszystkim zwykłe słowo
KON = sorted({w for w in G if len(w) > 3}, key=len)
KON_L = {low(w): w for w in KON}


for a, b in PRZYM.items():
    if a in G and b not in G: G[b] = (G[a][0], b + 'n')


def rodzaj(w, g=''):
    if w in BEZ: return ('', '')
    if w in G: return (g or G[w][0], G[w][1])
    for i in range(2, len(w) - 3):              # złożenie: rodzaj i liczba mnoga ostatniego członu
        k = KON_L.get(low(w[i:]))
        if k and k in G: a, b = G[k]; return (g or a, w[:i] + low(b) if b else '')
    return (g, '')


# ---------- hasła ----------
H = {}                                           # hasło → {pos,g,mn,zn:[[polskie],[syn]]}
def haslo(w, pos, g=''):
    if w not in H:
        if pos == 'n' or (w[:1].isupper() and ' ' not in w): a, b = rodzaj(w, g); pos = 'n'
        else: a, b = '', ''
        H[w] = {'pos': pos, 'g': a, 'mn': b, 'zn': []}
    return H[w]
def czyste(w):
    """„Anteil Anteil”, „Teilnahme Beteiligung”: sklejone hasła ze źródła"""
    c = w.split(); return len(set(c)) == len(c) and not (len(c) > 1 and all(x[:1].isupper() for x in c))
DOBRE_DE = re.compile(r"^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß' -]{1,38}$"); DOBRE_PL = re.compile(r'^[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż][A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż -]{0,38}$')
PARY = collections.defaultdict(lambda: collections.Counter())      # polskie → {niemieckie: punkty}
OPISY = collections.defaultdict(dict)                              # polskie → {niemieckie: [opisy]}
for w, pos, g, gr in DP:
    if not DOBRE_DE.match(w) or not gr or not czyste(w): continue
    w = PRZYM.get(w, w)
    h = haslo(w, pos, g)
    for i, (tl, _) in enumerate(gr):
        tl = [t for t in tl if DOBRE_PL.match(t)]
        if tl and tl not in [z[0] for z in h['zn']]: h['zn'].append([tl, []])
        for j, t in enumerate(tl): PARY[t][w] = max(PARY[t][w], 2 - .25 * min(i, 3) - .1 * min(j, 4))
ODW = collections.defaultdict(list)
for p, pos, g, gr in PD:
    if not DOBRE_PL.match(p): continue
    for i, (tl, o) in enumerate(gr):
        for j, t in enumerate(tl):
            s = re.match(r'^sich (.+)$', t); t = s.group(1) if s else re.sub(r'^(der|die|das) ', '', t)
            if not DOBRE_DE.match(t) or not czyste(t): continue
            t = PRZYM.get(t, t)
            PARY[p][t] += 3 - .5 * min(i, 3) - .25 * min(j, 4); OPISY[p].setdefault(t, []).append(opis(o)); ODW[t].append((p, pos, i))
for t, l in ODW.items():
    h = haslo(t, 'n' if t[:1].isupper() else l[0][1])
    znane = {x for z in h['zn'] for x in z[0]}
    nowe = [p for p, _, _ in sorted(l, key=lambda x: (x[2], -zf(x[0], 'pl'))) if p not in znane]
    if not h['zn'] and nowe: h['zn'].append([nowe[:4], []])
    elif nowe and len(nowe) <= 3 and zf(nowe[0], 'pl') > 4: h['zn'].append([nowe[:2], []])

ZN0 = {w: [list(z[0]) for z in h['zn']] for w, h in H.items()}       # kolejność jak w źródłach

# ---------- ręczne ----------
# braki.txt: częste słowa, których nie ma w źródłach; istniejącym hasłom dokłada tylko polskie odpowiedniki
CZ = 'o'; JUZ = []
for l in open(TU / 'braki.txt', encoding='utf8'):
    l = l.strip()
    if l.startswith('# --'): CZ = {'c': 'v', 'p': 'a', 'r': 'n'}[re.search(r'[a-z]', l).group()]; continue
    if not l or l[0] == '#': continue
    w, zn = l.split('|'); zn = [[x.strip() for x in z.split(',')] for z in zn.split(';')]
    if w in H and H[w]['zn']: JUZ.append(w)
    else:
        a, b = rodzaj(w) if w[0].isupper() else ('', '')
        H[w] = {'pos': 'o' if ' ' in w else 'n' if w[0].isupper() else CZ, 'g': a, 'mn': b, 'zn': [[z, []] for z in zn]}
        if w[0].isupper() and not a: print('bez rodzaju:', w)
    for i, z in enumerate(zn):
        for j, t in enumerate(z): PARY[t][w] = max(PARY[t][w], 3 - .5 * i - .25 * j)
print('braki.txt: już były', len(JUZ), ' '.join(JUZ))
RECZNE_PL = {}; SICH = set(); USUN = set(); RF = collections.defaultdict(set); RFPL = {}
for l in open(TU / 'reczne.txt', encoding='utf8') if (TU / 'reczne.txt').exists() else []:
    l = l.strip()
    if not l or l.startswith('#'): continue
    typ, *f = l.split('|')
    if typ == 'de':                              # de|hasło|pos|rodzaj|liczba mnoga|znaczenia: a,b;c   (zastępuje)
        w, pos, g, mn, zn = (f + [''] * 5)[:5]; H[w] = {'pos': pos or 'o', 'g': g, 'mn': mn, 'zn': [[[x.strip() for x in z.split(',')], []] for z in zn.split(';')]}
        for i, z in enumerate(H[w]['zn']):
            for j, t in enumerate(z[0]): PARY[t][w] += 5 - i - .3 * j
    elif typ == 'pl': RECZNE_PL[f[0]] = [x.strip() for x in f[1].split(',')]       # pl|polskie|niemieckie od najlepszego
    elif typ == 'bez':                           # bez|nazwy własne bez rodzajnika
        for x in f[0].split(','):
            if x.strip() in H: H[x.strip()].update(g='', mn='')
    elif typ == 'sich': SICH |= {x.strip() for x in f[0].split(',')}                 # czasowniki zwrotne
    elif typ == 'usun': USUN.add(f[0])
    elif typ == 'forma': RF[f[0]] |= set(f[1].split(','))
    elif typ == 'formapl': RFPL[f[0]] = f[1]

# ---------- wyrażenia z rzeczownikiem: bez zmyślonej liczby mnogiej, rodzaj od głównego słowa ----------
MOCNA = {'m': 'er', 'f': 'e', 'n': 'es', 'p': 'e'}
for w in [w for w, h in H.items() if ' ' in w and h['pos'] == 'n']:
    h = H[w]; h['mn'] = ''; a, *r = w.split(' '); g = h['g']
    if a[0].isupper() or a.endswith('-'):
        if r[-1][0].islower() and r[-1].endswith('n'): h['pos'], h['g'] = 'o', ''                    # Ehebruch begehen
        elif not a.endswith('-'): h['g'] = '' if r[0] in ('und', 'kommt') or r[0][0].isupper() else H.get(a, {}).get('g', '')    # Ende der Welt: das
    elif len(r) == 1 and r[0] in H and H[r[0]]['pos'] == 'n' and g and H.get(a, {}).get('pos') == 'a' and not a.endswith('e'):    # „klein Hose” → kleine Hose
        n = (a[:-2] + 'l' if a.endswith('el') else a) + MOCNA[g] + ' ' + r[0]; del H[w]
        for t in [t for z in h['zn'] for t in z[0]]: PARY[t][n] += PARY[t].pop(w, 0)
        if n not in H: H[n] = {**h, 'g': g if g in 'fp' else ''}
    elif not re.fullmatch(r'\S+e', a) or a in ('die', 'eine') or g not in ('f', 'p'): h['g'] = ''       # roter Riese, schwarzes Loch: bez „der”, „das”

# „Strasse”, „Fussball”: pisownia szwajcarska tego samego słowa; zostaje „ß”, a wpisane „ss” silnik i tak rozpozna
for w in [w for w in H if re.search('strass|fuss(?!el)|gross|spass|weiss|heiss|süss|grüss|gruss|schliess|auss(en|er)|fleiss|dreiss|stoss|giess|reiss|beiss', low(w))]:
    v = next((x for x in (w.replace('ss', 'ß'), w.replace('ss', 'ß', 1)) if x != w and x in H), None)
    a, b = ({low(t) for z in H[x]['zn'] for t in z[0]} if x else set() for x in (w, v))
    if v and a & b:
        for t in [t for z in H.pop(w)['zn'] for t in z[0]]: PARY[t][v] = max(PARY[t][v], PARY[t].pop(w, 0))

# ---------- synonimy: ta sama grupa tezaurusa i wspólne polskie znaczenie ----------
PLZ = {low(w): {low(t) for z in h['zn'] for t in z[0]} for w, h in H.items()}; NAZWA = {}
for w in H: NAZWA.setdefault(low(w), w)
cur = None; GRUPY = collections.defaultdict(list)
for l in open(DANE / 'x_mythes/usr/share/mythes/th_de_DE_v2.dat', encoding='utf8'):
    l = l.rstrip('\n')
    if l.startswith('-|'): GRUPY[cur].append([re.sub(r'\s*\((ugs|geh|fam|umgangssprachlich)[^)]*\)', '', x) for x in l[2:].split('|') if 'begriff' not in x])
    elif '|' in l: cur = low(l.rsplit('|', 1)[0])
for w, h in H.items():
    if not h['zn']: continue
    k = low(w)
    for g in {tuple(x) for x in GRUPY.get(k, [])}:
        cz = [low(x) for x in g if low(x) != k and PLZ.get(low(x), set()) & PLZ[k]]
        if not cz: continue
        i = max(range(len(h['zn'])), key=lambda i: (sum(len(PLZ[c] & {low(t) for t in h['zn'][i][0]}) / len(PLZ[c]) for c in cz), -i))
        h['zn'][i][1] += [NAZWA[c] for c in cz if PLZ[c] & {low(t) for t in h['zn'][i][0]} and NAZWA[c] not in h['zn'][i][1]]
    for z in h['zn']: z[1] = sorted(z[1], key=lambda x: -zf(x, 'de'))[:5]

# ---------- kolejność znaczeń i słów niemieckich ----------
czest = {w: zf(re.sub(r'^sich ', '', w), 'de') for w in H}
for w, h in H.items():
    for z in h['zn']: z[0] = sorted(z[0], key=lambda t: -(min(PARY[t][w], 5) + zf(t, 'pl')))[:4]
    if w not in SICH: h['zn'].sort(key=lambda z: -max(min(PARY[t][w], 5) + .6 * zf(t, 'pl') for t in z[0]) if z[0] else 0)
    # to samo polskie słowo tylko raz: w pierwszym znaczeniu, w którym się pojawia
    byly = {}
    for z in h['zn']:
        z[0] = list(dict.fromkeys(z[0])); pow_ = [t for t in z[0] if t in byly]
        if pow_ and len(pow_) == len(z[0]): byly[pow_[0]][1] += [x for x in z[1] if x not in byly[pow_[0]][1]]
        z[0] = [t for t in z[0] if t not in byly]
        for t in z[0]: byly[t] = z
    h['zn'] = [z for z in h['zn'] if z[0]][:5]
H = {w: h for w, h in H.items() if h['zn'] and w not in USUN}
for p, l in RECZNE_PL.items():
    for w in [w for w in l if w not in H]: print('ręczne: brak hasła', w, '←', p)
def ranking(p):
    if p in RECZNE_PL: return RECZNE_PL[p] + [w for w in kolej(p) if w not in RECZNE_PL[p]]
    return kolej(p)
def kolej(p):
    c = {w: s + punkty(w) + glowne(w, p) for w, s in PARY[p].items()}
    return sorted(c, key=lambda w: -c[w])
punkty = lambda w: max(0, czest.get(w, zf(w, 'de')) - 2)
def glowne(w, p):
    """kaucja to główne znaczenie Kaution, a poboczne Einsatz"""
    for i, z in enumerate(ZN0.get(w, [])):
        if p in z: return 2 - .8 * min(i, 2) - .2 * min(z.index(p), 3)
    return 0

# ---------- aspekt: czasownik bez tłumaczenia bierze je z pary (skręcić ← skręcać) ----------
FPL = DefaultDictionaryFactory().get_dictionary('pl')
CZAS_PL = {p for p, pos, *_ in PD if pos == 'v'} | {p for p in PARY if re.search(r'(ć|c)( się)?$', p) and ' ' not in p.replace(' się', '')}
ZAM = [('worzyć', 'wierać'), ('ócić', 'acać'), ('cić', 'cać'), ('ścić', 'szczać'), ('dzić', 'dzać'), ('sić', 'szać'), ('zić', 'żać'), ('ździć', 'żdżać'), ('wić', 'wiać'), ('nić', 'niać'), ('lić', 'lać'), ('rzyć', 'rzać'), ('czyć', 'czać'), ('żyć', 'żać'), ('szyć', 'szać'), ('mić', 'miać'), ('pić', 'piać'), ('bić', 'biać'), ('nąć', 'ać'), ('nąć', 'iać'), ('nąć', 'nać'), ('nąć', 'ywać'), ('jąć', 'jmować'), ('ąć', 'ynać'), ('ać', 'ywać'), ('ać', 'iwać'), ('ać', 'awać'), ('ieć', 'iwać'), ('ić', 'ować'), ('yć', 'ywać'), ('ić', 'ijać'), ('eść', 'osić'), ('eźć', 'ozić'), ('ebrać', 'bierać'), ('brać', 'bierać'), ('rzeć', 'ierać'), ('ść', 'dać'), ('yść', 'odzić'), ('jść', 'chodzić'), ('jechać', 'jeżdżać'), ('robić', 'rabiać'), ('mówić', 'mawiać'), ('rócić', 'racać'), ('łożyć', 'kładać'), ('stać', 'stawać'), ('uścić', 'uszczać'), ('eć', 'ać'), ('ósić', 'aszać'), ('osić', 'aszać'), ('owić', 'awiać'), ('ówić', 'awiać'), ('oić', 'ajać'), ('olić', 'alać'), ('obić', 'abiać'), ('ożyć', 'ażać'), ('ocić', 'acać'), ('odzić', 'adzać'), ('ronić', 'raniać'), ('ołać', 'oływać'), ('ziąć', 'ać'), ('nieść', 'nosić'), ('wieźć', 'wozić'), ('jąć', 'jmować'), ('ąć', 'inać'), ('ąć', 'ynać'), ('lać', 'lewać'), ('nać', 'nawać'), ('snąć', 'sypiać'), ('ciąć', 'cinać')]
PREF = ['z', 's', 'ze', 'na', 'u', 'po', 'za', 'wy']      # przy-, od-, prze-, roz- zmieniają znaczenie
NIEDOK = re.compile(r'(ywać|iwać|awać|szczać|żdżać|wracać|nosić|chodzić|jeżdżać|ażać|iadać)$')
def para_aspektu(v):
    sie = ' się' if v.endswith(' się') else ''; g = v[:-4] if sie else v; kand = []
    for a, b in ZAM:
        if g.endswith(a) and len(g) - len(a) >= 1: kand.append(g[:-len(a)] + b)
    if NIEDOK.search(g): return
    for p in PREF:
        if g.startswith(p) and len(g) - len(p) > 3: kand.append(g[len(p):])
    for k in kand:
        if k + sie != v and k + sie in PARY and k + sie in CZAS_PL: return k + sie
ASP = {}
POPR = [w for w in top_n_list('pl', 60000) if re.fullmatch(r'[a-ząćęłńóśźż]{4,}(ć|c)', w) and FPL.get(w, w) == w]
for w in POPR + [w + ' się' for w in POPR]:
    if w in PARY and max(PARY[w].values()) >= 2.5: continue
    x = para_aspektu(w)
    if x: ASP[w] = x
    
# ---------- zapis ----------
WY.mkdir(parents=True, exist_ok=True)
def zapisz(n, l): t = '\n'.join(l) + '\n'; (WY / n).write_text(t, encoding='utf8'); print(f'{n}: {len(l)} linii, {len(t.encode()) // 1024} KB, gzip {len(gzip.compress(t.encode(), 9)) // 1024} KB')
zapisz('hasla.txt', ['|'.join([('sich ' if w in SICH else '') + w, h['pos'], h['g'], h['mn'] if h['mn'] != w else '=', str(round(czest.get(w, zf(w, 'de')) * 10)),
        ';'.join(','.join(z[0]) + ('=' + ','.join(z[1]) if z[1] else '') for z in h['zn'])]) for w, h in sorted(H.items())])
pl = []
for p in sorted(set(PARY) | set(ASP) | set(RECZNE_PL)):
    zr = ASP.get(p); r = ranking(p)
    if zr and p not in RECZNE_PL: r = [w for w in ranking(zr)] if not r else r + [w for w in ranking(zr) if w not in r]; r = sorted(r, key=lambda w: -(PARY[p].get(w, 0) + PARY[zr].get(w, 0) + punkty(w) + max(glowne(w, p), glowne(w, zr))))
    r = [w for w in r if w in H][:8]
    if not r: continue
    op = OPISY.get(p) or OPISY.get(zr) or {}; wiele = len({o for w in r for o in op.get(w, [])}) > 1
    pl.append(p + '|' + str(round(zf(p, 'pl') * 10)) + '|' + (zr or '') + '|' + ';'.join(('sich ' if w in SICH else '') + w + ('~' + ' / '.join(dict.fromkeys(o for o in op[w][:2] if o)) if wiele and w in op and any(op[w]) else '') for w in r))
zapisz('pl.txt', pl)

# formy → hasła
FDE = DefaultDictionaryFactory().get_dictionary('de'); MALE = {low(w) for w in H if w[:1].islower()}; F = collections.defaultdict(set)
for f, ws in FN.items():
    for w in ws:
        if w in H and f not in H and ' ' not in f: F[low(f)].add(w)
for f, w in FDE.items():
    if f != w and w in H and w[:1].islower() and re.fullmatch(r'[a-zäöüß]{2,30}', f) and zf(f, 'de') >= 1.2:
        r = re.sub(r'(e|en|er|es|em)$', '', f)
        if H[w]['pos'] == 'a' and r in (w, w.rstrip('e')): continue      # zwykłe końcówki przymiotnika zdejmuje apka
        F[f].add(w)
PRZEDR = ['', 'ab', 'an', 'auf', 'aus', 'bei', 'ein', 'fest', 'her', 'hin', 'los', 'mit', 'nach', 'vor', 'weg', 'weiter', 'zu', 'zurück', 'zusammen', 'um', 'durch', 'über', 'unter', 'statt', 'teil', 'fern', 'kennen', 'raus', 'rein', 'runter', 'be', 'ver', 'er', 'ent', 'zer', 'ge', 'miss']
for l in open(TU / 'nieregularne.txt', encoding='utf8'):
    if not l.strip() or l[0] == '#': continue
    inf, *f = l.split()
    for p in PRZEDR:
        w = p + inf
        if w not in H or H[w]['pos'] == 'n': continue
        for x in f:
            nier = p in ('be', 'ver', 'er', 'ent', 'zer', 'ge', 'miss', 'über', 'unter')
            for y in ({p + x} | ({p + x[2:]} if x.startswith('ge') and nier else set())):
                if y not in H: F[y] = {w} | {z for z in F.get(y, ()) if z[:1].isupper()}
for f, ws in RF.items(): F[f] |= {w for w in ws if w in H}
F = {f: ws for f, ws in F.items() if ws}
zapisz('formy.txt', [f + '|' + ','.join(sorted(ws, key=lambda w: -czest.get(w, 0))) for f, ws in sorted(F.items()) if f in RF or f not in MALE or len(ws) and any(w[:1].isupper() for w in ws)])
PLH = {x.split('|')[0] for x in pl}
FP = {f: FPL[f] for f in top_n_list('pl', 60000) if f in FPL and FPL[f] != f and FPL[f] in PLH and f not in PLH}
FP.update({f: w for f, w in RFPL.items() if w in PLH or w in {p.lower() for p in PLH}})
zapisz('formy-pl.txt', [f + '|' + w for f, w in sorted(FP.items())])
print('hasła', len(H), 'aspekty', len(ASP), 'rzeczowniki bez rodzaju', sum(h['pos'] == 'n' and not h['g'] for h in H.values()))
if len(sys.argv) > 2:
    import random; random.seed(3); print(random.sample(sorted(ASP.items(), key=lambda x: -zf(x[0].replace(' się', ''), 'pl'))[:1500], 70))
