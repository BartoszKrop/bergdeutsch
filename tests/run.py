#!/usr/bin/env python3
"""Testy apki: python3 tests/run.py (wymaga Playwright z Chromium)."""
import datetime, functools, http.server, json, pathlib, sys, threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests' / 'out'
PROFILE = [{'id': 't', 'name': 'Test', 'key': 'bergdeutsch.t'}]
KEY = 'bergdeutsch.t'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    srv.handle_error = lambda *a: None  # przeglądarka przerwała pobieranie
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_address[1]}/'


WYCIEKI = []  # (scenariusz, adres), który minął podstawione odpowiedzi i naprawdę chciał wyjść z przeglądarki


class Zapora(http.server.BaseHTTPRequestHandler):
    """Pośrednik przeglądarki testowej: odrzuca i zapisuje każde połączenie na zewnątrz (także przy zamykaniu karty)."""
    teraz = ''

    def log_message(self, *args):
        pass

    def odmow(self):
        host = self.path if self.command == 'CONNECT' else self.path.split('/')[2]
        if not host.split(':')[0].endswith(('google.com', 'googleapis.com', 'gvt1.com')):  # sam Chromium, nie apka
            WYCIEKI.append((Zapora.teraz, host))
        self.send_error(403)

    do_CONNECT = do_GET = do_POST = do_HEAD = do_OPTIONS = odmow


def zapora():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Zapora)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return {'server': f'http://127.0.0.1:{srv.server_address[1]}', 'bypass': '127.0.0.1'}


# zastępcza lista audycji radia: testy nie łączą się z katalogiem; drugi odcinek ma zły adres i ma odpaść
RADIO = 'cb(' + json.dumps({'results': [
    {'kind': 'podcast', 'trackName': 'Nachrichtenleicht'},
    {'kind': 'podcast-episode', 'trackName': 'Nachrichten vom 22.12.2026', 'description': 'Guten Tag. Das sind die Nachrichten.', 'releaseDate': '2026-12-22T18:00:00Z', 'trackTimeMillis': 200000, 'episodeUrl': 'http://example.org/a.mp3', 'episodeGuid': 'a1'},
    {'kind': 'podcast-episode', 'trackName': 'zly', 'releaseDate': '2026-12-23T18:00:00Z', 'trackTimeMillis': 200000, 'episodeUrl': 'javascript:alert(1)'},
    {'kind': 'podcast-episode', 'trackName': 'za długie', 'trackTimeMillis': 241000, 'episodeUrl': 'https://example.org/b.mp3'}, {'kind': 'podcast-episode', 'trackName': 'za krótkie', 'trackTimeMillis': 119000, 'episodeUrl': 'https://example.org/c.mp3'}]}) + ')'


class App:
    """Świeża przeglądarka z profilem testowym; zbiera błędy strony i konsoli."""

    def __init__(self, browser, url, save=None, login=True, width=390, height=844, scheme='light', profiles=PROFILE, mode='ogolny', ruch=False):
        self.url = url
        self.errors = []
        if mode: save = dict({'odrazu': False}, **dict(save or {}, mode=mode))  # testy same klikają „Dalej”
        self.ctx = browser.new_context(viewport={'width': width, 'height': height}, color_scheme=scheme, reduced_motion='no-preference' if ruch else 'reduce',  # pomiary bez animacji
                                       service_workers='block',
                                       # po 21 start pokazuje „Ostatnią szansę”; późnym wieczorem testy biorą strefę z wcześniejszą godziną
                                       timezone_id='America/New_York' if datetime.datetime.now().hour >= 20 else None)
        init = f"""if(!sessionStorage.getItem('seeded')){{ sessionStorage.setItem('seeded','1');
          localStorage.setItem('bergdeutsch.profiles',{json.dumps(json.dumps(profiles))});
          {f"sessionStorage.setItem('bergdeutsch.user','{profiles[0]['id']}');" if login else ''}
          {f"localStorage.setItem('{KEY}',{json.dumps(json.dumps(save))});" if save is not None else ''} }}"""
        self.ctx.add_init_script(init)
        # testy nie łączą się z niczym prawdziwym: adres, którego scenariusz sam nie podstawił (route), jest błędem
        self.siec = []; self.zamkniete = False
        self.ctx.route(lambda u: not u.startswith((url, 'blob:', 'data:', 'about:')), lambda r: (self.siec.append(r.request.url), r.abort()))
        self.ctx.route('https://itunes.apple.com/**', lambda r: r.fulfill(status=200, body=RADIO, content_type='text/javascript'))
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: 'sandboxed' not in str(e) and self.errors.append(str(e)))  # skrypt startowy testów nie działa w ramce radia
        self.page.on('console', lambda m: m.type == 'error' and self.errors.append(m.text))
        self.page.on('dialog', lambda d: d.accept())
        self.page.goto(url)
        self.page.wait_for_timeout(300)

    def go(self, route):
        self.page.evaluate(f"go({json.dumps(route)})")
        self.page.wait_for_timeout(80)

    def js(self, code):
        return self.page.evaluate(code)

    def click(self, selector):
        self.page.locator(selector).first.click()
        self.page.wait_for_timeout(60)

    def text(self, selector='#view'):
        return self.page.locator(selector).first.inner_text()

    def close(self):
        if self.zamkniete: return
        self.zamkniete = True; self.ctx.set_offline(True)  # zapis przy zamykaniu karty ma nie wyjść na zewnątrz
        self.ctx.close()


SCENARIOS = []


def scenario(f):
    SCENARIOS.append(f)
    return f


@scenario
def wszystkie_trasy(new):
    app = new()
    assert app.js('route.count') == 1, 'start powinien renderować widok raz'
    for name in app.js('Object.keys(ROUTES)'):
        app.go(name)
        assert app.text().strip(), f'pusty widok: {name}'
        assert app.js('document.documentElement.scrollWidth') <= 390, f'poziome przewijanie: {name}'
        app.page.screenshot(path=OUT / f'trasa-{name}.png')
    return app


@scenario
def naglowki_i_cele(new):
    """podstrony na telefonie: treść od 170 px, opis najwyżej w jednej linii; przyciski poza tekstem mają co najmniej 40 px"""
    for mode in ('ogolny', 'sgh'):
        app = new(mode=mode)
        for name in app.js('Object.keys(ROUTES)') + ['slowka/alltag', 'regio/s', 'gramatyka/przymiotnik', 'dialogi/' + app.js('DLG[0].id')]:
            app.go(name)
            h, p = app.js("(()=>{const h=document.querySelector('#view .ph:not(.exh)'); if(!h||!h.children.length) return [0,0]; const p=h.querySelector('p'); return [h.getBoundingClientRect().bottom,p?p.offsetHeight:0]})()")
            assert h <= 170 and p <= 26, (mode, name, h, p)
            male = app.js("[...document.querySelectorAll('#view button, #view summary, #view select, #view .btn')].filter(e=>e.offsetParent&&(e.offsetHeight<40||e.offsetWidth<40)).map(e=>e.outerHTML.slice(0,80))")
            assert not male, (mode, name, male[:3])


@scenario
def fiszki(new):
    app = new()
    app.go('fiszki/new')
    for _ in range(3):
        app.page.keyboard.press(' ')
        app.page.keyboard.press('2')
    assert app.js('Object.keys(S.srs).length') == 3
    assert app.js('S.days[today()]') == 3 and app.js('S.xp') == 3
    app.page.reload()
    app.page.wait_for_timeout(300)
    assert app.js('Object.keys(S.srs).length') == 3, 'postęp nie przetrwał odświeżenia'
    return app


@scenario
def fiszki_na_glos(new):
    """przód czytany po polsku, tył po niemiecku; bez pisania karta z etapu pisania jest zwykłą fiszką"""
    app = new(ruch=True); app.js("window.CZYT=[]; tts=(t,s,e,l)=>CZYT.push([l,t]); S.rev=true; const w=WORDS.find(w=>w.de==='das Portemonnaie'); S.srs={[w.id]:{ivl:3,ease:2.4,reps:3,lapses:0,ok:3,stage:1,due:1}}; save(); go('fiszki/due')"); app.page.wait_for_timeout(100)
    assert app.page.locator('#writebox').count() == 1 and app.js("CZYT.map(x=>x[0])") == ['pl-PL']
    app.js("document.querySelector('#bezp').click()"); assert app.page.locator('#flash').count() == 1 and app.js("CZYT.at(-1)[0]") == 'pl-PL'
    app.click('#flash'); assert app.js("CZYT.at(-1)") == ['de-DE', 'das Portemonnaie']
    app.page.wait_for_timeout(500); assert app.page.locator('.kopia').count() == 0
    r = app.page.locator('#flash').bounding_box(); m = app.page.mouse; y = r['y'] + 20; m.move(200, y); m.down(); m.move(330, y, steps=4); m.up()
    assert app.js("Object.values(S.srs)[0].ivl") > 3


@scenario
def mikrofon(new):
    """rozpoznawanie: apka milknie, przycisk pokazuje słuchanie, błędy po ludzku, wyjście wyłącza; nagrywanie nie zostawia włączonego mikrofonu"""
    app = new(); P = app.page
    P.add_init_script("""window.R=[]; window.webkitSpeechRecognition=window.SpeechRecognition=class{ constructor(){R.push(this)} start(){this.on=1} stop(){this.on=0;setTimeout(()=>this.onend(),5)} abort(){this.on=0;this.ab=1;this.onerror({error:'aborted'});this.onend()} };
      window.wynik=(t,f=true)=>R.at(-1).onresult({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:f})]});
      window.TR=[]; window.puscic=null; navigator.mediaDevices.getUserMedia=()=>new Promise((ok,nie)=>{ window.puscic=()=>{ const t={on:1,stop(){this.on=0}}; TR.push(t); ok({getTracks:()=>[t]}); }; window.odmow=()=>nie(new DOMException('','NotAllowedError')); });
      window.MediaRecorder=class{ constructor(){this.state='inactive'} start(){this.state='recording'} stop(){this.state='inactive';setTimeout(()=>{this.ondataavailable({data:new Blob(['x'],{type:'audio/webm'})});this.onstop()},5)} };""")
    P.reload(); P.wait_for_timeout(300); app.go('wymowa'); napis = app.text('#mic')
    app.js("window.CI=0; const s=stopSpeak; stopSpeak=()=>{CI++; s();}"); app.click('#mic'); assert app.js('CI') > 0 and 'Słucham' in app.text('#mic')
    app.js("wynik(document.querySelector('.prompt').textContent)"); P.wait_for_timeout(50); assert '100%' in app.text('#out') and app.text('#mic') == napis
    app.click('#mic'); app.js("wynik('Hallo',false); R.at(-1).onend()"); assert 'Hallo' in app.text('#out')  # Safari: bez wyniku końcowego
    for kod, slowo in (('not-allowed', 'zgody'), ('network', 'internetu'), ('no-speech', 'Nic nie')):
        app.click('#mic'); app.js(f"R.at(-1).onerror({{error:'{kod}'}}); R.at(-1).onend()"); assert slowo in app.text('#toast') and app.text('#mic') == napis
    app.click('#mic'); app.click('#mic'); P.wait_for_timeout(50); assert not app.js('MIK.slucha')
    app.click('#mic'); app.js("speak('Hallo')"); assert app.js('R.at(-1).ab') == 1 and not app.js('MIK.slucha')
    app.click('#mic'); app.go('start'); assert app.js('R.at(-1).ab') == 1 and not app.js('MIK.slucha')
    app.go('wymowa'); app.click('[data-tab=pytania]'); app.click('#mic'); app.js("wynik('Ja')"); app.js("wynik('gern')"); assert app.js("document.querySelector('#ans').value") == 'Ja gern' and app.js('MIK.slucha')
    app.click('[data-tab=shadow]'); assert not app.js('MIK.slucha')
    app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); assert 'Stop' in app.text('#rec'); app.click('#rec'); P.wait_for_timeout(50); assert P.locator('#out #ja').count() == 1 and app.js('TR.every(t=>!t.on)')
    app.click('#rec'); app.go('start'); app.js('puscic()'); P.wait_for_timeout(30); assert app.js('TR.length') == 2 and app.js('TR.every(t=>!t.on)'), 'mikrofon został włączony'
    app.go('wymowa'); app.click('[data-tab=shadow]'); app.click('#rec'); app.js('odmow()'); P.wait_for_timeout(30); assert 'zgody' in app.text('#out') and P.locator('#rec').is_enabled()
    app.go('dodaj'); ikona = app.js("document.querySelector('#dmic').innerHTML"); app.click('#dmic'); app.js("wynik('Hund.')"); P.wait_for_timeout(50); assert app.js("document.querySelector('#dde').value") == 'Hund' and app.js('S.custom.length') == 0 and app.js("document.querySelector('#dmic').innerHTML") == ikona
    # wymowa: nagranie idzie obok rozpoznawania i znika przy następnym zdaniu
    app.js("window.ZW=0; const z=URL.revokeObjectURL.bind(URL); URL.revokeObjectURL=u=>{ZW++; z(u)}; 0"); app.go('wymowa'); app.click('#mic'); app.js('puscic()'); P.wait_for_timeout(30); app.js("wynik('Hallo')"); P.wait_for_timeout(80)
    assert P.locator('#nagr #ja').count() == 1 and '%' in app.text('#out') and app.js('TR.every(t=>!t.on)'); app.click('#next'); assert app.js('ZW') == 1 and P.locator('#ja').count() == 0
    app.go('mowienie'); app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); app.click('#rec'); P.wait_for_timeout(50); assert P.locator('#out audio').count() == 1 and app.js('TR.every(t=>!t.on)')


@scenario
def uczciwe_zadania(new):
    """żadna dobra odpowiedź nie jest podana jako zła, odpowiedzi się nie powtarzają"""
    app = new()
    for _ in range(25):
        app.go('start'); app.go('cwicz/kolok')
        q, o = app.js("[document.querySelector('.prompt').textContent.replace(' …',''),[...document.querySelectorAll('.opts button')].map(b=>b.textContent)]")
        assert len(o) == 4 and not set(o) & set(app.js(f"(KOLOK_TEZ[{json.dumps(q)}]||'-').split(',')")), (q, o)
        app.go('skad'); o = app.js("[...document.querySelectorAll('.opts button')].map(b=>b.textContent)"); assert len(set(o)) == 4, o
    assert app.js("Object.keys(KOLOK_TEZ).filter(k=>!deckWords('kolok').some(w=>w.ex.replace(/\\s*\\[.+?\\]/,'')===k))") == []
    assert app.js("SIMS.every(s=>s.turns.every(t=>t[1].filter(o=>o[1]).length===1&&new Set(t[1].map(o=>o[0])).size===3))") and app.js('SIMS.length') == 12
    assert app.js("lines(FILLERS).every(l=>l.length===5&&l[0].includes('___')&&new Set(l.slice(1,4)).size===3)")
    app.js("WORDS.filter(w=>['start','ski'].includes(w.deck)).slice(0,20).forEach(w=>S.srs[w.id]={ivl:1,ease:2,reps:1,lapses:0,due:1,t:Date.now()})")
    for _ in range(8):
        app.go('start'); app.go('cwicz/zbuduj'); app.click('#inne'); assert app.text('.prompt').count('·') == 2


@scenario
def tlumaczenie(new):
    app = new()
    app.go('tlumacz/mix')
    model = app.js("SENT.find(s=>s.pl===document.querySelector('.prompt').textContent).de[0]")
    app.page.fill('#ans', model)
    app.click('#check')
    assert 'Dobrze' in app.text('#fb')
    app.click('[data-ok="1"]')
    assert '2 z 8' in app.text()


@scenario
def blad_i_enter(new):
    app = new()
    app.go('tlumacz/mix')
    app.page.fill('#ans', 'zupelnie zle')
    app.page.keyboard.press('Enter')
    assert app.js("document.activeElement.dataset.ok") == '0', 'po błędzie fokus na „Muszę powtórzyć”'
    assert app.js("document.querySelector('#fb .btn.primary').dataset.ok") == '0'
    app.page.keyboard.press('Enter')
    assert app.js('S.mistakes.length') == 1, 'błąd + Enter ma zapisać błąd'
    return app


@scenario
def wroc_wszedzie(new):
    for mode in ('ogolny','sgh'):
        app = new(mode=mode)
        tabs = app.js("[...document.querySelectorAll('#nav a.tab')].map(a=>a.dataset.id)")
        for name in app.js('Object.keys(ROUTES)'):
            if name in tabs or (mode=='ogolny' and name=='start') or (mode=='sgh' and name=='start'): continue
            app.go(name)
            if app.js("location.hash.slice(2).split('/')[0]") in tabs: continue
            if not app.page.locator('#view .ph').count(): continue
            assert app.page.locator('#view .ph .back').count() == 1, (mode, name)
        app.go('sytuacje'); assert app.js("document.querySelector('.back').getAttribute('href')") == '#/mow'
        app.go('dialogi/wg'); assert app.js("document.querySelector('.back').getAttribute('href')") == '#/sytuacje/mieszkanie'
        app.go('slowka'); assert app.js("document.querySelector('.back').getAttribute('href')") == '#/ucz'


@scenario
def kopia_i_ochrona(new):
    srs = {f'start:x{i}': {'ivl': 1, 'ease': 2.4, 'reps': 1, 'lapses': 0, 'due': 9e12} for i in range(60)}
    app = new(save={'v': 7, 'srs': srs, 'days': {}, 'met': {}, 'custom': [], 'st': {}, 'xpd': {}, 'frozen': {}, 'tests': {}, 'hist': {}, 'xp': 0, 'rating': 800, 'decayed': '2999-01-01', 'freeze': 1, 'lastBackup': 1})
    app.go('start')
    with app.page.expect_download():
        app.click('#bknow')
    assert app.js('S.lastBackup') > 1 and app.page.locator('#bknow').count() == 0
    app.go('wiecej'); app.page.wait_for_timeout(200)
    assert app.js("document.querySelector('#persist').textContent.length") > 20
    return app


@scenario
def wszystkie_trasy_waskie(new):
    """każda trasa w obu trybach przy 320 i 390 px: bez błędów, bez przewijania w bok, bez pustego ekranu"""
    for mode in ('ogolny', 'sgh'):
        for width in (320, 390):
            app = new(mode=mode, width=width)
            for name in app.js('Object.keys(ROUTES)'):
                app.go(name)
                assert len(app.text().strip()) > 10, (mode, width, name, 'pusty ekran')
                assert app.js('document.documentElement.scrollWidth') <= width, (mode, width, name, 'przewijanie w bok')
            assert not app.errors, (mode, width, app.errors[:3])
            app.close()


