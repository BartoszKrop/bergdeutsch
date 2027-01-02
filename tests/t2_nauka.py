"""Scenariusze: trening dnia, start, wyniki, nagłówek ćwiczeń, Słówka, Ustawienia, nawigacja, wygląd, standard ćwiczeń."""
import datetime, json, pathlib, re

from apka import *


@scenario
def cisza(new):
    """wyłącznik słuchania i mówienia: plan, Mów, fiszki, test dnia; skrót w menu zadania pomija etap i działa do końca dnia"""
    app = new(); P = app.page; mowi = "(window.POW=[],stopSpeak(),tts=(t)=>POW.push(t),0)"
    app.go('wiecej'); app.click('.sgroup[data-s=dzwiek]>summary'); app.page.locator('#sluchok').uncheck(); app.page.locator('#mowaok').uncheck()
    assert app.js('[S.sluch,S.mowa]') == [False, False] and 'bez słuchania' in app.text('.sgroup[data-s=dzwiek]>summary')
    app.js("window.D0=Date"); plany = app.js("[...Array(14)].map((_,i)=>{ const G=Date.prototype.getDay; Date.prototype.getDay=()=>i%7; const p=planSteps(40).map(s=>s[0]); Date.prototype.getDay=G; return p; }).flat()")
    assert not {'dyktando', 'liczby', 'mowienie'} & set(plany) and 'sym' in plany, set(plany)
    app.go('mow'); assert app.js("[...document.querySelectorAll('.menuh')].at(-1).textContent") == 'Wyłączone teraz' and P.locator('#view .menu a.tile').count() == 10
    app.click('#view .menu a[href="#/dyktando"]'); assert P.locator('[data-luka]').count() == 2, 'ręcznie nadal można'
    app.js(mowi); app.go('fiszki/new'); P.keyboard.press(' '); P.wait_for_timeout(100); assert app.js('POW.length') == 0
    # skrót w trwającym zadaniu treningu
    app.js("S.sluch=S.mowa=true; S.ciszaDo={}; save(); SES={who:ME.id,day:today(),steps:[['dyktando','Ćwiczenie'],['tlumacz/mix','Tłumaczenia'],['liczby','Ćwiczenie']],i:0,xp0:0,miss:[]}; go('dyktando')"); P.wait_for_timeout(150)
    app.click('.exmenu>summary'); assert 'Teraz nie mogę słuchać' in app.text('#ark'); app.click('#cisza'); P.wait_for_timeout(100)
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
    elif ma('#pdalej'): app.click('#pdalej')
    elif ma('[data-luka]'): P.locator('[data-luka]').first.fill('x'); app.click('#go')
    elif ma('[data-g="2"]'): app.click('[data-g="2"]')
    elif ma('#flash'): app.click('#flash')
    elif ma('#ans'): P.fill('#ans', 'Ich weiß nicht.'); app.click('#check')
    elif ma('#dunno'): app.click('#dunno')
    elif ma('#ni'): P.fill('#ni', '1'); app.click('#go')
    elif ma('#ti'): P.fill('#ti', 'x'); app.click('#go')
    elif ma('.opts [data-o]'): app.click('.opts [data-o]')
    elif ma('.opts [data-i]'): app.click('.opts [data-i]')
    elif ma('[data-b]:not(.duch)'): app.click('[data-b]:not(.duch)')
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
        # odświeżenie w środku nowych słówek: ta sama porcja, ta sama karta
        for _ in range(9): odpowiedz(app)
        n = app.js('SES.nowe.length'); assert n == 4, n; P.reload(); P.wait_for_timeout(300); assert '5 z 10' in app.text('.cnt') and nr() == 1, app.text('.cnt')
        while not P.locator('#snext').count(): assert odpowiedz(app)
        app.click('#snext'); assert app.js('location.hash') == '#/tlumacz/mix'
        for _ in range(4): odpowiedz(app)
        # wyjście na start, wycieczka w bok (nie zalicza etapu) i powrót
        app.go('start'); assert app.text('#start') == 'Kontynuuj' and app.text('.kroki').count('zrobione') == 2
        app.js("location.hash='#/cwicz/rodzaj'"); P.wait_for_timeout(100)
        if app.js("SES.steps.some(s=>s[0]==='cwicz/rodzaj')") is False:
            while P.locator('.exh').count(): assert odpowiedz(app)
            assert P.locator('#snext, #sbar').count() == 0 and nr() == 2, 'poza etapem treningu nie widać'
        app.go('start'); app.click('#start')
        assert app.js('location.hash') == '#/tlumacz/mix' and '3 z 8' in app.text('.cnt'), app.text('.cnt')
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
    LI = {'n': 'do Liechtensteinu', 'm': 'w Liechtensteinie', 'f': '2026-12-04', 'd': '2027-02-01', 'e': '2027-06-30'}
    app = new(save={'v': 7, 'days': {}, 'met': {}, 'tests': {}, 'hist': {}, 'xpd': {}, 'st': {}, 'stars': {}, 'frozen': {}, 'freeze': 1, 'xp': 0, 'rating': 800, 'decayed': '2026-12-23', 'sesLen': 20, 'trip': LI})
    assert app.js("S.trip") is None and 'Liechtenst' not in app.text('.odl'), 'dawne odliczanie znika samo'
    app.js(f"S.trip={json.dumps(LI)}")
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
    app = new(); app.js('S.bezPisania=true')
    app.go('fiszki/new')
    for i in range(10):
        app.piatka(); app.page.keyboard.press(' '); app.page.keyboard.press('1' if i < 2 else '2')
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
    # na telefonie „Sprawdź” to strzałka w polu
    pole = app.page.locator('#ans').bounding_box(); assert pole['y'] < box['y'] + box['height'] / 2 < pole['y'] + pole['height'] and box['width'] >= 44, box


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
    assert app.page.locator('a[href="#/wieczor"]').count() == 1 and app.page.locator('#jakw').count() == 1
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
    assert names == ['Nauka', 'Przypomnienie', 'Dźwięk', 'Wygląd', 'Dodawanie słówek', 'Profil i kopia', 'Zaawansowane', 'O aplikacji'], names
    # technika tylko w Zaawansowanych; rzadkie ustawienia nauki o poziom niżej; nic nie ginie przy układaniu
    assert app.js("['#ghtk','a[href=\"#/import\"]'].every(x=>document.querySelector(x).closest('.sgroup').dataset.s==='zaaw')")
    assert app.js("!!document.querySelector('.sgroup[data-s=nauka] .swiec #newN')&&!!document.querySelector('.sgroup[data-s=nauka] .swiec #tripd')&&!!document.querySelector('#odrazu')")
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
def fiszki_wracaja(new):
    """przerwane powtórki (wyjście i „Kontynuuj”, także po odświeżeniu) wracają na tej samej karcie"""
    app = new(); P = app.page
    app.js("WORDS.slice(0,30).forEach(w=>S.srs[w.id]={ivl:1,ease:2.4,reps:1,lapses:0,due:1}); S.bezPiatek=true; save()")
    app.go('start'); app.click('#start'); P.wait_for_timeout(100)
    stan = "[document.querySelector('.exh .cnt').textContent, (document.querySelector('#view .front, #view .prompt')||{}).textContent]"
    for _ in range(12):
        if app.js(stan)[0].startswith('4 z'): break
        assert odpowiedz(app); P.wait_for_timeout(150)
    przed = app.js(stan); assert przed[0].startswith('4 z 10'), przed
    app.go('start'); app.click('#start'); P.wait_for_timeout(100); assert app.js(stan) == przed, (przed, app.js(stan))
    P.reload(); P.wait_for_timeout(300); app.go('start'); app.click('#start'); P.wait_for_timeout(100)
    assert app.js(stan) == przed, (przed, app.js(stan))
    # słówko ocenione w międzyczasie gdzie indziej wypada z kolejki
    app.go('start'); app.js("rate(fiszkiWczytaj('due').q[3].id,2)"); app.go('fiszki/due'); assert app.text('.exh .cnt') == '4 z 9'


