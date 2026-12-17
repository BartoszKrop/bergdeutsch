#!/usr/bin/env python3
"""Testy apki: python3 tests/run.py (wymaga Playwright z Chromium)."""
import functools, http.server, json, pathlib, sys, threading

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
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_address[1]}/'


class App:
    """Świeża przeglądarka z profilem testowym; zbiera błędy strony i konsoli."""

    def __init__(self, browser, url, save=None, login=True, width=390, height=844, scheme='light', profiles=PROFILE):
        self.url = url
        self.errors = []
        self.ctx = browser.new_context(viewport={'width': width, 'height': height}, color_scheme=scheme,
                                       service_workers='block')
        init = f"""if(!sessionStorage.getItem('seeded')){{ sessionStorage.setItem('seeded','1');
          localStorage.setItem('bergdeutsch.profiles',{json.dumps(json.dumps(profiles))});
          {f"sessionStorage.setItem('bergdeutsch.user','{profiles[0]['id']}');" if login else ''}
          {f"localStorage.setItem('{KEY}',{json.dumps(json.dumps(save))});" if save is not None else ''} }}"""
        self.ctx.add_init_script(init)
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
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


def main():
    OUT.mkdir(exist_ok=True)
    url = serve()
    failed = 0
    only = sys.argv[1:]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for f in SCENARIOS:
            if only and f.__name__ not in only:
                continue
            apps = []

            def new(**kw):
                apps.append(App(browser, url, **kw))
                return apps[-1]

            try:
                f(new)
                errors = [e for a in apps for e in a.errors]
                assert not errors, errors
                print('ok  ', f.__name__)
            except Exception as e:
                failed += 1
                print('BŁĄD', f.__name__, str(e).split('\n')[0])
            for a in apps:
                a.close()
        browser.close()
    print('OK' if not failed else f'Nieudane: {failed}')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