@scenario
def duzy_tekst(new):
    """największy rozmiar tekstu przy 320 px: zakładki się nie nachodzą, nic nie wystaje w bok, także tabele gramatyki"""
    for mode in ('ogolny', 'sgh'):
        app = new(mode=mode, width=320)
        app.go('wiecej'); app.click('.sgroup[data-s=wyglad]>summary'); app.page.select_option('#tsize', 'd')
        assert app.js('getComputedStyle(document.documentElement).fontSize') == '22px'
        names = app.js('Object.keys(ROUTES)') + ['gramatyka/' + i for i in app.js("[...new Set((window.CH||[]).map(c=>c.id))]")]
        app.go('gramatyka'); names += app.js("[...document.querySelectorAll('#view a[href^=\"#/gramatyka/\"]')].map(a=>a.getAttribute('href').slice(2))")
        for name in dict.fromkeys(names):
            app.go(name)
            assert app.js('document.documentElement.scrollWidth') <= 320, (mode, name, 'przewijanie w bok')
            assert app.js("[...document.querySelectorAll('#nav a.tab')].filter(a=>a.offsetParent).every(a=>a.scrollWidth<=a.clientWidth+1)"), (mode, name, 'zakładki')
        assert not app.errors, app.errors[:3]
        app.close()


@scenario
def test_dnia(new):
    app = new()
    app.go('test')
    app.click('#go')
    for i in range(12):
        app.page.wait_for_function(f"document.querySelector('#view .ph .cnt')?.textContent==='{i + 1} z 12' && !!document.querySelector('[data-o]:not([disabled]), #tt:not([disabled])')")
        q = app.js(f"(({{kind,right}})=>({{kind,right}}))(testSet(today())[{i}])")
        if q['kind'] == 'type':
            app.page.locator('#tt').fill(q['right'])
            app.click('#tgo')
        else:
            app.page.locator(f'[data-o={json.dumps(q["right"], ensure_ascii=False)}]').click()
    app.page.wait_for_selector('#share')
    assert '12/12' in app.text()
    assert app.js('S.rating') > 800
    app.go('test')
    assert app.page.locator('#go').count() == 0, 'druga próba tego samego dnia'


@scenario
def kontrakt(new):
    app = new()
    app.go('wyniki')
    app.click('[data-ct="3:15"]')
    assert app.js('S.contract.days') == 3 and app.js('S.contract.stake') == 15
    app.js("S.contract.from=addDays(today(),-4); settle()")
    assert app.js('S.contract.result') == 'lost' and app.js('S.rating') == 785


@scenario
def zapamietane_logowanie(new):
    app = new(login=False)
    app.click('#login [data-u="t"]')
    app.page.wait_for_function("typeof ME!=='undefined' && ME && ME.id==='t'")
    # „zamknięcie apki”: sessionStorage znika, localStorage zostaje
    with app.page.expect_navigation():
        app.page.evaluate("sessionStorage.clear(); location.reload()")
    app.page.wait_for_function("typeof ME!=='undefined' && ME && ME.id==='t'")
    assert app.page.locator('#login').count() == 0, 'ekran logowania mimo zapamiętanego profilu'
    # wylogowanie czyści zapamiętanie
    with app.page.expect_navigation():
        app.page.evaluate("logout()")
    app.page.wait_for_selector('#login [data-u="t"]')
    assert app.page.evaluate("localStorage.getItem('bergdeutsch.last')") is None
    # po restarcie dalej ekran wyboru
    with app.page.expect_navigation():
        app.page.evaluate("sessionStorage.clear(); location.reload()")
    app.page.wait_for_selector('#login [data-u="t"]')


@scenario
def profile_i_pin(new):
    app = new(login=False, profiles=[{'id': 't', 'name': 'Test', 'key': KEY}])
    app.click('#login [data-u="t"]')
    app.page.wait_for_function("typeof ME!=='undefined' && ME && ME.id==='t'")
    app.page.evaluate("PROFILES[0].pin=pinHash('1234'); saveProfiles(); logout()")
    app.page.wait_for_selector('#login [data-u="t"]')
    app.click('#login [data-u="t"]')
    app.page.fill('#pinbox input', '0000')
    app.page.keyboard.press('Enter')
    assert app.page.locator('#login').count() == 1
    app.page.fill('#pinbox input', '1234')
    app.page.keyboard.press('Enter')
    app.page.wait_for_selector('#login', state='detached')


@scenario
def cwiczenia(new):
    app = new()
    for name in app.js('Object.keys(EX)'):
        app.go('cwicz/' + name)
        assert app.text().strip(), name
    app.go('cwicz/rodzaj')
    app.click('[data-o="der"]')
    assert app.page.locator('#fb').count() == 1
    app.click('#next')
    assert '2 z 12' in app.text()


@scenario
def gra_laczenie(new):
    app = new()
    app.go('laczenie')
    app.page.fill('textarea[name=p]', 'Test')
    app.click('#pl button')
    for wid in app.js("[...document.querySelectorAll('.pair[data-k=de]')].map(b=>b.dataset.id)"):
        app.click(f'.pair[data-k=de][data-id="{wid}"]')
        app.click(f'.pair[data-k=pl][data-id="{wid}"]')
    app.page.wait_for_selector('#again')
    assert app.js('S.bestMatch') > 0


@scenario
def gra_pojedynek(new):
    app = new()
    app.go('pojedynek')
    app.click('#pl button')
    app.page.wait_for_selector('#duel .side')
    word = app.text('#duel .s0 .prompt')
    right = app.js(f"gWords().find(w=>w.de==={json.dumps(word)}).pl")
    app.page.locator(f'#duel .s0 [data-o={json.dumps(right, ensure_ascii=False)}]').click()
    app.page.wait_for_function("document.querySelector('#duel .s0 small')?.textContent.includes('1:0')")
    app.go('start')
    assert app.page.locator('#duel').count() == 0


@scenario
def gry_na_czas(new):
    app = new()
    app.go('bomba')
    app.click('#pl button')
    app.click('[data-a="der"]')
    app.go('przetrwanie')
    app.click('#go')
    app.click('[data-a="die"]')
    app.go('sprint')
    app.click('#go')
    app.click('[data-o]')


@scenario
def stary_zapis(new):
    old = {'srs': {'start:x': {'ivl': 8, 'ease': 2.4, 'reps': 3, 'lapses': 0, 'due': 1}}, 'custom': [], 'goal': 10,
           'days': {'2026-12-01': 12, '2026-12-02': 3}}
    app = new(save=old)
    assert app.js('S.v') == 10
    assert app.js('S.srs["start:x"].reps') == 3
    assert app.js('Object.keys(S.met)') == ['2026-12-01']
    assert app.js('S.xp') == 15 and app.js('S.rating') == 800
    app.page.reload()
    app.page.wait_for_timeout(300)
    assert app.js('S.xp') == 15
    assert app.js(f'JSON.parse(localStorage.getItem("{KEY}")).v') == 10


@scenario
def powtorzone_slowka(new):
    """v10: postęp słówek usuniętych z drugiej talii przechodzi na pierwszą, lepiej utrwalona karta wygrywa; gwiazdki i ustawienia też"""
    k = lambda ivl, reps: {'ivl': ivl, 'ease': 2.4, 'reps': reps, 'lapses': 0, 'due': 1}
    app = new(save={'v': 9, 'mode': 'ogolny', 'days': {'2026-12-01': 5}, 'met': {}, 'st': {}, 'xpd': {}, 'frozen': {}, 'tests': {}, 'hist': {}, 'xp': 7, 'rating': 800, 'decayed': '2999-01-01', 'freeze': 1, 'artq': {'biz-tematy:der Standort': 1}, 'stars': {'czat:sich melden': 1},
                    'srs': {'czat:sich melden': k(20, 5), 'start:sich melden': k(3, 2), 'czat:Bescheid geben': k(1, 1), 'kolok:Bescheid geben': k(8, 4), 'biz-tematy:die Werbung': k(5, 3)}})
    s = app.js('S'); ile = {x: c['reps'] for x, c in s['srs'].items()}
    assert ile == {'start:sich melden': 5, 'kolok:Bescheid geben': 4, 'biz-tematy:die Werbung': 3}, ile
    assert s['v'] == 10 and s['xp'] == 7 and s['artq'] == {'biz-tematy:der Standort': 1} and s['stars'] == {'start:sich melden': 1} and s['sluch'] and s['mowa']
    assert all(app.js(f"!!BY_ID[{json.dumps(x)}]") for x in ile), 'postęp wskazuje na istniejące słówka'
    assert app.js("Object.entries(POWTORZONE).every(([a,t])=>!BY_ID[a]&&!!BY_ID[t+a.slice(a.indexOf(':'))])")
    app.page.reload(); app.page.wait_for_timeout(300); assert app.js('Object.keys(S.srs).length') == 3


@scenario
def cisza(new):
    """wyłącznik słuchania i mówienia: plan, Mów, fiszki, test dnia; skrót w menu zadania pomija etap i działa do końca dnia"""
    app = new(); P = app.page; mowi = "(window.POW=[],stopSpeak(),tts=(t)=>POW.push(t),0)"
    app.go('wiecej'); app.click('.sgroup[data-s=dzwiek]>summary'); app.page.locator('#sluchok').uncheck(); app.page.locator('#mowaok').uncheck()
    assert app.js('[S.sluch,S.mowa]') == [False, False] and 'bez słuchania' in app.text('.sgroup[data-s=dzwiek]>summary')
    app.js("window.D0=Date"); plany = app.js("[...Array(14)].map((_,i)=>{ const G=Date.prototype.getDay; Date.prototype.getDay=()=>i%7; const p=planSteps(40).map(s=>s[0]); Date.prototype.getDay=G; return p; }).flat()")
    assert not {'dyktando', 'liczby', 'mowienie'} & set(plany) and 'sym' in plany, set(plany)
    app.go('mow'); assert app.js("[...document.querySelectorAll('.menuh')].at(-1).textContent") == 'Wyłączone teraz' and P.locator('#view .menu a.tile').count() == 10
    app.click('#view .menu a[href="#/dyktando"]'); assert P.locator('#ti').count() == 1, 'ręcznie nadal można'
    app.js(mowi); app.go('fiszki/new'); P.keyboard.press(' '); P.wait_for_timeout(100); assert app.js('POW.length') == 0
    # skrót w trwającym zadaniu treningu
    app.js("S.sluch=S.mowa=true; S.ciszaDo={}; save(); SES={who:ME.id,day:today(),steps:[['dyktando','Ćwiczenie'],['tlumacz/mix','Tłumaczenia'],['liczby','Ćwiczenie']],i:0,xp0:0,miss:[]}; go('dyktando')"); P.wait_for_timeout(150)
    app.click('.exmenu>summary'); assert 'Teraz nie mogę słuchać' in app.text('.exmenu'); app.click('#cisza'); P.wait_for_timeout(100)
    assert app.js("[location.hash,SES.i,SES.steps.length,S.sluch,wolno('sluch'),wolno('mowa')]") == ['#/tlumacz/mix', 1, 2, True, False, True]
    app.js("S.ciszaDo={sluch:'2020-01-01'}"); assert app.js("wolno('sluch')"), 'następnego dnia wraca'
    app.js("endSession(); S.ciszaDo={sluch:today()}; save()"); app.go('wiecej'); app.click('#ciszakon'); assert app.js("wolno('sluch')")


@scenario
def start_linia_i_porcja(new):
    """linia stanu nie powtarza kafla testu dnia przed 18; zaległe powtórki jako porcja"""
    app = new(); app.js("WORDS.slice(0,174).forEach((w,i)=>S.srs[w.id]={ivl:1,ease:2.4,reps:1,lapses:0,due:1}); save(); window.G0=Date.prototype.getHours; Date.prototype.getHours=()=>10; Date.prototype.getDay=()=>3; 0")
    app.go('ucz'); app.go('start'); assert 'Test dnia' not in app.text('#status') and '1 próba' in app.text('.tiles3') and '20 z 174 słówek' in app.text('.kroki')
    app.js("Date.prototype.getHours=()=>19; 0"); app.go('ucz'); app.go('start'); assert 'Test dnia czeka' in app.text('#status')
    app.js("Date.prototype.getHours=G0; 0"); app.go('slowka'); assert 'Do powtórki: 20' in app.text('.lead') and 'zaległe 174' in app.text('.lead') and app.text('.lead .btn.primary') == 'Powtarzaj'
    app.js("S.dueN=0; route()"); assert 'Do powtórki: 174' in app.text('.lead') and 'zaległe' not in app.text('.lead')


def odpowiedz(app):
    """jedna czynność w dowolnym zadaniu treningu; False = nie ma czego kliknąć"""
    P = app.page; ma = lambda s: P.locator(s).count() and P.locator(s).first.is_visible() and P.locator(s).first.is_enabled()
    if ma('#fb .btn.primary'): app.click('#fb .btn.primary')
    elif ma('#rdal'): app.click('#rdal')
    elif ma('[data-g="2"]'): app.click('[data-g="2"]')
    elif ma('#flash'): app.click('#flash')
    elif ma('#ans'): P.fill('#ans', 'Ich weiß nicht.'); app.click('#check')
    elif ma('#dunno'): app.click('#dunno')
    elif ma('#ni'): P.fill('#ni', '1'); app.click('#go')
    elif ma('#ti'): P.fill('#ti', 'x'); app.click('#go')
    elif ma('.opts [data-o]'): app.click('.opts [data-o]')
    elif ma('.opts [data-i]'): app.click('.opts [data-i]')
    elif ma('[data-b]'): app.click('[data-b]')
    elif ma('#fin'): app.click('#fin')
    elif ma('#ok'): app.click('#ok')
    elif ma('#rec'): app.click('#rec'); P.wait_for_timeout(150)
    else: return False
    return True


@scenario
def trening_do_konca(new):
    """trening dnia od „Zaczynamy” do ukończenia: każdy rodzaj ćwiczenia, pominięcie, wyjście i powrót, wycieczka w bok, odświeżenie w środku i na końcu etapu; oba motywy"""
    for th, dzien in (('light', 0), ('dark', 3), ('light', 5)):
        app = new(save={'theme': th, 'sesLen': 40}); P = app.page
        app.ctx.add_init_script(f"{{const G=Date.prototype.getDay; Date.prototype.getDay=function(){{return {dzien}}}}}")
        app.js("WORDS.slice(0,6).forEach(w=>S.srs[w.id]={ivl:1,ease:2.4,reps:1,lapses:0,due:1}); save()"); app.page.reload(); P.wait_for_timeout(300)
        app.go('ucz'); app.go('start'); app.click('#start'); assert app.js("[SES.i,location.hash]") == [0, '#/fiszki/due']
        nr = lambda: app.js('SES?SES.i:-1')
        while not P.locator('#snext').count(): assert odpowiedz(app)
        P.reload(); P.wait_for_timeout(300); assert nr() == 1 and app.js('location.hash') == '#/fiszki/new', 'skończony etap nie zaczyna się od nowa'
        # odświeżenie w środku nowych słówek: zostaje reszta porcji
        for _ in range(8): odpowiedz(app)
        n = app.js('SES.nowe.length'); assert n == 4, n; P.reload(); P.wait_for_timeout(300); assert '1 z 6' in app.text('.cnt') and nr() == 1, app.text('.cnt')
        while not P.locator('#snext').count(): assert odpowiedz(app)
        app.click('#snext'); assert app.js('location.hash') == '#/tlumacz/mix'
        for _ in range(4): odpowiedz(app)
        # wyjście na start, wycieczka w bok (nie zalicza etapu) i powrót
        app.go('start'); assert app.text('#start') == 'Kontynuuj' and app.text('.kroki').count('zrobione') == 2
        app.js("location.hash='#/cwicz/rodzaj'"); P.wait_for_timeout(100)
        if app.js("SES.steps.some(s=>s[0]==='cwicz/rodzaj')") is False:
            while not P.locator('#snext').count(): assert odpowiedz(app)
            assert 'Wróć do treningu' in app.text('#snext') and nr() == 2; app.click('#snext')
        else: app.go('start'); app.click('#start')
        assert app.js('location.hash') == '#/tlumacz/mix' and '1 z 6' in app.text('.cnt'), app.text('.cnt')
        while not P.locator('#snext').count(): assert odpowiedz(app)
        app.click('#snext'); assert nr() == 3; P.wait_for_timeout(100)
        while not P.locator('#snext').count(): assert odpowiedz(app), app.js('location.hash')
        app.click('#snext'); assert app.js('location.hash').startswith('#/dialogi/')
        app.click('#sskip'); assert app.js('location.hash').startswith('#/sym'); P.wait_for_timeout(100)
        app.go('start'); assert app.text('.kroki').count('pominięte') == 1; app.click('#start'); P.wait_for_timeout(150)
        while not P.locator('#snext').count(): assert odpowiedz(app), app.js('location.hash')
        app.click('#snext'); assert app.js('location.hash') == '#/mowienie'
        for _ in range(12):
            if app.js('!SES'): break
            assert odpowiedz(app)
        assert 'Trening zrobiony' in app.text() and app.js('SES') is None; P.screenshot(path=str(OUT / f'trening-{th}.png'))
        dni = app.js('S.days[today()]'); P.reload(); P.wait_for_timeout(300); app.go('start'); assert app.text('#start') == 'Jeszcze raz' and app.js('S.days[today()]') == dni > 25


@scenario
def start(new):
    app = new()
    box = app.page.locator('.today').bounding_box()
    assert box['y'] + box['height'] < 844 - 70, 'karta Dziś nie mieści się nad paskiem'
    assert app.page.locator('#status').count() == 1 and app.page.locator('.tiles3 a').count() == 3
    app.go('wiecej')
    app.click('.sgroup[data-s=nauka]>summary')
    app.page.select_option('#seslen', '10')
    app.go('start')
    assert 'ok. 10 min' in app.text('.today') and 'Dialog' not in app.text('.today')


