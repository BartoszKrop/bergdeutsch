'use strict';
/* dodatki z przeglądu 26.12.2026: końcówki rodzajników, „jeszcze minutka”, ostatnie w Ucz się, prognoza w Wynikach, pary słów */
/* @@KONCOWKI: pewne końcówki rodzajników; po odpowiedzi podświetla się końcówka z regułą */
const KONCOWKI=[[/(ung|heit|keit|schaft|tät|ion)$/,'die'],[/(chen|lein)$/,'das'],[/(ismus|ling)$/,'der']];
function koncowkaRodzaju(de){
  const [art,n]=de.split(' '); if(!n) return '';
  for(const [rx,a] of KONCOWKI){ const m=rx.exec(n); if(m&&a===art&&n.length>m[1].length+2) return `<p class="koncowka"><b class="${gender(de)}">${art} ${esc(n.slice(0,-m[1].length))}<u>${m[1]}</u></b><br>Rzeczowniki na -${m[1]} są ${art}.</p>`; }
  return '';
}
/* @@MINUTKA: po sesji jedna konkretna propozycja zamiast menu, najwyżej raz na uruchomienie */
let byla_minutka=false;
on('done',(title,msg,back,real)=>{
  if(!real||byla_minutka||SES||freeMode()) return;
  const bledy=$$('#view .missed li').length, rodz=Object.keys(S.artq||{}).length, zal=dueWords().length;
  const p=rodz>=3?['cwicz/rodzaj','der, die, das',`${rodz} słówek czeka na rodzajnik`]:bledy>=3?['cwicz/pisz','Napisz kilka słówek','pisanie utrwala to, co dziś uciekło']:zal>5?['fiszki/due','Jeszcze kilka powtórek',`czeka ${zal}`]:null;
  if(!p) return; byla_minutka=true;
  $('#view .fin, #view .card')?.insertAdjacentHTML('afterend',`<a class="card minutka" href="#/${p[0]}"><small>Jeszcze minutka?</small><b>${p[1]}</b><span>${p[2]}</span></a>`);
});
/* @@OSTATNIE: trzy ostatnio używane ćwiczenia na górze „Ucz się” */
const OSTATNIE_NAZWY={fiszki:'Fiszki',cwicz:'Ćwiczenia',tlumacz:'Tłumaczenia',dyktando:'Dyktando',liczby:'Liczby',mowienie:'Mówienie',sym:'Symulacja rozmowy',gramatyka:'Gramatyka',dialogi:'Dialog',sluchanie:'Słuchanie',slowka:'Słówka'};
on('routed',(n,a=[])=>{
  if(OSTATNIE_NAZWY[n]&&(a.length||/^(dyktando|liczby|mowienie|sym|sluchanie)$/.test(n))){
    const h='#/'+[n,...a].join('/'), t=($('#view h1')?.textContent||'').trim(), x={h,n:OSTATNIE_NAZWY[n],t:t!==OSTATNIE_NAZWY[n]?t:''};
    S.ost=[x,...(S.ost||[]).filter(o=>o.n!==x.n)].slice(0,3); save(); }
  if(n==='ucz'&&S.ost?.length) $('#view .dzialy,#view .menu')?.insertAdjacentHTML('beforebegin',`<section class="ost"><h2 class="osth">Ostatnio</h2><div class="list">${S.ost.map(o=>`<a class="tile" href="${esc(o.h)}"><div><h3>${esc(o.n)}</h3>${o.t?`<p>${esc(o.t)}</p>`:''}</div></a>`).join('')}</div></section>`);
});
/* @@PROGNOZA: Wyniki: co ucieka, pasek wiedzy i powtórki na dwa tygodnie */
function wynikiDodatki(){
  const karty=Object.entries(S.srs).filter(([id])=>!id.startsWith('s:')&&BY_ID[id]);
  const ucieka=karty.filter(([,c])=>c.lapses>0).sort((a,b)=>b[1].lapses-a[1].lapses||a[1].ivl-b[1].ivl).slice(0,5);
  const nowe=raz(allWords().filter(w=>inPile(w)&&!S.srs[w.id])).length, swieze=karty.filter(([,c])=>c.ivl<7).length, stale=karty.length-swieze, razem=nowe+swieze+stale||1;
  const dzis=new Date().setHours(3,0,0,0), dni=Array(14).fill(0); karty.forEach(([,c])=>{ const d=Math.max(0,Math.round((c.due-dzis)/DAY)); if(d<14) dni[d]++; });
  const max=Math.max(1,...dni), czesc=[['swieze','świeże',swieze],['stale','utrwalone',stale],['nowe','nowe',nowe]];
  return `${ucieka.length?`<section class="card" id="ucieka"><h2>Co Ci ucieka</h2><ul class="facts">${ucieka.map(([id,c])=>`<li><span><b class="${gender(BY_ID[id].de)}" lang="de">${esc(BY_ID[id].de)}</b> ${esc(BY_ID[id].pl)}</span><b>${c.lapses}×</b></li>`).join('')}</ul><a class="btn primary wide" href="#/fiszki/hard">Poćwicz je</a></section>`:''}
    <section class="card"><h2>Twoja wiedza</h2><div class="wiedza">${czesc.map(([k,n,v])=>`<a class="w-${k}" style="flex:${Math.max(v/razem,.04)}" href="#/${k==='nowe'?'fiszki/new':'slowka/my'}" aria-label="${n}: ${v}"></a>`).join('')}</div>
      <p class="legenda">${czesc.map(([k,n,v])=>`<span><i class="w-${k}"></i>${n} ${v}</span>`).join('')}</p></section>
    <section class="card"><h2>Powtórki na dwa tygodnie</h2><div class="prognoza" role="img" aria-label="Dziś ${dni[0]}, jutro ${dni[1]}">${dni.map((n,i)=>`<div><small>${n||''}</small><i style="height:${n/max*100}%"></i><span>${i?new Date(dzis+i*DAY).getDate():'dziś'}</span></div>`).join('')}</div></section>`;
}
on('routed',n=>{ if(n==='wyniki') $('#view .nums')?.insertAdjacentHTML('afterend',wynikiDodatki()); });
/* @@PARY-SLOW: dwa niemieckie słowa pod jednym polskim hasłem: po odsłonięciu oba i czym się różnią */
const PARY_SLOW=[["Bescheid sagen", "Bescheid geben", "„sagen” jest potoczne, „geben” trochę bardziej uprzejme."], ["das Studentenwohnheim", "das Wohnheim", "„Wohnheim” to skrót w mowie; bywa też internat dla innych niż studenci."], ["sich beeilen", "es eilig haben", "„sich beeilen” to działać szybciej, „es eilig haben” to mieć mało czasu."], ["die Quittung", "der Kassenbon", "„Kassenbon” to paragon z kasy, „Quittung” to pokwitowanie, też pisane ręcznie."], ["anstehen", "Schlange stehen", "Znaczą to samo; „Schlange stehen” mówi o długiej kolejce."], ["der Geldbeutel", "das Portemonnaie", "„Geldbeutel” częstszy na południu, „Portemonnaie” na północy."], ["Schade", "Das ist schade", "„Schade!” to sam okrzyk, drugie to pełne zdanie."], ["festhalten an", "sich halten an A", "„festhalten an D”: obstawać przy czymś; „sich halten an A”: przestrzegać."], ["vorbeikommen", "vorbeikommen bei D", "To samo słowo; „bei” mówi, do kogo."], ["vermissen", "sich sehnen nach D", "„sich sehnen” jest mocniejsze i bardziej książkowe."], ["offen", "geöffnet", "„geöffnet” o sklepie i godzinach, „offen” o wszystkim, co niezamknięte."], ["reservieren", "buchen", "„reservieren” stolik lub miejsce, „buchen” lot, hotel, wycieczkę."], ["kündigen", "einen Vertrag kündigen", "Samo „kündigen” często znaczy: złożyć wypowiedzenie w pracy."], ["der Leim", "der Kleber", "„Kleber” to każdy klej, „Leim” głównie do drewna i papieru."], ["der Studienausweis", "der Studierendenausweis", "„Studierende” to forma neutralna płciowo, częsta na uczelniach."], ["sich bewerben", "sich um eine Stelle bewerben", "Drugie dodaje, o co: „um eine Stelle”."], ["sich verlassen auf", "sich verlassen auf A", "To samo; A przypomina o bierniku."], ["abhängen von", "ankommen auf A", "„Es kommt darauf an” mówi się w rozmowie, „abhängen von D” przy konkretnej rzeczy."], ["der Regenschirm", "der Schirm", "„Schirm” to skrót; znaczy też parasol od słońca i ekran."], ["in Anspruch nehmen", "profitieren von D", "„in Anspruch nehmen”: skorzystać z usługi lub prawa; „profitieren”: mieć z czegoś zysk."], ["fehlen an D", "mangeln an D", "„Es mangelt an” jest bardziej pisane."], ["achten auf A", "aufmerksam machen auf A", "„achten auf”: samemu uważać; „aufmerksam machen”: zwrócić komuś uwagę."], ["sich beziehen auf A", "gelten für A", "„sich beziehen”: nawiązywać; „gelten für”: obowiązywać kogoś."], ["dividieren durch A", "teilen durch A", "„teilen” potoczne, „dividieren” matematyczne."], ["duften nach D", "riechen nach D", "„duften” tylko o przyjemnym zapachu."], ["berichten über A", "berichten von D", "„über”: relacja o temacie; „von”: opowieść o tym, co się przeżyło."], ["erzählen über A", "erzählen von D", "„von” jest częstsze w mowie; „über” gdy opowiadasz dłużej o temacie."], ["sprechen über A", "sich unterhalten über A", "„sich unterhalten” to luźna pogawędka."], ["es geht um A", "es handelt sich um A", "„es handelt sich um” jest urzędowe."]];
function drugieSlowo(w){
  const p=PARY_SLOW.find(([a,b])=>a===w.de||b===w.de); if(!p) return '';
  const inne=p[0]===w.de?p[1]:p[0];
  return `<p class="drugie">Też: <b class="${gender(inne)}" lang="de">${esc(inne)}</b> ${say(inne)}<br><small>${esc(p[2])}</small></p>`;
}
