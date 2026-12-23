// Teksty, które należą do części ogólnej (Ucz się → Artykuły), a nie do Biznesowej: góry, Szwajcaria, życie studenckie.
// Znacznik og:1 dostają też wszystkie teksty z importu (data/shared, Import), chyba że wczytano je w trybie Biznesowym (b:1).
// Część Biznesowa ma zostać czysto gospodarcza, w stylu SGH. Nowych tekstów biznesowych nie generować bez wzorów od właściciela.
(()=>{ const OG=new Set(['h2','h8','g11','s1','s6','t4','p2']);
  ['listening','gaps','summaries','translations','press'].forEach(k=>EXAM[k].forEach(x=>{ if(OG.has(x.id)) x.og=1; })); })();