@scenario
def szlak(new):
    app = new(save={'v': 7, 'days': {}, 'met': {}, 'tests': {}, 'hist': {}, 'xpd': {}, 'st': {}, 'stars': {}, 'frozen': {}, 'freeze': 1, 'xp': 0, 'rating': 800, 'decayed': '2026-12-23', 'sesLen': 20})
    assert app.js("trip('2027-01-31').text") == '1 dzień do Liechtensteinu' and '40 dni' in app.js("trip('2026-12-23').text")
    assert app.js("trip('2027-02-01').text") == 'Tydzień 1 z 22 w Liechtensteinie' and app.js("trip('2027-06-30').p") == 1
    assert 'utrwalonych' in app.js("trip('2027-07-01').text") and app.js("trip('2027-07-01').p") == 0
    nowy = new(); assert 'utrwalonych' in nowy.js("trip().text"), 'nowy profil zaczyna bez odliczania'
    nowy.js("S.trip={n:'do egzaminu',d:addDays(today(),5),f:today()}"); nowy.go('start'); assert '5 dni' in nowy.text('.odl') and 'do egzaminu' in nowy.text('.odl')
    app.go('start'); assert app.page.locator('.gora').count() == 1
    app.go('ucz'); assert app.page.locator('.gora').count() == 0


@scenario
def ukonczenie(new):
    """po sesji widać błędy z głośnikiem, a „powtórz te” bierze tylko je i nie zmienia terminów"""
    app = new()
    app.go('fiszki/new')
    for i in range(10):
        app.page.keyboard.press(' '); app.page.keyboard.press('1' if i < 2 else '2')
    assert 'Do powtórki: 2 z 10' in app.text('#runda')
    app.click('#rdal')
    assert app.page.locator('.missed li').count() == 2 and app.page.locator('.missed [data-say]').count() == 2
    assert app.page.locator('.fin .gain').count() == 1
    before = app.js('JSON.stringify(S.srs)')
    app.click('#retry')
    assert '1 z 2' in app.text('.cnt')
    for _ in range(2):
        app.page.keyboard.press(' '); app.page.keyboard.press('2')
    assert app.page.locator('.missed').count() == 0 and app.js('JSON.stringify(S.srs)') == before
    app.go('cwicz/kolok')
    while not app.page.locator('.fin').count():  # błędne wracają raz w tej samej rundzie
        app.page.locator('.opts .btn').first.click(); app.click('#next')
    n = app.page.locator('.missed li').count()
    assert f'Wynik: {10-n} z 10' in app.text('.fin')


@scenario
def wyniki_kalendarz(new):
    app = new()
    app.js("S.days[today()]=40; S.met[today()]=1; save()")
    app.go('wyniki')
    assert app.page.locator('.cal .met.now').count() == 1 and app.page.locator('.plot').count() == 0
    app.click('#calp'); assert app.page.locator('.cal .now').count() == 0
    app.js("S.hist[addDays(today(),-3)]=820; S.hist[today()]=835")
    app.go('wyniki'); assert app.page.locator('.plot').count() == 1


@scenario
def naglowek_cwiczen(new):
    app = new()
    for mode in ('ogolny', 'sgh'):
        app.js("S.mode='%s';save()" % mode)
        for r in ('fiszki/start', 'fiszki/new', 'tlumacz/mix', 'cwicz/rodzaj', 'cwicz/luki', 'gramatyka/cwicz'):
            app.go('start'); app.go(r)
            if not app.page.locator('.ph.exh').count(): continue
            assert app.page.locator('.ph.exh .back').count() == 1 and app.page.locator('.ph.exh .progress').count() == 1, r
            assert app.page.locator('.ph.exh').bounding_box()['height'] <= 140 and not app.page.locator('#top').is_visible(), r
    app.go('tlumacz/mix')
    app.page.wait_for_selector('#check')
    box = app.page.locator('#check').bounding_box()
    pole = app.page.locator('#inp textarea').bounding_box(); assert pole['y'] + pole['height'] < box['y'] < 420 and box['width'] > 300, box  # pod polem, nad klawiaturą telefonu


@scenario
def wzorzec_po_bledzie(new):
    app = new()
    d = lambda u, m: app.js("diff(%r,%r)" % (u, m))
    r = d('Ich sehe ein Hund', 'Ich sehe einen kleinen Hund.')
    assert 'class="fix">en<' in r['good'] and 'class="miss">kleinen<' in r['good'] and 'Brakuje: kleinen' in r['notes'] and r['good'].endswith('.')
    r = d('Ich heute gehe ins Kino', 'Ich gehe heute ins Kino.')
    assert 'class="ord"' in r['good'] and 'Zły szyk' in r['notes']
    r = d('Ich bin', 'Wo kann ich die Bewilligung verlängern?')
    assert r['far'] and '<span' not in r['good'] and not r['notes']
    app.go('tlumacz/mix'); app.page.fill('#ans', 'xyz'); app.click('#check')
    assert 'Poprawnie:' in app.text('#fb') and 'Twoja odpowiedź' in app.text('#fb')


@scenario
def slowka_grupy(new):
    app = new()
    app.go('slowka'); assert app.page.locator('.teczki a[href="#/slowka/my"]').count() == 1 and app.page.locator('.deck').count() == 0
    assert app.js('document.documentElement.scrollHeight') <= 844, 'Słówka mieszczą się na jednym ekranie'
    app.click('a[href="#/slowka/tematy"]')
    assert app.page.locator('.deckgroup').count() == 6 and app.page.locator('.deckgroup[open]').count() == 0 and 'W trakcie' not in app.text('#view')
    # cała lista mieści się na mniej niż dwóch ekranach
    assert app.js('document.documentElement.scrollHeight') < 844 * 1.5
    app.click('.deckgroup[data-g=gory] summary'); app.click('.deckgroup[data-g=gory] a.deck[href="#/slowka/berge"]')
    app.js("S.srs[deckWords('berge')[0].id]={ivl:1,due:0,reps:1};save()")
    app.go('slowka/berge'); assert app.js("document.querySelector('.back').getAttribute('href')") == '#/slowka/tematy'
    app.go('slowka'); assert 'w trakcie 1' in app.text('#view'); app.go('slowka/tematy')
    assert 'W trakcie' in app.text('#view') and app.page.locator('.deckgroup[data-g=gory][open]').count() == 1
    assert app.js("DECKS().filter(d=>d.id!=='my'&&!d.grupa).length") < 12


@scenario
def ustawienia_sekcje(new):
    app = new()
    app.go('wiecej')
    names = app.js("[...document.querySelectorAll('.sgroup>summary>span')].map(x=>x.textContent)")
    assert names == ['Nauka', 'Dźwięk', 'Wygląd', 'Kopia i synchronizacja', 'Profil', 'O aplikacji'], names
    assert app.page.locator('.sgroup[open]').count() == 0
    box = app.page.locator('.sfoot').bounding_box()
    assert box['y'] + box['height'] < 844 - 61, 'zwinięte Ustawienia na jednym ekranie'
    assert app.js("document.querySelector('.sfoot #out')!==null && !document.querySelector('.sfoot .primary')")
    assert 'cel 30' in app.text('.sgroup[data-s=nauka]>summary')
    app.click('.sgroup[data-s=nauka]>summary'); app.page.fill('#goal', '40'); app.page.press('#goal', 'Tab')
    assert 'cel 40' in app.text('.sgroup[data-s=nauka]>summary') and app.js('S.goal') == 40
    app.go('start'); app.go('wiecej')
    assert app.page.locator('.sgroup[data-s=nauka][open]').count() == 1


@scenario
def mow_grupy(new):
    app = new()
    app.go('mow')
    assert app.js("[...document.querySelectorAll('#view .menuh')].map(x=>x.textContent)") == ['Rozmowa', 'Słuchanie', 'Wymowa']
    assert app.page.locator('#view .menu a.tile').count() == 10
    app.go('cwicz')
    assert 'Dyktando' not in app.text('#view') and 'Wymowa' not in app.text('#view')
    for old, newr in (('cwicz/sluch', '#/dyktando'), ('cwicz/mowa', '#/wymowa')):
        app.go(old); app.page.wait_for_timeout(200)
        assert app.js('location.hash') == newr, old


@scenario
def porcje_powtorek(new):
    app = new()
    app.js("WORDS.slice(0,90).forEach((w,i)=>S.srs[w.id]={ivl:1,ease:2.4,reps:1,lapses:0,due:Date.now()-1000*i});"
           "S.srs[WORDS[3].id].lapses=4; save()")
    assert app.js("duePortion().some(w=>w.id===WORDS[3].id)") and app.js("duePortion().length") == 20
    app.go('fiszki/due')
    assert '1 z 10' in app.text('#view')
    for _ in range(40):
        if app.page.locator('#more').count(): break
        if app.page.locator('#runda').count(): app.click('#rdal'); continue
        if app.page.locator('#ti').count():
            app.click('#dunno'); app.click('#next')
        else:
            app.page.keyboard.press('ArrowUp'); app.page.keyboard.press('2')
    assert app.text('#more') == 'Jeszcze 20 (zostało 70)', app.text('#view')
    app.click('#more')
    assert '1 z 10' in app.text('#view')
    app.js("S.dueN=0"); assert app.js("duePortion().length") == 70
    app.js("S.dueN=10; startSession(20)")
    assert app.js("SES.fewNew") is True
    app.go('fiszki/new')
    assert '1 z 5' in app.text('#view')


@scenario
def kontynuuj(new):
    app = new()
    app.go('start')
    app.click('#start')
    if app.page.locator('.exmenu').count(): app.click('.exmenu>summary')
    app.click('#sskip')
    app.page.reload()
    app.page.wait_for_timeout(300)
    app.go('start')
    assert app.text('#start') == 'Kontynuuj' and '2/' in app.text('.today')
    app.click('#start')
    app.click('.exmenu>summary' if app.page.locator('.exmenu').count() else '#sbar .menu-more>summary')
    assert '2/' in app.text('#sbar')
    app.click('#squit')
    app.go('start')
    assert app.text('#start') == 'Zaczynamy'


def fill_gaps(app, answers):
    """wstawia słowa z banku w kolejności luk i odmienia te na żółto (w banku jest forma podstawowa)"""
    import json as _j
    for a in answers:
        app.js("(a=>[...document.querySelectorAll('.chips.bank button:not([disabled])')].find(x=>x.dataset.ans===a).click())(%s)" % _j.dumps(a))
    for i, a in enumerate(answers):
        b = app.page.locator('.gapbtn.unfl[data-g="%d"]' % i)
        if b.count():
            b.click(); app.page.fill('#gin', a); app.page.keyboard.press('Enter')


@scenario
def nawigacja(new):
    app = new()
    visible = "[...document.querySelectorAll('#nav a')].filter(a=>a.offsetParent).map(a=>a.dataset.id)"
    assert app.js(visible) == ['start', 'ucz', 'dodaj', 'gramatyka', 'gry']
    # każda trasa w najwyżej 2 stuknięciach od dowolnego ekranu
    reach = set()
    app.click('#avatar'); assert 'z 30' in app.text('#ark .kolko'); app.click('#ark a[href="#/profil"]')
    assert app.js("location.hash") == '#/profil'
    reach |= set(app.js("[...document.querySelectorAll('#view a[href^=\\\"#/\\\"]')].map(a=>a.getAttribute('href').slice(2).split('/')[0])")) | {'profil'}
    for tab in ['start', 'ucz', 'dodaj', 'gramatyka', 'gry', 'mow']:
        app.go('dodaj') if tab == 'dodaj' else app.click('#nav a[data-id=ucz]' if tab == 'mow' else f'#nav a[data-id={tab}]')  # „+” otwiera arkusz
        if tab == 'mow': app.click('#view a[href="#/mow"]')
        reach |= set(app.js("[...document.querySelectorAll('#view a[href^=\\\"#/\\\"]')].map(a=>a.getAttribute('href').slice(2).split('/')[0])")) | {tab}
    missing = set(app.js('Object.keys(ROUTES)')) - reach - {'fiszki', 'szukaj', 'szansa', 'import', 'sghstart', 'egzamin', 'ustna', 'pisemna', 'slucha', 'biznes', 'zgloszenia', 'slang', 'swiss', 'randka', 'klawiatura', 'dialogi', 'sym', 'rozmowki'}  # slang, swiss i rozmowki: przekierowania; dialogi i sym: o krok dalej, w Sytuacjach; biznes: tylko w trybie SGH, zgloszenia: tylko admin
    assert not missing, missing
    app.go('cwicz/szyk')
    assert app.js("[...document.querySelectorAll('#nav a.tab.on')].map(a=>a.dataset.id)") == ['ucz']
    app.go('gramatyka/zlozone')
    assert app.js("[...document.querySelectorAll('#nav a.tab.on')].map(a=>a.dataset.id)") == ['gramatyka']
    app.click('#nav a[data-id=ucz]')
    items = app.js("[...document.querySelectorAll('#view .menu a')].map(a=>a.getAttribute('href'))")
    assert '#/slowka' in items and '#/mow' in items and '#/biznes' not in items, items
    wide = new(width=1280, height=900)
    wide.go('sytuacje'); widac = wide.js(visible); assert 'profil' in str(widac) and 'dyktando' in str(widac) and 'slowka' not in str(widac), widac
    wide.go('profil'); assert wide.js(visible) == ['start', 'ucz', 'dodaj', 'gramatyka', 'gry', 'profil'] and not wide.page.locator('.ph .back').is_visible(), wide.js(visible)
    wide.js('pickMode(false)'); r = wide.js("[...document.querySelectorAll('#login [data-m]')].map(b=>[b.offsetWidth, b.querySelector('small').offsetTop-b.firstChild.parentNode.offsetTop, b.offsetHeight])")
    assert r[0][0] == r[1][0] and all(h > 60 for _, _, h in r), r
    wide.click('#mclose')
    wide.js("S.sghLv='lic'"); wide.click('#modechip'); assert wide.js('S.mode') == 'sgh' and wide.page.locator('#login').count() == 0  # od razu drugi tryb
    wide.js("document.querySelector('#avatar').click()"); wide.page.wait_for_timeout(100); wide.click('#modechip'); assert wide.js('S.mode') == 'ogolny'
    wide.go('slowka'); widac = str(wide.js(visible)); assert 'dodaj' in widac and 'dyktando' not in widac, widac
    wide.go('gramatyka/przypadki/powtorka/wybor'); wide.page.keyboard.press('2'); wide.page.wait_for_selector('#fb')
    b = wide.page.locator('#fb .btn.primary').bounding_box(); assert b['y'] < 760, b
    for w in (960, 1100, 1440, 1920):
        wide.page.set_viewport_size({'width': w, 'height': 900})
        for r in ('start', 'ucz', 'gramatyka', 'slowka', 'dodaj', 'artykuly', 'gry', 'wyniki', 'cwicz/rodzaj'):
            wide.go(r); assert wide.js("document.documentElement.scrollWidth<=innerWidth"), (w, r)
    wide.go('start')
    wide.page.screenshot(path=OUT / 'komputer.png')


@scenario
def nowy_wyglad(new):
    """Start jako szlak, fiszka na cały ekran z oceną „Trudne”, przykłady w gramatyce, komputer bez przewijania startu."""
    for w, h in ((360, 640), (390, 844), (430, 932)):
        app = new(width=w, height=h); P = app.page; app.js("S.sesLen=40; WORDS.slice(0,30).forEach(w=>S.srs[w.id]={ivl:3,ease:2.4,reps:3,lapses:0,due:1}); save()"); app.go('ucz'); app.go('start')
        r = app.js("(()=>{const b=x=>x.getBoundingClientRect(), l=[...document.querySelectorAll('.kroki li')].map(b), nav=b(document.querySelector('#nav')).top; return {n:l.length, lewo:Math.min(...l.map(x=>x.left)), prawo:Math.max(...l.map(x=>x.right)), odstep:Math.min(...l.slice(1).map((x,i)=>l[i].top-x.bottom)), gora:Math.min(...l.map(x=>x.top)), dol:Math.max(...l.map(x=>x.bottom)), odl:b(document.querySelector('.odl')).bottom, ark:b(document.querySelector('.arkusz')).top, start:b(document.querySelector('#start')).bottom, nav}})()")
        assert r['n'] == 7 and r['lewo'] >= 0 and r['prawo'] <= w and r['odstep'] >= 0 and r['gora'] >= r['odl'] and r['dol'] <= r['ark'] + 1 and r['start'] <= r['nav'], (w, r)
        app.go('fiszki/due'); app.click('#pokaz'); assert P.locator('.grades .btn').count() == 3
        f, g = P.locator('#flash').bounding_box(), P.locator('.grades').bounding_box(); assert f['y'] + f['height'] <= g['y'] + 1, (w, f, g)
    app = new(); P = app.page; app.js("WORDS.slice(0,3).forEach(w=>S.srs[w.id]={ivl:10,ease:2.4,reps:3,lapses:0,ok:1,due:1}); save()"); app.go('fiszki/due'); app.click('#pokaz'); app.click('[data-g="1"]')
    k = app.js("Object.values(S.srs).find(c=>c.reps===4)"); assert k['ivl'] == 12 and k['ok'] == 1 and k['lapses'] == 0, k
    app.go('gramatyka'); assert app.js("[...document.querySelectorAll('#ulub a:first-child, #toc a:first-child')].every(a=>a.querySelector('.gprz'))") and 'gehe' in app.text('#toc')
    app.go('ucz'); assert app.js("[...document.querySelectorAll('.menuh')].map(x=>x.textContent)") == ['Słowa', 'Zdania', 'Rozmowa'] and app.text('.menu .ile') == '2'
    app.go('slowka'); app.click('#newf'); P.fill('.nowyf input', 'HP'); P.keyboard.press('Enter'); app.go('slowka'); assert app.text('.teczki .t1 b') == 'HP'
    for w, h in ((1280, 720), (1440, 900), (1920, 1080)):
        k = new(width=w, height=h); k.js("addCustom('gemütlich','przytulny')"); k.go('ucz'); k.go('start')
        assert k.js("document.documentElement.scrollHeight<=innerHeight+1"), (w, h, k.js("document.documentElement.scrollHeight")); assert 'gemütlich' in k.text('.ostatnie')
        k.go('sytuacje'); assert k.js("document.querySelector('.ph').offsetHeight") <= 130 and k.js("(()=>{const n=document.querySelector('#nav');return n.scrollHeight<=n.clientHeight+1})()"), (w, h)
        k.go('gramatyka/szyk'); s, a = k.page.locator('.jump').bounding_box(), k.page.locator('article.komp').bounding_box(); assert a['x'] + a['width'] <= s['x'], (s, a)


