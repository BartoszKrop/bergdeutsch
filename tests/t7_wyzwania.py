"""Scenariusze: „Sprawdź w grze” przy folderze i „Rzuć wyzwanie” (przetrwanie, test, pisanie, pary, gramatyka)."""
from apka import *
from t6_chmura_reszta import Baza, dwoje

SLOWA = [('der Xtisch', 'stół'), ('die Xlampe', 'lampa'), ('das Xbett', 'łóżko'), ('der Xstuhl', 'krzesło'), ('die Xtuer', 'drzwi'),
         ('das Xbuch', 'książka'), ('der Xhund', 'pies'), ('die Xkatze', 'kot'), ('das Xauto', 'auto'), ('der Xbaum', 'drzewo')]


def folder(a):
    a.js("S.folders.push({id:'fx',n:'Kolos',k:1}); " + ''.join(f"addCustom({d!r},{p!r}); " for d, p in SLOWA) + "S.custom.forEach(w=>w.f='fx'); save()")


def zagraj(app, dobrze=True):
    """klika do końca gry; dobrze=False: same błędne odpowiedzi"""
    for _ in range(60):
        st = app.js("(()=>{ if($('#akcje')||$('[data-wyzwij]')||$('#wjeszcze')||$('.board')) return 'koniec'; if($('#box #pin:not([disabled])')) return 'pisz'; if($('#fb')) return 'fb'; if($('#box [data-k]:not([disabled])')) return 'wybor'; if($('#box .pair:not([disabled])')) return 'para'; if($('#box [data-o]:not([disabled])')) return 'o'; return 'czekaj'; })()")
        if st == 'koniec': return
        if st == 'wybor':
            ok = app.js("(()=>{ const p=$('#box .prompt').textContent; const s=allWords().find(w=>(!$('#box .prompt').textContent.match(/^___/)&&$$('#box [data-k]').length===4?w.de.includes(' X'):true)&&(w.de===p||w.pl===p||'___ '+w.de.slice(4)===p)); const l=$$('#box [data-k]'); if(!s) return 0; const c=p.startsWith('___')?s.de.slice(0,3):p===s.de?s.pl:s.de; return l.findIndex(b=>b.textContent===c); })()")
            n = app.page.locator('#box [data-k]').count()
            app.click(f'#box [data-k="{ok if dobrze else (ok + 1) % n}"]'); app.page.wait_for_timeout(1500)
        elif st == 'pisz':
            de = app.js("allWords().find(w=>w.pl===$('#box .prompt').textContent && w.de.includes(' X')).de")
            app.page.fill('#pin', de if dobrze else 'zle'); app.click('#box form button')
        elif st == 'fb':
            app.click('#fb .btn'); app.page.wait_for_timeout(100)
        elif st == 'para':
            app.js("(()=>{ const a=$('#box .pair[data-s=\"0\"]:not([disabled])'); a.click(); $(`#box .pair[data-s=\"1\"][data-i=\"${a.dataset.i}\"]`).click(); })()")
            app.page.wait_for_timeout(700)
        elif st == 'o':
            app.click('#box [data-o]'); app.page.wait_for_timeout(300)
        else:
            app.page.wait_for_timeout(300)
    raise AssertionError('gra się nie kończy')


@scenario
def sprawdz_w_grze(new):
    a = new()
    folder(a); a.go('slowka/f:fx'); a.click('a[href="#/sprawdz/f:fx"]')
    a.page.wait_for_selector('#view [data-proba]'); n = (a.page.locator('#view [data-proba]').count(), a.page.locator('#view [data-proba][disabled]').count()); assert n == (5, 0), f'kafle {n}: ' + a.text().replace(chr(10), ' / ')
    for g in ('test', 'pisz', 'pary', 'czas'):
        a.go('slowka'); a.go('sprawdz/f:fx'); a.click(f'[data-proba="{g}"]'); zagraj(a)
        assert a.page.locator('[data-wyzwij]').count() == 1, g
        assert a.text('.rating') == '10', f'{g}: ' + a.text().replace(chr(10), ' / ')
    a.go('slowka'); a.go('sprawdz/f:fx'); a.click('[data-proba="czas"]'); zagraj(a, dobrze=False)
    assert a.text('.rating') == '0' and 'Do poprawy: 3' in a.text()
    # bez połączenia przycisk tylko mówi, co zrobić
    a.click('[data-wyzwij]'); assert a.page.locator('.kodp').count() == 0


