'use strict';
/* ---------- seria dni i przypomnienia ---------- */
const DOW=['nd','pn','wt','śr','cz','pt','so'];
const remindAt = () => S.remind || '19:00';

/* kalendarz działa też przy zamkniętej apce */
const appUrl = () => location.origin+location.pathname;
function calStart(){ const [h,m]=remindAt().split(':'); return today().replace(/-/g,'')+'T'+h+m+'00'; }
function icsText(){
  const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bergdeutsch//PL','BEGIN:VEVENT','UID:bergdeutsch-daily-'+(ME?.id||'x'),'DTSTAMP:'+stamp,
    'DTSTART:'+calStart(),'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Niemiecki: nie przerwij serii','DESCRIPTION:'+appUrl(),'URL:'+appUrl(),
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Czas na niemiecki','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
}
const gcalUrl = () => 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:'Niemiecki: nie przerwij serii',
  details:appUrl(), dates:calStart()+'/'+calStart(), recur:'RRULE:FREQ=DAILY'});

/* powiadomienie z apki: tylko gdy jest otwarta albo w tle */
async function notify(body){
  const opt={body, icon:'icons/icon-192.png', tag:'bergdeutsch-streak'};
  try{ const reg=await navigator.serviceWorker?.getRegistration(); if(reg) return reg.showNotification('Bergdeutsch',opt); new Notification('Bergdeutsch',opt); }catch(e){}
}
function remindTick(){
  if(!PKEY || freeMode() || S.met[today()] || S.reminded===today()) return;
  const [h,m]=remindAt().split(':').map(Number);
  if(new Date() < new Date().setHours(h,m,0,0)) return;
  S.reminded=today(); save();
  const text=streak()?`Twoja seria (${ileCzego(streak(),['dzień','dni','dni'])}) czeka. Zrób dzisiejszy cel przed północą!`:'Zrób dziś cel i zacznij serię.';
  toast(text);
  if(window.Notification?.permission==='granted') notify(text);
}
setInterval(remindTick,30000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) remindTick(); });

on('render:settings',()=>{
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
});
