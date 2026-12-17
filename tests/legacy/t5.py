from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8771'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},accept_downloads=True); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8771/'); pg.fill('[name=n]','Test'); pg.click('#login .btn.primary'); pg.wait_for_selector('#streakCard')
    print('start', pg.inner_text('#streak'))
    pg.evaluate("location.hash='#/fiszki/new'"); pg.click('#flash'); print('buttons', pg.locator('[data-g]').all_inner_texts()); pg.click('[data-g="2"]')
    pg.keyboard.press('Space'); pg.keyboard.press('1'); print(pg.evaluate("Object.values(S.srs).map(c=>[c.ivl,c.lapses])"))
    print('under goal streak', pg.evaluate("streak()"))
    pg.evaluate("for(let i=1;i<4;i++){const d=new Date();d.setDate(d.getDate()-i);S.met[today(d)]=1} track(S.goal)")
    print('streak', pg.evaluate("[streak(),bestStreak()]"))
    pg.evaluate("location.hash='#/start'"); pg.wait_for_selector('#streakCard.done'); pg.screenshot(path='/home/claude/test/st.png')
    pg.evaluate("location.hash='#/wiecej'")
    with pg.expect_download() as d: pg.click('#ics')
    print(open(d.value.path()).read()[:400]); print(pg.get_attribute('#gcal','href'))
    b.close()
srv.terminate(); print(errs)
