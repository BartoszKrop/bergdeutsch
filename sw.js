// Przy zmianie plików podbij numer wersji.
const V='bergdeutsch-v72';
const FILES=['./','index.html','css/style.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','js/profile.js','js/core.js','js/app.js','js/ikony.js','js/views/start.js','js/views/words.js','js/views/translate.js','js/views/settings.js','js/exercise.js','js/learn.js','js/more.js','js/plan.js','js/extra.js','js/streak.js','js/game.js','js/games.js','js/nav.js','js/translate.js','js/slownik.js','js/kolory.js','js/sync.js','js/cwicz.js','js/import.js','js/zestaw.js','js/regio.js','data/regio-s.js','data/regio-a.js','data/regio-ch.js','data/zdania-gram.js','js/dodaj.js','js/zgloszenia.js','js/slowo.js','js/boot.js','data/sentences2.js','data/dialogs2.js','data/practice.js',
'data/vocab1.js','data/vocab2.js','data/vocab3.js','data/vocab4.js','data/vocab5.js','data/vocab6.js','data/vocab7.js','data/vocab8.js','data/vocab9.js','data/sentences.js','data/dialogs.js','data/grammar.js','data/slang.js','data/swiss.js','data/common.js','data/verbs.js','data/mgr-vocab.js','data/mgr.js','data/exam.js','data/exam-plus.js','data/exam-gen.js','data/voices.js','data/bank.js','js/biznes.js','data/story.js','js/story.js','data/questions.js','data/kompendium.js','js/kompendium.js','data/tabu.js','data/misje.js','data/fill.js','js/local.js','js/games2.js','js/habit.js','js/audio.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bergdeutsch-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('notificationclick',e=>{ e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./'))); });
// najpierw sieć (świeża wersja po aktualizacji), bez sieci z pamięci
self.addEventListener('fetch',e=>{ const u=e.request.url;
  if(e.request.method==='GET'&&u.includes('/audio/v/')){ e.respondWith(caches.open('snd-bergdeutsch').then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; })))); return; }
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin)||e.request.url.includes('/audio/')) return;
  e.respondWith(fetch(e.request).then(r=>{ if(r.ok){const c=r.clone(); caches.open(V).then(x=>x.put(e.request,c));} return r; }).catch(()=>caches.match(e.request,{ignoreSearch:true}))); });
