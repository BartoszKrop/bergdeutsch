"""Scenariusze: trasy, nagłówki, fiszki, mikrofon, kopia, test dnia, profile, gry, stary zapis."""
import datetime, json, pathlib, re

from apka import *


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
    """podstrony na telefonie: treść od 170 px, opis najwyżej w jednej linii; pole dotyku przycisków poza tekstem (razem z ::after) ma co najmniej 40 px"""
    for mode in ('ogolny', 'sgh'):
        app = new(mode=mode)
        for name in app.js('Object.keys(ROUTES)') + ['slowka/alltag', 'regio/s', 'gramatyka/przymiotnik', 'dialogi/' + app.js('DLG[0].id')]:
            app.go(name)
            h, p = app.js("(()=>{const h=document.querySelector('#view .ph:not(.exh)'); if(!h||!h.children.length) return [0,0]; const p=h.querySelector('p'); return [h.getBoundingClientRect().bottom,p?p.offsetHeight:0]})()")
            assert h <= 170 and p <= 26, (mode, name, h, p)
            male = app.js("[...document.querySelectorAll('#view button, #view summary, #view select, #view .btn')].filter(e=>{ const a=getComputedStyle(e,'::after'), p=a.content!=='none'&&a.position==='absolute', d=(k,o)=>Math.max(o,p&&parseFloat(a[k])||0); return e.offsetParent&&(d('height',e.offsetHeight)<40||d('width',e.offsetWidth)<40); }).map(e=>e.outerHTML.slice(0,80))")
            assert not male, (mode, name, male[:3])


