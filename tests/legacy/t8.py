from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8774'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text)); pg.on('dialog',lambda d:d.accept())
    pg.goto('http://localhost:8774/'); pg.fill('[name=n]','A'); pg.click('#login .btn.primary'); pg.wait_for_selector('#panel'); pg.screenshot(path='/home/claude/test/h1.png',full_page=True)
    pg.click('[data-ct="3:15"]'); print('contract',pg.evaluate("S.contract"))
    pg.click('a[href="#/test"]'); pg.click('#go')
    for i in range(12):
        q=pg.inner_text('.prompt'); de=pg.evaluate("q=>testSet(today()).find(x=>x.w.pl===q).w.de",q)
        if i<9: pg.click(f'[data-o="{de}"]'); pg.wait_for_timeout(450)
        elif i<11: pg.locator(f'[data-o]:not([data-o="{de}"])').first.click(); pg.wait_for_timeout(1300)
        else: pg.wait_for_timeout(11500)
    print('test',pg.evaluate("[S.rating,S.tests[today()].d,S.tests[today()].a.join(''),S.days[today()]]"))
    pg.screenshot(path='/home/claude/test/h2.png'); pg.evaluate("location.hash='#/start'"); pg.evaluate("location.hash='#/test'"); print('second try blocked',pg.locator('#go').count()==0)
    print('decay',pg.evaluate("(()=>{const r=S.rating;S.decayed=addDays(today(),-4);decay();const a=r-S.rating;decay();return [a,r-S.rating]})()"))
    print('contract lose',pg.evaluate("(()=>{const r=S.rating;S.contract={from:addDays(today(),-2),days:3,stake:15};S.met={};settle();return [S.contract.result,r-S.rating]})()"))
    pg.evaluate("location.hash='#/sprint'"); pg.click('#go'); w=pg.inner_text('.prompt'); pl=pg.evaluate("w=>allWords().find(x=>x.de===w).pl",w); pg.click(f'[data-o="{pl}"]'); pg.wait_for_timeout(400); print(pg.inner_text('#sc'))
    pg.evaluate("location.hash='#/wyniki'"); pg.wait_for_selector('.board'); pg.screenshot(path='/home/claude/test/h3.png')
    pg.evaluate("location.hash='#/slowka'"); pg.screenshot(path='/home/claude/test/h4.png')
    for r in ['start','cwicz','tlumacz','dialogi','gramatyka','slang','swiss','plan','wiecej','rozmowki','sym','mowienie','sluchanie','liczby','slabe','szukaj']:
        pg.evaluate(f"location.hash='#/{r}'"); pg.wait_for_timeout(80)
    b.close()
srv.terminate(); print(errs)
