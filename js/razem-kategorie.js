'use strict';
/* @@RAZEM-KATEGORIE: państwa-miasta po niemiecku online: 3 rundy po 90 s, każdy pisze u siebie, punkty liczą się same;
   cudze słowo widać po oddaniu swojej rundy i można go nie uznać. */
(()=>{
const R=RAZEM, SEK=90, RUND=3;
R.nowaNaZywo('kategorie','Kategorie','Litera i 5 kategorii, 90 sekund. 3 rundy.',()=>{ const l=shuffle('ABDEFGHKLMPRSTW'.split(''));
  return {r:Array.from({length:RUND},(_,i)=>({l:l[i],c:shuffle(CATS).slice(0,5)}))}; });
const goly=x=>fold(String(x||'').trim()).replace(/^(der|die|das|ein|eine) /,'');
/* punkty rundy: 2 za słowo, którego nikt inny nie ma, 1 za powtórzone, 0 za puste, na inną literę albo nieuznane */
function punkty(P,r){
  const gr=Object.entries(P.gracze).filter(([,g])=>g['k'+r]), runda=P.dane.r[r], wynik=Object.fromEntries(gr.map(([id])=>[id,[]]));
  runda.c.forEach((_,c)=>{
    const wazne=gr.map(([id,g])=>{ const w=goly(g['k'+r][c]), przeciw=gr.filter(([o,x])=>o!==id&&(x.v||[]).includes(`${r}.${c}.${id}`)).length;
      return [id,w&&w[0]===fold(runda.l)[0]&&!(przeciw&&przeciw>=(gr.length-1)/2)?w:'']; });
    wazne.forEach(([id,w])=>wynik[id][c]=!w?0:wazne.filter(x=>x[1]===w).length>1?1:2);
  });
  return wynik;
}
const suma=(P,id)=>P.dane.r.reduce((s,_,r)=>s+(punkty(P,r)[id]||[]).reduce((a,b)=>a+b,0),0);
R.punktyKategorii=punkty;
R.EKRAN.kategorie=()=>{
  const id=R.P.id, brudno={}; let widok='', idz=-1;
  const oddaj=r=>{ if(R.moj()['k'+r]) return; keys(null); const w=(brudno[r]||[]).concat(Array(5).fill('')).slice(0,5); R.stan({['k'+r]:w}); emit('answer',w.some(Boolean)); track(1); widok=''; rys(); };
  function pisz(r){
    const x=R.P.dane.r[r], klucz=`bergdeutsch.kat.${id}.${r}`;
    if(widok==='p'+r) return; widok='p'+r;
    const sz=readJSON(klucz,null)||{w:[],do:Date.now()+SEK*1000}; brudno[r]=sz.w; const zapisz=()=>{ try{ localStorage.setItem(klucz,JSON.stringify(sz)); }catch(e){} }; zapisz();
    view.innerHTML=head(`Litera ${x.l}`,`Runda ${r+1} z ${RUND}`,'razem')+`<div class="bar timer"><i id="tl"></i></div><form class="card" id="kf">${x.c.map(([de,pl],c)=>`<label><b lang="de">${esc(de)}</b> <span class="muted">${esc(pl)}</span><input data-c="${c}" lang="de" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(sz.w[c]||'')}"></label>`).join('')}<button class="btn primary wide">Oddaję</button></form>`+R.pasekSieci;
    $$('[data-c]').forEach(i=>i.oninput=()=>{ sz.w[+i.dataset.c]=i.value; zapisz(); });
    $('#kf').onsubmit=e=>{ e.preventDefault(); oddaj(r); };
    const tik=()=>{ if(!R.tu(id)||widok!=='p'+r) return; const zost=sz.do-Date.now(), b=$('#tl'); if(b) b.style.width=Math.max(0,zost/SEK/10)+'%'; if(zost<=0){ navigator.vibrate?.(300); return oddaj(r); } later(tik,200); };
    tik();
  }
  function wyniki(r,koniec){
    const P=R.P, x=P.dane.r[r], pkt=punkty(P,r), gr=R.gracze().filter(([g,o])=>o['k'+r]), moje=R.moj().v||[];
    const brak=R.gracze().filter(([,o])=>!o['k'+r]).map(([,o])=>esc(o.n));
    widok='w'+r;
    view.innerHTML=head(koniec?'Wynik':`Runda ${r+1}: litera ${x.l}`,brak.length?'Jeszcze piszą: '+brak.join(', '):'','razem')+
      (koniec?`<section class="card"><table class="board">${R.gracze().map(([g,o])=>[g,o,suma(P,g)]).sort((a,b)=>b[2]-a[2]).map(([g,o,s])=>`<tr class="${g===R.ja?'on':''}"><td>${esc(o.n)}</td><td>${s}</td></tr>`).join('')}</table></section>`:'')+
      (koniec?P.dane.r.map((_,i)=>i):[r]).map(i=>{ const rr=P.dane.r[i], p=punkty(P,i), g2=R.gracze().filter(([,o])=>o['k'+i]);
        return `<h2 class="sec">Litera ${rr.l}</h2><ul class="rpor">${rr.c.map(([de],c)=>`<li><p class="muted" lang="de">${esc(de)}</p>${g2.map(([g,o])=>`<p class="rkat">${R.imie(g)}: <b lang="de">${esc(o['k'+i][c]||'—')}</b> <span class="${p[g][c]?'ok':'zle'}">${p[g][c]} pkt</span>${g!==R.ja&&o['k'+i][c]?` <button class="mini" data-v="${i}.${c}.${esc(g)}" aria-pressed="${moje.includes(`${i}.${c}.${g}`)}">${moje.includes(`${i}.${c}.${g}`)?'uznaj':'nie uznaję'}</button>`:''}</p>`).join('')}</li>`).join('')}</ul>`; }).join('')+
      (koniec?'<a class="btn primary wide" href="#/razem/nowy/kategorie">Nowa gra</a>':`<button class="btn primary wide" id="kdalej">${r+1<RUND?'Następna runda':'Wynik'}</button>`)+R.pasekSieci;
    $$('[data-v]').forEach(b=>b.onclick=()=>{ const v=R.moj().v||[], k=b.dataset.v; R.stan({v:v.includes(k)?v.filter(y=>y!==k):[...v,k]}); widok=''; rys(); });
    const d=$('#kdalej'); if(d) d.onclick=()=>{ idz=r+1; widok=''; rys(); };
  }
  function rys(){
    const P=R.P; if(!P) return; if(!P.start) return R.poczekalnia('Piszecie słowa na wylosowaną literę. 2 punkty za słowo, którego nikt inny nie ma, 1 za powtórzone.',rys);
    const t=R.czas(); if(t<0){ view.innerHTML=head('Kategorie','','razem')+'<p class="rodl" role="status">'+Math.ceil(-t/1000)+'</p>'; return later(()=>{ if(R.tu(id)) rys(); },500); }
    const m=R.moj(); let oddane=0; while(oddane<RUND&&m['k'+oddane]) oddane++;
    if(idz<0) idz=oddane===RUND?RUND:Math.max(0,oddane-1);
    if(idz>=RUND){ const s=suma(P,R.ja); if(!m.koniec||m.pkt!==s) R.stan({pkt:s,koniec:1}); return wyniki(RUND-1,true); }
    m['k'+idz]?wyniki(idz):pisz(idz);
  }
  rys(); return rys;
};
})();
