"""Scenariusze: sytuacje, tryb nauki, stosy, powtórka działu, historia, gry, kompendium, lupa, błędy."""
import datetime, json, pathlib, re

from apka import *
from t2_nauka import fill_gaps
from t4_slownik_dodawanie import slowniki


@scenario
def ocena_umlaut_i_synonim(new):
    app = new()
    j = lambda u, m: app.js(f"judge({json.dumps(u)},[{json.dumps(m)}])")
    assert j('Ich konnte kommen', 'Ich könnte kommen') is False and j('Ich koennte kommen', 'Ich könnte kommen') is True
    assert j('eine neu Wohnung', 'eine neue Wohnung') is False and j('schon', 'schön') is False and j('die Tur', 'die Tür') == 'almost'
    assert app.js("same('die blau Jacke','die blaue Jacke')") is False
    assert 'Umlaut: könnte' in app.js("diff('Ich konnte morgen kommen','Ich könnte morgen kommen').notes")
    assert 'Zła końcówka: neue' in app.js("diff('Ich habe eine neu Wohnung','Ich habe eine neue Wohnung').notes")
    # synonim: żółty panel, bez kary i bez punktów, powtórka jutro
    app.js("S.srs={}; {const w=WORDS.find(w=>w.de==='das Portemonnaie'); S.srs[w.id]={ivl:3,ease:2.4,reps:3,lapses:0,ok:3,stage:1,p:70,pi:3,due:1};} save(); go('fiszki/due')")
    app.page.wait_for_selector('#writebox'); app.page.fill('#ti', 'der Geldbeutel'); app.click('#go')
    assert app.page.locator('#fb.fb-almost').count() == 1 and 'chodziło o das Portemonnaie' in app.text('#fb'); app.click('#next')
    assert app.js("(c=>[c.lapses,Math.round(pasekZ(c)),c.due>Date.now()&&c.due<Date.now()+2*DAY])(Object.values(S.srs)[0])") == [0, 70, True]
    # synonim spoza talii, ze słownika w apce
    assert app.js("PACZKA_GOTOWA()") is True
    s = lambda v, de: app.js(f"synonim({json.dumps(v)},allWords().find(w=>w.de==={json.dumps(de)}))?.de||null")
    assert [s('jetzt', 'gerade'), s('gerade', 'gerade'), s('gestern', 'gerade'), s('x', 'gerade')] == ['jetzt', None, None, None]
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
    app.click('#dgo'); app.click('.pdodaj')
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
    assert app.js("document.body.dataset.mode")=='sgh' and app.page.get_attribute('#msw [data-tryb=sgh]','aria-pressed')=='true'
    assert app.js("[...document.querySelectorAll('#nav a.tab')].filter(a=>a.offsetParent).map(a=>a.dataset.id)")==['sghstart','slowka','dodaj','gramatyka','ucz']
    app.go('egzamin'); assert app.page.locator('#view a.ptile').count()==app.js("document.querySelectorAll('#view .list').length")*3+2 and app.js("document.querySelector('#nav a.on').dataset.id")=='sghstart'
    # nauka słówek na wierzchu: tylko biznesowe, zaległe najpierw, przy mniejszej zaległości więcej nowych
    app.js("S.srs={}; newWords().slice(0,8).forEach(w=>S.srs[w.id]={ivl:2,pi:2,p:30,reps:1,lapses:0,due:1}); save()"); app.go('ucz'); app.go('sghstart')
    assert '8 powtórek i 12 nowych' in app.text('.nauka') and app.js("[0,8,15].map(naukaNowe)") == [15, 12, 5]
    app.click('.nauka a'); app.page.wait_for_selector('#flash'); assert app.page.locator('.cnt').inner_text() == '1 z 10' and app.js("newQueue(12).every(w=>inPile(w,'biz'))")
    app.js("S.srs={}; save()")
    app.go('sghstart'); app.click('#zestaw'); assert app.page.locator('#zlos a.tile').count()==3; app.js("delete S.zestaw; save()")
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
    assert app.page.get_attribute('#msw [data-tryb=ogolny]','aria-pressed')=='true'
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
    """słówka codzienne i biznesowe są osobno: o tym, które widać, decyduje tylko tryb"""
    due = {'ivl': 1, 'ease': 2.4, 'reps': 1, 'lapses': 0, 'due': 1}
    app = new(save={'srs': {'start:hallo': due}})
    app.js("(()=>{S.srs={};const c={ivl:1,ease:2.4,reps:1,lapses:0,due:1};deckWords('essen').slice(0,3).forEach(w=>S.srs[w.id]={...c});deckWords('biz-tematy').slice(0,2).forEach(w=>S.srs[w.id]={...c});save()})()")
    assert app.js('dueWords().length') == 3
    app.go('slowka'); assert app.page.locator('[data-pile]').count() == 0 and 'Do powtórki: 3' in app.text('.lead')
    app.js("S.mode='sgh'"); app.go('slowka'); assert 'Do powtórki: 2' in app.text('.lead'); app.go('slowka/tematy'); assert app.page.locator('.deck').count() == 26
    # talie do tematów ustnych: komplet pól, luka w przykładzie, idą jako pierwsze w nowych; inne znaczenie na co dzień = osobna karta
    assert app.js("['firma','rynek','marketing','finanse','koniunktura','handel','praca','polityka'].every(d=>deckWords('biz-'+d).length>=30&&deckWords('biz-'+d).every(w=>w.pl&&w.expl&&/\\[.+\\]/.test(w.ex)))")
    assert app.js("newQueue(10).every(w=>/^biz-/.test(w.deck))&&WORDS.filter(w=>w.de==='aufnehmen').map(w=>w.id).length===new Set(WORDS.filter(w=>w.de==='aufnehmen').map(w=>w.id)).size")
    app.js("S.mode='ogolny'")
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
    app.go('gramatyka/bierna'); a, b = (app.page.locator(f'.gnast [rel={r}]').bounding_box() for r in ('prev', 'next'))
    assert a['y'] == b['y'] and a['x'] + a['width'] < b['x'] and b['x'] + b['width'] <= 390 and app.page.locator('a:text("Ćwicz ten dział")').count() == 1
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
        app.page.locator('[data-a]').evaluate_all("(els,w)=>els.find(e=>e.textContent.toLowerCase()===w.toLowerCase()).click()", w)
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
    app.go('dyktando'); app.page.locator('[data-luka]').first.fill('Ich'); app.click('#go'); assert app.page.locator('#fb').count()==1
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
        app.click('#pl .btn.primary')
        assert app.page.locator('#duel, #go, #stop').count(), r
    app.go('wisielec'); app.click('#go')
    for c in 'abcdefghijklmnopqrstuvwxyzäöüß':
        b = app.page.locator(f'[data-c="{c}"]')
        if b.count() and b.is_enabled():
            b.click()
    assert app.page.locator('#next, [data-a]').count()
    app.go('skad')
    assert app.page.locator('[data-o]').count() == 4
    app.go('pary1v1')
    app.click('#go')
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
    P.fill('#dde', 'naprawdę'); P.wait_for_timeout(150); assert bez[0] == app.text('#dpod li b') and 'echt' in bez, bez
    # podpowiedzi mieszczą się w arkuszu także przy pustej liście dodanych
    assert app.js("document.querySelector('#dpod').getBoundingClientRect().bottom<=document.querySelector('#ark .arkb').getBoundingClientRect().bottom+1")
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
    P.fill('#q', 'pies'); assert app.text('#res li.naj b') == 'der Hund', app.text('#res li.naj')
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
    """błąd nie wraca w tej samej rundzie, na końcu można go powtórzyć; niedokończona runda czeka; po dobrej odpowiedzi samo idzie dalej; pusty Enter nic nie robi"""
    app = new(); P = app.page; nast = lambda: (app.click('#next'), P.wait_for_timeout(30))
    app.go('gramatyka/partykuly/sprawdzian'); n = app.js("GRAMMAR.find(g=>g.id==='partikel').quiz.length"); D = "GRAMMAR.find(g=>g.id==='partikel').quiz.find(q=>document.querySelector('.prompt').textContent.includes(q[0].split('___')[0].trim()))[1]"
    odp = lambda ok: app.js(f"(()=>{{ const d={D}; [...document.querySelectorAll('#box [data-o]')].find(b=>(b.dataset.o===d)==={'true' if ok else 'false'}).onclick({{detail:0}}) }})()")
    odp(False); assert app.text('.verdict').startswith('✗'); nast()
    for _ in range(n - 1): assert 'z ' + str(n) in app.text('.cnt'); odp(True); nast()
    assert P.locator('#retry').count() == 1; assert f'{n-1} z {n}' in app.text('#view') and not app.js("S.checks['g:partikel']") and app.js("S.gSt.partykuly.length") == n
    app.go('start'); app.go('gramatyka/partykuly/sprawdzian')
    for _ in range(n): odp(True); nast()
    assert app.js("S.checks['g:partikel']") is True
    # wyjście w trakcie i powrót: następne zadanie i ten sam wynik; „zacznij od nowa” w menu
    app.go('start'); app.go('gramatyka/partykuly/sprawdzian'); odp(False); app.go('start'); app.go('gramatyka/partykuly/sprawdzian'); assert app.text('.cnt') == f'2 z {n}'
    app.js("document.querySelector('#odnowa').click()"); assert app.text('.cnt') == f'1 z {n}'
    # samo dalej; dotknięcie zatrzymuje
    app.js("S.odrazu=true"); app.go('start'); app.go('gramatyka/partykuly/sprawdzian'); odp(True); assert P.locator('.fb.idzie').count() == 1; P.wait_for_function(f"document.querySelector('.cnt').textContent==='2 z {n}'")
    odp(True); P.wait_for_timeout(120); P.mouse.click(200, 60); P.wait_for_timeout(1900); assert app.text('.cnt') == f'2 z {n}'; nast()
    odp(False); P.wait_for_timeout(1900); assert P.locator('#fb').count() == 1, 'po błędzie czeka'
    # puste pole: „Sprawdź” blade, „Nie wiem” małym napisem pod spodem
    app.go('gramatyka/szyk/powtorka/wpisz'); assert app.text('#go') == 'Sprawdź' and 'blady' in P.get_attribute('#go', 'class'); P.keyboard.press('Enter'); app.click('#go'); P.wait_for_timeout(50); assert P.locator('#fb').count() == 0
    P.fill('#ti', 'x'); assert 'blady' not in P.get_attribute('#go', 'class') and P.locator('.dwa').is_hidden(); P.fill('#ti', ''); P.locator('.niewiem').first.click(); assert P.locator('.fb-bad').count() == 1 and P.locator('.prompt [data-say]').count() == 1
    assert app.js("[slownie('764'),slownie('101'),slownie('30'),slownie('21')]") == ['siebenhundertvierundsechzig', 'einhunderteins', 'dreißig', 'einundzwanzig']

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
def reset_biznesu(new):
    """v12: część biznesowa startuje od zera, codzienna zostaje"""
    c = {'ivl': 8, 'ease': 2.4, 'reps': 3, 'lapses': 0, 'due': 1}
    w = lambda de, b: dict({'id': 'my:' + de, 'deck': 'my', 'de': de, 'pl': 'x', 'ex': '', 'expl': '', 'plural': ''}, **({'b': b} if b else {}))
    app = new(save={'v': 11, 'srs': {'biz-tematy:der Umsatz': c, 'my:raubeinig': c, 'start:woher': c}, 'custom': [w('raubeinig', 1), w('die Zeile', 0), w('der Preis', 2)],
                    'biz': {'d': {'s:x': 'tekst'}, 'ok': {}, 'intro': {}}, 'zestaw': {'lv': 'lic', 'r': []}, 'days': {}, 'met': {}, 'st': {}, 'xpd': {}, 'frozen': {}, 'tests': {}, 'hist': {}, 'xp': 0, 'rating': 800, 'decayed': '2999-01-01'})
    s = app.js('({srs:Object.keys(S.srs),my:S.custom.map(w=>w.de),biz:S.biz,z:S.zestaw||null,old:S.przedResetem,v:S.v})')
    assert s['v'] == 13 and s['srs'] == ['start:woher'] and s['my'] == ['die Zeile', 'der Preis']
    assert s['biz'] == {'d': {}, 'ok': {}, 'intro': {}} and s['z'] is None
    assert [x['de'] for x in s['old']['slowka']] == ['raubeinig']
    # słówko z obu stron ma jeden postęp
    assert app.js("(()=>{const b=deckWords; S.mode='sgh'; const w=WORDS.find(w=>BIZ_DECKS.has(w.deck)&&!BIZ_DECKS.has(w.id.split(':')[0])); rate(w.id,2); S.mode='ogolny'; return newWords().some(x=>x.id===w.id)})()") is False
    assert app.js("(()=>{addCustom('die Zeile2','a'); rate('my:die Zeile2',2); S.mode='sgh'; S.custom.find(w=>w.id==='my:die Zeile2').b=2; const r=!!S.srs['my:die Zeile2']; S.mode='ogolny'; return r})()")