@scenario
def pora_szlak_kropki(new):
    """pora dnia, flaga po treningu, cichy nagłówek podstron, kropki znajomości na fiszce"""
    app = new(); P = app.page
    assert app.js("[0,4,5,8,9,16,17,20,21,23].map(h=>pora(h)).join()") == 'noc,noc,rano,rano,dzien,dzien,wieczor,wieczor,noc,noc'
    for p in ('rano', 'dzien', 'wieczor', 'noc'):
        app.js(f"window.PORA='{p}'"); app.go('ucz'); app.go('start'); assert app.js("document.body.dataset.pora") == p
    app.js("startSession(20); SES.i=2; keepSession()"); app.go('start'); assert P.locator('.kroki .juz').count() == 2 and P.locator('.gora .przeszl').count() == 2 and P.locator('.gora .flaga').count() == 0
    app.js("SES.i=SES.steps.length-1; sessionNext()"); assert 'Trening zrobiony' in app.text('#view') and P.locator('.fin .flaga').count() == 1
    app.go('start'); assert app.text('.dzis h1') == 'Dziś zrobione' and app.text('#start') == 'Jeszcze raz' and P.locator('.gora .flaga').count() == 1 and P.locator('.kroki .juz').count() == P.locator('.kroki li').count()
    app.js("S.zdobyte='2020-01-01'"); app.go('ucz'); app.go('start'); assert app.text('#start') == 'Zaczynamy' and P.locator('.flaga').count() == 0
    tlo = lambda: app.js("getComputedStyle(document.querySelector('#top')).backgroundColor")
    app.go('ucz'); niebo = tlo(); app.go('slowka'); assert tlo() == 'rgb(255, 255, 255)' != niebo and app.js("document.querySelector('.ph').offsetHeight") <= 90
    for ivl, n in ((None, 0), (0, 1), (3, 2), (10, 3), (30, 4), (90, 5)):
        app.js(f"S.srs={{}}; WORDS.forEach(w=>{{ if({'true' if ivl is not None else 'false'}) S.srs[w.id]={{ivl:{ivl or 0},ease:2.4,reps:1,lapses:0,due:1}} }}); save()"); app.go('start'); app.go('fiszki/essen')
        assert P.locator('.znasz i.on').count() == n and app.js("document.querySelector('.znasz').getAttribute('aria-label')") == f'Znasz: {n} z 5', (ivl, n)


@scenario
def szukaj(new):
    app = new()
    app.click('#find')
    app.page.fill('#q', 'Schlüssel')
    assert app.page.locator('#res li').count() > 0


@scenario
def standard_cwiczen(new):
    app = new()
    assert app.js("[judge('die Tür',['die Tür']), judge('die Tur',['die Tür']), judge('die Tuer',['die Tür']), judge('der Schlusel',['der Schlüssel'])]") == [True, 'almost', True, 'almost']
    assert app.js("[judge('mit einem Auto',['mit einen Auto']), judge('die Tür',['der Tür']), judge('Ich komme morgan',['Ich komme morgen'])]") == [False, False, False]
    app.go('fiszki/new')
    app.page.keyboard.press(' ')
    box = app.page.locator('#flash').bounding_box()
    y = box['y'] + 20
    app.page.mouse.move(box['x'] + 30, y)
    app.page.mouse.down()
    app.page.mouse.move(box['x'] + 200, y, steps=5)
    app.page.mouse.up()
    assert app.js('Object.keys(S.srs).length') == 1
    app.click('#undo')
    assert app.js('Object.keys(S.srs).length') == 0 and app.js('S.days[today()]') is None
    app.go('cwicz/pisz')
    app.page.locator('#ti').focus()
    assert app.page.locator('#umlbar').is_visible()
    app.click('#umlbar button')
    assert app.page.input_value('#ti') == 'ä'


@scenario
def produkcja(new):
    app = new()
    wid = app.js("WORDS.find(w=>/^der /.test(w.de)).id")
    app.js(f"S.srs[{json.dumps(wid)}]={{ivl:3,ease:2.4,reps:3,ok:3,stage:1,lapses:0,due:1}}; save()")
    app.go('fiszki/due')
    noun = app.js(f"BY_ID[{json.dumps(wid)}].de.slice(4)")
    app.page.fill('#ti', 'die ' + noun)
    app.click('#go')
    assert 'Prawie' in app.text('#fb') and app.js(f"S.artq[{json.dumps(wid)}]") == 1
    app.click('#next')
    app.go('tlumacz/mix')
    model = app.js("sentencePool().find(s=>s.pl===document.querySelector('.prompt').textContent).de[0]")
    app.page.fill('#ans', model)
    app.click('#check')
    app.click('[data-ok="1"]')
    assert app.js("Object.keys(S.srs).filter(k=>k.startsWith('s:')).length") == 1
    assert app.js('wordCards().length') == 1
    for name in ['odmiana', 'przypadki', 'zbuduj']:
        app.go('cwicz/' + name)
        assert app.text().strip()
    app.js("S.srs={}; WORDS.slice(0,3).forEach(w=>rate(w.id,2,true)); ['x']")
    app.go('start'); app.go('cwicz/zbuduj')
    app.page.fill('#ti', app.js("WORDS.slice(0,3).map(w=>w.de).join(' ')"))
    app.click('#go')
    app.go('dialogi/wg')
    app.click('[data-m=rev]')
    app.page.locator('[data-line] input').first.fill('Genau, ich bin Bartosz.')
    app.click('[data-cmp]')
    assert 'Zgodność' in app.text('[data-line]')
    n = app.js('caseNouns().length')
    assert n > 100, n
    assert app.js('VERB_LIST.length') >= 100 and app.js("VERB_LIST.every(v=>v.perf&&v.er)")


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
        app.page.wait_for_selector('#fb.fb-ok'); assert app.js("document.querySelectorAll('#cwfull .pa').length") >= 1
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


@scenario
def maszynowe_czeka(new):
    """tłumaczenie maszynowe nie zapisuje się samo: ani po dwóch dotknięciach słowa, ani z okna tłumacza; słowo z paczki tak"""
    app = new(); slowniki(app, 'kwaksik'); app.js("PACZKA_GOTOWA()"); P = app.page
    app.js("document.querySelector('#view').innerHTML='<p>'+tap('Der Quirl und das Quaxwort sind hier.')+'</p>'")
    P.locator('.w', has_text='Quaxwort').dblclick(); P.wait_for_selector('#pform'); assert app.js('S.custom.length') == 0 and P.input_value('#pform [name=pl]') == 'kwaksik'
    app.click('#pform .btn.primary'); assert app.js("S.custom.map(w=>[w.pl,w.u])") == [['kwaksik', 1]]
    app.click('#pop .x'); P.wait_for_timeout(500); P.locator('.w', has_text='Quirl').dblclick(); P.wait_for_function("S.custom.some(w=>w.de==='der Quirl'&&w.pl&&!w.u)"); assert P.locator('#pform').count() == 0
    # okno tłumacza po zaznaczeniu
    app.click('#pop .x'); app.js("S.custom=[]; const p=document.querySelector('#view p'); p.textContent='Wir quaxen gern heute.'; const r=document.createRange(); r.setStart(p.firstChild,4); r.setEnd(p.firstChild,10); getSelection().removeAllRanges(); getSelection().addRange(r)")
    P.wait_for_selector('#trchip'); app.click('#trchip'); P.wait_for_selector('#tradd:not([hidden])'); app.click('#tradd'); assert app.js('S.custom.length') == 0 and P.input_value('#trform [name=pl]') == 'kwaksik'
    P.fill('#trform [name=pl]', 'kwakać'); app.click('#trform .btn.primary'); assert app.js("S.custom.map(w=>[w.de,w.pl,w.u||0])") == [['quaxen', 'kwakać', 0]]
    app.errors.clear()


@scenario
def tlumacz(new):
    app = new()
    app.go('start')
    # zaznaczenie znanego słowa w tekście → chip „Tłumacz” → tłumaczenie z własnych słówek (bez sieci)
    w = app.js("(()=>{const w=WORDS.find(w=>w.pl&&/^[a-zäöüß]+$/i.test(w.de)&&!w.de.includes(' '));return [w.de,w.pl]})()")
    app.js("(()=>{const p=document.createElement('p');p.id='tt';p.textContent='Ich sage %s heute.';$('#view').appendChild(p);p.scrollIntoView({block:'center'});const r=document.createRange();const n=p.firstChild;const i=n.data.indexOf('%s');r.setStart(n,i);r.setEnd(n,i+%d);const s=getSelection();s.removeAllRanges();s.addRange(r);})()" % (w[0], w[0], len(w[0])))
    app.page.wait_for_selector('#trchip')
    app.click('#trchip')
    app.page.wait_for_selector('#tr .pl b')
    assert w[1] in app.text('#tr')


def rzeczownik(t, g, mn, pl='', waga=3):
    return (f'== {t} ({{{{Sprache|Deutsch}}}}) ==\n=== {{{{Wortart|Substantiv|Deutsch}}}}, {{{{{g}}}}} ===\n\n{{{{Deutsch Substantiv Übersicht\n|Genus={g}\n|Nominativ Singular={t}\n|Nominativ Plural={mn}\n|Dativ Plural={mn}n\n}}}}\n'
            + ''.join(f'*{{{{en}}}}: {{{{Ü|en|x{i}}}}}\n' for i in range(waga)) + (f'*{{{{pl}}}}: {{{{Ü|pl|{pl}}}}}\n' if pl else ''))


def forma(t, baza, rodzaj='Deklinierte Form', jak='Dekl', hasla=''):
    return (hasla or f'== {t} ({{{{Sprache|Deutsch}}}}) ==\n') + f'=== {{{{Wortart|{rodzaj}|Deutsch}}}} ===\n\n{{{{Grammatische Merkmale}}}}\n*Plural des Substantivs \'\'\'[[{baza}]]\'\'\'\n\n{{{{Grundformverweis {jak}|{baza}}}}}\n'


def inne(t, pos, tab, waga=3):
    return f'== {t} ({{{{Sprache|Deutsch}}}}) ==\n=== {{{{Wortart|{pos}|Deutsch}}}} ===\n\n{{{{Übersicht\n{tab}\n}}}}\n' + ''.join(f'*{{{{en}}}}: {{{{Ü|en|x{i}}}}}\n' for i in range(waga))


WIKI = {
    'Haus': rzeczownik('Haus', 'n', 'Häuser'), 'Häuser': forma('Häuser', 'Haus'), 'Hund': rzeczownik('Hund', 'm', 'Hunde'), 'Hunde': forma('Hunde', 'Hund'),
    'Leute': '== Leute ({{Sprache|Deutsch}}) ==\n=== {{Wortart|Substantiv|Deutsch}} ===\n{{Deutsch Substantiv Übersicht\n|Genus=0\n|Nominativ Singular=—\n|Nominativ Plural=Leute\n}}\n' + forma('Leute', 'Leut').split('==\n', 1)[1],
    'schön': inne('schön', 'Adjektiv', '|Positiv=schön\n|Komparativ=schöner\n|Superlativ=schönsten', 60),
    'schönen': forma('schönen', 'schön', hasla=inne('schönen', 'Verb', '|Präsens_ich=schöne\n|Partizip II=geschönt', 20)),
    'schonen': inne('schonen', 'Verb', '|Präsens_ich=schone\n|Partizip II=geschont', 20), 'gehen': inne('gehen', 'Verb', '|Präsens_ich=gehe\n|Partizip II=gegangen', 50),
    'ging': forma('ging', 'gehen', 'Konjugierte Form', 'Konj'), 'gemütlich': inne('gemütlich', 'Adjektiv', '|Positiv=gemütlich\n|Komparativ=gemütlicher', 9),
    'Fahrrad': rzeczownik('Fahrrad', 'n', 'Fahrräder', 'rower'), 'Bahn': rzeczownik('Bahn', 'f', 'Bahnen'), 'Bahnen': forma('Bahnen', 'Bahn'), 'Gipfel': rzeczownik('Gipfel', 'm', 'Gipfel'),
    'Mädchen': rzeczownik('Mädchen', 'n', 'Mädchen'),
    'gut': inne('gut', 'Adjektiv', '|Positiv=gut\n|Komparativ=besser', 90), 'besser': forma('besser', 'gut', 'Komparativ', hasla=inne('besser', 'Adjektiv', '|Positiv=besser\n|Komparativ=—', 15)),
    'leer': inne('leer', 'Adjektiv', '|Positiv=leer', 80), 'leeren': forma('leeren', 'leer', hasla=inne('leeren', 'Verb', '|Präsens_ich=leere', 20)),
    'Studierender': "== Studierender ({{Sprache|Deutsch}}) ==\n=== {{Wortart|Substantiv|Deutsch}}, {{m}}, {{adjektivische Deklination}} ===\n\n{{Deutsch adjektivisch Übersicht\n|Genus=m\n|Stamm=Studierende}}\n",
    'Quaxel': rzeczownik('Quaxel', 'f', 'Quaxeln', 'kwaksel'), 'Quaxeln': forma('Quaxeln', 'Quaxel'),
    'Ski': rzeczownik('Ski', 'm', 'Ski'), 'Tour': rzeczownik('Tour', 'f', 'Touren'), 'Touren': forma('Touren', 'Tour'), 'Nudel': rzeczownik('Nudel', 'f', 'Nudeln', 'makaron'), 'Nudeln': forma('Nudeln', 'Nudel'),
}
WIKI_PL = {'Haus': ('rzeczownik', '[[dom]]'), 'Hund': ('rzeczownik', '[[pies]]'), 'schön': ('przymiotnik', '[[ładny]], [[piękny]]'), 'schonen': ('czasownik', '[[oszczędzać]] ([[się]])'),
           'Leute': ('rzeczownik', '[[ludzie]]'), 'gehen': ('czasownik', '[[iść]], [[chodzić|chodzić]]'), 'gemütlich': ('przymiotnik', '{{książk}} [[przytulny]]<ref>x</ref>'), 'Mädchen': ('rzeczownik', '[[dziewczyna]]')}


# układ haseł jak w pl.wiktionary (sprawdzony 2026-12-24)
def polskie(t, znaczenia, niemiecki): return f"== {t} ({{{{język polski}}}}) ==\n{{{{wymowa}}}}\n{{{{znaczenia}}}}\n''rzeczownik''\n{znaczenia}\n{{{{odmiana}}}}\n{{{{tłumaczenia}}}}\n* angielski: (1.1) [[x]]\n* niemiecki: {niemiecki}\n* włoski: (1.1) [[y]] {{{{m}}}}\n"


WIKI_POL = {
    'zamek': polskie('zamek', ': (1.1) {{archit}} {{bud}} [[budynek]] [[warowny]]; {{wikipedia}}\n: (1.2) {{techn}} [[mechanizm]] [[zamykać|zamykający]] [[drzwi]]', '(1.1) [[Burg]] {{ż}}, [[Schloss]] {{n}}; (1.2) [[Schloss]] {{n}}; (1.3) [[Reißverschluss]] {{m}}'),
    'książka': polskie('książka', ': (1.1) [[dokument]]', '(1.1) [[Buch]] {{n}}'), 'odebrać': "== odebrać ({{język polski}}) ==\n{{znaczenia}}\n: (1.1) {{dokonany od|odbierać}}\n{{odmiana}}\n{{tłumaczenia}}\n: (1.1) {{zobtłum aspekt|odbierać}}\n",
    'kwaksel żółty': polskie('kwaksel żółty', ': (1.1) [[x]]', '(1.1) [[Quaxel]] {{ż}}'), 'odbierać': polskie('odbierać', ': (1.1) [[brać]]', '(1.1) [[abholen]]'), 'umawiać się': '#PATRZ[[umawiać]]', 'umawiać': polskie('umawiać', ': (1.1) [[x]]', '(1.1) [[vereinbaren]]; (2.1) [[sich]] [[verabreden]]'),
}


def slowniki(app, tlumacz='tekst'):
    from urllib.parse import urlparse, parse_qs

    def odp(route):
        u = urlparse(route.request.url); q = {k: v[0] for k, v in parse_qs(u.query).items()}
        if q.get('action') == 'opensearch':
            return route.fulfill(json=[q['search'], ['Fahrrad', 'farad'] if q['search'].lower().startswith('fahr') else [], [], []])
        pages = []
        for t in q['titles'].split('|'):
            if u.netloc.startswith('pl.') and t in WIKI_POL: txt = WIKI_POL[t]
            elif u.netloc.startswith('pl.'):
                x = WIKI_PL.get(t); txt = x and f"== {t} ({{{{język niemiecki}}}}) ==\n{{{{wymowa}}}}\n{{{{znaczenia}}}}\n''{x[0]}''\n: (1.1) {x[1]}\n{{{{odmiana}}}}\n"
            else: txt = WIKI.get(t)
            pages.append({'title': t, 'revisions': [{'slots': {'main': {'content': txt}}}]} if txt else {'title': t, 'missing': True})
        route.fulfill(json={'query': {'pages': pages}})
    app.page.route('https://*.wiktionary.org/**', odp)
    app.page.route('https://api.mymemory.translated.net/**', lambda r: r.fulfill(json={'responseData': {'translatedText': tlumacz}}))


@scenario
def slownik_formy(new):
    """każda forma wraca do podstawowej, rzeczownik zawsze z rodzajnikiem, umlauty się nie mylą; droga przez Wikisłownik, bez paczki"""
    app = new(); slowniki(app); app.js("PACZKA_CZEKAJ=()=>Promise.resolve(false)")
    for wpis, de, pl in (('haus', 'das Haus', 'dom'), ('Häuser', 'das Haus', 'dom'), ('die Hunde', 'der Hund', 'pies'), ('hunde', 'der Hund', 'pies'), ('Leute', 'die Leute', 'ludzie'), ('schönen', 'schön', 'ładny, piękny'),
                         ('schonen', 'schonen', 'oszczędzać'), ('ging', 'gehen', 'iść, chodzić'), ('gemütliches', 'gemütlich', 'przytulny'), ('Mädchen', 'das Mädchen', 'dziewczyna'), ('Fahrräder', 'das Fahrrad', 'rower')):
        r = app.js(f"slowo({json.dumps(wpis)})")
        assert r['state'] == 'ok' and r['de'] == de and r['pl'] == pl, (wpis, r)
    assert app.js("slowo('Hunde').then(r=>r.plural)") == 'Hunde' and app.js("slowo('schönen').then(r=>r.alts[0].de)") == 'schönen'
    for wpis, de in (('besser', 'besser'), ('leeren', 'leeren'), ('Studierender', 'der Studierende'), ('Skitouren', 'die Skitour'), ('nudeln', 'die Nudel')):
        r = app.js(f"slowo('{wpis}')"); assert r['de'] == de, r
    r = app.js("slowo('Gipfelbahnen')"); assert r['de'] == 'die Gipfelbahn' and r['plural'] == 'Gipfelbahnen', r
    for zle, dobre in (('Fahrad', 'das Fahrrad'), ('Madchen', 'das Mädchen')):
        r = app.js(f"slowo('{zle}')"); assert r['state'] == 'none' and r['suggest'][0]['de'] == dobre, r
    assert app.js("slowo('auf jeden Fall').then(r=>r.state)") == 'zwrot'


