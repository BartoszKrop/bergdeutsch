'use strict';
/* @@PUNKTY-ZNAJOMYCH: lista punktów z tego tygodnia (od poniedziałku) w Wynikach: ja i profile z chmury, bez lig i awansów (N3).
   Liczy je baza (bergdeutsch_punkty w docs/supabase-v2.sql) z zapisanych postępów; moje są z telefonu, bo są świeższe. Profil z PIN-em widzi tylko jego właściciel. */
(()=>{
let l=null, t=0;
const pon=()=>{ const d=new Date(); d.setHours(12); d.setDate(d.getDate()-(d.getDay()+6)%7); return today(d); };
function rysuj(box){
  const od=pon(), moje=[...Array(7)].reduce((s,_,i)=>s+(S.xpd[addDays(od,i)]||0),0);
  const w=[{ja:true,name:ME.name,pkt:moje},...l.filter(x=>x.id!==ME.id&&+x.pkt>0).map(x=>({name:x.name,pkt:+x.pkt}))].sort((a,b)=>b.pkt-a.pkt);
  box.innerHTML=`<table class="board">${w.map(x=>`<tr class="${x.ja?'on':''}"><td>${x.ja?'Ty':esc(x.name)}</td><td>${x.pkt}</td></tr>`).join('')}</table><p class="muted">${w.length>1?'':'Nikt inny nie ma jeszcze punktów w tym tygodniu. '}Liczy się od poniedziałku.${ME.pin?' Masz PIN, więc inni Cię tu nie widzą.':''}</p>`;
}
on('routed',async name=>{
  if(name!=='wyniki'||!CHMURA.kod||!ME||ME.lokalny) return;
  $('#calbox').insertAdjacentHTML('beforebegin','<section class="card" id="znajomi"><h2>Punkty w tym tygodniu</h2><div><p class="muted">Pobieram…</p></div></section>');
  const box=$('#znajomi>div'); if(l) rysuj(box);
  if(l&&Date.now()-t<6e4) return;
  try{ l=(await CHMURA.slownik('punkty',{profil:ME.id,od:pon()})||[]).filter(x=>x&&typeof x.name==='string'); t=Date.now(); if(box.isConnected) rysuj(box); }
  catch(e){ if(!l&&box.isConnected) box.innerHTML=`<p class="muted">${e.k==='baza'?'Punkty znajomych jeszcze niedostępne: czekają na wdrożenie w bazie.':esc(CHMURA.tekst(e))}</p>`; }
});
})();