@scenario
def fiszki(new):
    app = new(); app.js('S.bezPisania=true')
    app.go('fiszki/new')
    app.piatka()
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
    app = new(ruch=True); app.js("window.CZYT=[]; tts=(t,s,e,l)=>CZYT.push([l,t]); S.rev=true; const w=WORDS.find(w=>w.de==='das Portemonnaie'); S.srs={[w.id]:{ivl:3,ease:2.4,reps:3,lapses:0,ok:3,stage:1,p:70,pi:3,due:1}}; save(); go('fiszki/due')"); app.page.wait_for_timeout(100)
    assert app.page.locator('#writebox').count() == 1 and app.js("CZYT.map(x=>x[0])") == ['pl-PL']
    app.click('#jak'); app.click('[data-z=fiszki]'); app.click('.arkx'); assert app.page.locator('#flash').count() == 1 and app.js("CZYT.at(-1)[0]") == 'pl-PL'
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
    app.click('#mic'); app.js("wynik('Hallo',false); R.at(-1).onend()"); assert app.js('MIK.slucha') and 'Hallo' in app.text('#mikpas')  # pauza (Safari: bez wyniku końcowego) nie kończy
    P.wait_for_timeout(250); assert app.js('R.at(-1).on') == 1; app.js("wynik('zusammen')"); assert 'Hallo zusammen' in app.text('#mikpas') and app.js('MIK.slucha')
    app.click('#mikpas button'); P.wait_for_timeout(60); assert 'Usłyszane: Hallo zusammen' in app.text('#out') and P.locator('#mikpas').count() == 0 and app.text('#mic') == napis
    for kod, slowo in (('not-allowed', 'zgody'), ('network', 'internetu')):
        app.click('#mic'); app.js(f"R.at(-1).onerror({{error:'{kod}'}}); R.at(-1).onend()"); assert slowo in app.text('#toast') and app.text('#mic') == napis
    app.click('#mic'); app.click('#mic'); P.wait_for_timeout(50); assert not app.js('MIK.slucha')
    # cisza: telefon przerywa, apka słucha dalej, dopiero po 30 s kończy sama
    app.js("window.ZEGAR=Date.now; window.T0=0; Date.now=()=>ZEGAR()+T0; 0"); app.click('#mic'); app.js("R.at(-1).onerror({error:'no-speech'}); R.at(-1).onend()"); P.wait_for_timeout(250); assert app.js('MIK.slucha')
    app.js('T0=31000; 0'); P.wait_for_timeout(700); assert not app.js('MIK.slucha') and 'Nic nie' in app.text('#toast'); app.js('Date.now=ZEGAR; 0')
    app.click('#mic'); app.js("speak('Hallo')"); assert app.js('R.at(-1).ab') == 1 and not app.js('MIK.slucha')
    app.click('#mic'); app.go('start'); assert app.js('R.at(-1).ab') == 1 and not app.js('MIK.slucha')
    app.go('wymowa'); app.click('[data-tab=pytania]'); app.click('#mic'); app.js("wynik('Ja')"); app.js("wynik('gern')"); assert app.js("document.querySelector('#ans').value") == 'Ja gern' and app.js('MIK.slucha')
    app.click('[data-tab=shadow]'); assert not app.js('MIK.slucha')
    app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); assert 'Stop' in app.text('#rec'); app.click('#rec'); P.wait_for_timeout(50); assert P.locator('#out audio').count() == 1 and app.js('TR.every(t=>!t.on)')
    app.click('#rec'); app.go('start'); app.js('puscic()'); P.wait_for_timeout(30); assert app.js('TR.length') == 2 and app.js('TR.every(t=>!t.on)'), 'mikrofon został włączony'
    app.go('wymowa'); app.click('[data-tab=shadow]'); app.click('#rec'); app.js('odmow()'); P.wait_for_timeout(30); assert 'zgody' in app.text('#out') and P.locator('#rec').is_enabled()
    app.go('dodaj'); ikona = app.js("document.querySelector('#dmic').innerHTML"); app.click('#dmic'); app.js("wynik('Hund.')"); app.click('#mikpas button'); P.wait_for_timeout(50); assert app.js("document.querySelector('#dde').value") == 'Hund' and app.js('S.custom.length') == 0 and app.js("document.querySelector('#dmic').innerHTML") == ikona
    app.go('mowienie'); app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); app.click('#rec'); P.wait_for_timeout(50); assert P.locator('#out audio').count() == 1 and app.js('TR.every(t=>!t.on)')
    app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); assert 'Stop' in app.text('#rec') and P.locator('#out audio').count() == 0
    app.click('#rec'); P.wait_for_timeout(50); assert P.locator('#out audio').count() == 1, 'drugie nagranie na tym samym ekranie'
    # wymowa: nagranie obok rozpoznawania (komputer), osobnym przyciskiem na telefonie; znika przy następnym zdaniu
    app.go('wymowa'); app.click('#mic'); app.js('puscic()'); P.wait_for_timeout(30); app.js("wynik('Hallo')"); app.click('#mikpas button'); P.wait_for_timeout(500)
    assert P.locator('#nagr audio').count() == 1 and '%' in app.text('#out') and app.js('TR.every(t=>!t.on)'); app.click('#next'); assert P.locator('audio[data-nag]').count() == 0
    app.js("Object.defineProperty(navigator,'userAgent',{get:()=>'iPhone',configurable:true}); 0"); app.click('#next'); app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); app.click('#rec'); P.wait_for_timeout(50)
    assert P.locator('#nagr audio').count() == 1 and app.js('TR.every(t=>!t.on)'); app.go('start'); assert P.locator('audio[data-nag]').count() == 0
    app.go('mowienie'); app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); app.click('#rec'); P.wait_for_timeout(50)
    # wyjście i „Następne” gaszą mikrofon i kasują nagranie w tej samej chwili
    app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); assert app.js("(document.querySelector('#other').click(), TR.every(t=>!t.on) && !MIK.nagrywa)")
    # głos nigdzie nie zostaje: ani nowa, ani dawna baza nagrań
    app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); app.click('#rec'); P.wait_for_timeout(50); app.js("window.AU=document.querySelector('#out audio')"); app.go('start'); assert app.js("!AU.hasAttribute('src')")
    P.evaluate("new Promise(ok=>{ const r=indexedDB.open('bergdeutsch-nagrania',1); r.onupgradeneeded=()=>r.result.createObjectStore('takes'); r.onsuccess=()=>{ r.result.close(); ok(1); }; })")
    P.reload(); P.wait_for_timeout(500); assert 'bergdeutsch-nagrania' not in P.evaluate("indexedDB.databases().then(l=>l.map(x=>x.name))")
    app.go('wymowa'); app.click('[data-tab=shadow]')
    for _ in range(3):
        app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); assert app.js("(document.querySelector('#next').click(), TR.every(t=>!t.on) && !MIK.nagrywa)")
        app.click('#rec'); app.js('puscic()'); P.wait_for_timeout(30); app.click('#rec'); P.wait_for_timeout(50); assert P.locator('#out audio').count() == 1
        assert app.js("(window.AU=document.querySelector('#out audio'), document.querySelector('#next').click(), !AU.isConnected && !AU.hasAttribute('src'))")
    # telefon, który zamyka poprzednie słuchanie z opóźnieniem: następne czeka, zamiast przepaść
    app.click('[data-tab=wymowa]'); app.js("SpeechRecognition.prototype.abort=function(){ this.on=0; window.STARE=this; }")
    app.click('#mic'); n = app.js('R.length'); app.click('#next'); app.click('#mic'); assert app.js('R.length') == n + 1 and not app.js('R.at(-1).on')
    app.js('STARE.onend()'); P.wait_for_timeout(30); assert app.js('R.at(-1).on') == 1
    app.js("R.at(-1).onerror({error:'aborted'}); R.at(-1).on=0; R.at(-1).onend()"); P.wait_for_timeout(400); assert app.js('R.at(-1).on') == 1 and app.js('MIK.slucha')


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
        app.go('slowka')
        if mode=='ogolny': assert app.js("document.querySelector('.back').getAttribute('href')") == '#/ucz'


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
    while app.page.locator('[data-usun]').count(): app.click('[data-usun]')
    app.page.fill('#grl input', 'Test')
    app.click('#go')
    for wid in app.js("[...document.querySelectorAll('.pair[data-k=de]')].map(b=>b.dataset.id)"):
        app.click(f'.pair[data-k=de][data-id="{wid}"]')
        app.click(f'.pair[data-k=pl][data-id="{wid}"]')
    app.page.wait_for_selector('#again')
    assert app.js('S.bestMatch') > 0


