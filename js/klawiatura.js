'use strict';
/* @@KEYBOARD: podpowiedź niemieckiej klawiatury na telefonie. Strona nie może sama otworzyć ustawień ani sprawdzić,
   jakie klawiatury są dodane, więc prowadzi krok po kroku, a „mam ją” chowa pasek z umlautami (js/exercise.js).
   Zapis tylko na urządzeniu: 'mam' albo 'nie' (nie pytaj więcej). Na komputerze pasek zostaje zawsze. */
const KLAW=window.KLAW=(()=>{
  const K='bergdeutsch.klawiatura', dotyk=()=>matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
  const get=()=>{ try{ return localStorage.getItem(K)||''; }catch(e){ return ''; } }, set=v=>{ try{ v?localStorage.setItem(K,v):localStorage.removeItem(K); }catch(e){} };
  return {get telefon(){ return dotyk(); }, get wlasna(){ return dotyk()&&get()==='mam'; }, get, set};
})();
(()=>{
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const IPH=['iPhone',['Otwórz Ustawienia telefonu.','Wejdź w Ogólne, potem Klawiatura i Klawiatury.','Wybierz Dodaj nową klawiaturę i niemiecki.','Wróć do apki. Klawiatury zmieniasz ikoną globu na dole.']];
  const AND=['Android',['Stuknij w apce pole do pisania, żeby pokazała się klawiatura.','Stuknij zębatkę na klawiaturze (na Samsungu może być pod „…”).','Wejdź w Języki, dodaj niemiecki. Na Samsungu: Języki i typy, potem Zarządzaj językami.','Klawiatury zmieniasz ikoną globu albo przesuwając palcem po spacji.']];
  const lista=([n,k],open)=>`<details class="card" ${open?'open':''}><summary>${n}</summary><ol>${k.map(x=>`<li>${x}</li>`).join('')}</ol></details>`;
  ROUTES.klawiatura=()=>{
    const mam=KLAW.get()==='mam';
    view.innerHTML=head('Niemiecka klawiatura','Ma własne klawisze ä, ö, ü. Literę ß znajdziesz, przytrzymując s.','wiecej')+
      (ios?lista(IPH,true)+lista(AND):lista(AND,true)+lista(IPH))+
      `<p class="muted">Apka nie może sama otworzyć ustawień telefonu, dlatego te kroki trzeba zrobić ręcznie.</p>
      <label>Wypróbuj, np. „schöne Grüße”<input id="ktest" lang="x-test" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <button class="btn primary wide" id="kmam">${mam?'Pokazuj znowu pasek z umlautami':'Mam ją, ukryj pasek z umlautami'}</button>`+
      (KLAW.telefon?'':'<p class="muted">Na komputerze pasek zostaje, to ustawienie dotyczy telefonu.</p>');
    $('#kmam').onclick=()=>{ KLAW.set(mam?'nie':'mam'); toast(mam?'Pasek wrócił.':'Pasek ukryty na tym telefonie.'); mam?ROUTES.klawiatura():go('start'); };
  };
  on('routed',name=>{
    if(!['start','sghstart'].includes(name)||!KLAW.telefon||KLAW.get()||$('#klawinfo')) return;
    view.insertAdjacentHTML('beforeend',`<section class="card" id="klawinfo"><h2>Niemiecka klawiatura</h2><p>Z nią łatwiej wpisać ä, ö, ü i ß. Dodanie zajmuje chwilę.</p><div class="row"><a class="btn primary" href="#/klawiatura">Pokaż jak</a><button class="btn" id="knie">Nie teraz</button></div></section>`);
    $('#knie').onclick=()=>{ KLAW.set('nie'); $('#klawinfo').remove(); };
  });
})();
