"""Scenariusze: gry online poza pojedynkiem (warianty, kto pierwszy, bomba, kategorie, tabu) na udawanej bazie."""
from apka import *
from t6_chmura_reszta import Baza, dwoje


def pokoj(a, b, gra, tryb=None):
    a.go(f'razem/nowy/{gra}')
    if tryb is not None:
        a.click(f'.seg [data-v="{tryb}"]')
    a.click('#rnowy'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp')
    b.go(f'razem/{kod}'); b.page.wait_for_selector('.rosoby')
    return kod


def start(a, b):
    a.page.wait_for_selector('#rstart:not(:disabled)'); a.page.wait_for_selector('.rosoby li:nth-child(2)'); a.click('#rstart')


def rozwiaz(x, i):
    x.page.wait_for_function(f"document.querySelector('.cnt')?.textContent.startsWith('{i+1} z')&&document.querySelector('#box:not(.rkoniec) #rq button:not(:disabled)')", timeout=12000)
    q = x.js(f'RAZEM.P.dane.p[{i}]')
    if q.get('t') == 'zd':
        for w in q['de'].split(' '):
            x.page.locator(f'#rq [data-w="{w}"]:not(:disabled)').first.click()
    elif q.get('t') == 'pa':
        for k in range(6):
            x.click(f'#rq [data-s="0"][data-i="{k}"]'); x.click(f'#rq [data-s="1"][data-i="{k}"]')
    elif q.get('t') == 'wi':
        for c in sorted(set(q['de'][4:].lower())):
            x.click(f'#rq [data-c="{c}"]')
    else:
        x.click(f'#rq [data-k="{q["a"]}"]')


@scenario
def razem_warianty(new):
    """zdania, pary, wisielec, rodzajniki, liczby i sytuacje: te same zadania na dwóch telefonach, wynik na końcu"""
    baza = Baza(); a, b = dwoje(new, baza)
    a.go('razem'); assert a.page.locator('a[href^="#/razem/nowy/"]').count() == 12
    for gra in ('zdania', 'pary', 'wisielec', 'rodzaj', 'liczby', 'skad'):
        kod = pokoj(a, b, gra); start(a, b); n = a.js('RAZEM.P.dane.p.length'); assert n >= 3, gra
        for i in range(n):
            for x in (a, b):
                rozwiaz(x, i)
        for x in (a, b):
            x.page.wait_for_selector('#rrew', timeout=12000)
        a.page.wait_for_function(f"document.querySelector('.board').textContent.split('dobrze {n} z {n}').length===3")
        assert len(baza.pokoje[kod]['gracze']) == 2, gra
    for x in (a, b):
        x.go('gry')
    a.page.wait_for_timeout(1500)


@scenario
def razem_kto_pierwszy(new):
    """to samo pytanie naraz: punkt dla szybszego, po błędzie druga osoba nadal może trafić"""
    baza = Baza(); a, b = dwoje(new, baza)
    kod = pokoj(a, b, 'liczby', 1); start(a, b)
    n = a.js('RAZEM.P.dane.p.length')
    for i in range(n):
        for x in (a, b):
            x.page.wait_for_function(f"document.querySelector('.ph')?.textContent.includes('Pytanie {i+1} z')&&document.querySelector('#box [data-k]:not(:disabled)')", timeout=15000)
        k = a.js(f'RAZEM.P.dane.p[{i}].a'); zly = (k + 1) % 4
        if i % 2:
            a.click(f'#box [data-k="{zly}"]'); b.click(f'#box [data-k="{k}"]')
        else:
            a.click(f'#box [data-k="{k}"]')
    for x in (a, b):
        x.page.wait_for_selector('#rrew', timeout=15000)
    a.page.wait_for_function(f"RAZEM.gracze().every(([,g])=>g.koniec)&&RAZEM.moj().pkt==={(n+1)//2*10}")
    assert b.js('RAZEM.moj().pkt') == n // 2 * 10
    for x in (a, b):
        x.go('gry')
    a.page.wait_for_timeout(1500)


@scenario
def razem_bomba(new):
    """bomba: jeden telefon ją trzyma, po dobrej odpowiedzi leci dalej, oba liczą to samo aż do zwycięzcy"""
    baza = Baza(); a, b = dwoje(new, baza)
    kod = pokoj(a, b, 'bomba')
    baza.pokoje[kod]['dane']['l'] = [5000] * 20
    a.js(f"RAZEM.P.dane.l=Array(20).fill(5000)"); b.js(f"RAZEM.P.dane.l=Array(20).fill(5000)")
    start(a, b)
    a.page.wait_for_selector('#box [data-a]', timeout=9000); assert b.page.locator('#box [data-a]').count() == 0 and 'Bombę ma' in b.text('#view')
    art = a.js("RAZEM.P.dane.s[0][0].slice(0,3)"); a.click(f'#box [data-a="{art}"]')
    b.page.wait_for_selector('#box [data-a]'); a.page.wait_for_function("document.querySelector('#view').textContent.includes('Bombę ma')")
    b.page.wait_for_function("document.querySelector('#view').textContent.includes('Tracisz życie')", timeout=9000)
    a.page.wait_for_function("document.querySelector('#view').textContent.includes('traci życie')")
    a.page.wait_for_function("document.querySelector('.ph h1')?.textContent==='Wygrywasz'", timeout=40000)
    b.page.wait_for_function("document.querySelector('.ph h1')?.textContent.startsWith('Wygrywa Ala')")
    a.page.wait_for_function("RAZEM.moj().koniec", timeout=9000)
    for x in (a, b):
        x.go('gry')
    a.page.wait_for_timeout(1200)


@scenario
def razem_kategorie(new):
    """kategorie: cudze słowa dopiero po oddaniu, 2 za jedyne, 1 za powtórzone, nieuznane za 0"""
    baza = Baza(); a, b = dwoje(new, baza)
    kod = pokoj(a, b, 'kategorie'); start(a, b)
    for r in range(3):
        lit = a.js(f'RAZEM.P.dane.r[{r}].l')
        for x, inne in ((a, 'aaa'), (b, 'bbb')):
            x.page.wait_for_selector('#kf', timeout=9000)
            x.page.fill('[data-c="0"]', f'der {lit}gleich'); x.page.fill('[data-c="1"]', lit + inne)
            if x is b:
                assert lit + 'aaa' not in b.text('#view')
            x.click('#kf .primary'); x.page.wait_for_selector('.rpor')
        a.page.wait_for_function(f"document.querySelector('#view').textContent.includes('{lit}bbb')")
        if r == 0:
            a.click('[data-v="0.1.b"]'); b.page.wait_for_function("RAZEM.punktyKategorii(RAZEM.P,0).b[1]===0")
            assert b.js('RAZEM.punktyKategorii(RAZEM.P,0)') == {'a': [1, 2, 0, 0, 0], 'b': [1, 0, 0, 0, 0]}
        for x in (a, b):
            x.click('#kdalej')
    a.page.wait_for_function("RAZEM.moj().pkt===9"); b.page.wait_for_function("RAZEM.moj().pkt===7")
    for x in (a, b):
        x.go('gry')
    a.page.wait_for_timeout(2800)


@scenario
def razem_tabu(new):
    """tabu: opis bez zakazanych słów, druga osoba zgaduje pisząc, punkt dla obu"""
    baza = Baza(); a, b = dwoje(new, baza)
    pokoj(a, b, 'tabu'); start(a, b)
    a.page.wait_for_selector('#tf', timeout=9000); b.page.wait_for_selector('#tf', timeout=9000)
    slowo = a.js('RAZEM.turaTabu(RAZEM.P,RAZEM.sklad(),0).karta[0]'); assert slowo in a.text('#view') and slowo not in b.text('#view')
    zle = a.js('RAZEM.turaTabu(RAZEM.P,RAZEM.sklad(),0).karta[1].split(",")[0]')
    a.page.fill('#tf input', f'Das ist {zle}.'); a.click('#tf button'); assert 'Nie wolno' in a.text('body') and not a.js('RAZEM.moj().o0')
    a.page.fill('#tf input', 'Xyz qqq.'); a.click('#tf button'); b.page.wait_for_selector('#rlog .opis')
    b.page.fill('#tf input', 'falsch'); b.click('#tf button'); a.page.wait_for_function("document.querySelector('#rlog').textContent.includes('falsch')")
    b.page.fill('#tf input', slowo.split(' ')[-1].lower()); b.click('#tf button')
    for x in (a, b):
        x.page.wait_for_function("document.querySelector('.note[role=status]')?.textContent.includes('dobrze')")
    assert a.js('RAZEM.turaTabu(RAZEM.P,RAZEM.sklad(),0).c') == 1
    a.click('#tskip'); a.page.wait_for_function('RAZEM.turaTabu(RAZEM.P,RAZEM.sklad(),0).c===2')
    for x in (a, b):
        x.go('gry')
    a.page.wait_for_timeout(1200)


@scenario
def razem_material(new):
    """gry online biorą słówka z wybranego folderu; rewanż zakłada też ktoś, kto folderu nie ma"""
    baza = Baza(); a, b = dwoje(new, baza)
    a.js("""S.folders=[{id:'f1',n:'Narty'}];['der Lift|wyciąg','die Piste|trasa','das Seil|lina','der Helm|kask','die Hütte|schronisko','das Ticket|bilet'].forEach(x=>addCustom(...x.split('|')));S.custom.forEach(w=>w.f='f1');S.graMat='f:f1';save();0""")
    a.go('razem/nowy/pojedynek'); assert a.page.locator('#rnowy').is_disabled() and 'potrzeba co najmniej 8' in a.text('#mat')
    for g, n in (('rodzaj', 6), ('pary', 1), ('bomba', 0)):
        kod = pokoj(a, b, g); d = baza.pokoje[kod]['dane']
        if n: assert len(d['p']) == n and 'Seil' in json.dumps(d['p'], ensure_ascii=False), g
        else: assert len(d['s']) == 6
    kod = pokoj(a, b, 'pary'); start(a, b)
    for x in (a, b): rozwiaz(x, 0)
    for x in (a, b): x.page.wait_for_selector('#rrew', timeout=12000)
    b.click('#rrew'); b.page.wait_for_selector('.kodp'); assert 'Seil' in json.dumps(baza.pokoje[b.text('.kodp')]['dane']['p'])
    for x in (a, b): x.go('gry')
    a.page.wait_for_timeout(1200)


@scenario
def razem_rozmowa(new):
    """rozmowa na dwa telefony: każda osoba widzi tylko swoją kartę, wynik po obu, potem zamiana ról"""
    baza = Baza(); a, b = dwoje(new, baza)
    zle = a.js("""(()=>{ const zle=[]; for(const k in ROZMOWA_SCENY) for(let n=0;n<300;n++) ROZMOWA_SCENY[k][3]().r.forEach(r=>r.p.forEach(q=>{ if(new Set(q.o).size!==4||q.a<0||/undefined|NaN/.test(JSON.stringify(r))) zle.push(k); })); return zle; })()"""); assert not zle, zle[:3]
    for nr, sc in enumerate(('kawiarnia', 'dworzec', 'mieszkanie')):
        a.go('razem/nowy/rozmowa'); a.click(f'[data-sc={sc}]'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp'); assert baza.pokoje[kod]['typ'] == 'tabu'
        b.go(f'razem/{kod}'); b.page.wait_for_selector('.rosoby'); start(a, b)
        for x in (a, b): x.page.wait_for_selector('.rkarta')
        r = baza.pokoje[kod]['dane']['s']['r']; assert r[0]['cel'] in a.text('#view') and r[1]['cel'] in b.text('#view') and r[1]['cel'] not in a.text('#view')
        assert a.page.locator('.rkarta').count() == 1 and a.page.locator('#rgot').is_disabled()
        for i, q in enumerate(r[0]['p']): a.click(f'[data-q="{i}"][data-o="{q["a"]}"]')
        a.click('#rgot'); a.page.wait_for_function("document.querySelector('#rst').textContent.includes('Odpowiadaj dalej')"); assert a.page.locator('.rkarta').count() == 1
        b.page.wait_for_function("document.querySelector('#rst').textContent.includes('Ala: gotowe')")
        for i, q in enumerate(r[1]['p']): b.click(f'[data-q="{i}"][data-o="{q["a"] if i else (q["a"] + 1) % 4}"]')
        b.click('#rgot'); n = len(r[0]['p']) + len(r[1]['p'])
        for x in (a, b): x.page.wait_for_selector('#rrew'); assert f'{n-1} z {n}' in x.text('#view') and x.page.locator('.rpor .zle').count() == 1
    a.click('#rrew'); a.page.wait_for_selector('.kodp'); assert baza.pokoje[a.text('.kodp')]['dane']['zam'] == 1
    b.page.wait_for_function("document.querySelector('#rrew').textContent.includes('Dołącz')"); b.click('#rrew'); b.page.wait_for_selector('.rosoby'); start(b, a)
    b.page.wait_for_selector('.rkarta'); assert 'Szukasz pokoju' in b.text('#view')
    b.go('razem'); b.page.wait_for_selector('#rlista .tile'); assert 'Rozmowa: mieszkanie' in b.text('#rlista')
    for x in (a, b): x.go('gry')
    a.page.wait_for_timeout(1200)


@scenario
def fiszki_linkiem(new):
    """folder fiszek w linku: odbiorca widzi listę, dodaje, drugi raz dostaje tylko nowe; cudzy tekst nie staje się kodem"""
    a = new(); a.js("S.folders=[{id:'f1',n:'Urlaub <b>x</b>'}];addCustom('der Koffer','walizka');addCustom('<img src=x onerror=alert(1)>','zło');S.custom.forEach(w=>w.f='f1');save()")
    a.js("window.__l=[];navigator.share=d=>{__l.push(d.url);return Promise.resolve()};0")
    a.go('slowka/f:f1'); a.click('.menu-more>summary'); a.click('#udost'); a.click('#uwyslij'); a.page.wait_for_function('__l.length'); url = a.js('__l[0]'); trasa = url.split('#/')[1]
    b = new(); b.js("addCustom('der Koffer','kufer');save()")
    b.go('slowka'); b.click('#zlinku'); b.page.fill('#ark textarea', 'Zobacz: ' + url); b.click('#ark .btn.primary')
    b.page.wait_for_selector('#udodaj'); assert 'nowych dla Ciebie: 1' in b.text('#view') and b.page.locator('#view img').count() == 0 and b.page.locator('#view h1 b').count() == 0
    b.click('#udodaj'); b.page.wait_for_selector('#udost', state='attached')
    assert b.js("S.custom.filter(w=>w.f===S.folders[0].id).length") == 2 and b.js("S.custom.find(w=>w.de==='der Koffer').pl") == 'kufer'
    b.go(trasa); b.page.wait_for_selector('#udodaj'); b.click('#udodaj'); assert b.js('S.folders.length') == 1 and b.js('S.custom.length') == 2
    b.go('fiszki-od/zzzz'); b.page.wait_for_function("document.querySelector('#view h1').textContent.includes('Nie da się')")


@scenario
def razem_sluchanka(new):
    """ta sama audycja we dwoje: szkic przechodzi do pokoju, cudze odpowiedzi po oddaniu swoich, ocena każdego pytania"""
    baza = Baza(); a, b = dwoje(new, baza)
    a.go('radio'); a.page.wait_for_selector('#view a.tile'); a.click('#view .list a.tile'); a.page.wait_for_selector('#ra')
    a.page.fill('[data-q="0"]', 'Es geht um Politik.'); a.click('[data-jak=ktos]'); a.click('#zapr'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp')
    b.go('radio'); b.page.wait_for_selector('#rzkim a.tile'); assert 'zaprasza: Ala' in b.text('#rzkim'); b.click('#rzkim a.tile'); b.page.wait_for_selector('.rstan')
    a.go(f'razem/{kod}/0'); a.page.wait_for_selector('#sodp'); assert a.page.input_value('[data-q="0"]') == 'Es geht um Politik.' and a.page.locator('#ra').count() == 1
    n = a.page.locator('#sodp [data-q]').count()
    for i in range(1, n): a.page.fill(f'[data-q="{i}"]', f'Antwort {i}')
    a.click('#sodp .primary'); a.page.wait_for_selector('.rsluch'); assert a.page.locator('.rsluch').count() == 1
    b.go(f'razem/{kod}/0'); b.page.wait_for_selector('#sodp'); assert 'Politik' not in b.text('#view')
    for i in range(n): b.page.fill(f'[data-q="{i}"]', f'Bo {i}')
    b.click('#sodp .primary'); b.page.wait_for_function("document.querySelectorAll('.rsluch').length===2"); assert 'Es geht um Politik.' in b.text('#view')
    for i in range(n - 1): b.click(f'[data-c="{i}"]')
    b.page.fill('[data-u]', 'Gut!'); b.click('[data-ocen]')
    a.page.wait_for_function("document.querySelector('#view').textContent.includes('Gut!')", timeout=9000)
    t = a.text('#view'); assert t.count('✓ zgadza się') == n - 1 and t.count('✗ do poprawy') == 1 and '<b>Bo</b>' in t
    a.go('razem/' + kod); a.page.wait_for_selector('.board'); assert 'Następna słuchanka' in a.text('#view') and f'{round((n-1)/n*100)}%' in a.text('.board')
    a.go('razem'); a.page.wait_for_timeout(300)