@scenario
def przelacznik_trybu(new):
    """Normal/Business w lewym górnym rogu: jedno dotknięcie przełącza tryb w obie strony, mieści się na wąskim telefonie"""
    app = new(width=320, save={'sghLv': 'lic'})
    app.go('start'); app.click('#msw [data-tryb=sgh]'); assert app.js('S.mode') == 'sgh' and app.js('location.hash') == '#/sghstart'
    app.click('#msw [data-tryb=ogolny]'); assert app.js('S.mode') == 'ogolny' and app.js('location.hash') == '#/start'
    assert app.js("(()=>{const a=document.querySelector('#msw').getBoundingClientRect(),b=document.querySelector('#top .hud').getBoundingClientRect();return a.right<=b.left+1&&b.right<=innerWidth+1})()")


@scenario
def ukryte_mniejsze(new):
    """treść po rozwinięciu jest mniejsza niż główna lista słówek, a klikane wiersze mają 44 px"""
    a = new(save={}, mode='sgh')
    a.go('biznes/lic/pisma/anfrage')
    a.js("document.querySelectorAll('#view details').forEach(d=>d.open=true)")
    px = a.js("[...document.querySelectorAll('#view .words.pary b,#view details details>summary,#view details details>p')].map(e=>parseFloat(getComputedStyle(e).fontSize))")
    assert len(px) > 30 and max(px) < 15.5, max(px)
    assert a.js("[...document.querySelectorAll('#view details>summary')].every(e=>e.getBoundingClientRect().height>=44)")
    assert a.js("(()=>{const l=document.querySelector('#view .words.pary li'),b=l.querySelector('b').getBoundingClientRect(),s=l.querySelector('small').getBoundingClientRect();return s.left>b.left+50&&Math.abs(s.top-b.top)<8})()"), 'słówka nie są w dwóch kolumnach'