@scenario
def gra_pojedynek(new):
    app = new()
    app.go('pojedynek')
    app.click('#go')
    app.page.wait_for_selector('#duel .side')
    word = app.text('#duel .s0 .prompt')
    right = app.js(f"gWords().find(w=>w.de==={json.dumps(word)}).pl")
    app.page.locator(f'#duel .s0 [data-o={json.dumps(right, ensure_ascii=False)}]').click()
    app.page.wait_for_function("document.querySelector('#duel .s0 small')?.textContent.includes('1:0')")
    app.go('start')
    assert app.page.locator('#duel').count() == 0


@scenario
def gry_material(new):
    """słówka do gier: folder albo kategoria, jeden zapamiętany wybór we wszystkich grach; za mało słówek wyłącza Start"""
    app = new(); P = app.page
    app.js("""S.folders=[{id:'f1',n:'Narty <b>'},{id:'f2',n:'Dwa'}];[['der Lift','wyciąg'],['die Piste','trasa'],['das Seil','lina'],['der Helm','kask'],['die Hütte','schronisko'],['das Ticket','bilet'],['laufen gehen','iść biegać']].forEach(([a,b])=>addCustom(a,b));
      S.custom.forEach(w=>w.f='f1');addCustom('die Maus','mysz');S.custom.at(-1).f='f2';save();0""")
    app.go('sprint'); assert 'Wszystkie słówka' in app.text('#mat') and app.js("gWords().length>1000&&!gWords().some(w=>BIZ_DECKS.has(w.deck))")
    app.click('#mat'); assert P.locator('#ark [data-mat="f:f2"]').is_disabled() and not P.locator('#ark [data-mat="ski"]').is_visible()
    P.fill('#ark input', 'narty'); assert P.locator('#ark [data-mat]:visible').count() >= 2; app.click('#ark [data-mat="f:f1"]')
    assert app.js('S.graMat') == 'f:f1' and 'Narty <b>' in app.text('#mat') and '7 słówek' in app.text('#mat')
    app.click('#go'); P.wait_for_selector('[data-o]'); assert app.js("S.custom.some(w=>w.f==='f1'&&w.de===document.querySelector('.prompt').textContent)")
    for g in ('laczenie', 'pojedynek', 'bomba', 'przetrwanie', 'pary1v1', 'czolo', 'wisielec'):
        app.go(g); rz = g in ('bomba', 'przetrwanie', 'czolo', 'wisielec')
        assert 'Narty' in app.text('#mat') and ('6 rzeczowników' if rz else '7 słówek') in app.text('#mat'), g
        assert P.locator('#go').is_enabled(), g
    app.go('pary1v1'); app.click('#go'); assert P.locator('#duel .pair').count() == 24  # za mało na dwa zestawy: obie osoby mają ten sam
    app.js("(S.graMat='f:f2',save())"); app.go('laczenie')
    assert P.locator('#go').is_disabled() and 'potrzeba co najmniej 6' in app.text('#mat')
    app.js("(S.graMat='biz-firma',save())"); app.go('bomba'); assert P.locator('#go').is_enabled() and app.js("NOUNS().every(w=>w.deck==='biz-firma')")
    app.js("(S.graMat='f:usuniety',save())"); app.go('bomba'); assert 'Wszystkie słówka' in app.text('#mat')
    for g in ('tabu', 'wyscig', 'kategorie'): app.go(g); assert P.locator('#mat').count() == 0, g
    app.go('tabu'); app.click('#grn'); app.click('#go'); assert app.js('S.players.at(-1)') == 'Drużyna 3'


