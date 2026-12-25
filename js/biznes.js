'use strict';
/* NIEMIECKI BIZNESOWY I EGZAMINY SGH: wspólne pomocniki, losowanie, pole na tekst; dalej js/biznes-*.js, łączy je obiekt BIZ */
(()=>{
const E=window.EXAM, M=window.MGR;
const LT_KEY='bergdeutsch.teksty';  // teksty wczytane z pliku zostają tylko na tym urządzeniu
const imported=()=>{ try{ return JSON.parse(localStorage.getItem(LT_KEY))||[]; }catch(e){ return []; } };
const B=()=>(S.biz ||= {d:{},ok:{},intro:{}});
/* @@OG: lv='og' = część ogólna (Artykuły); te same widoki, inne teksty. Znacznik og:1 nadaje data/artykuly.js i import */
const dla=(lv,k)=>E[k].filter(x=>lv==='og'?x.og:!x.og);
const dom=lv=>lv==='og'?'artykuly':`biznes/${lv}`, wroc=(lv,k)=>lv==='og'?'artykuly':`biznes/${lv}/${k}`;
const words=t=>(t.trim().match(/\S+/g)||[]).length;
const mark=(key,pts,max)=>{ B().ok[key]=[pts,max]; save(); };
/* skąd jest materiał: z prawdziwych materiałów czy wygenerowany na ich wzór */
const lab=x=>x&&x.og?'':x&&x.own?'<em class="tag real">Własne</em> ':x&&x.real?'<em class="tag real">Z materiałów</em> ':x&&x.src?`<em class="tag gen">Na podstawie ${x.src}</em> `:'<em class="tag gen">Wygenerowane</em> ';
const list=(items,base)=>shuffle(items).map(x=>tile(`#/${base}/${x.id}`,esc(x.title),lab(x)+(x.d||''))).join('');
// @@BIZ-RANDOM: losowanie bez powtórek: worek z id na każdy rodzaj, nowy dopiero po wyczerpaniu starego
const POOL={luki:lv=>dla(lv,'gaps'),sluch:lv=>dla(lv,'listening'),nagr:()=>E.recFiles,stresz:lv=>dla(lv,'summaries'),pisma:lv=>BIZ.drawLetters(lv),tematy:()=>E.topics,prasa:lv=>[...dla(lv,'press'),...dla(lv,'listening')],tlum:lv=>dla(lv,'translations')};
const mixKinds=lv=>['luki','sluch','nagr','stresz','pisma','tematy',lv==='lic'?'prasa':'tlum'];
function pull(key,ids){
  const bags=(B().bag ||= {}); let bag=(bags[key]||[]).filter(x=>ids.includes(x));
  if(!bag.length){ bag=shuffle(ids); if(bag.length>1&&bag[bag.length-1]===(B().last||{})[key]) bag.unshift(bag.pop()); }
  const id=bag.pop(); bags[key]=bag; (B().last ||= {})[key]=id; save(); return id;
}
const drawOne=(lv,kind)=>{ const id=pull(lv+kind,POOL[kind](lv).map(x=>x.id));
  return `biznes/${lv}/${kind}/${id}`+(kind==='pisma'?'/'+Math.floor(Math.random()*BIZ.letters(lv).find(l=>l.id===id).tasks.length):''); };
const grid=html=>`<div class="list">${html}</div>`;
const speakAll=(text,slow)=>{ const k=vnorm(text); if(typeof VOICE_HASH!=='undefined'&&VOICE_HASH.has(vhash(k))) return speak(k,slow);
  speakSeq(text.match(/[^.!?]+[.!?]*/g)||[text],slow); };

/* pole na dłuższy tekst: zapisuje szkic, liczy słowa, pozwala wkleić do sprawdzenia */
const draftBox=(key,label)=>`<textarea id="draft" lang="de" rows="10" aria-label="${label}" placeholder="${label}">${esc(B().d[key]||'')}</textarea>
  <div class="row"><span class="muted" id="count"></span>${SR?'<button class="btn" id="mic">Podyktuj</button>':''}<button class="btn" id="send">Skopiuj do sprawdzenia</button></div>`;
function bindDraft(key,task){
  const t=$('#draft'); const upd=()=>{ $('#count').textContent='Słów: '+words(t.value); };
  t.oninput=()=>{ B().d[key]=t.value; save(); upd(); }; upd();
  const m=$('#mic'); if(m) m.onclick=()=>listen(x=>{ t.value=(t.value?t.value+' ':'')+x; t.oninput(); },{dlugo:true});
  $('#send').onclick=()=>{ if(!t.value.trim()) return toast('Najpierw coś napisz.');
    copy(`Sprawdź mój tekst${S.mode==='sgh'?' jak na egzaminie z niemieckiego biznesowego na SGH':' po niemiecku'}. Popraw błędy, krótko je wyjaśnij i oceń.\n\nZadanie: ${task}\n\nMój tekst:\n${t.value}`); };
}
/* wzór odsłaniany na żądanie razem z listą do samooceny */
const reveal=(model,checks)=>`<button class="btn primary" id="show">Pokaż wzór</button>
  <div id="key" hidden><div class="card"><h2>Przykładowa odpowiedź</h2><p style="white-space:pre-line">${esc(model)}</p></div>
  <div class="card"><h2>Czy masz to w swoim tekście?</h2>${checks.map((c,i)=>`<label class="check"><input type="checkbox" data-c="${i}"><span>${esc(c)}</span></label>`).join('')}</div></div>`;
function bindReveal(okKey){
  $('#show').onclick=()=>{ $('#key').hidden=false; $('#show').hidden=true; };
}

Object.assign(window.BIZ ||= {},{E,M,LT_KEY,imported,B,dla,dom,wroc,words,mark,lab,list,POOL,mixKinds,pull,drawOne,grid,speakAll,draftBox,bindDraft,reveal,bindReveal});
})();