@scenario
def kontynuuj(new):
    app = new()
    app.go('start')
    app.click('#start')
    assert app.page.locator('#sbar, #sskip').count() == 0; app.go('start')
    app.click('#sskip')
    app.page.reload()
    app.page.wait_for_timeout(300)
    app.go('start')
    assert app.text('#start') == 'Kontynuuj' and '2/' in app.text('.today')
    app.click('#start')
    app.go('start'); app.click('#squit')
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
    missing = set(app.js('Object.keys(ROUTES)')) - reach - {'fiszki', 'szukaj', 'szansa', 'import', 'fiszki-od', 'sghstart', 'egzamin', 'ustna', 'pisemna', 'slucha', 'biznes', 'zgloszenia', 'slang', 'swiss', 'randka', 'klawiatura', 'dialogi', 'sym', 'rozmowa', 'rozmowki', 'wieczor', 'sprawdz'}  # sprawdz: z talii i folderu; wieczor: o krok dalej, w Słówkach; slang, swiss i rozmowki: przekierowania; dialogi, sym i rozmowa: o krok dalej, w Sytuacjach; biznes: tylko w trybie SGH, zgloszenia: tylko admin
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
        app = new(width=w, height=h); P = app.page; app.js("S.sesLen=40; S.bezPisania=true; WORDS.slice(0,30).forEach(w=>S.srs[w.id]={ivl:3,ease:2.4,reps:3,lapses:0,due:1}); save()"); app.go('ucz'); app.go('start')
        r = app.js("(()=>{const b=x=>x.getBoundingClientRect(), l=[...document.querySelectorAll('.kroki li')].map(b), nav=b(document.querySelector('#nav')).top; return {n:l.length, lewo:Math.min(...l.map(x=>x.left)), prawo:Math.max(...l.map(x=>x.right)), odstep:Math.min(...l.slice(1).map((x,i)=>x.top-l[i].bottom)), gora:Math.min(...l.map(x=>x.top)), dol:Math.max(...l.map(x=>x.bottom)), odl:b(document.querySelector('.odl')).bottom, ark:b(document.querySelector('.arkusz')).top, start:b(document.querySelector('#start')).bottom, nav}})()")
        assert r['n'] == 7 and r['lewo'] >= 0 and r['prawo'] <= w and r['odstep'] >= 0 and r['odl'] <= r['ark'] + 1 and r['gora'] >= r['start'] and r['start'] <= r['nav'], (w, r)
        app.go('fiszki/due'); app.click('#pokaz'); assert P.locator('.grades .btn').count() == 3
        f, g = P.locator('#flash').bounding_box(), P.locator('.grades').bounding_box(); assert f['y'] + f['height'] <= g['y'] + 1, (w, f, g)
    app = new(); P = app.page; app.js("S.bezPisania=true; WORDS.slice(0,3).forEach(w=>S.srs[w.id]={ivl:10,ease:2.4,reps:3,lapses:0,ok:1,due:1}); save()"); app.go('fiszki/due'); app.click('#pokaz'); app.click('[data-g="1"]')
    k = app.js("Object.values(S.srs).find(c=>c.reps===4)"); assert k['ivl'] > 10 and k['h'].startswith('f1') and k['ok'] == 1 and k['lapses'] == 0, k
    app.go('gramatyka'); assert app.js("[...document.querySelectorAll('#ulub a:first-child, #toc a:first-child')].every(a=>a.querySelector('.gprz'))") and 'gehe' in app.text('#toc')
    app.go('ucz'); assert app.js("[...document.querySelectorAll('.menuh')].map(x=>x.textContent)") == ['Słowa', 'Zdania', 'Rozmowa'] and app.text('.menu .ile') == '2'
    app.go('slowka'); app.click('#newf'); P.fill('.nowyf input', 'HP'); P.keyboard.press('Enter'); app.go('slowka'); assert app.text('.teczki .t1 b') == 'HP'
    for w, h in ((1280, 720), (1440, 900), (1920, 1080)):
        k = new(width=w, height=h); k.js("addCustom('gemütlich','przytulny')"); k.go('ucz'); k.go('start')
        assert k.js("document.documentElement.scrollHeight<=innerHeight+1"), (w, h, k.js("document.documentElement.scrollHeight")); assert 'gemütlich' in k.text('.ostatnie')
        # wieczorem i w nocy dochodzi kafel trybu wieczornego; też bez przewijania, o każdej porze testów
        k.js("if(!document.querySelector('.wwiersz')) document.querySelector('.tiles3').insertAdjacentHTML('afterend',wieczorWiersz())"); k.js("addCustom('die Bahn','kolej'); addCustom('der Zug','pociąg')")
        k.js("if(!document.querySelector('.ostatnie a:nth-of-type(3)')) { const a=document.querySelector('.ostatnie a'); a.after(a.cloneNode(true), a.cloneNode(true)) }")
        assert k.js("document.documentElement.scrollHeight<=innerHeight+1"), ('wieczór', w, h, k.js("document.documentElement.scrollHeight"))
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
    for ivl, n in ((None, 0), (0, 8), (3, 23), (10, 48), (30, 71), (90, 94)):
        app.js(f"S.srs={{}}; WORDS.forEach(w=>{{ if({'true' if ivl is not None else 'false'}) S.srs[w.id]={{ivl:{ivl or 0},ease:2.4,reps:1,lapses:0,due:1}} }}); save()"); app.go('start'); app.go('fiszki/essen')
        assert app.js("document.querySelector('.znasz').getAttribute('aria-label')") == (f'Znasz w {n}%' if n else 'Nowe słówko'), (ivl, n)


@scenario
def szukaj(new):
    app = new()
    app.click('#find')
    app.page.fill('#q', 'Schlüssel')
    assert app.page.locator('#res li').count() > 0


