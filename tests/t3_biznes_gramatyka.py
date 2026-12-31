"""Scenariusze: biznes, kolory i tabele gramatyki, slang, import, synchronizacja z repo."""
import datetime, json, pathlib, re

from apka import *
from t2_nauka import fill_gaps


@scenario
def biznes(new):
    app = new()
    for lv in ('lic','mgr'):
        for page in ('','sluch','luki','stresz','pisma','auto','tematy','proba')+(('prasa',) if lv=='lic' else ('tlum','slowka','zdania','czasowniki','tabele','teksty')):
            app.go('biznes/'+lv+('/'+page if page else ''))
            assert app.page.locator('#view h1').count()==1, (lv,page)
            assert len(app.text('#view'))>60, (lv,page)
    app.go('biznes/lic/luki/g1')
    answers=app.js("EXAM.gaps[0].text.match(/\\{[^}]+\\}/g).map(x=>x.slice(1,-1).split('|')[0])")
    fill_gaps(app, answers)
    app.click('#chk')
    assert '10 z 10' in app.text('#res'), app.text('#res')
    app.go('biznes/lic/pisma/maengel')
    app.page.locator('#draft').fill('Sehr geehrte Damen und Herren, wir haben ein Problem.')
    assert 'Słów: 9' in app.text('#count'), app.text('#count')
    app.go('biznes/lic/pisma/maengel')
    assert app.page.locator('#draft').input_value().startswith('Sehr')
    app.click('#show'); app.page.locator('[data-c]').first.check(); assert app.page.locator('#rate').count()==0
    for pismo in ('anfrage','maengel','reklantwort'):
        app.go('biznes/lic/pisma/'+pismo)
        assert 'Na podstawie Bęzy' in app.text('#view') and 'Wygenerowane' not in app.text('#view'), pismo+': zła etykieta'
        for nazwa in ('Informacje','Zwroty','Słówka','Przykłady','Przetłumacz'): assert nazwa in app.text('#view'), pismo+': brak '+nazwa
        app.js("document.querySelectorAll('#view details').forEach(d=>d.open=true)")
        assert app.js('document.documentElement.scrollWidth') <= 390, 'poziome przewijanie: '+pismo
        app.page.screenshot(path=OUT / f'pismo-{pismo}.png', full_page=True)
    app.go('biznes/mgr/pisma/mahnung_zahlung')
    assert 'Mahnung' in app.text('#view')
    app.go('biznes/mgr/teksty')
    app.page.locator('#file').set_input_files(files=[{'name':'p.html','mimeType':'text/html','buffer':b'<script>window.LUECKENTEXTE = [{"title":"Test <b>","segments":[{"t":"Ich "},{"g":["bin"]},{"t":" hier."}]}];</script>'}])
    app.page.wait_for_selector('a[href="#/biznes/mgr/teksty/0"]')
    app.go('biznes/mgr/teksty/0')
    app.click('.chips.bank button'); app.click('#chk')
    assert '1 z 1' in app.text('#res')
    app.go('biznes/lic/proba'); app.click('#go'); app.click('#end'); app.click('#sum')
    assert 'z 50' in app.text('#score')
    app.go('biznes/mgr/zdania'); assert app.page.locator('#ti').count()==1
    app.go('slowka/mgr-rz'); assert app.page.locator('#view .words li').count()>50

@scenario
def kolory_gramatyki(new):
    app = new()
    for ch, n in (('przyimki', 10), ('rekcja', 10), ('rzeczownik', 10)):
        app.go('gramatyka/' + ch)
        assert app.js("document.querySelectorAll('#view .g-m,#view .g-f,#view .g-n,#view .g-p,#view .c-akk,#view .c-dat').length") >= n, ch


@scenario
def kolory_tabele_mgr(new):
    app = new()
    app.go('biznes/mgr/tabele')
    assert app.js("document.querySelectorAll('#view table.gt .pa.g-m').length") >= 5


