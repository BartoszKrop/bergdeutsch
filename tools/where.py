#!/usr/bin/env python3
"""Spis znaczników @@ i działów kompendium z numerami linii. Użycie: python3 tools/where.py [fragment]"""
import re,sys,glob
q=(sys.argv[1] if len(sys.argv)>1 else '').lower()
for f in sorted(glob.glob('js/**/*.js',recursive=True)+glob.glob('css/*.css')+glob.glob('data/kompendium.js')):
    for i,l in enumerate(open(f,encoding='utf8'),1):
        m=re.search(r'@@[A-Z0-9-]+.*',l) if not f.endswith('kompendium.js') else re.match(r'(=== .*?\||## .*)',l)
        if m and q in (f+m.group(0)).lower(): print(f'{f}:{i}  {m.group(0).strip()[:90]}')