@scenario
def zly_szyk_osobno(new):
    app = new()
    # zadanie z pisaniem całego zdania: sam szyk ma osobny tytuł i kolor, inny błąd zwykły czerwony
    for odp, szyk in (('Schade, dass du hier nicht bist', True), ('Schade, dass du nicht dort bist', False)):
        app.js("window.W=null; view.innerHTML='<div id=\\'b\\'></div>'; typed(document.querySelector('#b'),'',['Schade, dass du nicht hier bist.'],(ok,h)=>{window.W=ok; panelFb({state:ok,html:h,onNext:()=>{}});})")
        app.page.fill('#ti', odp); app.click('#go')
        assert app.js('window.W') is False
        assert app.page.locator('#fb.fb-szyk').count() == int(szyk)
        assert ('Prawie: zły szyk' in app.text('#fb')) == szyk and 'Twoja odpowiedź' in app.text('#fb')


@scenario
def drobny_blad_i_szyki(new):
    app = new()
    wz = 'In Polen sieht das ein bisschen anders aus.'
    assert app.js("zSzykiem([%r])" % wz)[1:] == ['Das sieht in Polen ein bisschen anders aus.']
    assert app.js("[judgeZdanie('Im Polen sieht das ein bisschen anders aus',[%r]), judge('in',['im']), judgeZdanie('Die Buch ist sehr gut',['Das Buch ist sehr gut.'])]" % wz) == ['almost', False, False]
    app.js("view.innerHTML=''; panelFb({state:'almost',html:modelHTML(diff(%r,%r),%r,%r),onNext:()=>{}})" % (('Im Polen sieht das ein bisschen anders aus', wz) * 2))
    assert 'Drobny błąd' in app.text('#fb')
    assert app.js("synonim('gar nicht',allWords().find(w=>w.de==='überhaupt nicht'))?.de") == 'gar nicht'


@scenario
def standard_cwiczen(new):
    app = new()
    assert app.js("[judge('die Tür',['die Tür']), judge('die Tur',['die Tür']), judge('die Tuer',['die Tür']), judge('der Schlusel',['der Schlüssel'])]") == [True, 'almost', True, 'almost']
    assert app.js("[judge('mit einem Auto',['mit einen Auto']), judge('die Tür',['der Tür']), judge('Ich komme morgan',['Ich komme morgen'])]") == [False, False, False]
    app.js('S.bezPisania=true'); app.go('fiszki/new')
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
    app.page.keyboard.type('a'); assert app.page.locator('#umlbar').is_visible()
    app.click('#umlbar button')
    assert app.page.input_value('#ti') == 'ä'


@scenario
def produkcja(new):
    app = new()
    wid = app.js("WORDS.find(w=>/^der /.test(w.de)).id")
    app.js(f"S.srs[{json.dumps(wid)}]={{ivl:3,ease:2.4,reps:3,ok:3,stage:1,p:70,pi:3,lapses:0,due:1}}; save()")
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
def model_pamieci(new):
    """wzory jak w oficjalnym FSRS-6 (liczby z py-fsrs), dopasowanie odstępów do tego, ile się naprawdę pamięta"""
    app = new()
    # s, d, dni, ocena -> trwałość, trudność
    for s, d, dni, g, ns, nd in WZORZEC:
        x = app.js(f"[PAM.trwalosc({s},{d},{dni},{g}),PAM.trudnosc({d},{g})]")
        assert abs(x[0] - ns) < 1e-3 * max(1, ns) and abs(x[1] - nd) < 1e-3, (s, d, dni, g, x)
    assert app.js("PAM.szansa(12,12).toFixed(4)") == '0.9000' and app.js("Math.round(odstepZ(12))") == 12
    pam = lambda n, o, r: app.js(f"(S.pam={{[today()]:{{n:{n},o:{o},r:{r * n}}}}},mnoznik())")
    assert pam(10, 2, 90) == 1 and abs(pam(600, 540, 90) - 1) < .001, 'mało danych albo zgodnie z modelem: bez zmian'
    assert pam(600, 450, 90) == .5 and pam(600, 576, 90) == 2 and .7 < pam(600, 520, 90) < 1 and .75 < pam(40, 30, 90) < 1, 'granice i ostrożność przy małej próbie'
    assert app.js("(S.pam={'2020-01-01':{n:900,o:100,r:81000}},mnoznik())") == 1, 'stare dni się nie liczą'
    app.js("S.pam={[today()]:{n:50,o:42,r:4500}}; save()"); app.go('wyniki'); assert '84%' in app.text('#ilepam') and 'krótsze' in app.text('#ilepam')
    app.js("S.pam={}; save()"); app.go('start'); app.go('wyniki'); assert 'po 20 powtórkach' in app.text('#ilepam')


WZORZEC = [
    [1.529, 1.93, 10, 4, 38.5952, 1.0],
    [0.89, 1.6, 10, 3, 16.89207, 1.59363],
    [66.269, 7.89, 1, 3, 67.46988, 7.87734],
    [2.006, 2.55, 0, 3, 2.01338, 2.54268],
    [1.324, 9.35, 200, 3, 8.56717, 9.33588],
    [66.267, 2.74, 3, 3, 75.694, 2.73249],
    [20.808, 7.59, 3, 1, 1.69094, 9.19308],
    [89.102, 4.04, 10, 2, 103.78427, 6.0287],
    [1.037, 5.26, 0, 3, 1.087, 5.24997],
    [0.332, 3.63, 200, 3, 12.68817, 3.6216],
    [91.06, 5.58, 10, 4, 126.57798, 4.08827],
    [17.252, 4.88, 1, 2, 18.99333, 6.58633],
    [2.426, 8.31, 0, 1, 0.81254, 9.42974],
    [0.431, 6.64, 3, 4, 6.79157, 5.50247],
    [34.084, 2.31, 200, 2, 178.94977, 4.88025],
    [0.493, 9.22, 200, 4, 7.89761, 8.94459]]


