"""Scenariusze: tłumacz, słownik, dodawanie i edycja słówek."""
import datetime, json, pathlib, re

from apka import *
from t6_chmura_reszta import Baza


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
    """podpowiedzi w trakcie pisania: jedno dotknięcie dodaje, kursor zostaje; strzałki i Enter; mieszczą się na ekranie"""
    app = new(); slowniki(app); app.go('dodaj'); app.js('PACZKA_GOTOWA()'); P = app.page
    pisz = lambda t: (P.fill('#dde', ''), P.type('#dde', t), P.wait_for_timeout(150))
    pisz('zam'); t = [x.split('\n')[0] for x in P.locator('#dpod li').all_inner_texts()]
    assert len(t) == 6 and all(any(d in x for x in t) for d in ('das Schloss', 'die Burg', 'der Reißverschluss')), t
    m = app.js("(()=>{const r=x=>document.querySelector(x).getBoundingClientRect(); return {dol:r('#dpod').bottom, uml:innerHeight, min:Math.min(...[...document.querySelectorAll('#dpod li')].map(l=>l.offsetHeight)), pole:r('#dde').top, gora:r('#top').bottom}})()")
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
    app.rozwin(); app.click('[data-edit="my:das Haus"]'); P.locator('.edyt [data-zn]', has_text='budynek').click(); app.click('.edyt .btn.primary')
    assert app.js("S.custom.find(w=>w.de==='das Haus').pl").startswith('budynek') and P.locator('.edyt').count() == 0 and P.locator('#talia li').count() == 71 and 'budynek' in app.text('#talia')
    app.rozwin(); app.click('[data-edit="my:Wort3"]'); P.fill('.edyt [name=de]', 'der Wortdrei'); P.keyboard.press('Enter'); assert app.js("!!BY_ID['my:der Wortdrei']&&!BY_ID['my:Wort3']") and 'der Wortdrei' in app.text('#talia')
    app.rozwin(); app.click('[data-edit="my:Wort4"]'); app.click('.edyt [data-anuluj]'); assert P.locator('.edyt').count() == 0
    # zaznaczone do nowego folderu, cofnięcie
    app.go('slowka/my'); app.js("S.srs['my:Wort0']={ivl:9,due:1,reps:2}; save()"); app.click('.menu-more>summary'); app.click('#zazn'); app.click('.zw b >> nth=0'); app.click('.zw b >> nth=1'); assert 'Zaznaczone: 2' in app.text('#zile') and P.locator('#pop').is_hidden(), 'zaznaczanie nie otwiera tłumaczenia'
    P.select_option('#zfold', '+'); P.fill('.nowyf input', 'HP'); P.keyboard.press('Enter'); P.wait_for_timeout(80)
    assert app.js("deckWords('f:'+S.folders[0].id).map(w=>w.de)") == ['Wort0', 'Wort1']; app.click('#snack button'); assert app.js("S.custom.some(w=>w.f)") is False
    # usunięcie i „Cofnij” oddaje słówka z postępem
    app.click('.menu-more>summary'); app.click('#zazn'); app.click('.zw >> nth=0'); app.click('.zw >> nth=1'); app.click('#zusun'); assert app.js("[S.custom.length,!!S.srs['my:Wort0'],S.gone['wort0']]") == [69, False, 1]
    app.click('#snack button'); assert app.js("[S.custom.length,S.srs['my:Wort0'].ivl,!!S.gone['wort0'],!!BY_ID['my:Wort1']]") == [71, 9, False, True]
    app.click('.menu-more>summary'); app.click('#zazn'); app.click('#zwsz'); assert 'Zaznaczone: 71' in app.text('#zile'); app.click('#zkon'); assert P.locator('#zbar').count() == 0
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
    app.go('slowka/my'); app.rozwin(); app.click('[data-del="my:das Haus"]'); assert 'das Haus' not in app.js(S) and app.page.locator('#snack').count() == 1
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
    app.page.fill('#dbulk', 'kość;der Knochen\ntaniec;Tanz\nżaba;der Frosch'); app.click('#dgo'); app.click('.pdodaj'); app.page.wait_for_timeout(700)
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
    w = a.js("S.custom.find(w=>w.de==='der Quabbel')"); assert w['syn'] == ['Sack', 'Tasche', 'Tüte'] and w['ex'] == '', w   # zdanie bez tłumaczenia się nie dopisuje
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
    wpisz(b, 'quabbel'); b.page.wait_for_function("S.custom.some(w=>w.de==='der Quabbel'&&w.pl==='kwabel'&&w.syn)")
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
def gwiazdka_slowka(new):
    """gwiazdka: pierwsze dotknięcie dodaje do „Moich”, drugie usuwa, „Cofnij” przywraca, postęp z talii zostaje"""
    app = new(); P = app.page
    app.go('slowka/ski'); i = app.js("document.querySelector('[data-star]').dataset.star"); g = f'[data-star="{i}"]'
    app.js(f"S.srs[{json.dumps(i)}]={{ivl:5,ease:2,reps:1,lapses:0,due:1,t:1}}")
    ma = f"[S.custom.length, deckWords('my').some(w=>w.de===BY_ID[{json.dumps(i)}].de), document.querySelector({json.dumps(g)}).classList.contains('on')]"
    assert app.js(ma) == [0, False, False]
    app.rozwin(); app.click(g); assert app.js(ma) == [1, True, True]
    app.rozwin(); app.click(g); assert app.js(ma) == [0, False, False] and app.js(f"S.srs[{json.dumps(i)}].ivl") == 5
    app.click('#snack button'); assert app.js(ma) == [1, True, True]
    app.rozwin(); app.click(g); app.rozwin(); app.click(g); assert app.js(ma) == [1, True, True] and app.js("Object.keys(S.gone).length") == 0
    app.rozwin(); app.click(g); P.reload(); P.wait_for_timeout(400); app.go('slowka/ski'); assert app.js(ma) == [0, False, False]
    # gwiazdka po błędzie w teście dnia, bez własnej kopii
    app.js(f"addCustomStar(BY_ID[{json.dumps(i)}]); save(); route()"); assert app.js(ma) == [0, True, True]
    app.rozwin(); app.click(g); assert app.js(ma) == [0, False, False] and app.js('Object.keys(S.stars).length') == 0
    app.click('#snack button'); assert app.js(ma) == [0, True, True]
    app.go('regio/s/k0'); app.click('[data-rg]'); assert app.js('S.custom.length') == 1; app.click('[data-rg]'); assert app.js('S.custom.length') == 0