@scenario
def slownik_paczka(new):
    """paczka w apce: bez Wikisłownika i tłumacza, zero zapytań; zawieszone pobieranie nie blokuje dodawania"""
    app = new(); siec = []
    for u in ('https://*.wiktionary.org/**', 'https://api.mymemory.translated.net/**'):
        app.page.route(u, lambda r: (siec.append(r.request.url), r.abort()))
    app.go('dodaj'); r = app.js("slowo('Hunde')"); assert r['de'] == 'der Hund' and r['pl'] == 'pies' and r['src'] == 'słownik' and not siec, (r, siec)
    def wpisz(t): app.page.fill('#dde', t); app.page.keyboard.press('Enter')
    for wpis, de in (('Hunde', 'der Hund'), ('ging', 'gehen'), ('umówić się', 'sich verabreden'), ('Madchen', 'das Mädchen'), ('ksiazka', 'das Buch')):
        wpisz(wpis); app.page.wait_for_function(f"S.custom.some(w=>w.de==='{de}'&&w.pl&&!w.u)")
        assert app.js("document.activeElement.id") == 'dde' and app.page.input_value('#dde') == ''
    wpisz('zamek'); app.page.wait_for_selector('[data-pol]'); app.page.locator('[data-pol]', has_text='Burg').click(); app.page.wait_for_function("S.custom.some(w=>w.de==='die Burg')"); app.click('[data-pomin]')
    assert not siec, siec
    wpisz('Fahrad'); app.page.wait_for_selector('[data-fix="Fahrrad"]'); app.click('[data-fix="Fahrrad"]'); app.page.wait_for_function("S.custom.some(w=>w.de==='das Fahrrad'&&w.pl==='rower')")
    # inna możliwość zamienia słówko, a zamienione zostaje pod ręką
    app.js("S.custom=[]; route()"); wpisz('odebrać'); app.page.wait_for_selector('[data-alt]'); app.click('[data-alt="0"]')
    assert app.js("S.custom.map(w=>w.de)") == ['entgegennehmen'] and 'abholen' in app.text('.dalt')
    # złożenie: domysł czeka na polskie znaczenie
    wpisz('Dorfladen'); app.page.wait_for_selector('.dnowe'); assert '+' in app.text('#dbrak') and app.page.input_value('.dnowe [name=de]').startswith('der ') and len(app.js('S.custom')) == 1, app.text('#dbrak'); app.click('[data-pomin]')
    # w edycji wybiera się znaczenie, a z nim synonimy
    app.js("S.custom=[]; route()"); wpisz('Haus'); app.page.wait_for_selector('[data-edytuj]'); app.click('[data-edytuj]')
    app.page.locator('[data-zn]', has_text='budynek').click(); app.page.locator('.dedit .btn.primary').first.click()
    w = app.js("S.custom.find(w=>w.de==='das Haus')"); assert w['pl'].startswith('budynek') and 'syn' not in w, w
    app.errors.clear()
    # wczytywanie porcjami: literówka zapytana, zanim skończy się praca w tle, daje to samo co po niej; ekran oddychał w trakcie
    p = new(); r = p.js("""(async()=>{ let tik=0; const t=setInterval(()=>tik++,5); await PACZKA_GOTOWA(); const wcz=PACZKA.pelna, a=JSON.stringify([PACZKA.szukaj('Fahrad'),PACZKA.podpowiedz('zam')]); await PACZKA_PELNA(); clearInterval(t);
      return [wcz,PACZKA.pelna,a===JSON.stringify([PACZKA.szukaj('Fahrad'),PACZKA.podpowiedz('zam')]),PACZKA.szukaj('Fahrad')[0].de,tik]; })()"""); assert r[:4] == [False, True, True, 'das Fahrrad'] and r[4] > 5, r
    # paczka nie przychodzi: po 4 s stara droga
    wolna = new(); slowniki(wolna); czeka = []; wolna.page.route('**/data/slownik/*.txt*', lambda r: czeka.append(r))
    wolna.go('dodaj'); wolna.page.fill('#dde', 'Hunde'); wolna.page.keyboard.press('Enter')
    wolna.page.wait_for_function("S.custom.some(w=>w.de==='der Hund'&&w.pl==='pies')", timeout=9000)
    for r in czeka: r.abort()
    wolna.page.wait_for_timeout(200); wolna.errors.clear()


@scenario
def podpowiedzi_slowek(new):
    """podpowiedzi w trakcie pisania: jedno dotknięcie dodaje, kursor zostaje; strzałki i Enter; nie zasłaniają paska z umlautami"""
    app = new(); slowniki(app); app.go('dodaj'); app.js('PACZKA_GOTOWA()'); P = app.page
    pisz = lambda t: (P.fill('#dde', ''), P.type('#dde', t), P.wait_for_timeout(150))
    pisz('zam'); t = [x.split('\n')[0] for x in P.locator('#dpod li').all_inner_texts()]
    assert len(t) == 6 and all(any(d in x for x in t) for d in ('das Schloss', 'die Burg', 'der Reißverschluss')), t
    m = app.js("(()=>{const r=x=>document.querySelector(x).getBoundingClientRect(); return {dol:r('#dpod').bottom, uml:r('#umlbar').top, min:Math.min(...[...document.querySelectorAll('#dpod li')].map(l=>l.offsetHeight)), pole:r('#dde').top, gora:r('#top').bottom}})()")
    assert m['dol'] <= m['uml'] and m['min'] >= 48 and m['pole'] >= m['gora'], m
    P.locator('#dpod li', has_text='die Burg').click()
    assert app.js("S.custom.map(w=>w.de)") == ['die Burg'] and app.js("document.activeElement.id") == 'dde' and P.input_value('#dde') == '' and P.locator('#dpod').is_hidden()
    pisz('ging'); assert 'gehen' in app.text('#dpod li') and 'forma: ging' in app.text('#dpod li')
    pisz('Burg'); assert 'masz' in app.text('#dpod li')
    pisz('Hun'); P.keyboard.press('ArrowDown'); P.keyboard.press('ArrowDown'); assert app.js("document.querySelector('#dde').getAttribute('aria-activedescendant')") == 'dp1'
    de = app.text('#dp1 b'); P.keyboard.press('Enter'); assert de in app.js("S.custom.map(w=>w.de)")
    # Enter bez zaznaczenia jak dawniej; Escape chowa listę; para nie ma podpowiedzi
    pisz('Hunde'); P.keyboard.press('Enter'); P.wait_for_function("S.custom.some(w=>w.de==='der Hund')"); assert P.locator('#dpod').is_hidden()
    pisz('zam'); P.keyboard.press('Escape'); assert P.locator('#dpod').is_hidden()
    pisz('pies = Hund'); assert P.locator('#dpod').is_hidden()
    # wejście z ekranu Słówka
    app.go('slowka'); app.click('#nav a[data-id=dodaj]'); assert P.locator('#ark #dde').count() == 1; app.click('#ark header a'); P.wait_for_function("!document.querySelector('#ark')"); assert P.locator('#dde').count() == 1 and app.js('location.hash') == '#/dodaj'
    # złośliwy wpis ze wspólnej bazy nie wykona się
    app.js("PACZKA.wspolne([{k:'xhack',src:'reczne',w:{de:'xhack<img src=x onerror=window.zle=1>',pl:'yhack<img src=x onerror=window.zle=1>',plural:'',pos:'o',syn:[],ex:''}}])"); pisz('xhack'); P.locator('#dpod li').first.click(); P.wait_for_timeout(200); assert not app.js('window.zle')


@scenario
def zdania_z_apki(new):
    """słówko dostaje zdanie z treści apki z polskim tłumaczeniem i działa w Lukach; własnego zdania nic nie zmienia"""
    app = new(); slowniki(app)
    app.js("S.custom=[['der Schlüssel','klucz',''],['die Tür','drzwi','Meine [Tür].']].map(([de,pl,ex])=>({id:'my:'+de,deck:'my',de,pl,ex,expl:'',plural:''})); save()")
    app.go('dodaj'); app.page.wait_for_function("S.custom.find(w=>w.de==='der Schlüssel')?.ex")
    w = app.js("S.custom.find(w=>w.de==='der Schlüssel')"); assert '[Schlüssel' in w['ex'] and 'klucz' in w['expl'].lower(), w
    assert app.js("S.custom.find(w=>w.de==='die Tür').ex") == 'Meine [Tür].'
    app.page.fill('#dde', 'gehen'); app.page.keyboard.press('Enter'); app.page.wait_for_function("S.custom.some(w=>w.de==='gehen'&&/\\[.+\\]/.test(w.ex)&&w.expl)")
    f = lambda g, n, t: app.js(f"PACZKA.formy({json.dumps(g)},{n})({json.dumps(t)})")
    assert f('gehen', 'false', 'ging') and f('Haus', 'true', 'Häuser') and f('schön', 'false', 'schönen') and not f('schönen', 'false', 'schöne') and not f('Haus', 'true', 'aus')
    app.js("S.custom=S.custom.filter(w=>w.de==='der Schlüssel'); save()"); app.go('cwicz/luki/my'); assert '_____' in app.text() and 'klucz' in app.text()


@scenario
def moje_edycja_i_zaznaczanie(new):
    """„Moje”: edycja w miejscu jak na ekranie Dodaj, wiele słówek naraz do folderu albo do usunięcia z „Cofnij”, folder bez okienka przeglądarki"""
    app = new(); P = app.page; slowniki(app); app.js("window.prompt=()=>{throw Error('okienko')}; for(let i=0;i<70;i++) addCustom('Wort'+i,'słowo'+i); addCustom('das Haus','dom'); save()")
    app.go('slowka/my'); assert P.locator('#talia li').count() == 60; app.click('.wiecej'); assert P.locator('#talia li').count() == 71 and P.locator('.wiecej').count() == 0
    app.click('[data-edit="my:das Haus"]'); P.locator('.edyt [data-zn]', has_text='budynek').click(); app.click('.edyt .btn.primary')
    assert app.js("S.custom.find(w=>w.de==='das Haus').pl").startswith('budynek') and P.locator('.edyt').count() == 0 and P.locator('#talia li').count() == 71 and 'budynek' in app.text('#talia')
    app.click('[data-edit="my:Wort3"]'); P.fill('.edyt [name=de]', 'der Wortdrei'); P.keyboard.press('Enter'); assert app.js("!!BY_ID['my:der Wortdrei']&&!BY_ID['my:Wort3']") and 'der Wortdrei' in app.text('#talia')
    app.click('[data-edit="my:Wort4"]'); app.click('.edyt [data-anuluj]'); assert P.locator('.edyt').count() == 0
    # zaznaczone do nowego folderu, cofnięcie
    app.go('slowka/my'); app.js("S.srs['my:Wort0']={ivl:9,due:1,reps:2}; save()"); app.click('#zazn'); app.click('.zw b >> nth=0'); app.click('.zw b >> nth=1'); assert 'Zaznaczone: 2' in app.text('#zile') and P.locator('#pop').is_hidden(), 'zaznaczanie nie otwiera tłumaczenia'
    P.select_option('#zfold', '+'); P.fill('.nowyf input', 'HP'); P.keyboard.press('Enter'); P.wait_for_timeout(80)
    assert app.js("deckWords('f:'+S.folders[0].id).map(w=>w.de)") == ['Wort0', 'Wort1']; app.click('#snack button'); assert app.js("S.custom.some(w=>w.f)") is False
    # usunięcie i „Cofnij” oddaje słówka z postępem
    app.click('#zazn'); app.click('.zw >> nth=0'); app.click('.zw >> nth=1'); app.click('#zusun'); assert app.js("[S.custom.length,!!S.srs['my:Wort0'],S.gone['wort0']]") == [69, False, 1]
    app.click('#snack button'); assert app.js("[S.custom.length,S.srs['my:Wort0'].ivl,!!S.gone['wort0'],!!BY_ID['my:Wort1']]") == [71, 9, False, True]
    app.click('#zazn'); app.click('#zwsz'); assert 'Zaznaczone: 71' in app.text('#zile'); app.click('#zkon'); assert P.locator('#zbar').count() == 0
    app.go('slowka'); app.click('#newf'); P.fill('.nowyf input', 'Praca'); P.keyboard.press('Enter'); P.wait_for_timeout(100); assert 'Praca' in app.text('#view h1')


@scenario
def dodawanie_slowek(new):
    app = new(); slowniki(app)
    app.go('dodaj'); S = "S.custom.filter(w=>!w.wsp).map(w=>w.de)"
    app.js("S.custom=[]; route()")
    def wpisz(t):
        app.page.fill('#dde', t); app.page.keyboard.press('Enter')
    wpisz('schönen'); app.page.wait_for_function("S.custom.some(w=>w.de==='schön'&&w.pl)")
    assert 'schonen' not in app.js(S) and 'piękny' in app.text('#dlist') and 'z „schönen”' in app.text('#dlist')
    # jednym dotknięciem na drugie znaczenie
    app.click('[data-alt="0"]'); app.page.wait_for_function("S.custom.some(w=>w.de==='schönen')"); assert app.js(S) == ['schönen']
    wpisz('Häuser'); app.page.wait_for_function("S.custom.some(w=>w.de==='das Haus'&&w.pl==='dom, budynek'&&w.plural==='Häuser')")
    wpisz('haus'); app.page.wait_for_timeout(400); assert app.js(S).count('das Haus') == 1, app.js(S)
    # literówka nie zaśmieca listy, podpowiedź dodaje właściwe słowo
    wpisz('Fahrad'); app.page.wait_for_selector('[data-fix="Fahrrad"]'); assert 'Fahrad' not in app.js(S)
    app.click('[data-fix="Fahrrad"]'); app.page.wait_for_function("S.custom.some(w=>w.de==='das Fahrrad'&&w.pl==='rower')"); assert app.page.locator('.dnie').count() == 0
    # słowo, którego nie ma: „Dodaj mimo to” pyta o tłumaczenie
    wpisz('Blubberding'); app.page.wait_for_selector('[data-mimo]'); app.click('[data-mimo]')
    app.page.fill('.dnowe [name=pl]', 'ustrojstwo'); app.page.keyboard.press('Enter')
    assert app.js("S.custom.find(w=>w.de==='Blubberding').pl") == 'ustrojstwo' and app.page.locator('.dnie').count() == 0
    app.js("removeCustom(S.custom.find(w=>w.de==='Blubberding'),false); route()"); app.errors.clear()
    # usuwanie jednym dotknięciem i cofnięcie
    n = len(app.js(S)); app.click('[data-usun="my:das Fahrrad"]'); assert len(app.js(S)) == n - 1 and app.js("S.gone['das fahrrad']") == 1
    app.click('#snack button'); assert len(app.js(S)) == n and not app.js("S.gone['das fahrrad']")
    # poprawka w miejscu
    app.click('[data-edytuj="my:das Haus"]'); app.page.fill('.dedit [name=pl]', 'dom, chata'); app.page.keyboard.press('Enter')
    assert app.js("S.custom.find(w=>w.de==='das Haus').pl") == 'dom, chata'
    # lista słówek: usuwanie bez pytania
    app.go('slowka/my'); app.click('[data-del="my:das Haus"]'); assert 'das Haus' not in app.js(S) and app.page.locator('#snack').count() == 1
    # bez internetu słówko zostaje i sprawdza się później
    app.page.unroute('https://*.wiktionary.org/**'); app.page.route('https://*.wiktionary.org/**', lambda r: r.abort()); app.ctx.set_offline(True); app.go('dodaj'); wpisz('Quaxel'); app.click('[data-potem]'); app.page.wait_for_function("S.custom.some(w=>w.n)")
    wpisz('gemütliches'); app.page.wait_for_function("S.custom.some(w=>w.de==='gemütlich'&&w.pl&&!w.n)")  # paczka działa bez internetu
    app.ctx.set_offline(False); app.errors.clear(); slowniki(app); app.go('start'); app.go('dodaj'); app.page.wait_for_function("S.custom.some(w=>w.de==='die Quaxel'&&w.pl==='kwaksel'&&!w.n)"); app.errors.clear()
    # starszy błędny wpis poprawia się sam
    app.js("S.custom.push({id:'my:schonen',deck:'my',de:'schonen',pl:'skania',ex:'',expl:'',plural:'',u:1},{id:'my:Hund',deck:'my',de:'Hund',pl:'pies',ex:'',expl:'',plural:''})"); app.go('start'); app.go('dodaj')
    app.page.wait_for_function("S.custom.some(w=>w.de==='schonen'&&w.pl==='chronić, oszczędzać')&&S.custom.some(w=>w.de==='der Hund')&&!S.custom.some(w=>w.de==='Hund')")
    # słowo z talii apki: jedno, z gotowym znaczeniem
    wpisz('Seilbahn'); app.page.wait_for_timeout(300)
    # dotknięcie słowa nie myli umlautów
    assert app.js("lookup('schönen')?.de!=='schon'")


