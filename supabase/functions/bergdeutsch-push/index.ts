/* Bergdeutsch: powiadomienie o serii (Web Push). Wdrożenie z wyłączonym sprawdzaniem JWT (verify_jwt = false).
   GET            → { klucz }: publiczny klucz VAPID dla przeglądarki; parę kluczy funkcja zakłada sama przy pierwszym wywołaniu
   POST tik       → harmonogram (public.bergdeutsch_push_tik); hasło w nagłówku x-tik jest w tabeli bergdeutsch_push_konfig
   POST proba     → próbne powiadomienie na podany, już zapisany adres, najwyżej raz na minutę
   Tabele i funkcje SQL: docs/supabase-v2.sql. Bez zależności: szyfrowanie RFC 8291 i VAPID RFC 8292 na WebCrypto. Test: tests/push.mjs. */
declare const Deno: { env: { get(k: string): string | undefined }; serve(f: (r: Request) => Promise<Response>): unknown };

type Sub = { endpoint: string; p256dh: string; auth: string; seria?: number };
type Para = { pub: string; jwk: JsonWebKey };

const KONTAKT = "https://bartoszkrop.github.io/bergdeutsch/"; // wymagane przez usługi push
const DOZWOLONE = /^https:\/\/(fcm\.googleapis\.com|([a-z0-9-]+\.)+push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com)\//;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey, authorization, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };

const enc = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const zB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "")), (c) => c.charCodeAt(0));
const zlacz = (...cz: Uint8Array[]) => { const o = new Uint8Array(cz.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of cz) { o.set(x, i); i += x.length; } return o; };

/* ---------- baza ---------- */
function tajny(): string {
  const stary = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); if (stary) return stary;
  const nowe = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return nowe.default || Object.values(nowe)[0] as string || "";
}
async function rpc<T>(f: string, args: unknown = {}): Promise<T> {
  const k = tajny(), h: Record<string, string> = { apikey: k, "Content-Type": "application/json" };
  if (k.startsWith("ey")) h.Authorization = "Bearer " + k; // nowe klucze sb_secret_ idą tylko w apikey
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/bergdeutsch_${f}`, { method: "POST", headers: h, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`baza ${f}: ${r.status}`);
  return await r.json();
}
async function konfig(): Promise<{ vapid: Para; tik: string }> {
  let [k] = await rpc<{ vapid: Para | null; tik: string }[]>("push_konfig_wez");
  if (!k.vapid) {
    const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    const nowe = { pub: b64(new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey))), jwk: await crypto.subtle.exportKey("jwk", p.privateKey) };
    [k] = await rpc<{ vapid: Para; tik: string }[]>("push_konfig_wez", { nowe }); // przy wyścigu wraca para zapisana jako pierwsza
  }
  return k as { vapid: Para; tik: string };
}

/* ---------- szyfrowanie ---------- */
async function hkdf(sol: Uint8Array, ikm: Uint8Array, info: Uint8Array, n: number) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sol, info }, k, n * 8));
}
/* treść powiadomienia zaszyfrowana kluczem telefonu (aes128gcm, jeden rekord); sol i para tylko dla testu */
export async function szyfruj(tresc: string, s: { p256dh: string; auth: string }, sol = crypto.getRandomValues(new Uint8Array(16)), para?: CryptoKeyPair) {
  const ich = zB64(s.p256dh), p = para ?? await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const moj = new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey));
  const obcy = await crypto.subtle.importKey("raw", ich, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const wspolny = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: obcy }, p.privateKey, 256));
  const ikm = await hkdf(zB64(s.auth), wspolny, zlacz(enc.encode("WebPush: info\0"), ich, moj), 32);
  const cek = await hkdf(sol, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(sol, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, zlacz(enc.encode(tresc), new Uint8Array([2]))));
  return zlacz(sol, new Uint8Array([0, 0, 16, 0, moj.length]), moj, c); // sól, rozmiar rekordu 4096, długość i treść klucza, szyfrogram
}
async function vapid(endpoint: string, v: Para) {
  const j = (o: unknown) => b64(enc.encode(JSON.stringify(o)));
  const t = j({ typ: "JWT", alg: "ES256" }) + "." + j({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: KONTAKT });
  const k = await crypto.subtle.importKey("jwk", v.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return `vapid t=${t}.${b64(new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(t))))}, k=${v.pub}`;
}

/* true = wysłane; adres, którego usługa już nie zna (404, 410), znika z bazy */
async function wyslij(s: Sub, tekst: string, v: Para): Promise<boolean> {
  if (!DOZWOLONE.test(s.endpoint)) return false;
  try {
    const r = await fetch(s.endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(10000), body: await szyfruj(JSON.stringify({ tekst }), s),
      headers: { Authorization: await vapid(s.endpoint, v), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "7200", Urgency: "normal" } });
    if (r.status === 404 || r.status === 410) await usun(s.endpoint);
    if (!r.ok) console.warn("push", new URL(s.endpoint).host, r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) { console.warn("push", new URL(s.endpoint).host, String(e)); return false; }
}
async function usun(endpoint: string) {
  const k = tajny(), h: Record<string, string> = { apikey: k }; if (k.startsWith("ey")) h.Authorization = "Bearer " + k;
  await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/bergdeutsch_push?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: "DELETE", headers: h });
}
const dni = (n: number) => n === 1 ? "1 dzień" : n + " dni";

async function obsluz(r: Request): Promise<Response> {
  const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
  if (r.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  try {
    if (r.method === "GET") return out({ klucz: (await konfig()).vapid.pub });
    if (r.method !== "POST") return out({ blad: "metoda" }, 405);
    const t = await r.text(); if (t.length > 4000) return out({ blad: "za_duze" }, 413);
    let a: { akcja?: string; endpoint?: string }; try { a = JSON.parse(t); } catch { return out({ blad: "zle_dane" }, 400); }
    if (a?.akcja === "proba" && typeof a.endpoint === "string") {
      const [s] = await rpc<Sub[]>("push_proba", { endpoint: a.endpoint }); if (!s) return out({ blad: "za_czesto" }, 429);
      const ok = await wyslij(s, "Tak będzie wyglądać przypomnienie o serii.", (await konfig()).vapid); return out({ ok }, ok ? 200 : 502);
    }
    if (a?.akcja === "tik") {
      const k = await konfig(); if (r.headers.get("x-tik") !== k.tik) return out({ blad: "brak_dostepu" }, 403);
      const l = await rpc<Sub[]>("push_wez");
      const w = await Promise.all(l.map((s) => wyslij(s, `Twoja seria (${dni(s.seria ?? 0)}) czeka. Zrób dzisiejszy cel przed północą.`, k.vapid)));
      return out({ wyslane: w.filter(Boolean).length, razem: l.length });
    }
    return out({ blad: "zle_dane" }, 400);
  } catch (e) { console.error(e); return out({ blad: "serwer" }, 500); }
}
Deno.serve(obsluz);
