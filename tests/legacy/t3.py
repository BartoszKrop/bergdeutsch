from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8768'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('bergdeutsch.profiles',JSON.stringify([{id:'t',name:'Test',key:'bergdeutsch.v1',pin:''}]));sessionStorage.setItem('bergdeutsch.user','t')"); pg.goto('http://localhost:8768/'); pg.screenshot(path='s1.png'); pg.click('[data-ses="10"]'); pg.wait_for_timeout(200)
    pg.click('#flash'); pg.click('[data-g="2"]'); print('bar on card 2:',pg.locator('#sbar').count()); pg.screenshot(path='s2.png')
    b.close()
srv.terminate(); print(errs)