@scenario
def arkusz_przeciagany(new):
    """arkusz na dole: krótki ruch za nagłówek go zostawia, dłuższy zamyka; długi tytuł podstrony kończy się wielokropkiem"""
    app = new(); P = app.page; app.go('start')
    def ruch(o):
        app.click('#avatar'); b = P.locator('#ark header h2').bounding_box(); x, y = b['x'] + 20, b['y'] + 10
        P.mouse.move(x, y); P.mouse.down(); P.mouse.move(x, y + o / 2); P.wait_for_timeout(250); P.mouse.move(x, y + o); P.mouse.up(); P.wait_for_timeout(300)
        return P.locator('#ark').count()
    assert ruch(25) == 1; app.click('.arkx'); assert ruch(140) == 0
    app.go('dialogi/wg'); assert app.js("getComputedStyle(document.querySelector('#view .ph h1')).display") == 'block'


@scenario
def rozmowy(new):
    """rozwidlenia: każda ścieżka dochodzi do zakończenia, każde zakończenie da się znaleźć, błąd tylko wyjaśnia, wynik zostaje"""
    app = new(); P = app.page
    zle = app.js("""ROZMOWY.flatMap(r=>{ const z=[], byly=new Set(), idz=k=>{ if(byly.has(k)) return; byly.add(k); if(r.k[k]) return; if(!r.w[k]) return z.push(r.id+' brak '+k); const o=r.w[k][1];
        if(o.length!==3||o.filter(x=>x[1]).length!==2||o[0][1]===o[1][1]||!o[2][2]) z.push(r.id+' zła '+k); o.forEach(x=>x[1]&&idz(x[1])); }; idz('a');
        const wszystkie=[...Object.keys(r.w),...Object.keys(r.k)]; wszystkie.filter(k=>!byly.has(k)).forEach(k=>z.push(r.id+' nieosiągalne '+k)); if(!SYTUACJE.lista.some(s=>s.id===r.syt)) z.push(r.id+' bez sytuacji'); return z; })""")
    assert zle == [], zle
    app.go('sytuacje/mieszkanie'); app.click('a[href="#/rozmowa/heizung"]'); P.wait_for_selector('#odp [data-i]')
    app.click('#odp [data-i="2"]'); assert P.is_visible('#rwyj') and P.locator('.msg').count() == 1
    for i, n in ((0, 3), (0, 5), (1, 7)):
        app.click(f'#odp [data-i="{i}"]'); P.wait_for_function(f"document.querySelectorAll('.msg').length==={n}")
    assert 'Działa od razu' in app.text('#odp') and 'Masz 1 z 5' in app.text('#odp') and app.js("S.rozm.heizung") == ['K1']
    app.go('sytuacje/mieszkanie'); assert 'zakończenia: 1 z 5' in app.text('#view')

