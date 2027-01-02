'use strict';
/* @@PODGLAD: wklejony zestaw najpierw jako tabela (odznaczanie, poprawki), dopiero potem „Dodaj zaznaczone”; droga „Wklej z Quizleta” i jej instrukcja.
   Apka niczego nie pobiera z Quizleta: tekst wkleja użytkownik. */
(()=>{
const D=window.DODAJ;
/* podglad(el, tekst, która strona niemiecka, po dodaniu); zwraca liczbę wierszy */
D.podglad=(el,txt,kier,po)=>{
  const l=D.rozloz(txt,kier); if(!l.length){ el.innerHTML=''; return 0; }
  const mam=de=>!!de&&S.custom.some(w=>low(w.de)===low(de));
  el.innerHTML=`<div class="pzes"><p class="muted">Sprawdź przed dodaniem. Możesz poprawić i odznaczyć.</p><table><thead><tr><th><label><input type="checkbox" class="pwsz" checked aria-label="Wszystkie"></label></th><th>niemiecki</th><th>polski</th></tr></thead><tbody>${l.map((p,i)=>
    `<tr><td><label><input type="checkbox" checked aria-label="Dodaj wiersz ${i+1}"></label></td><td><textarea name="de" lang="de" rows="1" aria-label="niemiecki, wiersz ${i+1}" autocapitalize="off" spellcheck="false">${esc(p.de)}</textarea>${mam(p.de)?'<small>już masz</small>':''}</td><td><textarea name="pl" rows="1" aria-label="polski, wiersz ${i+1}" autocapitalize="off">${esc(p.pl)}</textarea></td></tr>`).join('')}</tbody></table>
    <button type="button" class="btn primary wide pdodaj"></button><button type="button" class="btn wide panuluj">Anuluj</button></div>`;
  const wiersze=$$('tbody tr',el), ok=$('.pdodaj',el), wsz=$('.pwsz',el), zazn=()=>wiersze.filter(r=>$('[type=checkbox]',r).checked);
  const licz=()=>{ const n=zazn().length; ok.textContent=`Dodaj zaznaczone (${n})`; ok.disabled=!n; wsz.checked=n===wiersze.length; wiersze.forEach(r=>r.classList.toggle('nie',!$('[type=checkbox]',r).checked)); };
  /* długie hasła zawijają się, pole rośnie z tekstem */
  const rosnij=t=>{ t.style.height='auto'; t.style.height=t.scrollHeight+'px'; };
  $$('textarea',el).forEach(rosnij); $('table',el).oninput=e=>{ if(e.target.matches('textarea')) rosnij(e.target); };
  $('table',el).onkeydown=e=>{ if(e.key==='Enter') e.preventDefault(); };
  licz(); $('table',el).onchange=e=>{ if(e.target===wsz) wiersze.forEach(r=>$('[type=checkbox]',r).checked=wsz.checked); licz(); };
  $('.panuluj',el).onclick=()=>{ el.innerHTML=''; };
  ok.onclick=()=>{ const w=zazn().map(r=>({de:$('[name=de]',r).value,pl:$('[name=pl]',r).value})), n=D.dodajPary(w); el.innerHTML=''; toast(`Dodano ${n} z ${w.length}`); po(); };
  return l.length;
};
const KROKI='<ol class="qkroki"><li>Na stronie quizlet.com (w aplikacji Quizlet tego nie ma) otwórz swój zestaw.</li><li>Menu ⋯ → Eksportuj.</li><li>Kopiuj tekst.</li><li>Wróć tutaj, wklej i sprawdź podgląd.</li></ol><p class="muted">Quizlet pozwala eksportować tylko własny zestaw. Cudzy: poproś autora o wyeksportowany tekst.</p>';
window.quizletKroki=KROKI;
window.quizletPomoc=()=>{
  const a=arkusz('Fiszki z Quizleta',`<p>Apka nie pobiera zestawów z Quizleta, ale przyjmie skopiowaną listę.</p>${KROKI}<button type="button" class="btn primary wide">Wklej z Quizleta</button>`);
  $('.arkt .btn',a.el).onclick=()=>{ a.zamknij(true); wklejZestaw(); };
};
})();
