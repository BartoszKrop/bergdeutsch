from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8772'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text)); pg.on('dialog',lambda d:d.accept())
    pg.goto('http://localhost:8772/'); pg.fill('[name=n]','A'); pg.fill('[name=p]','1111'); pg.click('#login .btn.primary'); pg.wait_for_selector('#gameCard')
    pg.screenshot(path='/home/claude/test/g1.png',full_page=True)
    pg.evaluate("location.hash='#/fiszki/new'")
    for i in range(10):
        pg.click('#flash'); pg.click('[data-g="2"]')
        if pg.locator('.modal [data-close]').count(): pg.click('.modal [data-close]')
    print('xp',pg.evaluate("[S.xp,S.days[today()],S.q.newW,S.q.correct,S.st.bestCombo,PEAKS[peakIdx()][1]]"), pg.locator('.gain').inner_text())
    pg.evaluate("$('.modal')?.remove(); for(const k of todays()) S.q[k]=99; checkMissions(); $('.modal')?.remove(); location.hash='#/start'"); pg.click('#chest'); pg.screenshot(path='/home/claude/test/g2.png'); pg.click('.modal [data-close]'); print('chest',pg.locator('#chest').count())
    print('shelter',pg.evaluate("(()=>{S.freeze=1;S.met={};const d=new Date();d.setDate(d.getDate()-2);S.met[today(d)]=1;useShelter();return [streak(),S.freeze]})()"))
    pg.evaluate("location.hash='#/lawina'"); pg.click('#go')
    for i in range(5):
        pg.locator('[data-o]:enabled').first.click(); pg.wait_for_timeout(1000)
        if pg.locator('.modal [data-close]').count(): pg.click('.modal [data-close]')
    pg.screenshot(path='/home/claude/test/g3.png'); pg.evaluate("location.hash='#/wyprawa'"); pg.wait_for_selector('.badges'); pg.screenshot(path='/home/claude/test/g4.png')
    pg.evaluate("location.hash='#/wiecej'"); print('pinbtn',pg.locator('#pinset').inner_text()); pg.click('#out'); pg.click('text=A 🔒'); pg.click('#forgot'); pg.wait_for_selector('.hero'); print('pin after reset', repr(pg.evaluate("ME.pin")), pg.evaluate("S.xp>0"))
    pg.evaluate("location.hash='#/wiecej'"); pg.click('#out'); pg.click('#add'); pg.fill('[name=n]','B'); pg.click('#login .btn.primary'); pg.wait_for_selector('#gameCard'); print('rival',pg.locator('#gameCard .note').inner_text())
    b.close()
srv.terminate(); print(errs)
