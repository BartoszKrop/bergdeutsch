from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8769'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    U='http://localhost:8769/'; pg.goto(U)
    # stare postępy sprzed profili
    pg.evaluate("localStorage.setItem('bergdeutsch.v1',JSON.stringify({srs:{'x':{ivl:9,due:0,lapses:0}},custom:[],days:{},seeded:true}))"); pg.reload()
    pg.fill('[name=n]','Bartosz'); pg.click('#login .btn.primary'); pg.wait_for_selector('.hero')
    print('A keeps old', pg.evaluate("Object.keys(S.srs)"), 'Hoi, Bartosz' in pg.inner_text('.hero'))
    pg.evaluate("location.hash='#/wiecej'"); pg.click('#out'); pg.wait_for_selector('#add'); pg.click('#add')
    pg.fill('[name=n]','Ola'); pg.fill('[name=p]','1234'); pg.click('#login .btn.primary'); pg.wait_for_selector('.hero')
    print('B fresh', pg.evaluate("[Object.keys(S.srs).length,S.custom.length]"))
    pg.evaluate("rate('start:woher',2)")
    pg.evaluate("location.hash='#/wiecej'"); pg.click('#out'); pg.wait_for_selector('#add'); pg.screenshot(path='l.png')
    pg.click('text=Ola'); pg.fill('#pinbox input','0000'); pg.click('#pinbox button'); print('wrong pin stays', pg.locator('#login').count())
    pg.fill('#pinbox input','1234'); pg.click('#pinbox button'); pg.wait_for_selector('.hero'); print('B', pg.evaluate("Object.keys(S.srs)"))
    pg.evaluate("location.hash='#/wiecej'"); pg.click('#out'); pg.wait_for_selector('#add'); pg.click('text=Bartosz'); pg.wait_for_selector('.hero'); print('A', pg.evaluate("Object.keys(S.srs)"))
    b.close()
srv.terminate(); print(errs)