@scenario
def synonimy_w_oknie(new):
    """okno po dotknięciu słowa pokazuje synonimy; dotknięcie synonimu otwiera go i można go dodać"""
    app = new(); P = app.page; P.evaluate("PACZKA_PELNA()")
    app.js("document.querySelector('#view').innerHTML='<p>'+tap('Das Haus ist alt.')+'</p>'"); P.locator('.w', has_text='Haus').click()
    app.click('#pwiecej'); P.wait_for_selector('#psyn button'); assert 'Heim' in app.text('#psyn')
    P.locator('#psyn button', has_text='Heim').click(); P.wait_for_function("document.querySelector('#pm b')?.textContent==='das Heim'")
    app.click('#padd'); P.wait_for_timeout(100); assert app.js("S.custom.some(w=>w.de==='das Heim')")


@scenario
def pole_nie_skacze(new):
    """tłumaczenie na telefonie: przyciski stoją pod polem z klawiaturą i bez; dotknięcie nie zdejmuje fokusu przed kliknięciem"""
    app = new(); P = app.page; app.go('tlumacz/mix'); y = "Math.round(document.querySelector('#check').getBoundingClientRect().top+scrollY)"
    P.locator('#ans').focus(); a = app.js(y); app.js("document.documentElement.style.setProperty('--kb','336px')"); assert app.js(y) == a
    app.js("document.querySelector('#ans').blur()"); assert app.js(y) == a
    assert app.js("(()=>{const r=x=>document.querySelector(x).getBoundingClientRect(), c=r('#check'), a=r('#ans'); return c.top>a.top&&c.bottom<a.bottom})()"), 'strzałka w polu'
    P.locator('#ans').fill('Ich'); assert app.js("(()=>{ const e=new MouseEvent('mousedown',{bubbles:true,cancelable:true}); document.querySelector('#check').dispatchEvent(e); return e.defaultPrevented; })()")
    app.click('#check'); assert P.locator('#fb').is_visible() and app.js("getComputedStyle(document.documentElement).getPropertyValue('--kb')") == '0px'


@scenario
def tlumacz_z_polskiego(new):
    """zaznaczone polskie słowo: tłumacz podaje niemieckie i pozwala je dodać; niemieckie działa jak dawniej"""
    app = new(); P = app.page; app.go('ucz')
    def zaznacz(t, lang=None):
        app.js(f"""(()=>{{ getSelection().removeAllRanges(); $('#tr .x')?.click(); let p=$('#proba'); if(!p){{ p=document.createElement('p'); p.id='proba'; $('#view').prepend(p); }}
          p.textContent={t!r}; p.lang={lang or ''!r}; const r=document.createRange(); r.selectNodeContents(p); getSelection().addRange(r); }})()""")
        P.wait_for_selector('#trchip'); app.click('#trchip'); P.wait_for_function("$('#tr .pl')&&!$('#tr .pl').classList.contains('muted')")
        return app.text('#tr .pl')
    for pl, de in (('opłata', 'die Gebühr'), ('opłatę.', 'die Gebühr'), ('kawa', 'der Kaffee'), ('dom', 'das Haus')):
        assert de in zaznacz(pl), (pl, app.text('#tr .pl'))
    assert 'Haus' in app.text('#tr .pl'); app.click('#tr [data-tradd]'); assert app.js("S.custom.map(w=>[w.de,w.pl])") == [['das Haus', 'dom']]
    assert 'Jako polskie słowo' in zaznacz('Dom')
    assert 'opłata' in zaznacz('die Gebühr', 'de') and P.locator('#trsay').is_visible()
    app.errors.clear()