@scenario
def pasek_slowka(new):
    """pasek 0–100 z trwałości pamięci: rośnie po odstępie, nie od wkuwania; błąd go obniża; znane słówka wpadają rzadziej"""
    app = new(); app.js("window.K=WORDS[0].id; window.minelo=n=>{const c=S.srs[K]; c.o-=n*DAY; c.due-=n*DAY}; rate(K,2,true); 0")
    p = lambda: app.js('znaPkt(K)'); assert p() == 17 and app.js('Math.round(S.srs[K].ivl)') == 2
    app.js("for(let i=0;i<8;i++) rate(K,2,true); 0"); assert p() < 20, 'powtarzanie w kółko jednego dnia'
    app.js("minelo(2); rate(K,2,true); 0"); po = p(); assert 40 < po < 60 and app.js("[S.pam[today()].n,S.pam[today()].o]") == [1, 1]
    # ta sama dobra odpowiedź po dłuższej przerwie znaczy więcej
    assert app.js("(()=>{const ile=n=>{const c={ivl:10,reps:3,lapses:0,s:10,d:4,si:10,o:Date.now()-n*DAY}; zapamietajOdp(c,2,1); return c.s}; return ile(20)>ile(10)&&ile(10)>ile(3)})()")
    app.js("minelo(10); rate(K,0,true); 0"); assert p() < po * .6 and app.js("[S.srs[K].z,S.srs[K].ivl,S.srs[K].lapses]") == [1, 0, 1]
    app.js("minelo(1); rate(K,2,true); 0"); assert app.js('S.srs[K].z') == 0 and 1 < app.js('S.srs[K].ivl') < 15
    # ćwiczenie obok: dobra odpowiedź trochę podnosi i nie przybliża powtórki, błąd ściąga ją na jutro
    app.js("minelo(3); window.P0=pasekZ(S.srs[K]); window.D0=S.srs[K].due; punkt(K,true); 0"); assert app.js("pasekZ(S.srs[K])>P0&&S.srs[K].due>=D0&&S.srs[K].reps") == app.js("S.srs[K].reps")
    app.js("window.P0=pasekZ(S.srs[K]); punkt(K,false); 0"); assert app.js("pasekZ(S.srs[K])<P0") and app.js("S.srs[K].due<=Date.now()+DAY+4e7")
    app.js("punkt(WORDS[9].id,true); 0"); assert app.js('!S.srs[WORDS[9].id]')
    # stara karta (sprzed modelu) zachowuje swój pasek i termin; po odpowiedzi dostaje zapis pamięci i historię
    app.js("S.srs[K]={ivl:10,ease:2.4,reps:4,lapses:1,p:48,pi:10,due:Date.now()}; 0"); assert p() == 48 and .85 < app.js("pamietaZ(S.srs[K])") < .95
    app.js("rate(K,2,true,{forma:'pisanie',pomoc:true}); 0"); k = app.js("S.srs[K]"); assert k['h'] == 'P210' and k['s'] > 9.9 and 'p' not in k, k
    # dobrze znane wpadają do ćwiczeń dużo rzadziej niż świeże; jedno słówko w nauce nie wraca za każdym razem
    ile = app.js("""(()=>{S.srs={}; const l=WORDS.filter(w=>inPile(w)&&w.de&&w.pl).slice(0,40); l.forEach((w,i)=>S.srs[w.id]={ivl:i<20?1:90,ease:2.4,reps:3,lapses:2,due:9e12});
      let s=0,d=0; for(let k=0;k<200;k++) pick('all',()=>true,10).forEach(w=>{const i=l.indexOf(w); if(i>=0) i<20?s++:d++;});
      S.srs={[K]:{ivl:3,ease:2.4,reps:3,lapses:5,due:9e12}}; let u=0; for(let k=0;k<200;k++) if(pick('all',()=>true,10).some(w=>w.id===K)) u++; return [s,d,u]})()""")
    assert ile[0] > 5 * ile[1] and ile[0] > 600 and ile[2] < 90, ile


@scenario
def wroc_z_cwiczenia(new):
    """„wróć” działa także wtedy, gdy ćwiczenie działa pod adresem swojego działu"""
    app = new()
    for r in ('gramatyka/przymiotnik/trening', 'regio/s/cwicz'):
        app.go(r); app.page.locator('#view .btn.primary').first.click(); app.page.wait_for_selector('.ph.exh'); app.click('.ph.exh .back'); app.page.wait_for_selector('.ph:not(.exh)', timeout=3000)