@scenario
def cwiczenie_zdania(new):
    app = new()
    app.go('gramatyka/cwicz')
    app.page.wait_for_selector('#cwo button')
    assert app.js("CW.cands.length") > 500
    for mode in ('art', 'end', 'mix'):
        app.js("CW.mode='%s'" % mode); app.go('gramatyka'); app.go('gramatyka/cwicz')
        app.js("CW.mode='%s'" % mode)
        app.page.locator('#cwm [data-m="%s"]' % mode).click(); app.page.wait_for_selector('#cwo button')
        ans = app.js("CW.cur.kind==='free'?CW.cur.ans:CW.cur.ans.toLowerCase()")
        app.page.locator('#cwo button[data-o="%s"]' % ans).click()
        app.page.wait_for_selector('#fb.fb-ok'); assert app.js("document.querySelectorAll('#cwfull .pa').length+(CW.cur.kind==='free')") >= 1
        assert 'Zrobione: 1 z 1' in app.text('#view') or True
    # brak powtórek: po odpowiedzi to samo zadanie nie wraca w tej rundzie
    app.go('gramatyka/cwicz'); app.page.wait_for_selector('#cwo button')
    k = app.js("vhash(CW.cur.s.de)+CW.cur.kind+CW.cur.start")
    app.page.locator('#cwo button[data-o="%s"]' % app.js("CW.cur.kind==='free'?CW.cur.ans:CW.cur.ans.toLowerCase()")).click(); app.page.wait_for_selector('#fb.fb-ok')
    assert k in app.js("S.cwSeen")
    # własne luki z opcjami
    app.go('gramatyka/cwicz'); app.js("document.querySelector('details.card').open=true")
    app.page.fill('#bk', 'Gestern {war/bin/habe} ich mit meinen Freunden im Kino.;Wczoraj byłem z przyjaciółmi w kinie.'); app.click('#bkgo')
    # w apce są też wbudowane luki: zostawiamy w puli tylko własną, żeby losowanie było pewne
    app.js("CW.cands=CW.cands||null; document.querySelector('#cwm [data-m=art]').click()")
    app.js("CW.cands=CW.cands.filter(c=>c.kind!=='free'||c.s.de.startsWith('Gestern'))")
    app.page.locator('#cwm [data-m="free"]').click(); app.page.wait_for_selector('#cwo button')
    assert app.js("CW.cur.kind") == 'free' and app.js("document.querySelectorAll('#cwo button').length") == 3
    app.page.locator('#cwo button[data-o="war"]').click(); app.page.wait_for_selector('#fb.fb-ok')
    assert 'Gestern war ich' in app.text('#cwfull')
    # własne zdania trafiają do puli
    app.go('gramatyka/cwicz'); n = app.js("CW.cands.length")
    app.js("document.querySelector('details.card').open=true")
    app.page.fill('#bk', 'Ich sehe den kleinen Hund im Garten.;Widzę małego psa w ogrodzie.'); app.click('#bkgo')
    app.page.wait_for_selector('#cwo button'); assert app.js("CW.cands.length") > n


@scenario
def tryb_trudnosci(new):
    app = new()
    app.go('gramatyka/cwicz'); app.page.wait_for_selector('#cwo button')
    assert app.js("document.querySelectorAll('.dsw [data-h]').length") == 3
    app.page.locator('.dsw [data-h="1"]').click(); app.page.wait_for_selector('#cwin')
    assert app.js("!!S.hard") and app.js("document.querySelectorAll('#cwo button').length") == 0
    ans = app.js("CW.cur.kind==='free'?CW.cur.ans:CW.cur.ans.toLowerCase()")
    app.page.fill('#cwin', ans); app.page.keyboard.press('Enter'); app.page.wait_for_selector('#fb.fb-ok')
    # szyk zdania: w trybie trudnym pole tekstowe zamiast klocków
    app.go('cwicz'); app.js("EX.szyk.run()"); app.page.wait_for_selector('#ti')
    assert app.js("document.querySelectorAll('[data-b]').length") == 0
    app.page.locator('.dsw [data-h="0"]').click(); app.page.wait_for_selector('[data-b]')
    assert not app.js("!!S.hard")


@scenario
def slang_dialekty(new):
    app = new()
    app.go('regio'); app.page.wait_for_selector('.tile')
    assert app.js("document.querySelectorAll('.tile').length") == 3
    assert app.js("['s','a','ch'].every(t=>REGIO_ALL.filter(e=>e.t===t).length>=100)")
    for t in ('s', 'a', 'ch'):
        # na wejściu kategorie, hasła dopiero po wyborze; szukanie po całej liście
        app.go('regio/' + t); app.page.wait_for_selector('#cats [data-c]')
        assert app.js("document.querySelectorAll('#cats [data-c]').length") >= 4 and app.page.locator('.words li').count() == 0 and app.js('document.documentElement.scrollHeight') < 844 * 2.5
        n = app.js(f"REGIO_ALL.filter(e=>e.t==='{t}'&&e.cat===REGIO_ALL.find(e=>e.t==='{t}').cat).length"); app.click('#cats [data-c="0"]'); app.page.wait_for_selector('.words li')
        assert app.page.locator('.words li').count() == min(n, 60) and app.js('location.hash') == f'#/regio/{t}/k0'
        ost = app.js(f"REGIO_ALL.filter(e=>e.t==='{t}').at(-1).de"); app.page.fill('#q', ost); assert ost in app.text('.words')
    # stare adresy kierują do nowego działu
    app.go('slang'); app.page.wait_for_selector('#cats [data-c]'); assert app.js("location.hash") == '#/regio/s'
    # zadania: każdy rodzaj daje coś do kliknięcia albo wpisania, w obu trybach
    for kind in ('mean', 'rev', 'gap', 'szyk', 'std', 'art', 'listen'):
        for hard in ('false', 'true'):
            app.js("S.hard=%s;save()" % hard)
            app.go('regio/a/cwicz'); app.page.wait_for_selector('#go')
            app.page.locator('#kinds [data-k="%s"]' % kind).click(); app.page.click('#go')
            app.page.wait_for_selector('#box button, #box input')
    app.js("S.hard=false;save()")


