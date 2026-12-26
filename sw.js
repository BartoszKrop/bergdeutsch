// Przy zmianie plików podbij numer wersji.
const V='bergdeutsch-v123';
const FILES=['./','index.html','css/1-baza.css','css/2-ekrany.css','css/3-tabele-dotyk.css','css/4-cwiczenia-listy.css','css/5-swit.css','css/6-biznes-komputer.css','css/7-gramatyka-listy.css','css/8-dodatki.css','fonts/figtree.woff2','fonts/figtree-ext.woff2','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','js/profile.js','js/chmura.js','js/foldery.js','js/core.js','js/mowa.js','js/porownanie.js','js/app.js','js/arkusz.js','js/ruch.js','js/mikrofon.js','js/ikony.js','js/views/start.js','js/views/words.js','js/views/fiszki.js','js/views/translate.js','js/views/settings.js','js/exercise.js','js/learn.js','js/more.js','js/zadania.js','js/dialogi.js','js/plan.js','js/sesja.js','js/mowienie.js','js/szukaj.js','js/cisza.js','js/streak.js','js/game.js','js/wyniki.js','js/games.js','js/nav.js','js/translate.js','js/paczka.js','js/wspolne.js','js/zdania.js','js/slownik.js','js/kolory.js','js/sync.js','js/cwicz.js','js/import.js','js/zestaw.js','js/dzial.js','js/przymiotniki.js','js/klawiatura.js','js/radio.js','data/zdania-gram2.js','data/zdania-gram3.js','data/randka.js','data/biznes-talia.js','js/regio.js','js/randka.js','js/sytuacje.js','data/regio-s.js','data/regio-a.js','data/regio-ch.js','data/zdania-gram.js','js/dodaj-silnik.js','js/dodaj.js','js/moje.js','js/zgloszenia.js','js/slowo.js','js/boot.js','data/sentences2.js','data/dialogs2.js','data/practice.js',
'data/vocab1.js','data/vocab2.js','data/vocab3.js','data/vocab4.js','data/vocab5.js','data/vocab6.js','data/vocab7.js','data/vocab8.js','data/vocab9.js','data/vocab10.js','data/dodatkowe.js','data/sentences.js','data/dialogs.js','data/grammar.js','data/slang.js','data/swiss.js','data/common.js','data/verbs.js','data/mgr-vocab.js','data/mgr.js','data/exam.js','data/exam-plus.js','data/exam-pisma.js','data/exam-gen.js','data/artykuly.js','data/voices.js','data/bank.js','js/biznes.js','js/biznes-zadania.js','js/biznes-mgr.js','js/biznes-start.js','data/story.js','js/story.js','data/questions.js','data/kompendium.js','js/kompendium.js','data/tabu.js','data/misje.js','data/fill.js','js/local.js','js/games2.js','js/habit.js','js/audio.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))); 
// nowa wersja czeka; włącza ją apka przy następnym otwarciu (js/plan.js @@UPDATE)
self.addEventListener('message',e=>{ if(e.data==='teraz') self.skipWaiting(); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bergdeutsch-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('notificationclick',e=>{ e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./'))); });
// pliki apki z pamięci tej wersji (szybko i zawsze z jednego wydania), nowa wersja instaluje się w tle i czeka do następnego otwarcia (js/plan.js);
// wspólna baza i zapytania z „?” najpierw z sieci
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  if(u.pathname.includes('/audio/v/')){ e.respondWith(caches.open('snd-bergdeutsch').then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; })))); return; }
  /* paczka słownika: pełny adres z ?w=; nowa wersja po zapisaniu usuwa starą, bez sieci służy ta, która jest */
  if(u.pathname.includes('/data/slownik/')&&u.searchParams.has('w')){ e.respondWith(caches.open('slownik-bergdeutsch').then(async c=>{ const m=await c.match(e.request); if(m) return m;
    try{ const r=await fetch(e.request); if(r.ok){ const k=r.clone(); e.waitUntil(c.put(e.request,k).then(()=>c.keys()).then(l=>Promise.all(l.filter(x=>{ const y=new URL(x.url); return y.pathname===u.pathname&&y.search!==u.search; }).map(x=>c.delete(x))))); } return r; }
    catch(x){ const s=await c.match(e.request,{ignoreSearch:true}); if(s) return s; throw x; } })); return; }
  if(u.origin!==self.location.origin||u.pathname.includes('/audio/')||u.pathname.endsWith('/sw.js')) return;
  const siec=()=>fetch(e.request).then(r=>{ if(r.ok){ const c=r.clone(); caches.open(V).then(x=>x.put(e.request,c)); } return r; });
  if(u.pathname.includes('/data/shared/')){ e.respondWith(siec().catch(()=>caches.match(e.request,{ignoreSearch:true}))); return; }
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(m=>m||siec())); });