@scenario
def forma_pytania(new):
    """forma fiszki rośnie po dobrej odpowiedzi: wybór, luka, fiszka, pisanie, całe zdanie; po błędzie łatwiej, „same fiszki” wyłącza"""
    app = new(save={'rev': True}); P = app.page
    app.js("window.X=allWords().find(w=>inPile(w)&&zdanieDoTlum(w)); 0")
    forma = lambda p, z=0, reps=3: app.js(f"(S.srs[X.id]={{ivl:5,pi:5,p:{p},z:{z},reps:{reps},lapses:0,due:1}}, formaPytania(X))")
    assert app.js("(delete S.srs[X.id], formaPytania(X))") == 'wybor'
    assert [forma(p) for p in (9, 10, 21, 22, 33, 34, 79)] == ['wybor', 'luka', 'luka', 'fiszka', 'fiszka', 'pisanie', 'pisanie'], 'karty sprzed pola f: z paska'
    assert [app.js(f"(S.srs[X.id]={{ivl:5,f:{f},reps:3,lapses:0,due:1}}, formaPytania(X))") for f in range(5)] == ['wybor', 'luka', 'fiszka', 'pisanie', 'pisanie']
    assert [forma(84, reps=4), forma(84, reps=3), forma(70, reps=4)] == ['zdanie', 'pisanie', 'pisanie'] and forma(84, reps=4) == forma(84, reps=4)
    assert [forma(70, z=1), forma(70, z=2), forma(30, z=1), forma(70, z=9), forma(84, z=1, reps=4)] == ['fiszka', 'luka', 'luka', 'wybor', 'pisanie']
    assert app.js("lukaZ({ex:'[Guten Tag]!',expl:'Dzień dobry!'})===null && lukaZ({ex:'[a] und [b]',expl:'x'})===null && lukaZ({ex:'Ich [gehe].',expl:''})===null && !!lukaZ({ex:'Ich [gehe].',expl:'Idę.'})")
    assert app.js("(S.srs[X.id]={ivl:5,pi:5,p:15,reps:1,lapses:0,due:1}, formaPytania({...X,ex:''}))") == 'fiszka'
    # opcje: cztery różne, z dobrą, bez słówek o tym samym znaczeniu
    zle = app.js("""shuffle(allWords().filter(w=>inPile(w)&&w.de&&w.pl)).slice(0,120).flatMap(w=>[true,false].map(n=>{
      const k=n?'de':'pl', o=opcjeWyboru(w,n), z=new Set(znaczenia(w.pl));
      if(!o||o.length!==4||new Set(o.map(x=>x.toLowerCase())).size!==4||!o.includes(w[k])) return w.de;
      const syn=o.filter(x=>x!==w[k]).some(x=>allWords().filter(y=>inPile(y)&&y[k]===x).every(y=>znaczenia(y.pl).some(m=>z.has(m))));
      return syn?w.de:null; })).filter(Boolean)""")
    assert zle == [], zle
    ekran = lambda p, reps=3: app.js(f"localStorage.removeItem('bergdeutsch.fiszki'); S.srs={{[X.id]:{{ivl:5,pi:5,p:{p},reps:{reps},lapses:0,due:1}}}}; save(); go('start'); go('fiszki/due')") or P.wait_for_timeout(120)
    karta = lambda: app.js("S.srs[X.id]")
    # wybór: cyfra, „Nie wiem” to błąd; dobra odpowiedź przenosi o formę wyżej
    ekran(0); assert P.locator('#wybbox [data-o]').count() == 4 and P.locator('#wybbox .znasz').count() == 1
    nr = app.js("[...document.querySelectorAll('#wybbox [data-o]')].findIndex(b=>b.dataset.o===X.de)+1"); P.keyboard.press(str(nr)); app.click('#next'); assert karta()['f'] == 1 and karta()['h'].startswith('w2'), karta()
    ekran(0); app.click('#wybbox #dunno'); assert P.locator('#wybbox .btn.right').count() == 1; app.click('#next'); assert karta()['lapses'] == 1
    ekran(15); assert P.locator('#writebox .gap').count() == 1; P.fill('#ti', app.js("lukaZ(X).odp")); app.click('#go'); app.click('#next'); assert karta()['f'] == 2 and karta()['h'].startswith('l2'), karta()
    ekran(70); assert P.locator('#writebox input').count() == 1 and P.locator('#writebox .gap').count() == 0; P.fill('#ti', app.js('X.de')); app.click('#go'); app.click('#next'); assert karta()['f'] == 4
    # całe zdanie: dobre słówko i zła reszta = bez kary, samo zło = błąd
    ekran(70 + 10, 4); assert P.locator('#writebox textarea').count() == 1
    P.fill('#ti', app.js('zdanieDoTlum(X).de')); app.click('#go'); assert 'Dobrze' in app.text('#fb'); app.click('#next'); assert karta()['f'] == 4 and karta()['h'].startswith('z2')
    ekran(84, 4); P.fill('#ti', 'Blabla ' + app.js('zdanieDoTlum(X).slowo') + ' blabla blabla'); app.click('#go')
    assert 'Słówko dobrze, reszta zdania do poprawy.' in app.text('#fb') and 'Nie tym razem' not in app.text('#fb'); app.click('#next')
    assert karta()['lapses'] == 0 and karta()['h'].startswith('z1') and karta()['ivl'] > 1 and app.page.locator('#runda').count() == 0, karta()
    ekran(84, 4); P.fill('#ti', 'x'); app.click('#go'); app.click('#next'); assert karta()['lapses'] == 1
    # ocena cyfrą na fiszce nie wybiera od razu odpowiedzi na następnej karcie
    app.js("window.Y=allWords().find(w=>inPile(w)&&w.id!==X.id&&w.de&&w.pl); S.srs={[X.id]:{ivl:2,pi:2,p:20,reps:2,lapses:0,due:Date.now()-9e8},[Y.id]:{ivl:0,pi:0,p:0,reps:1,lapses:0,due:1}}; go('start'); go('fiszki/due')"); P.wait_for_timeout(120)
    for _ in range(2):
        if P.locator('#wybbox').count(): app.click('#dunno'); app.click('#next')
        if P.locator('#flash').count(): P.keyboard.press(' '); P.keyboard.press('2'); break
    if P.locator('#wybbox').count():
        assert P.locator('#fb').count() == 0 and P.locator('#undo').count() == 1; app.click('#undo'); assert P.locator('#flash.open').count() == 1
    # luka: „der” wpisane razem ze słówkiem jest dobrze, dobre słówko w złej formie bez kary
    app.js("window.STARE=X; window.X=WORDS.find(w=>{ const l=lukaZ(w); return l&&inPile(w)&&/^(der|die|das) /.test(w.de)&&w.de.slice(4)===l.odp; }); 0")
    ekran(15); P.fill('#ti', app.js('X.de')); app.click('#go'); app.click('#next'); assert karta()['h'].startswith('l2'), karta()
    app.js("window.X=WORDS.find(w=>{ const l=lukaZ(w); return l&&inPile(w)&&/^[a-zäöü]+en$/.test(w.de)&&!judge(w.de,[l.odp]); }); 0")
    ekran(15); P.fill('#ti', app.js('X.de')); app.click('#go'); assert 'inną formę' in app.text('#fb'); app.click('#next'); assert karta()['h'].startswith('l1') and karta()['f'] == 1 and karta()['lapses'] == 0, karta()
    app.js("window.X=STARE; 0")
    # pasek bez liczby: procent dopiero po dotknięciu, karta się od tego nie odwraca
    ekran(30); widac = lambda: app.js("getComputedStyle(document.querySelector('.znasz small')).opacity"); assert widac() == '0'
    app.click('.znasz'); P.wait_for_timeout(300); assert widac() == '1' and app.text('.znasz') == '30%' and P.locator('#flash.open').count() == 0
    P.wait_for_timeout(2200); assert widac() == '0'
    # „Wiem”: pominięcie, wraca po ok. tygodniu do napisania, bez celu dnia, da się cofnąć; w ćwiczeniu słówko też, bez błędu
    dni = app.js("S.days[today()]||0"); app.js("window.Y=allWords().find(w=>inPile(w)&&w.id!==X.id&&w.de&&w.pl); S.srs={[X.id]:{ivl:0,pi:0,p:0,reps:1,lapses:0,due:1},[Y.id]:{ivl:0,pi:0,p:0,reps:1,lapses:0,due:1}}; go('start'); go('fiszki/due')"); P.wait_for_timeout(120)
    pkt = lambda: app.js("[X.id,Y.id].map(k=>S.srs[k].f??0).sort((a,b)=>a-b)")
    app.click('#wiem'); assert pkt() == [0, 3] and app.js("Math.max(...[X.id,Y.id].map(k=>S.srs[k].ivl))") < 9 and app.js("S.days[today()]||0") == dni and P.locator('#fb').count() == 0; app.click('#undo'); assert pkt() == [0, 0]
    ekran(0); app.click('#wiem'); assert app.js("formaPytania(X)") == 'pisanie'
    ekran(70); app.click('#wiem'); assert karta()['ivl'] > 25 and karta()['lapses'] == 0
    app.js("S.srs={}; go('start'); go('cwicz/pisz')"); P.wait_for_selector('#ti'); assert P.locator('.dwa button').count() == 2
    P.locator('.dwa button').last.click(); assert app.js("Object.values(S.srs)[0].f") == 3 and P.locator('.cnt').inner_text().startswith('2 ')
    # „same fiszki”
    ekran(0); app.click('#jak'); app.click('[data-z=fiszki]'); app.click('.arkx'); P.wait_for_timeout(80); assert P.locator('#flash').count() == 1 and app.js('S.bezPisania')


