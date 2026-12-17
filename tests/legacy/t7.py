from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8773'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8773/'); pg.fill('[name=n]','A'); pg.click('#login .btn.primary'); pg.wait_for_selector('#gameCard')
    pg.evaluate("location.hash='#/lawina'"); pg.click('#go')
    for i in range(3):
        w=pg.inner_text('.prompt'); pl=pg.evaluate("w=>allWords().find(x=>x.de===w).pl",w)
        pg.click(f'[data-o="{pl}"]'); pg.wait_for_timeout(500)
    print(pg.inner_text('#sc'), pg.evaluate("[S.days[today()],S.q.correct]"))
    pg.clock if False else None
    pg.evaluate("location.hash='#/start'"); pg.wait_for_selector('#gameCard'); pg.screenshot(path='/home/claude/test/g5.png')
    pg.wait_for_timeout(1500); print('after leave', pg.locator('#tl').count())
    b.close()
srv.terminate(); print(errs)
