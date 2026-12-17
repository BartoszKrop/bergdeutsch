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
  unique('w:' + f[0].split('~')[0] + ' = ' + f[1], where);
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

errors.forEach(e => console.log(e));
console.log(errors.length ? `Błędów: ${errors.length}` : 'OK');
process.exit(errors.length ? 1 : 0);
