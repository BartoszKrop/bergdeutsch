'use strict';
/* @@ICONS: ikony list i kolor działu (docs/WYGLAD.md). IC = rysunki (obrys, siatka 24x24), ICON_OF = adres lub talia -> ikona */
const IC={
  cards:'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM7 8h10M7 12h10M7 16h6',
  home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z', cup:'M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 10h2a2.5 2.5 0 010 5h-2M8 3v3M12 3v3',
  bus:'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8.5 14h.01M15.5 14h.01', mount:'M2 20L9 7l4 7 3-4 6 10z',
  snow:'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9.5 4L12 6l2.5-2M9.5 20l2.5-2 2.5 2', cap:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  glass:'M5 4h14l-7 8zM12 12v8M8 20h8', health:'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', chat:'M4 4h16v12H9l-5 4z',
  warn:'M12 3l10 17H2zM12 10v4M12 17v.5', bolt:'M13 2L4 14h7l-1 8 9-12h-7z',
  sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2', bank:'M3 9l9-5 9 5M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18',
  shirt:'M8 3L3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 01-8 0z', people:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2.5.8 4 2.6 4 5.5',
  heart:'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0112 7a4.5 4.5 0 019 1.5C21 12 19 15 12 20z', pot:'M5 10h14v7a3 3 0 01-3 3H8a3 3 0 01-3-3zM2 12h3M19 12h3M8 6V4M12 6V3M16 6V4',
  apple:'M12 8c-2-2-7-1-7 5 0 4 3 8 5 8 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-6-5-7-7-5zM12 8c0-2 1-4 3-5', fork:'M7 3v18M4 3v5a3 3 0 006 0V3M17 10v11M17 3c-2 1-3 4-3 7h3z',
  bag:'M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2', car:'M3 13l2-6h14l2 6v5H3zM3 13h18M6 18v2M18 18v2M7 15.5h.01M17 15.5h.01',
  pin:'M12 21s7-6.5 7-11.5a7 7 0 10-14 0C5 14.5 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', leaf:'M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8',
  camera:'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 100-8 4 4 0 000 8z', work:'M4 8h16v11H4zM9 8V5h6v3M4 13h16', arrow:'M5 12h14M13 6l6 6-6 6',
  link:'M9 15l6-6M10 6l1.5-1.5a4.2 4.2 0 016 6L16 12M14 18l-1.5 1.5a4.2 4.2 0 01-6-6L8 12', hash:'M5 9h14M5 15h14M10 3L8 21M16 3l-2 18',
  key:'M8 19a5 5 0 110-10 5 5 0 010 10zM11.5 10.5L20 2M16 6l3 3', globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  sport:'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10', cal:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', ask:'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17v.5',
  star:'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1L6.4 20l1.2-6.2L3 9.5l6.3-.8z', phone:'M6 3h4l2 5-2.5 2a12 12 0 005 5l2-2.5 5 2v4c0 1-1 2-2 2C11 20 4 12 4 5c0-1 1-2 2-2z',
  pen:'M4 20h16M6 16l10-10 3 3-10 10H6z', ear:'M4 14v-2a8 8 0 0116 0v2M4 14h4v6H4zM16 14h4v6h-4z', mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',
  timer:'M12 6a8 8 0 100 16 8 8 0 000-16zM12 10v4M9 2h6', bomb:'M10 8a7 7 0 100 14 7 7 0 000-14zM15 10l3-3M18 7c0-3 2-3 3-5',
  versus:'M9 5L4 12l5 7M15 5l5 7-5 7', pairs:'M4 5h7v6H4zM13 13h7v6h-7zM11 8h5v5M13 16H8v-5', blocks:'M3 8h7v8H3zM14 8h7v8h-7zM10 12h4',
  gap:'M3 18h18M4 12h3M17 12h3M10 7h4v6h-4z', split:'M12 21v-8M12 13L5 4M12 13l7-9M5 9V4h5M19 9V4h-5', table:'M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14', plus:'M12 5v14M5 12h14', edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trophy:'M7 4h10v6a5 5 0 01-10 0zM7 6H4c0 3 1 5 3 5M17 6h3c0 3-1 5-3 5M12 15v5M8 20h8', ban:'M12 3a9 9 0 100 18 9 9 0 000-18zM6 6l12 12',
  list:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', mail:'M3 6h18v13H3zM3 7l9 7 9-7', doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  folder:'M3 6h7l2 2h9v11H3z', swap:'M4 8h14l-3-3M20 16H6l3 3', sos:'M12 3l8 3v6c0 5-3 8-8 9-5-1-8-4-8-9V6zM12 8v5M12 16v.5', letters:'M3 18L8 6l5 12M5 14h6M18.5 11a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM22 11v7', slupki:'M4 20V10M10 20V4M16 20v-7M22 20H2', osoba:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6', uchwyt:'M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01', gora:'M6 15l6-6 6 6', dol:'M6 9l6 6 6-6', swapv:'M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4', hantle:'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10', repeat:'M5 9a7 7 0 0112-3l2 2M19 4v4h-4M19 15a7 7 0 01-12 3l-2-2M5 20v-4h4', flag:'M6 21V4h12l-2 4 2 4H6'
};
const ICON_OF={
  /* talie */
  materialy:'blocks',narzedzia:'pot',rosliny:'leaf',wyglad:'osoba',idiomy:'chat','biz-bank':'bank','biz-etyka':'globe',
  ubrania:'shirt','czesci-ciala':'osoba',zwierzeta2:'leaf',potrawy:'fork',zawody:'work',kraje:'globe',technika:'phone',hobby:'star',swieta:'cal',przybory:'pen',przeciwienstwa:'swap',verben4:'arrow',zwrotne:'repeat',wakacje:'bag','biz-biuro':'work','biz-maile':'chat','biz-rachunki':'table','biz-logistyka':'car','biz-prawo':'flag','biz-cyfra':'phone','biz-klimat':'leaf','biz-wykresy':'slupki','biz-rozmowy':'people',
  owoce:'cup',pieczywo:'cup',kolory:'sun',drobiazgi:'home',wiadomosci:'chat',start:'chat',alltag:'home',essen:'cup',verkehr:'bus',berge:'mount',ski:'snow',uni:'cap',freizeit:'glass',gesund:'health',rede:'chat',fehler:'warn',verben:'arrow',adj:'sun',zeit:'clock',urzad:'bank',cialo:'shirt',rodzina:'people',uczucia:'heart',kuchnia:'pot',spozywcze:'apple',lokal:'fork',zakupy:'bag',mieszkanie:'key',dzien:'clock',transport2:'car',miasto:'pin',natura:'leaf',gory2:'mount',media:'camera',uni2:'cap',praca:'work',zdrowie2:'health',verben2:'arrow',verben3:'chat',adj2:'sun',lacz:'link',zwroty:'sos',liczby:'hash',rzeczy:'bag',spoleczne:'globe',sport:'sport',zwierzeta:'leaf',potoczne2:'bolt',szwaj2:'mount',rozmowa2:'chat',adj3:'star',czas2:'cal',pytania:'ask',kolok:'link',rekcje:'link',story:'flag',my:'star',
  /* zdania */
  mix:'repeat',due:'clock',talk:'chat',daily:'home',plans:'cal',snow:'mount',study:'cap',hard:'star',sos:'sos',flat:'key',food:'fork',past:'clock',opinion:'chat',car:'car',phone:'phone',b2opinie:'star',b2gdyby:'split',b2studia:'cap',b2relacje:'people',b2miejsce:'pin',words:'star',dlg:'swap',
  /* ćwiczenia */
  luki:'gap',szyk:'blocks',rodzaj:'cards',pary:'pairs',pisz:'pen',trenn:'split',odmiana:'table',przypadki:'table',zbuduj:'plus',wstaw:'chat',
  /* gry */
  wyniki:'slupki',profil:'osoba',
  laczenie:'pairs',pojedynek:'versus',razem:'people',bomba:'bomb',przetrwanie:'heart',sprint:'timer',wyscig:'blocks',liczby1v1:'hash',pary1v1:'pairs',tabu:'ban',czolo:'people',kategorie:'list',wisielec:'letters',skad:'pin',turniej:'trophy',
  /* symulacje */
  nachbar:'people',bar:'glass',bus2:'bus',dozent:'cap',piste2:'snow',coop:'bag',gemeinde:'doc',arzt2:'health',wg2:'home',verleih:'snow',date2:'heart',zug2:'bus',
  /* biznes */
  lic:'cap',mgr:'cap',sluch:'ear',nagr:'mic',stresz:'doc',pisma:'mail',auto:'people',tematy:'chat',prasa:'doc',tlum:'swap',slowka:'cards',slownik:'cards',zdania:'gap',czasowniki:'arrow',tabele:'table',teksty:'doc',ustna:'mic',pisemna:'pen',slucha:'ear',proba:'timer',losuj:'repeat'
};
/* dialogi: ikona z miejsca akcji */
const PLACES=[[/przystan|bus|bahn|dworz|peron|poci/i,'bus'],[/samoch|warszt|park|tank|autostop/i,'car'],[/stok|ski|schronisk|narty/i,'snow'],[/szlak|góry|gór/i,'mount'],[/kawiar|piekar/i,'cup'],[/restaur|bar|wiecz|imprez|klub/i,'glass'],[/super|sklep|kasa|coop|poczt/i,'bag'],[/przychod|aptek|lekarz/i,'health'],[/urząd|gmin|bank/i,'bank'],[/uczel|uniwer|bibliot|dziekan/i,'cap'],[/telefon|czat|rozmowa tel/i,'phone'],[/akadem|mieszk|wohn|kuchni/i,'key'],[/rower|sport|siłown/i,'sport'],[/recepc|hotel|schron/i,'home'],[/fryzj/i,'people']];
const svgIc=k=>icon(IC[k]||IC.chat);
/* ikona wiersza na podstawie adresu; dialogi po miejscu, talie z grupy SGH dostają teczkę */
function iconKey(href){
  const [a,b,c,d]=href.replace(/^#\//,'').split('/');
  if(a==='dialogi'||a==='rozumienie'){ const x=DLG.find(x=>x.id===b), by=s=>(PLACES.find(([re])=>re.test(s))||[])[1]; return x&&(by(x.where)||by(x.title))||'chat'; }
  if(a==='gramatyka') return 'list';
  if(a==='historia') return 'flag';
  if(a==='biznes') return ICON_OF[d?c:c||b]||'work';
  if(/^(mgr|biz)-/.test(b||'')) return 'work';
  return ICON_OF[b||a]||'chat';
}
const tileIcon=href=>`<span class="ti">${svgIc(iconKey(href))}</span>`;
