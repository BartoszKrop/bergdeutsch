#!/usr/bin/env python3
"""Listy do ręcznego przeglądu słownika: python3 tools/slownik/listy.py <katalog wyjściowy>
braki-de.txt, braki-pl.txt: częste słowa bez hasła; pl-de.txt, de-pl.txt: częste słowa z tym, co apka dziś podpowiada."""
import json, pathlib, re, subprocess, sys
from wordfreq import top_n_list, zipf_frequency as zf
from simplemma.strategies.dictionaries.dictionary_factory import DefaultDictionaryFactory
R = pathlib.Path(__file__).resolve().parents[2]; WY = pathlib.Path(sys.argv[1]); WY.mkdir(exist_ok=True)
F = DefaultDictionaryFactory()
def slowa(l, n):
    D = F.get_dictionary(l); o = {}
    for w in top_n_list(l, 40000):
        if not re.fullmatch(r'[a-ząćęłńóśźżäöüß]{3,}', w) or zf(w, 'en') > zf(w, l) - .3: continue
        x = D.get(w) or (D.get(w.capitalize()) if l == 'de' else None) or w
        o.setdefault(x, None)
        if len(o) >= n: break
    return list(o)
kod = r'''
const fs=require('fs'),vm=require('vm'),R=process.argv[1],cz=f=>fs.readFileSync(R+'/'+f,'utf8'),c={console};c.window=c;vm.createContext(c);
const p=[...cz('index.html').matchAll(/src="(data\/[^"?]+\.js)/g)].map(m=>m[1]).sort((a,b)=>(b==='data/vocab1.js')-(a==='data/vocab1.js'));
vm.runInContext(p.map(cz).join('\n;')+'\n;'+cz('js/paczka.js')+'\n;globalThis.P=PACZKA;globalThis.V=VOCAB;',c);const D='data/slownik/';
c.P.wczytaj({hasla:cz(D+'hasla.txt'),pl:cz(D+'pl.txt'),formy:cz(D+'formy.txt'),formyPl:cz(D+'formy-pl.txt')});
c.P.talie(c.V.flatMap(d=>d.text.trim().split('\n').map(l=>l.split('|')).map(([a,pl])=>({de:a.split('~')[0],plural:a.split('~')[1]||'',pl}))));
const we=JSON.parse(fs.readFileSync(0,'utf8'));console.log(JSON.stringify(we.map(w=>c.P.szukaj(w).filter(x=>x.typ!=='literowka'&&x.typ!=='zlozenie').slice(0,4).map(x=>[x.de,x.pl,x.lang,x.talia]))));'''
def pytaj(l): return json.loads(subprocess.run(['node', '-e', kod, str(R)], input=json.dumps(l), capture_output=True, text=True, check=True).stdout)
for l, n in (('de', 6000), ('pl', 6000)):
    S = slowa(l, n); W = pytaj(S); br, dal = [], []
    for w, r in zip(S, W):
        t = [x for x in r if x[2] == l or l == 'pl' and w in re.split(r'[,;/ ]+', x[1].lower())]
        if not t: br.append(w)
        elif not (l == 'de' and t[0][3]): dal.append(f"{w} → " + ('; '.join(f'{x[0]} = {x[1]}' for x in t[:2]) if l == 'de' else ', '.join(x[0] for x in t)))
    (WY / f'braki-{l}.txt').write_text('\n'.join(br)); (WY / ('de-pl.txt' if l == 'de' else 'pl-de.txt')).write_text('\n'.join(dal[:2500]))
    print(l, 'braki', len(br), 'do przejrzenia', len(dal))
