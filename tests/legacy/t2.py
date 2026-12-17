from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8767'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); pg=b.new_page(viewport={'width':390,'height':844},permissions=['microphone'])
    pg.add_init_script("localStorage.setItem('bergdeutsch.profiles',JSON.stringify([{id:'t',name:'Test',key:'bergdeutsch.v1',pin:''}]));sessionStorage.setItem('bergdeutsch.user','t')")
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8767/'); pg.wait_for_timeout(300); pg.screenshot(path='s1.png')
    def go(h): pg.evaluate(f"location.hash='#/{h}'"); pg.wait_for_timeout(150)
    for r in ['rozmowki','sym','sym/bar','mowienie','sluchanie','liczby','slabe','szukaj','wiecej','start','tlumacz/past','dialogi/amt']:
        go(r)
        if len(pg.inner_text('#view'))<20: errs.append('empty '+r)
        if pg.evaluate('document.documentElement.scrollWidth')>392: errs.append('overflow '+r)
    go('rozmowki'); pg.click('[data-big] >> nth=0'); pg.screenshot(path='s2.png'); pg.click('.big-show .btn')
    go('sym/bar'); pg.click('[data-i] >> nth=0'); pg.click('#next')
    go('liczby'); pg.fill('#ni','5'); pg.click('#go'); pg.click('#next')
    go('mowienie'); pg.click('#rec'); pg.wait_for_timeout(1500); pg.click('#rec'); pg.wait_for_timeout(500); print('audio',pg.locator('audio').count())
    go('sluchanie'); pg.click('#go'); pg.wait_for_timeout(500); pg.click('#st')
    go('szukaj'); pg.fill('#q','klucz'); print('hits',pg.locator('#res li').count())
    # pełna sesja: przechodzimy przyciskiem "pomiń"
    go('start'); pg.click('[data-ses="40"]'); seen=[]
    for i in range(10):
        pg.wait_for_timeout(200)
        if not pg.locator('#sskip').count(): break
        seen.append(pg.inner_text('#sbar span >> nth=0')); pg.click('#sskip')
    print(seen, pg.inner_text('#view h1'))
    go('start'); pg.click('[data-ses="10"]'); pg.wait_for_timeout(200)
    for i in range(30):
        if not pg.locator('#flash').count(): break
        pg.click('#flash'); pg.click('[data-g="0"]' if i<3 else '[data-g="2"]')
    print('after cards:', pg.locator('#snext').count())
    go('slabe'); pg.screenshot(path='s3.png')
    print(pg.evaluate('[SENT.length,DLG.length,newQueue(10).map(w=>w.deck)]'))
    b.close()
srv.terminate(); print(errs)
