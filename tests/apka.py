#!/usr/bin/env python3
"""Wspólne narzędzia testów: serwer, zapora sieciowa, klasa App, rejestr scenariuszy."""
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
        init = f"""window.TEST_SUPABASE={json.dumps(url+'supabase')};
        if(!sessionStorage.getItem('seeded')){{ sessionStorage.setItem('seeded','1');
          localStorage.setItem('bergdeutsch.profiles',{json.dumps(json.dumps(profiles))});
          {f"sessionStorage.setItem('bergdeutsch.user','{profiles[0]['id']}');" if login else ''}
          {f"localStorage.setItem('{KEY}',{json.dumps(json.dumps(save))});" if save is not None else ''} }}"""
        self.ctx.add_init_script(init)
        # testy nie łączą się z niczym prawdziwym: adres, którego scenariusz sam nie podstawił (route), jest błędem
        self.siec = []; self.zamkniete = False
        self.ctx.route(lambda u: not u.startswith((url, 'blob:', 'data:', 'about:')), lambda r: (self.siec.append(r.request.url), r.abort()))
        # Supabase ma w testach adres na tym komputerze: Chromium potrafił sam otworzyć połączenie z prawdziwym (bez zapytania, obok ctx.route).
        # Bez podstawionej bazy zapytanie jest błędem, jak każde inne na zewnątrz
        self.ctx.route(url + 'supabase/**', lambda r: (self.siec.append(r.request.url), r.abort()))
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

    def piatka(self):
        """nowe słówka: najpierw ekran z pięcioma do przeczytania"""
        if self.page.locator('#pdalej').count(): self.click('#pdalej')

    def rozwin(self):
        """gęsta lista słówek: przyciski wiersza widać po jego rozwinięciu"""
        self.js("document.querySelectorAll('#talia li').forEach(l=>l.classList.add('otw'))")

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
