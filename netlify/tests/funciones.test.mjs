/* Pruebas de seguridad de las funciones. No envían nada: Supabase, Resend y la IA son simulados.
   Para correrlas:  npm install && node --test netlify/tests/funciones.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import webpush from "web-push";

for (const k of ["RESEND_API_KEY", "AI_API_KEY", "ADMIN_PUSH_TOKEN", "SUPABASE_SERVICE_ROLE_KEY"]) process.env[k] = "falsa-" + k;
const vapid = webpush.generateVAPIDKeys();
process.env.VAPID_PUBLIC_KEY = vapid.publicKey; process.env.VAPID_PRIVATE_KEY = vapid.privateKey;
console.error = () => {}; // los fallos simulados se registran; aquí no hace falta verlos

const ai = (await import("../functions/ai.mjs")).default;
const resend = (await import("../functions/resend-welcome.mjs")).default;
const push = (await import("../functions/push-send.mjs")).default;

const jwt = amr => "h." + Buffer.from(JSON.stringify({ amr })).toString("base64url") + ".s";
const CODE = jwt([{ method: "otp" }]), PASS = jwt([{ method: "password" }]), ADMIN = jwt([{ method: "password" }, { method: "admin" }]);

let users, sent, provider, queries;
test.beforeEach(() => {
  const id = Math.random().toString(36).slice(2);
  users = { [CODE]: { id, email: "ana@ejemplo.com" }, [PASS]: { id, email: "victima@ejemplo.com" }, [ADMIN]: { id, email: "alquimiaespiritu@gmail.com" } };
  sent = []; queries = [];
  provider = () => Response.json({ id: "x", choices: [{ message: { content: "Respuesta" } }] });
});
globalThis.fetch = async (url, o = {}) => {
  if (String(url).includes("/auth/v1/user")) {
    const u = users[o.headers.Authorization.slice(7)];
    return u ? Response.json(u) : Response.json({ msg: "bad jwt" }, { status: 403 });
  }
  if (String(url).includes("/rest/v1/")) { queries.push(decodeURIComponent(String(url))); return Response.json([]); }
  sent.push({ url: String(url), headers: o.headers, body: JSON.parse(o.body) });
  return provider(url);
};

let n = 0;
async function call(fn, body, { token, origin = "https://alquimiasoy.com", method = "POST", type = "application/json", ip } = {}) {
  const headers = { "content-type": type };
  if (origin) headers.origin = origin;
  if (token) headers.authorization = "Bearer " + token;
  const req = new Request("https://alquimiasoy.com/api/x", { method, headers, body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined });
  const res = await fn(req, { ip: ip || "10.0.0." + ++n });
  return { status: res.status, body: await res.json() };
}

const BC = { action: "broadcast", topic: "all", title: "t", body: "b", token: "falsa-ADMIN_PUSH_TOKEN" };
const all = { ai: [ai, { action: "admin", question: "x" }], resend: [resend, { type: "suscriptora" }], push: [push, BC] };
for (const [name, [fn, ok]] of Object.entries(all)) {
  test(name + ": rechaza método, origen, formato y tamaño indebidos", async () => {
    assert.equal((await call(fn, null, { method: "GET" })).status, 405);
    assert.equal((await call(fn, ok, { token: CODE, origin: "https://otra.com" })).status, 403);
    assert.equal((await call(fn, ok, { token: CODE, origin: null })).status, 403);
    assert.equal((await call(fn, ok, { token: CODE, type: "text/plain" })).status, 415);
    assert.equal((await call(fn, "{roto", { token: CODE })).status, 400);
    assert.equal((await call(fn, "[]", { token: CODE })).status, 400);
    assert.equal((await call(fn, { ...ok, x: "a".repeat(70000) }, { token: CODE })).status, 413);
    assert.equal(sent.length, 0);
  });
}

test("sin sesión, con sesión falsa o con otra cuenta no se envía nada", async () => {
  for (const [fn, ok] of Object.values(all)) {
    assert.equal((await call(fn, { ...ok, email: "ajeno@ejemplo.com" })).status, 401);
    assert.equal((await call(fn, ok, { token: jwt([{ method: "otp", inventado: 1 }]) })).status, 401);
    assert.equal((await call(fn, ok, { token: PASS })).status, 403); // correo sin confirmar
  }
  for (const [fn, ok] of [all.ai, all.push]) assert.equal((await call(fn, ok, { token: CODE })).status, 403);
  assert.equal(sent.length + queries.length, 0);
});

test("resend: usa el correo de la sesión, sin enlaces en el nombre", async () => {
  assert.equal((await call(resend, { type: "suscriptora", email: "ajeno@ejemplo.com", name: "https://malo.com Ana" }, { token: CODE })).status, 200);
  assert.ok(sent.length === 2 && sent.every(s => s.body.email === "ana@ejemplo.com"));
  assert.equal(sent[0].body.first_name, "Ana");
});

test("las acciones del modelo de perfiles ya no existen", async () => {
  for (const action of ["seller", "buyer", "coach", "constructor"]) assert.equal((await call(ai, { action }, { token: ADMIN })).status, 400);
  for (const action of ["event", "seller-approved"]) assert.equal((await call(push, { ...BC, action, type: "new-seller", sellerId: "u-1" }, { token: ADMIN })).status, 400);
  assert.equal((await call(resend, { type: "aliada", email: "a@b.com" }, { token: ADMIN })).status, 400);
  assert.equal(sent.length + queries.length, 0);
});

test("límites: por cuenta en correos y por IP en la IA", async () => {
  const w = () => call(resend, { type: "suscriptora" }, { token: CODE });
  assert.equal((await w()).status, 200);
  assert.equal((await w()).status, 200);
  assert.equal((await w()).status, 429);
  let last; for (let i = 0; i < 61; i++) last = await call(ai, all.ai[1], { token: ADMIN, ip: "9.9.9.9" });
  assert.equal(last.status, 429);
});

test("los errores del proveedor no salen en la respuesta", async () => {
  provider = () => Response.json({ message: "DETALLE-INTERNO", error: { message: "DETALLE-INTERNO" } }, { status: 401 });
  for (const [[fn, b], token] of [[all.ai, ADMIN], [all.resend, CODE]]) {
    const r = await call(fn, b, { token });
    assert.equal(r.status, 500);
    assert.doesNotMatch(JSON.stringify(r.body), /DETALLE|falsa|Resend|API/);
  }
});

test("ai: el asesor responde a la cuenta de Mónica", async () => {
  assert.deepEqual((await call(ai, all.ai[1], { token: ADMIN })).body, { reply: "Respuesta" });
});

test("push: difundir exige la clave y solo enlaces propios", async () => {
  for (const token of ["mala", undefined]) assert.equal((await call(push, { ...BC, token }, { token: ADMIN })).status, 401);
  for (const url of ["https://malo.com", "//malo.com", "javascript:alert(1)"]) assert.equal((await call(push, { ...BC, url }, { token: ADMIN })).status, 400);
  assert.equal((await call(push, { ...BC, topic: "a},b" }, { token: ADMIN })).status, 400);
  assert.equal(queries.length, 0);
  assert.deepEqual((await call(push, { ...BC, url: "reto.html" }, { token: ADMIN })).body, { sent: 0, removed: 0, failed: 0 });
});
