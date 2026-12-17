global.window=global;const fs=require('fs');process.chdir('/home/claude/bergdeutsch');
eval(fs.readFileSync('data/vocab1.js','utf8').replace('const addDeck =','global.addDeck ='));
for(const n of [2,3,4,5,6,7,8]) eval(fs.readFileSync(`data/vocab${n}.js`,'utf8'));
const seen={},d=[],bad=[];let base=0,nw=0;
VOCAB.forEach(k=>k.text.trim().split('\n').forEach(l=>{const p=l.split('|');const h=p[0].split('~')[0];
 if(p.length!==4||!/\[.+\]/.test(p[2]))bad.push(k.id+': '+l); if(seen[h])d.push(h+' ('+seen[h]+'>'+k.id+')');else{seen[h]=k.id}}));
const c=Object.keys(seen).length; console.log('unique',c,'new',c-358+0,'dups',d.length,d.join('; '),'bad',bad);
