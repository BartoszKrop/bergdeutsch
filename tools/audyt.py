"""Przegląd wszystkich ekranów: python3 tools/audyt.py. Wypisuje małe cele dotyku (poniżej 40 px), słaby kontrast, błędy JS, przewijanie w bok, wysokość nagłówka i strony."""
import sys,json,time
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[1]/'tests'))
import run
from playwright.sync_api import sync_playwright
url=run.serve()
SEED='''()=>{const now=Date.now();WORDS.slice(0,260).forEach((w,i)=>{S.srs[w.id]={ivl:[0,1,3,8,20][i%5],ease:2.2,reps:3,lapses:i%7==0?2:0,ok:i%4,stage:i%9==0?1:0,due:now+((i%3)-1)*864e5}});
for(let i=1;i<7;i++){const d=today(new Date(now-i*864e5));S.days[d]=35;S.met[d]=1} [['der Schraubenzieher','śrubokręt'],['aufhören','przestawać']].forEach(x=>addCustom(...x)); save();}'''
CEL='''()=>{const o=[];document.querySelectorAll('button,a[href],input:not([type=hidden]),select,summary').forEach(e=>{/* pole wyboru klika się całym podpisem */const c=/checkbox|radio/.test(e.type)&&e.closest('label')||e;const b=c.getBoundingClientRect();if(!b.width||!b.height||b.top>5000)return;const s=getComputedStyle(e);if(s.visibility==='hidden')return;const inl=s.display==='inline'&&e.closest('p,li,small');if(b.height<40||b.width<40){o.push((e.textContent.trim()||e.getAttribute('aria-label')||e.id||e.type||'').slice(0,22)+' '+Math.round(b.width)+'x'+Math.round(b.height)+(inl?' w tekście':''))}});return [...new Set(o)].filter(x=>!x.startsWith('Bergdeutsch')).slice(0,9)}'''
KON='''()=>{const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return [.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]),m[3]??1]};const o=[];document.querySelectorAll('#view *').forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))return;const r=e.getBoundingClientRect();if(!r.width||r.top>3000)return;const s=getComputedStyle(e);let p=e,bg=null;while(p){const g=getComputedStyle(p);if(g.backgroundImage!=='none')return;const [l,a]=L(g.backgroundColor);if(a>=.99){bg=l;break}if(a>.02)return;p=p.parentElement}if(bg===null)return;const [t]=L(s.color);const k=(Math.max(t,bg)+.05)/(Math.min(t,bg)+.05);const duzy=parseFloat(s.fontSize)>=24||parseFloat(s.fontSize)>=18.6&&+s.fontWeight>=700;if(k<(duzy?3:4.5)&&!e.closest('[disabled]'))o.push(e.textContent.trim().slice(0,24)+' '+k.toFixed(1))});return [...new Set(o)].slice(0,6)}'''
with sync_playwright() as p:
    b=p.chromium.launch()
    for mode in ('ogolny','sgh'):
        for th in ('light','dark'):
            a=run.App(b,url,save={'theme':th},mode=mode); a.js(SEED); a.page.reload(); a.page.wait_for_timeout(300)
            R=[r for r in a.js('Object.keys(ROUTES)')]
            for r in R:
                a.errors.clear(); t=time.time(); a.go(r); dt=(time.time()-t)*1000-80
                k=a.js(KON); c=a.js(CEL) if th=='light' else []
                h=a.js('document.documentElement.scrollHeight'); w=a.js('document.documentElement.scrollWidth')
                y=a.js('''()=>{const h=document.querySelector('#view .ph');return h?Math.round(h.getBoundingClientRect().bottom):0}''')
                if k or c or a.errors or w>390 or dt>250: print(mode,th,r,'|',f'{dt:.0f}ms' if dt>250 else '', f'szer{w}' if w>390 else '', 'KONTRAST',k,'CELE',c,'BŁĘDY',a.errors[:2],'nagł',y,'wys',h)
            a.close()
    # start zimny
    a=run.App(b,url,save={}); a.js(SEED); a.page.reload(); print('start', a.js('''()=>{const n=performance.getEntriesByType('navigation')[0];return [n.domContentLoadedEventEnd,n.loadEventEnd,performance.getEntriesByType('resource').length,performance.getEntriesByType('resource').reduce((s,r)=>s+r.decodedBodySize,0)]}'''))