@scenario
def uklad_folderu(new):
    """folder: duży „Fiszki”, równe kafelki 2×2 z odstępami, rzadkie akcje pod „…”, niepełne słówko w jednej linijce"""
    app = new(); P = app.page
    app.js("S.folders=[{id:'a',n:'Kolos'},{id:'b',n:'Pusty'}]; for(const [d,p] of [['der Besen','miotła'],['die Wohnung','']]){ addCustom(d,p); S.custom.at(-1).f='a'; } save()")
    app.go('slowka/f:a')
    r = app.js("[...document.querySelectorAll('.fakcje .btn')].map(b=>{const x=b.getBoundingClientRect(); return [x.left,x.top,x.width,x.height]})")
    assert len(r) == 5 and r[0][2] > 2 * r[1][2] and r[0][3] >= 60, r
    assert len({(round(x[2]), round(x[3])) for x in r[1:]}) == 1 and r[2][0] - r[1][0] - r[1][2] >= 8 and r[3][1] - r[1][1] - r[1][3] >= 8, r
    assert app.js("[...document.querySelectorAll('.fdodaj>.btn')].every(b=>b.getBoundingClientRect().height<document.querySelector('.fakcje a:nth-child(2)').getBoundingClientRect().height)")
    assert not P.locator('#udost').is_visible() and not P.locator('#zazn').is_visible() and '1 bez tłumaczenia' in app.text('.niepelne')
    app.click('.menu-more>summary'); assert P.locator('#udost').is_visible() and P.locator('#zazn').is_visible() and P.locator('#zmoich').is_visible()
    app.click('.ph h1'); assert not P.locator('#udost').is_visible()
    app.click('#uzup'); P.fill('#ark [name=pl]', 'mieszkanie'); app.click('#ark .dedit .primary'); P.wait_for_timeout(100)
    assert app.js("S.custom.find(w=>w.de==='die Wohnung').pl") == 'mieszkanie' and P.locator('.niepelne').count() == 0
    app.go('slowka/f:b'); assert P.locator('.fakcje').count() == 0 and P.locator('#zmoich').is_visible()
    app.click('#quizlet'); P.wait_for_selector('#dbulk'); assert app.js("[document.querySelector('#dzestaw').open, S.folder, document.activeElement.id]") == [True, 'b', 'dbulk'] and 'Eksportuj' in app.text('#dzestaw')
    assert P.locator('#view .back[href="#/slowka/f:b"]').count() == 1
    app.go('slowka/ski'); assert P.locator('.fakcje .btn').count() == 5 and P.locator('#quizlet,#szybko,#zazn').count() == 0