@scenario
def dwa_dotkniecia_zajety_telefon(new):
    """dwa szybkie dotknięcia dodają słowo, nawet gdy po pierwszym strona przez chwilę nie odpowiada"""
    app = new(); slowniki(app, 'kwaksik'); app.js("PACZKA_GOTOWA()"); P = app.page
    app.js("document.querySelector('#view').innerHTML='<p>'+tap('Das Quaxwort ist hier.')+'</p>'; document.addEventListener('click',()=>{ const k=performance.now(); while(performance.now()-k<700); },{once:true})")
    P.locator('.w', has_text='Quaxwort').dblclick(); P.wait_for_selector('#pform')
    app.errors.clear()


@scenario
def synonim_w_zdaniu(new):
    """słowo o tym samym znaczeniu w tłumaczeniu zdania nie jest błędem; inne słowo nadal jest"""
    app = new(); app.go('ucz'); app.js("PACZKA_PELNA()")
    o = lambda v, m: app.js(f"(()=>{{ const r=SYNZD.ocen({v!r},[{m!r}]); return [judgeZdanie(r.val,[{m!r}]), r.pary]; }})()")
    for v, m in (('Das Kind ist unhöflich.', 'Das Kind ist unartig.'), ('Er ist ein unhöflicher Mann.', 'Er ist ein unartiger Mann.'), ('Der Abfall ist hier.', 'Der Müll ist hier.'), ('Wir reinigen die Küche.', 'Wir putzen die Küche.')):
        ok, pary = o(v, m); assert ok is True and len(pary) == 1, (v, ok, pary)
    for v, m in (('Das Kind ist artig.', 'Das Kind ist unartig.'), ('Das Kind ist groß.', 'Das Kind ist klein.'), ('Die Abfall ist hier.', 'Der Müll ist hier.')):
        assert o(v, m)[0] is False, (v, m, o(v, m))
    app.js("vTlumacz([{id:'x',pl:'Sprzątamy kuchnię.',de:['Wir putzen die Küche.'],hint:''}])"); app.page.wait_for_selector('#ans')
    app.page.fill('#ans', 'Wir reinigen die Küche.'); app.click('#check'); app.page.wait_for_selector('#synzd'); assert 'znaczy to samo' in app.text('#synzd')

@scenario
def podglad_zestawu(new):
    """wklejona lista najpierw jako tabela: odznaczanie i poprawki, dodaje się tylko zaznaczone; link do Quizleta daje instrukcję"""
    app = new(); slowniki(app); P = app.page
    app.go('dodaj'); app.js("document.querySelector('#dzestaw').open=true")
    P.fill('#dbulk', 'der Xapfel\tjabłko\nder Xbaum\tdrzewo\nxgehen = iść'); app.click('#dgo')
    assert P.locator('.pzes tbody tr').count() == 3 and app.js('S.custom.length') == 0 and '(3)' in app.text('.pdodaj')
    app.click('.pzes tbody tr:nth-child(2) [type=checkbox]'); P.fill('.pzes tbody tr:nth-child(1) [name=pl]', 'jabłuszko'); assert '(2)' in app.text('.pdodaj')
    app.click('.pdodaj'); assert app.js("S.custom.map(w=>w.de+'='+w.pl).sort()") == ['der Xapfel=jabłuszko', 'xgehen=iść'] and P.locator('.pzes').count() == 0 and P.input_value('#dbulk') == ''
    # zaznacz i odznacz wszystkie; „Anuluj” nic nie dodaje
    P.fill('#dbulk', 'a1\tb1\na2\tb2'); app.click('#dgo'); app.click('.pwsz'); assert P.locator('.pdodaj').is_disabled(); app.click('.panuluj'); assert app.js('S.custom.length') == 2
    # kilka linii wklejonych w zwykłe pole też idzie przez podgląd, również w arkuszu „+”
    wklej = "(()=>{const d=new DataTransfer(); d.setData('text','xeins\\tjeden\\nxzwei\\tdwa'); document.querySelector('#dde').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))})()"
    app.go('start'); app.click('#nav a[data-id=dodaj]'); app.js(wklej); assert P.locator('#ark .pzes tbody tr').count() == 2 and app.js('S.custom.length') == 2
    app.click('#ark .pdodaj'); assert app.js('S.custom.length') == 4; app.click('.arkx'); P.wait_for_timeout(300)
    # link do Quizleta: instrukcja zamiast pobierania (zapora pilnuje, że nic nie wychodzi)
    app.go('slowka'); app.click('#zlinku'); P.fill('#ark textarea', 'https://quizlet.com/pl/1093484843/slowka-kol1-flash-cards/?i=4egow2&x=1jqY'); app.click('#ark .btn.primary')
    assert 'Eksportuj' in app.text('#ark') and 'nie pobiera' in app.text('#ark')
    app.click('#ark .arkt .btn'); P.wait_for_selector('#dbulk'); assert app.js("document.querySelector('#dzestaw').open")
