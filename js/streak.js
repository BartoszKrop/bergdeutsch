'use strict';
/* ---------- seria dni i przypomnienia ---------- */
const DOW=['nd','pn','wt','śr','cz','pt','so'];
const remindAt = () => S.remind || '19:00';

function streakCard(){
  const n=S.days[today()]||0, ok=!!S.met[today()], run=streak(), left=Math.max(0,S.goal-n);
  const late=!ok && run>0 && new Date().getHours()>=18;
  const week=[...Array(7)].map((_,i)=>{const d=new Date(); d.setDate(d.getDate()-6+i); const k=today(d);
    return `<li class="${S.met[k]?'on':''} ${i===6?'now':''}"><i>${S.frozen?.[k]?'⛺':S.met[k]?'✓':''}</i>${DOW[d.getDay()]}</li>`;}).join('');
  const msg = ok ? 'Dzisiaj zrobione. Do jutra!'
    : run ? `${late?'⚠️ Seria przepadnie o północy! ':''}Jeszcze ${left} odpowiedzi, żeby utrzymać serię.`
    : bestStreak() ? `Seria przerwana. Zrób dziś ${left} odpowiedzi i zacznij nową.`
    : `Zrób dziś ${left} odpowiedzi i zacznij serię.`;
  return `<section class="card streak ${ok?'done':late?'late':''}" id="streakCard">
    <div class="shead"><b>🔥 ${run}</b><span>dni z rzędu<small>rekord: ${bestStreak()}</small></span></div>
    <ul class="week">${week}</ul><p>${msg}</p>
    <div class="bar"><i style="width:${Math.min(100,n/S.goal*100)}%"></i></div>
    <div class="row">${ok?'':'<button class="btn primary" data-go="10">Zrób teraz (10 min)</button>'}<a class="btn" href="#/wiecej">⏰ Przypomnienia</a></div></section>`;
}
const streakStart=ROUTES.start;
ROUTES.start=()=>{
  streakStart();
  $('#view .hero').insertAdjacentHTML('afterend',streakCard());
  const b=$('#streakCard [data-go]'); if(b) b.onclick=()=>startSession(10);
};

/* kalendarz działa też przy zamkniętej apce */
const appUrl = () => location.origin+location.pathname;
function calStart(){ const [h,m]=remindAt().split(':'); return today().replace(/-/g,'')+'T'+h+m+'00'; }
function icsText(){
  const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bergdeutsch//PL','BEGIN:VEVENT','UID:bergdeutsch-daily-'+(ME?.id||'x'),'DTSTAMP:'+stamp,
    'DTSTART:'+calStart(),'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:🔥 Niemiecki: nie przerwij serii','DESCRIPTION:'+appUrl(),'URL:'+appUrl(),
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Czas na niemiecki','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
}
const gcalUrl = () => 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:'🔥 Niemiecki: nie przerwij serii',
  details:appUrl(), dates:calStart()+'/'+calStart(), recur:'RRULE:FREQ=DAILY'});

/* powiadomienie z apki: tylko gdy jest otwarta albo w tle */
async function notify(body){
  const opt={body, icon:'icons/icon-192.png', tag:'bergdeutsch-streak'};
  try{ const reg=await navigator.serviceWorker?.getRegistration(); if(reg) return reg.showNotification('Bergdeutsch',opt); new Notification('Bergdeutsch',opt); }catch(e){}
}
function remindTick(){
  if(!PKEY || S.met[today()] || S.reminded===today()) return;
  const [h,m]=remindAt().split(':').map(Number);
  if(new Date() < new Date().setHours(h,m,0,0)) return;
  S.reminded=today(); save();
  const text=streak()?`Seria ${streak()} dni czeka. Zrób dzisiejszy cel przed północą!`:'Zrób dziś cel i zacznij serię.';
  toast('⏰ '+text);
  if(window.Notification?.permission==='granted') notify(text);
}
setInterval(remindTick,30000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) remindTick(); });

const streakSet=ROUTES.wiecej;
ROUTES.wiecej=()=>{
  streakSet();
  const perm=window.Notification?.permission;
  $('#goal').closest('.card').insertAdjacentHTML('afterend',`<section class="card"><h2>Przypomnienia o serii</h2>
    <p class="muted">Seria rośnie, gdy zrobisz cel dzienny. Dzień bez celu ją zeruje.</p>
    <label>O której<input type="time" id="remind" value="${remindAt()}"></label>
    <div class="row"><button class="btn primary" id="ics">Dodaj do kalendarza (iPhone i inne)</button><a class="btn" id="gcal" target="_blank" rel="noopener" href="${gcalUrl()}">Kalendarz Google</a></div>
    <p class="muted">Kalendarz przypomni codziennie, także przy zamkniętej apce. Nie wie jednak, czy już ćwiczyłeś.</p>
    ${perm==='granted'?'<p class="muted">Powiadomienia z apki są włączone (działają, gdy apka jest otwarta lub w tle).</p>':perm?'<button class="btn" id="perm">Włącz też powiadomienia z apki</button>':''}</section>`);
  $('#remind').onchange=e=>{ S.remind=e.target.value||'19:00'; delete S.reminded; save(); $('#gcal').href=gcalUrl(); };
  $('#ics').onclick=()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([icsText()],{type:'text/calendar'})); a.download='bergdeutsch-przypomnienie.ics'; a.click(); };
  const p=$('#perm'); if(p) p.onclick=()=>Notification.requestPermission().then(r=>{ toast(r==='granted'?'Włączone':'Przeglądarka nie pozwoliła'); route(); });
};
route(); remindTick();
