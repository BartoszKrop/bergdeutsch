'use strict';
/* ================= START ================= */
const PHASES=[['2026-12-04','2026-12-21','Reaktywacja'],['2026-12-22','2027-01-18','Słownictwo i mówienie'],['2027-01-19','2027-02-01','Finalizacja']];
const vStart=()=>{
  emit('before:start');
  const left=Math.ceil((new Date(2027,1,1)-new Date().setHours(0,0,0,0))/DAY);
  const t=today(), ph=PHASES.find(p=>t>=p[0]&&t<=p[1]);
  const due=dueWords().length, gaps=S.custom.length;
  const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return [d,S.days[today(d)]||0];});
  view.innerHTML=`
  <section class="hero">
    <svg class="peaks" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120L90 50l50 35 90-75 80 70 50-30 90 60 70-45 80 55z"/><path class="snow" d="M230 10l28 25-14-5-10 9-12-10-16 7z"/></svg>
    <div><small>${ph?'Faza: '+ph[2]:'Erasmus w Liechtensteinie'}</small>
    <h1>${left>0?`Jeszcze <b>${left}</b> dni`:'Viel Spaß in Liechtenstein!'}</h1>
    <p>${left>0?`do 1 lutego. Hoi, ${esc(ME?.name||'')}!`:'Czas używać.'}</p></div>
  </section>
  <section class="card">
    <h2>Dzisiejsza sesja</h2>
    <ol class="session">
      <li><a href="#/fiszki/due"><b>Powtórki</b><span>${due?due+' słówek czeka':'nic zaległego'}</span></a></li>
      <li><a href="#/fiszki/new"><b>10 nowych słówek</b><span>${newWords().length} jeszcze nieznanych</span></a></li>
      <li><a href="#/tlumacz/mix"><b>8 zdań do przetłumaczenia</b><span>mieszanka, najpierw to, co szło źle</span></a></li>
      <li><a href="#/cwicz/szyk"><b>Szyk zdania</b><span>czasownik na właściwe miejsce</span></a></li>
      <li><a href="#/dialogi/${DLG[new Date().getDate()%DLG.length].id}"><b>Dialog dnia</b><span>${DLG[new Date().getDate()%DLG.length].title}</span></a></li>
    </ol>
  </section>
  <section class="stats">
    <div class="card"><b>${streak()}</b><span>dni z rzędu</span></div>
    <div class="card"><b>${Object.keys(S.srs).length}</b><span>słówek w obiegu</span></div>
    <div class="card"><b>${known()}</b><span>utrwalonych (7+ dni)</span></div>
    <a class="card" href="#/slowka/my"><b>${gaps}</b><span>moich słówek</span></a>
  </section>
  <section class="card"><h2>Ostatnie 14 dni</h2><div class="bars">${days.map(([d,n])=>`<div title="${today(d)}: ${n}"><i style="height:${Math.min(100,n/S.goal*100)}%" class="${S.met[today(d)]?'full':''}"></i><span>${d.getDate()}</span></div>`).join('')}</div></section>
  ${storageOk?'':'<p class="note">Przeglądarka nie pozwala zapisać postępów.</p>'}`;
  emit('render:start');
};