@scenario
def podpowiedz(new):
    """podpowiedź: litera (bez rodzajnika), potem zdanie z luką; mniejszy zysk i ta sama forma, bez kary; dwuznaczne polskie słowo ma literę od razu"""
    app = new(save={'rev': True}); P = app.page
    app.js("window.X=allWords().find(w=>inPile(w)&&/^der /.test(w.de)&&zdanieDoTlum(w)&&!dwuznaczne(w)); 0"); lit = app.js("X.de[4]")
    assert app.js("[pierwszaLitera('der Schnee'),pierwszaLitera('sich melden'),pierwszaLitera('auf jeden Fall'),pierwszaLitera('')]") == ['S', 'm', 'a', '']
    ekran = lambda f, x='X': app.js(f"S.srs={{[{x}.id]:{{ivl:5,si:5,s:5,d:4,o:Date.now()-5*DAY,f:{f},reps:3,lapses:0,due:1}}}}; S.pam={{}}; save(); go('start'); go('fiszki/due')") or P.wait_for_timeout(120)
    karta = lambda: app.js("S.srs[X.id]"); widac = lambda: app.text('.podp')
    ekran(2); app.click('#pokaz'); app.click('[data-g="2"]'); bez = karta(); assert bez['f'] == 3 and app.js("S.pam[today()].o") == 1
    ekran(2); assert widac().strip() == 'Podpowiedź' and P.locator('#flash.open').count() == 0
    app.click('#podp'); assert f'Zaczyna się na {lit}' in widac() and P.locator('.podp .gap').count() == 0 and P.locator('#flash.open').count() == 0
    f, g, s = (P.locator(x).bounding_box() for x in ('#flash', '.podp', '.front')); assert g['y'] > f['y'] + f['height'] / 2 + 20 and g['y'] > s['y'] + s['height'] and g['y'] + g['height'] <= f['y'] + f['height'], 'środek karty wolny, podpowiedź w karcie'
    app.click('#podp'); assert P.locator('.podp .gap').count() == 1 and P.locator('#podp').count() == 0 and app.js("lukaZ(X).odp") not in widac()
    app.click('#pokaz'); assert P.locator('.podp').count() == 0; app.click('[data-g="2"]'); z = karta()
    assert z['f'] == 2 and 5 < z['s'] < bez['s'] and z['lapses'] == 0 and z['h'].startswith('F2') and app.js("[S.pam[today()].n,S.pam[today()].o]") == [1, 0], z
    # luka: sama litera; pisanie: litera nie zabiera tego, co wpisane; po odpowiedzi następna karta zaczyna bez podpowiedzi
    ekran(1); app.click('#podp'); assert 'Zaczyna się na' in widac() and P.locator('#podp').count() == 0
    ekran(3); P.fill('#ti', 'der '); app.click('#podp'); assert P.input_value('#ti') == 'der ' and lit in widac()
    P.fill('#ti', app.js('X.de')); app.click('#go'); app.click('#next'); assert karta()['f'] == 3 and karta()['h'].startswith('P2')
    # pytanie po niemiecku: pomaga przykład, bez litery
    app.js("S.rev=false; 0"); ekran(2); app.click('#podp'); assert 'Zaczyna się' not in widac() and P.locator('#podp').count() == 0; app.js("S.rev=true; 0")
    app.js("window.Z=allWords().find(w=>inPile(w)&&w.de&&w.pl&&dwuznaczne(w)&&lukaZ(w)); 0"); ekran(3, 'Z')
    assert 'Zaczyna się na' in widac() and app.text('#podp') == 'Jeszcze podpowiedź'
    P.fill('#ti', app.js('Z.de')); app.click('#go'); app.click('#next'); assert app.js("S.srs[Z.id].f") == 4, 'litera za darmo'


@scenario
def drugi_raz(new):
    """nowe słówko trafione w wyborze wraca w tej samej rundzie z głowy (luka albo fiszka)"""
    app = new(save={'rev': True, 'newN': 5}); P = app.page; app.go('fiszki/new'); app.piatka()
    for _ in range(5):
        assert P.locator('#wybbox').count() == 1; app.js("(()=>{const pl=document.querySelector('#wybbox .prompt').textContent, b=[...document.querySelectorAll('#wybbox [data-o]')].find(b=>allWords().some(w=>w.pl===pl&&w.de===b.dataset.o)); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); })()"); app.click('#next')
    assert P.locator('#wybbox').count() == 0 and P.locator('#writebox .gap, #flash').count() >= 1 and '1 z 5' in app.text('#view')
    for _ in range(5):
        if P.locator('#writebox').count(): app.click('#dunno'); app.click('#next')
        else: P.keyboard.press(' '); P.keyboard.press('3')
    assert app.js("Object.values(S.srs).length===5&&Object.values(S.srs).every(c=>c.reps===2)")


@scenario
def seria_tlumaczen(new):
    """tłumaczenia: błąd nie wraca w tej samej serii, po wyjściu i odświeżeniu wraca się do tego samego zdania, Wiem i Nie wiem"""
    app = new(); P = app.page; cnt = lambda: app.text('.cnt'); app.go('tlumacz/mix'); assert cnt() == '1 z 8'
    for _ in range(3): app.click('#tnie'); assert P.locator('.fb-bad .model').count() == 1; app.click('[data-ok="0"]')
    assert cnt() == '4 z 8'; pl = app.text('.prompt'); app.go('start'); app.go('tlumacz/mix'); assert cnt() == '4 z 8' and app.text('.prompt') == pl
    P.reload(); P.wait_for_selector('.cnt'); assert cnt() == '4 z 8' and app.text('.prompt') == pl
    app.js("window.ID=sentencePool().find(s=>s.pl===document.querySelector('.prompt').textContent).id; 0"); app.click('#twiem'); assert app.js("S.srs[ID].h") == 'n30'
    for _ in range(4): app.click('#twiem')
    assert 'Zaliczone: 5 z 8' in app.text('#view') and P.locator('.missed li').count() == 3 and P.locator('#retry').count() == 1
    app.go('start'); app.go('tlumacz/mix'); assert cnt() == '1 z 8'
    app.click('#twiem'); assert cnt() == '2 z 8'; app.js("document.querySelector('#odnowa').click()"); assert cnt() == '1 z 8'
    # w treningu tak samo
    app.js("localStorage.removeItem('bergdeutsch.seria.'+ME.id); startSession(20); SES.i=SES.steps.findIndex(s=>s[0]==='tlumacz/mix'); go('tlumacz/mix')"); P.wait_for_selector('#twiem')
    for _ in range(2): app.click('#tnie'); app.click('[data-ok="0"]')
    pl = app.text('.prompt'); app.go('start'); app.click('#start'); assert cnt() == '3 z 8' and app.text('.prompt') == pl


@scenario
def formy_do_wyboru(new):
    """„Jak się uczyć”: każda wyłączona forma to fiszka (całe zdanie: pisanie), a dawne „same fiszki” wyłącza wszystkie"""
    app = new()
    app.js("window.X=allWords().find(w=>inPile(w)&&zdanieDoTlum(w)); window.F=(f,reps=2)=>{S.srs={[X.id]:{ivl:5,reps,lapses:0,f,due:1}}; return formaPytania(X)}; 0")
    wszystkie = lambda: [app.js('F(0)'), app.js('F(1)'), app.js('F(3)'), app.js('F(4)')]
    assert wszystkie() == ['wybor', 'luka', 'pisanie', 'zdanie']
    for k, ma in [('wybor', ['fiszka', 'luka', 'pisanie', 'zdanie']), ('luka', ['wybor', 'fiszka', 'pisanie', 'zdanie']),
                  ('pisanie', ['wybor', 'luka', 'fiszka', 'zdanie']), ('zdanie', ['wybor', 'luka', 'pisanie', 'pisanie'])]:
        app.js(f"S.formy={{wybor:true,luka:true,pisanie:true,zdanie:true,{k}:false}}; 0")
        assert wszystkie() == ma, (k, wszystkie())
    app.js("S.formy={wybor:false,luka:false,pisanie:false,zdanie:false}; 0"); assert set(wszystkie()) == {'fiszka'}
    app.js("S.formy=undefined; S.bezPisania=true; 0"); assert set(wszystkie()) == {'fiszka'}


