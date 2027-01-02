/* Test funkcji supabase/functions/bergdeutsch-push bez Deno i bez sieci: node tests/push.mjs (Node 22.18+ albo --experimental-strip-types).
   Szyfrowanie na przykładzie z RFC 8291 (dodatek A), potem cała funkcja z udawaną bazą i usługą push. */
import assert from 'node:assert/strict';
const b64 = u => Buffer.from(u).toString('base64url'), zB = s => new Uint8Array(Buffer.from(s, 'base64url'));
let obsluz; const env = { SUPABASE_URL: 'https://baza.test', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test' };
globalThis.Deno = { env: { get: k => env[k] }, serve: f => { obsluz = f; } };
const { szyfruj } = await import('../supabase/functions/bergdeutsch-push/index.ts');

/* RFC 8291, dodatek A */
const pub = zB('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8'), d = 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw';
const jwk = { kty: 'EC', crv: 'P-256', x: b64(pub.slice(1, 33)), y: b64(pub.slice(33)), ext: true }, alg = { name: 'ECDH', namedCurve: 'P-256' };
const para = { publicKey: await crypto.subtle.importKey('jwk', jwk, alg, true, []), privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d }, alg, true, ['deriveBits']) };
const odb = { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' };
assert.equal(b64(await szyfruj('When I grow up, I want to be a watermelon', odb, zB('DGv6ra1nlYgDCS1FRnbzlw'), para)),
  'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');

/* cała funkcja */
const baza = { vapid: null, tik: 'haslo', wez: [], proba: [], usuniete: [] }, wyslane = []; let status = 201;
globalThis.fetch = async (u, o) => {
  u = String(u); const J = x => new Response(JSON.stringify(x));
  if (u.startsWith('https://baza.test/')) {
    assert.equal(o.headers.apikey, 'sb_secret_test'); assert.ok(!o.headers.Authorization);
    if (u.endsWith('push_konfig_wez')) { const { nowe } = JSON.parse(o.body); if (nowe) baza.vapid ??= nowe; return J([{ vapid: baza.vapid, tik: baza.tik }]); }
    if (u.endsWith('push_wez')) return J(baza.wez.splice(0));
    if (u.endsWith('push_proba')) return J(baza.proba.splice(0));
    if (o.method === 'DELETE') { baza.usuniete.push(decodeURIComponent(u.split('eq.')[1])); return new Response(null, { status: 204 }); }
  }
  wyslane.push([u, o]); return new Response(null, { status });
};
console.warn = () => {};
const wolaj = (o, h = {}) => obsluz(new Request('https://f.test/', o ? { method: 'POST', body: JSON.stringify(o), headers: h } : undefined));
const k1 = (await (await wolaj()).json()).klucz, k2 = (await (await wolaj()).json()).klucz;
assert.equal(k1, k2); assert.equal(zB(k1).length, 65); assert.ok(!JSON.stringify(await (await wolaj()).json()).includes('jwk'));
assert.equal((await wolaj({ akcja: 'tik' })).status, 403); assert.equal((await wolaj({ akcja: 'tik' }, { 'x-tik': 'zle' })).status, 403);

/* odbiorca: odszyfrowanie własnym kluczem */
const tel = await crypto.subtle.generateKey(alg, true, ['deriveBits']), telPub = new Uint8Array(await crypto.subtle.exportKey('raw', tel.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16));
const sub = { endpoint: 'https://web.push.apple.com/abc', p256dh: b64(telPub), auth: b64(auth) };
const hk = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
async function odczytaj(c) {
  const sol = c.slice(0, 16), sPub = c.slice(21, 86), e = new TextEncoder(), obcy = await crypto.subtle.importKey('raw', sPub, alg, false, []);
  const w = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: obcy }, tel.privateKey, 256)), ikm = await hk(auth, w, Buffer.concat([e.encode('WebPush: info\0'), telPub, sPub]), 32);
  const key = await crypto.subtle.importKey('raw', await hk(sol, ikm, e.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['decrypt']);
  const t = Buffer.from(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: await hk(sol, ikm, e.encode('Content-Encoding: nonce\0'), 12) }, key, c.slice(86)));
  assert.equal(t.at(-1), 2); return JSON.parse(t.subarray(0, -1));
}
baza.wez = [{ ...sub, seria: 5 }, { ...sub, endpoint: 'https://zly.example/x', seria: 1 }];
assert.deepEqual(await (await wolaj({ akcja: 'tik' }, { 'x-tik': 'haslo' })).json(), { wyslane: 1, razem: 2 });
assert.equal(wyslane.length, 1); const [u, o] = wyslane[0]; assert.equal(u, sub.endpoint);
assert.match((await odczytaj(o.body)).tekst, /seria \(5 dni\)/);
/* podpis VAPID */
const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec(o.headers.Authorization), [g, c, p] = t.split('.'); assert.equal(k, k1);
const wk = await crypto.subtle.importKey('raw', zB(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, wk, zB(p), new TextEncoder().encode(g + '.' + c)));
const cl = JSON.parse(Buffer.from(c, 'base64url')); assert.equal(cl.aud, 'https://web.push.apple.com'); assert.ok(cl.exp * 1000 - Date.now() < 864e5);
/* nieaktualny adres znika; próba za często */
status = 410; baza.proba = [sub]; assert.equal((await wolaj({ akcja: 'proba', endpoint: sub.endpoint })).status, 502); assert.deepEqual(baza.usuniete, [sub.endpoint]);
assert.equal((await wolaj({ akcja: 'proba', endpoint: sub.endpoint })).status, 429); assert.equal((await wolaj({ akcja: 'x' })).status, 400); assert.equal((await wolaj([])).status, 400);
console.log('OK push');
