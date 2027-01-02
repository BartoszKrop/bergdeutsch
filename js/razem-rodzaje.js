'use strict';
/* @@RAZEM-RODZAJE: gry online na silniku pojedynku (js/razem-gra.js): rodzajniki, liczby ze słuchu, gdzie to padło, zdania, pary, wisielec.
   Pytania układa zakładający; de/pl każdego pytania idą też na listę do powtórki po grze. */
(()=>{
const R=RAZEM, SL={min:6,max:30}, RZ={min:6,max:30,rzecz:1}, LIT={...RZ,filtr:w=>/^[A-Za-zÄÖÜäöüß]{4,14}$/.test(w.de.slice(4))};
/* z = u.z z pokoju (js/razem-gra.js @@RAZEM-ZBIORY); mat przy rodzaju gry = czego potrzebuje ze słówek, bez mat gra ich nie używa */
const los=(wym,z,n)=>shuffle(MAT.pula(wym,z?.startsWith('t:')?z.slice(2):'all')).slice(0,n);
const ART=['der','die','das'];
const RODZAJE={
  rodzaj:{tytul:'Rodzajniki',opis:'der, die czy das na czas',mc:1,mat:RZ,pytania:z=>los(RZ,z,15).map(w=>({id:w.id,de:w.de,pl:w.pl,h:'___ '+w.de.slice(4),s:w.pl,o:ART,a:ART.indexOf(w.de.slice(0,3)),lim:6000}))},
  liczby:{tytul:'Liczby ze słuchu',opis:'Ceny i godziny, kto trafi szybciej',mc:1,pytania:()=>Array.from({length:10},()=>{ const x=liczbaPytanie(), o=shuffle([x.right,...new Set(x.wrong.filter(y=>y!==x.right))]); return {de:x.text,pl:x.right,h:'Posłuchaj',say:x.text,o,a:o.indexOf(x.right)}; })},
  skad:{tytul:'Gdzie to padło?',opis:'Zdanie z dialogu, zgadnijcie sytuację',mc:1,pytania:()=>{ const tyt=[...new Set(DLG.map(d=>d.title))]; return shuffle(DLG.map(d=>{ const l=shuffle(d.lines.filter(l=>tokens(l.de).length>=4))[0]; return l&&{d,l}; }).filter(Boolean)).slice(0,8).map(({d,l})=>{ const o=shuffle([d.title,...shuffle(tyt.filter(t=>t!==d.title)).slice(0,3)]); return {de:l.de,pl:l.pl,s:'W której sytuacji?',o,a:o.indexOf(d.title),lim:20000}; }); }},
  zdania:{tytul:'Wyścig zdań',opis:'Ułóżcie zdanie z klocków',pytania:()=>shuffle(SENT.filter(s=>{ const n=s.de[0].split(' ').length; return n>=4&&n<=8; })).slice(0,6).map(s=>({t:'zd',de:s.de[0],pl:s.pl,m:shuffle(s.de[0].split(' ')),lim:40000}))},
  pary:{tytul:'Łączenie par',opis:'Do 3 rund po 6 par',mat:SL,pytania:z=>{ const w=los(SL,z,18); return [0,6,12].filter(i=>i+6<=w.length).map(i=>{ const p=w.slice(i,i+6).map(x=>[x.de,x.pl]); return {t:'pa',de:p.map(x=>x[0]).join(' · '),pl:p.map(x=>x[1]).join(' · '),p,l:shuffle([0,1,2,3,4,5]),r:shuffle([0,1,2,3,4,5]),lim:60000}; }); }},
  wisielec:{tytul:'Wisielec',opis:'To samo słowo dla wszystkich',mat:LIT,pytania:z=>los(LIT,z,5).map(w=>({t:'wi',id:w.id,de:w.de,pl:w.pl,lim:45000}))}};
/* pytania bez wyboru z listy: rysuj(q,pole,koniec(dobrze,kara)) */
R.TYPY={
  zd:(q,el,koniec)=>{ const slowa=q.de.split(' '); let n=0, bl=0;
    el.innerHTML=`<p>${esc(q.pl)}</p><p class="built prompt" lang="de"></p><div class="bricks">${q.m.map(w=>`<button class="btn" data-w="${esc(w)}" lang="de">${esc(w)}</button>`).join('')}</div>`;
    $$('[data-w]',el).forEach(b=>b.onclick=()=>{ if(b.disabled||n>=slowa.length) return;
      if(b.dataset.w!==slowa[n]){ bl++; b.classList.add('wrong'); later(()=>b.classList.remove('wrong'),400); return; }
      b.disabled=true; $('.built',el).textContent=slowa.slice(0,++n).join(' '); if(n===slowa.length) koniec(true,bl); }); },
  pa:(q,el,koniec)=>{ let sel=null, left=q.p.length, bl=0;
    const col=(s,l)=>l.map(i=>`<button class="btn pair" data-s="${s}" data-i="${i}" ${s?'':'lang="de"'}>${esc(q.p[i][s])}</button>`).join('');
    el.innerHTML=`<div class="pairs2"><div>${col(0,q.l)}</div><div>${col(1,q.r)}</div></div>`;
    $$('.pair',el).forEach(b=>b.onclick=()=>{ if(b.disabled) return;
      if(!sel||sel.dataset.s===b.dataset.s){ sel?.classList.remove('sel'); sel=b; b.classList.add('sel'); return; }
      const a=sel; sel=null; a.classList.remove('sel');
      if(a.dataset.i===b.dataset.i){ [a,b].forEach(x=>{ x.disabled=true; x.classList.add('right'); }); if(!--left) koniec(true,bl); }
      else { bl+=2; [a,b].forEach(x=>{ x.classList.add('wrong'); later(()=>x.classList.remove('wrong'),350); }); } }); },
  wi:(q,el,koniec)=>{ const word=q.de.slice(4), got=new Set(); let zle=0;
    const maska=()=>[...word].map(c=>got.has(c.toLowerCase())?c:'_').join(' ');
    el.innerHTML=`<p class="muted center">${esc(q.pl)}</p><p class="prompt" id="mask">${maska()}</p><p class="muted center" id="lives">Pomyłki: 0 z 6</p><div class="abc">${[...'abcdefghijklmnopqrstuvwxyzäöüß'].map(c=>`<button class="btn" data-c="${c}">${c}</button>`).join('')}</div>`;
    $$('[data-c]',el).forEach(b=>b.onclick=()=>{ const c=b.dataset.c; b.disabled=true;
      if(word.toLowerCase().includes(c)){ got.add(c); b.classList.add('right'); } else { zle++; b.classList.add('wrong'); $('#lives').textContent=`Pomyłki: ${zle} z 6`; }
      $('#mask').textContent=maska(); if(!maska().includes('_')) koniec(true,zle); else if(zle>=6) koniec(false); }); }};
Object.entries(RODZAJE).forEach(([k,g])=>{
  R.EKRAN['nowy-'+k]=()=>{ let t=0;
    const zaloz=async b=>{ const id=await R.nowy('pojedynek',R.uklad({g:k,t,...(g.mat?{z:R.zMat()}:{})}),b); if(id) R.wejdzDo(id); };
    const rys=()=>{ view.innerHTML=head(g.tytul,g.opis,'razem')+`<div class="gstart">${g.mat?MAT.kafel():''}${g.mc?`<h2 class="gh">Tryb</h2><div class="seg">${R.TRYBY.map(([v,n])=>`<button type="button" data-v="${v}" class="${t===v?'on':''}" aria-pressed="${t===v}">${n}</button>`).join('')}</div>`:''}<button class="btn primary wide" id="rnowy">Załóż pokój</button></div>`;
      if(g.mat) MAT.podepnij(g.mat,$('#rnowy'));
      $$('.seg [data-v]').forEach(b=>b.onclick=()=>{ t=+b.dataset.v; rys(); }); $('#rnowy').onclick=e=>zaloz(e.target); };
    rys(); }; });
R.RODZAJE=RODZAJE;
})();
