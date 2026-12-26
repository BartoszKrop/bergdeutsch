'use strict';
/* ================= KOMPENDIUM GRAMATYKI ================= */
(()=>{
const CH=KOMPENDIUM.split('\n=== ').slice(1).map(block=>{
  const [first,...body]=block.split('\n'), [id,title,short,links]=first.split('|');
  return {id,title,short,links:(links||'').split(';').filter(Boolean).map(l=>l.split('>')),body};
});
/* @@GRAM-KOLEJNOSC: spis od najtrudniejszych; ta sama kolejność obowiązuje w „Dalej” */
const POZIOMY=[['Najtrudniejsze',['przymiotnik','przypadki','przyimki','rekcja','szyk','zlozone','wzgledne']],['Średnie',['tryby','bierna','przeszlosc','bezokolicznik','rzeczownik','zaimki','styl']],['Łatwiejsze',['partykuly','czasownik','modalne','przeczenie','liczby','szwajcaria']]];
/* własny układ profilu: S.gKol = "id,id|id|id" (trzy poziomy), brak = domyślny; nowy dział trafia na swoje domyślne miejsce */
const poziomy=()=>{ if(!S.gKol) return POZIOMY; const l=String(S.gKol).split('|').map(x=>x.split(',').filter(id=>CH.some(c=>c.id===id))), jest=new Set(l.flat());
  return POZIOMY.map(([n,d],i)=>[n,[...new Set([...(l[i]||[]),...d.filter(id=>!jest.has(id))])]]); };
const ustawKolej=()=>{ const k=poziomy().flatMap(([,l])=>l), m=c=>{ const i=k.indexOf(c.id); return i<0?99:i; }; CH.sort((a,b)=>m(a)-m(b)); }; ustawKolej();
/* @@GRAM-BLEDY: S.gSt[dział] = ostatnie 20 odpowiedzi (1/0), S.gBl[dział] = zadania do poprawy (dobra odpowiedź je zdejmuje) */
window.gramWynik=(id,klucz,ok)=>{ const st=S.gSt||={}, bl=S.gBl||={}; st[id]=[...(st[id]||[]),ok?1:0].slice(-20);
  if(klucz){ const l=(bl[id]||[]).filter(k=>k!==klucz); if(!ok) l.push(klucz); bl[id]=l.slice(-30); } save(); };
/* działy z co najmniej 8 odpowiedziami i 30% błędów, od najgorszego */
const slabe=()=>{ const zle=c=>{ const l=S.gSt?.[c.id]||[]; return l.length<8?0:1-l.reduce((a,b)=>a+b,0)/l.length; }; return CH.filter(c=>zle(c)>=.3).sort((a,b)=>zle(b)-zle(a)).slice(0,5); };
/* @@GRAM-LEKCJE: dawne krótkie lekcje (data/grammar.js) są w działach: „W skrócie” na górze i sprawdzian wśród ćwiczeń */
const LEKCJA={ende:'szyk',perfekt:'przeszlosc',trenn:'czasownik',kasus:'przypadki',konj:'tryby',partikel:'partykuly',adj:'przymiotnik',ktora:'liczby'}, lekcjaDla=ch=>GRAMMAR.find(g=>LEKCJA[g.id]===ch.id);
const trasaCw=c=>`#/gramatyka/${c.id}/${c.id==='przymiotnik'?'trening':'powtorka'}`;
window.CHAPTERS=CH;
const inline=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
/* kolory: kolumna rodzaju (m/f/n/mn.) barwi tekst, nazwa przypadku barwi tło */
const colG=h=>{ const t=h.trim().toLowerCase();
  return /^(maskulinum|m|der)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-m':/^(femininum|f|die)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-f':/^(neutrum|n|das)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-n':/^(plural|pl|mn)(?![a-zäöüßA-ZÄÖÜ])/.test(t)?'g-p':''; };
const colC=h=>{ const t=h.trim().toLowerCase(); return /^nom(inativ)?\b/.test(t)?'c-nom':/^akk(usativ)?\b/.test(t)?'c-akk':/^dat(iv)?\b/.test(t)?'c-dat':/^gen(itiv)?\b/.test(t)?'c-gen':''; };
const table=(cols,rows)=>{ const cg=cols.map(colG);
  const cell=(x,i)=>`<td class="${cg[i]} ${i===0?colC(x||''):''}">${inline(x||'')}</td>`;
  return `<div class="scroll" tabindex="0"><table class="gt${cols[0]==='du'?' rowna':''}"><thead><tr>${cols.map((c,i)=>`<th scope="col" class="${cg[i]} ${colC(c)}">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map((_,i)=>cell(r[i],i)).join('')}</tr>`).join('')}</tbody></table></div>`; };
const cells=l=>l.slice(1).split('|').map(x=>x.trim());
/* zwraca listę sekcji {title, html, text} */
function sections(ch){
  const out=[]; let cur=null, rows=[];
  const sec=title=>out.push(cur={title,html:''});
  const flush=()=>{ if(rows.length){ cur.html+=table(rows[0],rows.slice(1)); rows=[]; } };
  for(const l of ch.body){
    if(!l.trim()) continue;
    if(l.startsWith('|')){ if(!cur) sec(''); rows.push(cells(l)); continue; }
    flush();
    if(l.startsWith('## ')) sec(l.slice(3));
    else if(l.startsWith('@mgr ')){
      const t=MGR.tables[l.slice(5).trim()]; if(!t) continue;
      if(t.intro){ sec(''); cur.html+=`<p>${esc(t.intro)}</p>`; }
      t.tables.forEach(x=>{ sec(x.name); cur.html+=(x.note?`<p class="muted">${esc(x.note)}</p>`:'')+table(x.columns,x.rows); });
    } else {
      if(!cur) sec('');
      if(l.startsWith('> ')){ const [de,pl]=l.slice(2).split(' = '); const plain=de.replace(/\*\*/g,'');
        cur.html+=`<div class="ex"><span lang="de">${inline(de)}</span> ${say(plain)}${pl?`<small>${inline(pl)}</small>`:''}</div>`; }
      else if(l.startsWith('! ')) cur.html+=`<p class="note">${inline(l.slice(2))}</p>`;
      else cur.html+=`<p>${inline(l)}</p>`;
    }
  }
  flush();
  return out;
}
window.chapterSections=sections;
const hay=ch=>fold([ch.title,ch.short,...ch.body].join(' ').replace(/[*|>#!]/g,' '));

/* @@GRAM-FAV: ulubione działy (S.gFav) stoją na górze; na start odmiana przymiotników */
const ulubione=()=>(S.gFav||['przymiotnik']).filter(id=>CH.some(c=>c.id===id));
const przelacz=id=>{ const f=ulubione(); S.gFav=f.includes(id)?f.filter(x=>x!==id):[...f,id]; save(); };
const gwiazdka=(c,on)=>`<button class="gstar ${on?'on':''}" data-fav="${c.id}" aria-pressed="${on}" aria-label="Ulubione: ${esc(c.title)}" title="${on?'Usuń z ulubionych':'Dodaj do ulubionych'}">${on?'★':'☆'}</button>`;
/* @@GRAM-PRZYKLAD: przykład pod nazwą działu na spisie zamiast opisu; w nawiasie to, o czym jest dział */
const PRZYKLAD={szyk:'Heute [gehe] ich ins Kino.',
  zlozone:'Ich bleibe zu Hause, weil ich müde [bin].',
  wzgledne:'{m:der} Mann, {m:der} dort steht',
  przypadki:'Ich gehe mit {m:dem} Hund spazieren.',
  zaimki:'Kannst du [mir] helfen?',
  przymiotnik:'{m:ein} groß{m:er} Hund, {f:eine} klein{f:e} Katze',
  czasownik:'Ich stehe um sieben [auf].',
  przeszlosc:'Ich [habe] gestern lange [gearbeitet].',
  modalne:'Ich [muss] heute früher gehen.',
  tryby:'Ich [hätte] gern {m:einen} Kaffee.',
  bierna:'{n:Das} Haus [wird] gerade [gebaut].',
  bezokolicznik:'Ich lerne, [um] besser [zu] sprechen.',
  przyimki:'Ich warte vor {m:dem} Bahnhof.',
  rekcja:'Ich warte [auf] {m:den} Bus.',
  liczby:'Es ist [halb] acht.',
  przeczenie:'Ich habe {n:kein} Auto.',
  partykuly:'Komm [doch] mit!',
  styl:'{f:eine} Entscheidung [treffen]',
  szwajcaria:'[Strasse] statt Straße, [Velo] statt Fahrrad'};
/* [ ] = to, o czym jest dział; {m: }, {f: }, {n: } = rodzajnik i końcówka w kolorze rodzaju */
const przyklad=c=>c.id==='rzeczownik'?'<i class="g-m">der</i> Tisch, <i class="g-f">die</i> Tasche, <i class="g-n">das</i> Buch':PRZYKLAD[c.id]?esc(PRZYKLAD[c.id]).replace(/\[(.+?)\]/g,'<i>$1</i>').replace(/\{([mfn]):(.+?)\}/g,'<i class="g-$1">$2</i>'):'';
const wiersz=(c,on)=>`<li><a href="#/gramatyka/${c.id}"><b>${esc(c.title)}</b>${przyklad(c)?`<span class="gprz" lang="de">${przyklad(c)}</span>`:`<span>${esc(c.short)}</span>`}</a><a class="gcw" href="${trasaCw(c)}" aria-label="Ćwicz: ${esc(c.title)}" title="Ćwicz">${svgIc('hantle')}</a>${gwiazdka(c,on)}</li>`;
/* @@GRAM-UKLAD: każdy ustawia sam, co jest dla niego trudne: przeciąganie za uchwyt albo strzałki; zapis od razu */
function ukladanie(){
  view.innerHTML=head('Ułóż działy','Przeciągnij tam, gdzie pasuje Tobie.','gramatyka')+`<ul class="toc uklad" id="toc">${poziomy().map(([n,l])=>`<li class="poz"><h2>${n}</h2></li>`+l.map(id=>CH.find(c=>c.id===id)).filter(Boolean).map(c=>`<li data-id="${c.id}"><button class="uchw" aria-hidden="true" tabindex="-1">${svgIc('uchwyt')}</button><b>${esc(c.title)}</b><button class="strz" data-o="-1" aria-label="Wyżej: ${esc(c.title)}">${svgIc('gora')}</button><button class="strz" data-o="1" aria-label="Niżej: ${esc(c.title)}">${svgIc('dol')}</button></li>`).join('')).join('')}</ul>
    <div class="row"><a class="btn primary" href="#/gramatyka">Gotowe</a><button class="btn" id="domyslna" ${S.gKol?'':'hidden'}>Przywróć domyślny</button></div>`;
  const ul=$('#toc'), pierwszy=ul.firstElementChild;
  const zapisz=()=>{ const g=[]; [...ul.children].forEach(li=>li.dataset.id?g.at(-1).push(li.dataset.id):g.push([])); S.gKol=g.map(x=>x.join(',')).join('|'); save(); ustawKolej(); $('#domyslna').hidden=false; };
  ul.onclick=e=>{ const b=e.target.closest('.strz'); if(!b) return; const li=b.closest('li'), s=b.dataset.o<0?li.previousElementSibling:li.nextElementSibling; if(!s||s===pierwszy) return; b.dataset.o<0?s.before(li):s.after(li); zapisz(); b.focus({preventScroll:true}); li.scrollIntoView({block:'nearest'}); };
  let li=null, y=0, tik=0;
  const nad=()=>{ const s=[...ul.children].find(x=>{ if(x===li||x===pierwszy) return false; const r=x.getBoundingClientRect(); return y>=r.top&&y<r.bottom; }); if(!s) return;
    const r=s.getBoundingClientRect(), wDol=!!(li.compareDocumentPosition(s)&4); if(wDol?y>r.top+r.height/2:y<r.top+r.height/2) wDol?s.after(li):s.before(li); };
  /* przy krawędzi ekranu lista sama się przewija */
  const krok=()=>{ if(!li) return; const d=y<130?-9:y>innerHeight-130?9:0; if(d){ scrollBy(0,d); nad(); } tik=requestAnimationFrame(krok); };
  ul.onpointerdown=e=>{ const u=e.target.closest('.uchw'); if(!u||e.button) return; e.preventDefault(); li=u.closest('li'); y=e.clientY; li.classList.add('niesie'); ul.setPointerCapture(e.pointerId); krok(); };
  ul.onpointermove=e=>{ if(!li) return; y=e.clientY; nad(); };
  ul.onpointerup=ul.onpointercancel=()=>{ if(!li) return; li.classList.remove('niesie'); li=null; cancelAnimationFrame(tik); zapisz(); };
  $('#domyslna').onclick=()=>{ delete S.gKol; save(); ustawKolej(); ukladanie(); };
}
function index(){
  ustawKolej();
  view.innerHTML=head('Gramatyka','Czytasz, a potem ćwiczysz.')+
    `<div class="gbar"><h2 class="deckh" id="ulubh">Ulubione</h2><a class="gsm main" href="#/gramatyka/cwicz">Ćwicz zdania</a></div><div id="ulub"></div><input id="gq" type="search" placeholder="Szukaj, np. weil, Dativ, Perfekt" aria-label="Szukaj w gramatyce"><div class="ukl"><a class="gcw" href="#/gramatyka/uklad" aria-label="Ułóż działy według trudności" title="Ułóż działy">${svgIc('swapv')}</a></div><ul class="toc" id="toc"></ul>`;
  const draw=()=>{ const q=fold($('#gq').value.trim()), f=ulubione(), hits=CH.filter(c=>q?hay(c).includes(q):!f.includes(c.id));
    $('#ulubh').style.visibility=!q&&f.length?'':'hidden';
    $('#ulub').innerHTML=!q&&f.length?`<ul class="toc fav">${CH.filter(c=>f.includes(c.id)).map(c=>wiersz(c,true)).join('')}</ul>`:'';
    $('#toc').innerHTML=(q?hits.map(c=>wiersz(c,f.includes(c.id))).join(''):[['Tu mylisz się najczęściej',null],...poziomy()].map(([n,l])=>{ const s=slabe(), w=l?hits.filter(c=>l.includes(c.id)&&!s.includes(c)):s.filter(c=>hits.includes(c)); return w.length?`<li class="poz"><h2>${n}</h2></li>`+w.map(c=>wiersz(c,false)).join(''):''; }).join(''))||'<li class="muted">Nic nie pasuje. Spróbuj jednego słowa.</li>';
    $$('[data-fav]').forEach(b=>b.onclick=()=>{ przelacz(b.dataset.fav); draw(); }); };
  $('#gq').oninput=draw; draw();
}
function chapter(ch){
  const secs=sections(ch), g=lekcjaDla(ch), T=chapterDrill.TYPES, i=CH.indexOf(ch), prev=CH[i-1], next=CH[i+1], named=secs.map((s,n)=>[s,n]).filter(([s])=>s.title);
  view.innerHTML=head(ch.title,ch.short,'gramatyka')+
    (named.length>2?`<nav class="jump" aria-label="Spis działu">${named.map(([s,n])=>`<button class="mini" data-j="${n}">${esc(s.title)}</button>`).join('')}</nav>`:'')+
    /* @@GRAM-CWICZENIA: wszystkie zadania działu w jednym miejscu, nad tekstem */
    `<section class="drill"><a class="btn primary" href="${trasaCw(ch)}">${svgIc('hantle')}Ćwicz ten dział</a><div class="dtypy">${ch.id==='przymiotnik'?`<a class="mini" href="#/gramatyka/${ch.id}/powtorka">Wymieszane</a>`:''}${Object.entries(T).map(([k,t])=>t.from(ch.id).length>=3?`<a class="mini" href="#/gramatyka/${ch.id}/powtorka/${k}">${t.n}</a>`:'').join('')}${g?`<a class="mini" href="#/gramatyka/${ch.id}/sprawdzian">Sprawdzian${S.checks['g:'+g.id]?' ✓':''}</a>`:''}${ch.links.filter(([,r])=>!r.startsWith('gramatyka/')).map(([n,r])=>`<a class="mini" href="#/${r}">${esc(n)}</a>`).join('')}</div></section>`+
    (g?`<details class="card prose skrot"><summary>W skrócie</summary>${g.body}</details>`:'')+
    `<article class="card prose komp">${secs.map((s,n)=>`<section id="s${n}">${s.title?`<h2>${esc(s.title)}</h2>`:''}${s.html}</section>`).join('')}</article>
    <nav class="gnast" aria-label="Sąsiednie działy">${prev?`<a href="#/gramatyka/${prev.id}" rel="prev" aria-label="Poprzedni dział: ${esc(prev.title)}">${svgIc('arrow')}<span>${esc(prev.title)}</span></a>`:''}${next?`<a href="#/gramatyka/${next.id}" rel="next" aria-label="Następny dział: ${esc(next.title)}"><span>${esc(next.title)}</span>${svgIc('arrow')}</a>`:''}</nav>`;
  /* @@GRAM-HEAD: gwiazdka w jednej linii z podtytułem działu */
  const sub=$('.ph p'), line=document.createElement('div'); line.className='gline'; (sub||$('.ph h1')).after(line); if(sub) line.append(sub); $('.phd')?.remove();
  const star=()=>{ const on=ulubione().includes(ch.id); $('.ph .gstar')?.remove(); line.insertAdjacentHTML('beforeend',gwiazdka(ch,on)); $('.ph .gstar').onclick=()=>{ przelacz(ch.id); star(); }; };
  star();
  $$('[data-j]').forEach(b=>b.onclick=()=>$('#s'+b.dataset.j).scrollIntoView({block:'start'}));
}
const sprawdzian=ch=>{ const g=lekcjaDla(ch); let good=0; quizRun({title:'Sprawdzian: '+ch.title,back:'gramatyka/'+ch.id,items:g.quiz,po:(x,ok)=>{ gramWynik(ch.id,'',ok); if(ok&&++good===g.quiz.length){ S.checks['g:'+g.id]=true; save(); } },render:(box,[q,a,opts],end)=>
  choice(box,`<p class="prompt">${esc(q)}</p>`,opts,a,end)}); };
ROUTES.gramatyka=(id,a)=>{ const ch=CH.find(c=>c.id===id); if(ch) return a==='sprawdzian'&&lekcjaDla(ch)?sprawdzian(ch):chapter(ch);
  if(id==='uklad') return ukladanie();
  /* dawne adresy lekcji */
  if(LEKCJA[id]) return location.replace('#/gramatyka/'+LEKCJA[id]); index(); };
})();
