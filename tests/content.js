#!/usr/bin/env node
// Test treści: node tests/content.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'data');
const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
// ta sama kolejność plików co w index.html
const html = fs.readFileSync(path.join(dir, '..', 'index.html'), 'utf8');
const src = [...html.matchAll(/src="data\/([^"]+)"/g)].map(m => fs.readFileSync(path.join(dir, m[1]), 'utf8')).join('\n;\n');
vm.runInContext(src + '\n;this.data={VOCAB,SENTENCES,DIALOGS};', ctx);
const { VOCAB, SENTENCES, DIALOGS } = ctx.data;

const errors = [];
const lines = t => t.trim().split('\n').map(l => l.split('|'));
const brackets = (s, where) => {
  if (!/^(?:[^\[\]]|\[[^\[\]]+\])*$/.test(s || '')) errors.push(`${where}: niezamknięty nawias: ${s}`);
};
const seen = new Map();
const unique = (key, where) => {
  if (seen.has(key)) errors.push(`${where}: duplikat "${key.slice(2)}" (pierwszy raz: ${seen.get(key)})`);
  else seen.set(key, where);
};

for (const d of VOCAB) lines(d.text).forEach((f, i) => {
  const where = `słówka ${d.id}:${i + 1}`;
  if (f.length < 2 || f.length > 4) errors.push(`${where}: zła liczba pól: ${f.join('|')}`);
  if (!f[0]?.trim() || !f[1]?.trim()) errors.push(`${where}: brak słowa lub tłumaczenia: ${f.join('|')}`);
  unique('w:' + f[0].split('~')[0] + ' = ' + f[1] + (d.grupa === 'sgh' ? ' (biznesowe)' : ''), where);  // stos codzienny i biznesowy są osobne
  brackets(f[2], where);
});
for (const g of SENTENCES) lines(g.text).forEach((f, i) => {
  const where = `zdania ${g.id}:${i + 1}`;
  if (f.length < 2 || f.length > 3) errors.push(`${where}: zła liczba pól: ${f.join('|')}`);
  if (!f[0]?.trim() || !f[1]?.trim()) errors.push(`${where}: brak zdania lub tłumaczenia: ${f.join('|')}`);
  unique('s:' + f[0], where);
});
for (const d of DIALOGS) lines(d.text).forEach((f, i) => {
  if (f.length !== 3 || f.some(x => !x.trim())) errors.push(`dialog ${d.id}:${i + 1}: zły format: ${f.join('|')}`);
});

// egzaminy: 10 luk + 5 słów dodatkowych, bez powtórek w banku
if (ctx.EXAM) for (const g of ctx.EXAM.gaps) {
  const ans = [...g.text.matchAll(/\{([^}]+)\}/g)].map(m => m[1].split('|')[0]);
  const bank = [...ans, ...g.extra];
  if (ans.length !== 10 || g.extra.length !== 5) errors.push(`luki ${g.id}: ${ans.length} luk i ${g.extra.length} słów dodatkowych`);
  if (new Set(bank).size !== bank.length) errors.push(`luki ${g.id}: powtórzone słowo w banku`);
}

// słuchanie: plik audio istnieje; teksty prasowe mają tekst i pytania
if (ctx.EXAM) {
  for (const l of ctx.EXAM.listening) if (l.audio && !fs.existsSync(path.join(dir, '..', l.audio.split('?')[0]))) errors.push(`słuchanie ${l.id}: brak pliku ${l.audio}`);
  for (const l of ctx.EXAM.listening) if (l.qs.length !== 3) errors.push(`słuchanie ${l.id}: ${l.qs.length} pytań zamiast 3`);
  for (const p of ctx.EXAM.press || []) if (!p.text || !p.ask || p.ask.length < 2) errors.push(`prasa ${p.id}: brak tekstu lub pytań`);
}

// historia: każda ścieżka kończy się 'end', nie ma pętli ani martwych węzłów
for (const sc of ctx.STORY || []) {
  const seen = new Set();
  const walk = (id, path) => {
    const n = sc.nodes[id];
    if (!n) return errors.push(`scena ${sc.id}: brak węzła ${id}`);
    if (path.includes(id)) return errors.push(`scena ${sc.id}: pętla ${[...path, id].join('>')}`);
    seen.add(id);
    for (const o of n[3]) if (o.length !== 4) errors.push(`scena ${sc.id}/${id}: zła opcja`); else if (o[2] !== 'end') walk(o[2], [...path, id]);
  };
  (sc.pick ? [sc.pick.good, sc.pick.bad] : [sc.start]).forEach(s => walk(s, []));
  Object.keys(sc.nodes).filter(k => !seen.has(k)).forEach(k => errors.push(`scena ${sc.id}: węzeł ${k} nieosiągalny`));
}

for (const [id, qs] of Object.entries(ctx.DIALOG_Q || {}))
  if (!DIALOGS.some(d => d.id === id) || qs.length !== 3 || qs.some(q => new Set(q.split('|')).size !== 4)) errors.push(`pytania do dialogu ${id}: zły format`);

errors.forEach(e => console.log(e));
console.log(errors.length ? `Błędów: ${errors.length}` : 'OK');
process.exit(errors.length ? 1 : 0);
/* nagrania z audio/v: każdy wpis ze spisu ma plik */
{ const fs=require('fs'); const t=fs.readFileSync('data/voices.js','utf8'); const m=t.match(/Set\('([^']*)'/); const names=m[1].split(' ').filter(Boolean);
  const missing=names.filter(n=>!fs.existsSync('audio/v/'+n+'.mp3')); if(missing.length||names.length<1000){ console.log('BŁĄD: spis nagrań', missing.length, names.length); process.exitCode=1; } }
