"""Scenariusze: treść, chmura, artykuły, foldery, całe zdanie, rundy fiszek, radio."""
import datetime, json, pathlib, re

from apka import *


@scenario
def tresc_k(new):
    app = new()
    for ex in ('kolok', 'wstaw'):
        app.go('cwicz/' + ex)
        assert app.page.locator('[data-o]').count() >= 3, ex
    assert app.js("WORDS.filter(w=>w.core).length") == 300
    assert app.js("newWords().slice(0,300).every(w=>w.core)")
    assert app.js("deckWords('kolok').length") >= 150
    assert app.js("deckWords('kolok').every(w=>/\\[.+\\]/.test(w.ex))")

class Baza:
    """Udawany Supabase: te same reguły co docs/supabase.sql."""

    def __init__(self):
        self.p = {}; self.pokoje = {}; self.h = {}; self.braki = {}; self.zegar = 0
        self.v2 = True; self.klucze = {}; self.skrzynka = []; self.push = {}; self.proby = []  # v2 False = jeszcze niewdrożone docs/supabase-v2.sql i funkcja push

    def podlacz(self, app):
        app.ctx.route('**/rest/v1/rpc/*', self.obsluz); app.ctx.route('**/functions/v1/bergdeutsch-push', self.funkcja)

    def funkcja(self, route):
        q = route.request
        if not self.v2: return route.fulfill(status=404, body='{}')
        if q.method == 'POST': self.proby.append(json.loads(q.post_data)); return route.fulfill(status=200, content_type='application/json', body='{"ok":true}')
        route.fulfill(status=200, content_type='application/json', body=json.dumps({'klucz': 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8'}))

    def czesc2(self, f, a):
        if f == 'skrzynka_klucz': self.klucze[a['profil']] = a['klucz']; return True
        if f == 'skrzynka_pobierz': return [{'id': i, 'tekst': t} for i, p, t in self.skrzynka if p == a['profil']]
        if f == 'skrzynka_odebrane': self.skrzynka = [x for x in self.skrzynka if not (x[1] == a['profil'] and x[0] in a['ids'])]
        if f == 'punkty':
            suma = lambda x: sum(v for k, v in json.loads(x['data']).get('xpd', {}).items() if k >= a['od'])
            return [{'id': k, 'name': x['name'], 'pkt': suma(x)} for k, x in self.p.items() if k == a['profil'] or not x['pin']]
        if f == 'push_zapisz': self.push[a['sub']['endpoint']] = a; return True
        if f == 'push_usun': self.push.pop(a['endpoint'], None)

    def obsluz(self, route):
        f = route.request.url.rsplit('bergdeutsch_', 1)[1]
        a = json.loads(route.request.post_data)
        if a['kod'] != 'tajny kod':
            return route.fulfill(status=400, content_type='application/json', body='{"message":"zly_kod"}')
        w, out = self.p.get(a.get('profil')), None
        if f.startswith(('skrzynka', 'punkty', 'push')):
            if not self.v2: return route.fulfill(status=404, content_type='application/json', body='{"code":"PGRST202"}')
            return route.fulfill(status=200, content_type='application/json', body=json.dumps(self.czesc2(f, a)))
        if f == 'lista':
            out = [{'id': k, 'name': x['name'], 'pin': x['pin'], 'rev': x['rev']} for k, x in self.p.items()]
        elif f == 'wczytaj':
            out = [{'data': None if w['rev'] == a['znana'] else json.loads(w['data']), 'rev': w['rev']}] if w else []
        elif f == 'zapisz':
            if a['znana'] == 0 and not w:
                w = self.p[a['profil']] = {'name': a['nazwa'], 'pin': a['pin_'], 'rev': 0}
            if w and w['rev'] == a['znana']:
                w['data'] = json.dumps(a['dane'], sort_keys=True); w['rev'] += 1; out = w['rev']
        elif f == 'hasla_od':
            out = sorted(({'k': k, **x} for k, x in self.h.items() if x['updated_at'] > (a['od'] or '')), key=lambda x: x['updated_at'])
        elif f == 'hasla_dodaj':
            assert len(a['wpisy']) <= 100; rangi = ['maszyna', 'wikislownik', 'reczne']
            for x in a['wpisy']:
                st = self.h.get(x['k'])
                if not (2 <= len(x['k']) <= 80 and x['w'].get('de') and x['w'].get('pl') and x['src'] in rangi): continue
                if st is None or (st['w'] != x['w'] and (x['src'] == 'reczne' or rangi.index(x['src']) > rangi.index(st['src']))):
                    self.zegar += 1; self.h[x['k']] = {'w': x['w'], 'src': x['src'], 'updated_at': f'2026-12-24T10:00:{self.zegar:06d}+00:00'}
            out = len(a['wpisy'])
        elif f == 'braki_dodaj':
            for q in a['slowa'][:50]: self.braki[q] = self.braki.get(q, 0) + 1
        elif f == 'pin':
            w['pin'] = a['pin_']
        elif f.startswith('pokoj'):
            out = self.pokoj(f, a)
        route.fulfill(status=200, content_type='application/json', body=json.dumps(out))


    def pokoj(self, f, a):
        teraz = datetime.datetime.now(datetime.timezone.utc); iso = lambda t: t.isoformat()
        if f == 'pokoje_lista':
            return [{'id': k, 'typ': x['typ'], 'autor': x['autor'], 'tytul': x['dane'].get('tytul'), 'dla': x['dane'].get('wyz', {}).get('dla'), 'start': x['start'], 'gracze': {g: {p: v.get(p) for p in ('n', 'pkt', 'koniec')} for g, v in x['gracze'].items()}} for k, x in reversed(self.pokoje.items()) if a['profil'] in x['gracze'] or x['dane'].get('wyz', {}).get('dla') in (None, a['profil'])]
        if f == 'pokoj_nowy':
            k = 'TES' + chr(65 + len(self.pokoje)); self.pokoje[k] = {'id': k, 'typ': a['typ_'], 'autor': a['profil'], 'dane': a['dane_'], 'gracze': {a['profil']: {'n': a['nazwa']}}, 'start': None, 'rev': 1}
            assert len(json.dumps(a['dane_'])) <= 30000; return k
        x = self.pokoje.get(a['pokoj'])
        if not x: return {'brak': True}
        if f == 'pokoj_usun':
            if x['autor'] == a['profil']: del self.pokoje[a['pokoj']]
            return None
        if f == 'pokoj_czytaj' and x['rev'] == a['znana']: return {'rev': x['rev'], 'teraz': iso(teraz)}
        if f == 'pokoj_stan': x['gracze'][a['profil']] = {**x['gracze'].get(a['profil'], {}), **a['stan'], 'n': a['nazwa']}; x['rev'] += 1
        if f == 'pokoj_start' and not x['start']: x['start'] = iso(teraz + datetime.timedelta(seconds=4)); x['rev'] += 1
        return {**x, 'teraz': iso(teraz)}


@scenario
def chmura_dwa_urzadzenia(new):
    # sync() w trakcie innej synchronizacji oddaje tamtą, bez najświeższych zmian: test czeka więc na tamtą i robi jeszcze jedną
    SYNC_JS = 'CHMURA.sync().then(()=>CHMURA.sync())'
    b = Baza()
    a = new(save={'custom': [{'id': 'my:Xtisch', 'deck': 'my', 'de': 'Xtisch', 'pl': 'stół', 'ex': '', 'expl': '', 'plural': ''}]}); b.podlacz(a)
    a.page.evaluate("addCustom('Xlampe','lampa'); track(5)")
    # zły kod, potem dobry
    a.go('wiecej'); a.page.evaluate("document.querySelectorAll('.sgroup').forEach(d=>d.open=true)")
    a.page.fill('#chkod', 'zly'); a.click('#chmura form button'); a.page.wait_for_selector('#cherr:not([hidden])')
    assert 'nie pasuje' in a.text('#cherr'); a.errors.clear()
    a.js("window.__przed=1"); a.page.fill('#chkod', 'tajny kod'); a.click('#chmura form button')
    # po połączeniu strona się przeładowuje: sam kod jest ustawiony jeszcze przed przeładowaniem
    a.page.wait_for_function("!window.__przed&&window.route&&CHMURA.kod==='tajny kod'"); a.page.wait_for_timeout(300); a.js(SYNC_JS)
    assert b.p['t']['rev'] >= 1 and 'Xlampe' in b.p['t']['data']
    # drugie urządzenie: kod, kliknięcie profilu, te same postępy
    c = new(login=False, profiles=[], mode=None); b.podlacz(c)
    c.click('#login #kod'); c.page.fill('#login [name=k]', 'tajny kod'); c.click('#login .primary')
    c.page.wait_for_selector('#login [data-u="t"]'); c.click('#login [data-u="t"]')
    c.page.wait_for_function("window.route&&ME&&ME.id==='t'&&S.custom.some(w=>w.de==='Xlampe')")
    assert c.js('S.days[today()]') == 5
    c.page.wait_for_timeout(300); c.js("S.mode='ogolny'; save(); " + SYNC_JS)
    # równoległa nauka: liczniki się dodają, słówka z obu, usunięte znika
    a.js("track(3); rate('my:Xlampe',2,true); addCustom('Xstuhl','krzesło'); " + SYNC_JS)
    c.js("track(4); removeCustom(S.custom.find(w=>w.de==='Xtisch')); addCustom('Xbett','łóżko'); " + SYNC_JS)
    a.js("" + SYNC_JS)
    for x in (a, c):
        assert x.js("S.custom.map(w=>w.de).filter(x=>x[0]==='X').sort().join()") == 'Xbett,Xlampe,Xstuhl', x.js("S.custom.map(w=>w.de).join()")
        assert x.js('S.days[today()]') == 12, x.js('S.days[today()]')
        assert x.js("S.srs['my:Xlampe'].reps") == 1 and x.js("!!BY_ID['my:Xbett']&&!BY_ID['my:Xtisch']")
    r = b.p['t']['rev']; a.js(SYNC_JS); c.js(SYNC_JS)
    assert b.p['t']['rev'] == r, 'bez zmian nic się nie wysyła'
    # nowsze dane czekają przy starcie
    a.js(SYNC_JS); c.js("addCustom('Xtuer','drzwi'); " + SYNC_JS); a.page.reload()  # sync: bez wysyłki w trakcie przeładowania
    a.page.wait_for_function("window.route&&S.custom.some(w=>w.de==='Xtuer')"); a.page.wait_for_timeout(300)
    # bez połączenia nauka trwa, potem dołącza
    a.ctx.set_offline(True); a.js("track(1); " + SYNC_JS); assert a.js('S.days[today()]') == 13
    a.ctx.set_offline(False); a.errors.clear(); a.js(SYNC_JS); c.js(SYNC_JS); assert c.js('S.days[today()]') == 13
    # PIN ustawiony na jednym, zapomniany i usunięty na drugim
    a.js("ME.pin=pinHash('1234'); saveProfiles(); CHMURA.pin(ME)"); c.js(SYNC_JS); c.js('logout()'); c.page.wait_for_selector('#login [data-u="t"]'); c.page.wait_for_timeout(300)
    c.click('#login [data-u="t"]'); c.click('#forgot'); c.page.wait_for_selector('#login', state='detached')
    assert b.p['t']['pin'] == ''
    # usunięcie profilu w panelu bazy nie kasuje go na drugim urządzeniu
    c.page.wait_for_timeout(300); b.p.pop('t'); a.js(SYNC_JS)
    assert a.js('ME.lokalny') is True and a.js("S.custom.filter(w=>w.de[0]==='X').length") == 4
    a.go('wiecej'); assert 'usunięto z chmury' in a.page.locator('#chstan').text_content()
    a.page.evaluate("document.querySelectorAll('.sgroup').forEach(d=>d.open=true)"); a.click('#chnow'); a.page.wait_for_timeout(300); assert 't' in b.p
    for x in (a, c): x.js(SYNC_JS)


@scenario
def chmura_to_samo_imie(new):
    b = Baza()
    b.p['x9'] = {'name': 'test', 'pin': '', 'rev': 3, 'data': json.dumps({'v': 7, 'srs': {}, 'custom': [], 'days': {'2026-01-02': 9}, 'met': {}, 'goal': 40, 'xp': 50})}
    a = new(save={'days': {'2026-01-02': 4, '2026-01-03': 6}}); b.podlacz(a)
    a.page.goto(a.url + '?n=1#kod=tajny%20kod')
    a.page.wait_for_function("window.route&&ME.id==='x9'&&S.days['2026-01-02']===9"); a.page.wait_for_timeout(400)
    assert a.js("S.days['2026-01-03']") == 6 and a.js('S.goal') == 40 and 'kod=' not in a.js('location.href')
    assert list(b.p) == ['x9'] and '2026-01-03' in b.p['x9']['data']


@scenario
def chmura_auto_kod(new):
    b = Baza()
    b.p['x9'] = {'name': 'Ola', 'pin': '', 'rev': 1, 'data': json.dumps({'v': 9, 'srs': {}, 'custom': [], 'days': {}, 'met': {}})}
    # nowa osoba: sama się łączy, widzi profile i może założyć swój
    a = new(login=False, profiles=[], mode=None); b.podlacz(a)
    a.ctx.add_init_script("window.AUTO_KOD='tajny kod'"); a.page.reload()
    a.page.wait_for_selector('#login [data-u="x9"]')
    assert a.page.locator('#login #kod').count() == 0
    # ktoś z dotychczasowym profilem: trafia do chmury bez wpisywania kodu, a po „Odłącz” już nie wraca
    c = new(); b.podlacz(c)
    c.ctx.add_init_script("window.AUTO_KOD='tajny kod'"); c.page.reload()
    c.page.wait_for_function("window.route&&CHMURA.kod==='tajny kod'"); c.page.wait_for_timeout(500)
    assert 't' in b.p
    c.go('wiecej'); c.page.evaluate("document.querySelectorAll('.sgroup').forEach(d=>d.open=true)"); c.click('#choff')
    c.page.reload(); c.page.wait_for_timeout(500)
    assert not c.js('CHMURA.kod')


@scenario
def usuwanie_tylko_admin(new):
    # zapis przy zamykaniu strony omija podstawione odpowiedzi testu, dlatego przed odświeżeniem CHMURA.sync()
    b = Baza(); auto = "window.AUTO_KOD='tajny kod'"; otworz = "document.querySelectorAll('.sgroup').forEach(d=>d.open=true)"
    # zwykła osoba: bez zerowania i usuwania
    o = new(save={'days': {'2026-01-02': 4}, 'xp': 4}); b.podlacz(o); o.ctx.add_init_script(auto); o.page.reload()
    o.page.wait_for_function("window.route&&CHMURA.kod"); o.page.wait_for_timeout(500)
    o.go('wiecej'); o.page.evaluate(otworz)
    assert o.page.locator('#reset,#delme,#osobyadm').count() == 0 and 'poproś Bartka' in o.text() and o.page.locator('#out').count() == 1
    # admin: zeruje cudzy profil, zawsze z kopią; usunąć nie może nikt
    a = new(profiles=[{'id': 'b', 'name': 'Bartek', 'key': 'bergdeutsch.b'}], save={}); b.podlacz(a); a.ctx.add_init_script(auto); a.page.reload()
    a.page.wait_for_function("window.route&&CHMURA.kod"); a.page.wait_for_timeout(500)
    a.js("S.mode='ogolny'; save(); CHMURA.sync()"); a.page.reload(); a.page.wait_for_timeout(500); a.go('wiecej'); a.page.evaluate(otworz); a.page.wait_for_timeout(300)
    assert a.page.locator('#reset').count() == 1 and a.page.locator('#delme,[data-skasuj]').count() == 0 and a.js("!('usun' in CHMURA||'usunObcy' in CHMURA)")
    with a.page.expect_download() as d: a.click('[data-zeruj="t"]')
    assert '2026-01-02' in pathlib.Path(d.value.path()).read_text(); a.page.wait_for_timeout(400)
    assert '2026-01-02' not in b.p['t']['data']
    o.js('CHMURA.sync()'); assert o.js("S.days['2026-01-02']||0") == 0 and o.js('S.xp||0') == 0
    o.js("track(1)"); o.go('start'); o.go('slowka'); o.page.wait_for_timeout(200); o.js('CHMURA.sync()'); o.page.reload(); o.page.wait_for_timeout(500); assert o.js('S.days[today()]') == 1
    assert 't' in b.p and 'b' in b.p; a.page.screenshot(path=str(OUT / 'admin.png'), full_page=True); o.go('wiecej'); o.page.evaluate(otworz); o.page.screenshot(path=str(OUT / 'osoba.png'), full_page=True)


@scenario
def randka(new):
    app = new()
    app.go('sytuacje/randka'); app.click('#zwall'); assert app.page.locator('#zw .syth').count() >= 3; app.page.screenshot(path=str(OUT / 'randka.png'), full_page=True)
    app.click('a[href="#/randka/odpowiedzi"]'); app.go('sytuacje/randka')
    assert app.js("deckWords('randka').length") >= 38 and app.js("deckWords('czat').length") == 16
    app.go('randka/odpowiedzi')
    for _ in range(8):
        de = app.page.locator('#view .prompt').inner_text().strip()
        ok = app.js(f"lines(RANDKA_ODP).find(r=>{json.dumps(de)}.startsWith(r[0]))[2]")
        app.page.locator(f'[data-o="{ok}"]').click()
        assert app.page.locator('[data-o].right').count() == 1
        app.page.keyboard.press('Enter'); app.page.wait_for_timeout(120)
    assert app.page.locator('[data-o]').count() == 0, 'po ośmiu odpowiedziach jest koniec'
    app.go('dialogi/randka-kawa'); assert 'Pierwsza randka' in app.text()
    app.go('tlumacz/randka'); app.go('fiszki/randka')
    app.go('mow'); assert app.page.locator('#view a[href="#/randka"]').count() == 0


@scenario
def uzupelniona_luka(new):
    app = new()
    app.js("""quizRun({title:'x',back:'cwicz',items:[1],render:(box,x,end)=>choice(box,'<p class="prompt">Ich fahre mit dem ___ Lift auf den Gipfel.</p>',['neue','neuen'],'neuen',end)})""")
    assert app.page.locator('.wst').count() == 0
    app.click('[data-o=neue]')
    assert app.text('.grupa.c-dat') == 'dem neuen Lift' and app.text('.wst') == 'neuen'
    for zd, w, c in (('Das ist für ___ Kind.', 'das', 'c-akk'), ('Ich stelle es auf ___ Tisch.', 'den', ''), ('Ich helfe ___ Freund.', 'meinem', 'c-dat'), ('Ich will ___.', 'schlafen', '')):
        app.js(f"view.innerHTML='<div id=b><p class=prompt>{zd}</p></div>'; wypelnij($('#b'),'{w}')")
        assert app.text('.prompt').strip() == zd.replace('___', w) and app.page.locator('.grupa').count() == (1 if c else 0), zd
        if c: assert app.page.locator('.grupa.' + c).count() == 1, zd
    app.go('cwicz/rodzaj'); assert app.js("[...document.querySelectorAll('.rodz [data-o]')].map(b=>b.dataset.o).join()") == 'der,die,das'


@scenario
def artykuly(new):
    """góry i regionalne teksty są w części ogólnej, biznesowa zostaje czysto gospodarcza"""
    app = new()
    gorskie = "/Liechtenstein|Vaduz|Malbun|Skigebiet|Alpen|Wanderweg|Bergwetter|narciar/i"
    app.go('ucz'); assert app.page.locator('#view a[href="#/artykuly"]').count() == 1
    app.go('artykuly'); n = app.js("document.querySelectorAll('.dgr a.tile').length")
    assert n >= 26 and app.page.locator('.dgr').count() == 3 and 'Zadania z tekstem' in app.text(), n
    app.click('#view .lead a'); app.page.wait_for_selector('#tekst'); h = app.js('location.hash')
    app.click('#schowaj'); assert not app.page.locator('#tekst').is_visible(); app.click('#schowaj')
    app.click('#gotowe'); app.page.wait_for_function(f"location.hash!=={json.dumps(h)}"); assert app.js("Object.keys(S.art).length") == 1
    for r in ('luki/g11', 'stresz/s6', 'tlum/t4'):
        app.go('artykuly/' + r); assert app.js("document.querySelector('.ph .back').getAttribute('href')") == '#/artykuly', r
    b = new(mode='sgh', save={'sghLv': 'lic'})
    for r in ('sluch', 'prasa', 'luki', 'stresz'):
        b.go('biznes/lic/' + r); ids = b.js("[...document.querySelectorAll('#view .list a.tile')].map(a=>a.getAttribute('href').split('/').pop())")
        zle = b.js(f"{json.dumps(ids)}.filter(i=>{gorskie}.test(JSON.stringify([...EXAM.listening,...EXAM.press,...EXAM.gaps,...EXAM.summaries].find(x=>x.id===i))))")
        assert ids and not zle and not any(i.startswith('u:') for i in ids), (r, zle)
    b.go('biznes/mgr/tlum'); assert b.page.locator('#view a[href$="/t4"]').count() == 0
    b.go('ucz'); assert b.page.locator('#view a[href="#/artykuly"]').count() == 0



@scenario
def wlasne_i_foldery(new):
    # nowy profil ma puste „Moje”; dawne wspólne słówka są w taliach
    app = new(); app.page.wait_for_timeout(600)
    assert app.js("S.custom.length") == 0 and app.js("deckWords('verkehr').some(w=>w.de==='das Velo')")
    # stary zapis: wspólne wracają do talii razem z postępem, własne zostają
    old = new(save={'v': 8, 'mode': 'ogolny', 'days': {}, 'met': {}, 'st': {}, 'xpd': {}, 'frozen': {}, 'tests': {}, 'hist': {}, 'xp': 0, 'rating': 800, 'decayed': '2999-01-01', 'freeze': 1, 'custom': [
        {'id': 'my:das Velo (CH)', 'deck': 'my', 'de': 'das Velo (CH)', 'pl': 'rower', 'ex': ''},
        {'id': 'my:der Zauberstab', 'deck': 'my', 'de': 'der Zauberstab', 'pl': 'różdżka', 'ex': ''}],
        'srs': {'my:das Velo (CH)': {'ivl': 8, 'ease': 2.4, 'reps': 3, 'lapses': 0, 'due': 1}}})
    assert old.js("[S.custom.map(w=>w.de), Object.keys(S.srs)]") == [['der Zauberstab'], ['verkehr:das Velo']]
    # folder: nowy folder, słówka dodane przy nim trafiają do niego, osobna talia
    app.go('dodaj'); app.click('#dfold [data-nowy]'); app.page.fill('.nowyf input', 'HP'); app.page.keyboard.press('Enter')
    app.page.locator('#dbulk').evaluate("(e)=>e.closest('details').open=true")
    app.page.locator('#dbulk').fill('der Besen\tmiotła'); app.click('#dgo'); app.click('.pdodaj')
    f = app.js("S.folders[0].id")
    assert app.js("deckWords('f:'+S.folders[0].id).map(w=>w.de)") == ['der Besen']
    app.go('slowka/f:' + f); assert 'HP' in app.text('#view h1') and app.page.locator('#delf').count() == 1
    app.go('slowka'); assert app.page.locator(f'a.teczka[href="#/slowka/f:{f}"]').count() == 1
    app.js(f"removeFolder('{f}')"); assert app.js("[S.folders.length, S.custom.length, !!S.custom[0].f]") == [0, 1, False]


@scenario
def cale_zdanie(new):
    app = new(); app.go('gramatyka/przymiotnik/trening'); app.click('#go')
    assert app.page.locator('#box .dsw [data-h]').count() == 3
    app.click('#box .dsw [data-h="2"]')
    assert app.page.locator('#box textarea#ti').count() == 1 and app.js("S.full&&S.hard")
    zdanie = app.js("document.getElementById('box')._miss.de")
    assert len(zdanie.split()) > 2 and '_' not in zdanie
    app.page.fill('#ti', zdanie); app.click('#go')
    assert 'Dobrze' in app.text('#fb')
    # ćwiczenie z samym wpisywaniem: jedno słowo / całe zdanie
    for _ in range(15):  # przy krótkim haśle („Freundschaft schließen”) nie ma „Całego zdania”, wtedy losujemy dalej
        app.go('start'); app.go('cwicz/luki')
        if app.page.locator('#box .dsw').count(): break
    assert app.page.locator('#box .dsw [data-h]').count() == 2 and app.page.locator('textarea#ti').count() == 1
    app.click('#box .dsw [data-h="1"]'); assert app.page.locator('input#ti').count() == 1 and app.js("!S.full")
    app.click('#box .dsw [data-h="2"]'); app.page.fill('#ti', 'xyz'); app.click('#go'); assert 'Nie tym razem' in app.text('#fb')
    app.go('gramatyka/cwicz'); assert app.page.locator('#cwq textarea#ti').count() == 1
    app.click('#cwq .dsw [data-h="0"]'); assert app.page.locator('#cwo button').count() > 1 and app.js("!S.full&&!S.hard")
    z = app.js("[zdanieZLuki('<p class=prompt>Ich ___ dich um acht ___. (abholen)</p>','hole … ab').pelne[0], zdanieZLuki('<p class=prompt>___ Tisch</p>','der')]")
    assert z == ['Ich hole dich um acht ab.', None]


@scenario
def ulubione_i_odmiana(new):
    app = new(); app.go('gramatyka')
    assert app.page.locator('.toc.fav a[href="#/gramatyka/przymiotnik"]').count() == 1
    app.click('#toc [data-fav="szyk"]'); assert app.page.locator('.toc.fav li').count() == 2
    app.click('.toc.fav [data-fav="przymiotnik"]'); assert app.js("S.gFav") == ['szyk']
    # końcówki zgodne z tabelami
    zle = app.js("""(()=>{ const ex=[['nom','ein',0,'er'],['akk','der',0,'en'],['nom','der',0,'e'],['dat','bez',0,'em'],['nom','bez',2,'es'],['gen','bez',1,'er'],['nom','ein',3,'en'],['nom','bez',3,'e']];
      return ex.filter(([c,d,g,e])=>adjDrill.END[d][c][g]!==e); })()""")
    assert zle == [] and app.js("Array.from({length:2000},()=>adjDrill.make()).every(x=>x&&x.forma&&!/undefined| {2}/.test(x.przed+x.forma+x.po))")
    app.go('gramatyka/przymiotnik'); app.page.locator('a[href="#/gramatyka/przymiotnik/trening"]').first.click()
    app.click('#go'); app.page.locator('#box [data-o]').first.click(); assert 'końcówka' in app.text('#view') or app.page.locator('#fb').count() == 1



@scenario
def rundy_fiszek(new):
    app = new(); app.js("S.bezPisania=true; WORDS.slice(0,20).forEach((w,i)=>S.srs[w.id]={ivl:3,ease:2.4,reps:1,lapses:0,due:Date.now()-1000*i}); save()")
    app.go('fiszki/due'); assert '1 z 10' in app.text('.cnt')
    def karta(g): app.page.keyboard.press(' '); app.page.keyboard.press(g)
    front = lambda: app.text('#flash .front')
    zle = []
    for i in range(10):
        if i >= 6: zle.append(front())
        karta('1' if i >= 6 else '2')
    assert 'Do powtórki: 4 z 10' in app.text('#runda') and 'następne 10' in app.text('#rdal')
    assert app.js("Object.values(S.srs).filter(c=>c.lapses===1).length") == 4
    app.click('#rpow'); drugie = []
    for i in range(4): drugie.append(front()); karta('1' if i == 3 else '2')
    assert sorted(drugie) == sorted(zle) and drugie[0] != zle[-1]
    # dobra powtórka nie kasuje pomyłki: słówko czeka do jutra; zła wraca jeszcze dziś
    c = app.js("Object.values(S.srs).filter(c=>c.lapses).map(c=>[c.lapses,c.ivl])")
    assert len(c) == 4 and all(x == [1, 0] for x in c), c
    assert app.js("Object.values(S.srs).filter(c=>c.lapses&&c.due<Date.now()+6.1e5&&c.due>Date.now()+5e5).length") == 1
    assert 'Do powtórki: 1 z 4' in app.text('#runda')
    app.click('#undo'); app.page.keyboard.press('1'); app.click('#rdal'); assert '1 z 10' in app.text('.cnt')
    for _ in range(10): karta('2')
    assert 'Od razu dobrze: 16 z 20' in app.text('#view') and app.js("hardWords().length") == 4


@scenario
def klawiatura_i_radio(new):
    app = new(); app.go('start'); assert app.page.locator('#klawinfo').count() == 0
    app.go('cwicz/pisz'); app.page.locator('#ti').focus(); app.page.fill('#ti','a'); assert app.page.locator('#umlbar').is_visible()
    app.page.fill('#ti', 'x'); app.click('#go'); app.page.wait_for_timeout(50); assert not app.page.locator('#umlbar').is_visible()
    app.js("Object.defineProperty(KLAW,'telefon',{get:()=>true}); Object.defineProperty(KLAW,'wlasna',{get:()=>KLAW.get()==='mam'})")
    app.go('start'); app.page.locator('#klawinfo a').click(); app.page.wait_for_selector('#kmam'); app.click('#kmam')
    app.page.wait_for_timeout(100); assert app.page.locator('#klawinfo').count() == 0
    app.go('cwicz/pisz'); app.page.locator('#ti').focus(); assert not app.page.locator('#umlbar').is_visible()
    app.go('radio'); app.page.wait_for_selector('#view a.tile'); assert app.page.locator('#view a.tile').count() == 1 and '3:20 min' in app.text('#view a.tile')
    app.page.locator('#view a.tile').click(); app.page.wait_for_selector('#ra'); assert app.page.get_attribute('#ra', 'src').startswith('https://')
    app.click('#wol'); assert app.js("document.querySelector('#ra').playbackRate") == .8
    assert app.page.locator('#view textarea[data-q]').count() == 4
    app.click('#ok'); app.page.wait_for_selector('#view a.tile'); assert 'odsłuchane' in app.text('#view a.tile')
    app.page.route('https://itunes.apple.com/**', lambda r: r.fulfill(status=200, body='zle()', content_type='text/javascript'))
    app.page.reload(); app.page.wait_for_timeout(300); app.go('radio/prasa'); app.page.wait_for_selector('#znow')
@scenario
def potencjalne_egzaminy(new):
    """tylko styczeń i luty roku egzaminu; przełom i 3 min najwyżej; przed styczniem lista pusta"""
    app = new(); app.go('start'); app.js("S.mode='sgh'; save()")
    s = app.js("[['2027-02-01',180],['2027-02-01',125],['2027-01-05',180],['2027-02-28',240]].map(([d,sek])=>RADIO.szansa({kiedy:+new Date(d+'T12:00'),sek,t:'',o:''}))")
    assert s[0] > s[1] > s[2] > s[3], s
    # tytuły dawnych słuchanek przechodzą; wiele tematów, sport, kultura, serie i inne tematy odpadają
    dawne = app.js("EXAM.recFiles.map(f=>f.title+' '+f.opis).map(t=>RADIO.pasuje({prog:'Europa heute',t,o:''}))")
    assert sum(dawne) >= 7, dawne
    p = app.js("[['Kommentar','Streit um Zölle'],['Presseschau','EU'],['Die Nachrichten','EU'],['Sportgespräch','EU'],['Kultur aktuell','EU'],['Dlf Doku','EU (2/6)'],['Kommentar','Mein Garten']].map(([prog,t])=>RADIO.pasuje({prog,t,o:''}))")
    assert p == [True,False,False,False,False,False,False], p
    w = app.js("['2027-01-01','2027-02-28','2027-03-01','2026-12-31','2026-02-01'].map(d=>RADIO.wSezonie({kiedy:+new Date(d+'T12:00')},2027))")
    assert w == [True, True, False, False, False], w
    assert app.js("['2026-09-30','2026-10-01','2027-06-01'].map(d=>RADIO.rokEgz(new Date(d+'T12:00')))") == [2026, 2027, 2027]
    app.page.clock.set_fixed_time('2026-12-29T12:00:00')
    app.go('slucha'); assert 'Trening słuchanki' in app.text('#view') and app.page.locator('#view a[href="#/radio/egzamin"]').count() == 1
    app.go('radio/egzamin'); app.page.wait_for_selector('#view p.note'); assert app.page.locator('#view a.tile, #view [data-sort]').count() == 0 and 'żadna potencjalna egzaminowa słuchanka nie została wykryta' in app.text('#view p.note')
    assert not app.page.is_visible('#czemu'); app.page.click('.czemu')
    assert app.page.is_visible('#czemu') and 'lutego 2027' in app.text('#czemu') and app.js('document.documentElement.scrollWidth<=innerWidth')
    app.page.clock.set_fixed_time('2026-01-10T12:00:00')
    app.go('radio'); app.page.wait_for_selector('#view a.tile'); app.page.locator('#view a.tile').click(); app.page.wait_for_selector('#ra')
    assert app.page.locator('textarea[data-q]').count() > 0 and app.page.locator('#rt').count() == 0  # same pytania, bez streszczenia
    assert not app.page.is_visible('#opis'); app.click('#opb'); assert app.page.is_visible('#opis') and app.js("(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top;return Math.abs(y('#opb')-y('#wol'))<2})()")
    app.click('#ok'); assert app.js('S.radio.length') == 1
    # programy spoza KANALY: ze spisu stacji, z tym samym filtrem długości
    def katalog(r):
        u = r.request.url
        ep = lambda n, ms: {'kind':'podcast-episode','trackName':n,'collectionName':'Europa heute','description':'EU','releaseDate':'2026-12-28T08:00:00Z','trackTimeMillis':ms,'episodeUrl':'https://example.org/%s.mp3'%n,'episodeGuid':n}
        w = [{'kind':'podcast','collectionId':112300351}] if 'entity=podcast&' in u else [ep('krotkie',180000), ep('dlugie',1500000)] if 'id=112300351&' in u else []
        r.fulfill(status=200, body='cb(%s)' % json.dumps({'results':w}), content_type='text/javascript')
    app.page.route('https://itunes.apple.com/**', katalog)
    app.page.reload(); app.page.wait_for_timeout(300); app.go('radio/inne'); app.page.wait_for_selector('#view a.tile')
    assert app.page.locator('#view a.tile').count() == 1 and 'krotkie' in app.text('#view a.tile')
    # zakładka „Temat egzaminowy”: pierwsza, filtr tematu bez ograniczenia dat
    assert app.page.locator('#view .foldery a').first.text_content() == 'Temat egzaminowy'
    app.go('radio/temat'); app.page.wait_for_selector('#view a.tile')
    assert app.page.locator('#view .foldery a.on').text_content() == 'Temat egzaminowy' and 'krotkie' in app.text('#view .list')

@scenario
def uwagi_z_telefonu(new):
    """inny poprawny szyk, pisanie bez kursora w polu, przycisk pod polem, kolory liczby mnogiej, podpowiedzi zostają"""
    app = new(); P = app.page
    j = lambda v, m: app.js(f"judge({json.dumps(v)},zSzykiem([{json.dumps(m)}]))")
    M = 'Heute Abend koche ich für dich.'
    assert j('Ich koche für dich heute Abend', M) is True and j('Ich koche heute Abend für dich', M) is True and not j('Ich heute Abend koche für dich', M) and not j('Ich koche für dir heute Abend', M)
    assert app.js("[szyki('Wann kommst du morgen?'),szyki('Ich komme heute nicht, weil ich krank bin.'),szyki('Ich habe den letzten Bus verpasst.'),szyki('Wir freuen uns auf morgen.')].flat().length") == 0
    # kursor wypadł z pola: litery i Enter i tak trafiają do pola
    app.go('gramatyka/szyk/powtorka/wpisz'); P.wait_for_selector('#ti'); app.js("document.activeElement.blur()"); P.keyboard.type('ab1'); assert P.input_value('#ti') == 'ab1' and app.text('.cnt') == '1 z 10'
    r = app.js("(()=>{const a=document.querySelector('#ti').getBoundingClientRect(), b=document.querySelector('#go').getBoundingClientRect(); return b.top-a.bottom})()"); assert 0 <= r < 40, r
    app.js("document.activeElement.blur()"); P.keyboard.press('Enter'); P.wait_for_selector('#fb'); assert app.text('.cnt') == '1 z 10'
    # kolory
    app.go('gramatyka/rzeczownik'); assert app.js("[...document.querySelectorAll('.komp td .g-p')].some(x=>x.textContent==='Lehrer')") and app.js("[...document.querySelectorAll('.komp .note .g-p')].map(x=>x.textContent).join(' ')") == 'den Kindern'
    app.go('gramatyka/tryby'); w = app.js("[...document.querySelector('.rowna tr').cells].map(c=>[Math.round(c.getBoundingClientRect().width),getComputedStyle(c).fontSize])"); assert max(x[0] for x in w) - min(x[0] for x in w) <= 2 and len({x[1] for x in w}) == 1, w
    # podpowiedzi: jednakowe wiersze, zostają po schowaniu klawiatury
    from t4_slownik_dodawanie import slowniki
    slowniki(app); app.js('PACZKA_PELNA()'); app.go('start'); app.click('#nav a[data-id=dodaj]'); P.fill('#dde', 'żart'); P.wait_for_selector('#dpod li')
    app.js("document.querySelector('#dde').blur()"); P.wait_for_timeout(150); assert P.locator('#dpod').is_visible() and app.js("new Set([...document.querySelectorAll('#dpod b')].map(b=>getComputedStyle(b).fontSize)).size") == 1

@scenario
def uklad_gramatyki(new):
    """każdy sam układa działy według trudności: strzałki i przeciąganie między poziomami, zapis, powrót do domyślnego"""
    app = new(); P = app.page; app.go('gramatyka'); app.click('.ukl a'); P.wait_for_selector('.uklad')
    grupa = lambda i: app.js(f"[...document.querySelectorAll('.uklad li')].reduce((o,l)=>(l.dataset.id?o[l.dataset.id]=o.g:o.g=(o.g??-1)+1,o),{{}})['{i}']")
    n = P.locator('.uklad li[data-id]').count(); assert n == app.js('CHAPTERS.length') and grupa('wzgledne') == 0
    app.click('.uklad li[data-id=wzgledne] [data-o="1"]'); assert grupa('wzgledne') == 1
    P.locator('.uklad li[data-id=szyk]').scroll_into_view_if_needed(); a = P.locator('.uklad li[data-id=szyk] .uchw').bounding_box(); b = P.locator('.uklad li[data-id=przypadki]').bounding_box()
    P.mouse.move(a['x'] + 20, a['y'] + 20); P.mouse.down(); P.mouse.move(a['x'] + 20, a['y'] - 30, steps=4); P.mouse.move(a['x'] + 20, b['y'] + 6, steps=12); P.mouse.up()
    k = app.js("S.gKol.split('|')[0].split(',')"); assert k.index('szyk') < k.index('przypadki') and len(app.js("S.gKol.split(/[|,]/)")) == n, k
    app.page.reload(); P.wait_for_timeout(300); app.go('gramatyka'); r = app.js("[...document.querySelectorAll('#toc li')].map(l=>l.querySelector('h2')?.textContent||l.querySelector('a').hash.split('/').pop())")
    assert r[r.index('Średnie') + 1] == 'wzgledne' and app.js('CHAPTERS.map(c=>c.id)').index('szyk') < app.js('CHAPTERS.map(c=>c.id)').index('przypadki')
    app.go('gramatyka/uklad'); app.click('#domyslna'); assert app.js('S.gKol') is None and grupa('wzgledne') == 0



def dwoje(new, baza, **kw):
    """dwie osoby na dwóch telefonach, połączone z tą samą bazą"""
    out = []
    for i, n in (('a', 'Ala'), ('b', '<b>Bo</b>')):
        x = new(profiles=[{'id': i, 'name': n, 'key': KEY}], save={}, **kw); baza.podlacz(x)
        x.js("localStorage.setItem('bergdeutsch.chmura',JSON.stringify({kod:'tajny kod',rev:{}}))"); x.page.reload(); x.page.wait_for_timeout(500); out.append(x)
    return out


@scenario
def razem_pojedynek(new):
    """zaproszenie na starcie, te same pytania, punkty rywala na żywo, wynik, nauka od siebie i rewanż"""
    baza = Baza(); a, b = dwoje(new, baza)
    a.go('gry'); a.click('a[href="#/razem"]'); a.click('a[href="#/razem/nowy/pojedynek"]')
    for z in ('biz-firma', 'all'): a.click('#mat'); a.js("document.querySelectorAll('#ark details').forEach(d=>d.open=true)"); a.click(f'#ark [data-mat="{z}"]'); assert a.page.locator('#rnowy').is_enabled(), z
    assert a.js("RAZEM.pytania('t:biz-firma',10,'mix').every(q=>deckWords('biz-firma').some(w=>w.id===q.id))")
    assert a.js("(()=>{const og=new Set(WORDS.filter(w=>!isBiz(w)).map(w=>w.id));return RAZEM.pytania('ws',10,'mix').every(q=>og.has(q.id)&&q.o.length===4&&new Set(q.o).size===4)&&RAZEM.pytania('biz',10,'pl').every(q=>isBiz(BY_ID[q.id])||BIZ_DECKS.has(q.id.split(':')[0])||WORDS.some(w=>w.id===q.id&&isBiz(w)))})()")
    a.click('#rnowy'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp'); assert a.js("RAZEM.P.dane.p.length") == 10
    b.js("go('gry')"); b.page.wait_for_timeout(700); b.page.reload(); b.go('start'); b.page.wait_for_selector('#zaproszenie'); assert 'Ala zaprasza' in b.text('#zaproszenie')
    b.click('#zaproszenie'); b.page.wait_for_selector('.rosoby'); a.page.wait_for_selector('.rosoby li:nth-child(2)'); assert '<b>Bo</b>' in a.text('.rosoby')
    a.click('#rstart'); a.page.wait_for_selector('#box [data-k]', timeout=9000); b.page.wait_for_selector('#box [data-k]', timeout=9000)
    for i in range(10):
        for x, dobrze in ((a, True), (b, i % 2 == 0)):
            x.page.wait_for_function(f"document.querySelector('.cnt')?.textContent.startsWith('{i+1} z')&&document.querySelector('#box [data-k]:not(:disabled)')")
            k = x.js(f"RAZEM.P.dane.p[{i}].a"); x.click(f'#box [data-k="{k if dobrze else (k + 1) % 4}"]')
        if i == 4: a.page.wait_for_function("RAZEM.inni()[0][1].odp?.length>=4"); assert a.page.locator('#rgr > div').count() == 2
    b.page.wait_for_selector('#rrew'); a.page.wait_for_function("document.querySelector('.ph h1')?.textContent==='Wygrywasz'"); b.page.wait_for_function("document.querySelector('.ph h1')?.textContent==='Wygrywa Ala'")
    assert 'To możesz wytłumaczyć' in a.text('#view') and 'Tego uczysz się od innych' in b.text('#view') and 'dobrze 5 z 10' in b.text('.board')
    b.click('#rpowt'); assert b.js("RAZEM.P.dane.p.filter((q,i)=>i%2).every(q=>S.srs[q.id]?.lapses===1)") and b.page.locator('#rpowt').is_disabled()
    a.click('#rrew'); a.page.wait_for_selector('.kodp'); b.page.wait_for_function("document.querySelector('#rrew')?.textContent==='Dołącz do rewanżu'"); b.click('#rrew'); a.page.wait_for_selector('.rosoby li:nth-child(2)')
    b.go('razem'); b.page.wait_for_selector('#rlista .board'); assert '0 : 1' in b.text('#rlista .board') and len(baza.pokoje) == 2
    for x in (a, b): x.go('gry')
    a.page.wait_for_timeout(1200)


@scenario
def razem_zestaw(new):
    """wspólny zestaw: szkic, oddanie, cudzy tekst dopiero po swoim, wzajemna ocena, wynik; bez sieci nic nie ginie"""
    baza = Baza(); a, b = dwoje(new, baza, mode='sgh'); a.js("S.sghLv='lic';save()")
    a.go('razem/nowy/zestaw'); a.click('[data-k=pisma]'); a.click('#rnowy'); a.page.wait_for_selector('.kodp'); kod = a.text('.kodp')
    assert [z['k'] for z in baza.pokoje[kod]['dane']['z']] == ['luki', 'pisma', 'tematy']
    b.go('razem'); b.page.fill('[name=k]', kod.lower()); b.click('#rkod .btn'); b.page.wait_for_selector('.rstan')
    for x, tekst in ((a, 'Sehr geehrte Damen und Herren, wir interessieren uns für Ihre Produkte.'), (b, 'Guten Tag, <i>ich</i> möchte ein Angebot von Ihnen bekommen.')):
        x.go(f'razem/{kod}/1'); x.page.fill('#draft', tekst); x.go(f'razem/{kod}'); x.go(f'razem/{kod}/1'); assert x.page.input_value('#draft') == tekst
        if x is b: b.page.wait_for_function("document.querySelector('#rinni').textContent.includes('Ala: oddane')"); assert 'Sehr geehrte' not in b.text('#view')
        x.click('#roddaj'); x.page.wait_for_selector('.rtekst')
    assert 'Sehr geehrte' in b.text('#view') and b.page.locator('.rtekst').count() == 2
    a.page.wait_for_selector('[data-ocen]'); assert '<i>ich</i>' in a.text('#view')
    a.click('[data-c="0"]'); a.click('[data-c="4"]'); a.page.fill('[data-u]', 'Dodaj Betreff'); a.page.wait_for_timeout(2800); assert a.page.input_value('[data-u]') == 'Dodaj Betreff'
    a.click('[data-ocen]'); b.page.wait_for_selector('.ruwaga'); assert 'Dodaj Betreff' in b.text('.ruwaga') and '2 z 5' in b.text('.ruwaga')
    b.click('[data-c="0"]'); b.click('[data-ocen]')
    for x in (a, b):
        x.go(f'razem/{kod}/0'); x.page.wait_for_selector('#chk')
        if x is a:
            for w in x.js("RAZEM.tresc(RAZEM.P.dane.z[0],'lic').g.text.match(/\\{([^}|]+)/g).map(t=>t.slice(1))"): x.page.locator(f'[data-ans="{w}"]:not(:disabled)').first.click()
        x.click('#chk'); x.page.wait_for_selector('.rpor')
    b.page.wait_for_selector('.rpor .rozne'); assert b.page.locator('.rpor .rozne').count() > 3
    # bez sieci: odpowiedź czeka w telefonie i idzie sama
    a.go(f'razem/{kod}/2'); a.page.fill('#draft', 'Meiner Meinung nach ist das sehr wichtig für uns.'); a.ctx.unroute('**/rest/v1/rpc/*'); a.ctx.route('**/rest/v1/rpc/*', lambda r: r.abort())
    a.click('#roddaj'); a.page.wait_for_timeout(400); assert 'z2' not in baza.pokoje[kod]['gracze']['a']
    a.ctx.unroute('**/rest/v1/rpc/*'); baza.podlacz(a); a.errors.clear(); a.page.wait_for_timeout(3200); assert 'z2' in baza.pokoje[kod]['gracze']['a']; a.errors.clear()
    b.go(f'razem/{kod}/2'); b.page.fill('#draft', 'Ich denke, das ist ein großes Problem heute.'); b.click('#roddaj'); b.go(f'razem/{kod}')
    b.page.wait_for_selector('#rrew'); assert 'Sprawdź: Ala' in b.text('#view'); a.go('razem/egzamin'); a.page.wait_for_selector('#rlista .tile'); assert 'Zakończone' in a.text('#rlista')
    b.go('razem/ZZZZ'); b.page.wait_for_timeout(300); assert 'Nie ma takiego pokoju' in b.text('#view')
    # codzienny: zdania liczą się same
    a.go('sghstart'); a.click('#msw [data-tryb=ogolny]'); a.go('razem/nowy/zestaw'); a.click('[data-lv=og]'); a.click('#rnowy'); a.page.wait_for_selector('.kodp'); k2 = a.text('.kodp'); a.go(f'razem/{k2}/0'); a.page.fill('[data-z="0"]', a.js("RAZEM.P.dane.z[0].l[0][1][0]")); a.click('#rzd .primary'); a.page.wait_for_selector('.rpor'); assert '1 z 5' in a.text('.board')
    # tryb biznesowy: przy egzaminie same zestawy, gry wspólne z „Ucz się”
    b.go('sghstart'); b.click('a[href="#/razem/egzamin"]'); b.page.wait_for_selector('#rlista .tile')
    assert b.page.locator('a[href="#/razem/nowy/pojedynek"]').count() == 0 and b.page.locator('a[href="#/razem/nowy/zestaw"]').count() == 1
    b.go('ucz'); b.click('a[href="#/gry"]'); b.click('#view a[href="#/razem"]'); b.page.wait_for_selector('#rkod')
    assert b.page.locator('a[href="#/razem/nowy/pojedynek"]').count() == 1 and b.page.locator('a[href="#/razem/nowy/zestaw"]').count() == 0
    for x in (a, b): x.go('sghstart')
    a.page.wait_for_timeout(2700)


@scenario
def egzamin_testowy(new):
    """egzamin samemu: bez bazy i zaproszeń, własna ocena; „Rozwiąż z kimś” przenosi zadania, odpowiedzi i szkice do pokoju"""
    baza = Baza(); a, b = dwoje(new, baza, mode='sgh'); a.js("S.sghLv='lic';save()"); P = a.page
    a.go('sghstart'); a.click('a[href="#/razem/egzamin"]'); a.click('#elos'); P.wait_for_selector('#rzkims'); assert not baza.pokoje and P.locator('.kodp').count() == 0 and P.locator('.rstan').count() == 3
    a.go('razem/SAM/1'); P.fill('#draft', 'Sehr geehrte Damen und Herren, wir haben eine Frage.'); a.click('#roddaj'); P.wait_for_selector('[data-s]')
    n = P.locator('[data-s]').count(); P.locator('[data-s]').first.check(); a.go('razem/SAM/2'); P.fill('#draft', 'Mein Szkic')
    a.go('razem/egzamin'); assert 'oddane 1 z 3' in a.text('#view'); a.js('CHMURA.sync()'); P.wait_for_timeout(700); P.reload(); P.wait_for_timeout(300); a.go('razem/SAM'); assert f'{round(100/n)}%' in a.text('.rstan >> nth=1')
    z = a.js('RAZEM.P.dane.z'); a.click('#rzkims'); P.wait_for_selector('.kodp'); kod = a.text('.kodp'); P.wait_for_timeout(500)
    assert baza.pokoje[kod]['dane']['z'] == z and 'Sehr geehrte' in baza.pokoje[kod]['gracze']['a']['z1']['t'] and a.js("localStorage.getItem('bergdeutsch.egzamin.a')") is None
    a.go(f'razem/{kod}/2'); assert P.input_value('#draft') == 'Mein Szkic'
    b.go(f'razem/{kod}/1'); b.page.wait_for_selector('#draft'); assert 'Sehr geehrte' not in b.text('#view'); b.page.fill('#draft', 'Guten Tag, ich möchte etwas fragen.'); b.click('#roddaj'); b.page.wait_for_selector('[data-ocen]'); assert 'Sehr geehrte' in b.text('#view') and b.page.locator('[data-s]').count() == 0
    # cały egzamin samemu do wyniku i następny
    a.go('razem/nowy/zestaw'); a.click('[data-k=luki]'); a.click('#rsam'); P.wait_for_selector('.rstan'); assert P.locator('.rstan').count() == 1
    a.go('razem/SAM/0'); P.fill('#draft', 'Meiner Meinung nach ist das wichtig.'); a.click('#roddaj'); P.wait_for_selector('[data-s]'); [c.check() for c in P.locator('[data-s]').all()]
    a.go('razem/SAM'); assert '100%' in a.text('.board'); a.click('#rrew'); P.wait_for_timeout(200); assert 'jeszcze nie' in a.text('.rstan')

@scenario
def kopia_tekstem(new):
    """postępy przenoszone tekstem: bez kodu chmury i tokenów, potwierdzenie z liczbą słówek; ostrzeżenie o miejscu od 80%"""
    a = new(save={'goal': 55, 'theme': 'dark', 'custom': [{'id': 'my:Xtisch', 'deck': 'my', 'de': 'Xtisch', 'pl': 'stół', 'ex': ''}], 'srs': {'my:Xtisch': {'ivl': 3, 'ease': 2.5, 'reps': 1, 'lapses': 0, 'due': 1}}})
    a.js("localStorage.setItem('bergdeutsch.ghtoken','github_pat_TAJNY'); localStorage.setItem('bergdeutsch.mail','x@y.pl')")
    otworz = lambda x: (x.go('wiecej'), x.page.wait_for_selector('.sgroup[data-s=kopia]'), x.js("document.querySelector('.sgroup[data-s=kopia]').open=true"))
    otworz(a); a.click('#ktekst'); a.page.wait_for_selector('#ark textarea'); t = a.page.input_value('#ark textarea'); assert t.startswith('BD1.')
    import base64, gzip
    d = gzip.decompress(base64.b64decode(t[4:])).decode(); assert 'Xtisch' in d and 'TAJNY' not in d and 'x@y.pl' not in d and '"theme"' not in d
    b = new(save={'custom': [{'id': 'my:Xalt', 'deck': 'my', 'de': 'Xalt', 'pl': 'stary', 'ex': ''}, {'id': 'my:Xalt2', 'deck': 'my', 'de': 'Xalt2', 'pl': 'stary 2', 'ex': ''}]})
    otworz(b); b.click('#kwklej'); b.page.fill('#ark textarea', 'BD1.zepsute'); b.click('#ark .btn.primary'); b.page.wait_for_function("document.querySelector('#toast').textContent.includes('cały tekst')")
    b.page.fill('#ark textarea', t[:50] + '\n ' + t[50:]); b.click('#ark .btn.primary'); b.page.wait_for_selector('#kzastap')
    assert '1 własne słówko' in b.text('.kile tr:nth-child(1)') and '2 własne słówka' in b.text('.kile tr:nth-child(2)') and b.js('S.custom.length') == 2
    b.click('#knie'); b.page.wait_for_timeout(300); assert b.js('S.custom.length') == 2
    b.click('#kwklej'); b.page.fill('#ark textarea', t); b.click('#ark .btn.primary'); b.click('#kzastap')
    b.page.wait_for_function("window.route&&S.custom.length===1&&S.custom[0].de==='Xtisch'"); assert b.js("[S.goal, !!S.srs['my:Xtisch'], S.theme==='dark']") == [55, True, False]
    # miejsce: bez ostrzeżenia, potem z ostrzeżeniem przy starcie i w Ustawieniach
    otworz(b); assert 'Zajęte miejsce' in b.text('#miejsce') and b.page.locator('#malo').count() == 0
    b.js("localStorage.setItem('inna.apka','x'.repeat(4200000))"); b.page.reload(); b.page.wait_for_function("document.querySelector('#toast').textContent.includes('Kończy się miejsce')")
    otworz(b); assert b.page.locator('#malo').count() == 1


USTAW = lambda x, s: (x.go('wiecej'), x.js(f"document.querySelectorAll('.sgroup').forEach(d=>d.open=d.dataset.s==='{s}')"))


@scenario
def skrzynka_slowek(new):
    """Skrót na iPhonie: klucz, instrukcja, odbiór słów na obu urządzeniach profilu; bez wdrożonej bazy tylko informacja"""
    b = Baza(); b.v2 = False; a, _ = dwoje(new, b); P = a.page
    USTAW(a, 'slowka'); a.click('#skr'); a.click('#sknowy'); P.wait_for_selector('#skerr:not([hidden])')
    assert 'czeka na wdrożenie' in a.text('#skerr') and not a.js('S.skrot'); a.errors.clear()
    b.v2 = True; a.click('#sknowy'); P.wait_for_selector('.skl'); k = b.klucze['a']
    assert len(k) == 43 and k not in a.js('JSON.stringify(S)'), 'klucz nie idzie do wspólnych danych'
    kop = a.js("[...document.querySelectorAll('#ark [data-kop]')].map(x=>x.dataset.kop)")
    assert kop[0].endswith('/rest/v1/rpc/bergdeutsch_skrzynka_dodaj') and kop[1] == 'apikey' and kop[2].startswith('sb_publishable_') and kop[3:] == ['klucz', k, 'tekst'], kop
    assert 'tajny kod' not in ''.join(kop)
    P.screenshot(path=str(OUT / 'skrot.png')); P.keyboard.press('Escape')
    b.skrzynka = [(1, 'a', 'Lampe'), (2, 'a', 'Xyzqwort'), (3, 'b', 'Tisch')]
    P.wait_for_timeout(300); a.js("Date.now=(o=>()=>o()+60000)(Date.now); CHMURA.sync()"); P.wait_for_function("S.custom.some(w=>w.de==='Xyzqwort')"); P.wait_for_timeout(300)
    assert a.js("S.custom.some(w=>w.de==='die Lampe'&&w.pl)") and a.js("S.custom.find(w=>w.de==='Xyzqwort').n") == 1
    assert b.skrzynka == [(3, 'b', 'Tisch')] and 'Ze Skrótu: Lampe' in P.locator('#toast').text_content()
    a.js('CHMURA.sync().then(()=>CHMURA.sync())'); assert 'Xyzqwort' in b.p['a']['data']


@scenario
def udostepnij_android(new):
    """share_target: zaznaczone słowo otwiera ekran Dodaj z wypełnionym polem"""
    app = new(); m = json.loads((ROOT / 'manifest.webmanifest').read_text()); assert m['share_target']['params']['text'] == 'text'
    import urllib.parse
    app.page.goto(app.url + '?' + urllib.parse.urlencode({'text': '"Regenschirm"\n https://example.org/a#:~:text=x', 'title': 'Strona'})); app.page.wait_for_selector('#dde')
    assert app.page.input_value('#dde') == 'Regenschirm' and 'text=' not in app.js('location.href')


@scenario
def punkty_znajomych(new):
    b = Baza(); b.v2 = False; a, c = dwoje(new, b); S_ = 'CHMURA.sync().then(()=>CHMURA.sync())'
    c.js("climb(70); " + S_); a.js("climb(30); " + S_)
    b.p['z'] = {'name': 'Zero', 'pin': '', 'rev': 1, 'data': '{}'}; b.p['p'] = {'name': 'Tajna', 'pin': 'x', 'rev': 1, 'data': json.dumps({'xpd': {a.js('today()'): 500}})}
    a.go('wyniki'); a.page.wait_for_function("document.querySelector('#znajomi').textContent.includes('niedostępne')"); a.errors.clear()
    b.v2 = True; a.go('start'); a.go('wyniki'); a.page.wait_for_selector('#znajomi .board')
    assert a.js("[...document.querySelectorAll('#znajomi tr')].map(r=>[...r.cells].map(c=>c.textContent))") == [['<b>Bo</b>', '70'], ['Ty', '30']]
    a.page.locator('#znajomi').scroll_into_view_if_needed(); a.page.screenshot(path=str(OUT / 'punkty.png'))


@scenario
def powiadomienie_o_serii(new):
    """domyślnie wyłączone; włączenie zapisuje adres, godzinę i strefę; zmiana godziny i wyłączenie trafiają do bazy; sw.js pokazuje treść"""
    b = Baza(); b.v2 = False; a, _ = dwoje(new, b); P = a.page
    a.js("""(()=>{ let s=null; window.__reg={pushManager:{getSubscription:async()=>s,subscribe:async o=>s={options:o,toJSON:()=>({endpoint:'https://web.push.apple.com/abc',keys:{p256dh:'x',auth:'y'}}),unsubscribe:async()=>{ s=null; }}},showNotification(){}};
      navigator.serviceWorker.getRegistration=async()=>__reg; Notification.requestPermission=async()=>'granted'; Object.defineProperty(Notification,'permission',{get:()=>window.__zgoda||'default'}); })()""")
    USTAW(a, 'przyp'); P.wait_for_function("document.querySelector('#pushstan').textContent.includes('czeka na wdrożenie')")
    assert P.locator('#pushon').is_disabled() and not P.locator('#pushon').is_checked(); a.errors.clear()
    b.v2 = True; USTAW(a, 'przyp'); P.wait_for_selector('#pushon:not([disabled])'); assert not b.push and P.input_value('#remind') == '19:00'
    a.js("__zgoda='granted'"); P.locator('#pushon').click(); P.wait_for_selector('#pushproba')
    z = b.push['https://web.push.apple.com/abc']; assert z['godzina'] == '19:00' and z['strefa'] == a.js('Intl.DateTimeFormat().resolvedOptions().timeZone') and z['profil'] == 'a'
    assert 'codziennie 19:00' in a.text('.sgroup[data-s=przyp]>summary'); P.screenshot(path=str(OUT / 'powiadomienie.png'))
    a.click('#pushproba'); P.wait_for_timeout(200); assert b.proby == [{'akcja': 'proba', 'endpoint': 'https://web.push.apple.com/abc'}]
    P.fill('#remind', '20:15'); P.press('#remind', 'Tab'); P.wait_for_timeout(300); assert b.push['https://web.push.apple.com/abc']['godzina'] == '20:15'
    P.locator('#pushon').click(); P.wait_for_timeout(300); assert not b.push and a.js("PUSH.wlaczone") is False
    r = a.js("""fetch('sw.js').then(r=>r.text()).then(async t=>{ const h={}, out=[]; new Function('self','caches','clients',t)({addEventListener:(n,f)=>h[n]=f,registration:{showNotification:(n,o)=>out.push([n,o.body])},location},{},{});
      h.push({data:{json:()=>({tekst:'Seria czeka'})},waitUntil(){}}); h.push({data:null,waitUntil(){}}); return out; })""")
    assert r[0] == ['Bergdeutsch', 'Seria czeka'] and r[1][1]


@scenario
def funkcja_push(new):
    """supabase/functions/bergdeutsch-push: szyfrowanie z przykładu RFC 8291 i cała funkcja z udawaną bazą"""
    import subprocess
    r = subprocess.run(['node', '--experimental-strip-types', '--no-warnings', str(ROOT / 'tests' / 'push.mjs')], capture_output=True, text=True); assert r.returncode == 0, r.stderr[-800:]