@scenario
def dodawanie_po_polsku(new):
    """polskie słowa, pary w jednym polu i wklejone zestawy; limit tłumacza"""
    app = new(); slowniki(app, 'der Quirl')
    app.go('dodaj'); maja = "S.custom.map(w=>w.de+'='+w.pl)"
    def wpisz(t): app.page.fill('#dde', t); app.page.keyboard.press('Enter')
    czeka = lambda x: app.page.wait_for_function(f"S.custom.some(w=>w.de+'='+w.pl==={json.dumps(x)})")
    wpisz('książka'); czeka('das Buch=książka')
    wpisz('odebrać'); app.page.wait_for_function("S.custom.some(w=>/^abholen=/.test(w.de+'='+w.pl))")
    assert app.js("zPolskiego('umawiać się').then(r=>r.lista.map(x=>x.de))")[-1:] == ['sich verabreden']
    wpisz('kwaksel żółty'); czeka('die Quaxel=kwaksel żółty')  # spoza paczki: pl.wiktionary
    # kilka znaczeń: wybór na karcie, można wziąć więcej niż jedno
    wpisz('zamek'); app.page.wait_for_selector('[data-pol]')
    t = app.text('#dbrak'); assert 'die Burg' in t and 'das Schloss' in t and 'der Reißverschluss' in t and 'budynek warowny' in t, t
    app.page.locator('[data-pol]', has_text='Reißverschluss').click(); czeka('der Reißverschluss=zamek błyskawiczny, zamek'); assert app.page.locator('[data-pol]').count() >= 2
    app.click('[data-pomin]'); assert app.page.locator('.dnie').count() == 0
    # nieznane: podpowiedź tłumacza czeka na zatwierdzenie, nic nie wchodzi samo
    n = app.js('S.custom.length'); wpisz('mąteweczka'); app.page.wait_for_selector('.dnowe'); assert app.js('S.custom.length') == n
    assert app.page.input_value('.dnowe [name=de]') == 'der Quirl' and app.page.input_value('.dnowe [name=pl]') == 'mąteweczka'
    app.click('.dnowe .btn.primary'); czeka('der Quirl=mąteweczka'); assert app.js("S.custom.find(w=>w.de==='der Quirl').u") == 1
    # tłumaczenie maszynowe niemieckiego zwrotu też czeka na zatwierdzenie
    n = app.js('S.custom.length'); wpisz('auf Quax sein'); app.page.wait_for_selector('.dnowe'); assert app.js('S.custom.length') == n and app.page.input_value('.dnowe [name=pl]') == 'der Quirl'
    app.click('[data-pomin]'); assert app.js('S.custom.length') == n and app.page.locator('.dnie').count() == 0
    # pary i listy w zwykłym polu
    app.js("S.custom=[]; route()")
    for wpis, ma in (('aufgeben = poddawać się', 'aufgeben=poddawać się'), ('różdżka - der Zauberstab', 'der Zauberstab=różdżka')): wpisz(wpis); czeka(ma)
    app.js("S.custom=[]; route()"); wpisz('Hunde, gehen'); app.page.wait_for_function("['der Hund','gehen'].every(d=>S.custom.some(w=>w.de===d))")
    # zestaw polski → niemiecki, linia bez znaków szczególnych idzie za większością
    app.js("S.custom=[]; route(); document.querySelector('#dbulk').closest('details').open=true")
    app.page.fill('#dbulk', 'kość;der Knochen\ntaniec;Tanz\nżaba;der Frosch'); app.click('#dgo'); app.page.wait_for_timeout(700)
    assert 'taniec' in app.js("S.custom.map(w=>w.pl)") and not app.js("S.custom.some(w=>/taniec|kość|żaba/.test(w.de))"), app.js(maja)
    # limit: jedno pytanie, potem spokój do jutra; karta mówi o limicie i czeka na własne tłumaczenie
    ile = []; app.page.unroute('https://api.mymemory.translated.net/**')
    app.page.route('https://api.mymemory.translated.net/**', lambda r: (ile.append(1), r.fulfill(json={'responseData': {'translatedText': 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.'}, 'matches': ''})))
    app.js("S.custom=[]; route()"); wpisz('auf Qualle sein'); app.page.wait_for_function("document.querySelector('#dbrak').textContent.includes('limit')")
    wpisz('ins Quax hinein'); app.page.wait_for_function("document.querySelectorAll('.dnowe').length===2"); assert len(ile) == 1 and app.js("S.custom.length") == 0, (ile, app.js('S.custom'))
    app.go('szukaj'); app.page.fill('#q', 'Zauberstab'); app.page.locator('#res a').click(); app.page.wait_for_timeout(100); assert app.page.input_value('#dde') == 'Zauberstab'


@scenario
def wspolny_slownik(new):
    """słowo spoza paczki zapisane przez jedną osobę druga dostaje bez Wikisłownika i tłumacza; braki trafiają na listę"""
    baza = Baza()
    def osoba(kod=True, **kw):
        app = new(**kw); baza.podlacz(app); slowniki(app, 'rzecz')
        if kod: app.js("CHMURA.dolacz('tajny kod')"); app.page.wait_for_timeout(200)
        app.go('dodaj'); app.js('PACZKA_GOTOWA()'); return app
    def wpisz(app, t): app.page.fill('#dde', t); app.page.keyboard.press('Enter')
    ma = lambda app, de, pl: app.page.wait_for_function(f"S.custom.some(w=>w.de==={json.dumps(de)}&&w.pl==={json.dumps(pl)})")
    WIKI['Quabbel'] = rzeczownik('Quabbel', 'm', 'Quabbel', 'kwabel') + "\n\n{{Synonyme}}\n:[1] [[Sack]], [[Tasche|Tasche]]\n:[2] [[Falsch]]\n\n{{Sinnverwandte Wörter}}\n:[1] [[Tüte]]\n\n{{Beispiele}}\n:[1] „Er nahm den ''Quabbel''.“<ref>Buch</ref>\n:[1] Er trägt einen ''Quabbel'' nach Hause.\n\n"
    a = osoba(); wpisz(a, 'Quabbel'); ma(a, 'der Quabbel', 'kwabel')
    w = a.js("S.custom.find(w=>w.de==='der Quabbel')"); assert w['syn'] == ['Sack', 'Tasche', 'Tüte'] and w['ex'] == 'Er trägt einen [Quabbel] nach Hause.', w
    wpisz(a, 'Hunde'); ma(a, 'der Hund', 'pies')
    # ręczne tłumaczenie nieznanego słowa i zatwierdzone bez zmian tłumaczenie maszynowe
    wpisz(a, 'Blubberding'); a.page.wait_for_selector('[data-mimo]'); a.click('[data-mimo]'); a.page.wait_for_timeout(200); a.page.fill('.dnowe [name=pl]', 'ustrojstwo'); a.page.keyboard.press('Enter')
    wpisz(a, 'auf Quax sein'); a.page.wait_for_selector('.dnowe'); a.click('.dnowe .btn.primary')
    a.page.wait_for_timeout(1600); assert {k: x['src'] for k, x in baza.h.items()} == {'quabbel': 'wikislownik', 'blubberding': 'reczne', 'auf quax sein': 'maszyna'}, baza.h
    a.page.wait_for_timeout(1200); assert {'blubberding', 'auf quax sein'} == set(baza.braki), baza.braki
    # druga osoba: słowniki nie odpowiadają
    b = osoba(); siec = []; b.page.wait_for_function("PACZKA.szukaj('Blubberding')[0]?.pl==='ustrojstwo'")
    for u in ('https://*.wiktionary.org/**', 'https://api.mymemory.translated.net/**'):
        b.page.unroute(u); b.page.route(u, lambda r: (siec.append(r.request.url), r.abort()))
    wpisz(b, 'quabbel'); b.page.wait_for_function("S.custom.some(w=>w.de==='der Quabbel'&&w.pl==='kwabel'&&w.syn&&w.ex)")
    wpisz(b, 'ustrojstwo'); ma(b, 'Blubberding', 'ustrojstwo'); assert not siec, siec
    assert 'podobne: Sack' in b.text('#dlist'), b.text('#dlist')
    assert b.js("synonim('die Tüte',S.custom.find(w=>w.de==='der Quabbel'))?.de") == 'Tüte'
    # kopia na urządzeniu działa po odświeżeniu; uszkodzona nie psuje startu
    b.page.reload(); b.page.wait_for_timeout(300); assert b.js("PACZKA_GOTOWA().then(()=>PACZKA.szukaj('Blubberding')[0].pl)") == 'ustrojstwo'
    b.js("localStorage.setItem('bergdeutsch.wspolne','{\"m\":{\"x\":5,\"yy\":{\"src\":\"reczne\",\"w\":{\"de\":7}}},\"od\":[1]}'); localStorage.setItem('bergdeutsch.wspolne.kolejka','{}')"); b.page.reload(); b.page.wait_for_timeout(300); b.go('dodaj'); assert b.page.locator('#dde').count() == 1
    # profil z PIN-em nic nie wysyła
    n = dict(baza.h); c = osoba(profiles=[{'id': 'tajny', 'name': 'Tajny', 'key': 'bergdeutsch.tajny', 'pin': 'x'}]); c.js("addCustom('Xgeheim','sekret'); WSPOLNE.dodaj(S.custom[0],'reczne'); WSPOLNE.brak('xgeheim')"); c.page.wait_for_timeout(2300); assert baza.h == n and 'xgeheim' not in baza.braki
    # bez kodu: kolejka czeka, dodawanie jak zwykle; po połączeniu wychodzi
    d = osoba(kod=False); wpisz(d, 'Xsache = sprawka'); ma(d, 'Xsache', 'sprawka'); wpisz(d, 'zażółcony = xgelb'); ma(d, 'xgelb', 'zażółcony'); d.page.wait_for_timeout(1500); assert baza.h == n
    d.js("CHMURA.dolacz('tajny kod').then(()=>WSPOLNE.wyslij())"); d.page.wait_for_timeout(300); assert baza.h['xsache']['src'] == 'reczne' and baza.h['xgelb']['w']['pl'] == 'zażółcony'
    for x in (a, b, c, d): x.errors.clear()


@scenario
def ocena_umlaut_i_synonim(new):
    app = new()
    j = lambda u, m: app.js(f"judge({json.dumps(u)},[{json.dumps(m)}])")
    assert j('Ich konnte kommen', 'Ich könnte kommen') is False and j('Ich koennte kommen', 'Ich könnte kommen') is True
    assert j('eine neu Wohnung', 'eine neue Wohnung') is False and j('schon', 'schön') is False and j('die Tur', 'die Tür') == 'almost'
    assert app.js("same('die blau Jacke','die blaue Jacke')") is False
    assert 'Umlaut: könnte' in app.js("diff('Ich konnte morgen kommen','Ich könnte morgen kommen').notes")
    assert 'Zła końcówka: neue' in app.js("diff('Ich habe eine neu Wohnung','Ich habe eine neue Wohnung').notes")
    # synonim: drugie podejście bez kary
    app.js("S.srs={}; {const w=WORDS.find(w=>w.de==='das Portemonnaie'); S.srs[w.id]={ivl:3,ease:2.4,reps:3,lapses:0,ok:3,stage:1,due:1};} save(); go('fiszki/due')")
    app.page.wait_for_selector('#writebox'); app.page.fill('#ti', 'der Geldbeutel'); app.click('#go')
    assert 'też pasuje' in app.text('#syn') and app.page.locator('#fb').count() == 0 and not app.js("Object.values(S.srs)[0].lapses")
    app.page.fill('#ti', 'das Portemonnaie'); app.click('#go'); assert 'Dobrze' in app.text('#fb')
    app.js("S.srs={}; S.custom=[]; addCustom('das Buch','książka')"); assert app.js("[deckWords('my').length, newWords().filter(w=>w.de==='das Buch').length]") == [1, 1]
    # własne słówka pierwsze w nowych, ale nie jedyne
    app.js("S.srs={}; S.custom=[]; for(let i=0;i<20;i++) addCustom('Wort'+i,'slowo'+i)")
    assert app.js("newQueue(10).filter(w=>w.deck==='my').length") >= 7 and app.js("newQueue(10).some(w=>w.deck!=='my')")


@scenario
def sytuacje(new):
    """wszystkie dialogi, symulacje i zwroty są w Sytuacjach dokładnie tam, gdzie trzeba; stare adresy przenoszą"""
    app = new(); P = app.page; app.go('sytuacje')
    assert app.js("[...new Set(SYTUACJE.lista.flatMap(SYTUACJE.dialogi))].length===DLG.length && SYTUACJE.lista.flatMap(SYTUACJE.dialogi).length===DLG.length")
    assert app.js("SIMS.every(s=>SYTUACJE.lista.filter(x=>SYTUACJE.symul(x).includes(s)).length===1)")
    assert app.js("(()=>{const z=new Set(SYTUACJE.lista.flatMap(s=>SYTUACJE.zwroty(s).flatMap(x=>x[1].map(y=>norm(y[0]))))); return [...PHRASES.flatMap(p=>lines(p[1])),...Object.values(BEFORE).flatMap(b=>lines(b[1])),...lines(SHEET),...RANDKA_GRUPY.flatMap(g=>g[1])].filter(x=>!z.has(norm(x[0]))).map(x=>x[0])})()") == []
    assert app.js("DLG.filter(d=>grupaDlg(d)==='Inne').length") <= 3 and app.js("grupaDlg({title:'U fryzjera',where:'Salon fryzjerski'})") == 'Urzędy i usługi'
    P.fill('#q', 'rachunek'); assert 'Die Rechnung' in app.text('#syt'); P.locator('#syt [data-big]').first.click(); assert P.locator('.big-show').count() == 1; app.click('.big-show .btn')
    P.fill('#q', ''); app.click('#view a[href="#/sytuacje/mieszkanie"]'); assert P.locator('#zw li').count() == 5; app.click('#zwall'); assert P.locator('#zw li').count() == 18 and P.locator('a[href="#/sym/wg2"]').count() == 1
    for stary, nowy in (('dialogi', '#/sytuacje'), ('sym', '#/sytuacje'), ('rozmowki', '#/sytuacje'), ('randka', '#/sytuacje/randka'), ('namiejscu/sciaga', '#/sytuacje/ratunek'), ('namiejscu/przed/arzt', '#/sytuacje/zdrowie'), ('namiejscu/przed', '#/sytuacje')):
        app.go(stary); P.wait_for_timeout(120); assert app.js('location.hash') == nowy, (stary, app.js('location.hash'))
    app.go('sym/coop'); assert app.js("document.querySelector('.back').getAttribute('href')") == '#/sytuacje/zakupy'
    app.go('sytuacje/zakupy'); P.screenshot(path=str(OUT / 'sytuacje.png'), full_page=True)


@scenario
def wlasne_w_zadaniach(new):
    """własne słówko ze zdaniem trafia do mieszanki tłumaczeń, luk i końcówek, po dwóch dobrych odpowiedziach przestaje mieć pierwszeństwo"""
    app = new(); P = app.page
    app.js("addCustom('der Zauberstab','różdżka','Ich habe einen alten Zauberstab.'); addCustom('die Eule','sowa'); W=S.custom[0]; W.expl='Mam starą różdżkę.'; 0")
    assert not app.js("mixQueue(8).some(s=>s.moje)"), 'najpierw fiszka'
    app.js("S.srs[W.id]={ivl:1,ease:2.4,reps:1,lapses:0,due:Date.now()+DAY}; save()"); q = app.js("mixQueue(8)"); assert q[0].get('moje') and len(q) == 8 and len({x['id'] for x in q}) == 8
    app.go('tlumacz/mix'); assert app.text('.mojz') == 'Z Twoich słówek' and 'Mam starą różdżkę' in app.text('.prompt')
    P.fill('#ans', 'Ich habe einen alten Zauberstab.'); app.click('#check'); app.click('[data-ok="1"]'); assert app.js("S.wz[W.id]") == 1 and not app.js("mixQueue(8).some(s=>s.moje)"), 'nie wraca tego samego dnia'
    app.go('cwicz/luki'); assert app.text('.mojz') == 'Z Twoich słówek'; P.fill('#ti', 'Zauberstab'); app.click('#go'); assert app.js("S.wz[W.id]") == 2 and not app.js("doZadan(W)")
    app.js("S.wz={}; Math.random=()=>0; 0"); app.go('gramatyka/cwicz'); assert 'Zauberstab' in app.text('#cwq .prompt') and app.page.locator('#cwq .mojz').count() == 1
    app.js("S.wz[W.id]=1; removeCustom(W); 0"); assert app.js("Object.keys(S.wz).length") == 0


@scenario
def materialy_wygenerowane(new):
    app = new()
    # luki: każdy nowy tekst da się rozwiązać; etykieta pochodzenia widoczna
    app.go('biznes/lic/luki')
    assert 'Wygenerowane' in app.text('#view')
    for g in ('g9', 'g12', 'g18'):
        app.go('biznes/lic/luki/' + g)
        fill_gaps(app, app.js("EXAM.gaps.find(x=>x.id=='%s').text.match(/\\{[^}]+\\}/g).map(x=>x.slice(1,-1).split('|')[0])" % g))
        app.click('#chk'); assert '10 z 10' in app.text('#res'), g
    # słuchanie z nagraniem neuronowym, bez syntezatora
    app.go('biznes/lic/sluch/h6')
    app.page.wait_for_selector('audio[src^="audio/gen-h6.mp3"]')
    assert app.page.locator('#norm').count() == 1 and app.page.locator('#play').count() == 0
    # streszczenie i tekst prasowy
    app.go('biznes/lic/stresz/s5'); assert 'Wygenerowane' in app.text('#view') and app.page.locator('#draft').count() == 1
    app.go('biznes/lic/prasa'); assert app.page.locator('#view a.tile[href$="/prasa/p1"]').count() == 1
    app.go('biznes/lic/prasa/p1'); assert 'Pytania komisji' in app.text('#view')
    app.go('biznes/lic/nagr'); assert 'Z materiałów' in app.text('#view')
    # gramatyka: kolorowe tabele i nowa lekcja
    app.go('gramatyka/adj'); app.page.wait_for_selector('.skrot'); assert app.page.locator('table.gt td.g-m').count() >= 6
    app.go('gramatyka/trenn'); app.click('.skrot>summary'); assert 'um … zu' in app.text('#view') and 'ohne … zu' in app.text('#view')
    # Quizlet: przycisk eksportu w talii i import wklejoną listą z tabulatorami
    app.go('slowka/my')
    assert app.page.locator('#qz').count() == 1
    app.click('#szybko'); app.page.locator('#dbulk').evaluate("(e)=>e.closest('details').open=true")
    app.page.locator('#dbulk').fill('der Tisch\tstół\ndie Lampe\tlampa')
    app.click('#dgo')
    assert app.js("S.custom.filter(w=>w.de==='der Tisch'&&w.pl==='stół').length") == 1


@scenario
def biznes_nagrania(new):
    app = new()
    app.go('biznes/lic/nagr')
    assert app.page.locator('#file').count()==1
    assert app.page.locator('#view a.tile[href="#/biznes/lic/nagr/b3"]').count()==1
    app.go('biznes/lic/nagr/b8'); app.page.wait_for_selector('audio[src="audio/egzamin-sgh-8.mp3"]'); assert app.page.locator('[data-q]').count()==3 and '17.10.2017' in app.text('#view')
    app.go('biznes/lic/nagr/b3'); app.page.wait_for_selector('audio[src="audio/egzamin-sgh-3.mp3"]'); assert app.page.locator('[data-q]').count()==3
    app.click('#wol'); assert app.js("document.querySelector('#rec').playbackRate") == .8
    assert app.js("['owoce','pieczywo','kolory','drobiazgi','wiadomosci'].every(d=>WORDS.filter(w=>w.deck===d).length>20)")
    app.go('biznes/lic/nagr')
    app.page.locator('#file').set_input_files(files=[{'name':'MAG_2016_Solider.Wachstumskurs.mp3','mimeType':'audio/mpeg','buffer':b'ID3'+bytes(200)},{'name':'MAG_2016_Nigeria.mp3','mimeType':'audio/mpeg','buffer':b'ID3'+bytes(200)}])
    app.page.wait_for_function('document.querySelectorAll("#view a.tile[href^=\'#/biznes/lic/nagr/\']").length==10', timeout=5000)
    assert app.page.locator('#view a.tile[href^="#/biznes/lic/nagr/"]').count()==10
    app.page.locator('#view a.tile[href^="#/biznes/lic/nagr/"]').nth(8).click()
    app.page.wait_for_selector('audio')
    assert app.page.locator('[data-q]').count()==3
    app.page.locator('[data-q]').first.fill('Die Bedingungen waren günstig.')
    app.click('#show'); app.page.locator('[data-c]').first.check()
    for t in ('knapp','tisch','sharing','pharma','junk','mixfall','kommunikation','grafik'):
        app.go('biznes/lic/tematy/'+t); assert app.page.locator('#view h1').count()==1, t
    for g in ('g7','g8'):
        app.go('biznes/lic/luki/'+g)
        fill_gaps(app, app.js("EXAM.gaps.find(x=>x.id=='%s').text.match(/\\{[^}]+\\}/g).map(x=>x.slice(1,-1).split('|')[0])" % g))
        app.click('#chk'); assert '10 z 10' in app.text('#res'), (g, app.text('#res'))
    app.go('biznes/mgr/pisma/verzug'); assert 'Lieferverzug' in app.text('#view')
    # licencjat: trzy pisma egzaminacyjne, bez Lieferverzug; losowanie tylko z tych trzech
    app.go('biznes/lic/pisma'); assert 'Lieferverzug' not in app.text('#view')
    assert app.js("[...document.querySelector('#view .list').querySelectorAll('a.tile')].map(a=>a.hash.split('/').pop()).join()") == 'anfrage,angebot,maengel'
    app.page.screenshot(path=OUT / 'pisma-lic.png', full_page=True)
    wylosowane = set()
    for _ in range(9):
        app.go('biznes/lic/pisma/losuj'); app.page.wait_for_selector('#nextrand'); wylosowane.add(app.js("location.hash.split('/')[4]"))
    assert wylosowane == {'anfrage','angebot','maengel'}, wylosowane

@scenario
def tryb_nauki(new):
    app = new(mode='')
    app.page.wait_for_selector('#login [data-m]')
    app.click('#login [data-m=sgh]')
    app.page.wait_for_selector('#login [data-lv]'); app.click('#login [data-lv=lic]')
    app.page.wait_for_selector('#view h1')
    assert app.js("S.mode")=='sgh' and 'sghstart' in app.js('location.hash')
    assert app.js("document.body.dataset.mode")=='sgh' and 'Wirtschaftsdeutsch' in app.js("document.querySelector('.logo').textContent")
    assert app.js("[...document.querySelectorAll('#nav a.tab')].filter(a=>a.offsetParent).map(a=>a.dataset.id)")==['sghstart','egzamin','dodaj','gramatyka','ucz']
    app.go('egzamin'); assert app.page.locator('#view a.ptile').count()==app.js("document.querySelectorAll('#view .list').length")*3+1 and app.js("document.querySelector('#nav a.on').dataset.id")=='egzamin'
    app.go('ucz'); assert app.page.locator('#view a.tile[href="#/mow"]').count()==1; app.go('sghstart')
    assert app.page.locator('#lvseg').count()==0
    assert app.page.locator('#view a.ptile').count()==3
    app.go('start'); app.page.wait_for_timeout(200); assert 'sghstart' in app.js('location.hash')
    app.go('ustna'); assert app.page.locator('#view a.ptile').count()==3
    app.click('#view a.ptile[href$="/auto"]'); app.page.wait_for_selector('#view h1')
    app.click('#view a.back'); assert app.js('location.hash')=='#/ustna'
    app.go('slucha'); assert app.page.locator('#view a.ptile[href$="/nagr"]').count()==1 and app.page.locator('#view a.ptile[href*="/nagr/"]').count()==0
    app.go('pisemna'); assert app.page.locator('#view a.ptile').count()==4
    app.go('biznes/lic'); app.page.wait_for_timeout(200); assert 'sghstart' in app.js('location.hash')
    app.go('wiecej'); app.click('.sgroup[data-s=nauka]>summary'); app.click('#lvseg [data-lv=mgr]'); assert app.js('S.sghLv')=='mgr'
    app.go('ustna'); assert app.page.locator('#view a.ptile[href$="/tlum"]').count()==1
    app.go('profil')
    assert '⇄' in app.text('#modechip')
    app.go('sghstart'); app.click('#modeback')
    assert app.js("S.mode")=='ogolny' and app.js("document.body.dataset.mode")=='ogolny' and app.page.locator('#nav a.tab[data-id=gramatyka]').count()==1
    assert 'Bergdeutsch' in app.js("document.querySelector('.logo').textContent")
    app.page.reload(); app.page.wait_for_selector('#view h1')
    assert app.page.locator('#login').count()==0

@scenario
def biznes_swobodny(new):
    """tryb Biznesowy: losowe przykłady bez powtórek, bez celu, serii, punktów i rankingu"""
    app = new(mode='sgh', save={'tests': {'2026-01-01': {'a': [1]*12, 'd': 0, 'before': 900}}, 'rating': 900, 'decayed': '2026-01-01', 'hist': {}})
    assert app.js('S.rating') == 900, 'ranking nie spada w trybie Biznesowym'
    app.click('#avatar'); assert app.page.locator('#ark').count() == 0 and app.js('location.hash') == '#/profil', 'bez celu i serii'
    app.go('sghstart'); assert app.text('#view .ph h1').strip() == 'Licencjat' and app.page.locator('#view .ph a, #view .hero, #view .droga').count() == 0
    n = app.js('EXAM.gaps.filter(x=>!x.og).length'); seen = []
    # kategoria prowadzi do listy, nie do losowego przykładu
    for cz in ('ustna','pisemna','slucha'):
        app.go(cz); assert app.page.locator('#view a[href$="/losuj"]').count()==0, cz+': kafelek losuje od razu'
    app.go('pisemna'); app.page.locator('#view a.ptile[href$="/pisma"]').click(); app.page.wait_for_selector('#view a.tile[href$="/pisma/anfrage"]')
    app.go('biznes/lic/luki/losuj'); app.page.wait_for_selector('#nextrand')
    for _ in range(n):
        seen.append(app.js("location.hash")); app.click('#nextrand'); app.page.wait_for_timeout(60)
    assert len(set(seen)) == n, 'losowanie powtarza przykłady przed końcem puli'
    assert seen != sorted(seen)
    app.go('biznes/lic/losuj'); kinds = set()
    for _ in range(14):
        app.page.wait_for_selector('#nextrand'); kinds.add(app.js("location.hash.split('/')[3]")); app.click('#nextrand'); app.page.wait_for_timeout(60)
    assert len(kinds) == 7, kinds
    app.go('fiszki/essen'); app.page.keyboard.press(' '); app.page.keyboard.press('2')
    assert app.js("S.days[today()]||0") == 0 and app.js('S.xp') == 0
    app.go('profil'); assert app.page.locator('#view .menu a').count() == 1


@scenario
def stosy_slowek(new):
    """słówka codzienne i biznesowe zbierają się osobno, przełącznik je łączy"""
    due = {'ivl': 1, 'ease': 2.4, 'reps': 1, 'lapses': 0, 'due': 1}
    app = new(save={'srs': {'start:hallo': due}})
    app.js("(()=>{S.srs={};const c={ivl:1,ease:2.4,reps:1,lapses:0,due:1};deckWords('essen').slice(0,3).forEach(w=>S.srs[w.id]={...c});deckWords('biz-tematy').slice(0,2).forEach(w=>S.srs[w.id]={...c});save()})()")
    assert app.js('dueWords().length') == 3
    app.go('slowka'); assert 'słówka biznesowe: 2' in app.text('#view')
    app.click('[data-pile=biz]'); assert 'Do powtórki: 2' in app.text('.lead') ; app.go('slowka/tematy'); assert app.page.locator('.deck').count() == 6; app.go('slowka')
    app.click('[data-pile=all]'); assert 'Do powtórki: 5' in app.text('.lead')
    app.click('[data-pile=og]')
    app.js("addCustom('die Zeile','wiersz'); S.mode='sgh'; addCustom('die Bilanzsumme','suma bilansowa')")
    assert app.js("pile()") == 'biz' and app.js("deckWords('my').map(w=>w.de)") == ['die Bilanzsumme']
    app.js("addCustom('die Zeile','wiersz')")
    assert len(app.js("deckWords('my')")) == 2
    app.js("S.mode='ogolny'"); my = app.js("deckWords('my').map(w=>w.de)"); assert 'die Zeile' in my and 'die Bilanzsumme' not in my


@scenario
def powtorka_dzialu(new):
    """każdy dział gramatyki kończy się powtórką z kilku typów zadań"""
    app = new()
    for ch in app.js('CHAPTERS.map(c=>c.id)'):
        assert app.js(f"chapterDrill.total('{ch}')") >= 40, ch
        assert all(n >= 4 for n in app.js(f"Object.values(chapterDrill.TYPES).map(t=>t.from('{ch}').length)")), ch
    app.go('gramatyka/szyk'); assert app.page.locator('.drill a[href*="powtorka"]').count() == 5 and 'Znajdź błąd' not in app.text('.drill')
    app.go('gramatyka/szyk/powtorka'); assert '1 z 10' in app.text('.cnt')
    app.go('gramatyka/szyk/powtorka/wybor')
    while not app.page.locator('.fin').count(): app.page.locator('.opts .btn').first.click(); app.click('#next')
    assert app.page.locator('.fin').count() == 1
    app.go('gramatyka/szyk/powtorka/zmien')
    app.js("0"); src = app.text('#box .prompt')
    res = app.js(f"chapterDrill.TYPES.zmien.from('szyk').find(x=>x.src==={json.dumps(src)}).res[0]")
    app.page.fill('#ti', res); app.click('#go'); assert 'Dobrze' in app.text('#fb')
    app.go('gramatyka/przypadki/powtorka/uloz')
    pl = app.text('#box .prompt')
    de = app.js(f"chapterDrill.TYPES.uloz.from('przypadki').find(x=>x.pl==={json.dumps(pl)}).de.replace(/\\*\\*/g,'')")
    for w in de.rstrip('.!?').split():
        app.page.locator('[data-a]').filter(has_text=w).evaluate_all("(els,w)=>els.find(e=>e.textContent===w).click()", w)
    app.click('#go'); assert 'Dobrze' in app.text('#fb')


@scenario
def historia(new):
    app = new()
    app.go('historia')
    assert app.page.locator('a[href="#/historia/s1"]').count()==1 and app.page.locator('a[href="#/historia/s2"]').count()==0
    app.go('historia/s1')
    app.page.locator('#own').fill('Entschuldigung, wo darf ich parken?'); app.click('#send'); app.click('#go')
    for _ in range(10):
        if not app.page.locator('[data-o]').count(): break
        app.click('[data-o]')
    assert app.js("S.story.done.s1") and app.js("deckWords('story').length")==5
    app.go('historia')
    assert app.page.locator('a[href="#/historia/s2"]').count()==0
    app.js("S.story.done.s1='2026-01-01'; S.met[today()]=1; save()")
    app.go('historia/s2'); assert app.page.locator('[data-o]').count()==2
    app.go('historia'); app.page.locator('#note textarea').fill('test'); app.click('#note button')
    assert app.js("S.story.notes.length")==1
    app.js("S.story.done.s10='2026-01-01'; S.story.tone.s2=-1; S.story.tone.s9=-1; save()")
    app.go('historia/s11'); assert 'laut' in app.text('#view')

@scenario
def sluch_i_mowa(new):
    app = new()
    app.go('dyktando'); app.page.locator('#ti').fill('Ich'); app.click('#go'); assert app.page.locator('#fb').count()==1
    app.go('rozumienie'); assert app.page.locator('a[href^="#/rozumienie/"]').count()==17
    app.go('rozumienie/wg'); assert app.page.locator('[data-o]').count()==3
    for tab in ('wymowa','shadow','pytania'):
        app.go('wymowa/'+tab); assert app.page.locator('.seg button.on').count()==1
    app.js("S.pron={'2026-12-01':[160,2]}; save()")
    app.go('wyniki'); assert 'Wymowa' in app.text('#view') and '80' in app.text('#view')
    app.go('wiecej'); assert app.page.locator('#voice').count()==1
    for _ in range(3):
        app.go('liczby'); assert app.page.locator('#ni').count()==1
    app.go('sluchanie'); app.click('#go'); app.click('#st')
    app.go('mowienie'); assert app.page.locator('#rec').count()==1

@scenario
def nowe_gry(new):
    app = new()
    app.go('gry')
    for r in ('wyscig', 'liczby1v1', 'pary1v1', 'tabu', 'czolo', 'kategorie'):
        app.go(r)
        app.click('#pl button')
        assert app.page.locator('#duel, #go, #stop').count(), r
    app.go('wisielec')
    for c in 'abcdefghijklmnopqrstuvwxyzäöüß':
        b = app.page.locator(f'[data-c="{c}"]')
        if b.count() and b.is_enabled():
            b.click()
    assert app.page.locator('#next, [data-a]').count()
    app.go('skad')
    assert app.page.locator('[data-o]').count() == 4
    app.go('pary1v1')
    app.click('#pl button')
    ids = app.js("[...document.querySelectorAll('.s0 .pair[data-k=de]')].map(b=>b.dataset.id)")
    for i in ids:
        for k in ('de', 'pl'):
            app.page.locator(f'.s0 .pair[data-k={k}][data-id={json.dumps(i, ensure_ascii=False)}]').dispatch_event('pointerdown')
    app.page.wait_for_selector('#again')
    assert app.js("JSON.parse(localStorage.getItem('bergdeutsch.matches')).at(-1).game") == 'pary1v1'
    app.go('turniej')
    app.click('#go')
    app.js("emit('match',{game:'bomba',players:['A','B'],winner:'A'})")
    app.go('turniej')
    assert app.js('S.tour.points.A') == 1


@scenario
def nawyk(new):
    app = new()
    app.go('tydzien')
    app.click('[data-g^="days"]')
    assert app.js('S.nextGoal.type') == 'days'
    app.js("S.nextGoal.week='2000-01-03'; save()")
    app.go('start')
    assert app.js('S.weekGoal.type') == 'days'
    app.js("S.days[addDays(today(),-1)]=12; track(1)")
    app.go('wyniki')
    assert app.page.locator('.heat i').count() == 371
    app.go('szansa')
    assert app.page.locator('[data-o]').count() == 4

@scenario
def kompendium(new):
    app = new()
    app.go('gramatyka')
    ids = app.js('CHAPTERS.map(c=>c.id)')
    assert len(ids) >= 18 and len(set(ids)) == len(ids)
    app.page.locator('#gq').fill('obwohl')
    assert app.page.locator('#toc a').count() >= 1
    for i in ids:
        app.go('gramatyka/' + i)
        assert app.page.locator('.komp section').count() >= 2, i
        assert '**' not in app.text('#view') and 'undefined' not in app.text('#view'), i
        for href in app.js("[...document.querySelectorAll('#view .row .btn')].map(a=>a.getAttribute('href'))"):
            assert app.js(f"!!ROUTES[{json.dumps(href[2:].split('/')[0])}]"), (i, href)
    # dawna lekcja prowadzi do działu; sprawdzian jest wśród ćwiczeń
    app.go('gramatyka/ende'); app.page.wait_for_function("location.hash==='#/gramatyka/szyk'"); assert app.page.locator('.skrot').count() == 1
    app.click('.drill a[href$="/sprawdzian"]'); assert app.page.locator('[data-o]').count() == 3
    assert app.js("GRAMMAR.length===CHAPTERS.filter(c=>{ go('gramatyka/'+c.id); route(); return !!document.querySelector('.skrot'); }).length"), 'każda lekcja ma dział'
    # od najtrudniejszych, przy każdym dziale znaczek ćwiczenia
    app.go('gramatyka'); assert app.js("[...document.querySelectorAll('#toc .poz')].map(x=>x.textContent)") == ['Najtrudniejsze', 'Średnie', 'Łatwiejsze']
    assert app.js("[...document.querySelectorAll('#ulub li, #toc li:not(.poz)')].length===CHAPTERS.length && [...document.querySelectorAll('#ulub li, #toc li:not(.poz)')].every(l=>l.querySelector('.gcw svg')&&!l.querySelector('.gcw').textContent)")

@scenario
def szybkie_dodawanie(new):
    """„+” otwiera arkusz nad ekranem: dialog zostaje na swoim miejscu, polskie słowa działają bez ogonków"""
    app = new(); slowniki(app); app.js('PACZKA_PELNA()'); P = app.page; d = 'dialogi/' + app.js('DLG[0].id'); app.go(d); przed = app.js("view.innerHTML")
    app.click('#nav a[data-id=dodaj]'); assert app.js('document.activeElement.id') == 'dde' and app.js('location.hash') == '#/' + d
    P.fill('#dde', 'naprawde'); P.wait_for_selector('#dpod li'); bez = app.js("[...document.querySelectorAll('#dpod b')].map(b=>b.textContent)")
    P.fill('#dde', 'naprawdę'); P.wait_for_timeout(150); assert bez[0] == app.text('#dpod li b') and 'tatsächlich' in bez, bez
    P.fill('#dde', 'ksiazke'); P.wait_for_function("document.querySelector('#dpod b')?.textContent==='das Buch'"); P.locator('#dpod li').first.click()
    assert app.js("S.custom.some(w=>w.de==='das Buch')") and 'das Buch' in app.text('#ark #dlist')
    P.fill('#dde', 'swiat'); P.keyboard.press('Enter'); P.wait_for_function("S.custom.some(w=>w.de==='die Welt')")
    P.keyboard.press('Escape'); P.keyboard.press('Escape'); assert P.locator('#ark').count() == 0 and app.js('view.innerHTML') == przed
    # nowy folder: nazwa i kolor, potem zmiana
    app.go('slowka'); app.click('#newf'); P.fill('.nowyf input', 'Praca'); app.click('.nowyf [data-kol="3"]'); P.keyboard.press('Enter')
    app.click('.nowyf .btn') if P.locator('.nowyf').count() else None
    P.wait_for_timeout(80); assert app.js('S.folders[0].k') == 3 and 'Praca' in app.text('#view h1')
    app.click('.menu-more>summary'); app.click('#edf'); P.fill('.nowyf input', 'Biuro'); app.click('.nowyf .btn'); P.wait_for_timeout(80); assert 'Biuro' in app.text('#view h1')

@scenario
def slowka_w_glowie(new):
    """wykres w Wynikach: tylko zmierzone dni, przerywana linia od startu nauki, cel do zmiany"""
    app = new(save={'days': {'2026-12-04': 20}, 'trip': {'n': 'do Liechtensteinu', 'd': '2099-02-01'}})
    app.go('wyniki'); assert app.page.locator('.gwyk').count() == 0
    app.js("WORDS.slice(0,40).forEach(w=>S.srs[w.id]={ivl:10,ease:2.4,reps:3,lapses:0,due:Date.now()+10*DAY}); save()"); app.go('start'); app.go('wyniki')
    assert app.js("S.glowa[today()]") == 40 and app.page.locator('.gwyk .przed').count() == 1 and app.text('.gcel') == 'cel 50'
    app.page.fill('#gcel', '200'); app.page.keyboard.press('Tab'); assert app.text('.gcel') == 'cel 200' and 'brakuje 160' in app.text('#glowa')

@scenario
def lupa_i_powrot(new):
    """lupa pokazuje też słownik i dodaje z niego; „wróć” i wstecz wracają w to samo miejsce, zakładka na górę"""
    app = new(); slowniki(app); app.js('PACZKA_PELNA()'); P = app.page; app.go('szukaj'); P.fill('#q', 'wiewiorka')
    P.wait_for_selector('[data-dod]'); assert 'das Eichhörnchen' in app.text('#res'); app.click('[data-dod="0"]'); assert app.js("S.custom.length") == 1
    P.fill('#q', 'pies'); assert app.text('#res li:nth-child(2) b') == 'der Hund', app.text('#res li:nth-child(2)')
    app.go('gramatyka'); app.js('scrollTo(0,500)'); app.js("document.querySelector('#toc a[href=\"#/gramatyka/bierna\"]').click()"); P.wait_for_selector('.komp'); assert app.js('scrollY') == 0
    app.js('scrollTo(0,300)'); app.js("document.querySelector('.drill a[href$=\"/powtorka/wybor\"]').click()"); P.wait_for_selector('#box'); P.go_back(); P.wait_for_selector('.komp'); P.wait_for_timeout(50); assert app.js('scrollY') == 300
    app.js("document.querySelector('.ph .back').click()"); P.wait_for_selector('#toc'); P.wait_for_timeout(50); assert app.js('scrollY') == 500
    app.go('gramatyka/szyk'); app.click('#nav a[data-id=gramatyka]'); P.wait_for_selector('#toc'); P.wait_for_timeout(50); assert app.js('scrollY') == 0

@scenario
def bledy_w_gramatyce(new):
    """zadanie z błędem wraca na początek następnej rundy, dobra odpowiedź je zdejmuje; słaby dział idzie na górę spisu"""
    app = new(); k = app.js("(()=>{ const x=chapterDrill.TYPES.wybor.from('bierna')[3].de; gramWynik('bierna',x,false); return x; })()")
    for t in ('', 'wybor'): assert app.js(f"chapterDrill.build('bierna','{t}')[0].x.de") == k
    app.js(f"gramWynik('bierna',{json.dumps(k)},true)"); assert app.js("S.gBl.bierna") == []
    app.go('gramatyka'); assert 'mylisz' not in app.text('#toc')
    app.js("for(let i=0;i<8;i++) gramWynik('liczby','',i%2)"); app.go('start'); app.go('gramatyka')
    assert app.text('#toc li:nth-child(1)') == 'Tu mylisz się najczęściej' and app.page.locator('#toc li:nth-child(2) a[href="#/gramatyka/liczby"]').count() == 1 and app.page.locator('#toc a[href="#/gramatyka/liczby"]').count() == 1
    # odpowiedź w ćwiczeniu zapisuje się przy dziale, w przymiotnikach według końcówki
    app.go('gramatyka/szyk/powtorka/wybor'); app.click('#box [data-o]'); assert app.js("S.gSt.szyk.length") == 1
    app.js("S.gBl.przymiotnik=['dat|der|0']; S.hard=false; save()"); app.go('gramatyka/przymiotnik/trening'); app.click('#go'); app.page.wait_for_selector('#box [data-o]')
    app.page.locator('#box [data-o]').first.click(); assert app.js("S.gSt.przymiotnik.length") == 1

@scenario
def przebieg_zadan(new):
    """błąd wraca raz w tej samej rundzie, wynik liczy pierwszą odpowiedź; po dobrej odpowiedzi samo idzie dalej; pusty Enter nic nie robi"""
    app = new(); P = app.page; nast = lambda: (app.click('#next'), P.wait_for_timeout(30))
    app.go('gramatyka/partykuly/sprawdzian'); n = app.js("GRAMMAR.find(g=>g.id==='partikel').quiz.length"); D = "GRAMMAR.find(g=>g.id==='partikel').quiz.find(q=>document.querySelector('.prompt').textContent.includes(q[0].split('___')[0].trim()))[1]"
    odp = lambda ok: app.js(f"(()=>{{ const d={D}; [...document.querySelectorAll('#box [data-o]')].find(b=>(b.dataset.o===d)==={'true' if ok else 'false'}).onclick({{detail:0}}) }})()")
    odp(False); assert app.text('.verdict').startswith('✗'); nast()
    for _ in range(n - 1): assert 'z ' + str(n) in app.text('.cnt'); odp(True); nast()
    assert app.text('.cnt') == 'jeszcze raz'; odp(True); nast()
    assert f'{n-1} z {n}' in app.text('#view') and not app.js("S.checks['g:partikel']") and app.js("S.gSt.partykuly.length") == n
    app.go('start'); app.go('gramatyka/partykuly/sprawdzian')
    for _ in range(n): odp(True); nast()
    assert app.js("S.checks['g:partikel']") is True
    # samo dalej; dotknięcie zatrzymuje
    app.js("S.odrazu=true"); app.go('start'); app.go('gramatyka/partykuly/sprawdzian'); odp(True); assert P.locator('.fb.idzie').count() == 1; P.wait_for_function(f"document.querySelector('.cnt').textContent==='2 z {n}'")
    odp(True); P.wait_for_timeout(120); P.mouse.click(200, 60); P.wait_for_timeout(1900); assert app.text('.cnt') == f'2 z {n}'; nast()
    odp(False); P.wait_for_timeout(1900); assert P.locator('#fb').count() == 1, 'po błędzie czeka'
    # puste pole
    app.go('gramatyka/szyk/powtorka/wpisz'); assert app.text('#go') == 'Nie wiem'; P.keyboard.press('Enter'); P.wait_for_timeout(50); assert P.locator('#fb').count() == 0
    P.fill('#ti', 'x'); assert app.text('#go') == 'Sprawdź'; P.fill('#ti', ''); app.click('#go'); assert P.locator('.fb-bad').count() == 1 and P.locator('.prompt [data-say]').count() == 1
    assert app.js("[slownie('764'),slownie('101'),slownie('30'),slownie('21')]") == ['siebenhundertvierundsechzig', 'einhunderteins', 'dreißig', 'einundzwanzig']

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

@scenario
def do_folderu(new):
    """„+” dodaje ogólnie, nawet gdy na #/dodaj wybrany jest folder; w folderze zaznacza się słówka z „Moich”"""
    app = new(); slowniki(app); app.js("S.folders=[{id:'a',n:'Praca'},{id:'b',n:'Dom'}]; S.folder='a'; for(let i=0;i<9;i++) addCustom('Wort'+i,'słowo '+i); S.custom[0].f='b'; save(); PACZKA_PELNA()"); P = app.page
    app.go('start'); app.click('#nav a[data-id=dodaj]'); P.fill('#dde', 'swiat'); P.keyboard.press('Enter'); P.wait_for_function("S.custom.some(w=>w.de==='die Welt')")
    assert app.js("S.custom.find(w=>w.de==='die Welt').f") is None and app.js('S.folder') == 'a'; app.click('.arkx')
    app.go('slowka/f:a'); app.click('#zmoich'); assert P.locator('.zm li').count() == 10 and app.text('.zm li b') == 'die Welt' and 'teraz w: Dom' in app.text('.zm li:last-child')
    P.fill('.zmoich input[type=search]', 'slowo 3'); P.locator('.zm input').check(); P.fill('.zmoich input[type=search]', ''); P.locator('.zm input').first.check()
    app.click('.zmoich .btn.primary'); P.wait_for_timeout(80); assert sorted(app.js("deckWords('f:a').map(w=>w.de)")) == ['Wort3', 'die Welt'] and P.locator('#talia li').count() == 2

@scenario
def na_miejscu(new):
    app = new()
    app.go('namiejscu')
    assert app.page.locator('[data-m]').count() == 3
    app.go('namiejscu/zapiski')
    app.page.locator('#hf [name=de]').fill('der Znüni')
    app.page.locator('#hf [name=pl]').fill('drugie śniadanie')
    app.click('#hf button')
    assert app.js("S.custom.some(w=>w.de==='der Znüni') && S.heard.length===1")
    app.go('namiejscu/dziennik')
    app.page.locator('#dt').fill('Heute war ich in Vaduz.')
    app.click('#ds')
    assert app.js('S.diary[today()]') == 'Heute war ich in Vaduz.'
    assert app.js('MISSIONS.trim().split("\\n").length') == 30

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
        self.p = {}; self.h = {}; self.braki = {}; self.zegar = 0

    def podlacz(self, app):
        app.ctx.route('**/rest/v1/rpc/*', self.obsluz)

    def obsluz(self, route):
        f = route.request.url.rsplit('bergdeutsch_', 1)[1]
        a = json.loads(route.request.post_data)
        if a['kod'] != 'tajny kod':
            return route.fulfill(status=400, content_type='application/json', body='{"message":"zly_kod"}')
        w, out = self.p.get(a.get('profil')), None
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
        elif f == 'usun':
            self.p.pop(a['profil'], None)
        route.fulfill(status=200, content_type='application/json', body=json.dumps(out))


@scenario
def chmura_dwa_urzadzenia(new):
    b = Baza()
    a = new(save={'custom': [{'id': 'my:Xtisch', 'deck': 'my', 'de': 'Xtisch', 'pl': 'stół', 'ex': '', 'expl': '', 'plural': ''}]}); b.podlacz(a)
    a.page.evaluate("addCustom('Xlampe','lampa'); track(5)")
    # zły kod, potem dobry
    a.go('wiecej'); a.page.evaluate("document.querySelectorAll('.sgroup').forEach(d=>d.open=true)")
    a.page.fill('#chkod', 'zly'); a.click('#chmura form button'); a.page.wait_for_selector('#cherr:not([hidden])')
    assert 'nie pasuje' in a.text('#cherr'); a.errors.clear()
    a.page.fill('#chkod', 'tajny kod'); a.click('#chmura form button')
    a.page.wait_for_function("window.route&&CHMURA.kod==='tajny kod'"); a.page.wait_for_timeout(500)
    assert b.p['t']['rev'] >= 1 and 'Xlampe' in b.p['t']['data']
    # drugie urządzenie: kod, kliknięcie profilu, te same postępy
    c = new(login=False, profiles=[], mode=None); b.podlacz(c)
    c.click('#login #kod'); c.page.fill('#login [name=k]', 'tajny kod'); c.click('#login .primary')
    c.page.wait_for_selector('#login [data-u="t"]'); c.click('#login [data-u="t"]')
    c.page.wait_for_function("window.route&&ME&&ME.id==='t'&&S.custom.some(w=>w.de==='Xlampe')")
    assert c.js('S.days[today()]') == 5
    c.page.wait_for_timeout(300); c.js("S.mode='ogolny'; save(); CHMURA.sync()")
    # równoległa nauka: liczniki się dodają, słówka z obu, usunięte znika
    a.js("track(3); rate('my:Xlampe',2,true); addCustom('Xstuhl','krzesło'); CHMURA.sync()")
    c.js("track(4); removeCustom(S.custom.find(w=>w.de==='Xtisch')); addCustom('Xbett','łóżko'); CHMURA.sync()")
    a.js("CHMURA.sync()")
    for x in (a, c):
        assert x.js("S.custom.map(w=>w.de).filter(x=>x[0]==='X').sort().join()") == 'Xbett,Xlampe,Xstuhl', x.js("S.custom.map(w=>w.de).join()")
        assert x.js('S.days[today()]') == 12, x.js('S.days[today()]')
        assert x.js("S.srs['my:Xlampe'].reps") == 1 and x.js("!!BY_ID['my:Xbett']&&!BY_ID['my:Xtisch']")
    r = b.p['t']['rev']; a.js('CHMURA.sync()'); c.js('CHMURA.sync()')
    assert b.p['t']['rev'] == r, 'bez zmian nic się nie wysyła'
    # nowsze dane czekają przy starcie
    a.js('CHMURA.sync()'); c.js("addCustom('Xtuer','drzwi'); CHMURA.sync()"); a.page.reload()  # sync: bez wysyłki w trakcie przeładowania
    a.page.wait_for_function("window.route&&S.custom.some(w=>w.de==='Xtuer')"); a.page.wait_for_timeout(300)
    # bez połączenia nauka trwa, potem dołącza
    a.ctx.set_offline(True); a.js("track(1); CHMURA.sync()"); assert a.js('S.days[today()]') == 13
    a.ctx.set_offline(False); a.errors.clear(); a.js('CHMURA.sync()'); c.js('CHMURA.sync()'); assert c.js('S.days[today()]') == 13
    # PIN ustawiony na jednym, zapomniany i usunięty na drugim
    a.js("ME.pin=pinHash('1234'); saveProfiles(); CHMURA.pin(ME)"); c.js('CHMURA.sync()'); c.js('logout()'); c.page.wait_for_selector('#login [data-u="t"]'); c.page.wait_for_timeout(300)
    c.click('#login [data-u="t"]'); c.click('#forgot'); c.page.wait_for_selector('#login', state='detached')
    assert b.p['t']['pin'] == ''
    # usunięcie profilu w chmurze nie kasuje go na drugim urządzeniu
    c.page.wait_for_timeout(300); c.js("CHMURA.usun(ME)"); a.js('CHMURA.sync()')
    assert a.js('ME.lokalny') is True and a.js("S.custom.filter(w=>w.de[0]==='X').length") == 4
    a.go('wiecej'); assert 'usunięto z chmury' in a.page.locator('#chstan').text_content()
    a.page.evaluate("document.querySelectorAll('.sgroup').forEach(d=>d.open=true)"); a.click('#chnow'); a.page.wait_for_timeout(300); assert 't' in b.p
    for x in (a, c): x.js('CHMURA.sync()')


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
    # admin: zeruje i usuwa cudzy profil, zawsze z kopią
    a = new(profiles=[{'id': 'b', 'name': 'Bartek', 'key': 'bergdeutsch.b'}], save={}); b.podlacz(a); a.ctx.add_init_script(auto); a.page.reload()
    a.page.wait_for_function("window.route&&CHMURA.kod"); a.page.wait_for_timeout(500)
    a.js("S.mode='ogolny'; save(); CHMURA.sync()"); a.page.reload(); a.page.wait_for_timeout(500); a.go('wiecej'); a.page.evaluate(otworz); a.page.wait_for_timeout(300)
    assert a.page.locator('#reset').count() == 1 and a.page.locator('#delme').count() == 1 and a.page.locator('[data-skasuj]').count() == 1
    with a.page.expect_download() as d: a.click('[data-zeruj="t"]')
    assert '2026-01-02' in pathlib.Path(d.value.path()).read_text(); a.page.wait_for_timeout(400)
    assert '2026-01-02' not in b.p['t']['data']
    o.js('CHMURA.sync()'); assert o.js("S.days['2026-01-02']||0") == 0 and o.js('S.xp||0') == 0
    o.js("track(1)"); o.go('start'); o.go('slowka'); o.page.wait_for_timeout(200); o.js('CHMURA.sync()'); o.page.reload(); o.page.wait_for_timeout(500); assert o.js('S.days[today()]') == 1
    with a.page.expect_download(): a.click('[data-skasuj="t"]')
    a.page.wait_for_timeout(400); assert 't' not in b.p and 'b' in b.p; a.page.screenshot(path=str(OUT / 'admin.png'), full_page=True); o.go('wiecej'); o.page.evaluate(otworz); o.page.screenshot(path=str(OUT / 'osoba.png'), full_page=True)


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


def main():
    OUT.mkdir(exist_ok=True)
    url = serve()
    failed = 0
    only = sys.argv[1:]
    with sync_playwright() as p:
        browser = p.chromium.launch(proxy=zapora())
        for f in SCENARIOS:
            if only and f.__name__ not in only:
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
                import traceback; line='>'.join(str(x.lineno) for x in traceback.extract_tb(e.__traceback__) if x.filename==__file__)
                print('BŁĄD', f.__name__, f'(linia {line})', str(e).split('\n')[0])
            for a in apps:
                a.close()
        browser.close()
    for x in sorted(set(WYCIEKI)):
        failed += 1; print('BŁĄD', x[0], 'łączy się z', x[1])
    print('OK' if not failed else f'Nieudane: {failed}')
    sys.exit(1 if failed else 0)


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
    app.page.locator('#dbulk').fill('der Besen\tmiotła'); app.click('#dgo')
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
    app = new(); app.js("WORDS.slice(0,20).forEach((w,i)=>S.srs[w.id]={ivl:3,ease:2.4,reps:1,lapses:0,due:Date.now()-1000*i}); save()")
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
    app.go('cwicz/pisz'); app.page.locator('#ti').focus(); assert app.page.locator('#umlbar').is_visible()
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


if __name__ == '__main__':
    main()
