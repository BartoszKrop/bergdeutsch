'use strict';
/* ================= KOMPENDIUM GRAMATYKI ================= */
(()=>{
const CH=KOMPENDIUM.split('\n=== ').slice(1).map(block=>{
  const [first,...body]=block.split('\n'), [id,title,short,links]=first.split('|');
  return {id,title,short,links:(links||'').split(';').filter(Boolean).map(l=>l.split('>')),body};
});
/* @@GRAM-KOLEJNOSC: spis od najtrudniejszych; ta sama kolejność obowiązuje w „Dalej” */
const POZIOMY=[['Najtrudniejsze',['przymiotnik','przypadki','przyimki','rekcja','szyk','zlozone','wzgledne']],['Średnie',['tryby','bierna','przeszlosc','bezokolicznik','rzeczownik','zaimki','styl']],['Łatwiejsze',['partykuly','czasownik','modalne','przeczenie','liczby','szwajcaria']]];
const KOLEJ=POZIOMY.flatMap(([,l])=>l), miejsce=c=>{ const i=KOLEJ.indexOf(c.id); return i<0?99:i; }; CH.sort((a,b)=>miejsce(a)-miejsce(b));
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
  return `<div class="scroll" tabindex="0"><table class="gt"><thead><tr>${cols.map((c,i)=>`<th scope="col" class="${cg[i]} ${colC(c)}">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map((_,i)=>cell(r[i],i)).join('')}</tr>`).join('')}</tbody></table></div>`; };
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
  wzgledne:'der Mann, [der] dort steht',
  przypadki:'Ich gehe mit [dem] Hund spazieren.',
  zaimki:'Kannst du [mir] helfen?',
  przymiotnik:'ein groß[er] Hund, eine klein[e] Katze',
  czasownik:'Ich stehe um sieben [auf].',
  przeszlosc:'Ich [habe] gestern lange [gearbeitet].',
  modalne:'Ich [muss] heute früher gehen.',
  tryby:'Ich [hätte] gern einen Kaffee.',
  bierna:'Das Haus [wird] gerade [gebaut].',
  bezokolicznik:'Ich lerne, [um] besser [zu] sprechen.',
  przyimki:'Ich warte vor [dem] Bahnhof.',
  rekcja:'Ich warte [auf] den Bus.',
  liczby:'Es ist [halb] acht.',
  przeczenie:'Ich habe [kein] Auto.',
  partykuly:'Komm [doch] mit!',
  styl:'eine Entscheidung [treffen]',
  szwajcaria:'[Strasse] statt Straße, [Velo] statt Fahrrad'};
const przyklad=c=>c.id==='rzeczownik'?'<i class="g-m">der</i> Tisch, <i class="g-f">die</i> Tasche, <i class="g-n">das</i> Buch':PRZYKLAD[c.id]?esc(PRZYKLAD[c.id]).replace(/\[(.+?)\]/g,'<i>$1</i>'):'';
const wiersz=(c,on)=>`<li><a href="#/gramatyka/${c.id}"><b>${esc(c.title)}</b>${przyklad(c)?`<span class="gprz" lang="de">${przyklad(c)}</span>`:`<span>${esc(c.short)}</span>`}</a><a class="gcw" href="${trasaCw(c)}" aria-label="Ćwicz: ${esc(c.title)}" title="Ćwicz">${svgIc('hantle')}</a>${gwiazdka(c,on)}</li>`;
function index(){
  view.innerHTML=head('Gramatyka','Czytasz, a potem ćwiczysz.')+
    `<div class="gbar"><h2 class="deckh" id="ulubh">Ulubione</h2><a class="gsm main" href="#/gramatyka/cwicz">Ćwicz zdania</a></div><div id="ulub"></div><input id="gq" type="search" placeholder="Szukaj, np. weil, Dativ, Perfekt" aria-label="Szukaj w gramatyce"><ul class="toc" id="toc"></ul>`;
  const draw=()=>{ const q=fold($('#gq').value.trim()), f=ulubione(), hits=CH.filter(c=>q?hay(c).includes(q):!f.includes(c.id));
    $('#ulubh').style.visibility=!q&&f.length?'':'hidden';
    $('#ulub').innerHTML=!q&&f.length?`<ul class="toc fav">${CH.filter(c=>f.includes(c.id)).map(c=>wiersz(c,true)).join('')}</ul>`:'';
    $('#toc').innerHTML=(q?hits.map(c=>wiersz(c,f.includes(c.id))).join(''):[['Tu mylisz się najczęściej',null],...POZIOMY].map(([n,l])=>{ const s=slabe(), w=l?hits.filter(c=>l.includes(c.id)&&!s.includes(c)):s.filter(c=>hits.includes(c)); return w.length?`<li class="poz"><h2>${n}</h2></li>`+w.map(c=>wiersz(c,false)).join(''):''; }).join(''))||'<li class="muted">Nic nie pasuje. Spróbuj jednego słowa.</li>';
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
  /* dawne adresy lekcji */
  if(LEKCJA[id]) return location.replace('#/gramatyka/'+LEKCJA[id]); index(); };
})();