@scenario
def gry_w_biznesowym(new):
    """tryb biznesowy: „Gry” w „Ucz się” z tym samym ekranem co w codziennym; pasek rekordu nie ściska kafelków"""
    app = new()
    app.page.set_viewport_size({'width': 390, 'height': 780})
    app.js("(S.bestSurvive=10, S.blitz=10, S.ostGra={przetrwanie:5, sprint:5}, save())")
    lista = "[...document.querySelectorAll('#view .list>a')].map(a=>a.getAttribute('href'))"
    def bez_scisku():
        assert app.page.locator('.tile .bar.rek').count() == 2
        for g in ('przetrwanie', 'sprint'):
            w = app.page.locator(f'a.tile[href="#/{g}"] h3').bounding_box()
            assert w['width'] > 90 and w['height'] < 40, (g, w)
    app.go('gry'); bez_scisku(); codzienny = app.js(lista)
    assert codzienny[0] == '#/razem'
    app.js("(S.mode='sgh', save())")
    app.go('ucz'); app.click('#view a[href="#/gry"]'); app.page.wait_for_selector('[data-ilu]')
    bez_scisku()
    assert app.js(lista) == codzienny and app.page.locator('#nav a.tab.on').get_attribute('data-id') == 'ucz'
    app.go('sprint')
    assert app.js("gWords().every(w=>inPile(w,'biz'))") and 'Wszystkie słówka' in app.text('#mat')


@scenario
def gry_na_czas(new):
    app = new()
    app.go('bomba')
    app.click('#go')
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
    assert app.js('S.v') == 13
    assert app.js('S.srs["start:x"].reps') == 3
    assert app.js('Object.keys(S.met)') == ['2026-12-01']
    assert app.js('S.xp') == 15 and app.js('S.rating') == 800
    app.page.reload()
    app.page.wait_for_timeout(300)
    assert app.js('S.xp') == 15
    assert app.js(f'JSON.parse(localStorage.getItem("{KEY}")).v') == 13


@scenario
def powtorzone_slowka(new):
    """v10: postęp słówek usuniętych z drugiej talii przechodzi na pierwszą, lepiej utrwalona karta wygrywa; gwiazdki i ustawienia też"""
    k = lambda ivl, reps: {'ivl': ivl, 'ease': 2.4, 'reps': reps, 'lapses': 0, 'due': 1}
    app = new(save={'v': 9, 'mode': 'ogolny', 'days': {'2026-12-01': 5}, 'met': {}, 'st': {}, 'xpd': {}, 'frozen': {}, 'tests': {}, 'hist': {}, 'xp': 7, 'rating': 800, 'decayed': '2999-01-01', 'freeze': 1, 'artq': {'biz-tematy:der Standort': 1}, 'stars': {'czat:sich melden': 1},
                    'srs': {'czat:sich melden': k(20, 5), 'start:sich melden': k(3, 2), 'czat:Bescheid geben': k(1, 1), 'kolok:Bescheid geben': k(8, 4), 'biz-tematy:die Werbung': k(5, 3)}})
    s = app.js('S'); ile = {x: c['reps'] for x, c in s['srs'].items()}
    assert ile == {'start:sich melden': 5, 'kolok:Bescheid geben': 4, 'media:die Werbung': 3}, ile  # v12: wspólne słówko zostaje z postępem
    assert (s['v'], s['xp'], s.get('artq'), s['stars'], s['sluch'], s['mowa']) == (13, 7, {}, {'start:sich melden': 1}, True, True), (s['v'], s['xp'], s.get('artq'), s['stars'], s['sluch'], s['mowa'])
    assert all(app.js(f"!!BY_ID[{json.dumps(x)}]") for x in ile), 'postęp wskazuje na istniejące słówka'
    assert app.js("Object.entries(POWTORZONE).every(([a,t])=>!BY_ID[a]&&!!BY_ID[t+a.slice(a.indexOf(':'))])")
    app.page.reload(); app.page.wait_for_timeout(300); assert app.js('Object.keys(S.srs).length') == 3
