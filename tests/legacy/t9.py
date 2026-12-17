from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8775'],cwd='/home/claude/repo-bergdeutsch',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':760}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8775/'); pg.fill('[name=n]','A'); pg.click('#login .btn.primary'); pg.wait_for_selector('#panel')
    def pairs():
        ids=pg.eval_on_selector_all('.pair[data-k=de]','e=>e.map(x=>x.dataset.id)')
        for i in ids: pg.click(f'.pair[data-k=de][data-id="{i}"]'); pg.click(f'.pair[data-k=pl][data-id="{i}"]')
        pg.wait_for_timeout(700)
    pg.evaluate("location.hash='#/laczenie'"); pg.fill('[name=p]','A\nB'); pg.click('#pl .btn'); 
    pg.click('#go'); pg.screenshot(path='/home/claude/test/k1.png'); pairs(); pg.click('#go'); pairs(); print('match', pg.inner_text('.board'))
    pg.evaluate("location.hash='#/pojedynek'"); pg.click('#pl .btn'); pg.screenshot(path='/home/claude/test/k2.png')
    for i in range(7):
        w=pg.inner_text('.s0 .prompt'); pl=pg.evaluate("w=>WORDS.filter(x=>x.de===w).map(x=>x.pl)",w)
        for o in pl:
            if pg.locator(f'.s0 [data-o="{o}"]').count(): pg.locator(f'.s0 [data-o="{o}"]').dispatch_event('pointerdown'); break
        pg.wait_for_timeout(1200)
    print('duel', pg.inner_text('#duel .side')); pg.click('#dx'); print('duel closed', pg.locator('#duel').count()==0)
    pg.clock.install(); pg.evaluate("location.hash='#/bomba'"); pg.click('#pl .btn'); pg.screenshot(path='/home/claude/test/k3.png'); pg.click('[data-a="der"]'); pg.clock.run_for(2000); pg.clock.run_for(41000); print('bomb', pg.inner_text('.boom')[:80].replace('\n',' '))
    pg.evaluate("location.hash='#/przetrwanie'"); pg.clock.run_for(100); pg.click('#go'); 
    for i in range(12): pg.clock.run_for(2500)
    pg.clock.run_for(8000); print('survive', pg.inner_text('.card').replace('\n',' '))
    pg.evaluate("location.hash='#/pojedynek'"); pg.clock.run_for(100); pg.click('#pl .btn'); pg.evaluate("location.hash='#/start'"); pg.clock.run_for(100); print('duel removed on nav', pg.locator('#duel').count()==0, pg.locator('#panel a[href="#/gry"]').count())
    b.close()
srv.terminate(); print(errs)