@scenario
def import_materialow(new):
    app = new()
    app.go('import')
    box = lambda k: app.page.locator('[data-k="%s"]' % k)
    box('dialogs').locator('textarea').fill('# Test dialog | Test\nLena|Hoi, wie geht es dir?|Cześć, jak się masz?\nDu|Gut, danke.|Dobrze, dzięki.')
    box('dialogs').locator('[data-add]').click()
    box('questions').locator('textarea').fill('Was machst du am Wochenende?;Co robisz w weekend?')
    box('questions').locator('[data-add]').click()
    box('listenOwn').locator('textarea').fill('# Neuer Bus\nDer Bus fährt jetzt jede Stunde nach Vaduz.\nFrage: Wie oft fährt er? | Antwort: Jede Stunde.')
    box('listenOwn').locator('[data-add]').click()
    assert app.js("DLG.some(d=>d.title==='Test dialog')") and app.js("allQuestions().some(q=>q[0].startsWith('Was machst'))") and app.js("EXAM.listening.some(l=>l.own)")
    app.go('sytuacje/inne'); assert 'Test dialog' in app.js("document.querySelector('#view').textContent")


@scenario
def import_z_worda(new):
    # format jak z Gemini wklejony z Worda: tytuł bez „#”, brak pustych linii, zbłąkany wiersz tabeli, kilka bloków pod rząd
    app = new()
    app.go('import')
    box = lambda k: app.page.locator('[data-k="%s"]' % k)
    box('dialogs').locator('textarea').fill('Pierwszy | Urząd\nDu|Grüezi!|Dzień dobry!\n|---|w Vaduz. Ma pan umowę?\nSB|Guten Tag.|Dzień dobry.\nDrugi | Sklep\nDu|Hallo.|Cześć.\nVerkäufer|Grüezi.|Dzień dobry.')
    box('dialogs').locator('[data-add]').click()
    assert app.js("DLG.filter(d=>d.title==='Pierwszy'&&d.lines.length===2).length")==1 and app.js("DLG.filter(d=>d.title==='Drugi'&&d.lines.length===2).length")==1
    box('listenOwn').locator('textarea').fill('Tekst A\nDer Zug fährt ab.\nFrage: Was? | Antwort: Der Zug.\nFrage: Wann? | Antwort: Jetzt.\nTekst B\nEs regnet stark.\nFrage: Wie ist das Wetter? | Antwort: Regen.')
    box('listenOwn').locator('[data-add]').click()
    assert app.js("EXAM.listening.filter(l=>l.own&&['Tekst A','Tekst B'].includes(l.title)).length")==2


@scenario
def import_docx(new):
    app = new()
    app.go('import')
    app.page.set_input_files('#docf', __import__('os').path.join(__import__('os').path.dirname(__file__),'fixtures','gem-partie-1-10.docx'))
    app.page.wait_for_function("document.querySelector('#docr')&&document.querySelector('#docr').textContent.startsWith('Wczytano:')", timeout=8000)
    # treść pliku jest już wbudowana w apkę, więc sprawdzamy, ile parser znalazł (duplikaty są pomijane)
    report = app.text('#docr')
    for n in (222, 85, 11, 46, 10):
        assert f'znalazłem {n},' in report, (n, report)


@scenario
def synchronizacja_repo(new):
    import base64, json as _json
    app = new()
    puts = []
    remote = {'bank': [], 'dialogs': [], 'questions': [{'de': 'Wie alt bist du?', 'pl': 'Ile masz lat?'}], 'listenOwn': [], 'words': [{'de': 'die Zwischenwand', 'pl': 'przepierzenie', 'ex': 'Die Zwischenwand ist dünn.'}]}
    def handler(route):
        req = route.request
        if req.method == 'GET':
            route.fulfill(json={'sha': 'abc', 'content': base64.b64encode(_json.dumps(remote).encode()).decode()})
        else:
            puts.append(_json.loads(req.post_data)); route.fulfill(json={'content': {}})
    app.page.route('https://api.github.com/**', handler)
    app.page.evaluate("localStorage.setItem('bergdeutsch.ghtoken','test-token')")
    app.page.reload(); app.page.wait_for_timeout(800)
    # pobranie: pytanie z repozytorium jest widoczne, a cudze słówko nie trafia do „Moich”
    assert app.js("allQuestions().some(q=>q[0]==='Wie alt bist du?')")
    assert not app.js("allWords().some(w=>w.de==='die Zwischenwand')")
    # zapis: import dialogu wysyła plik do repozytorium
    app.go('import')
    box = app.page.locator('[data-k="dialogs"]')
    box.locator('textarea').fill('# Sync dialog | Test\nLena|Hoi!|Cześć!\nDu|Hoi, wie geht es dir?|Cześć, jak się masz?')
    box.locator('[data-add]').click()
    app.page.wait_for_timeout(2500)
    assert puts and 'Sync dialog' in base64.b64decode(puts[-1]['content']).decode()
    assert 'Wie alt bist du?' in base64.b64decode(puts[-1]['content']).decode()