@scenario
def wyzwanie_ze_slowek(new):
    baza = Baza(); a, b = dwoje(new, baza)
    folder(a); a.go('sprawdz/f:fx'); a.click('[data-proba="test"]'); zagraj(a)
    a.click('[data-wyzwij]'); a.click('#ark [data-komu]'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp')
    p = baza.pokoje[kod]
    assert p['dane']['wyz']['dla'] == b.js('ME.id') and 'zobaczy to wyzwanie' in a.text()
    b.go('start'); b.page.wait_for_selector('#zaproszenie'); assert 'rzuca Ci wyzwanie' in b.text('#zaproszenie')
    assert p['typ'] == 'pojedynek' and p['dane']['wyz']['w'] == 'test' and len(p['dane']['wyz']['i']) == 10
    assert 'Wyzwanie gotowe' in a.text() and p['gracze'][a.js('ME.id')]['pkt'] == 10
    b.go(f'razem/{kod}'); b.page.wait_for_selector('#wstart')
    assert 'rzuca Ci wyzwanie' in b.text() and b.text('.rating') == '10'
    b.click('#wstart'); b.page.wait_for_selector('#box [data-k]')
    b.page.wait_for_timeout(2500)  # odświeżanie pokoju nie może przerwać gry
    assert b.page.locator('#box [data-k]').count() == 4
    ok = p['dane']['wyz']['i'][0]['a']; b.click(f'#box [data-k="{(ok + 1) % 4}"]'); b.page.wait_for_timeout(1600)
    for i in range(1, 10):
        b.click(f'#box [data-k="{p["dane"]["wyz"]["i"][i]["a"]}"]'); b.page.wait_for_timeout(500)
    b.page.wait_for_selector('.board')
    assert 'Wygrywa Test' in b.text() or 'Wygrywa ' in b.text(), b.text()
    assert 'Tu ktoś był lepszy' in b.text() and baza.pokoje[kod]['gracze'][b.js('ME.id')]['pkt'] == 9
    a.page.wait_for_selector('.board tr:nth-child(2)'); assert 'Wygrywasz' in a.text() and 'Tu Ty byłeś lepszy' in a.text()
    # ćwiczenie jeszcze raz nie zmienia wyniku
    b.click('#wjeszcze'); zagraj_n = b.page.locator('#box [data-k]').count(); assert zagraj_n == 4
    assert baza.pokoje[kod]['gracze'][b.js('ME.id')]['pkt'] == 9
    # lista pokoi pokazuje wynik
    a.go('razem'); a.page.wait_for_selector(f'a[href="#/razem/{kod}"]'); assert 'Wyzwanie' in a.text(f'a[href="#/razem/{kod}"]')


@scenario
def wyzwanie_z_gramatyki_i_przetrwania(new):
    baza = Baza(); a, b = dwoje(new, baza)
    ch = a.js("window.CHAPTERS[0].id")
    a.go(f'gramatyka/{ch}/powtorka/wybor')
    for _ in range(12):
        if a.page.locator('[data-wyzwij]').count(): break
        a.click('#box .opts button'); a.page.wait_for_selector('#fb'); a.click('#fb .btn'); a.page.wait_for_timeout(150)
    a.click('[data-wyzwij]'); a.click('#ark [data-komu]'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp')
    d = baza.pokoje[kod]['dane']['wyz']; assert d['w'] == 'gram' and len(d['i']) >= 5
    b.go(f'razem/{kod}'); b.page.wait_for_selector('#wstart'); b.click('#wstart')
    for _ in d['i']:
        b.page.wait_for_selector('#box .opts button:not([disabled])'); b.click('#box .opts button'); b.page.wait_for_selector('#fb'); b.click('#fb .btn'); b.page.wait_for_timeout(150)
    b.page.wait_for_selector('.board tr:nth-child(2)')
    # mój zestaw z gramatyki
    a.js(f"const c=window.CHAPTERS[0]; S.gSet={{}}; chapterSections(c).filter(s=>s.title).forEach(s=>S.gSet[c.id+':'+s.title]=1); save()")
    a.go('gramatyka/zestaw/zadania/3')
    for _ in range(5):
        if a.page.locator('[data-wyzwij]').count(): break
        a.click('#view [data-o]'); a.page.wait_for_selector('#fb'); a.click('#fb .btn'); a.page.wait_for_timeout(150)
    a.click('[data-wyzwij]'); a.click('#ark [data-komu]'); a.page.wait_for_selector('.kodp'); k2 = a.text('.kodp')
    assert baza.pokoje[k2]['dane']['wyz']['nazwa'] == 'zestaw z gramatyki'
    b.go(f'razem/{k2}'); b.page.wait_for_selector('#wstart'); b.click('#wstart'); b.page.wait_for_selector('#box [data-k]')
    # przetrwanie z ekranu gier
    a.go('przetrwanie'); a.click('#go')
    for _ in range(3):
        a.page.wait_for_selector('[data-a]:not([disabled])'); a.click('[data-a="der"]'); a.page.wait_for_timeout(1600)
        if a.page.locator('[data-wyzwij]').count(): break
    for _ in range(8):
        if a.page.locator('[data-wyzwij]').count(): break
        a.page.wait_for_selector('[data-a]:not([disabled])'); a.click('[data-a="der"]'); a.page.wait_for_timeout(1600)
    a.click('[data-wyzwij]'); a.click('#ark [data-komu]'); a.page.wait_for_selector('.kodp'); k3 = a.text('.kodp')
    assert baza.pokoje[k3]['dane']['wyz']['w'] == 'czas'
    b.go(f'razem/{k3}'); b.page.wait_for_selector('#wstart'); b.click('#wstart'); b.page.wait_for_selector('#tl', state='attached')
    for _ in range(40):
        if b.page.locator('.board').count(): break
        if b.page.locator('#box [data-k]:not([disabled])').count(): b.click('#box [data-k="0"]')
        b.page.wait_for_timeout(500)
    b.page.wait_for_selector('.board tr:nth-child(2)')


@scenario
def pojedynek_z_folderu(new):
    baza = Baza(); a, b = dwoje(new, baza)
    folder(a); a.go('sprawdz/f:fx'); a.click('#zywo'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp')
    d = baza.pokoje[kod]['dane']; assert len(d['p']) == 10 and all(' X' in q['de'] for q in d['p']) and 'Kolos' in d['tytul']
    a.go('razem/nowy/pojedynek'); a.click('#mat'); a.click('#ark [data-mat="f:fx"]'); assert 'Kolos' in a.text('#mat') and a.page.locator('#rnowy').is_enabled()
    b.go(f'razem/{kod}'); b.page.wait_for_selector('.rosoby')