@scenario
def jak_sie_uczyc(new):
    """arkusz: zestawy, bez dźwięku (nic nie czyta, trening bez słuchania), kierunek na zmianę, po rundzie bez pytania"""
    app = new(); P = app.page; app.go('slowka'); app.click('#jakw')
    assert P.locator('[data-z=pelna][aria-pressed=true]').count() == 1
    app.click('[data-z=bezpisania]'); assert app.js("[S.formy.wybor,S.formy.luka,S.formy.pisanie,S.formy.zdanie,S.bezPisania]") == [True, False, False, False, False]
    app.click('#f-luka'); assert P.locator('[data-z][aria-pressed=true]').count() == 0 and app.js("(()=>{const x=document.querySelector('.arkb'); return x.scrollHeight<=x.clientHeight&&x.scrollWidth<=x.clientWidth})()"), 'własny zestaw; arkusz bez przewijania'
    app.click('#jcicho'); assert app.js("[S.cicho,wolno('sluch'),wolno('mowa')]") == [True, False, False]
    app.click('[data-co=kier][data-v=mix]'); app.click('[data-co=runda][data-v=dalej]'); app.click('.arkx')
    app.js("window.CZYT=[]; tts=(t,s,e,l)=>CZYT.push(t); S.bezPisania=true; S.formy=undefined; S.bezPiatek=true; WORDS.slice(0,12).forEach(w=>S.srs[w.id]={ivl:1,reps:1,lapses:0,due:1}); S.dueN=0; save()")
    app.go('fiszki/due')
    for _ in range(10): P.keyboard.press(' '); P.keyboard.press('1')
    assert P.locator('#runda').count() == 0 and P.locator('#flash').count() == 1 and app.js('CZYT.length') == 0


@scenario
def wieczor(new):
    """tryb wieczorny: 60 kart samymi przesunięciami w prawo, żadnego innego ekranu; liczy się jak zwykłe fiszki; cofanie i wyjście"""
    app = new(save={'newN': 5}, ruch=False); P = app.page; app.go('start'); app.go('wieczor')

    def przesun(w_prawo=True):
        r = P.locator('#wk').bounding_box(); m = P.mouse; y = r['y'] + 60
        a, b = (100, 300) if w_prawo else (300, 100)
        m.move(a, y); m.down(); m.move(b, y, steps=4); m.up()

    for i in range(60):
        przesun()
        assert P.locator('#wk').count() == 1 and P.locator('#flash, #piatka, #wybbox, #writebox, #runda, #ark, .fin').count() == 0, i
        assert P.locator('.wt').count() == 0, 'następna karta zaczyna zakryta'
    assert app.js("S.days[today()]") == 60 and app.js("S.xp") >= 60 and app.js("Object.keys(S.srs).length") >= 40
    przed = P.locator('.wp').inner_text(); ile = app.js("Object.keys(S.srs).length")
    przesun(False); assert app.js("S.days[today()]") == 61 and P.locator('.wp').inner_text() != przed
    app.click('#undo'); assert app.js("S.days[today()]") == 60 and P.locator('.wp').inner_text() == przed and app.js("Object.keys(S.srs).length") == ile and P.locator('.wt').count() == 1
    P.go_back(); P.wait_for_timeout(150); assert app.js('location.hash') == '#/wieczor' and P.locator('#wk').count() == 1, '„wstecz” nie wyrzuca'
    app.click('#wyjdz'); P.wait_for_timeout(200); assert app.js('location.hash') == '#/start' and app.js("!document.body.classList.contains('wieczor')")


@scenario
def nowe_z_kafelka(new):
    """nowe z kafelka w trakcie etapu powtórek nie zaliczają powtórek, za to zdejmują etap nowych; potem „Jeszcze 5”"""
    app = new(save={'newN': 3, 'bezPisania': True, 'bezPiatek': True}); P = app.page
    app.js("WORDS.slice(0,4).forEach(w=>S.srs[w.id]={ivl:1,reps:1,lapses:0,due:1}); save(); startSession(20)"); P.wait_for_timeout(120)
    assert app.js("SES.steps[0][0]") == 'fiszki/due'
    app.go('start'); app.click('#tnowe'); P.wait_for_timeout(120)
    for _ in range(3): P.keyboard.press(' '); P.keyboard.press('3')
    assert app.js("[SES.i,!!SES.fin,SES.steps.some(s=>s[0]==='fiszki/new'),S.noweDzien===today()]") == [0, False, False, True]
    app.js("endSession(); route()"); app.go('start'); app.go('fiszki/new')
    for _ in range(3): P.keyboard.press(' '); P.keyboard.press('3')
    app.click('#jeszcze5'); assert app.text('.cnt') == '1 z 5'
    assert not app.js("planSteps(20).some(s=>s[0]==='fiszki/new')")


@scenario
def skojarzenie(new):
    """po trzeciej pomyłce z rzędu apka raz proponuje skojarzenie; widać je pod odpowiedzią"""
    app = new(save={'bezPisania': True}); P = app.page
    app.js("window.X=WORDS[0]; S.srs={[X.id]:{ivl:0,reps:3,lapses:2,z:2,due:1}}; save()"); app.go('fiszki/due'); P.keyboard.press(' '); P.keyboard.press('1'); P.wait_for_timeout(150)
    assert P.locator('#skform').count() == 1
    P.fill('#sktxt', 'mój haczyk'); app.click('#skform .btn'); assert app.js('S.skoj[X.id]') == 'mój haczyk'
    app.click('#rpow'); P.keyboard.press(' '); assert 'mój haczyk' in app.text('#flash')


@scenario
def spokojne_tlumaczenie(new):
    """tłumaczenia: jeden rząd przycisków pod polem, reszta w menu; wynik bez powtórzeń, przyciski obok siebie"""
    app = new(); P = app.page
    app.js("window.Z=SENT.find(s=>s.hint&&s.de.some(d=>d.includes('wüsste er'))); mixQueue=()=>[Z,...SENT.slice(0,7)]; 0"); app.go('tlumacz/mix')
    y = [b['y'] for b in (P.locator(x).bounding_box() for x in ('#hint', '#tnie', '#twiem'))]; assert max(y) - min(y) < 2 and P.locator('#view .card #glosno').count() == 0
    P.fill('#ans', 'Er tut so Als er wusste alles'); app.click('#check'); app.click('#check')
    assert app.text('#fb').count('wüsste') == 1 and app.text('#fb').count('wusste') == 1 and 'umlaut, zły szyk' in app.text('#fb')
    a, b = (P.locator(f'[data-ok="{k}"]').bounding_box() for k in (0, 1)); assert abs(a['y'] - b['y']) < 2 and a['y'] + a['height'] > 800
    app.click('.exmenu>summary'); assert P.locator('#ark #report').count() == 1; app.click('.arkx'); app.click('[data-ok="0"]')
    app.click('.exmenu>summary'); assert P.locator('#ark #report').count() == 1, 'zgłoszenie także przy następnym zdaniu'
    app.click('#glosno'); assert P.locator('#pokazw').count() == 1 and app.js('S.glosno')


