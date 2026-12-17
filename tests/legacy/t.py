from playwright.sync_api import sync_playwright
import subprocess,time,re
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    pg.add_init_script("localStorage.setItem('bergdeutsch.profiles',JSON.stringify([{id:'t',name:'Test',key:'bergdeutsch.v1',pin:''}]));sessionStorage.setItem('bergdeutsch.user','t')")
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.on('dialog',lambda d:d.accept())
    U='http://localhost:8765/'
    pg.goto(U); pg.screenshot(path='/home/claude/test/start.png')
    def go(h): pg.evaluate(f"location.hash='#/{h}'"); pg.wait_for_timeout(120)
    routes=['slowka','slowka/my','slowka/ski','fiszki/new','fiszki/due','tlumacz','dialogi','gramatyka','slang','swiss','plan','wiecej','cwicz']
    routes+=['tlumacz/'+x for x in ['mix','words','dlg/back','talk','hard']]
    routes+=['cwicz/'+x for x in ['luki','szyk','rodzaj','sluch','pary','pisz','trenn','mowa']]
    routes+=['dialogi/wg','gramatyka/ende']
    for r in routes:
        go(r)
        if len(pg.inner_text('#view'))<20: errs.append('empty '+r)
        w=pg.evaluate('document.documentElement.scrollWidth')
        if w>392: errs.append(f'overflow {r} {w}')
    # fiszki
    go('fiszki/new'); pg.click('#flash'); pg.screenshot(path='/home/claude/test/flash.png'); pg.click('[data-g="2"]')
    # tlumaczenie z brakiem
    go('tlumacz/plans'); pg.fill('#ans','Hast du Lust, heute Abend (gdzieś) gehen?'); pg.click('#check'); pg.screenshot(path='/home/claude/test/tr.png',full_page=True); pg.click('[data-ok="0"]')
    go('tlumacz/words'); pg.fill('#ans','Test'); pg.click('#check'); pg.click('[data-ok="1"]'); go('slang'); pg.click('#list .w >> nth=0'); pg.screenshot(path='/home/claude/test/pop.png'); pg.click('#padd')
    for r,sel in [('cwicz/luki','#go'),('cwicz/rodzaj','[data-o]'),('cwicz/trenn','#go'),('gramatyka/kasus','#q')]:
        go(r); pg.click(sel+' >> nth=0')
        if r.startswith('gram'): pg.click('[data-o] >> nth=0')
        pg.click('#next')
    go('cwicz/szyk')
    while pg.locator('[data-b]:not([disabled])').count(): pg.click('[data-b] >> nth=0')
    pg.click('#next')
    go('dialogi/wg'); pg.click('[data-m=role]'); pg.click('[data-show] >> nth=0')
    go('slowka/my'); pg.fill('#add [name=de]','der Föhn'); pg.fill('#add [name=pl]','suszarka'); pg.click('#add .btn.primary')
    pg.set_viewport_size({'width':1280,'height':850}); go('start'); pg.screenshot(path='/home/claude/test/desk.png')
    pg.evaluate("S.theme='dark';applyTheme()"); go('slowka'); pg.screenshot(path='/home/claude/test/dark.png')
    print(pg.evaluate("[WORDS.length,SENT.length,DLG.length,SLANGS.length,S.custom.map(w=>w.de+'='+w.pl)]"))
    print(pg.evaluate("WORDS.filter(w=>!/\\[.+\\]/.test(w.ex)||!w.pl||!w.expl).map(w=>w.id)"))
    print(pg.evaluate("new Set(WORDS.map(w=>w.id)).size"))
    b.close()
srv.terminate()
print(errs)
