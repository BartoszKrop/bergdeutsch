'use strict';
/* czytanie na głos: say1, speak, tts, nagrania audio/v */
// @@SPEECH: say1/speak/tts; nagrania audio/v tylko dla zdań, słówka czyta głos przeglądarki (isWord)
/* ---------- mowa ---------- */
let voices=[];
if('speechSynthesis' in window){ const lv=()=>voices=speechSynthesis.getVoices(); lv(); speechSynthesis.onvoiceschanged=lv; }
const germanVoice=()=>voices.find(v=>v.name===S.voice) || voices.find(v=>/de[-_]DE/.test(v.lang)&&/Google|Natural|Anna|Petra/.test(v.name)) || voices.find(v=>/^de/.test(v.lang));
const polskiGlos=()=>{ const p=voices.filter(v=>/^pl/i.test(v.lang)); return p.find(v=>/Google|Natural|Zosia|Ewa|Krzysztof|enhanced|premium/i.test(v.name))||p[0]; };
let braklPl=false;
/* Nagrania neuronowe (audio/v/<hash>.mp3, spis w data/voices.js); bez nagrania czyta głos przeglądarki. */
const vhash=t=>{ let x=0x811c9dc5; for(let i=0;i<t.length;i++){ x^=t.charCodeAt(i); x=Math.imul(x,0x01000193)>>>0; } return x.toString(16); };
const vnorm=t=>String(t).replace(/[\[\]]/g,'').replace(/\s+/g,' ').trim();
let SPK={tok:0,audio:null};
function stopSpeak(){ SPK.tok++; if(SPK.audio){ SPK.audio.pause(); SPK.audio=null; } if('speechSynthesis' in window){ if(speechSynthesis.speaking||speechSynthesis.pending) SPK.ciach=Date.now(); speechSynthesis.cancel(); } }
/* pojedyncze słówko (do 2 wyrazów, bez znaku końca zdania) czyta zawsze głos przeglądarki, nagrania są tylko dla zdań */
const isWord=t=>t.split(' ').length<=2&&!/[.!?]/.test(t);
/* czyta jedno zdanie; onend wywoła się po zakończeniu (także przy błędzie) */
function say1(text, slow, onend, lang){
  if(typeof MIK!=='undefined') MIK.stop(); /* mikrofon nie ma słyszeć apki */
  const my=SPK.tok, t=vnorm(text), end=()=>{ if(SPK.tok===my&&onend) onend(); };
  if(!lang||lang==='de-DE'){
    if(typeof VOICE_HASH!=='undefined' && !isWord(t) && VOICE_HASH.has(vhash(t))){
      const a=new Audio('audio/v/'+vhash(t)+'.mp3'); SPK.audio=a;
      a.playbackRate=slow?0.75:Math.min(1,S.rate+0.1); a.onended=end;
      a.onerror=()=>{ if(SPK.tok===my) tts(t,slow,end,lang); };
      a.play().catch(()=>{ if(SPK.tok===my) tts(t,slow,end,lang); }); return;
    }
  }
  tts(t,slow,end,lang);
}
function tts(t,slow,end,lang){
  if(!('speechSynthesis' in window)){ toast('Ta przeglądarka nie czyta na głos.'); return end&&end(); }
  const u=new SpeechSynthesisUtterance(t); u.lang=lang||'de-DE'; u.rate=lang&&lang!=='de-DE'?1:(slow?0.65:S.rate);
  const v=(!lang||lang==='de-DE')&&germanVoice()||lang==='pl-PL'&&polskiGlos(); if(v) u.voice=v;
  if(lang==='pl-PL'&&!v&&voices.length&&!braklPl){ braklPl=true; toast('Brak polskiego głosu. Dodasz go w ustawieniach mowy telefonu.'); }
  u.onend=end; u.onerror=end;
  /* zaraz po cancel() przeglądarka gubi nowe zdanie, więc wtedy czeka chwilę */
  const my=SPK.tok, mow=()=>{ if(SPK.tok===my) speechSynthesis.speak(u); }; const cz=80-(Date.now()-(SPK.ciach||0)); cz>0?setTimeout(mow,cz):mow();
}
function speak(text, slow){ stopSpeak(); say1(text,slow); }
/* kolejka zdań; lines to teksty albo {de, who} */
function speakSeq(lines_, slow, done){ stopSpeak(); const my=SPK.tok;
  const go=i=>{ if(SPK.tok!==my) return; if(i>=lines_.length) return done&&done(); const l=lines_[i]; say1(typeof l==='string'?l:l.de, slow, ()=>setTimeout(()=>go(i+1),250)); };
  go(0); }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