@scenario
def umlaut_w_zdaniu(new):
    """całe zdanie z samym błędem w umlaucie: zaliczone na żółto, z zaznaczonym miejscem; inny błąd obok nadal nie przechodzi"""
    app = new(); P = app.page
    app.js("window.Z=SENT.find(s=>s.de.some(d=>d.includes('wüsste er'))); mixQueue=()=>[Z,...SENT.slice(0,7)]; 0"); app.go('tlumacz/mix')
    P.fill('#ans', 'Er tut so, als wusste er alles'); app.click('#check')
    assert P.locator('.fb-almost .morf b').inner_text() == 'wüsste' and P.locator('.you .bad').inner_text() == 'wusste' and P.locator('[data-ok="0"]').count() == 0
    app.page.screenshot(path=str(OUT / 'umlaut.png')); app.click('[data-ok="1"]'); assert app.js("S.srs[Z.id].lapses") == 0 and app.text('.cnt') == '2 z 8'
    assert app.js("[judgeZdanie('Er tut so, als wusste er alle',Z.de),judge('wurde',['würde'])]") == [False, False]


@scenario
def synonimy_na_fiszce(new):
    """na odwróconej fiszce widać synonimy z listy, bez samego słówka"""
    app = new()
    assert app.js("synonimyDla({de:'sowieso'})") == ['ohnehin']
    assert app.js("synonimyDla({de:'die Alm'})") == []
    assert app.js("synonimyDla({de:'die Firma'})") == ['das Unternehmen', 'der Betrieb']
    assert app.js("synonimyDla({de:'das Haus',syn:['Gebäude','Haus']})") == ['Gebäude']
    assert app.js("SYNONIMY.trim().split('\\n').every(l=>l.split(';').length>1)")
    app.js("vFiszki([WORDS.find(w=>w.de==='sowieso')])"); app.page.wait_for_timeout(100)
    app.js("S.bezPiatek=true"); app.js("vFiszki([WORDS.find(w=>w.de==='sowieso')])"); app.page.wait_for_timeout(100)
    if app.page.locator('#pokaz').count():
        app.click('#pokaz'); assert 'ohnehin' in app.text('.syny')


@scenario
def slowka_do_rozmowy(new):
    app = new(save={})
    talie = ['dopelnienia', 'zapchaj', 'kiedy', 'da', 'rozmowa3']
    # częste słowa do rozmowy są w pierwszych nowych słówkach, w trybie biznesowym ich nie ma
    assert app.js(f"{json.dumps(talie)}.every(t=>newQueue(10).some(w=>w.deck===t))")
    assert app.js("WORDS.filter(w=>w.deck==='zapchaj').every(w=>w.ex.includes('[')&&w.expl)")
    app.js("S.mode='sgh'"); assert app.js(f"newQueue(20).every(w=>!{json.dumps(talie)}.includes(w.deck))"); app.js("S.mode='ogolny'")
    # każdy dział gramatyki ma co najmniej 30 zdań z trzema złymi odpowiedziami
    zle = app.js("CHAPTERS.filter(c=>chapterDrill.TYPES.wybor.from(c.id).length<30).map(c=>c.id)"); assert zle == [], zle
    app.go('slowka/zapchaj'); app.page.screenshot(path=str(OUT / 'zapchaj.png'))


@scenario
def ocena_zdania(new):
    """„Zbuduj zdanie”: miejsce czasownika i końcówki; w zdaniach z apki zero fałszywych błędów, dobre zdanie tylko „wygląda dobrze”"""
    app = new(); app.js('PACZKA_PELNA()')
    zle = ['Ich bist müde.', 'Morgen ich gehe ins Kino.', 'Ich jeden Tag Kaffee trinke.', 'Ich bleibe zu Hause, weil ich bin krank.', 'Ich bleibe zu Hause weil ich bin krank',
           'Ich will lernen die Sprache.', 'Ich fahre mit das Auto.', 'Das ist ein Frau.', 'Ich habe einen Auto.', 'Das ist für der Mann.', 'Ein gute Freund hilft.', 'Wenn das Wetter ist schön, gehen wir.']
    dobre = ['Meine Schwester und ich kommen morgen.', 'Kann er kommen?', 'Die Frau, die Wasser trinkt, ist nett.', 'Ist das Liebe?', 'Ich lade am Freitag Freunde ein.',
             'Weil er kommt freue ich mich', 'Er sagt, er habe keine Zeit.', 'Um der Frau zu helfen, komme ich.', 'Ich wohne seit einem Monat in der Schweiz.']
    assert app.js(f'{json.dumps(zle)}.filter(s=>!bledyZdania(s).length)') == []
    assert app.js(f'{json.dumps(dobre)}.map(s=>[s,bledyZdania(s)]).filter(x=>x[1].length)') == []
    korpus = """[...SENT.flatMap(s=>s.de),...WORDS.map(w=>w.ex.replace(/[\\[\\]]/g,'')),...DLG.flatMap(d=>d.lines.map(l=>l.de)),
      ...[window.GRAMSENT,window.GRAMSENT2,window.GRAMSENT3,window.GRAMSENT4].flatMap(g=>(g||'').split('\\n').map(l=>l.split('|')[1]||'').filter(x=>x.includes('**')).map(x=>x.replace(/\\*\\*/g,'')))]"""
    assert app.js(korpus + '.map(s=>[s,bledyZdania(s)]).filter(x=>x[1].length)') == []
    app.js("const t=Date.now(); WORDS.filter(w=>/^der /.test(w.de)).slice(0,3).forEach((w,i)=>{ S.srs[w.id]={ivl:1,reps:1,due:1,t:t+i}; }); save()")
    app.go('cwicz/zbuduj')
    slowa = app.text('.prompt').split(' · ')
    app.page.fill('#ti', 'Ich sehe ' + ', '.join(slowa) + '.'); app.click('#go'); app.page.wait_for_selector('#fb')
    assert 'poprawne' not in app.text('#fb').lower()
    app.go('start'); app.go('cwicz/zbuduj'); app.click('#inne')
    app.page.fill('#ti', 'Ich bist hier mit ' + ' '.join(app.text('.prompt').split(' · '))); app.click('#go'); app.page.wait_for_selector('#fb'); assert app.page.locator('#fb.fb-bad').count(), app.text()
    assert 'nie pasuje' in app.text('#fb')


@scenario
def wiecej_szykow(new):
    app = new()
    for wz, ma in (('Ich warte am Bahnhof auf dich.', ['Am Bahnhof warte ich auf dich.']), ('Ich treffe dich um halb acht.', ['Um halb acht treffe ich dich.']),
                   ('Ich komme nicht heute.', []), ('Ich bitte dich um acht Euro.', []), ('Ich habe ein Zimmer im Zentrum gefunden.', [])):
        assert app.js('zSzykiem([%r]).slice(1)' % wz) == ma, wz
    assert app.js("judgeZdanie('Aus Polen bin ich mit dem Auto gekommen',SENT.flatMap(s=>s.de[0].includes('aus Polen gekommen')?s.de:[]))") is True
